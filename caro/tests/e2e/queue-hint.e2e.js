/*
 * P2 (docs/danh-gia-12-khai-niem-laplace-04-12-2026.md): hàng chờ ghép trận có thông tin + lối thoát khi chờ lâu.
 *  - Dòng "Người khác đang tìm: n · dải Elo ±w" hiện khi đang tìm; dải Elo tự nới theo giây chờ.
 *  - Chờ quá ngưỡng (máy chủ quyết; test hạ còn 3 giây) → thẻ gợi ý: tìm mọi mức giờ / mở phòng công khai / chơi với máy.
 *  - Mở phòng công khai: ra khỏi hàng chờ, phòng có cờ public. Chơi với máy: hàng chờ vẫn chạy (thẻ nổi "đang tìm trận").
 * Chạy ở 390px, vi + en.   node caro/tests/e2e/queue-hint.e2e.js
 */
'use strict';
const { setup } = require('./helpers');

(async () => {
  const PORT = 8132;
  const { browser, user, ok, shot, sleep, finish } = await setup(PORT, { QUEUE_SLOW_MS: 3000 });
  const send = (p, m) => p.evaluate((x) => window.CaroOnline.send(x), m);
  const vis = (p, sel) => p.isVisible(sel);
  const noOverflow = (p) => p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);

  for (const lang of ['vi', 'en']) {
    const a = await user(lang, 'qh_a' + lang, 390);
    await a.evaluate(() => window.CaroShell.open('home'));
    await sleep(300);
    await send(a, { t: 'quickMatch', timeLimit: 0, clock: '3+2' });
    await sleep(900);
    ok(await vis(a, '#qm-info'), `${lang}: đang tìm: hiện dòng thông tin hàng chờ`);
    const info1 = await a.textContent('#qm-info');
    ok(/0/.test(info1) && /±\s?1[5-9]\d/.test(info1), `${lang}: n = 0 (chưa có ai khác) và dải Elo khởi điểm ±150 trở lên ("${info1}")`);
    ok(!(await vis(a, '#qm-hint')), `${lang}: mới chờ: chưa có thẻ gợi ý`);
    await sleep(2800);
    const info2 = await a.textContent('#qm-info');
    const w = (s) => +/±\s?(\d+)/.exec(s)[1];
    ok(w(info2) > w(info1), `${lang}: dải Elo tự nới theo thời gian chờ (${w(info1)} → ${w(info2)})`);
    ok(await vis(a, '#qm-hint') && await vis(a, '#qm-h-any') && await vis(a, '#qm-h-room') && await vis(a, '#qm-h-bot'), `${lang}: chờ quá ngưỡng: thẻ gợi ý với 3 lối thoát`);
    ok(await noOverflow(a), `${lang}: không tràn ngang ở 390px`);
    const inside = await a.evaluate(() => { const h = document.getElementById('qm-hint').getBoundingClientRect(); return [...document.querySelectorAll('#qm-hint button')].every((b) => { const r = b.getBoundingClientRect(); return r.left >= h.left - 1 && r.right <= h.right + 1; }); });
    ok(inside, `${lang}: nút nằm gọn trong thẻ gợi ý`);
    await shot(a, `queue-hint-${lang}-390.png`);

    // Tìm mọi mức giờ: ô đổi, nút "mọi mức" ẩn
    await a.click('#qm-h-any');
    await sleep(600);
    ok(await a.evaluate(() => window.CaroMatch.searching), `${lang}: vẫn đang tìm sau khi đổi sang mọi mức giờ`);
    ok(!(await vis(a, '#qm-h-any')), `${lang}: đang tìm mọi mức giờ rồi: không gợi ý lại nút đó`);
    // Mở phòng công khai: ra khỏi hàng chờ, phòng public
    await a.click('#qm-h-room');
    await sleep(800);
    ok(!(await a.evaluate(() => window.CaroMatch.searching)), `${lang}: mở phòng công khai: hết tìm trận`);
    const r = await a.evaluate(() => window.CaroOnline.state.room);
    ok(!!r && r.public === true && r.players.length === 1, `${lang}: phòng công khai đang chờ người vào`);
    await send(a, { t: 'leaveRoom' });
    await sleep(400);

    // Chơi với máy trong lúc chờ: hàng chờ giữ nguyên
    const d = await user(lang, 'qh_d' + lang, 390);
    await d.evaluate(() => window.CaroShell.open('home'));
    await sleep(300);
    await send(d, { t: 'quickMatch', timeLimit: 0, clock: '5+0' });
    await sleep(3900);
    ok(await vis(d, '#qm-h-bot'), `${lang}: thẻ gợi ý có nút chơi với máy`);
    await d.click('#qm-h-bot');
    await sleep(700);
    const st = await d.evaluate(() => ({ searching: window.CaroMatch.searching, online: !!window.CaroApp.online, mode: window.CaroApp.local.mode, float: !!document.querySelector('.qm-float') }));
    ok(st.searching && !st.online && st.mode === 'ai', `${lang}: đang chơi với máy mà hàng chờ vẫn chạy`);
    ok(st.float, `${lang}: có thẻ nổi "đang tìm trận" ở màn chơi`);
    await shot(d, `queue-hint-bot-${lang}-390.png`);
    await send(d, { t: 'quickCancel' });
    await sleep(300);
  }
  // Đang giữ phòng online đã xong (vừa đánh xong rồi tìm trận khác): nút "chơi với máy" vẫn dùng được
  const x = await user('vi', 'qh_x', 390), y = await user('vi', 'qh_y', 390);
  await send(x, { t: 'createRoom' }); await sleep(500);
  const r0 = await x.evaluate(() => window.CaroOnline.state.room);
  await send(y, { t: 'joinRoom', code: r0.code, password: r0.password }); await sleep(700);
  await send(x, { t: 'resign' }); await sleep(600);
  ok(!!(await x.evaluate(() => window.CaroOnline.state.room.winner)), 'ca phòng đã xong: ván kết thúc, máy vẫn giữ phòng');
  await send(y, { t: 'leaveRoom' });
  await x.evaluate(() => window.CaroShell.open('home'));
  await send(x, { t: 'quickMatch', timeLimit: 0, clock: '1+0' });
  await sleep(3900);
  await x.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close())); // bảng thông tin phòng còn mở từ ván trước
  await x.click('#qm-h-bot');
  await sleep(1500);
  const sx = await x.evaluate(() => ({ searching: window.CaroMatch.searching, online: !!window.CaroApp.online, mode: window.CaroApp.local.mode }));
  ok(sx.searching && !sx.online && sx.mode === 'ai', 'ca phòng đã xong: rời phòng cũ, vào ván với máy, hàng chờ vẫn chạy');
  await browser.close();
  await finish();
})();
