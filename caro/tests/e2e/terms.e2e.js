/*
 * Kiểm thử trình duyệt: Điều khoản dịch vụ (caro/terms.html, server/src/hub/terms.js) – ở 390px.
 *   1. Hộp đăng nhập: thẻ Đăng nhập không có ô đồng ý; thẻ Đăng ký có ô đồng ý KHÔNG tick sẵn + liên kết Điều khoản / Chính sách.
 *   2. Đăng ký mà chưa tích: báo "Hãy tích ô…", không tạo tài khoản; tích rồi mới tạo, máy chủ ghi phiên bản + thời điểm.
 *   3. Mở lại hộp đăng ký: ô đồng ý trở về chưa tích.
 *   4. Tài khoản cũ (chưa có terms): đăng nhập xong app hỏi một lần; Đồng ý → máy chủ ghi; (Huỷ → không ghi, hỏi lại lần mở sau).
 *   5. Trang terms.html: mở được ở cả 4 ngôn ngữ (#vi #en #ru #zh), không tràn ngang, liên kết Điều khoản có ở Cài đặt / Xem thêm.
 *   node caro/tests/e2e/terms.e2e.js
 */
'use strict';
const { setup, sleep, gotoRetry } = require('./helpers');
const { hashPassword } = require('../../../server/src/store.js');
const { TERMS_VERSION } = require('../../../server/src/terms.js');

(async () => {
  const PORT = 8133;
  const { app, browser, ok, shot, finish } = await setup(PORT);
  const errors = [];

  async function open(lang = 'vi') {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    await ctx.addInitScript((l) => { localStorage.setItem('caro.lang', l); }, lang);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !/WebSocket|ERR_CONNECTION|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
    await gotoRetry(p, `http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.CaroOnline && window.CaroOnline.state.status === 'online', null, { timeout: 30000 });
    return p;
  }
  const visible = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, sel);
  const noHScroll = (p) => p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);

  // ---------------------------------------------------------------- 1. Hộp đăng nhập / đăng ký
  const p = await open();
  await p.evaluate(() => window.CaroOnline.openAuth('login'));
  await sleep(300);
  ok(!(await visible(p, '#auth-terms')), 'thẻ Đăng nhập: không có ô đồng ý');
  ok(await visible(p, '#auth-form .terms-link') && await visible(p, '#auth-form .privacy-link'), 'thẻ Đăng nhập: có liên kết Điều khoản + Chính sách');
  await p.evaluate(() => window.CaroOnline.openAuth('register'));
  await sleep(300);
  ok(await visible(p, '#auth-terms') && await p.evaluate(() => !document.getElementById('auth-terms').checked), 'thẻ Đăng ký: có ô đồng ý, chưa tích sẵn');
  const href = await p.getAttribute('#auth-form .terms-link', 'href');
  ok(/terms\.html$/.test(href || ''), 'liên kết Điều khoản trỏ terms.html: ' + href);
  ok(await noHScroll(p), 'hộp đăng ký không tràn ngang ở 390px');
  await shot(p, 'terms-register-390.png');

  // ---------------------------------------------------------------- 2. Chưa tích thì không tạo được
  await p.fill('#auth-form input[name=username]', 'tm_e2e');
  await p.fill('#auth-form input[name=password]', 'caro-pass1');
  await p.click('#auth-submit');
  await sleep(500);
  const err = await p.textContent('#auth-err');
  ok(/tích|đồng ý/i.test(err || ''), 'chưa tích: báo lỗi trong hộp – ' + err);
  ok(!app.store.byUsername.has('tm_e2e'), 'chưa tích: máy chủ chưa có tài khoản');
  await p.check('#auth-terms');
  await p.click('#auth-submit');
  await p.waitForFunction(() => { const m = window.CaroOnline.state.me; return !!(m && !m.guest); }, null, { timeout: 15000 });
  const u = app.store.byUsername.get('tm_e2e');
  ok(u && u.terms && u.terms.v === TERMS_VERSION && u.terms.at > 0, 'đã tích: tài khoản có terms.v = ' + TERMS_VERSION);
  ok(await p.evaluate(() => window.CaroOnline.state.me.terms === true), 'me.terms = true sau khi đăng ký (không bị hỏi lại)');
  await sleep(1200);
  ok(!(await visible(p, '#confirm-dlg[open]')), 'tài khoản mới: không hiện hộp hỏi lại điều khoản');

  // ---------------------------------------------------------------- 3. Mở lại: về chưa tích
  await p.evaluate(() => window.CaroOnline.openAuth('register'));
  await sleep(200);
  ok(await p.evaluate(() => !document.getElementById('auth-terms').checked), 'mở lại hộp đăng ký: ô đồng ý chưa tích');

  // ---------------------------------------------------------------- 4. Tài khoản cũ: được hỏi một lần
  const pass = await hashPassword('caro-pass1');
  app.store.createUser({ username: 'tm_old', name: 'Cũ', pass }); // không có terms
  const q = await open();
  await q.evaluate(() => window.CaroOnline.openAuth('login'));
  await sleep(200);
  await q.fill('#auth-form input[name=username]', 'tm_old');
  await q.fill('#auth-form input[name=password]', 'caro-pass1');
  await q.click('#auth-submit');
  await q.waitForSelector('#confirm-dlg[open]', { timeout: 15000 });
  const ask = await q.textContent('#confirm-q');
  ok(/Điều khoản dịch vụ/.test(ask || ''), 'tài khoản cũ: app hỏi đồng ý điều khoản – ' + (ask || '').slice(0, 60));
  ok(!app.store.byUsername.get('tm_old').terms, 'chưa bấm: máy chủ chưa ghi');
  await shot(q, 'terms-ask-390.png');
  await q.click('#confirm-ok');
  for (let i = 0; i < 40 && !(app.store.byUsername.get('tm_old').terms); i++) await sleep(100);
  ok(app.store.byUsername.get('tm_old').terms && app.store.byUsername.get('tm_old').terms.v === TERMS_VERSION, 'Đồng ý: máy chủ ghi phiên bản');
  // tin `me` tới sau lúc máy chủ ghi: chờ thay vì đọc ngay (CI chậm hơn máy này)
  ok(await q.waitForFunction(() => window.CaroOnline.state.me.terms === true, null, { timeout: 8000 }).then(() => true, () => false), 'me.terms = true sau khi đồng ý');

  // Huỷ: không ghi, vẫn dùng được
  app.store.createUser({ username: 'tm_old2', name: 'Cũ 2', pass });
  const r = await open();
  await r.evaluate(() => window.CaroOnline.openAuth('login'));
  await sleep(200);
  await r.fill('#auth-form input[name=username]', 'tm_old2');
  await r.fill('#auth-form input[name=password]', 'caro-pass1');
  await r.click('#auth-submit');
  await r.waitForSelector('#confirm-dlg[open]', { timeout: 15000 });
  await r.click('#confirm-no');
  await sleep(500);
  ok(!app.store.byUsername.get('tm_old2').terms, 'Huỷ: máy chủ không ghi');
  ok(await r.evaluate(() => !window.CaroOnline.state.me.guest), 'Huỷ: vẫn đăng nhập, dùng được bình thường');

  // ---------------------------------------------------------------- 5. Trang terms.html
  for (const [id, h1] of [['vi', 'Điều khoản dịch vụ'], ['en', 'Terms of service'], ['ru', 'Условия использования'], ['zh', '服务条款']]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    const t = await ctx.newPage();
    t.on('pageerror', (e) => errors.push('terms.html: ' + e.message));
    await gotoRetry(t, `http://localhost:${PORT}/terms.html#${id}`, { waitUntil: 'domcontentloaded' });
    await sleep(300);
    const got = await t.evaluate(() => { const s = [...document.querySelectorAll('main > section[lang]')].find((x) => !x.hidden); return s ? { id: s.id, h1: s.querySelector('h1').textContent, v: s.dataset.version } : null; });
    ok(got && got.id === id && got.h1 === h1 && got.v === TERMS_VERSION, `terms.html#${id}: hiện "${h1}", phiên bản ${TERMS_VERSION}`);
    ok(await noHScroll(t), `terms.html#${id}: không tràn ngang ở 390px`);
    if (id === 'vi') await shot(t, 'terms-page-vi-390.png');
    await ctx.close();
  }
  // Liên kết Điều khoản có ở Xem thêm
  await p.evaluate(() => window.CaroShell.open('more'));
  await sleep(300);
  ok(await visible(p, '#page-more .terms-link, .page.on .terms-link') || (await p.$$('.terms-link')).length >= 3, 'có liên kết Điều khoản ở trang chủ / Xem thêm / Cài đặt');

  ok(!errors.length, 'không có lỗi JS' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await finish();
})();
