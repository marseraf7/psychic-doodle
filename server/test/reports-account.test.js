// Kiểm thử "Báo cáo nội dung" (A4) phần 2: khoá / mở khoá tài khoản, thư báo cho người bị xử lý, adminCount, di chuyển CSDL cũ, nhật ký + bản xuất dữ liệu.
// Phần 1: reports.test.js. Dùng chung: reports-env.js. Chạy: npm test
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');
const { openDb } = require('../src/store-schema.js');
const { TERMS_VERSION } = require('../src/terms.js');
const env = require('./reports-env.js');
const { Client, account, until, queue, act, findRep, file, PW, mails } = env;

let hub, S, boss;
test.before(async () => { await env.up(); ({ hub, S, boss } = env); });
test.after(() => env.down());

test('khoá tài khoản: chặn đăng nhập (mật khẩu, Google, phiên cũ), đăng xuất mọi phiên, ẩn khỏi tìm kiếm / xếp hạng, mở khoá', async () => {
  const rep = await account();
  const owner = await account();
  const ownerTwo = await Client.guest(); // thiết bị thứ hai của cùng tài khoản
  await ownerTwo.req({ t: 'login', username: owner.username, password: PW }, 'welcome');
  assert.strictEqual(S.sessionsOf(owner.uid).length, 2);
  // Chưa bị khoá: tìm được, có hồ sơ
  const u = S.users.get(owner.uid);
  u.bio = 'bio của người sắp bị khoá';
  const find = async () => (await rep.req({ t: 'userSearch', q: owner.username, rid: 1 }, 'userSearch')).users.some((x) => x.id === owner.uid);
  assert.ok(await find());
  assert.ok((await rep.req({ t: 'profile', id: owner.uid }, 'profile')).profile);
  const id = await file(rep, { kind: 'bio', ref: owner.uid, reason: 'minor_safety' });
  assert.strictEqual((await queue()).find((v) => v.id === id).target.suspended, false);

  const outs = [owner.wait('loggedOut'), ownerTwo.wait('loggedOut')];
  const res = await act(id, 'suspend', 'Vi phạm an toàn trẻ em');
  const [o1, o2] = await Promise.all(outs);
  assert.strictEqual(o1.reason, 'suspended');
  assert.strictEqual(o2.args.reason, 'Vi phạm an toàn trẻ em');
  assert.strictEqual(u.suspended.reason, 'Vi phạm an toàn trẻ em');
  assert.strictEqual(u.suspended.by, boss.uid);
  assert.ok(u.suspended.at <= Date.now());
  assert.strictEqual(S.sessionsOf(owner.uid).length, 0, 'mọi phiên bị xoá');
  assert.ok(!hub.isOnline('u_' + owner.uid));
  assert.strictEqual(findRep(res.list, id), undefined, 'báo cáo thành actioned');
  assert.strictEqual(S.modReport(id).action, 'suspend');
  assert.ok(S.modEvidence(id), 'khoá giữ bằng chứng');
  assert.strictEqual(findRep(await queue('all'), id).target.suspended, true);
  // Đăng nhập mật khẩu bị chặn (kèm lý do)
  const c1 = await Client.guest();
  c1.send({ t: 'login', username: owner.username, password: PW });
  const e1 = await c1.wait('error');
  assert.strictEqual(e1.code, 'account_suspended');
  assert.strictEqual(e1.args.reason, 'Vi phạm an toàn trẻ em');
  assert.match(e1.msg, /Vi phạm an toàn trẻ em/);
  // Sai mật khẩu vẫn chỉ là bad_login (không lộ cờ cho người không có mật khẩu)
  c1.send({ t: 'login', username: owner.username, password: 'sai-mat-khau-1' });
  assert.strictEqual((await c1.wait('error', (m) => m.code === 'bad_login')).code, 'bad_login');
  // Phiên cũ (token) còn sót: bị bỏ + báo lỗi, vào như khách
  const token = S.newSession(owner.uid, {});
  const c2 = await Client.open();
  const errP = c2.wait('error'), welcomeP = c2.wait('welcome');
  c2.send({ t: 'hello', token, guestKey: crypto.randomBytes(16).toString('hex') });
  assert.strictEqual((await errP).code, 'account_suspended');
  assert.strictEqual((await welcomeP).me.guest, true);
  assert.strictEqual(S.userByToken(token), null, 'phiên bị xoá');
  // Ẩn khỏi tìm kiếm / xếp hạng / hồ sơ (người thường); quản trị viên vẫn xem được
  assert.ok(!(await find()));
  assert.ok(!hub.ranked(null).some((e) => e.u.id === owner.uid));
  assert.strictEqual(await rep.code({ t: 'profile', id: owner.uid }), 'player_not_found');
  assert.ok((await boss.req({ t: 'profile', id: owner.uid }, 'profile')).profile, 'quản trị viên vẫn xem được hồ sơ');
  // Không báo cáo được nội dung của tài khoản đã bị khoá (đã gỡ khỏi công khai)
  assert.strictEqual(await rep.code({ t: 'report', kind: 'bio', ref: owner.uid, reason: 'spam' }), 'report_gone');
  // Mở khoá
  const un = await act(id, 'unsuspend', '', 'all');
  assert.strictEqual(S.users.get(owner.uid).suspended, undefined);
  assert.strictEqual(findRep(un.list, id).target.suspended, false);
  assert.strictEqual(findRep(un.list, id).status, 'actioned', 'mở khoá không đổi trạng thái báo cáo');
  const c3 = await Client.guest();
  await c3.req({ t: 'login', username: owner.username, password: PW }, 'welcome');
  assert.ok(await find());
  const log = (await boss.req({ t: 'adminModLog' }, 'adminModLog')).list;
  assert.deepStrictEqual(log.slice(0, 2).map((l) => l.action), ['unsuspend', 'suspend']);
  [rep, owner, ownerTwo, c1, c2, c3].forEach((x) => x.close());
});

test('khoá tài khoản Google: đăng nhập Google và đặt lại mật khẩu đều bị chặn', async () => {
  for (const k of [...hub.fails.keys()]) if (k.startsWith('google:') || k.startsWith('reg:')) hub.fails.delete(k);
  const rep = await account();
  const g1 = await Client.guest();
  g1.send({ t: 'google', credential: 'ok:sub-susp:susp@example.com:Người Google', terms: TERMS_VERSION });
  await g1.wait('auth');
  const uid = hub.store.byGoogle.get('sub-susp').id;
  S.users.get(uid).bio = 'bio google';
  const id = await file(rep, { kind: 'bio', ref: uid, reason: 'illegal' });
  const out = g1.wait('loggedOut');
  await act(id, 'suspend', 'Khoá thử');
  await out;
  const g2 = await Client.guest();
  g2.send({ t: 'google', credential: 'ok:sub-susp:susp@example.com:Người Google', terms: TERMS_VERSION });
  assert.strictEqual((await g2.wait('error')).code, 'account_suspended');
  assert.strictEqual(S.users.get(uid).suspended.reason, 'Khoá thử');
  // Khoá rồi mở khoá → Google đăng nhập lại được
  await act(id, 'unsuspend', '');
  const g3 = await Client.guest();
  g3.send({ t: 'google', credential: 'ok:sub-susp:susp@example.com:Người Google', terms: TERMS_VERSION });
  await g3.wait('auth');
  // Đặt lại mật khẩu: tài khoản bị khoá không đăng nhập được qua đường này, mật khẩu không đổi
  const o = await account();
  S.setEmail(S.users.get(o.uid), 'reset-susp@example.com');
  const idO = await file(rep, { id: o.uid, reason: 'abuse' });
  await act(idO, 'suspend', 'Khoá thử 2');
  S.setReset(o.uid, '123456', 60000);
  const passBefore = JSON.stringify(S.users.get(o.uid).pass);
  const c = await Client.guest();
  c.send({ t: 'reset', login: o.username, code: '123456', password: 'mat-khau-moi-9X' });
  assert.strictEqual((await c.wait('error')).code, 'account_suspended');
  assert.strictEqual(JSON.stringify(S.users.get(o.uid).pass), passBefore, 'mật khẩu chưa đổi');
  [rep, g1, g2, g3, o, c].forEach((x) => x.close());
});

test('khoá chặn người bị khoá gửi báo cáo / tin nhắn (phòng hờ qua requireUser)', async () => {
  const u = await account();
  const rep = await account();
  S.users.get(u.uid).suspended = { at: Date.now(), reason: 'thử', by: boss.uid };
  // Kết nối đang mở nhưng người dùng vừa bị gắn cờ (không qua đường khoá): mọi lệnh cần tài khoản bị chặn
  assert.strictEqual(await u.code({ t: 'report', id: rep.uid, reason: 'spam' }), 'account_suspended');
  assert.strictEqual(await u.code({ t: 'dmSend', to: rep.uid, text: 'chào' }), 'account_suspended');
  delete S.users.get(u.uid).suspended;
  assert.strictEqual(await u.code({ t: 'report', id: rep.uid, reason: 'spam' }), 'ok:reported');
  [u, rep].forEach((x) => x.close());
});

test('thư báo cho người bị xử lý: có email đã xác minh thì gửi (song ngữ), lý do đúng; không có email thì không', async () => {
  mails.length = 0;
  const owner = await account(), noMail = await account(), rep = await account();
  S.setEmail(S.users.get(owner.uid), 'owner-moderated@example.com');
  S.users.get(owner.uid).bio = 'bio';
  S.users.get(noMail.uid).bio = 'bio';
  const id1 = await file(rep, { kind: 'bio', ref: owner.uid, reason: 'abuse' });
  const id2 = await file(rep, { kind: 'bio', ref: noMail.uid, reason: 'abuse' });
  await act(id1, 'hide', 'Bio lăng mạ người khác');
  await act(id2, 'hide', 'Bio lăng mạ người khác');
  await until(() => mails.length === 1);
  assert.strictEqual(mails[0].to, 'owner-moderated@example.com');
  assert.match(mails[0].subject, /Caro x Gomoku/);
  assert.match(mails[0].text, /Reason: Bio lăng mạ người khác/);
  assert.match(mails[0].text, /Lý do: Bio lăng mạ người khác/);
  assert.match(mails[0].text, /appeal/i);
  assert.match(mails[0].text, /phản đối/);
  await new Promise((r) => setTimeout(r, 50));
  assert.strictEqual(mails.length, 1, 'không email thì không gửi');
  [owner, noMail, rep].forEach((x) => x.close());
});

test('adminCount: báo cáo đang mở được tính cùng CLB / giải chờ duyệt, và giảm khi xử lý; welcome của quản trị viên mang số đúng', async () => {
  const owner = await account(), rep = await account();
  S.users.get(owner.uid).bio = 'bio đếm';
  const n0 = hub.pendingCount();
  const up = boss.wait('adminCount', (m) => m.n === n0 + 1);
  const id = await file(rep, { kind: 'bio', ref: owner.uid, reason: 'spam' });
  await up;
  assert.strictEqual(hub.pendingCount(), n0 + 1);
  const down = boss.wait('adminCount', (m) => m.n === n0);
  await act(id, 'dismiss', '');
  await down;
  assert.strictEqual(hub.pendingCount(), n0);
  // Kết nối mới của quản trị viên nhận số khi vào
  const b2 = await Client.guest();
  const w = b2.wait('adminCount');
  b2.send({ t: 'login', username: 'boss', password: PW });
  assert.strictEqual((await w).n, n0);
  [owner, rep, b2].forEach((x) => x.close());
});

test('di chuyển CSDL cũ: bảng reports cũ được thêm cột; báo cáo cũ đọc được (kind user, status open); chạy lại không lỗi', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'caro-reports-'));
  const file = path.join(dir, 'old.db');
  const old = new DatabaseSync(file);
  old.exec('CREATE TABLE reports (id INTEGER PRIMARY KEY AUTOINCREMENT, reporter TEXT, target TEXT, reason TEXT, context TEXT, created INTEGER);');
  old.prepare('INSERT INTO reports (reporter, target, reason, context, created) VALUES (?, ?, ?, ?, ?)').run('r1', 't1', 'spam', 'ctx', 111);
  old.close();
  for (let i = 0; i < 2; i++) { // lần hai: không ALTER lại
    const db = openDb(file);
    const cols = db.prepare('PRAGMA table_info(reports)').all().map((c) => c.name);
    for (const c of ['kind', 'ref', 'note', 'status', 'resolved_at', 'resolved_by', 'action']) assert.ok(cols.includes(c), 'có cột ' + c);
    const r = db.prepare('SELECT * FROM reports WHERE id = 1').get();
    assert.strictEqual(r.kind, 'user');
    assert.strictEqual(r.status, 'open');
    assert.strictEqual(r.ref, null);
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((x) => x.name);
    assert.ok(tables.includes('report_evidence') && tables.includes('moderation_log'));
    db.close();
  }
  fs.rmSync(dir, { recursive: true, force: true });
});

test('nhật ký xử lý giữ 12 tháng, dọn cùng nhịp với bằng chứng; bản xuất dữ liệu của người gửi có kind / ref / note / status', async () => {
  S.db.prepare('INSERT INTO moderation_log (at, admin, action, kind, ref, target_uid, reason, report_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(Date.now() - 366 * 24 * 3600 * 1000, 'a', 'hide', 'bio', 'x', 'y', 'cũ', 1);
  S.db.prepare('INSERT INTO moderation_log (at, admin, action, kind, ref, target_uid, reason, report_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(Date.now() - 300 * 24 * 3600 * 1000, 'a', 'hide', 'bio', 'x', 'y', 'còn hạn', 1);
  assert.ok(S.modPrune(Date.now(), true) >= 1);
  const rows = S.modLogList(500).map((l) => l.reason);
  assert.ok(!rows.includes('cũ'));
  assert.ok(rows.includes('còn hạn'));
  assert.strictEqual(S.modPrune(Date.now()), 0, 'không ép thì mỗi ngày một lần');
  // Bản xuất dữ liệu
  const owner = await account(), rep = await account();
  S.users.get(owner.uid).bio = 'bio xuất';
  const id = await file(rep, { kind: 'bio', ref: owner.uid, reason: 'illegal', note: 'ghi chú' });
  const id2 = await file(rep, { id: owner.uid, reason: 'spam' });
  const mine = S.exportUser(S.users.get(rep.uid)).reportsFiled;
  const x = mine.find((r) => r.kind === 'bio');
  assert.strictEqual(x.reason, 'illegal');
  assert.strictEqual(x.note, 'ghi chú');
  assert.strictEqual(x.status, 'open');
  assert.strictEqual(x.about.displayName, S.users.get(owner.uid).name);
  assert.ok(!('contentId' in x), 'không lộ mã người khác');
  assert.strictEqual(mine.find((r) => r.kind === 'user').status, 'open');
  assert.ok(!JSON.stringify(mine).includes('bio xuất'), 'bằng chứng không nằm trong bản xuất');
  // Bản xuất của người BỊ báo cáo không có báo cáo / bằng chứng
  assert.ok(!JSON.stringify(S.exportUser(S.users.get(owner.uid))).includes('ghi chú'));
  await act(id, 'dismiss', '');
  await act(id2, 'dismiss', '');
  assert.strictEqual(S.exportUser(S.users.get(rep.uid)).reportsFiled.find((r) => r.kind === 'bio').status, 'dismissed');
  [owner, rep].forEach((c) => c.close());
});
