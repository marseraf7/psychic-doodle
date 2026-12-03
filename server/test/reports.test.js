// Kiểm thử "Báo cáo nội dung" (A4 – docs/bao-cao-noi-dung.md) phần 1: báo cáo mọi loại nội dung, bằng chứng, hàng đợi + hành động của quản trị viên,
// gỡ nội dung. Phần 2 (khoá tài khoản, thư, adminCount, CSDL, nhật ký): reports-account.test.js. Dùng chung: reports-env.js. Chạy: npm test
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const env = require('./reports-env.js');
const { Client, account, until, queue, act, findRep, resetReportLimit, file, setAvatar, makeClub, makeTour, SPEC, TEAMS, PNG, PW } = env;

let hub, S, boss, base;
test.before(async () => { await env.up(); ({ hub, S, boss, base } = env); });
test.after(() => env.down());

test('báo cáo người (đường cũ): kind mặc định, ghi cột mới, đính kèm tin nhắn, tự báo / trùng / lý do sai', async () => {
  const a = await account(), b = await account();
  assert.strictEqual(await a.code({ t: 'report', id: b.uid, reason: 'x' }), 'bad_message', 'lý do lạ');
  assert.strictEqual(await a.code({ t: 'report', reason: 'spam' }), 'bad_message', 'thiếu id');
  assert.strictEqual(await a.code({ t: 'report', kind: 'user', id: a.uid, reason: 'spam' }), 'report_self');
  assert.strictEqual(await a.code({ t: 'report', id: 'u_' + a.uid, reason: 'spam' }), 'report_self', 'cả dạng pid');
  assert.strictEqual(await a.code({ t: 'report', kind: 'bogus', id: b.uid, reason: 'spam' }), 'bad_message', 'kind lạ');
  // Đính kèm tin nhắn gần nhất: cần là bạn bè
  S.addDm(a.uid, b.uid, 'tin truoc khi bao cao');
  const id = await file(a, { id: 'u_' + b.uid, reason: 'abuse', note: '  rất khó chịu \n ' + 'x'.repeat(400) });
  const r = S.modReport(id);
  assert.strictEqual(r.kind, 'user');
  assert.strictEqual(r.ref, b.uid);
  assert.strictEqual(r.target, b.uid);
  assert.strictEqual(r.reporter, a.uid);
  assert.strictEqual(r.status, 'open');
  assert.ok(r.note.startsWith('rất khó chịu') && r.note.length === 300, 'note làm sạch + cắt 300');
  assert.match(r.context, /tin truoc khi bao cao/);
  assert.strictEqual(await a.code({ t: 'report', id: b.uid, reason: 'spam' }), 'report_dup', 'một báo cáo đang mở cho cùng người');
  // Người khác vẫn báo cáo được; cheat với người hợp lệ
  const c = await account();
  assert.strictEqual(await c.code({ t: 'report', id: b.uid, reason: 'cheat' }), 'ok:reported');
  // Khách không báo cáo được
  const g = await Client.guest();
  assert.strictEqual(await g.code({ t: 'report', id: b.uid, reason: 'spam' }), 'need_account');
  // id lạ (khách trong phòng): giữ hành vi cũ – nhận báo cáo, không có tin nhắn
  const idG = await file(a, { id: 'g_abcdef0123456789', reason: 'spam' });
  assert.strictEqual(S.modReport(idG).target, 'g_abcdef0123456789');
  [a, b, c, g].forEach((x) => x.close());
});

test('báo cáo nội dung: kind + ref hợp lệ / đích không tồn tại, không công khai, của chính mình', async () => {
  const owner = await account(), rep = await account();
  // ---- avatar / bio (mỗi lần gửi – kể cả lỗi – đều tính vào hạn mức: đặt lại giữa các giai đoạn)
  assert.strictEqual(await rep.code({ t: 'report', kind: 'avatar', ref: owner.uid, reason: 'sexual' }), 'report_gone', 'chưa có ảnh đại diện');
  assert.strictEqual(await rep.code({ t: 'report', kind: 'bio', ref: owner.uid, reason: 'spam' }), 'report_gone', 'giới thiệu rỗng');
  assert.strictEqual(await rep.code({ t: 'report', kind: 'avatar', reason: 'spam' }), 'report_gone', 'thiếu ref');
  assert.strictEqual(await rep.code({ t: 'report', kind: 'avatar', ref: { x: 1 }, reason: 'spam' }), 'report_gone', 'ref không phải chuỗi');
  setAvatar(owner.uid);
  S.users.get(owner.uid).bio = 'Giới thiệu của owner';
  assert.ok(await file(rep, { kind: 'avatar', ref: owner.uid, reason: 'spam' }));
  assert.ok(await file(rep, { kind: 'bio', ref: owner.uid, reason: 'abuse' }));
  assert.strictEqual(await rep.code({ t: 'report', kind: 'avatar', ref: owner.uid, reason: 'abuse' }), 'report_dup', 'trùng (kind, ref) dù khác lý do');
  assert.strictEqual(await owner.code({ t: 'report', kind: 'avatar', ref: owner.uid, reason: 'spam' }), 'report_self');
  assert.strictEqual(await owner.code({ t: 'report', kind: 'bio', ref: owner.uid, reason: 'spam' }), 'report_self');
  // cheat chỉ với người
  assert.strictEqual(await rep.code({ t: 'report', kind: 'bio', ref: owner.uid, reason: 'cheat' }), 'bad_message');
  resetReportLimit(rep);
  // ---- CLB: chờ duyệt không công khai, duyệt rồi thì được
  const { id: clubId } = await owner.req({ t: 'clubCreate', name: 'CLB Báo Cáo ' + env.seq, join: 'open' }, 'clubCreated');
  assert.strictEqual(await rep.code({ t: 'report', kind: 'club', ref: clubId, reason: 'spam' }), 'report_gone', 'CLB chờ duyệt');
  await boss.req({ t: 'adminReview', kind: 'club', id: clubId, approve: true }, 'adminQueue');
  assert.ok(await file(rep, { kind: 'club', ref: clubId, reason: 'spam' }));
  assert.strictEqual(await owner.code({ t: 'report', kind: 'club', ref: clubId, reason: 'spam' }), 'report_self');
  assert.strictEqual(await rep.code({ t: 'report', kind: 'club', ref: 'khongco', reason: 'spam' }), 'report_gone');
  // ---- giải trực tuyến: chờ duyệt không công khai
  const { id: pend } = await owner.req({ t: 'tourCreate', name: 'Giải chờ duyệt', format: 'arena', startsAt: Date.now() + 3600000, timeLimit: 30, minutes: 30, rated: false }, 'tourCreated');
  assert.strictEqual(await rep.code({ t: 'report', kind: 'tour', ref: pend, reason: 'spam' }), 'report_gone');
  await boss.req({ t: 'adminReview', kind: 'tour', id: pend, approve: true }, 'adminQueue');
  assert.ok(await file(rep, { kind: 'tour', ref: pend, reason: 'illegal' }));
  assert.strictEqual(await owner.code({ t: 'report', kind: 'tour', ref: pend, reason: 'spam' }), 'report_self');
  resetReportLimit(rep);
  // ---- giải offline: nháp không công khai; riêng tư không; công khai được
  const ot = await owner.req({ t: 'otCreate', name: 'Giải offline báo cáo', spec: SPEC, teams: TEAMS }, 'otCreated');
  assert.strictEqual(await rep.code({ t: 'report', kind: 'otour', ref: ot.id, reason: 'spam' }), 'report_gone', 'nháp');
  owner.send({ t: 'otStart', id: ot.id });
  await until(() => hub.otGet(ot.id).status === 'running');
  assert.ok(await file(rep, { kind: 'otour', ref: ot.id, reason: 'spam' }));
  const priv = await owner.req({ t: 'otCreate', name: 'Giải offline kín', access: 'private', spec: SPEC, teams: TEAMS }, 'otCreated');
  owner.send({ t: 'otStart', id: priv.id });
  await until(() => hub.otGet(priv.id).status === 'running');
  assert.strictEqual(await rep.code({ t: 'report', kind: 'otour', ref: priv.id, reason: 'spam' }), 'report_gone', 'riêng tư');
  // ---- ảnh tải lên
  S.db.prepare('INSERT INTO tour_imgs (id, uid, type, data, at) VALUES (?, ?, ?, ?, ?)').run('abcdef0123456789', owner.uid, 'image/png', PNG, Date.now());
  assert.strictEqual(await rep.code({ t: 'report', kind: 'image', ref: 'ffffffffffffffff', reason: 'spam' }), 'report_gone');
  assert.strictEqual(await rep.code({ t: 'report', kind: 'image', ref: '../etc', reason: 'spam' }), 'report_gone');
  assert.ok(await file(rep, { kind: 'image', ref: 'abcdef0123456789', reason: 'sexual' }));
  // ---- bài nghiên cứu: công khai / link được; riêng tư không
  const st = await owner.req({ t: 'clsCreate', title: 'Bài nghiên cứu báo cáo', vis: 'public' }, 'clsCreated');
  const stPriv = await owner.req({ t: 'clsCreate', title: 'Bài riêng tư', vis: 'private' }, 'clsCreated');
  assert.strictEqual(await rep.code({ t: 'report', kind: 'study', ref: stPriv.id, reason: 'spam' }), 'report_gone');
  assert.ok(await file(rep, { kind: 'study', ref: st.id, reason: 'spam' }));
  assert.strictEqual(await owner.code({ t: 'report', kind: 'study', ref: st.id, reason: 'spam' }), 'report_self');
  // Hạn mức: đúng 10 lần gửi / 10 phút / người (lần sai và trùng cũng tính), lần 11 bị từ chối
  resetReportLimit(rep);
  for (let i = 1; i <= 10; i++) assert.notStrictEqual(await rep.code({ t: 'report', kind: 'study', ref: st.id, reason: 'spam' }), 'too_many_attempts', 'lần ' + i);
  assert.strictEqual(await rep.code({ t: 'report', kind: 'study', ref: st.id, reason: 'spam' }), 'too_many_attempts', '10 báo cáo / 10 phút / người');
  assert.strictEqual(await rep.code({ t: 'report', kind: 'bogus', reason: 'spam' }), 'too_many_attempts', 'bị chặn trước cả khi kiểm tra nội dung');
  owner.close(); rep.close();
});

test('bằng chứng: có khi nghiêm trọng (ảnh hoặc văn bản), không có khi thường; dismiss xoá; gỡ giữ', async () => {
  const owner = await account(), rep = await account(), rep2 = await account();
  setAvatar(owner.uid);
  S.users.get(owner.uid).bio = 'Nội dung giới thiệu rất xấu';
  const idAv = await file(rep, { kind: 'avatar', ref: owner.uid, reason: 'minor_safety' });
  const ev = S.modEvidence(idAv);
  assert.strictEqual(ev.type, 'image/png');
  assert.ok(ev.buf.equals(PNG), 'byte ảnh khớp');
  const idBio = await file(rep, { kind: 'bio', ref: owner.uid, reason: 'illegal' });
  const evBio = S.modEvidence(idBio);
  assert.strictEqual(evBio.type, 'text/plain');
  assert.strictEqual(evBio.buf.toString('utf8'), 'Nội dung giới thiệu rất xấu');
  // Lý do thường: không chụp
  const idSpam = await file(rep2, { kind: 'bio', ref: owner.uid, reason: 'spam' });
  assert.strictEqual(S.modEvidence(idSpam), null);
  // CLB: tên + mô tả
  const clubId = await makeClub(owner, 'CLB Bằng Chứng ' + env.seq);
  hub.clubs.get(clubId).desc = 'Mô tả CLB vi phạm';
  const idClub = await file(rep, { kind: 'club', ref: clubId, reason: 'sexual' });
  assert.match(S.modEvidence(idClub).buf.toString('utf8'), /CLB Bằng Chứng[\s\S]*Mô tả CLB vi phạm/);
  // Người (kind user): tên + tên đăng nhập + giới thiệu
  const idUser = await file(rep2, { id: owner.uid, reason: 'illegal' });
  assert.match(S.modEvidence(idUser).buf.toString('utf8'), new RegExp(`@${owner.username}`));
  // Dismiss → xoá bằng chứng
  await act(idAv, 'dismiss', '');
  assert.strictEqual(S.modEvidence(idAv), null, 'dismiss xoá bằng chứng');
  assert.ok(S.modEvidence(idBio), 'báo cáo khác còn nguyên');
  // Gỡ → GIỮ bằng chứng (kể cả của báo cáo tự "actioned theo"); nội dung đã gỡ vẫn xem được bản chụp trong hàng đợi
  await act(idBio, 'hide', 'Nội dung bị cấm');
  assert.strictEqual(S.users.get(owner.uid).bio, '');
  assert.ok(S.modEvidence(idBio), 'gỡ giữ bằng chứng');
  const list = await queue('all');
  const v = findRep(list, idBio);
  assert.strictEqual(v.preview.text, 'Nội dung giới thiệu rất xấu', 'xem lại bản chụp sau khi gỡ');
  // Xoá tài khoản NGƯỜI GỬI: bằng chứng còn, chỉ bỏ danh tính người gửi
  await rep.req({ t: 'deleteAccount', password: PW }, 'accountDeleted');
  assert.ok(S.modEvidence(idBio), 'bằng chứng không bị deleteUser xoá');
  assert.strictEqual(S.modReport(idBio).reporter, '', 'bỏ danh tính người gửi');
  assert.strictEqual(S.modReport(idSpam).reporter, rep2.uid, 'báo cáo của người khác không đụng');
  assert.strictEqual(S.modReport(idAv), null, 'báo cáo không có bằng chứng của người gửi bị xoá như cũ');
  // Dọn định kỳ: bằng chứng quá 180 ngày
  const old = Date.now() - 181 * 24 * 3600 * 1000;
  S.db.prepare('UPDATE report_evidence SET at = ? WHERE report_id = ?').run(old, idBio);
  S.modPrune(Date.now(), true);
  assert.strictEqual(S.modEvidence(idBio), null, 'quá 180 ngày bị dọn');
  assert.ok(S.modEvidence(idClub), 'bằng chứng còn hạn giữ nguyên');
  [owner, rep2].forEach((x) => x.close());
});

test('hàng đợi quản trị: nghiêm trọng lên đầu, xem trước, đếm adminCount, người thường bị từ chối', async () => {
  const owner = await account(), r1 = await account(), r2 = await account(), normal = await account();
  // Người thường: mọi tin quản trị đều bị từ chối
  for (const m of [{ t: 'adminReports' }, { t: 'adminReportAct', id: 1, action: 'dismiss' }, { t: 'adminModLog' }]) {
    assert.strictEqual(await normal.code(m), 'admin_only', m.t);
  }
  assert.strictEqual(await (await Client.guest()).code({ t: 'adminReports' }), 'need_account');
  setAvatar(owner.uid);
  const before = hub.pendingCount();
  const countMsg = boss.wait('adminCount', (m) => m.n === before + 1);
  const idSpam = await file(r1, { kind: 'avatar', ref: owner.uid, reason: 'spam', note: 'ảnh quảng cáo' });
  assert.ok(await countMsg, 'quản trị viên online nhận adminCount tăng 1');
  const countMsg2 = boss.wait('adminCount', (m) => m.n === before + 2);
  const idSerious = await file(r2, { kind: 'avatar', ref: owner.uid, reason: 'sexual' });
  await countMsg2;
  const list = await queue();
  const a = findRep(list, idSpam), b = findRep(list, idSerious);
  assert.ok(list.indexOf(b) < list.indexOf(a), 'nghiêm trọng lên đầu dù mới hơn hay cũ hơn');
  assert.strictEqual(b.serious, true);
  assert.strictEqual(a.serious, false);
  for (const v of [a, b]) {
    assert.deepStrictEqual(Object.keys(v).sort(), ['created', 'id', 'kind', 'note', 'preview', 'reason', 'ref', 'reporter', 'status', 'serious', 'target'].sort());
    assert.strictEqual(v.kind, 'avatar');
    assert.strictEqual(v.ref, owner.uid);
    assert.strictEqual(v.status, 'open');
    assert.strictEqual(v.target.ownerId, owner.uid);
    assert.strictEqual(v.target.ownerUsername, owner.username);
    assert.strictEqual(v.target.suspended, false);
    assert.ok(v.preview.image.startsWith('data:image/png;base64,'), 'ảnh xem trước nhúng (avatar luôn có)');
  }
  assert.strictEqual(a.note, 'ảnh quảng cáo');
  assert.strictEqual(a.reporter.id, r1.uid);
  assert.strictEqual(a.reporter.username, r1.username);
  // Ảnh lớn hơn 30 KB không nhúng; văn bản xem trước ≤ 300
  S.db.prepare('INSERT INTO tour_imgs (id, uid, type, data, at) VALUES (?, ?, ?, ?, ?)').run('1111111111111111', owner.uid, 'image/png', Buffer.alloc(40 * 1024, 1), Date.now());
  const idBig = await file(r1, { kind: 'image', ref: '1111111111111111', reason: 'sexual' });
  S.users.get(owner.uid).bio = 'y'.repeat(900);
  const idLong = await file(r2, { kind: 'bio', ref: owner.uid, reason: 'spam' });
  const list2 = await queue();
  assert.strictEqual(findRep(list2, idBig).preview.image, undefined, 'ảnh > 30 KB bỏ');
  assert.strictEqual(findRep(list2, idLong).preview.text.length, 300);
  assert.strictEqual(findRep(list2, idLong).preview.image, undefined, 'bio thường: không ảnh');
  // Mới nhất trước trong cùng nhóm
  const normals = list2.filter((v) => !v.serious).map((v) => v.id);
  assert.deepStrictEqual(normals, [...normals].sort((x, y) => y - x));
  // status all có cả đã xử lý; status open thì không
  await act(idSpam, 'dismiss', '');
  assert.ok(!findRep(await queue(), idSpam));
  const all = await queue('all');
  const done = findRep(all, idSpam);
  assert.strictEqual(done.status, 'dismissed');
  assert.strictEqual(done.resolved.action, 'dismiss');
  assert.strictEqual(done.resolved.by, 'boss');
  assert.ok(done.resolved.at <= Date.now());
  assert.ok(all.findIndex((v) => v.status !== 'open') > all.findLastIndex((v) => v.status === 'open'), 'đã xử lý xếp sau');
  [owner, r1, r2, normal].forEach((x) => x.close());
});

test('hành động: tham số sai, báo cáo đã xử lý, lý do bắt buộc với gỡ / khoá, không khoá được quản trị viên', async () => {
  const owner = await account(), rep = await account();
  S.users.get(owner.uid).bio = 'bio để thử';
  const id = await file(rep, { kind: 'bio', ref: owner.uid, reason: 'abuse' });
  assert.strictEqual(await boss.code({ t: 'adminReportAct', id: 999999, action: 'dismiss' }), 'review_gone');
  assert.strictEqual(await boss.code({ t: 'adminReportAct', id: 'x', action: 'dismiss' }), 'review_gone');
  assert.strictEqual(await boss.code({ t: 'adminReportAct', id, action: 'nuke' }), 'bad_message');
  assert.strictEqual(await boss.code({ t: 'adminReportAct', id, action: 'hide', note: '   ' }), 'bad_message', 'gỡ phải có lý do (DSA Điều 17)');
  assert.strictEqual(await boss.code({ t: 'adminReportAct', id, action: 'suspend' }), 'bad_message', 'khoá phải có lý do');
  assert.strictEqual(S.users.get(owner.uid).bio, 'bio để thử', 'lỗi thì chưa đổi gì');
  assert.strictEqual(S.modReport(id).status, 'open');
  // kind user không có nội dung để gỡ
  const idUser = await file(rep, { id: owner.uid, reason: 'abuse' });
  assert.strictEqual(await boss.code({ t: 'adminReportAct', id: idUser, action: 'hide', note: 'x' }), 'bad_message');
  // Không khoá được quản trị viên (kể cả chính mình)
  const idAdmin = await file(rep, { id: boss.uid, reason: 'abuse' });
  assert.strictEqual(await boss.code({ t: 'adminReportAct', id: idAdmin, action: 'suspend', note: 'thử' }), 'admin_cannot_suspend');
  assert.ok(!S.users.get(boss.uid).suspended);
  // Đã xử lý rồi thì dismiss / hide lại báo review_gone; không thể mở khoá người không bị khoá
  await act(id, 'dismiss', '');
  assert.strictEqual(await boss.code({ t: 'adminReportAct', id, action: 'dismiss' }), 'review_gone');
  assert.strictEqual(await boss.code({ t: 'adminReportAct', id, action: 'hide', note: 'x' }), 'review_gone');
  assert.strictEqual(await boss.code({ t: 'adminReportAct', id: idUser, action: 'unsuspend' }), 'bad_message');
  // Nội dung đã tự biến mất trước khi gỡ
  S.users.get(owner.uid).bio = 'bio lại';
  const id3 = await file((await account()), { kind: 'bio', ref: owner.uid, reason: 'spam' });
  S.users.get(owner.uid).bio = '';
  assert.strictEqual(await boss.code({ t: 'adminReportAct', id: id3, action: 'hide', note: 'x' }), 'report_gone');
  [owner, rep].forEach((x) => x.close());
});

test('gỡ avatar / bio / ảnh: nội dung biến mất thật; người bị xử lý nhận moderated; nhật ký; báo cáo cùng nội dung tự xong', async () => {
  const owner = await account(), r1 = await account(), r2 = await account();
  setAvatar(owner.uid);
  S.users.get(owner.uid).bio = 'bio sẽ bị gỡ';
  S.db.prepare('INSERT INTO tour_imgs (id, uid, type, data, at) VALUES (?, ?, ?, ?, ?)').run('2222222222222222', owner.uid, 'image/png', PNG, Date.now());
  assert.strictEqual((await fetch(`${base}/api/timg/2222222222222222`)).status, 200);
  assert.strictEqual((await fetch(`${base}/api/avatar/${owner.uid}`)).status, 200);
  const idAv = await file(r1, { kind: 'avatar', ref: owner.uid, reason: 'abuse' });
  const idAv2 = await file(r2, { kind: 'avatar', ref: owner.uid, reason: 'spam' });
  const idBio = await file(r1, { kind: 'bio', ref: owner.uid, reason: 'abuse' });
  const idImg = await file(r1, { kind: 'image', ref: '2222222222222222', reason: 'abuse' });

  // ---- avatar (owner đang online: nhận ngay toast + mục notes)
  const toast = owner.wait('toast', (m) => m.code === 'moderated');
  const notes = owner.wait('notes', (m) => m.items.some((i) => i.k === 'moderated'));
  const res = await act(idAv, 'hide', 'Ảnh phản cảm');
  assert.strictEqual(hub.avatarOf(owner.uid), null);
  assert.strictEqual(S.users.get(owner.uid).avatar, undefined);
  assert.strictEqual((await fetch(`${base}/api/avatar/${owner.uid}`)).status, 404);
  const t = await toast;
  assert.deepStrictEqual(t.args, { kind: 'avatar', what: '', reason: 'Ảnh phản cảm', action: 'hide' });
  const n = (await notes).items.find((i) => i.k === 'moderated');
  assert.strictEqual(n.reason, 'Ảnh phản cảm');
  assert.strictEqual(n.action, 'hide');
  assert.strictEqual(findRep(res.list, idAv), undefined, 'hàng đợi mở không còn báo cáo đã xử lý');
  assert.strictEqual(findRep(res.list, idAv2), undefined, 'báo cáo khác cùng (kind, ref) tự xong');
  assert.ok(findRep(res.list, idBio), 'báo cáo của nội dung khác còn mở');
  assert.strictEqual(S.modReport(idAv).status, 'actioned');
  assert.strictEqual(S.modReport(idAv).action, 'hide');
  assert.strictEqual(S.modReport(idAv2).status, 'actioned');
  assert.strictEqual(S.modReport(idAv2).resolved_by, boss.uid);
  // ---- bio
  await act(idBio, 'hide', 'Bio vi phạm');
  assert.strictEqual(S.users.get(owner.uid).bio, '');
  // ---- ảnh tải lên: 404
  await act(idImg, 'hide', 'Ảnh vi phạm');
  assert.strictEqual((await fetch(`${base}/api/timg/2222222222222222`)).status, 404);
  assert.strictEqual(S.modImage('2222222222222222'), null);
  // ---- nhật ký
  const log = (await boss.req({ t: 'adminModLog' }, 'adminModLog')).list;
  const mine = log.filter((l) => l.target && l.target.id === owner.uid);
  assert.deepStrictEqual(mine.map((l) => [l.action, l.kind]).slice(0, 3), [['hide', 'image'], ['hide', 'bio'], ['hide', 'avatar']], 'mới nhất trước');
  assert.strictEqual(mine[0].admin.username, 'boss');
  assert.strictEqual(mine[0].reason, 'Ảnh vi phạm');
  assert.strictEqual(mine[0].reportId, idImg);
  assert.strictEqual(mine[0].target.username, owner.username);
  assert.ok(log.length <= 50);
  // Người bị xử lý offline: nhận khi vào lại (deliverNotes)
  owner.close();
  await until(() => !hub.isOnline('u_' + owner.uid));
  S.users.get(owner.uid).avatar = undefined;
  setAvatar(owner.uid);
  const idAv3 = await file(r1, { kind: 'avatar', ref: owner.uid, reason: 'abuse' });
  await act(idAv3, 'hide', 'Lần hai');
  assert.strictEqual(S.users.get(owner.uid).notes.at(-1).k, 'moderated', 'lưu cho người offline');
  const back = await Client.open();
  const gotNotes = back.wait('notes', (m) => m.items.some((i) => i.k === 'moderated' && i.reason === 'Lần hai'));
  back.send({ t: 'hello', token: undefined, guestKey: crypto.randomBytes(16).toString('hex') });
  back.send({ t: 'login', username: owner.username, password: PW });
  await gotNotes;
  [r1, r2, back].forEach((x) => x.close());
});

test('gỡ CLB / giải trực tuyến / giải offline / bài nghiên cứu: biến mất khỏi mọi chỗ công khai, chủ vẫn thấy lý do', async () => {
  const owner = await account(), member = await account(), rep = await account(), other = await account(), g = await Client.guest();
  // ---- CLB
  const clubId = await makeClub(owner, 'CLB Sẽ Bị Gỡ ' + env.seq);
  assert.strictEqual(await member.code({ t: 'clubJoin', id: clubId }), 'ok:club_joined');
  assert.ok((await other.req({ t: 'clubList' }, 'clubList')).clubs.some((c) => c.id === clubId));
  assert.ok((await member.req({ t: 'clubList' }, 'clubList')).mine.some((c) => c.id === clubId));
  const idClub = await file(rep, { kind: 'club', ref: clubId, reason: 'spam' });
  await act(idClub, 'hide', 'CLB quảng cáo');
  assert.strictEqual(hub.clubs.get(clubId).status, 'removed');
  assert.ok(!(await g.req({ t: 'clubList' }, 'clubList')).clubs.some((c) => c.id === clubId), 'khách không thấy');
  assert.ok(!(await member.req({ t: 'clubList' }, 'clubList')).mine.some((c) => c.id === clubId), 'thành viên không thấy trong "của tôi"');
  assert.strictEqual(await member.code({ t: 'clubGet', id: clubId }), 'club_not_found');
  assert.strictEqual(await other.code({ t: 'clubJoin', id: clubId }), 'club_not_found');
  assert.ok(!hub.sitemapPaths().includes('/?club=' + clubId), 'không có trong sitemap');
  const own = (await owner.req({ t: 'clubList' }, 'clubList')).mine.find((c) => c.id === clubId);
  assert.strictEqual(own.status, 'removed', 'chủ CLB vẫn thấy để biết');
  assert.strictEqual((await owner.req({ t: 'clubGet', id: clubId }, 'club')).club.reviewNote, 'CLB quảng cáo', 'chủ đọc được lý do');
  // ---- giải trực tuyến
  const tourId = await makeTour(owner, 'Giải Sẽ Bị Gỡ');
  assert.ok((await other.req({ t: 'tourList' }, 'tourList')).items.some((t) => t.id === tourId));
  const idTour = await file(rep, { kind: 'tour', ref: tourId, reason: 'illegal' });
  await act(idTour, 'hide', 'Giải vi phạm');
  assert.strictEqual(hub.tours.get(tourId).status, 'removed');
  assert.ok(!(await other.req({ t: 'tourList' }, 'tourList')).items.some((t) => t.id === tourId));
  assert.ok(!(await g.req({ t: 'tourList' }, 'tourList')).items.some((t) => t.id === tourId));
  assert.strictEqual(await other.code({ t: 'tourGet', id: tourId }), 'tour_not_found');
  assert.ok((await owner.req({ t: 'tourList' }, 'tourList')).items.some((t) => t.id === tourId && t.status === 'removed'), 'chủ giải vẫn thấy');
  assert.ok(hub.tours.get(tourId).finishedAt, 'giải chưa xong được huỷ an toàn trước khi gỡ');
  assert.strictEqual(S.modEvidence(idTour).type, 'text/plain', 'bằng chứng giữ (illegal)');
  assert.ok(!hub.sitemapPaths().includes('/?t=' + tourId));
  // ---- giải offline
  const ot = await owner.req({ t: 'otCreate', name: 'Offline Sẽ Bị Gỡ', spec: SPEC, teams: TEAMS }, 'otCreated');
  owner.send({ t: 'otStart', id: ot.id });
  await until(() => hub.otGet(ot.id).status === 'running');
  assert.ok((await other.req({ t: 'otList' }, 'otList')).recent.some((x) => x.id === ot.id));
  const idOt = await file(rep, { kind: 'otour', ref: ot.id, reason: 'spam' });
  await act(idOt, 'hide', 'Giải offline vi phạm');
  const t = hub.otGet(ot.id);
  assert.strictEqual(t.access, 'private');
  assert.strictEqual(t.removed.reason, 'Giải offline vi phạm');
  assert.ok(!(await other.req({ t: 'otList' }, 'otList')).recent.some((x) => x.id === ot.id), 'khỏi danh sách công khai');
  assert.strictEqual(await other.code({ t: 'otGet', id: ot.id }), 'ot_not_found');
  owner.send({ t: 'otEdit', id: ot.id, name: 'Offline Sẽ Bị Gỡ', access: 'public' });
  await owner.wait('otEdited');
  assert.strictEqual(hub.otGet(ot.id).access, 'private', 'chủ không đưa lại công khai được');
  // ---- bài nghiên cứu
  const st = await owner.req({ t: 'clsCreate', title: 'Bài Sẽ Bị Gỡ', vis: 'public' }, 'clsCreated');
  const idSt = await file(rep, { kind: 'study', ref: st.id, reason: 'spam' });
  await act(idSt, 'hide', 'Bài vi phạm');
  assert.strictEqual(S.clsGet(st.id).vis, 'private');
  assert.ok(S.clsGet(st.id).removed);
  assert.ok(!(await other.req({ t: 'clsList' }, 'clsList')).pub.some((s) => s.id === st.id));
  other.send({ t: 'clsOpen', id: st.id });
  await until(() => other.msgs.some((m) => m.t === 'error' && m.ctx === 'clsOpen'));
  owner.send({ t: 'clsMeta', id: st.id, vis: 'public' });
  await new Promise((r) => setTimeout(r, 80));
  assert.strictEqual(S.clsGet(st.id).vis, 'private', 'chủ không đưa lại công khai được');
  // Người bị xử lý (chủ) nhận lý do của từng nội dung
  const reasons = owner.msgs.filter((m) => m.t === 'toast' && m.code === 'moderated').map((m) => [m.args.kind, m.args.what, m.args.reason]);
  assert.deepStrictEqual(reasons, [['club', 'CLB Sẽ Bị Gỡ ' + (env.seq), 'CLB quảng cáo'], ['tour', 'Giải Sẽ Bị Gỡ', 'Giải vi phạm'], ['otour', 'Offline Sẽ Bị Gỡ', 'Giải offline vi phạm'], ['study', 'Bài Sẽ Bị Gỡ', 'Bài vi phạm']]);
  [owner, member, rep, other, g].forEach((x) => x.close());
});
