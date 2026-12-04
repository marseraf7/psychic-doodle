/*
 * P1 (docs/danh-gia-12-khai-niem-laplace-04-12-2026.md): đối thủ mất kết nối giữa ván → thẻ người chơi hiện
 * "mất kết nối · m:ss" đếm ngược, có toast giải thích một lần; người xem không thấy câu "bạn thắng". Chạy ở 390px, vi + en.
 *   node caro/tests/e2e/offline-countdown.e2e.js
 */
'use strict';
const { setup } = require('./helpers');

(async () => {
  const PORT = 8131;
  const { browser, user, ok, shot, sleep, finish } = await setup(PORT, { OFFLINE_FORFEIT_MS: 30000 });
  const room = (p) => p.evaluate(() => window.CaroOnline.state.room);
  const send = (p, m) => p.evaluate((m) => window.CaroOnline.send(m), m);
  const closeDialogs = (p) => p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  const secs = (t) => { const m = /(\d+):(\d\d)/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : -1; };

  for (const lang of ['vi', 'en']) {
    const a = await user(lang, 'oc_a' + lang, 390);
    const b = await user(lang, 'oc_b' + lang, 390);
    await send(a, { t: 'createRoom' });
    await sleep(500);
    const r0 = await room(a);
    await send(b, { t: 'joinRoom', code: r0.code, password: r0.password });
    await sleep(700);
    await closeDialogs(a); await closeDialogs(b);
    ok(!(await b.isVisible('.pl-off')), `${lang}: cả hai online: không có nhãn mất kết nối`);
    const aName = await a.evaluate(() => window.CaroOnline.state.me.name);

    await a.context().close(); // A rớt mạng
    await sleep(900);
    const off = '#pl-top .pl-off, #pl-bot .pl-off';
    ok(await b.isVisible(off), `${lang}: thẻ đối thủ hiện nhãn mất kết nối`);
    const t1 = await b.textContent(off);
    ok(secs(t1) > 20 && secs(t1) <= 30, `${lang}: nhãn có đếm ngược trong hạn 30 giây ("${t1}")`);
    ok(/\d+:\d\d$/.test(t1), `${lang}: thời gian nằm cuối nhãn (cắt "…" không làm mất số)`);
    const tip = await b.getAttribute(off, 'title');
    ok(!!tip && /\d+:\d\d/.test(tip), `${lang}: chú giải đầy đủ cho người chơi ("${tip}")`);
    const toast1 = await b.evaluate(() => document.querySelector('.toasts') && document.querySelector('.toasts').textContent);
    ok(!!toast1 && /\d+:\d\d/.test(toast1), `${lang}: có toast giải thích một lần ("${(toast1 || '').trim()}")`);
    await sleep(2200);
    const t2 = await b.textContent(off);
    ok(secs(t2) < secs(t1), `${lang}: đếm ngược giảm dần (${secs(t1)} → ${secs(t2)})`);
    // Chữ không tràn thẻ ở 390px
    const fit = await b.evaluate((sel) => {
      const el = document.querySelector(sel); const card = el.closest('.pstrip');
      return el.scrollWidth <= el.parentElement.clientWidth + 1 && card.scrollWidth <= card.clientWidth + 1;
    }, off);
    ok(fit, `${lang}: nhãn không tràn thẻ ở 390px`);
    await shot(b, `offline-countdown-${lang}-390.png`);
    void aName;
  }
  await browser.close();
  await finish();
})();
