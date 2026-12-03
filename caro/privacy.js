/* Trang chính sách quyền riêng tư (file riêng: CSP của máy chủ chặn script nội tuyến). */
'use strict';
// Bấm giữ chuột rồi kéo lên / xuống để cuộn (như vuốt trên điện thoại, như kéo bàn cờ trong game).
// Kéo ngang vẫn bôi đen chữ được; bấm vào link không bị ảnh hưởng.
(function () {
  let drag = null;
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('a, button, input, select, textarea')) return;
    drag = { x: e.clientX, y: e.clientY, top: scrollY, on: false };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!(e.buttons & 1)) { end(); return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.hypot(dx, dy) < 6) return;
      if (Math.abs(dx) > Math.abs(dy)) { drag = null; return; } // kéo ngang: để bôi đen chữ
      drag.on = true;
      document.documentElement.classList.add('dragging');
      getSelection().removeAllRanges();
    }
    scrollTo(0, drag.top - dy);
  });
  function end() { if (drag && drag.on) document.documentElement.classList.remove('dragging'); drag = null; }
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
})();

// Mỗi lần chỉ hiện một ngôn ngữ (không chạy được JS thì hiện tất cả, như trước).
// Chọn theo: link có #mục (vd. #delete-en từ cửa hàng ứng dụng) → ngôn ngữ đang dùng trong game → ngôn ngữ trình duyệt.
// Ngôn ngữ thêm sau (ja, ko, cs, zh-Hant – langs.js): chỉ cần thêm <section id="<mã>" lang="…" data-label="日本語" …>, link
// trên thanh ngôn ngữ tự thêm ở đây (không sửa dòng <nav> chung của 4 ngôn ngữ đầu); ngôn ngữ còn 'hidden' thì không thêm nút.
(function () {
  const secs = [...document.querySelectorAll('main > section[lang]')];
  const nav = document.querySelector('.langs');
  if (nav) {
    const LG = window.CaroLangs;
    for (const s of secs) {
      if (nav.querySelector('a[href="#' + s.id + '"]')) continue;
      // Ngôn ngữ chưa công bố (status 'hidden' – caro/langs.js): có mục trong trang (mở được bằng #<mã> để người dịch xem) nhưng
      // chưa có nút trên thanh ngôn ngữ – chính sách quyền riêng tư dịch máy chưa duyệt không được dẫn người dùng tới
      if (LG && LG.BY[s.id] && LG.BY[s.id].status === 'hidden') continue;
      const a = document.createElement('a');
      a.href = '#' + s.id;
      a.lang = s.lang;
      a.textContent = s.dataset.label || s.id.toUpperCase();
      nav.appendChild(a);
    }
  }
  const links = [...document.querySelectorAll('.langs a')];
  const byId = (id) => secs.find((s) => s.id === id);
  function fromHash() {
    let t = null;
    try { t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { /* # lạ */ }
    return t ? t.closest('section[lang]') : null;
  }
  function show(sec) {
    secs.forEach((s) => { s.hidden = s !== sec; });
    links.forEach((a) => a.setAttribute('aria-current', a.hash === '#' + sec.id ? 'true' : 'false'));
    document.documentElement.lang = sec.lang;
    // Ngôn ngữ viết từ phải sang trái (ar…: langs.js có rtl): lật chiều cả trang, chữ Latin / mã giữ chiều LTR bằng <bdi>
    const LG2 = window.CaroLangs;
    document.documentElement.dir = LG2 && LG2.BY[sec.id] && LG2.BY[sec.id].rtl ? 'rtl' : 'ltr';
    document.title = sec.dataset.title;
    document.getElementById('back-label').textContent = sec.dataset.back;
    document.getElementById('brand-label').textContent = sec.dataset.brand;
    document.getElementById('foot-brand').textContent = sec.dataset.brand;
  }
  let saved = null;
  try { saved = localStorage.getItem('caro.lang'); } catch (e) { /* riêng tư */ }
  // Ngôn ngữ trình duyệt: zh-TW → zh-Hant, ja-JP → ja… (langs.js nạp trước file này; trang thiếu langs.js thì lấy 2 chữ đầu)
  const L = window.CaroLangs;
  const browser = () => (navigator.languages || [navigator.language || '']).map((t) => (L ? L.fromTag(t) : String(t).slice(0, 2))).find((c) => c && byId(c));
  const start = fromHash() || byId(saved) || byId(browser()) || secs[0];
  show(start);
  // Mở bằng link tới một mục (#delete…): cuộn tới mục đó sau khi ẩn các ngôn ngữ khác
  const target = location.hash && start.querySelector(location.hash.replace(/[^#\w-]/g, ''));
  if (target) target.scrollIntoView();
  links.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    show(byId(a.hash.slice(1)));
    history.replaceState(null, '', a.hash);
    scrollTo(0, 0);
  }));
  addEventListener('hashchange', () => { const s = fromHash(); if (s) show(s); });
})();
