// Quy ước "không await giữa kiểm tra và ghi" (P5, docs/danh-gia-12-khai-niem-laplace-04-12-2026.md mục 10):
// lệnh kiểm mật khẩu (băm chạy bất đồng bộ) phải kiểm lại sau lần chờ – trong lúc băm mà mật khẩu bị đổi / đặt lại ở nơi
// khác (thường vì mật khẩu cũ đã lộ) thì mật khẩu cũ không còn đăng nhập, đổi mật khẩu, đổi email hay xoá tài khoản được.
// Chạy: npm test
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { Store, hashPassword } = require('../src/store.js');
const { Hub } = require('../src/hub.js');

async function setup(t) {
  const store = new Store(null);
  const hub = new Hub({ store });
  t.after(() => hub.close());
  const user = store.createUser({ username: 'minh', name: 'Minh', pass: await hashPassword('mat-khau-cu-1') });
  let n = 0;
  const conn = async (token) => {
    const c = { ip: '10.1.0.' + (++n), ua: 'test', got: [], send: (m) => c.got.push(m), sendRaw() {} };
    hub.connect(c);
    await hub.handle(c, { t: 'hello', token, guestKey: ('khach-' + n).padEnd(20, 'x'), guestName: 'K' });
    return c;
  };
  const errOf = (c) => (c.got.filter((m) => m.t === 'error').pop() || {}).code;
  /** Mật khẩu bị đổi ở thiết bị khác (đổi đồng bộ ngay lúc lệnh kia còn đang băm). */
  const changedElsewhere = async () => { const p = await hashPassword('mat-khau-moi-2'); return () => { user.pass = p; }; };
  return { store, hub, user, conn, errOf, changedElsewhere };
}

test('đăng nhập bình thường vẫn được (đối chứng)', async (t) => {
  const { conn, hub, user } = await setup(t);
  const c = await conn();
  await hub.handle(c, { t: 'login', username: 'minh', password: 'mat-khau-cu-1' });
  assert.strictEqual(c.pid, 'u_' + user.id);
});

test('đăng nhập bằng mật khẩu cũ: mật khẩu đổi trong lúc băm → không cấp phiên', async (t) => {
  const { conn, hub, user, errOf, changedElsewhere } = await setup(t);
  const swap = await changedElsewhere();
  const c = await conn();
  const guest = c.pid;
  const p = hub.handle(c, { t: 'login', username: 'minh', password: 'mat-khau-cu-1' });
  swap();
  await p;
  assert.strictEqual(errOf(c), 'bad_login');
  assert.strictEqual(c.pid, guest, 'vẫn là khách');
  assert.ok(!c.got.some((m) => m.t === 'auth'), 'không nhận token phiên');
  assert.ok(user.pass, 'mật khẩu mới giữ nguyên');
});

test('đổi / đặt email / xoá tài khoản bằng mật khẩu cũ: mật khẩu đổi trong lúc băm → từ chối, không ghi gì', async (t) => {
  const { conn, hub, user, store, errOf, changedElsewhere } = await setup(t);
  const token = store.newSession(user.id, {});
  for (const msg of [
    { t: 'changePassword', current: 'mat-khau-cu-1', next: 'ke-xau-dat-3' },
    { t: 'setEmail', email: 'ke-xau@example.com', password: 'mat-khau-cu-1' },
    { t: 'deleteAccount', password: 'mat-khau-cu-1' },
  ]) {
    const swap = await changedElsewhere();
    user.pass = await hashPassword('mat-khau-cu-1'); // mỗi lượt bắt đầu từ mật khẩu cũ
    const c = await conn(token);
    assert.strictEqual(c.pid, 'u_' + user.id);
    const p = hub.handle(c, msg);
    swap();
    const newPass = user.pass;
    await p;
    assert.strictEqual(errOf(c), 'wrong_password', `${msg.t}: báo sai mật khẩu`);
    assert.strictEqual(user.pass, newPass, `${msg.t}: mật khẩu mới không bị ghi đè`);
    assert.strictEqual(store.users.get(user.id), user, `${msg.t}: tài khoản còn nguyên`);
    assert.ok(!user.email && !(user.emailPending && user.emailPending.email), `${msg.t}: email không đổi`);
  }
});
