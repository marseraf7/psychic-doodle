// Công tắc người chết của soát chơi đẹp (P5, docs/danh-gia-12-khai-niem-laplace-04-12-2026.md mục 12): đếm ván giữa hai tài
// khoản đã lưu và số lần fpOnSettle chạy xong; có ván mà chưa lần nào chạy xong → báo động cho quản trị viên (fpQueue.alarm).
// Chạy: npm test
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { Store } = require('../src/store.js');
const { Hub } = require('../src/hub.js');
const { FP_ALARM_GAMES, FP_WINDOW_MS } = require('../src/hub/fairplay.js');

async function setup(t) {
  const store = new Store(null);
  const hub = new Hub({ store, admins: ['boss'] });
  const err = console.error;
  const logged = [];
  console.error = (...a) => logged.push(a.join(' '));
  t.after(() => { console.error = err; hub.close(); });
  let n = 0;
  const login = async (username) => {
    const u = store.users.get([...store.users.values()].find((x) => x.username === username)?.id) || store.createUser({ username, name: username });
    const c = { ip: '10.2.0.' + (++n), ua: 'test', got: [], send: (m) => c.got.push(m), sendRaw() {} };
    hub.connect(c);
    await hub.handle(c, { t: 'hello', token: store.newSession(u.id, {}), guestKey: 'x'.repeat(20) });
    return c;
  };
  /** Một ván thật giữa hai tài khoản: X thắng 5 quân hàng ngang. */
  const playGame = async (a, b) => {
    await hub.handle(a, { t: 'createRoom' });
    const room = hub.roomFor(a.pid);
    await hub.handle(b, { t: 'joinRoom', code: room.code, password: room.password });
    for (let i = 0; i < 5; i++) {
      await hub.handle(a, { t: 'move', x: i, y: 0 });
      if (i < 4) await hub.handle(b, { t: 'move', x: i, y: 2 });
    }
    assert.ok(room.winner === 1, 'ván kết thúc, X thắng');
    await hub.handle(a, { t: 'leaveRoom' });
    await hub.handle(b, { t: 'leaveRoom' });
  };
  return { store, hub, login, playGame, logged };
}

test('ván giữa hai tài khoản: đếm ván đã lưu và lần soát chạy xong, không báo động', async (t) => {
  const { hub, login, playGame } = await setup(t);
  const a = await login('an'), b = await login('binh');
  await playGame(a, b);
  assert.strictEqual(hub.fpTally.games, 1);
  assert.strictEqual(hub.fpTally.ok, 1);
  hub.fpWatch();
  assert.strictEqual(hub.fpAlarm || null, null);
});

test('đường soát gãy im lặng: đủ ván mà không lần nào chạy xong → báo động, quản trị viên thấy; chạy lại được thì tắt', async (t) => {
  const { hub, login, playGame, logged } = await setup(t);
  const a = await login('an'), b = await login('binh'), boss = await login('boss');
  const real = hub.fpOnSettle;
  hub.fpOnSettle = () => {}; // giả một lần sửa code làm đường soát không còn chạy (lời gọi bị bỏ / trả về sớm)
  for (let i = 0; i < FP_ALARM_GAMES; i++) {
    await playGame(a, b);
    if (i < FP_ALARM_GAMES - 1) { hub.fpWatch(); assert.strictEqual(hub.fpAlarm || null, null, `mới ${i + 1} ván: chưa báo`); }
  }
  hub.fpWatch();
  assert.ok(hub.fpAlarm && hub.fpAlarm.games === FP_ALARM_GAMES, 'đủ ván: báo động');
  assert.ok(logged.some((l) => l.includes('[fairplay] CẢNH BÁO')), 'ghi log lỗi');
  hub.fpWatch();
  assert.strictEqual(logged.filter((l) => l.includes('[fairplay] CẢNH BÁO')).length, 1, 'mỗi cửa sổ chỉ ghi log một lần');
  await hub.handle(boss, { t: 'fpQueue' });
  const q = boss.got.filter((m) => m.t === 'fpQueue').pop();
  assert.ok(q && q.alarm && q.alarm.games === FP_ALARM_GAMES, 'hàng chờ quản trị kèm báo động');
  // Sửa xong: ván kế tiếp soát chạy được → tắt báo động
  hub.fpOnSettle = real;
  await playGame(a, b);
  hub.fpWatch();
  assert.strictEqual(hub.fpAlarm, null);
});

test('hết cửa sổ 24 giờ thì đếm lại từ đầu', async (t) => {
  const { hub } = await setup(t);
  const tally = hub.fpTallyOf();
  tally.games = 3; tally.ok = 3;
  hub.fpWatch(tally.since + FP_WINDOW_MS);
  assert.strictEqual(hub.fpTally.games, 0);
  assert.strictEqual(hub.fpTally.since, tally.since + FP_WINDOW_MS);
});
