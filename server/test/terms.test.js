// Kiểm thử Điều khoản dịch vụ (gói tuân thủ): bắt buộc đồng ý khi tạo tài khoản (đăng ký + Google), lưu phiên bản + thời điểm,
// hỏi lại tài khoản cũ qua acceptTerms, và trang caro/terms.html khớp phiên bản. Chạy: npm test
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');
const crypto = require('crypto');
const { start } = require('../server.js');
const { TERMS_VERSION, termsOk } = require('../src/terms.js');

let app, url;
test.before(async () => {
  app = start({
    port: 0,
    dataFile: null,
    googleClientId: 'test-client',
    verifyGoogle: async (cred) => {
      if (!cred.startsWith('ok:')) throw new Error('bad');
      const [, sub, email, name] = cred.split(':');
      return { sub, email, name };
    },
    msgRate: 2000,
  });
  await new Promise((r) => app.server.on('listening', r));
  url = `ws://127.0.0.1:${app.server.address().port}/ws`;
});
test.after(() => app.stop());

class Client {
  constructor() { this.msgs = []; this.waiters = []; }
  static async open() {
    const c = new Client();
    c.ws = new WebSocket(url);
    c.ws.on('message', (d) => {
      const m = JSON.parse(d);
      c.msgs.push(m);
      if (m.t === 'welcome') { c.me = m.me; c.welcome = m; }
      if (m.t === 'me') c.me = m.me;
      c.waiters = c.waiters.filter((w) => !w(m));
    });
    await new Promise((r) => c.ws.on('open', r));
    c.send({ t: 'hello', guestKey: crypto.randomBytes(16).toString('hex') });
    await c.wait('welcome');
    return c;
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  wait(t, pred = () => true, ms = 15000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Hết giờ chờ ' + t)), ms);
      this.waiters.push((m) => {
        if (m.t === t && pred(m)) { clearTimeout(timer); resolve(m); return true; }
        return false;
      });
    });
  }
  async req(m, t, pred) { const p = this.wait(t, pred); this.send(m); return p; }
  close() { this.ws.close(); }
}
const resetLimits = () => { for (const k of [...app.hub.fails.keys()]) if (k.startsWith('reg:')) app.hub.fails.delete(k); };
const PW = 'caro-pass1';

test('welcome báo phiên bản điều khoản hiện hành; khách không có trường terms', async () => {
  const c = await Client.open();
  assert.strictEqual(c.welcome.termsV, TERMS_VERSION);
  assert.match(TERMS_VERSION, /^\d{4}-\d{2}-\d{2}$/);
  assert.strictEqual(c.me.guest, true);
  assert.strictEqual('terms' in c.me, false);
  c.close();
});

test('đăng ký: không kèm đồng ý / sai phiên bản → terms_required, không tạo tài khoản; đúng phiên bản → ghi v + at', async () => {
  resetLimits();
  const c = await Client.open();
  for (const terms of [undefined, '', true, 'cu-2020-01-01', TERMS_VERSION + 'x']) {
    const e = await c.req({ t: 'register', username: 'tm_user', password: PW, terms }, 'error');
    assert.strictEqual(e.code, 'terms_required', 'terms=' + JSON.stringify(terms));
    assert.strictEqual(e.ctx, 'register');
  }
  assert.strictEqual(app.store.byUsername.has('tm_user'), false, 'chưa đồng ý thì chưa có tài khoản');
  const t0 = Date.now();
  const w = await c.req({ t: 'register', username: 'tm_user', password: PW, terms: TERMS_VERSION }, 'welcome');
  assert.strictEqual(w.me.guest, false);
  assert.strictEqual(w.me.terms, true);
  const u = app.store.byUsername.get('tm_user');
  assert.strictEqual(u.terms.v, TERMS_VERSION);
  assert.ok(u.terms.at >= t0 && u.terms.at <= Date.now());
  assert.ok(termsOk(u));
  // ghi ngay xuống CSDL cùng tài khoản (không đợi lượt ghi gom)
  const row = app.store.db.prepare('SELECT data FROM users WHERE id = ?').get(u.id);
  assert.strictEqual(JSON.parse(row.data).terms.v, TERMS_VERSION);
  c.close();
});

test('Google: tài khoản mới phải kèm đồng ý; tài khoản Google đã có thì vào thẳng', async () => {
  const a = await Client.open();
  const e = await a.req({ t: 'google', credential: 'ok:sub-terms1:t1@x.com:Terms Một' }, 'error');
  assert.strictEqual(e.code, 'terms_required');
  assert.strictEqual(e.ctx, 'google');
  assert.strictEqual(app.store.byGoogle.has('sub-terms1'), false);
  const w = await a.req({ t: 'google', credential: 'ok:sub-terms1:t1@x.com:Terms Một', terms: TERMS_VERSION }, 'welcome', (m) => !m.me.guest);
  assert.strictEqual(w.me.terms, true);
  assert.strictEqual(app.store.byGoogle.get('sub-terms1').terms.v, TERMS_VERSION);
  a.close();
  // lần sau đăng nhập lại bằng Google (đã có tài khoản): không cần gửi terms
  const b = await Client.open();
  const w2 = await b.req({ t: 'google', credential: 'ok:sub-terms1:t1@x.com:Terms Một' }, 'welcome', (m) => !m.me.guest);
  assert.strictEqual(w2.me.terms, true);
  b.close();
});

test('tài khoản cũ (chưa có terms) hoặc đồng ý bản cũ: me.terms = false; acceptTerms ghi lại', async () => {
  resetLimits();
  const c = await Client.open();
  await c.req({ t: 'register', username: 'tm_old', password: PW, terms: TERMS_VERSION }, 'welcome');
  const u = app.store.byUsername.get('tm_old');
  delete u.terms; // giả lập tài khoản tạo trước khi có điều khoản
  c.close();
  const d = await Client.open();
  const login = await d.req({ t: 'login', username: 'tm_old', password: PW }, 'welcome', (m) => !m.me.guest);
  assert.strictEqual(login.me.terms, false);
  // sai phiên bản: không ghi
  const bad = await d.req({ t: 'acceptTerms', v: 'cu-2020-01-01' }, 'error');
  assert.strictEqual(bad.code, 'terms_required');
  assert.strictEqual(app.store.byUsername.get('tm_old').terms, undefined);
  const me = await d.req({ t: 'acceptTerms', v: TERMS_VERSION }, 'me');
  assert.strictEqual(me.me.terms, true);
  assert.strictEqual(app.store.byUsername.get('tm_old').terms.v, TERMS_VERSION);
  // điều khoản đổi sang bản mới: đồng ý bản trước không còn tính
  u.terms = { v: '2000-01-01', at: 1 };
  assert.strictEqual(termsOk(u), false);
  d.close();
});

test('khách gửi acceptTerms: cần đăng nhập, không ghi gì', async () => {
  const c = await Client.open();
  const e = await c.req({ t: 'acceptTerms', v: TERMS_VERSION }, 'error');
  assert.strictEqual(e.code, 'need_account');
  c.close();
});

test('caro/terms.html: 4 ngôn ngữ cùng phiên bản với máy chủ, cùng số mục, có liên kết chính sách + giấy phép + mục xoá', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'caro', 'terms.html'), 'utf8');
  const secs = [...html.matchAll(/<section id="([\w-]+)" lang="([\w-]+)"([^>]*)>([\s\S]*?)<\/section>/g)];
  assert.deepStrictEqual(secs.map((s) => s[1]).sort(), ['en', 'ru', 'vi', 'zh']);
  const counts = new Set();
  for (const [, id, lang, attrs, body] of secs) {
    assert.ok(lang, id);
    assert.match(attrs, new RegExp(`data-version="${TERMS_VERSION}"`), `${id}: data-version phải bằng TERMS_VERSION (${TERMS_VERSION}) – đổi điều khoản thì đổi cả hai`);
    counts.add((body.match(/<h2>/g) || []).length);
    assert.ok(/href="privacy\.html(#delete[\w-]*)?"/.test(body), `${id}: có liên kết tới chính sách quyền riêng tư`);
    assert.ok(body.includes('href="licenses.html"'), `${id}: có liên kết tới giấy phép mã nguồn mở`);
    assert.ok(/mailto:/.test(body), `${id}: có thư liên hệ`);
    assert.ok(!/<script|on\w+=|style=/i.test(body), `${id}: không script / thuộc tính nội tuyến`);
  }
  assert.strictEqual(counts.size, 1, 'các ngôn ngữ phải cùng số mục: ' + [...counts]);
  // mỗi mục xoá trỏ đúng mục ngôn ngữ của trang quyền riêng tư (privacy.html có id delete / delete-<mã>)
  const priv = fs.readFileSync(path.join(__dirname, '..', '..', 'caro', 'privacy.html'), 'utf8');
  for (const [, id, , , body] of secs) {
    const want = id === 'vi' ? 'delete' : 'delete-' + id;
    assert.ok(body.includes(`privacy.html#${want}"`), `${id}: link xoá tài khoản → #${want}`);
    assert.ok(priv.includes(`id="${want}"`), `privacy.html có id="${want}"`);
  }
});

test('caro/contact.html: 4 ngôn ngữ cùng số mục, mục xoá / báo cáo / phản đối có id đúng, liên kết tới điều khoản + chính sách', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', '..', 'caro', 'contact.html'), 'utf8');
  const secs = [...html.matchAll(/<section id="([\w-]+)" lang="([\w-]+)"[^>]*>([\s\S]*?)<\/section>/g)];
  assert.deepStrictEqual(secs.map((s) => s[1]).sort(), ['en', 'ru', 'vi', 'zh']);
  const counts = new Set();
  for (const [, id, , body] of secs) {
    counts.add((body.match(/<h2/g) || []).length);
    const sfx = id === 'vi' ? '' : '-' + id;
    for (const k of ['contact', 'report', 'delete', 'appeal']) assert.ok(body.includes(`id="${k}${sfx}"`), `${id}: mục #${k}${sfx} (liên kết trực tiếp, vd. Google Play dẫn tới #delete${sfx})`);
    assert.ok(body.includes('href="terms.html"') && body.includes('href="privacy.html'), `${id}: liên kết tới điều khoản + chính sách`);
    assert.ok(/mailto:/.test(body) && !/<script|on\w+=|style=/i.test(body), `${id}: có thư liên hệ, không script / thuộc tính nội tuyến`);
  }
  assert.strictEqual(counts.size, 1, 'các ngôn ngữ cùng số mục');
});
