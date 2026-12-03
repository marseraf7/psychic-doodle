/*
 * Xuất dữ liệu cá nhân (GDPR Điều 15 / 20, NĐ 356/2025 Điều 5 – docs/phap-ly-tuan-thu-02-12-2026.md mục A3):
 *   (a) khách → need_account;
 *   (b) tài khoản có dữ liệu đa dạng → dataExport đủ nhóm; KHÔNG có băm mật khẩu / mã phiên / tin người khác viết / id hay IP người khác;
 *   (c) giới hạn 1 lần / 10 phút;
 *   (d) "phản chiếu deleteUser": mọi bảng deleteUser xoá / sửa phải nằm trong EXPORT_COVERS (kèm khoá có thật trong kết quả) hoặc
 *       EXPORT_EXCLUDED (kèm lý do) – thêm bảng vào deleteUser mà quên khai báo xuất thì bài này đỏ;
 *   (e) xoá tài khoản xong thì không còn gì để xuất; quá cỡ thì bỏ ảnh.
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { ctx, Client, account, until } = require('./otour-client.js');
const { EXPORT_COVERS, EXPORT_EXCLUDED, EXPORT_FORMAT } = require('../src/store-export.js');
const { EvalCache } = require('../src/evalcache.js');
const { TERMS_VERSION } = require('../src/terms.js');

const uidOf = (c) => c.msgs.filter((x) => x.t === 'welcome').pop().me.uid;
const tokenOf = (c) => c.msgs.filter((x) => x.t === 'auth').pop().token;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const SECRET_B = 'TIN-BI-MAT-CUA-B-GUI-CHO-A';
const IP_B = '203.0.113.77';

let A, B, C, D, E, a, b, c, d, e, boss; // client + uid
let tokenA, tokenB, share, tourId, clubId;

/** Dựng một tài khoản A có dữ liệu ở MỌI kho mà deleteUser dọn, cùng 4 người khác có dữ liệu "không được lọt". */

test('dựng dữ liệu: A có bạn, tin nhắn, ván, ảnh, CLB, giải, tiến độ… ; người khác có bí mật riêng', async () => {
  const { app } = ctx;
  const S = app.store;
  for (const k of [...app.hub.fails.keys()]) if (k.startsWith('reg:')) app.hub.fails.delete(k);
  boss = await Client.open();
  await boss.req({ t: 'register', terms: TERMS_VERSION, username: 'boss', password: 'caro-pass1' }, 'welcome', undefined, 15000);
  [A, B, C, D, E] = [await account(), await account(), await account(), await account(), await account()];
  [a, b, c, d, e] = [A, B, C, D, E].map(uidOf);
  tokenA = tokenOf(A); tokenB = tokenOf(B);
  const ua = S.users.get(a), ub = S.users.get(b);

  // Tài khoản: email, Google, ảnh đại diện, tiểu sử, riêng tư, liên kết Telegram
  S.setEmail(ua, 'a-private@example.com');
  S.linkGoogle(ua, { sub: 'g-sub-a', email: 'a-google@example.com' });
  ua.bio = 'Tiểu sử của A'; ua.histVis = 'friends';
  app.hub.avatarDb().set(a, 'image/png', PNG); ua.avatar = { v: 5 };
  S.hlLink('telegram', '777001', a, Date.now(), 100);
  S.hlLink('vk', '888002', b, Date.now(), 100);
  S.touch(ua);

  // Bạn bè: A–B bạn; A gửi lời mời cho C; D gửi lời mời cho A; A chặn E
  A.send({ t: 'friendAdd', username: ub.username });
  await until(() => ub.incoming.includes(a));
  B.send({ t: 'friendRespond', id: a, accept: true });
  await until(() => ua.friends.includes(b));
  A.send({ t: 'friendAdd', username: S.users.get(c).username }); await until(() => ua.outgoing.includes(c));
  D.send({ t: 'friendAdd', username: ua.username }); await until(() => ua.incoming.includes(d));
  A.send({ t: 'block', id: e }); await until(() => ua.blocked.includes(e));

  // Tin nhắn: A gửi B, B gửi A (tin của B không được lọt vào bản xuất của A)
  A.send({ t: 'dmSend', to: b, text: 'xin chao tu A' });
  await until(() => S.listDm(a, b).length === 1);
  B.send({ t: 'dmSend', to: a, text: SECRET_B });
  await until(() => S.listDm(a, b).length === 2);
  A.send({ t: 'dmRead', peer: b, lastId: S.listDm(a, b)[1].id });
  // Báo cáo do A gửi về B; báo cáo do B gửi về A (không được lọt)
  A.send({ t: 'report', id: b, reason: 'spam' }); await until(() => S.reports().some((r) => r.reporter === a));
  B.send({ t: 'report', id: a, reason: 'abuse' }); await until(() => S.reports().some((r) => r.reporter === b));

  // Ván (với B, với khách), đối đầu, điểm, soát chơi đẹp, cặp tính điểm trong ngày
  share = S.recordGame({ kind: 'casual', timeLimit: 30, rule: 'vn', xId: a, oId: b, xName: ua.name, oName: ub.name, winner: 1, reason: 'five', moves: [[7, 7], [7, 8], [8, 7], [8, 8], [9, 7], [9, 8], [10, 7], [10, 8], [11, 7]] });
  S.recordGame({ kind: 'casual', timeLimit: 0, xId: null, oId: a, xName: 'Khách ẩn danh', oName: ua.name, winner: 3, reason: 'draw', moves: [[7, 7], [7, 8]] });
  S.addH2h(a, b, a); S.bumpRated(a, b);
  S.addRatingPoint(a, 'blitz', 1234); S.addRatingPoint(b, 'blitz', 1111);
  S.fpSaveBlur(share, { n: 3, ms: 4500 }, { n: 9, ms: 99999 });
  S.fpEnqueue(share, 'report');
  ua.stats = { wins: 4, losses: 2, draws: 1 }; ua.act = { '2026-12-01': { w: 1, l: 0, d: 0, r: {} } }; ua.tz = 420; ua.tzName = 'Asia/Ho_Chi_Minh';

  // Phiên của B (IP + User-Agent riêng của B; không được lọt) và mã đặt lại mật khẩu của A (băm; không được lọt)
  S.newSession(b, { platform: 'web', ua: 'UA-RIENG-CUA-B', ip: IP_B });
  S.setReset(a, '123456', 600000);

  // Tiến độ, Storm, hạng đấu tuần, nguồn, ván theo lượt, bài lớp học, điểm phân tích
  S.progressSet(a, { pz: { r: 1300, n: 40, ok: 30 }, storm: { best: 22, runs: 3, last: 20 }, habits: { days: ['2026-12-01', '2026-12-02'], best: 2, games: 5 } });
  S.stormAdd(a, 22); S.stormAdd(a, 15);
  S.lgSetDiv(a, 2); S.lgJoin('2026-W49', a, 30); S.lgJoin('2026-W49', b, 30); S.lgPushPair('2026-W49', a, b, a < b ? 'a' : 'b', true);
  S.lgAddHist({ uid: a, div: 1, rank: 3, size: 30, outcome: 'up' }, '2026-W48');
  S.srcForget('u_' + a); S.srcTouch('u_' + a, 'telegram', 'chien-dich-A'); S.srcForget('u_' + b); S.srcTouch('u_' + b, 'web', 'chien-dich-B');
  S.corrPut({ id: '0123456789ab', x: a, o: b, xName: ua.name, oName: ub.name, from: a, rule: 'vn', days: 3, rated: true, status: 'active', moves: [[7, 7]], created: Date.now(), updated: Date.now(), deadline: Date.now() + 86400000, offer: { by: b } });
  S.clsPut({ id: 'abcdef012345', owner: a, ownerName: ua.name, title: 'Nghiên cứu của A', desc: '', vis: 'private', club: null, created: Date.now(), updated: Date.now(), chapters: [], live: { chapter: 0, path: [] } });
  S.clsPut({ id: 'abcdef012346', owner: b, ownerName: ub.name, title: 'Nghiên cứu của B', desc: '', vis: 'public', club: null, created: Date.now(), updated: Date.now(), chapters: [], live: { chapter: 0, path: [] } });
  S.db.prepare('INSERT INTO eval_sub (key, who, nodes, move, score, mate, at) VALUES (?, ?, ?, ?, ?, ?, ?)').run('k1', EvalCache.who(a), 1000, '"h8"', 12, null, Date.now());
  S.db.prepare('INSERT INTO eval_sub (key, who, nodes, move, score, mate, at) VALUES (?, ?, ?, ?, ?, ?, ?)').run('k1', EvalCache.who(b), 1000, '"h8"', 12, null, Date.now());

  // Ảnh trong mô tả
  S.db.prepare('INSERT INTO tour_imgs (id, uid, type, data, at) VALUES (?, ?, ?, ?, ?)').run('img-of-a-1', a, 'image/png', PNG, Date.now());
  S.db.prepare('INSERT INTO tour_imgs (id, uid, type, data, at) VALUES (?, ?, ?, ?, ?)').run('img-of-b-1', b, 'image/png', PNG, Date.now());

  // CLB: A mở CLB (boss duyệt); B vào, chat + chủ đề + bài viết của cả hai
  ({ id: clubId } = await A.req({ t: 'clubCreate', name: 'CLB Xuat Du Lieu', join: 'open' }, 'clubCreated'));
  await boss.req({ t: 'adminReview', kind: 'club', id: clubId, approve: true }, 'adminQueue');
  const club = ctx.app.hub.clubs.get(clubId);
  B.send({ t: 'clubJoin', id: clubId }); await until(() => club.members[b]);
  A.send({ t: 'clubChat', id: clubId, text: 'chat cua A' }); await until(() => S.clubChatList(clubId).length === 1);
  B.send({ t: 'clubChat', id: clubId, text: 'CHAT-CUA-B' }); await until(() => S.clubChatList(clubId).length === 2);
  A.send({ t: 'clubTopicNew', id: clubId, title: 'Chu de cua A', text: 'bai dau cua A' }); await until(() => S.clubTopics(clubId, 50, 0).length === 1);
  const topic = S.clubTopics(clubId, 50, 0)[0].id;
  B.send({ t: 'clubPost', id: clubId, topic, text: 'BAI-CUA-B' }); await until(() => S.clubPosts(topic, 50, 0).length === 2);

  // Giải trực tuyến: boss tạo (đã duyệt), A + B đăng ký; A tự tạo một giải
  const soon = () => Date.now() + 3600000;
  ({ id: tourId } = await boss.req({ t: 'tourCreate', name: 'Giai Cua Boss', format: 'arena', startsAt: soon(), timeLimit: 30, minutes: 30, rated: false }, 'tourCreated'));
  A.send({ t: 'tourJoin', id: tourId }); B.send({ t: 'tourJoin', id: tourId });
  await until(() => ctx.app.hub.tours.get(tourId).players.length === 2);
  await A.req({ t: 'tourCreate', name: 'Giai Cua A Tu Tao', format: 'arena', startsAt: soon(), timeLimit: 30, minutes: 30, rated: true }, 'tourCreated');
  // Giải offline của A (kèm id tài khoản B trong dữ liệu – phải được thay bằng tên) và của B
  const spec = { sport: 'football', stages: [{ type: 'roundrobin', groups: 2, advance: 2 }, { type: 'single', thirdPlace: false }] };
  const { id: otA } = await A.req({ t: 'otCreate', name: 'Cup Cua A', desc: '**Mo ta** cua A', spec, teams: ['Doi 1', 'Doi 2', 'Doi 3', 'Doi 4'] }, 'otCreated');
  const { id: otB } = await B.req({ t: 'otCreate', name: 'Cup Cua B', spec, teams: ['Doi 1', 'Doi 2', 'Doi 3', 'Doi 4'] }, 'otCreated');
  ctx.app.hub.otGet(otA).reg = { ...(ctx.app.hub.otGet(otA).reg || {}), invited: [b] }; // id tài khoản khác nằm trong dữ liệu giải
  ctx.app.store.saveOTour(ctx.app.hub.otGet(otA));
  assert.ok(otB);
});

test('(a) khách: exportData → need_account', async () => {
  const g = await Client.open();
  const err = await g.req({ t: 'exportData' }, 'error');
  assert.strictEqual(err.code, 'need_account');
  assert.strictEqual(err.ctx, 'exportData');
  g.close();
});

test('(b) bản xuất của A: đủ nhóm dữ liệu, đúng nội dung của A', async () => {
  const m = await A.req({ t: 'exportData' }, 'dataExport');
  const x = m.data;
  assert.strictEqual(x.format, EXPORT_FORMAT);
  assert.strictEqual(x.termsVersion, TERMS_VERSION);
  assert.ok(Date.now() - Date.parse(x.exportedAt) < 60000, 'exportedAt dạng ISO 8601, vừa xuất');
  assert.ok(Array.isArray(x.notes) && x.notes.length >= 4 && x.notes.every((n) => typeof n === 'string'));
  // Tài khoản
  assert.strictEqual(x.account.id, a);
  assert.strictEqual(x.account.username, ctx.app.store.users.get(a).username);
  assert.strictEqual(x.account.email, 'a-private@example.com');
  assert.deepStrictEqual(x.account.google, { linked: true, email: 'a-google@example.com', subject: 'g-sub-a' });
  assert.strictEqual(x.account.hasPassword, true);
  assert.strictEqual(x.account.terms.acceptedVersion, TERMS_VERSION);
  assert.match(x.account.createdAt, /^\d{4}-\d\d-\d\dT/);
  assert.strictEqual(x.account.avatar.contentType, 'image/png');
  assert.strictEqual(x.account.avatar.dataUrl, 'data:image/png;base64,' + PNG.toString('base64'));
  assert.deepStrictEqual(x.account.linkedProviders.map((l) => [l.provider, l.externalId]), [['telegram', '777001']], 'chỉ liên kết của A (không có VK của B)');
  assert.strictEqual(x.account.privacy.historyVisibility, 'friends');
  assert.deepStrictEqual(x.account.timezone, { offsetMinutes: 420, name: 'Asia/Ho_Chi_Minh' });
  assert.strictEqual(x.account.bio, 'Tiểu sử của A');
  // Điểm, thống kê, lịch sử điểm, đối đầu
  assert.deepStrictEqual(x.ratings.stats, { wins: 4, losses: 2, draws: 1 });
  assert.ok(x.ratings.pools && Object.keys(x.ratings.pools).length > 0);
  assert.deepStrictEqual(x.ratingHistory.blitz.map((p) => p.rating), [1234]);
  assert.deepStrictEqual(x.headToHead.map((h) => [h.opponent, h.wins, h.losses, h.draws]), [[ctx.app.store.users.get(b).name, 1, 0, 0]]);
  // Ván
  assert.strictEqual(x.games.length, 2);
  const g1 = x.games.find((g) => g.shareCode === share);
  assert.deepStrictEqual([g1.mySide, g1.opponent, g1.result, g1.moves.length, g1.rule], ['X', ctx.app.store.users.get(b).name, 'win', 9, 'vn']);
  assert.deepStrictEqual(g1.leftTab, { count: 3, totalMs: 4500 }, 'chỉ số rời tab của CHÍNH A (không phải của B)');
  assert.strictEqual(x.games.find((g) => g.shareCode !== share).result, 'draw');
  // Bạn bè
  assert.deepStrictEqual(x.friends.friends.map((f) => f.username), [ctx.app.store.users.get(b).username]);
  assert.deepStrictEqual(x.friends.requestsSent.map((f) => f.username), [ctx.app.store.users.get(c).username]);
  assert.deepStrictEqual(x.friends.requestsReceived.map((f) => f.username), [ctx.app.store.users.get(d).username]);
  assert.deepStrictEqual(x.friends.blocked.map((f) => f.username), [ctx.app.store.users.get(e).username]);
  // Tin nhắn: chỉ tin A gửi
  assert.deepStrictEqual(x.messages.sent.map((s) => s.text), ['xin chao tu A']);
  assert.strictEqual(x.messages.sent[0].to.username, ctx.app.store.users.get(b).username);
  assert.strictEqual(x.messages.readState.length, 1);
  // CLB
  assert.deepStrictEqual(x.clubs.memberships.map((k) => [k.id, k.role]), [[clubId, 'owner']]);
  assert.deepStrictEqual(x.clubs.chatMessages.map((k) => k.text), ['chat cua A']);
  assert.deepStrictEqual(x.clubs.forumTopics.map((k) => k.title), ['Chu de cua A']);
  assert.deepStrictEqual(x.clubs.forumPosts.map((k) => k.text), ['bai dau cua A']);
  // Giải trực tuyến: giải của boss (đã đăng ký) + giải A tự tạo
  assert.deepStrictEqual(x.tournaments.map((t) => [t.name, t.roles.join()]).sort(), [['Giai Cua A Tu Tao', 'organizer'], ['Giai Cua Boss', 'player']]);
  assert.strictEqual(x.tournaments.find((t) => t.name === 'Giai Cua Boss').registration.name, ctx.app.store.users.get(a).name);
  assert.strictEqual(x.tournaments.find((t) => t.name === 'Giai Cua A Tu Tao').settings.rated, true);
  // Giải offline: chỉ của A, id của B trong dữ liệu đã thay bằng tên
  assert.deepStrictEqual(x.offlineTournaments.map((t) => t.name), ['Cup Cua A']);
  assert.ok(x.offlineTournaments[0].data && x.offlineTournaments[0].data.owner === a);
  assert.ok(JSON.stringify(x.offlineTournaments[0].data).includes(`[user: ${ctx.app.store.users.get(b).name}]`), 'id tài khoản khác → tên hiển thị');
  // Ảnh trong mô tả
  assert.deepStrictEqual(x.images.map((i) => i.id), ['img-of-a-1']);
  // Tiến độ / Storm / hạng đấu / nguồn / theo lượt / lớp học / phân tích / báo cáo / thiết bị
  assert.strictEqual(x.progress.data.pz.n, 40);
  assert.deepStrictEqual(x.progress.stormRuns.map((r) => r.score), [22, 15]);
  assert.strictEqual(x.league.division.current, 2);
  assert.strictEqual(x.league.weeks.length, 1);
  assert.strictEqual(x.league.history[0].outcome, 'up');
  assert.deepStrictEqual(x.league.pairs.map((p) => [p.opponent, p.results.join()]), [[ctx.app.store.users.get(b).name, 'win']]);
  assert.strictEqual(x.correspondenceGames.length, 1);
  assert.deepStrictEqual([x.correspondenceGames[0].mySide, x.correspondenceGames[0].opponent, x.correspondenceGames[0].invitedByMe], ['X', ctx.app.store.users.get(b).name, true]);
  assert.deepStrictEqual(x.studies.map((s) => s.title), ['Nghiên cứu của A']);
  assert.deepStrictEqual(x.acquisition.first, { day: new Date().toISOString().slice(0, 10), source: 'telegram', campaign: 'chien-dich-A' });
  assert.strictEqual(x.analysisContributions.submissions, 1);
  assert.deepStrictEqual(x.reportsFiled.map((r) => [r.reason, r.about.displayName]), [['spam', ctx.app.store.users.get(b).name]]);
  assert.ok(x.devices.length >= 1 && x.devices[0].ip && x.devices[0].createdAt);
  assert.deepStrictEqual(x.truncated, []);
});

test('(b) bản xuất của A KHÔNG chứa: băm mật khẩu, mã phiên, mã đặt lại, tin / bài / báo cáo của người khác, id / IP / email người khác', async () => {
  const { app } = ctx;
  const m = await (async () => { app.hub.fails.delete('export:' + a); return A.req({ t: 'exportData' }, 'dataExport'); })();
  const text = JSON.stringify(m.data);
  const ua = app.store.users.get(a);
  const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
  const bad = {
    'băm mật khẩu': ua.pass.hash, 'muối mật khẩu': ua.pass.salt,
    'mã phiên của A': tokenA, 'băm phiên của A': sha(tokenA), 'mã công khai của phiên': sha(tokenA).slice(0, 16),
    'mã phiên của B': tokenB, 'băm phiên của B': sha(tokenB),
    'băm mã đặt lại': app.store.db.prepare('SELECT code_hash FROM resets WHERE uid = ?').get(a).code_hash,
    'tin nhắn B viết': SECRET_B, 'chat CLB của B': 'CHAT-CUA-B', 'bài diễn đàn của B': 'BAI-CUA-B', 'tên bài nghiên cứu của B': 'Nghiên cứu của B',
    'IP của B': IP_B, 'User-Agent của B': 'UA-RIENG-CUA-B', 'ảnh của B': 'img-of-b-1', 'giải offline của B': 'Cup Cua B',
    'liên kết VK của B': '888002', 'chiến dịch của B': 'chien-dich-B', 'id của B': b, 'id của C': c, 'id của D': d, 'id của E': e,
    'lý do báo cáo của B về A (abuse)': '"reason":"abuse"',
  };
  for (const [what, needle] of Object.entries(bad)) assert.ok(!text.includes(needle), `không được lọt: ${what}`);
  assert.ok(!/"(pass|password|passHash|hash|salt|code_hash|token)"\s*:/i.test(text), 'không có khoá nhạy cảm (pass / hash / salt / token)');
  // id của A thì có (đó là dữ liệu của chính A)
  assert.ok(text.includes(a));
});

test('(c) giới hạn 1 lần / 10 phút / tài khoản: lần 2 bị từ chối (export_wait); tài khoản khác không bị ảnh hưởng; hết cửa sổ thì xuất lại được', async () => {
  const { app } = ctx;
  const X = await account(), Y = await account();
  await X.req({ t: 'exportData' }, 'dataExport');
  const err = await X.req({ t: 'exportData' }, 'error');
  assert.strictEqual(err.code, 'export_wait');
  assert.ok(err.msg && /10/.test(err.msg), 'có chữ tiếng Việt dự phòng');
  await Y.req({ t: 'exportData' }, 'dataExport'); // người khác vẫn xuất được
  // Cùng tài khoản đăng nhập ở thiết bị khác cũng dùng chung giới hạn
  const X2 = await Client.open();
  await X2.req({ t: 'login', username: app.store.users.get(uidOf(X)).username, password: 'caro-pass1' }, 'welcome', (w) => !w.me.guest);
  assert.strictEqual((await X2.req({ t: 'exportData' }, 'error')).code, 'export_wait');
  // Hết cửa sổ 10 phút (giả lập bằng cách lùi mốc thời gian)
  app.hub.fails.get('export:' + uidOf(X)).t -= 11 * 60 * 1000;
  await X.req({ t: 'exportData' }, 'dataExport');
  [X, Y, X2].forEach((k) => k.close());
});

// ---------------------------------------------------------------------------------------------------------------------
// (d) Phản chiếu deleteUser
// ---------------------------------------------------------------------------------------------------------------------
const SRC = path.join(__dirname, '..', 'src');
const storeFiles = fs.readdirSync(SRC).filter((f) => /^store.*\.js$/.test(f) && !/^store-export/.test(f));
const sources = storeFiles.map((f) => fs.readFileSync(path.join(SRC, f), 'utf8'));

/** Thân phương thức `name(...) {` của một lớp (cặp ngoặc nhọn khớp nhau); không có thì null. */
function methodBody(name) {
  for (const s of sources) {
    const m = new RegExp(`\\n  (?:static )?${name}\\([^)]*\\) \\{`).exec(s);
    if (!m) continue;
    let i = m.index + m[0].length, depth = 1;
    const start = i;
    while (i < s.length && depth > 0) { const ch = s[i++]; if (ch === '{') depth++; else if (ch === '}') depth--; }
    return s.slice(start, i - 1);
  }
  return null;
}

/** Mã nguồn của deleteUser + mọi phương thức Store mà nó gọi (đệ quy: clubTalkUserGone → fixTopic, hlUserGone → hlQ…). */
function deleteUserCode() {
  const seen = new Set(['deleteUser']);
  let all = '';
  const todo = ['deleteUser'];
  while (todo.length) {
    const body = methodBody(todo.pop());
    if (body == null) continue;
    all += '\n' + body;
    for (const [, name] of body.matchAll(/\bthis\.(\w+)\(/g)) if (!seen.has(name)) { seen.add(name); todo.push(name); }
  }
  return all;
}

test('(d) phản chiếu deleteUser: mọi bảng bị xoá / sửa phải được xuất (EXPORT_COVERS) hoặc loại trừ có lý do (EXPORT_EXCLUDED)', () => {
  const S = ctx.app.store;
  // Tạo các bảng "tạo lúc cần" để so tên bảng thật
  S.lg(); S.fp(); S.src(); S.corrDb(); S.clsDb();
  const tables = new Set(S.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((r) => r.name));
  const code = deleteUserCode();
  assert.ok(code.length > 1500, 'đọc được mã deleteUser và các hàm nó gọi');
  const touched = new Set();
  for (const [, t] of code.matchAll(/(?:DELETE FROM|(?<!DO )UPDATE(?: OR IGNORE)?)\s+(\w+)/g)) touched.add(t);
  for (const [, t] of code.matchAll(/'(\w+)'/g)) if (tables.has(t)) touched.add(t); // vòng lặp `DELETE FROM ${t}` trên mảng tên bảng
  // Bằng chứng việc trích đúng: các bảng đã biết
  for (const t of ['users', 'sessions', 'games', 'user_games', 'h2h', 'dm', 'dm_read', 'resets', 'avatars', 'tour_imgs', 'offline_tours', 'eval_sub', 'rated_pairs',
    'rating_hist', 'reports', 'club_chat', 'club_posts', 'club_topics', 'corr_games', 'class_studies', 'user_progress', 'storm_runs', 'league_div', 'league_week',
    'league_hist', 'league_pairs', 'fp_game', 'fp_queue', 'src_first', 'src_active', 'host_links']) {
    assert.ok(touched.has(t), `trích được bảng ${t} từ deleteUser`);
  }
  const declared = new Set([...Object.keys(EXPORT_COVERS), ...Object.keys(EXPORT_EXCLUDED)]);
  const missing = [...touched].filter((t) => !declared.has(t));
  assert.deepStrictEqual(missing, [], `deleteUser đụng tới bảng chưa khai báo xuất: ${missing.join(', ')} – thêm vào EXPORT_COVERS (xuất) hoặc EXPORT_EXCLUDED (kèm lý do) ở server/src/store-export.js`);
  // Khai báo không được trỏ tới bảng không có (gõ sai tên) và loại trừ phải có lý do
  for (const t of declared) assert.ok(tables.has(t), `${t} (khai báo xuất) phải là bảng có thật`);
  for (const [t, why] of Object.entries(EXPORT_EXCLUDED)) assert.ok(typeof why === 'string' && why.length >= 15, `loại trừ ${t} phải kèm lý do`);
  for (const t of Object.keys(EXPORT_COVERS)) assert.ok(!(t in EXPORT_EXCLUDED), `${t} không thể vừa xuất vừa loại trừ`);
});

test('(d) mỗi khoá trong EXPORT_COVERS có thật trong bản xuất (không khai báo suông)', async () => {
  const x = ctx.app.store.exportUser(ctx.app.store.users.get(a));
  for (const [table, p] of Object.entries(EXPORT_COVERS)) {
    const v = p.split('.').reduce((o, k) => (o == null ? o : o[k]), x);
    assert.notStrictEqual(v, undefined, `bảng ${table} → khoá "${p}" phải có trong kết quả`);
  }
});

test('(d) bản xuất không có khoá cấp 1 lạ: nhóm dữ liệu cố định (đổi cấu trúc phải cố ý)', () => {
  const x = ctx.app.store.exportUser(ctx.app.store.users.get(a));
  assert.deepStrictEqual(Object.keys(x), ['format', 'exportedAt', 'termsVersion', 'notes', 'truncated', 'account', 'ratings', 'ratingHistory', 'headToHead', 'games',
    'friends', 'messages', 'clubs', 'tournaments', 'offlineTournaments', 'images', 'progress', 'league', 'correspondenceGames', 'studies', 'acquisition', 'devices',
    'reportsFiled', 'analysisContributions']);
});

test('quá cỡ (maxBytes): không nhúng ảnh (giữ đường dẫn), ghi truncated: ["imageFiles"]; phần còn lại giữ nguyên', () => {
  const S = ctx.app.store;
  const full = S.exportUser(S.users.get(a));
  assert.ok(full.images.length >= 1);
  const small = S.exportUser(S.users.get(a), { maxBytes: 500 });
  assert.deepStrictEqual(small.truncated, ['imageFiles']);
  assert.strictEqual(small.images.length, full.images.length);
  for (const img of small.images) assert.ok(!('dataUrl' in img) && img.path === '/api/timg/' + img.id, 'ảnh chỉ còn đường dẫn: ' + JSON.stringify(img));
  assert.strictEqual(small.games.length, full.games.length);
  assert.ok(small.notes.some((n) => /not embedded/i.test(n)));
});

test('tài khoản trống (vừa tạo): xuất được, các nhóm rỗng nhưng đủ khoá', async () => {
  const Z = await account();
  const m = await Z.req({ t: 'exportData' }, 'dataExport');
  assert.deepStrictEqual([m.data.games, m.data.messages.sent, m.data.clubs.memberships, m.data.tournaments, m.data.offlineTournaments, m.data.images],
    [[], [], [], [], [], []]);
  assert.strictEqual(m.data.account.avatar, null);
  assert.strictEqual(m.data.progress.data, null);
  Z.close();
});

test('(e) xoá tài khoản → không còn gì để xuất (hết tài khoản, không còn dòng ở các bảng deleteUser dọn)', async () => {
  const { app } = ctx;
  const S = app.store;
  const Z = await account();
  const z = uidOf(Z);
  S.recordGame({ kind: 'casual', timeLimit: 0, xId: z, oId: null, xName: 'Z', oName: 'Khách', winner: 1, reason: 'five', moves: [[1, 1]] });
  S.progressSet(z, { pz: { r: 1100, n: 1, ok: 1 } });
  S.db.prepare('INSERT INTO tour_imgs (id, uid, type, data, at) VALUES (?, ?, ?, ?, ?)').run('img-of-z', z, 'image/png', PNG, Date.now());
  assert.ok((await Z.req({ t: 'exportData' }, 'dataExport')).data.games.length === 1);
  await Z.req({ t: 'deleteAccount', password: 'caro-pass1' }, 'accountDeleted');
  assert.strictEqual(S.users.has(z), false);
  assert.ok(['need_account', 'no_hello'].includes((await Z.req({ t: 'exportData' }, 'error')).code), 'kết nối đã tách khỏi tài khoản: không xuất được gì');
  for (const [t, col] of [['user_games', 'uid'], ['user_progress', 'uid'], ['tour_imgs', 'uid'], ['sessions', 'uid'], ['rating_hist', 'uid']]) {
    assert.strictEqual(S.db.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE ${col} = ?`).get(z).n, 0, `${t}: không còn dòng của tài khoản đã xoá`);
  }
  Z.close();
});

test.after(() => { for (const k of [A, B, C, D, E, boss]) try { k.close(); } catch (e) { /* đã đóng */ } });
