// Liveness của ván online (P5, docs/danh-gia-12-khai-niem-laplace-04-12-2026.md mục 9):
//  - test tính chất: chuỗi ngẫu nhiên vào phòng / đi nước / rớt mạng / nối lại / chờ, đồng hồ giả (node:test mock.timers) –
//    sau mỗi bước không có ván đang chạy nào thiếu hẹn giờ; dừng mọi thao tác thì ván có giờ kết thúc trong hạn, cả hai rớt
//    mạng thì mọi ván kết thúc trong hạn xử thua;
//  - người gác (hub/liveness.js): cố tình làm mất hẹn giờ → sweep() dựng lại, đếm heals, ván vẫn kết thúc.
// Chạy: npm test
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { Store } = require('../src/store.js');
const { Hub } = require('../src/hub.js');
const { OFFLINE_FORFEIT_MS } = require('../src/hub/shared.js');

const T0 = Date.UTC(2026, 11, 4, 3, 0, 0);

/** Số ngẫu nhiên lặp lại được theo hạt giống (mulberry32). */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hub thật trên CSDL trong bộ nhớ, đồng hồ giả; người chơi là kết nối giả (không WebSocket). */
function world(t) {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: T0 });
  const store = new Store(null);
  const hub = new Hub({ store });
  const warn = console.warn;
  console.warn = () => {}; // người gác ghi log mỗi lần sửa: test đếm qua hub.heals, không in ra
  t.after(() => { console.warn = warn; hub.close(); });
  let ip = 0;
  const players = {};
  const player = (name) => {
    const key = ('khoa-khach-' + name).padEnd(20, 'x');
    const P = { name, conn: null, last: null };
    P.connect = async () => {
      const conn = { ip: '10.0.0.' + (++ip % 250), ua: 'test', send: (m) => { if (m.t === 'room') P.last = m.room; }, sendRaw() {} };
      hub.connect(conn);
      await hub.handle(conn, { t: 'hello', guestKey: key, guestName: name });
      P.conn = conn;
      P.pid = conn.pid;
    };
    P.drop = () => { if (P.conn) { hub.disconnect(P.conn); P.conn = null; } };
    P.send = (msg) => (P.conn ? hub.handle(P.conn, msg) : null);
    players[name] = P;
    return P;
  };
  const tick = (ms) => { for (let left = ms; left > 0; left -= 1000) t.mock.timers.tick(Math.min(1000, left)); };
  return { hub, player, tick, players };
}

/** Kiểm bất biến độc lập với người gác (không gọi liveAudit): trả về chuỗi mô tả chỗ sai, hoặc ''. */
function broken(hub) {
  const now = Date.now();
  for (const room of hub.rooms.values()) {
    if (!room.active) continue;
    if (room.turnEndsAt && room.clockAt !== room.turnEndsAt) return `phòng ${room.code}: hạn lượt ${room.turnEndsAt} nhưng hẹn giờ cho ${room.clockAt}`;
    if (room.turnEndsAt && now > room.turnEndsAt + 50 + room.lagGrace() + 2000) return `phòng ${room.code}: hạn lượt đã qua ${now - room.turnEndsAt} ms`;
    for (const p of room.players) if (!hub.isOnline(p.id) && !hub.forfeitTimers.has(p.id)) return `phòng ${room.code}: ${p.id} rớt mạng không có hẹn giờ xử thua`;
  }
  return '';
}

const TCS = [{ timeLimit: 10 }, { timeLimit: 30 }, { clock: '1+0' }, { clock: '3+2' }, {}]; // {} = không giới hạn thời gian
const OPENINGS = ['free', 'free', 'swap2'];

/** Một kịch bản ngẫu nhiên: A tạo phòng, B vào, rồi steps bước thao tác. Trả về thông tin để kiểm hậu điều kiện. */
async function episode(t, seed, steps) {
  const r = rng(seed);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const W = world(t);
  const A = W.player('An'), B = W.player('Binh');
  await A.connect(); await B.connect();
  const tc = pick(TCS);
  await A.send({ t: 'createRoom', ...tc, opening: pick(OPENINGS), public: r() < 0.3 });
  const room = W.hub.roomFor(A.pid);
  assert.ok(room, `seed ${seed}: tạo được phòng`);
  await B.send({ t: 'joinRoom', code: room.code, password: room.password });
  const used = new Set();
  for (let i = 0; i < steps && room.active; i++) {
    const P = r() < 0.5 ? A : B;
    const roll = r();
    if (roll < 0.45) {
      // Đi nước (có thể sai lượt / ô đã có: máy chủ báo lỗi, không đổi trạng thái)
      let x, y;
      do { x = Math.floor(r() * 9) - 4; y = Math.floor(r() * 9) - 4; } while (used.has(x + ',' + y) && used.size < 81);
      if (room.phase) await P.send({ t: 'swap', choice: pick(['x', 'o', 'place']) });
      else if (await P.send({ t: 'move', x, y }) !== null && room.board.moves.some((m) => m.x === x && m.y === y)) used.add(x + ',' + y);
    } else if (roll < 0.6) P.drop();
    else if (roll < 0.75) { if (!P.conn) await P.connect(); }
    else if (roll < 0.78) await P.send({ t: 'resign' });
    else if (roll < 0.8 && tc.clock) await P.send({ t: 'moretime' });
    else W.tick(Math.floor(r() * 25000));
    const bad = broken(W.hub);
    assert.strictEqual(bad, '', `seed ${seed}, bước ${i}: ${bad}`);
  }
  // sweep() đã tự chạy mỗi 60 giây trong lúc chờ: đường bình thường không bao giờ cần người gác sửa
  assert.deepStrictEqual(W.hub.heals, { clock: 0, forfeit: 0, stale: 0 }, `seed ${seed}: người gác phải sửa – có nhánh làm mất hẹn giờ`);
  return { W, A, B, room, tc };
}

test('tính chất: sau mỗi bước, mọi ván đang chạy đều có hẹn giờ (200 kịch bản ngẫu nhiên)', async (t) => {
  for (let seed = 1; seed <= 200; seed++) {
    await t.test(`seed ${seed}`, async (st) => { await episode(st, seed, 40); });
  }
});

test('tính chất: không ai thao tác nữa thì ván có giờ kết thúc trong hạn', async (t) => {
  for (let seed = 1001; seed <= 1080; seed++) {
    await t.test(`seed ${seed}`, async (st) => {
      const { W, room, tc } = await episode(st, seed, 25);
      if (!room.active || (!tc.clock && !tc.timeLimit && !room.firstMoveMs)) return; // ván không giới hạn mà cả hai còn online: được phép chờ
      // Hạn lớn nhất: đồng hồ tổng 3 phút (+ cộng giờ, + 15 giây mỗi lần cho thêm) hoặc 30 giây/nước, hoặc hạn xử thua rớt mạng
      W.tick(Math.max(OFFLINE_FORFEIT_MS, 10 * 60 * 1000) + 5000);
      assert.ok(!room.active, `seed ${seed}: ván ${JSON.stringify(tc)} vẫn chạy sau khi hết mọi hạn (lượt ${room.turnEndsAt}, giờ ${Date.now()})`);
    });
  }
});

test('tính chất: cả hai rớt mạng thì mọi ván kết thúc trong hạn xử thua', async (t) => {
  for (let seed = 2001; seed <= 2080; seed++) {
    await t.test(`seed ${seed}`, async (st) => {
      const { W, A, B, room } = await episode(st, seed, 25);
      A.drop(); B.drop();
      W.tick(OFFLINE_FORFEIT_MS + 2000);
      assert.ok(!room.active, `seed ${seed}: ván vẫn chạy ${OFFLINE_FORFEIT_MS + 2000} ms sau khi cả hai rớt mạng`);
      assert.strictEqual(W.hub.heals.clock + W.hub.heals.forfeit, 0, 'đường bình thường không cần người gác');
    });
  }
});

test('người gác: hẹn giờ hết lượt bị mất → sweep() dựng lại, ván vẫn kết thúc', async (t) => {
  const W = world(t);
  const A = W.player('An'), B = W.player('Binh');
  await A.connect(); await B.connect();
  await A.send({ t: 'createRoom', timeLimit: 10 });
  const room = W.hub.roomFor(A.pid);
  await B.send({ t: 'joinRoom', code: room.code, password: room.password });
  await A.send({ t: 'move', x: 0, y: 0 });
  assert.ok(room.active && room.turnEndsAt);
  assert.deepStrictEqual(W.hub.liveAudit(), [], 'bình thường không có gì lệch');
  // Giả một nhánh code quên hẹn lại: huỷ hẹn giờ nhưng vẫn giữ dấu "đã hẹn"
  clearTimeout(room.clockTimer);
  W.tick(10 * 1000 + 2000);
  assert.ok(room.active, 'không có hẹn giờ: ván treo dù đã hết lượt');
  assert.deepStrictEqual(W.hub.liveAudit().map((b) => b.kind), [], 'chưa quá ngưỡng 5 giây: chưa coi là lệch');
  W.tick(5000);
  assert.deepStrictEqual(W.hub.liveAudit().map((b) => b.kind), ['clock']);
  W.hub.sweep();
  W.tick(100);
  assert.ok(!room.active && room.reason === 'time', 'người gác dựng lại hẹn giờ: hết lượt xử thua như thường');
  assert.strictEqual(W.hub.heals.clock, 1);
  assert.deepStrictEqual(W.hub.liveAudit(), []);
});

test('người gác: hạn lượt đổi mà không hẹn lại → sweep() hẹn theo hạn mới', async (t) => {
  const W = world(t);
  const A = W.player('An'), B = W.player('Binh');
  await A.connect(); await B.connect();
  await A.send({ t: 'createRoom', clock: '3+2' });
  const room = W.hub.roomFor(A.pid);
  await B.send({ t: 'joinRoom', code: room.code, password: room.password });
  await A.send({ t: 'move', x: 0, y: 0 });
  room.turnEndsAt -= 120 * 1000; // ví dụ: một lệnh trừ giờ quên gọi broadcastRoom
  assert.deepStrictEqual(W.hub.liveAudit().map((b) => b.kind), ['clock']);
  W.hub.sweep();
  assert.strictEqual(room.clockAt, room.turnEndsAt, 'đã hẹn đúng hạn mới');
  W.tick(61 * 1000);
  assert.ok(!room.active, 'hết giờ theo hạn mới, không phải hạn cũ');
});

test('người gác: người rớt mạng không có hẹn giờ xử thua → sweep() hẹn lại, đối thủ thắng sau đủ hạn', async (t) => {
  const W = world(t);
  const A = W.player('An'), B = W.player('Binh');
  await A.connect(); await B.connect();
  await A.send({ t: 'createRoom' }); // không giới hạn thời gian: chỉ có hẹn giờ xử thua mới kết thúc được ván
  const room = W.hub.roomFor(A.pid);
  await B.send({ t: 'joinRoom', code: room.code, password: room.password });
  await A.send({ t: 'move', x: 0, y: 0 });
  B.drop();
  clearTimeout(W.hub.forfeitTimers.get(B.pid));
  W.hub.forfeitTimers.delete(B.pid); // giả một nhánh code làm mất hẹn giờ
  W.tick(1000); // sweep() tự chạy mỗi 60 giây (đồng hồ giả bắt đầu từ lúc dựng Hub): kiểm trước lượt đó
  assert.ok(room.active, 'không có hẹn giờ: A phải chờ');
  assert.deepStrictEqual(W.hub.liveAudit().map((b) => b.kind), ['forfeit']);
  W.hub.sweep();
  assert.strictEqual(W.hub.heals.forfeit, 1);
  assert.ok(A.last.players.find((p) => p.id === B.pid).offlineLeftMs > 0, 'A thấy đếm ngược ngay sau khi người gác sửa');
  W.tick(OFFLINE_FORFEIT_MS + 1000);
  assert.ok(!room.active && room.reason === 'timeout' && room.winner === room.sideOf(A.pid), 'B bị xử thua sau đủ hạn tính từ lúc sửa');
});

test('người gác: hẹn giờ xử thua sót lại của người đã online → dọn, không làm gì ván', async (t) => {
  const W = world(t);
  const A = W.player('An');
  await A.connect();
  const ghost = setTimeout(() => { throw new Error('không được chạy'); }, 1000);
  W.hub.forfeitTimers.set(A.pid, ghost);
  assert.deepStrictEqual(W.hub.liveAudit().map((b) => b.kind), ['stale']);
  W.hub.liveGuard();
  assert.ok(!W.hub.forfeitTimers.has(A.pid));
  W.tick(2000);
  assert.strictEqual(W.hub.heals.stale, 1);
});
