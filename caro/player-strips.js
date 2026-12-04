/*
 * Thẻ người chơi trên / dưới bàn cờ (như màn chơi của Lichess): ảnh, tên, Elo / điểm, quân X / O và đồng hồ.
 *   dưới – mình (với máy, online) hoặc X (2 người cùng máy, xem ván, xem lại); trên – đối thủ.
 * Người đang tới lượt: thẻ sáng lên, đồng hồ chạy. Đồng hồ là chính các ô #ck-x / #ck-o của app.js (app.js vẫn tự cập nhật số),
 * module này chỉ chuyển chúng vào đúng thẻ. Dữ liệu lấy từ CaroApp.players; app.js gọi render() mỗi khi giao diện đổi.
 */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const App = window.CaroApp;
  const T = window.I18N.t;
  const esc = App.esc;
  const Bots = window.CaroBots;
  const glyph = (p) => (p === 1 ? '<b class="x">X</b>' : '<b class="o">O</b>');

  function avatar(p) {
    if (p.bot && window.CaroBotPicker) return window.CaroBotPicker.avatarHtml(p.bot, 'sm');
    // Có ảnh đại diện thật thì hiện ảnh (bấm vào để xem lớn – avatar.js); chưa có thì chữ cái đầu như trước.
    if (p.av && p.uid && window.CaroAvatar) return window.CaroAvatar.html({ uid: p.uid, name: p.name, av: p.av });
    const ch = [...String(p.name || '?').trim()][0] || '?';
    return `<span class="pl-av ${p.side === 1 ? 'x' : 'o'}">${esc(ch.toUpperCase())}</span>`;
  }
  // Mất kết nối giữa ván: "mất kết nối · 1:12" – số giây còn lại tới lúc bị xử thua (máy chủ gửi offlineLeftMs, đếm cục bộ từ lúc nhận)
  const mmss = (ms) => { const s = Math.ceil(Math.max(0, ms) / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const leftOf = (left, rt) => left - (performance.now() - rt);
  function sub(p, thinking, playing) {
    if (p.bot) {
      const b = Bots.get(p.bot);
      if (thinking && p.turn) return `<span class="thinking">${esc(T('thinking'))}</span>`;
      return b ? `~${b.elo} · ${esc(T('style_' + b.style))}` : '';
    }
    if (p.offline) {
      if (p.offLeft == null) return `<span class="pl-off">${esc(T('disconnected'))}</span>`;
      // Người chơi (không phải người xem) được giải thích đầy đủ khi chạm / rê vào: "…bạn thắng sau 1:12"
      const tip = playing ? ` title="${esc(T('opp_off_left', { t: mmss(leftOf(p.offLeft, p.rt)) }))}"` : '';
      return `<span class="pl-off" data-left="${p.offLeft}" data-rt="${p.rt}"${tip}>${esc(T('disconnected'))} · ${mmss(leftOf(p.offLeft, p.rt))}</span>`;
    }
    if (p.rating) return `${p.rating}${p.prov ? '?' : ''}`;
    return '';
  }

  function fill(el, p, thinking, playing) {
    el.classList.toggle('turn', !!p.turn);
    el.innerHTML = `${avatar(p)}<div class="pl-t"><b class="pl-name">${esc(p.name)}</b><small>${sub(p, thinking, playing)}</small></div>
      <span class="pl-side">${glyph(p.side)}</span><span class="pl-ck"></span>`;
    el.querySelector('.pl-ck').appendChild($(p.side === 1 ? 'ck-x' : 'ck-o'));
  }

  function render() {
    const info = App.players;
    const top = $('pl-top'), bot = $('pl-bot');
    const on = !!info;
    top.hidden = bot.hidden = !on;
    // Trả ô đồng hồ về thanh trên trước khi vẽ lại thẻ (giải đố / bài học: để luôn ở đó)
    $('clocks').append($('ck-x'), $('ck-o'));
    if (!on) { tick(); return; }
    const playing = !!(info.top.me || info.bottom.me);
    fill(top, info.top, info.thinking, playing);
    fill(bot, info.bottom, info.thinking, playing);
    tick();
  }

  // Đếm ngược mỗi giây chỉ đổi chữ trong ô .pl-off (không vẽ lại cả thẻ); hết người rớt mạng thì tắt hẹn giờ.
  let timer = 0;
  function tick() {
    const els = document.querySelectorAll('#pl-top:not([hidden]) .pl-off[data-left], #pl-bot:not([hidden]) .pl-off[data-left]');
    els.forEach((el) => {
      const t = mmss(leftOf(+el.dataset.left, +el.dataset.rt));
      el.textContent = `${T('disconnected')} · ${t}`;
      if (el.title) el.title = T('opp_off_left', { t }); // chú giải đầy đủ (chỉ người chơi) cũng đếm theo
    });
    if (els.length && !timer) timer = setInterval(tick, 1000);
    else if (!els.length && timer) { clearInterval(timer); timer = 0; }
  }

  window.addEventListener('langchange', render);
  window.CaroStrips = { render };
  render();
})();
