/*
 * Chụp màn hình THẬT của game (máy chủ chạy tại chỗ, như bài thử e2e) để dựng video quảng cáo và ảnh trang giới thiệu.
 *   node tools/promo/shots.js            → tools/promo/out/shots/<lang>-<cảnh>.png (vi, en)
 * Cảnh: trang chủ (khách), ván online đang đấu (máy tính + điện thoại), câu đố, danh sách giải.
 * Không dùng số liệu giả: ván đấu là ván thật giữa hai tài khoản thử trên máy chủ tại chỗ.
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { setup, sleep, roomOf } = require('../../caro/tests/e2e/helpers.js');

const OUT = path.join(__dirname, 'out', 'shots');
// Trang chủ chụp ở 1600px: ở 1280px thanh điều hướng còn lỗi cắt chữ (báo cáo Laplace 03/12, chờ chọn hướng sửa)
// Một thế cờ giữa ván thật (X đỏ đang dựng thế đe doạ kép quanh tâm bàn) – toạ độ ô của bàn vô hạn
const MOVES = [[0, 0], [1, 1], [1, 0], [-1, 0], [0, 1], [0, -1], [2, -1], [-1, 2], [1, -1], [2, 2], [-1, -1], [3, 3], [2, 1], [4, 4]];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { browser, user, finish } = await setup(Number(process.env.PROMO_PORT) || 8811);
  const save = (p, name) => p.screenshot({ path: path.join(OUT, name + '.png') });

  for (const lang of ['vi', 'en']) {
    // ---- Trang chủ dạng khách, máy tính và điện thoại
    for (const [w, h, tag] of [[1600, 900, '1600'], [390, 844, '390']]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      await ctx.addInitScript((l) => { localStorage.setItem('caro.lang', l); localStorage.setItem('caro.theme', 'dark'); }, lang);
      const p = await ctx.newPage();
      await p.goto(`http://localhost:${Number(process.env.PROMO_PORT) || 8811}/`);
      await sleep(1500);
      await save(p, `${lang}-home-${tag}`);
      // Câu đố
      await p.click('#tabbar [data-tab="puzzles"]').catch(() => {});
      await sleep(900);
      await save(p, `${lang}-puzzles-${tag}`);
      await ctx.close();
    }

    // ---- Ván online thật giữa hai tài khoản
    const a = await user(lang, lang === 'vi' ? 'kythu_do' : 'red_player', 1280);
    const b = await user(lang, lang === 'vi' ? 'kythu_xanh' : 'blue_player', 390);
    for (const p of [a, b]) await p.setViewportSize(p === a ? { width: 1280, height: 760 } : { width: 390, height: 844 });
    await a.click('#tabbar [data-tab="home"]');
    await a.click('.home-tabs [data-hpane="lobby"]');
    await a.check('#room-public');
    await a.click('#create-room');
    await sleep(600);
    const r0 = await roomOf(a);
    await a.keyboard.press('Escape');
    await b.evaluate((code) => window.CaroOnline.send({ t: 'joinRoom', code }), r0.code);
    await sleep(800);
    for (const [x, y] of MOVES) {
      const r = await roomOf(a);
      const xp = r.seats.x === a.uid ? a : b, op = xp === a ? b : a;
      const side = r.moves.length % 2 === 0 ? xp : op;
      const n = r.moves.length;
      await side.evaluate(([mx, my]) => window.CaroOnline.send({ t: 'move', x: mx, y: my }), [x, y]);
      for (let q = 0; q < 60 && (await roomOf(a)).moves.length === n; q++) await sleep(30);
      await sleep(120);
    }
    for (const p of [a, b]) await p.evaluate(() => { for (const id of ['btn-center2', 'btn-center-l']) { const e = document.getElementById(id); if (e && e.offsetParent) { e.click(); break; } } });
    await sleep(800);
    await save(a, `${lang}-game-1280`);
    await save(b, `${lang}-game-390`);
    // Danh sách giải đấu
    await a.evaluate(() => document.getElementById('open-tours') && document.getElementById('open-tours').click());
    await sleep(900);
    await save(a, `${lang}-tours-1280`);
    await a.context().close();
    await b.context().close();
  }
  await finish();
  console.log('Ảnh ở', OUT);
})();
