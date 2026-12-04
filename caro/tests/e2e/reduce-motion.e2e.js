/*
 * P3 (docs/danh-gia-12-khai-niem-laplace-04-12-2026.md): "Giảm hiệu ứng".
 *  - Thiết bị bật prefers-reduced-motion: tự giảm (body.reduce-motion, ô cài đặt đã bật); bàn cờ dời tức thì, CSS gần như không chuyển động.
 *  - Thiết bị không bật: mặc định không giảm; bật ô trong Cài đặt › Giao diện thì giảm, nhớ sau khi tải lại; người chơi tắt thắng thiết bị.
 * Chạy ở 390px, vi + en.   node caro/tests/e2e/reduce-motion.e2e.js
 */
'use strict';
const { setup } = require('./helpers');

(async () => {
  const PORT = 8133;
  const { browser, user, ok, shot, sleep, finish } = await setup(PORT);
  const reduced = (p) => p.evaluate(() => ({ cls: document.body.classList.contains('reduce-motion'), api: window.CaroMotion.reduced, auto: window.CaroMotion.auto }));
  const openLook = async (p) => {
    await p.evaluate(() => { window.CaroShell.open('settings'); });
    await sleep(300);
    await p.evaluate(() => window.CaroSettingsUI.show('look'));
    await sleep(200);
  };
  // Dời khung nhìn tới ô rất xa rồi hỏi toạ độ màn hình NGAY: tức thì → ô đã nằm trong màn hình; có hoạt ảnh → còn xa
  // k: hướng nhảy (khung nhìn được lưu qua lần tải lại nên mỗi lần nhảy tới một góc mới)
  const jump = (p, k = 1) => p.evaluate((k) => {
    window.CaroApp.toBoard();
    window.CaroApp.show(80 * k, 80 * k);
    const [x, y] = window.CaroApp.screenOf(80 * k, 80 * k);
    const c = document.getElementById('board').getBoundingClientRect();
    return x >= 0 && x <= c.width && y >= 0 && y <= c.height;
  }, k);

  for (const lang of ['vi', 'en']) {
    // ---- Thiết bị yêu cầu giảm chuyển động
    const r = await user(lang, 'rm_r' + lang, 390, { reducedMotion: 'reduce' });
    let s = await reduced(r);
    ok(s.cls && s.api && s.auto, `${lang}: thiết bị yêu cầu giảm → tự giảm (theo thiết bị)`);
    ok(await jump(r), `${lang}: giảm hiệu ứng: khung nhìn dời tức thì`);
    const dur = await r.evaluate(() => getComputedStyle(document.getElementById('btn-center')).transitionDuration);
    ok(parseFloat(dur) < 0.01, `${lang}: chuyển động CSS gần như bỏ hết (transition ${dur})`);
    await openLook(r);
    ok(await r.evaluate(() => document.getElementById('settings-form').motion.checked), `${lang}: ô "Giảm hiệu ứng" đã bật theo thiết bị`);
    ok(await r.isVisible('#settings-form input[name=motion]'), `${lang}: ô nằm ở trang Giao diện`);
    await shot(r, `reduce-motion-${lang}-390.png`);
    // người chơi tắt: thắng thiết bị, nhớ sau khi tải lại
    await r.evaluate(() => { const b = document.querySelector('#settings-form input[name=motion]'); b.checked = false; b.dispatchEvent(new Event('change', { bubbles: true })); });
    s = await reduced(r);
    ok(!s.cls && !s.api && !s.auto, `${lang}: tắt thủ công thắng cài đặt thiết bị`);
    await r.reload(); await sleep(800);
    s = await reduced(r);
    ok(!s.api && !s.auto, `${lang}: nhớ lựa chọn sau khi tải lại`);
    ok(!(await jump(r, -1)), `${lang}: không giảm: khung nhìn dời có hoạt ảnh (chưa tới ngay)`);

    // ---- Thiết bị bình thường
    const n = await user(lang, 'rm_n' + lang, 390);
    s = await reduced(n);
    ok(!s.cls && !s.api && s.auto, `${lang}: thiết bị bình thường: mặc định không giảm`);
    ok(!(await jump(n)), `${lang}: mặc định: khung nhìn dời có hoạt ảnh`);
    await openLook(n);
    await n.evaluate(() => { const b = document.querySelector('#settings-form input[name=motion]'); b.checked = true; b.dispatchEvent(new Event('change', { bubbles: true })); });
    s = await reduced(n);
    ok(s.cls && s.api && !s.auto, `${lang}: bật trong Cài đặt → giảm`);
    ok(await jump(n), `${lang}: bật rồi: khung nhìn dời tức thì`);
    // không tràn ngang ở 390px trên trang Giao diện
    await openLook(n);
    ok(await n.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `${lang}: trang Giao diện không tràn ngang ở 390px`);
    const fit = await n.evaluate(() => { const li = document.querySelector('#settings-form input[name=motion]').closest('.li'); const t = li.querySelector('.li-t'); return t.scrollWidth <= t.clientWidth + 1 && li.scrollWidth <= li.clientWidth + 1; });
    ok(fit, `${lang}: nhãn + chú thích gọn trong hàng cài đặt`);
  }
  await browser.close();
  await finish();
})();
