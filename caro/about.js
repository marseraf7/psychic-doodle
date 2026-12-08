/*
 * Trang giới thiệu (about.html): chọn ngôn ngữ, đổi chữ, số người online thật (/api/stats), bản cài mới nhất (/api/release),
 * nút tải nổi bật theo máy đang dùng, video giới thiệu, bàn cờ chơi thử (about-board.js).
 * Chữ tiếng Việt nằm sẵn trong HTML (máy tìm kiếm đọc được, không chạy JS vẫn đủ); ngôn ngữ khác ở about-i18n-a.js / -b.js.
 * Ngôn ngữ ẩn (status 'hidden' trong langs.js) chưa có bản dịch trang này → tiếng Anh.
 * Thử tiêu đề: 3 biến thể h1 (a = 'h1', b = 'h1_b', c = 'h1_c'), mỗi máy bốc ngẫu nhiên một lần và nhớ (localStorage chỉ giữ
 * một chữ cái, không gửi đi kèm mã nào); ?h=a|b|c để xem thử. Đếm lượt: xem trang / đi thử một nước / bấm Chơi / bấm tải →
 * POST /api/about/ev (server/src/about-stats.js: chỉ cộng số theo ngày × biến thể, không IP / cookie). Bật "Do Not Track"
 * hoặc Global Privacy Control thì không gửi gì.
 */
(function () {
  'use strict';
  const LG = window.CaroLangs;
  const PACKS = window.CaroAboutI18n || {};
  const $ = (s) => document.querySelector(s);
  const VI = {};
  document.querySelectorAll('[data-k]').forEach((el) => { VI[el.dataset.k] = el.textContent.trim(); });
  document.querySelectorAll('[data-k-content]').forEach((el) => { VI[el.dataset.kContent] = el.getAttribute('content'); });
  document.querySelectorAll('[data-k-aria]').forEach((el) => { VI[el.dataset.kAria] = el.getAttribute('aria-label'); });
  Object.assign(VI, PACKS.vi || {}); // chuỗi chỉ dùng trong JS (trạng thái bàn cờ, số liệu…)
  const LANGS = (LG ? LG.SHOWN : ['vi', 'en']).filter((l) => l === 'vi' || PACKS[l]);

  function pickLang() {
    const ok = (l) => (l && LANGS.includes(l) ? l : null);
    let q = null, saved = null;
    try { q = new URLSearchParams(location.search).get('lang'); } catch (e) { /* URL lạ */ }
    try { saved = localStorage.getItem('caro.lang'); } catch (e) { /* chế độ riêng tư */ }
    const fromNav = (navigator.languages || [navigator.language]).map((t) => (LG ? LG.fromTag(t) : null)).find(ok);
    return ok(q) || ok(saved) || fromNav || 'en';
  }
  let lang = pickLang();

  // ---- Biến thể tiêu đề đang thử (A/B/C)
  const HV = ['a', 'b', 'c'];
  const hv = (() => {
    let q = null, v = null;
    try { q = new URLSearchParams(location.search).get('h'); } catch (e) { /* URL lạ */ }
    if (HV.includes(q)) return q;
    try { v = localStorage.getItem('caro.about.h'); } catch (e) { /* chế độ riêng tư */ }
    if (!HV.includes(v)) {
      v = HV[Math.floor(Math.random() * HV.length)];
      try { localStorage.setItem('caro.about.h', v); } catch (e) { /* không nhớ được: lần sau bốc lại */ }
    }
    return v;
  })();
  const h1 = $('h1[data-k]');
  if (h1 && hv !== 'a') h1.dataset.k = 'h1_' + hv;
  const noTrack = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  const sent = new Set();
  function ev(e) {
    if (noTrack || sent.has(e)) return;
    sent.add(e);
    const body = JSON.stringify({ v: hv, e });
    const url = (window.CARO_SERVER || '') + '/api/about/ev';
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(url, body)) return; // chuỗi → text/plain: không cần preflight
      fetch(url, { method: 'POST', body, keepalive: true }).catch(() => {});
    } catch (e2) { /* không gửi được thì thôi */ }
  }
  ev('view');
  // Bấm Chơi (mọi link vào game) / bấm tải bản cài: đếm một lần mỗi lượt mở trang
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a');
    if (!a) return;
    if (a.dataset.asset) ev('dl');
    else if (a.getAttribute('href') === './') ev('play');
  });
  const T = (k, vars) => {
    const s = (lang !== 'vi' && PACKS[lang] && PACKS[lang][k]) || (lang !== 'vi' && PACKS.en && PACKS.en[k]) || VI[k] || k;
    return vars ? s.replace(/\{(\w+)\}/g, (m, v) => (v in vars ? vars[v] : m)) : s;
  };
  const num = (n) => { try { return new Intl.NumberFormat(LG && LG.BY[lang] ? LG.BY[lang].intl : lang).format(n); } catch (e) { return String(n); } };

  function apply() {
    const b = LG && LG.BY[lang];
    document.documentElement.lang = b ? b.html : lang;
    document.documentElement.dir = LG ? LG.dirOf(lang) : 'ltr';
    document.querySelectorAll('[data-k]').forEach((el) => {
      if (el.tagName === 'TITLE') document.title = T(el.dataset.k); else el.textContent = T(el.dataset.k);
    });
    document.querySelectorAll('[data-k-content]').forEach((el) => el.setAttribute('content', T(el.dataset.kContent)));
    document.querySelectorAll('[data-k-aria]').forEach((el) => el.setAttribute('aria-label', T(el.dataset.kAria)));
    renderLive(); renderRelease(); renderVideo();
    if (board) board.relabel();
  }

  // ---- Ô chọn ngôn ngữ (lưu chung khoá caro.lang với game: vào game vẫn đúng ngôn ngữ)
  const sel = $('#lang');
  for (const l of LANGS) {
    const o = document.createElement('option');
    o.value = l; o.textContent = LG && LG.BY[l] ? LG.BY[l].name : l;
    sel.appendChild(o);
  }
  sel.value = lang;
  sel.addEventListener('change', () => {
    lang = sel.value;
    try { localStorage.setItem('caro.lang', lang); } catch (e) { /* bỏ qua */ }
    try { const u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u); } catch (e) { /* bỏ qua */ }
    apply();
  });

  // ---- Số người online thật (không có máy chủ – vd. bản GitHub Pages – thì ẩn, không hiện số giả)
  let stats = null;
  function renderLive() {
    const el = $('#live');
    if (!stats || !(stats.players > 0)) { el.hidden = true; return; }
    el.textContent = T('live', { p: num(stats.players), g: num(stats.games || 0) });
    el.hidden = false;
  }
  fetch((window.CARO_SERVER || '') + '/api/stats', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((d) => { stats = d; renderLive(); }).catch(() => {});

  // ---- Bản cài: /api/release (máy chủ hỏi GitHub, giữ 10 phút). Chưa có bản nào → ẩn nút tải, báo "đang chuẩn bị".
  const REPO_DL = 'https://github.com/marseraf7/psychic-doodle/releases/latest/download/';
  let rel; // undefined = đang hỏi / không hỏi được, null = chưa có bản nào
  function renderRelease() {
    const byName = new Map((rel && rel.assets ? rel.assets : []).map((a) => [a.name, a]));
    const none = rel === null || (rel && !rel.tag);
    $('#dl-soon').hidden = !none;
    document.querySelectorAll('[data-asset]').forEach((a) => {
      const f = byName.get(a.dataset.asset);
      // Không hỏi được máy chủ (trang tĩnh): vẫn đưa link "bản mới nhất" của GitHub
      const href = f ? f.url : rel === undefined ? REPO_DL + a.dataset.asset : null;
      a.hidden = !href;
      if (href) { a.href = href; a.setAttribute('download', ''); }
      a.title = f && f.size ? T('dl_size', { n: num(Math.round(f.size / 1e5) / 10) }) : '';
    });
    const v = $('#dl-ver');
    if (rel && rel.tag) {
      let d = '';
      try { d = rel.published ? new Intl.DateTimeFormat(LG && LG.BY[lang] ? LG.BY[lang].intl : lang, { dateStyle: 'medium' }).format(new Date(rel.published)) : ''; } catch (e) { /* ngày lạ */ }
      v.textContent = T('dl_ver', { v: rel.tag, d });
      v.hidden = false;
      if (rel.page) $('#dl-all').href = rel.page;
    } else v.hidden = true;
  }
  fetch((window.CARO_SERVER || '') + '/api/release').then((r) => (r.ok ? r.json() : undefined)).then((d) => { rel = d && d.tag ? d : d ? null : undefined; renderRelease(); }).catch(() => {});

  // ---- Làm nổi nút cho máy đang dùng (chỉ gợi ý; mọi nút vẫn hiện)
  const ua = navigator.userAgent || '';
  const mine = /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
    : /Windows/i.test(ua) ? 'windows' : /Macintosh|Mac OS X/i.test(ua) ? 'macos' : /Linux|X11|CrOS/i.test(ua) ? 'linux' : '';
  const card = mine && document.querySelector(`.dl-card[data-os="${mine}"]`);
  if (card) { card.classList.add('mine'); card.parentNode.prepend(card); }

  // ---- Video giới thiệu: promo/trailer-<vi|en>.mp4 (tools/promo/). Không có file thì ẩn cả khối.
  const vids = {};
  function renderVideo() {
    const k = lang === 'vi' ? 'vi' : 'en';
    const go = (ok) => {
      $('#video').hidden = !ok;
      if (!ok) return;
      const v = $('#trailer');
      if (v.dataset.src === k) return;
      v.dataset.src = k;
      v.poster = `promo/poster-${k}.jpg`;
      v.src = `promo/trailer-${k}.mp4`;
    };
    if (k in vids) return go(vids[k]);
    fetch(`promo/trailer-${k}.mp4`, { method: 'HEAD' }).then((r) => { vids[k] = r.ok; go(r.ok); }).catch(() => { vids[k] = false; go(false); });
  }

  // ---- Bàn cờ chơi thử
  let board = null;
  let status = 'try_you';
  if (window.CaroMini) {
    board = window.CaroMini.mount($('#mini'), { t: (k) => T(k), onStatus: (k) => { status = k; $('#try-status').textContent = T(k); if (k === 'try_bot') ev('try'); } });
    board.relabel = () => { $('#try-status').textContent = T(status); };
    $('#try-new').addEventListener('click', () => board.reset());
  }

  apply();
})();
