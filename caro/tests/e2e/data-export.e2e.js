/*
 * Kiểm thử trình duyệt: Tải dữ liệu cá nhân (caro/data-export.js, server/src/hub/data-export.js) – ở 390px.
 *   1. Tài khoản có dữ liệu (đăng ký, đổi tên) → Cài đặt tài khoản có nút "Tải dữ liệu của tôi" + lời giải thích, không tràn ngang.
 *   2. Bấm nút → trình duyệt tải về tệp caro-data-<tên>-<ngày>.json; nội dung là JSON hợp lệ: format caro-export-1, account đúng,
 *      không có băm mật khẩu / mã phiên.
 *   3. Bấm lần nữa ngay: máy chủ từ chối (mỗi 10 phút một lần), app báo bằng chữ, nút mở lại.
 *   node caro/tests/e2e/data-export.e2e.js
 */
'use strict';
const fs = require('fs');
const { setup, sleep, gotoRetry } = require('./helpers');

(async () => {
  const PORT = 8134;
  const { app, browser, ok, shot, finish } = await setup(PORT);
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', acceptDownloads: true });
  await ctx.addInitScript(() => { localStorage.setItem('caro.lang', 'vi'); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/WebSocket|ERR_CONNECTION|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await gotoRetry(p, `http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.CaroOnline && window.CaroOnline.state.status === 'online', null, { timeout: 30000 });

  // ---------------------------------------------------------------- Đăng ký (tích ô đồng ý điều khoản) rồi mở Cài đặt tài khoản
  await p.evaluate(() => window.CaroOnline.openAuth('register'));
  await sleep(300);
  await p.fill('#auth-form input[name=name]', 'Xuất Dữ Liệu');
  await p.fill('#auth-form input[name=username]', 'dx_e2e');
  await p.fill('#auth-form input[name=password]', 'caro-pass1');
  await p.check('#auth-terms');
  await p.click('#auth-submit');
  await p.waitForFunction(() => { const m = window.CaroOnline.state.me; return !!(m && !m.guest); }, null, { timeout: 15000 });
  await sleep(500);
  await p.evaluate(() => window.CaroSocial.open('account'));
  await p.waitForSelector('#data-export-btn', { state: 'visible', timeout: 10000 });
  await p.evaluate(() => document.getElementById('export-card').scrollIntoView({ block: 'center' }));
  ok(/Tải dữ liệu của tôi/.test(await p.textContent('#data-export-btn')), 'nút "Tải dữ liệu của tôi" trong Cài đặt tài khoản');
  ok(/JSON/.test(await p.textContent('#export-card .hint')), 'có lời giải thích dưới nút');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), 'không tràn ngang ở 390px');
  await shot(p, 'data-export-390.png');

  // ---------------------------------------------------------------- Tải về
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), p.click('#data-export-btn')]);
  ok(/^caro-data-dx_e2e-\d{4}-\d{2}-\d{2}\.json$/.test(dl.suggestedFilename()), 'tệp tải về: ' + dl.suggestedFilename());
  const file = await dl.path();
  const text = fs.readFileSync(file, 'utf8');
  let data = null;
  try { data = JSON.parse(text); } catch (e) { /* dưới */ }
  ok(!!data && data.format === 'caro-export-1', 'nội dung là JSON hợp lệ, format caro-export-1');
  ok(data && data.account.username === 'dx_e2e' && data.account.displayName === 'Xuất Dữ Liệu' && data.account.hasPassword === true, 'account đúng tên đăng nhập, tên hiển thị');
  ok(data && data.account.terms && data.account.terms.acceptedVersion, 'có bản ghi đồng ý điều khoản');
  const user = app.store.byUsername.get('dx_e2e');
  ok(!text.includes(user.pass) && !/"pass"|scrypt/i.test(text), 'không có băm mật khẩu trong tệp');
  ok(Array.isArray(data.notes) && data.notes.length > 0, 'có ghi chú về phần không xuất');
  await sleep(400);
  ok(await p.evaluate(() => !document.getElementById('data-export-btn').disabled), 'nút mở lại sau khi tải xong');

  // ---------------------------------------------------------------- Lần hai ngay: bị từ chối, báo bằng chữ
  await p.click('#data-export-btn');
  await sleep(800);
  const err = await p.evaluate(() => document.body.innerText);
  ok(/10 phút/.test(err), 'lần hai trong 10 phút: app báo "mỗi 10 phút chỉ tải được một lần"');
  ok(await p.evaluate(() => !document.getElementById('data-export-btn').disabled), 'nút mở lại sau khi bị từ chối');

  ok(!errors.length, 'không có lỗi JS' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await finish();
})();
