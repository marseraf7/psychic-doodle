/*
 * Dựng hình trailer theo thời gian (không dùng CSS animation): window.renderAt(t) đặt trạng thái mọi cảnh ở giây t, nên chụp từng
 * khung hình (render.js) cho video mượt, giống hệt nhau mỗi lần dựng. Số liệu trong chữ đã kiểm với code (04/12/2026):
 * 31 máy (caro/bots.js), 363 câu đố (puzzles.json), 11 kiểu đồng hồ (timectl.js), Glicko-2 (server/src/rating.js).
 */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const lang = q.get('lang') === 'en' ? 'en' : 'vi';
  const fmt = ['tall', 'og'].includes(q.get('fmt')) ? q.get('fmt') : 'wide';
  const tall = fmt === 'tall';
  const SHOT = (n) => `out/shots/${lang}-${n}.png`;

  const TX = {
    vi: {
      hook: 'Thắng trong 1 nước.', hook_sub: 'Bạn thấy nước thắng chưa?',
      home: 'Cờ caro online — chơi ngay trên trình duyệt', home_sub: 'Miễn phí · Không quảng cáo · Không cần đăng ký',
      online: 'Đấu người thật, có xếp hạng', online_sub: 'Glicko-2 · 11 kiểu đồng hồ · máy chủ tự bù trễ mạng',
      bots: '31 đối thủ máy', bots_sub: '6 mức sức cờ × 5 lối đánh — trùm cuối BOAT dùng engine Rapfi',
      puz: '363 câu đố chiến thuật', puz_sub: 'Bài của ngày · Storm 3 phút · VCF / VCT',
      tours_f: ['Vòng tròn', 'Loại trực tiếp', 'Nhánh thắng – thua', 'Hệ Thuỵ Sĩ', 'Vòng bảng + loại trực tiếp', 'Arena', 'Giải tuần tự động', 'Đồng đội'],
      tours: 'Giải đấu như thể thao thật', tours_sub: 'Vòng bảng · loại trực tiếp · Thuỵ Sĩ · giải tuần tự động',
      plat: 'Chơi trên mọi thiết bị', web: 'Trình duyệt',
      end: 'Chơi ngay — miễn phí', end_sub: 'Không cần cài đặt · Không quảng cáo',
      og: 'Cờ caro online — chơi ngay, không cần cài đặt.', og_sub: '31 đối thủ máy · Đấu xếp hạng · 363 câu đố · Giải đấu',
      lv: ['Mới tập', 'Dễ', 'Vừa', 'Khá', 'Giỏi', 'Cao thủ'],
    },
    en: {
      hook: 'Win in one move.', hook_sub: 'Can you spot it?',
      home: 'Caro & Gomoku online — right in your browser', home_sub: 'Free · No ads · No sign-up',
      online: 'Rated games against real people', online_sub: 'Glicko-2 · 11 time controls · lag compensation',
      bots: '31 computer opponents', bots_sub: '6 strength levels × 5 styles — final boss BOAT runs the Rapfi engine',
      puz: '363 tactical puzzles', puz_sub: 'Daily puzzle · 3-minute Storm · VCF / VCT',
      tours_f: ['Round robin', 'Knockout', 'Double elimination', 'Swiss', 'Groups + knockout', 'Arena', 'Automatic weekly cup', 'Team events'],
      tours: 'Tournaments like real sports', tours_sub: 'Groups · knockouts · Swiss · automatic weekly cup',
      plat: 'Play on any device', web: 'Browser',
      end: 'Play now — it’s free', end_sub: 'No download · No ads',
      og: 'Play Caro & Gomoku online — no download needed.', og_sub: '31 computer opponents · Rated games · 363 puzzles · Tournaments',
      lv: ['Beginner', 'Easy', 'Medium', 'Good', 'Strong', 'Master'],
    },
  }[lang];

  const stage = document.getElementById('stage');
  const vmin = Math.min(innerWidth, innerHeight) / 100;
  const h = (html) => { const d = document.createElement('div'); d.className = 'scene'; d.innerHTML = html; stage.appendChild(d); return d; };
  const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3));
  const fs = (k) => `font-size:${(k * vmin).toFixed(1)}px`;

  // ---------------------------------------------------------------- Bàn cờ cảnh mở đầu (vẽ canvas)
  const N = 9;
  const X0 = [[2, 4], [3, 4], [4, 4], [5, 4], [4, 5], [3, 3]], O0 = [[4, 3], [5, 5], [3, 5], [6, 3], [2, 3], [5, 6]];
  const WIN = [6, 4], LINE = [[2, 4], [6, 4]];
  function boardCanvas(px) {
    const c = document.createElement('canvas');
    c.width = c.height = Math.round(px * devicePixelRatio);
    c.style.width = c.style.height = px + 'px';
    return c;
  }
  function drawBoard(c, t) { // t: giây kể từ đầu cảnh
    const g = c.getContext('2d'), S = c.width, cell = S / N, r = cell * 0.32;
    g.clearRect(0, 0, S, S);
    g.fillStyle = '#1e1c19'; g.fillRect(0, 0, S, S);
    g.strokeStyle = '#75705f'; g.lineWidth = Math.max(1, S / 500);
    for (let i = 0; i <= N; i++) { g.beginPath(); g.moveTo(i * cell, 0); g.lineTo(i * cell, S); g.stroke(); g.beginPath(); g.moveTo(0, i * cell); g.lineTo(S, i * cell); g.stroke(); }
    const xs = (x, y, a, k = 1) => {
      const cx = (x + 0.5) * cell, cy = (y + 0.5) * cell, rr = r * k;
      g.globalAlpha = a; g.strokeStyle = '#ff5d52'; g.lineWidth = cell * 0.12; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - rr, cy - rr); g.lineTo(cx + rr, cy + rr); g.moveTo(cx + rr, cy - rr); g.lineTo(cx - rr, cy + rr); g.stroke(); g.globalAlpha = 1;
    };
    const os = (x, y, a) => { g.globalAlpha = a; g.strokeStyle = '#57a0ff'; g.lineWidth = cell * 0.11; g.beginPath(); g.arc((x + 0.5) * cell, (y + 0.5) * cell, r, 0, 7); g.stroke(); g.globalAlpha = 1; };
    // quân hiện dần lần lượt trong 1,2 giây đầu
    const all = []; for (let i = 0; i < 6; i++) { all.push(['x', X0[i]]); all.push(['o', O0[i]]); }
    all.forEach(([k, [x, y]], i) => { const a = ease((t - i * 0.08) / 0.25); if (a > 0) (k === 'x' ? xs : os)(x, y, a); });
    // gợi ý ô thắng nhấp nháy (1,4 → 2,6 s)
    if (t > 1.4 && t < 2.8) {
      const a = 0.25 + 0.25 * Math.sin((t - 1.4) * 9);
      g.fillStyle = `rgba(240,180,0,${a})`; g.fillRect(WIN[0] * cell + 2, WIN[1] * cell + 2, cell - 4, cell - 4);
    }
    // nước thắng rơi xuống + đường 5 quân
    if (t >= 2.8) {
      const k = 1 + 0.6 * (1 - ease((t - 2.8) / 0.3));
      xs(WIN[0], WIN[1], ease((t - 2.8) / 0.15), k);
      const p = ease((t - 3.1) / 0.4);
      if (p > 0) {
        const [a, b] = LINE;
        g.strokeStyle = 'rgba(60,220,120,.9)'; g.lineWidth = cell * 0.16; g.lineCap = 'round';
        g.beginPath(); g.moveTo((a[0] + 0.5) * cell, (a[1] + 0.5) * cell);
        g.lineTo((a[0] + 0.5 + (b[0] - a[0]) * p) * cell, (a[1] + 0.5) * cell); g.stroke();
      }
    }
  }

  // ---------------------------------------------------------------- Cảnh
  const scenes = []; // { el, a, b, anim(el, t, p) }
  const add = (a, b, html, anim) => { const el = h(html); scenes.push({ el, a, b, anim: anim || (() => {}) }); return el; };
  const caption = (k, sub, size = tall ? 6.2 : 5.4) => `<div><div class="cap" style="${fs(size)}">${TX[k]}</div>${sub ? `<div class="sub" style="${fs(size * 0.48)};margin-top:${1.6 * vmin}px">${TX[sub]}</div>` : ''}</div>`;
  const rise = (el, p) => { const c = el.querySelector('.cap'); if (c) c.parentNode.style.transform = `translateY(${(1 - ease(p * 4)) * 4 * vmin}px)`; };

  let canvas;
  const T = tall
    ? { hook: [0, 5], online: [5, 10], bots: [10, 14.5], puz: [14.5, 19], plat: [19, 23], end: [23, 28] }
    : { hook: [0, 5.5], home: [5.5, 11], online: [11, 17], bots: [17, 22], puz: [22, 27], tours: [27, 32], plat: [32, 37], end: [37, 43] };

  if (fmt === 'og') {
    const el = h(`<div style="display:flex;align-items:center;gap:${5 * vmin}px;padding:0 ${7 * vmin}px;width:100%">
      <div style="flex:1"><div style="display:flex;align-items:center;gap:${2.4 * vmin}px;margin-bottom:${4 * vmin}px"><img class="logo" src="../../caro/icon.svg" style="width:${13 * vmin}px;height:${13 * vmin}px"><span class="cap" style="${fs(7)}">Caro x Gomoku</span></div>
      <div class="cap" style="${fs(7.6)}">${TX.og}</div><div class="sub" style="${fs(3.3)};margin-top:${3 * vmin}px">${TX.og_sub}</div></div>
      <div id="ogb"></div></div>`);
    el.style.opacity = 1;
    canvas = boardCanvas(78 * vmin); el.querySelector('#ogb').appendChild(canvas);
    window.renderAt = () => drawBoard(canvas, 5);
    window.DURATION = 0;
    return;
  }

  // Mở đầu: bàn cờ + câu hỏi
  {
    const el = add(T.hook[0], T.hook[1], tall
      ? `<div style="display:flex;flex-direction:column;align-items:center;gap:${5 * vmin}px;text-align:center"><div id="hb"></div>${caption('hook', 'hook_sub', 9)}</div>`
      : `<div style="display:flex;align-items:center;gap:${7 * vmin}px"><div id="hb"></div><div style="max-width:${92 * vmin}px">${caption('hook', 'hook_sub', tall ? 9 : 8)}</div></div>`,
    (el, t) => { drawBoard(canvas, t); const c = el.querySelector('.cap').parentNode; c.style.opacity = ease((t - 0.6) / 0.5); });
    canvas = boardCanvas((tall ? 88 : 70) * vmin);
    el.querySelector('#hb').appendChild(canvas);
  }

  const shotScene = (key, sub, img, opt = {}) => {
    if (!T[key]) return;
    const phone = opt.phone;
    const zoom = opt.zoom ? ` style="transform:scale(${opt.zoom[0]});transform-origin:${opt.zoom[1]}"` : '';
    const media = phone
      ? `<div class="phone" style="width:${(tall ? 62 : 34) * vmin}px"><img src="${img}"></div>`
      : `<div class="frame" style="width:${(tall ? 92 : 118) * vmin}px"><img src="${img}"${zoom}></div>`;
    const second = opt.extra ? `<div class="phone" style="position:absolute;right:${-4 * vmin}px;bottom:${-6 * vmin}px;width:${26 * vmin}px"><img src="${opt.extra}"></div>` : '';
    add(T[key][0], T[key][1], tall
      ? `<div style="display:flex;flex-direction:column;align-items:center;gap:${5 * vmin}px;text-align:center;padding:0 ${5 * vmin}px">${caption(key, sub)}<div style="position:relative">${media}</div></div>`
      : `<div style="display:flex;flex-direction:column;align-items:center;gap:${4 * vmin}px;text-align:center">${caption(key, sub)}<div style="position:relative">${media}${second}</div></div>`,
    (el, t, p) => { rise(el, p); const m = el.querySelector('.frame, .phone'); m.style.transform = `scale(${1.04 - 0.04 * p}) translateY(${(1 - ease(p * 3)) * 3 * vmin}px)`; });
  };
  shotScene('home', 'home_sub', SHOT('home-1600'));
  shotScene('online', 'online_sub', tall ? SHOT('game-390') : SHOT('game-1280'), tall ? { phone: true } : { extra: SHOT('game-390') });

  // 31 máy: các mức hiện lần lượt
  {
    const lv = ['~600', '~900', '~1200', '~1500', '~1800', '~2350'];
    const rows = lv.map((e, i) => `<div class="bot" style="${fs(tall ? 3.6 : 2.9)}"><b>${e}</b><span>${TX.lv[i]}</span></div>`).join('')
      + `<div class="bot" style="${fs(tall ? 3.6 : 2.9)};outline:2px solid var(--gold)"><b>BOAT ~2700</b><span>Rapfi</span></div>`;
    add(T.bots[0], T.bots[1], tall
      ? `<div style="display:flex;flex-direction:column;align-items:center;gap:${5 * vmin}px;text-align:center;padding:0 ${6 * vmin}px">${caption('bots', 'bots_sub')}<div class="bots" style="width:${80 * vmin}px">${rows}</div></div>`
      : `<div style="display:flex;align-items:center;gap:${8 * vmin}px"><div style="max-width:${80 * vmin}px">${caption('bots', 'bots_sub')}</div><div class="bots" style="width:${56 * vmin}px">${rows}</div></div>`,
    (el, t, p) => { rise(el, p); el.querySelectorAll('.bot').forEach((b, i) => { const a = ease((t - 0.3 - i * 0.22) / 0.3); b.style.opacity = a; b.style.transform = `translateX(${(1 - a) * 6 * vmin}px)`; }); });
  }
  shotScene('puz', 'puz_sub', tall ? SHOT('puzzles-390') : SHOT('puzzles-1600'), tall ? { phone: true } : {});
  // Giải đấu: ảnh danh sách giải trên máy chủ thử đang trống (không đẹp để quảng cáo) → dùng các thẻ thể thức
  if (T.tours) add(T.tours[0], T.tours[1], `<div style="text-align:center;padding:0 ${6 * vmin}px">${caption('tours', 'tours_sub')}<div class="chips" style="margin-top:${5 * vmin}px;max-width:${150 * vmin}px">${
    TX.tours_f.map((n) => `<span class="chip" style="${fs(3.2)}">🏆 ${n}</span>`).join('')}</div></div>`,
  (el, t, p) => { rise(el, p); el.querySelectorAll('.chip').forEach((c, i) => { const a = ease((t - 0.4 - i * 0.12) / 0.3); c.style.opacity = a; c.style.transform = `translateY(${(1 - a) * 3 * vmin}px)`; }); });

  // Nền tảng
  add(T.plat[0], T.plat[1], `<div style="text-align:center;padding:0 ${6 * vmin}px">${caption('plat', null, tall ? 7 : 6)}<div class="chips" style="margin-top:${5 * vmin}px">${
    ['Android', 'Windows', 'macOS', 'Linux', 'iPhone / iPad', TX.web].map((n) => `<span class="chip" style="${fs(tall ? 4 : 3.4)}">${n}</span>`).join('')}</div></div>`,
  (el, t, p) => { rise(el, p); el.querySelectorAll('.chip').forEach((c, i) => { const a = ease((t - 0.4 - i * 0.15) / 0.3); c.style.opacity = a; c.style.transform = `scale(${0.8 + 0.2 * a})`; }); });

  // Kết: logo + nút + địa chỉ (giữ đủ lâu để đọc)
  add(T.end[0], T.end[1], `<div style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:${3.4 * vmin}px">
    <img class="logo" src="../../caro/icon.svg"><div class="cap" style="${fs(tall ? 9 : 8)}"><span class="x">Caro</span> x <span class="o">Gomoku</span></div>
    <div class="cta" style="${fs(tall ? 4.6 : 3.8)}">${TX.end}</div><div class="sub" style="${fs(tall ? 3.4 : 2.8)}">${TX.end_sub}</div>
    <div class="cap" style="${fs(tall ? 4.4 : 3.6)};color:var(--gold)">caroxo.duckdns.org</div></div>`,
  (el, t) => { const a = ease(t / 0.6); el.firstElementChild.style.transform = `scale(${0.92 + 0.08 * a})`; });

  const FADE = 0.4;
  window.DURATION = Math.max(...scenes.map((s) => s.b));
  window.renderAt = (t) => {
    for (const s of scenes) {
      const on = t >= s.a - FADE && t <= s.b + FADE;
      if (!on) { s.el.style.opacity = 0; continue; }
      const last = s.b === window.DURATION;
      const inA = s.a === 0 ? 1 : ease((t - s.a + FADE) / (2 * FADE)), outA = last ? 1 : 1 - ease((t - s.b + FADE) / (2 * FADE));
      s.el.style.opacity = Math.max(0, Math.min(inA, outA));
      s.anim(s.el, t - s.a, (t - s.a) / (s.b - s.a));
    }
  };
  window.renderAt(0);
})();
