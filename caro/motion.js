/*
 * Giảm hiệu ứng (P3, docs/danh-gia-12-khai-niem-laplace-04-12-2026.md; WCAG 2.3.3): bỏ chuyển động thời gian – quân mới đặt phóng ra,
 * đường thắng vẽ dần, bàn cờ trượt / xoay / quán tính, các hiệu ứng CSS. Chưa chọn thì theo cài đặt "giảm chuyển động" của thiết bị
 * (prefers-reduced-motion); người chơi bật / tắt trong Cài đặt › Giao diện (ô name="motion") và lựa chọn đó thắng cài đặt thiết bị.
 *   CaroMotion = { get reduced, get auto, set(on), reset(), onChange(fn) }
 * Chỉ đổi cách hiện, không đổi luật hay kết quả. board-view.js / board-rotate.js hỏi `CaroMotion.reduced` mỗi lần vẽ.
 */
(function () {
  'use strict';
  const KEY = 'caro.motion'; // '1' giảm · '0' không giảm · chưa có = theo thiết bị
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const fns = [];
  let pref = null;
  try { const v = localStorage.getItem(KEY); pref = v === '1' ? true : v === '0' ? false : null; } catch (e) { /* riêng tư */ }

  const reduced = () => (pref !== null ? pref : !!(mq && mq.matches));
  const form = () => document.getElementById('settings-form');

  function apply() {
    document.body.classList.toggle('reduce-motion', reduced());
    const f = form();
    if (f && f.motion) f.motion.checked = reduced();
    for (const fn of fns) fn(reduced());
  }
  function set(v) {
    pref = !!v;
    try { localStorage.setItem(KEY, pref ? '1' : '0'); } catch (e) { /* riêng tư */ }
    apply();
  }
  /** Bỏ lựa chọn riêng, theo thiết bị trở lại. */
  function reset() {
    pref = null;
    try { localStorage.removeItem(KEY); } catch (e) { /* riêng tư */ }
    apply();
  }

  apply();
  const f = form();
  if (f) f.addEventListener('change', (e) => { if (e.target && e.target.name === 'motion') set(e.target.checked); });
  // Thiết bị đổi cài đặt giữa chừng: chỉ theo khi người chơi chưa tự chọn
  if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (pref === null) apply(); });

  window.CaroMotion = { get reduced() { return reduced(); }, get auto() { return pref === null; }, set, reset, onChange: (fn) => fns.push(fn) };
})();
