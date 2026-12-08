/*
 * Kiểm thử trình duyệt – trang giới thiệu (about.html): 390px và 1280px không tràn ngang, đổi ngôn ngữ đổi chữ, bàn cờ chơi thử
 * (đi được, máy đáp, thắng được), khối tải về theo /api/release (chưa có bản → báo "đang chuẩn bị", ẩn nút; có bản → link
 * đúng tag), không lỗi console, không chuỗi mẫu {x} lộ ra.
 *   node caro/tests/e2e/about-page.e2e.js
 */
'use strict';
const { setup, sleep } = require('./helpers.js');

(async () => {
  const PORT = Number(process.env.E2E_PORT) || 8798;
  const { app, browser, ok, shot, finish } = await setup(PORT);
  const base = `http://127.0.0.1:${PORT}`;

  async function open(width, lang, { release } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, locale: lang === 'vi' ? 'vi-VN' : 'en-US' });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(String(e)));
    p.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|net::ERR/.test(m.text())) errs.push(m.text()); });
    if (release !== undefined) await p.route('**/api/release', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(release) }));
    await p.goto(`${base}/about.html?h=a${lang ? '&lang=' + lang : ''}`); // h=a: tiêu đề gốc (không bốc ngẫu nhiên)
    await sleep(400);
    return { p, ctx, errs };
  }
  const overflow = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const rawVars = (p) => p.evaluate(() => (document.body.innerText.match(/\{[a-z]+\}/g) || []).join(' '));

  // ---- 390px tiếng Việt, chưa có bản phát hành
  {
    const { p, ctx, errs } = await open(390, 'vi', { release: { tag: null } });
    ok((await overflow(p)) <= 0, `390px vi: không tràn ngang (${await overflow(p)}px)`);
    ok(/Cờ caro online/.test(await p.textContent('h1')), 'vi: tiêu đề tiếng Việt');
    ok(await p.isVisible('#dl-soon'), 'chưa có bản: hiện "đang chuẩn bị"');
    ok(!(await p.isVisible('[data-asset="Caro-Android.apk"]')), 'chưa có bản: ẩn nút tải APK');
    ok(await p.isVisible('.dl-card[data-os="web"] .btn'), 'luôn có nút mở bản web');
    // Bàn cờ chơi thử: bấm một ô → X, máy đáp O
    await p.click('#mini .cell[data-i="112"]');
    await sleep(700);
    const n = await p.$$eval('#mini .cell.x, #mini .cell.o', (a) => a.length);
    ok(n === 2, `bàn cờ: đi một nước, máy đáp một nước (${n} quân)`);
    ok(/Lượt bạn/.test(await p.textContent('#try-status')), 'bàn cờ: quay lại lượt người');
    // Bấm lại ô đã có quân: không đổi gì
    await p.click('#mini .cell[data-i="112"]', { force: true }); await sleep(500); // ô đã đi có aria-disabled
    ok((await p.$$eval('#mini .cell.x, #mini .cell.o', (a) => a.length)) === 2, 'bấm ô đã có quân: không tính');
    // Ván mới xoá bàn
    await p.click('#try-new'); await sleep(100);
    ok((await p.$$eval('#mini .cell.x, #mini .cell.o', (a) => a.length)) === 0, 'Ván mới: bàn trống');
    // Bàn vừa trong khung, ô đủ lớn để chạm (≥ 22px ở 390px)
    const cell = await p.$eval('#mini .cell', (c) => c.getBoundingClientRect().width);
    ok(cell >= 22, `390px: ô bàn cờ ${cell.toFixed(1)}px`);
    ok(!(await rawVars(p)), 'vi: không lộ chuỗi mẫu {x}');
    await shot(p, 'about-390-vi.png');
    ok(!errs.length, 'vi 390px: không lỗi console ' + errs.join(' | '));
    await ctx.close();
  }

  // ---- 1280px tiếng Anh, có bản phát hành
  {
    const release = { tag: 'v1.0.0', published: '2026-12-04T10:00:00Z', page: 'https://github.com/marseraf7/psychic-doodle/releases/tag/v1.0.0',
      assets: [{ name: 'Caro-Android.apk', size: 21500000, url: 'https://github.com/marseraf7/psychic-doodle/releases/download/v1.0.0/Caro-Android.apk' },
        { name: 'Caro-Windows-x64-setup.exe', size: 9e6, url: 'https://github.com/marseraf7/psychic-doodle/releases/download/v1.0.0/Caro-Windows-x64-setup.exe' }] };
    const { p, ctx, errs } = await open(1280, 'en', { release });
    ok((await overflow(p)) <= 0, '1280px en: không tràn ngang');
    ok(/Play Caro/.test(await p.textContent('h1')), 'en: tiêu đề tiếng Anh');
    ok((await p.getAttribute('html', 'lang')) === 'en', 'en: <html lang="en">');
    ok(!(await p.isVisible('#dl-soon')), 'có bản: không hiện "đang chuẩn bị"');
    ok((await p.getAttribute('[data-asset="Caro-Android.apk"]', 'href')) === release.assets[0].url, 'có bản: link APK đúng tag');
    ok(/21[.,]5 MB/.test(await p.getAttribute('[data-asset="Caro-Android.apk"]', 'title')), 'có bản: dung lượng trong title');
    ok(!(await p.isVisible('[data-asset="Caro-macOS-arm64.dmg"]')), 'file không có trong bản phát hành: ẩn');
    ok(/v1\.0\.0/.test(await p.textContent('#dl-ver')), 'hiện số phiên bản');
    ok(!(await rawVars(p)), 'en: không lộ chuỗi mẫu {x}');
    // Đổi ngôn ngữ ngay trên trang
    await p.selectOption('#lang', 'ru'); await sleep(200);
    ok(/Каро/.test(await p.textContent('h1')), 'đổi sang ru: tiêu đề đổi');
    ok(/lang=ru/.test(p.url()), 'đổi ngôn ngữ: URL có ?lang=ru');
    await p.selectOption('#lang', 'zh'); await sleep(200);
    ok((await overflow(p)) <= 0, 'zh: không tràn ngang');
    await shot(p, 'about-1280-zh.png');
    ok(!errs.length, 'en 1280px: không lỗi console ' + errs.join(' | '));
    await ctx.close();
  }

  // ---- Mọi ngôn ngữ đang hiện ở 390px: không tràn, không lộ {x}
  for (const lang of ['ja', 'ko', 'cs', 'zh-Hant', 'ru', 'es', 'pt', 'fr', 'de']) {
    const { p, ctx } = await open(390, lang, { release: { tag: null } });
    const o = await overflow(p);
    ok(o <= 0 && !(await rawVars(p)), `390px ${lang}: không tràn (${o}px), không lộ {x}`);
    await ctx.close();
  }

  // ---- Thử tiêu đề: ?h=b → tiêu đề B; gửi "view" một lần, bấm Chơi gửi "play"; giữ biến thể khi đổi ngôn ngữ
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const p = await ctx.newPage();
    const evs = [];
    await p.route('**/api/about/ev', (r) => { evs.push(JSON.parse(r.request().postData() || '{}')); r.fulfill({ status: 204 }); });
    await p.goto(`${base}/about.html?lang=vi&h=b`); await sleep(400);
    ok(/thẳng hàng là thắng/.test(await p.textContent('h1')), 'tiêu đề B (vi)');
    await p.selectOption('#lang', 'de'); await sleep(200);
    ok(/Fünf in einer Reihe/.test(await p.textContent('h1')), 'tiêu đề B (de) sau khi đổi ngôn ngữ');
    await p.evaluate(() => { document.querySelector('a[data-k="nav_play"]').addEventListener('click', (e) => e.preventDefault()); });
    await p.click('a[data-k="nav_play"]'); await sleep(300);
    ok(evs.filter((e) => e.e === 'view').length === 1 && evs.some((e) => e.e === 'play' && e.v === 'b'), 'gửi view một lần + play, đúng biến thể ' + JSON.stringify(evs));
    await ctx.close();
  }
  // ---- Số đếm thật trên máy chủ: POST /api/about/ev → 204
  {
    const r = await fetch(`${base}/api/about/ev`, { method: 'POST', body: '{"v":"a","e":"view"}', headers: { 'content-type': 'text/plain' } });
    ok(r.status === 204, `/api/about/ev nhận số đếm (${r.status})`);
  }

  // ---- Máy chủ thật: /api/release trả JSON (không mạng ra ngoài trong CI → { tag: null } hoặc bản thật)
  {
    const r = await fetch(`${base}/api/release`).then((x) => x.json());
    ok('tag' in r, '/api/release trả về JSON có trường tag');
    // Video trang: máy chủ trả đúng kiểu + Range (206) – thiếu Range thì Safari / iOS không phát
    const v = await fetch(`${base}/promo/trailer-vi.mp4`, { headers: { range: 'bytes=0-99' } });
    ok(v.status === 206 && v.headers.get('content-type') === 'video/mp4' && (await v.arrayBuffer()).byteLength === 100,
      `video: 206 video/mp4 đúng 100 byte (${v.status} ${v.headers.get('content-type')})`);
  }
  // ---- Khối video hiện khi có file, đổi theo ngôn ngữ
  {
    const { p, ctx } = await open(1280, 'en', { release: { tag: null } });
    await sleep(400);
    ok(await p.isVisible('#trailer'), 'video: khối video hiện khi có file');
    ok(/trailer-en\.mp4$/.test(await p.getAttribute('#trailer', 'src')), 'video: bản tiếng Anh cho trang tiếng Anh');
    await p.selectOption('#lang', 'vi'); await sleep(400);
    ok(/trailer-vi\.mp4$/.test(await p.getAttribute('#trailer', 'src')), 'video: đổi sang vi thì đổi video');
    await ctx.close();
  }
  void app;
  await finish();
})();
