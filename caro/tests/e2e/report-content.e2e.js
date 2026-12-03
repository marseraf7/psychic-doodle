/*
 * Kiểm thử trình duyệt: Báo cáo nội dung + Xử lý báo cáo (A4 – docs/bao-cao-noi-dung.md; caro/report.js, admin-reports.js,
 * moderated.js) – máy chủ thật, 390px.
 *   1. Nút Báo cáo: hồ sơ người chơi (người / giới thiệu / ảnh đại diện), khung xem ảnh đại diện, CLB, giải trực tuyến, giải offline,
 *      bài nghiên cứu, ảnh trong mô tả – người khác thấy, chính chủ KHÔNG thấy, khách không có nút.
 *   2. Hộp báo cáo: đủ lý do (cheat chỉ với người), dòng "báo cơ quan chức năng" khi chọn lý do nghiêm trọng, ghi chú ≤ 300; gửi từng lý
 *      cho người / giới thiệu / ảnh đại diện / CLB; báo cáo trùng → báo lỗi ngay trong hộp.
 *   3. Quản trị viên: danh sách (nghiêm trọng lên đầu, ảnh / chữ xem trước), huy hiệu, Bỏ qua, Gỡ (bắt buộc lý do), Khoá, Mở khoá, nhật ký.
 *   4. Người bị xử lý: hộp thông báo đủ ý (loại nội dung + lý do + liên kết phản đối), mục trong chuông; bị khoá → về khách, đăng nhập
 *      bị chặn hiện lý do + liên kết, phiên cũ (hello) cũng bị chặn; mở khoá → đăng nhập lại được.
 *   node caro/tests/e2e/report-content.e2e.js
 */
'use strict';
const { setup, sleep, gotoRetry } = require('./helpers.js');
const { audit } = require('./ui-audit.js');

const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360f8cfc00000030101009dc1f66c0000000049454e44ae426082', 'hex');
const SPEC = { sport: 'football', stages: [{ type: 'roundrobin', groups: 1 }] };
const TEAMS = ['Đội 1', 'Đội 2', 'Đội 3', 'Đội 4'];
const IMG = '2222222222222222';

(async () => {
  const PORT = Number(process.env.E2E_PORT) || 8874;
  const { app, browser, user, ok, shot, finish } = await setup(PORT);
  const boss = await user('vi', 'boss', 390);
  const own = await user('vi', 'rp_own', 390); // chủ nội dung
  const rep = await user('vi', 'rp_rep', 390); // người báo cáo
  own.autoConfirm = false; // hộp thông báo bị xử lý phải đọc được, không tự đóng
  const id = (p) => p.evaluate(() => window.CaroOnline.state.me.uid);
  const [ownId, repId] = [await id(own), await id(rep)];
  const bossId = await id(boss);
  const send = (p, m, t) => p.evaluate(([msg, type]) => new Promise((res) => { window.CaroOnline.on(type, res); window.CaroOnline.send(msg); }), [m, t]);
  const last = () => app.store.db.prepare('SELECT * FROM reports ORDER BY id DESC LIMIT 1').get();
  const rowOf = (rid) => app.store.db.prepare('SELECT * FROM reports WHERE id = ?').get(rid);
  const clean = (uid) => { app.hub.fails.delete('report:' + uid); }; // hạn mức 10 báo cáo / 10 phút
  const closeRow = (rid) => app.store.modResolve(rid, 'dismissed', bossId, 'dismiss', Date.now()); // cho báo cáo lại cùng đối tượng
  const dlgOpen = (p, src) => p.waitForFunction((s) => { const d = document.getElementById('confirm-dlg'); return d.open && new RegExp(s).test(document.getElementById('confirm-q').textContent); }, src, { timeout: 10000 });
  const noHScroll = (p) => p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);

  // ---------------------------------------------------------------- Nội dung của rp_own (dựng thẳng trên máy chủ / qua tin như người dùng)
  const ownU = app.store.users.get(ownId);
  ownU.bio = 'Giới thiệu thử có link quảng cáo\n\n![ảnh](timg:' + IMG + ')';
  ownU.avatar = { v: 7 };
  app.hub.avatarDb().set(ownId, 'image/png', PNG);
  app.store.touch(ownU);
  app.store.db.prepare('INSERT INTO tour_imgs (id, uid, type, data, at) VALUES (?, ?, ?, ?, ?)').run(IMG, ownId, 'image/png', PNG, Date.now());
  const { id: clubId } = await send(own, { t: 'clubCreate', name: 'CLB Báo Cáo', join: 'open' }, 'clubCreated');
  const club = app.hub.clubs.get(clubId);
  club.status = 'approved';
  app.hub.saveClub(club);
  const { id: otId } = await send(own, { t: 'otCreate', name: 'Giải offline báo cáo', spec: SPEC, teams: TEAMS }, 'otCreated');
  own.evaluate((i) => window.CaroOnline.send({ t: 'otStart', id: i }), otId);
  const { id: tourId } = await send(own, { t: 'tourCreate', name: 'Giải báo cáo', format: 'arena', startsAt: Date.now() + 3600000, timeLimit: 30, minutes: 30, rated: false }, 'tourCreated');
  await boss.evaluate((i) => window.CaroOnline.send({ t: 'adminReview', kind: 'tour', id: i, approve: true }), tourId);
  await sleep(600);
  // Bài nghiên cứu: tạo xong app tự mở bài cho chủ (classroom.js) – chủ bài không thấy nút Báo cáo
  const { id: studyId } = await send(own, { t: 'clsCreate', title: 'Bài nghiên cứu báo cáo', vis: 'public' }, 'clsCreated');
  await own.waitForSelector('#cls-panel .cls-head', { timeout: 10000 });
  await sleep(300);
  ok((await own.$$('#cls-panel .rp-btn')).length === 0, 'chủ bài nghiên cứu: không có nút Báo cáo');
  await own.evaluate(() => document.querySelector('#cls-panel [data-a="leave"]').click());
  await sleep(300);

  // ---------------------------------------------------------------- 1. Hồ sơ: ai thấy nút nào
  await rep.evaluate((i) => window.CaroProfile.open(i), ownId);
  await rep.waitForSelector('#profile-body .pf-report .rp-btn', { timeout: 10000 });
  const labels = await rep.$$eval('#profile-body .pf-report .rp-btn', (els) => els.map((e) => e.textContent.trim()));
  ok(labels.length === 3 && labels[0] === 'Báo cáo' && /giới thiệu/.test(labels[1]) && /ảnh đại diện/.test(labels[2]), 'hồ sơ người khác: 3 nút Báo cáo (người, giới thiệu, ảnh đại diện): ' + labels.join(' | '));
  ok(await noHScroll(rep), 'hồ sơ có hàng nút Báo cáo: không tràn ngang ở 390px');
  await own.evaluate((i) => window.CaroProfile.open(i), ownId);
  await own.waitForSelector('#profile-body .pf-who', { timeout: 10000 });
  await sleep(300);
  ok((await own.$$('#profile-body .rp-btn')).length === 0, 'hồ sơ của chính mình: không có nút Báo cáo');
  // Khách: không có nút
  const gctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await gctx.addInitScript(() => { localStorage.setItem('caro.lang', 'vi'); });
  const guest = await gctx.newPage();
  await gotoRetry(guest, `http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });
  await guest.waitForFunction(() => window.CaroOnline && window.CaroOnline.state.status === 'online', null, { timeout: 30000 });
  ok(await guest.evaluate(() => window.CaroReport.btn({ kind: 'club', ref: 'x' }) === '' && !window.CaroReport.canReport()), 'khách: CaroReport.btn trả rỗng (không có nút)');

  // ---------------------------------------------------------------- 2. Hộp báo cáo – người chơi
  await rep.click('#profile-body .pf-report .rp-btn >> nth=0');
  await rep.waitForSelector('#report[open]');
  const userReasons = await rep.$$eval('#report-reasons input', (e) => e.map((x) => x.value));
  ok(userReasons.join() === 'spam,abuse,illegal,minor_safety,sexual,cheat,other', 'báo cáo người: đủ lý do, có cheat: ' + userReasons.join());
  ok(/^Báo cáo rp_own$/.test((await rep.textContent('#report-title')).trim()), 'tiêu đề hộp báo cáo người: ' + (await rep.textContent('#report-title')));
  ok(await rep.isHidden('#report-urgent'), 'lý do thường: không có dòng báo cơ quan chức năng');
  await rep.check('#report-form input[value=sexual]');
  ok(await rep.isVisible('#report-urgent') && /cơ quan chức năng/.test(await rep.textContent('#report-urgent')), 'lý do nghiêm trọng: có dòng báo cơ quan chức năng');
  await rep.check('#report-form input[value=abuse]');
  ok(await rep.isHidden('#report-urgent'), 'chọn lại lý do thường: dòng đó ẩn');
  await rep.fill('#report-form textarea[name=note]', 'Nói tục trong chat');
  ok(/18\/300/.test(await rep.textContent('#report-count')), 'ô ghi chú có đếm chữ');
  ok(await noHScroll(rep) && (await audit(rep, '#report')).length === 0, 'hộp báo cáo: không tràn ngang, soát giao diện 0 lỗi (390px)');
  await shot(rep, 'report-dialog-390.png');
  await rep.click('#report-send');
  await rep.waitForFunction(() => !document.getElementById('report').open, null, { timeout: 8000 });
  let row = last();
  ok(row.kind === 'user' && row.target === ownId && row.reporter === repId && row.reason === 'abuse' && row.note === 'Nói tục trong chat', 'máy chủ nhận báo cáo người: lý do abuse + ghi chú');
  const userRep = row.id;
  ok(/Đã gửi báo cáo/.test(await rep.textContent('#toasts')), 'toast "Đã gửi báo cáo"');
  // Trùng
  await rep.click('#profile-body .pf-report .rp-btn >> nth=0');
  await rep.waitForSelector('#report[open]');
  await rep.click('#report-send');
  await rep.waitForFunction(() => /đã báo cáo/.test(document.getElementById('report-err').textContent), null, { timeout: 8000 });
  ok(await rep.evaluate(() => document.getElementById('report').open) && await rep.isEnabled('#report-send'), 'báo cáo trùng: lỗi hiện ngay trong hộp (hộp còn mở, gửi lại được)');
  await rep.click('#report [data-close]');

  // ---------------------------------------------------------------- Giới thiệu: từng lý do (nghiêm trọng đặt cuối)
  const ORDER = ['spam', 'abuse', 'other', 'minor_safety', 'sexual', 'illegal'];
  async function allReasons(p, btnSel, kind, ref) {
    for (let i = 0; i < ORDER.length; i++) {
      const r = ORDER[i];
      clean(repId);
      await p.click(btnSel);
      await p.waitForSelector('#report[open]');
      if (i === 0) {
        const rs = await p.$$eval('#report-reasons input', (e) => e.map((x) => x.value));
        ok(!rs.includes('cheat') && rs.length === 6, `${kind}: 6 lý do, không có cheat`);
      }
      await p.check(`#report-form input[value=${r}]`);
      await p.click('#report-send');
      await p.waitForFunction(() => !document.getElementById('report').open, null, { timeout: 8000 });
      const x = last();
      ok(x.kind === kind && x.ref === ref && x.reason === r && x.reporter === repId, `${kind}: lý do ${r} tới máy chủ`);
      if (i < ORDER.length - 1) closeRow(x.id);
    }
    return last().id;
  }
  await sleep(300);
  const bioRep = await allReasons(rep, '#profile-body .pf-report .rp-btn >> nth=1', 'bio', ownId);

  // ---------------------------------------------------------------- Ảnh đại diện: khung xem lớn có nút Báo cáo (người khác); chính chủ không
  await rep.click('#profile-body .pf-who .avatar');
  await rep.waitForSelector('dialog.av-view[open] .rp-btn', { timeout: 5000 });
  ok(/ảnh đại diện/.test(await rep.textContent('dialog.av-view .rp-btn')), 'khung xem ảnh đại diện lớn: nút "Báo cáo ảnh đại diện"');
  await shot(rep, 'report-avatar-view-390.png');
  clean(repId);
  await rep.click('dialog.av-view .rp-btn');
  await rep.waitForSelector('#report[open]');
  ok(/ảnh đại diện/.test(await rep.textContent('#report-title')), 'tiêu đề: báo cáo ảnh đại diện');
  await rep.check('#report-form input[value=sexual]');
  await rep.click('#report-send');
  await rep.waitForFunction(() => !document.getElementById('report').open, null, { timeout: 8000 });
  row = last();
  ok(row.kind === 'avatar' && row.ref === ownId && row.reason === 'sexual', 'báo cáo ảnh đại diện (sexual) tới máy chủ');
  const avRep = row.id;
  await rep.keyboard.press('Escape');
  await own.click('#profile-body .pf-who .avatar');
  await own.waitForSelector('dialog.av-view[open]', { timeout: 5000 });
  ok((await own.$$('dialog.av-view .rp-btn')).length === 0, 'ảnh đại diện của chính mình: không có nút Báo cáo');
  await own.keyboard.press('Escape');
  await own.evaluate(() => document.getElementById('profile-dlg').close());

  // ---------------------------------------------------------------- Ảnh trong mô tả (giới thiệu): bấm ảnh → khung xem lớn → Báo cáo (kind image)
  await rep.evaluate(() => document.querySelector('#profile-body img.rt-img').click());
  await rep.waitForSelector('dialog.av-view.wide .rp-btn', { timeout: 5000 });
  clean(repId);
  await rep.click('dialog.av-view .rp-btn');
  await rep.waitForSelector('#report[open]');
  await rep.check('#report-form input[value=spam]');
  await rep.click('#report-send');
  await rep.waitForFunction(() => !document.getElementById('report').open, null, { timeout: 8000 });
  row = last();
  ok(row.kind === 'image' && row.ref === IMG && row.reason === 'spam', 'ảnh trong mô tả: báo cáo kind image với mã ảnh');
  closeRow(row.id);
  await rep.keyboard.press('Escape');
  await rep.evaluate(() => document.getElementById('profile-dlg').close());

  // ---------------------------------------------------------------- CLB: nút + từng lý do; chủ CLB không thấy nút
  await rep.evaluate((i) => window.CaroTour.openClub(i), clubId);
  await rep.waitForSelector('#tour-body .tactions .rp-btn', { timeout: 10000 });
  ok(await noHScroll(rep), 'trang CLB có nút Báo cáo: không tràn ngang');
  const clubRep = await allReasons(rep, '#tour-body .tactions .rp-btn', 'club', clubId);
  await own.evaluate((i) => window.CaroTour.openClub(i), clubId);
  await own.waitForSelector('#tour-body .tactions', { timeout: 10000 });
  await sleep(300);
  ok((await own.$$('#tour-body .rp-btn')).length === 0, 'chủ CLB: không thấy nút Báo cáo CLB của mình');

  // ---------------------------------------------------------------- Giải trực tuyến, giải offline, bài nghiên cứu
  await rep.evaluate((i) => window.CaroTour.open(i), tourId);
  await rep.waitForSelector('#tour-body .tactions .rp-btn', { timeout: 10000 });
  ok(await rep.evaluate(() => document.querySelector('#tour-body .rp-btn').dataset.rpKind === 'tour'), 'trang giải trực tuyến: nút Báo cáo (kind tour)');
  await own.evaluate((i) => window.CaroTour.open(i), tourId);
  await own.waitForSelector('#tour-body .tactions', { timeout: 10000 });
  await sleep(300);
  ok((await own.$$('#tour-body .rp-btn')).length === 0, 'chủ giải trực tuyến: không có nút Báo cáo');
  await rep.evaluate(() => document.getElementById('tour-dlg').close());
  await own.evaluate(() => document.getElementById('tour-dlg').close());
  await rep.evaluate((i) => window.CaroOTour.open(i), otId);
  await rep.click('#otp-body [data-act="otTab"][data-tab="overview"]'); // giải đang chạy mở sẵn tab Nhánh đấu: nút thao tác nằm ở Tổng quan
  await rep.waitForSelector('#otp-body .tactions .rp-btn', { timeout: 10000 });
  ok(await rep.evaluate(() => document.querySelector('#otp-body .rp-btn').dataset.rpKind === 'otour'), 'trang giải offline công khai: nút Báo cáo (kind otour)');
  await own.evaluate((i) => window.CaroOTour.open(i), otId);
  await own.click('#otp-body [data-act="otTab"][data-tab="overview"]');
  await own.waitForSelector('#otp-body .tactions', { timeout: 10000 });
  await sleep(400);
  ok((await own.$$('#otp-body .rp-btn')).length === 0, 'chủ giải offline: không có nút Báo cáo');
  await rep.evaluate((i) => window.CaroClassroom.open(i), studyId);
  await rep.waitForSelector('#cls-panel .rp-btn', { timeout: 10000 });
  ok(await rep.evaluate(() => document.querySelector('#cls-panel .rp-btn').dataset.rpKind === 'study'), 'bài nghiên cứu công khai: nút Báo cáo (kind study)');

  // ---------------------------------------------------------------- 3. Quản trị viên
  await boss.evaluate(() => window.CaroTour.page('admin'));
  await boss.waitForSelector('#tour-body .rp-item', { timeout: 10000 });
  const items = await boss.$$eval('#tour-body .rp-list .rp-item', (els) => els.map((e) => ({ serious: e.classList.contains('serious'), text: e.textContent })));
  ok(items.length === 4, 'trang Duyệt: 4 báo cáo đang mở (người, giới thiệu, ảnh đại diện, CLB): ' + items.length);
  ok(items[0].serious && items[1].serious && items[2].serious && !items[3].serious, 'nghiêm trọng lên đầu (3 báo cáo nghiêm trọng, viền + nhãn đỏ), báo cáo thường cuối');
  ok(items.every((x) => /@rp_rep/.test(x.text) && /@rp_own/.test(x.text)), 'mỗi dòng có người báo cáo + chủ nội dung');
  ok(items.some((x) => /Giới thiệu thử/.test(x.text)) && (await boss.$$('#tour-body .rp-img')).length === 1, 'có bản xem trước: chữ (giới thiệu) và ảnh nhỏ (ảnh đại diện)');
  ok(/Nghiêm trọng/.test(items[0].text), 'nhãn "Nghiêm trọng"');
  ok(/4/.test(await boss.evaluate(() => document.querySelector('[data-ttab="admin"]').textContent)), 'tab Duyệt có huy hiệu số báo cáo');
  ok(await noHScroll(boss) && (await audit(boss, '#tour-dlg')).length === 0, 'trang Duyệt (có báo cáo): không tràn ngang, soát giao diện 0 lỗi (390px)');
  await shot(boss, 'admin-reports-390.png');
  // Bỏ qua (báo cáo thường: không hỏi lại)
  await boss.click(`[data-act="admRp"][data-do="dismiss"][data-id="${userRep}"]`);
  await boss.waitForFunction(() => document.querySelectorAll('#tour-body .rp-list .rp-item').length === 3, null, { timeout: 8000 });
  ok(rowOf(userRep).status === 'dismissed', 'Bỏ qua: báo cáo chuyển dismissed, danh sách còn 3');
  // Gỡ CLB: lý do rỗng thì không gửi
  boss.autoConfirm = false;
  await boss.click(`[data-act="admRp"][data-do="hide"][data-id="${clubRep}"]`);
  await dlgOpen(boss, 'Lý do gỡ');
  await boss.click('#confirm-ok');
  await dlgOpen(boss, 'Cần nhập lý do');
  await boss.click('#confirm-ok');
  await sleep(500);
  ok(rowOf(clubRep).status === 'open' && club.status === 'approved', 'Gỡ với lý do rỗng: không gửi, CLB còn nguyên');
  // Gỡ CLB có lý do + xác nhận
  await boss.click(`[data-act="admRp"][data-do="hide"][data-id="${clubRep}"]`);
  await dlgOpen(boss, 'Lý do gỡ');
  await boss.fill('#confirm-in', 'Mô tả dẫn tới trang cờ bạc');
  await boss.click('#confirm-ok');
  await dlgOpen(boss, 'Gỡ nội dung này');
  await boss.click('#confirm-ok');
  await boss.waitForFunction(() => document.querySelectorAll('#tour-body .rp-list .rp-item').length === 2, null, { timeout: 8000 });
  ok(club.status === 'removed' && club.reviewNote === 'Mô tả dẫn tới trang cờ bạc', 'Gỡ CLB: trạng thái removed, lý do lưu cho chủ CLB');
  const code = await send(rep, { t: 'clubGet', id: clubId }, 'error').then((m) => m.code);
  ok(code === 'club_not_found', 'người xem: CLB đã gỡ → club_not_found');
  // Người bị xử lý nhận hộp thông báo đủ ý (DSA Điều 17)
  await dlgOpen(own, 'Một nội dung của bạn đã bị gỡ');
  const q = await own.textContent('#confirm-q');
  ok(/Câu lạc bộ: CLB Báo Cáo/.test(q) && /Mô tả dẫn tới trang cờ bạc/.test(q) && /phản đối/.test(q), 'chủ CLB nhận: loại + tên nội dung bị gỡ, lý do, cách phản đối: ' + q.replace(/\n/g, ' / '));
  const href = await own.getAttribute('#confirm-link', 'href');
  ok(await own.isVisible('#confirm-link') && /contact\.html#appeal$/.test(href || ''), 'có liên kết tới trang Liên hệ (đoạn phản đối): ' + href);
  await shot(own, 'moderated-dialog-390.png');
  await own.click('#confirm-ok');
  const log = await own.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('caro.notif.')).map((k) => localStorage.getItem(k)).join(''));
  ok(/"k":"moderated"/.test(log), 'mục "moderated" được ghi vào chuông thông báo');
  await own.evaluate(() => document.getElementById('tb-bell').click());
  await sleep(300);
  ok(/Đã gỡ nội dung của bạn/.test(await own.textContent('#tb-pop')), 'chuông thông báo hiện "Đã gỡ nội dung của bạn: …"');
  ok(await own.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1) && (await audit(own, '#tb-pop')).length === 0, 'chuông thông báo (mục bị xử lý): soát giao diện 0 lỗi');
  await own.evaluate(() => document.getElementById('tb-bell').click());
  // Gỡ ảnh đại diện (báo cáo nghiêm trọng: bỏ qua cần xác nhận, ở đây gỡ)
  await boss.click(`[data-act="admRp"][data-do="hide"][data-id="${avRep}"]`);
  await dlgOpen(boss, 'Lý do gỡ');
  await boss.fill('#confirm-in', 'Ảnh phản cảm');
  await boss.click('#confirm-ok');
  await dlgOpen(boss, 'Gỡ nội dung này');
  await boss.click('#confirm-ok');
  await boss.waitForFunction(() => document.querySelectorAll('#tour-body .rp-list .rp-item').length === 1, null, { timeout: 8000 });
  ok(!app.store.users.get(ownId).avatar && (await fetch(`http://localhost:${PORT}/api/avatar/${ownId}`)).status === 404, 'Gỡ ảnh đại diện: ảnh biến mất (404)');
  await dlgOpen(own, 'Ảnh đại diện');
  await own.click('#confirm-ok');
  ok(await own.evaluate(() => !window.CaroOnline.state.me.av), 'chủ ảnh: me.av về 0');

  // ---------------------------------------------------------------- Khoá tài khoản (từ báo cáo giới thiệu)
  await boss.click(`[data-act="admRp"][data-do="suspend"][data-id="${bioRep}"]`);
  await dlgOpen(boss, 'Lý do khoá');
  await boss.fill('#confirm-in', 'Vi phạm Điều khoản mục 4');
  await boss.click('#confirm-ok');
  await dlgOpen(boss, 'Khoá tài khoản rp_own');
  await boss.click('#confirm-ok');
  await dlgOpen(own, 'tạm khoá');
  const q2 = await own.textContent('#confirm-q');
  ok(/Vi phạm Điều khoản mục 4/.test(q2) && /phản đối/.test(q2), 'bị khoá: hộp thông báo có lý do + cách phản đối');
  await own.click('#confirm-ok');
  await own.waitForFunction(() => { const m = window.CaroOnline.state.me; return !!(m && m.guest); }, null, { timeout: 15000 });
  ok(!!app.store.users.get(ownId).suspended, 'bị khoá: về làm khách (đăng xuất ngay)');
  // Đăng nhập lại: bị chặn, hiện lý do + liên kết phản đối trong hộp đăng nhập
  own.autoConfirm = true;
  await own.evaluate(() => window.CaroOnline.openAuth('login'));
  await sleep(300);
  await own.fill('#auth-form input[name=username]', 'rp_own');
  await own.fill('#auth-form input[name=password]', 'caro-pass1');
  await own.click('#auth-submit');
  await own.waitForSelector('#auth-err .mod-appeal', { timeout: 10000 });
  const ae = await own.textContent('#auth-err');
  ok(/bị khoá/.test(ae) && /Vi phạm Điều khoản mục 4/.test(ae), 'đăng nhập bị chặn: hộp hiện "đã bị khoá" + lý do: ' + ae);
  ok(/contact\.html#appeal$/.test(await own.getAttribute('#auth-err .mod-appeal', 'href')), 'liên kết phản đối trong hộp đăng nhập');
  ok(await noHScroll(own) && (await audit(own, '#auth')).length === 0, 'hộp đăng nhập bị chặn: không tràn ngang, soát giao diện 0 lỗi');
  await shot(own, 'login-suspended-390.png');
  // Phiên cũ (hello): lưới an toàn của máy chủ – tạo lại một phiên cho tài khoản đang bị khoá (khi khoá, mọi phiên đã bị xoá), trình duyệt giữ token đó → về khách + hộp thông báo
  const tokenOwn = app.store.newSession(ownId, { platform: 'web' });
  const octx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await octx.addInitScript(([t]) => { localStorage.setItem('caro.lang', 'vi'); localStorage.setItem('caro.token', t); }, [tokenOwn]);
  const old = await octx.newPage();
  await gotoRetry(old, `http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });
  await old.waitForFunction(() => window.CaroOnline && window.CaroOnline.state.status === 'online', null, { timeout: 30000 });
  await old.waitForFunction(() => document.getElementById('confirm-dlg').open && /khoá/.test(document.getElementById('confirm-q').textContent), null, { timeout: 10000 });
  ok(await old.evaluate(() => window.CaroOnline.state.me.guest === true && !localStorage.getItem('caro.token')), 'phiên cũ của tài khoản bị khoá: về khách, bỏ token, hộp báo lý do');
  await octx.close();

  // ---------------------------------------------------------------- Mở khoá + nhật ký
  await boss.click('#tour-body label:has(input[name=rpview][value=all])');
  await boss.waitForSelector('[data-act="admRp"][data-do="unsuspend"]', { timeout: 8000 });
  ok(/Đã xử lý|Đã gỡ|Đã khoá|bởi @boss/.test(await boss.textContent('#tour-body .rp-list')), 'xem "Tất cả": có báo cáo đã xử lý kèm người xử lý');
  await boss.click('[data-act="admRp"][data-do="unsuspend"] >> nth=0');
  await dlgOpen(boss, 'Mở khoá tài khoản');
  await boss.click('#confirm-ok');
  for (let i = 0; i < 50 && app.store.users.get(ownId).suspended; i++) await sleep(100);
  ok(!app.store.users.get(ownId).suspended, 'Mở khoá: máy chủ bỏ cờ khoá');
  await own.fill('#auth-form input[name=password]', 'caro-pass1');
  await own.click('#auth-submit');
  await own.waitForFunction(() => { const m = window.CaroOnline.state.me; return !!(m && !m.guest && m.username === 'rp_own'); }, null, { timeout: 15000 });
  ok(await own.evaluate(() => window.CaroOnline.state.me.username === 'rp_own'), 'sau khi mở khoá: đăng nhập lại được');
  await boss.click('#tour-body label:has(input[name=rpview][value=log])');
  await boss.waitForFunction(() => document.querySelectorAll('#tour-body .rp-list .rp-item').length >= 5, null, { timeout: 8000 });
  const logText = await boss.textContent('#tour-body .rp-list');
  ok(/Đã bỏ qua/.test(logText) && /Đã gỡ nội dung/.test(logText) && /Đã khoá tài khoản/.test(logText) && /Đã mở khoá/.test(logText) && /Vi phạm Điều khoản mục 4/.test(logText), 'nhật ký: đủ bỏ qua / gỡ / khoá / mở khoá kèm lý do');
  ok(await noHScroll(boss) && (await audit(boss, '#tour-dlg')).length === 0, 'nhật ký xử lý: không tràn ngang, soát giao diện 0 lỗi');
  await shot(boss, 'admin-modlog-390.png');
  await finish();
})().catch((e) => { console.error(e); process.exit(1); });
