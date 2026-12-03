// Kiểm thử bộ lọc từ khoá cá cược / tiền thật (A10): hàm moneyHits + gắn cờ tự động vào hàng đợi báo cáo của quản trị viên.
// Không chặn lưu: nội dung vẫn được lưu, chỉ có thêm báo cáo 'system'. Chạy: npm test
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const WebSocket = require('ws');
const { start } = require('../server.js');
const { moneyHits } = require('../src/moderation.js');
const { TERMS_VERSION } = require('../src/terms.js');

test('moneyHits: bắt cụm cá cược 4 ngôn ngữ (cả không dấu), không bắt nhầm chữ thường ngày / tiền thưởng của giải', () => {
  assert.deepStrictEqual(moneyHits('Nhà cái uy tín, nạp tiền nhận thưởng').sort(), ['nha cai', 'nhà cái', 'nạp tiền']);
  assert.ok(moneyHits('ca cuoc online').includes('ca cuoc'));
  assert.ok(moneyHits('Casino and betting for REAL MONEY').length >= 3);
  assert.ok(moneyHits('ставки на спорт, казино').length >= 2);
  assert.ok(moneyHits('赌博 下注').length >= 2);
  for (const ok of ['Giải cờ caro vui, thưởng điểm', 'Prize pool, bounty và buy-in của mẫu giải', 'Better best bet', 'Tối nay cả đó rất vui', 'Hạng nhất nhận cúp', '']) {
    assert.deepStrictEqual(moneyHits(ok), [], ok);
  }
  assert.ok(moneyHits('x'.repeat(50000) + ' casino').length === 0, 'chỉ xét 12000 ký tự đầu (không tốn CPU với văn bản dài)');
});

let app, url, hub, S;
test.before(async () => {
  app = start({ port: 0, dataFile: null, msgRate: 2000, admins: ['boss'] });
  await new Promise((r) => app.server.on('listening', r));
  url = `ws://127.0.0.1:${app.server.address().port}/ws`;
  hub = app.hub;
  S = app.store;
  hub.T.THROTTLE_SCALE = 0;
});
test.after(() => app.stop());

class Client {
  constructor() { this.waiters = []; }
  static async open(name) {
    const c = new Client();
    c.ws = new WebSocket(url);
    c.ws.on('message', (d) => { const m = JSON.parse(d); c.waiters = c.waiters.filter((w) => !w(m)); if (m.t === 'welcome' || m.t === 'me') c.me = m.me; });
    await new Promise((r) => c.ws.on('open', r));
    c.send({ t: 'hello', guestKey: crypto.randomBytes(16).toString('hex') });
    await c.wait('welcome');
    for (const k of [...hub.fails.keys()]) if (k.startsWith('reg:')) hub.fails.delete(k);
    await c.req({ t: 'register', terms: TERMS_VERSION, username: name, password: 'caro-pass1' }, 'welcome');
    return c;
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  wait(t, ms = 8000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Hết giờ chờ ' + t)), ms);
      this.waiters.push((m) => { if (m.t === t) { clearTimeout(timer); resolve(m); return true; } return false; });
    });
  }
  req(m, t) { const p = this.wait(t); this.send(m); return p; }
}
const autos = () => S.db.prepare("SELECT kind, ref, target, reason, note, status FROM reports WHERE reporter = 'system' ORDER BY id").all();

test('lưu giới thiệu / CLB có từ khoá cá cược: vẫn lưu, có 1 báo cáo tự động (không lặp), người xem thấy người gửi "system"', async () => {
  const boss = await Client.open('boss');
  const u = await Client.open('mf_user');
  const clean = await u.req({ t: 'setBio', bio: 'Mê cờ caro từ nhỏ' }, 'bioSaved');
  assert.strictEqual(clean.bio, 'Mê cờ caro từ nhỏ');
  assert.strictEqual(autos().length, 0, 'nội dung sạch: không gắn cờ');
  const r = await u.req({ t: 'setBio', bio: 'Nhà cái uy tín, nạp tiền nhận thưởng' }, 'bioSaved');
  assert.match(r.bio, /Nhà cái/, 'vẫn lưu, không chặn');
  assert.strictEqual(autos().length, 1);
  const a = autos()[0];
  assert.deepStrictEqual([a.kind, a.ref, a.target, a.reason, a.status], ['bio', u.me.uid, u.me.uid, 'other', 'open']);
  assert.match(a.note, /^auto: money keyword: /);
  await u.req({ t: 'setBio', bio: 'Nhà cái uy tín, nạp tiền nhận thưởng' }, 'bioSaved');
  assert.strictEqual(autos().length, 1, 'cùng nội dung: không gắn cờ lặp lại');
  // CLB
  await u.req({ t: 'clubCreate', name: 'CLB Casino Caro', desc: 'Chơi caro, betting real money', join: 'open' }, 'clubCreated');
  const clubs = autos().filter((x) => x.kind === 'club');
  assert.strictEqual(clubs.length, 1);
  // hàng đợi quản trị
  const q = (await boss.req({ t: 'adminReports', status: 'open' }, 'adminReports')).list;
  const rep = q.find((x) => x.id && x.kind === 'club');
  assert.ok(rep);
  assert.strictEqual(rep.reporter.name, 'system');
  assert.strictEqual(rep.target.ownerId, u.me.uid);
  // bỏ qua → sửa lại cùng nội dung không gắn cờ nữa
  await boss.req({ t: 'adminReportAct', id: rep.id, action: 'dismiss' }, 'adminReports');
  await u.req({ t: 'setBio', bio: 'Nhà cái uy tín, nạp tiền nhận thưởng' }, 'bioSaved');
  assert.strictEqual(autos().length, 2);
});
