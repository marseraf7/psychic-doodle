// Dùng chung cho server/test/reports*.test.js (A4 – docs/bao-cao-noi-dung.md): dựng máy chủ thật (quản trị 'boss', gửi thư giả vào `mails`),
// Client WebSocket và các hàm làm nhanh (tạo tài khoản / CLB / giải, báo cáo, hàng đợi quản trị). Mỗi file bài thử gọi env.up() / env.down().
'use strict';
const WebSocket = require('ws');
const crypto = require('crypto');
const assert = require('node:assert');
const { start } = require('../server.js');
const { TERMS_VERSION } = require('../src/terms.js');

const env = {};
const PW = 'caro-pass1';
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360f8cfc00000030101009dc1f66c0000000049454e44ae426082', 'hex');
const mails = [];
let app, url, hub, S, boss, base;

async function up() {
  app = start({
    port: 0, dataFile: null, msgRate: 2000, admins: ['boss'], googleClientId: 'test-client',
    verifyGoogle: async (cred) => { const [, sub, email, name] = cred.split(':'); return { sub, email, name }; },
    sendMail: async (to, subject, text) => { mails.push({ to, subject, text }); },
    timers: { TOUR_PUSH_MS: 20 },
  });
  await new Promise((r) => app.server.on('listening', r));
  url = `ws://127.0.0.1:${app.server.address().port}/ws`;
  base = `http://127.0.0.1:${app.server.address().port}`;
  hub = app.hub;
  S = app.store;
  hub.T.THROTTLE_SCALE = 0; // bỏ giới hạn nhịp (clsCreate…): bài thử gọi dồn
  boss = await account('boss');
  Object.assign(env, { app, url, hub, S, boss, base });
}
function down() { boss.close(); app.stop(); }

class Client {
  constructor() { this.msgs = []; this.waiters = []; }
  static async open() {
    const c = new Client();
    c.ws = new WebSocket(url);
    c.ws.on('message', (d) => {
      const m = JSON.parse(d);
      c.msgs.push(m);
      if (m.t === 'welcome' || m.t === 'me') c.me = m.me;
      if (m.t === 'auth') c.token = m.token;
      c.waiters = c.waiters.filter((w) => !w(m));
    });
    await new Promise((r) => c.ws.on('open', r));
    return c;
  }
  static async guest() {
    const c = await Client.open();
    c.send({ t: 'hello', guestKey: crypto.randomBytes(16).toString('hex') });
    await c.wait('welcome');
    return c;
  }
  send(m) { this.ws.send(JSON.stringify(m)); }
  wait(t, pred = () => true, ms = 8000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Hết giờ chờ ' + t)), ms);
      this.waiters.push((m) => { if (m.t === t && pred(m)) { clearTimeout(timer); resolve(m); return true; } return false; });
    });
  }
  req(m, t, pred) { const p = this.wait(t, pred); this.send(m); return p; }
  /** Gửi một lệnh, trả mã lỗi (hoặc 'ok:<mã toast>' nếu thông báo thành công đầu tiên). */
  code(m) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Hết giờ chờ phản hồi của ' + m.t)), 8000);
      this.waiters.push((x) => {
        if (x.t !== 'error' && x.t !== 'toast') return false;
        clearTimeout(timer);
        resolve(x.t === 'error' ? x.code : 'ok:' + x.code);
        return true;
      });
      this.send(m);
    });
  }
  close() { try { this.ws.close(); } catch { /* đã đóng */ } }
}

let seq = 0;
async function account(name) {
  for (const k of [...hub.fails.keys()]) if (k.startsWith('reg:')) hub.fails.delete(k);
  const c = await Client.guest();
  const username = name || 'rp_' + (++seq);
  await c.req({ t: 'register', terms: TERMS_VERSION, username, password: PW }, 'welcome');
  c.uid = c.me.uid;
  c.username = username;
  return c;
}
const until = async (fn, ms = 4000) => { const t0 = Date.now(); while (!fn()) { if (Date.now() - t0 > ms) throw new Error('Hết giờ: ' + fn); await new Promise((r) => setTimeout(r, 10)); } };
const queue = async (status = 'open') => (await boss.req({ t: 'adminReports', status }, 'adminReports')).list;
const act = (id, action, note, status) => boss.req({ t: 'adminReportAct', id, action, note, status }, 'adminReports');
const findRep = (list, id) => list.find((r) => r.id === id);
const resetReportLimit = (c) => hub.fails.delete('report:' + c.uid); // hạn mức 10 báo cáo / 10 phút: bài thử tách từng giai đoạn
const lastReportId = () => S.db.prepare('SELECT MAX(id) AS id FROM reports').get().id;
/** Báo cáo thành công → id báo cáo vừa tạo. */
async function file(c, msg) {
  assert.strictEqual(await c.code({ t: 'report', ...msg }), 'ok:reported', JSON.stringify(msg));
  return lastReportId();
}
function setAvatar(uid) { hub.avatarDb().set(uid, 'image/png', PNG); const u = S.users.get(uid); u.avatar = { v: 7 }; S.touch(u); }
async function makeClub(owner, name) {
  const { id } = await owner.req({ t: 'clubCreate', name, join: 'open' }, 'clubCreated');
  await boss.req({ t: 'adminReview', kind: 'club', id, approve: true }, 'adminQueue');
  return id;
}
async function makeTour(owner, name) {
  const { id } = await owner.req({ t: 'tourCreate', name, format: 'arena', startsAt: Date.now() + 3600000, timeLimit: 30, minutes: 30, rated: false }, 'tourCreated');
  await boss.req({ t: 'adminReview', kind: 'tour', id, approve: true }, 'adminQueue');
  return id;
}
const SPEC = { sport: 'football', stages: [{ type: 'roundrobin', groups: 1 }] };
const TEAMS = ['Đội 1', 'Đội 2', 'Đội 3', 'Đội 4'];

// ---------------------------------------------------------------------------------------------------------------------
Object.defineProperty(env, 'seq', { get: () => seq });
Object.assign(env, { up, down, Client, account, until, queue, act, findRep, resetReportLimit, lastReportId, file, setAvatar, makeClub, makeTour, SPEC, TEAMS, PNG, PW, mails });
module.exports = env;
