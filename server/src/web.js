/*
 * Phần HTTP của máy chủ:
 *  - File tĩnh của trò chơi (../caro), kèm header bảo mật.
 *  - /api/replay/<mã>      : ván đã lưu (JSON) – dùng cho link xem lại.
 *  - /api/replay/<mã>.png  : ảnh xem trước bàn cờ (1200×630, giữ trong bộ nhớ 300 ảnh gần nhất; vẽ ảnh mới bị
 *    giới hạn 20 ảnh / phút mỗi IP và 10 ảnh / giây cả máy chủ để không ai làm treo máy chủ bằng cách xin ảnh liên tục).
 *  - /?replay=<mã>, ?room=, ?t=, ?o=, ?club=, ?u= : trang chính kèm thẻ og:* (tiêu đề, mô tả, ảnh) để link chia sẻ hiện
 *    xem trước trong Zalo / Messenger (og-meta.js + hub/og.js). /api/og/card.png: ảnh chung; /api/og/room/<mã>.png: ván đang đấu.
 *  - /api/avatar/<id tài khoản>?v=<phiên bản> : ảnh đại diện (đã kiểm khi tải lên – avatar.js); đúng phiên bản thì
 *    trình duyệt giữ lâu (đường dẫn đổi khi người chơi đổi ảnh).
 *  - /api/stats            : số kỳ thủ đang kết nối và số ván đang đấu (số thật – hub/lobby.js); update.sh --auto
 *    dùng để không khởi động lại máy chủ khi đang có ván.
 *  - API công khai chỉ đọc (như Lichess API): /api/player/<tên đăng nhập>, /api/leaderboard?pool=blitz,
 *    /api/storm/leaderboard?week=2026-W47 (Puzzle Storm tuần – mặc định tuần này)
 *    – cho phép gọi từ trang khác (CORS), giữ kết quả 60 giây, mỗi IP tối đa 60 lần / phút.
 *  - /?bc=<mã giải>, /broadcast.html : trang Tường thuật giải (broadcast-page.js – thẻ og, nhúng iframe được).
 *  - /api/v1/*             : API công khai v1 (JSON, CORS, ETag, OpenAPI ở /api/v1/openapi.json – api-v1-http.js, tài liệu caro/api.html).
 *  - /mcp                  : connector MCP cho Claude (mcp/index.js; tắt bằng CARO_MCP=0).
 *  - /robots.txt, /sitemap.xml + canonical / hreflang / JSON-LD ở trang chính (seo.js).
 *  - Đổi tên miền (MOVED_TO): tên cũ → trang chuyển dữ liệu / 301, /api/migrate (domain-move.js).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { boardPng } = require('./png.js');
const { makeBundle } = require('./web-bundle.js');
const { sendStatic } = require('./static-file.js');
const { Rum } = require('./rum.js');
const { rapfiNetSources } = require('./csp-nets.js');
const Og = require('./og-meta.js'); // thẻ xem trước link chia sẻ (A3)
const { makeApiV1 } = require('./api-v1-http.js'); // API công khai v1 + OpenAPI (C4)
const { makeBroadcastPage } = require('./broadcast-page.js'); // Tường thuật giải đấu (C3)
const { makeDomainMove } = require('./domain-move.js'); // chuyển tên miền không mất dữ liệu
const Seo = require('./seo.js'); // canonical, hreflang, JSON-LD, robots.txt, sitemap.xml
const { makeRelease } = require('./release.js'); // bản cài tải về mới nhất (trang giới thiệu about.html)
const { makeAboutStats } = require('./about-stats.js'); // đếm lượt trang giới thiệu theo biến thể tiêu đề (không IP / cookie)

const STATIC_DIR = path.resolve(__dirname, '..', '..', 'caro');
const PNG_CACHE = 300;
const API_RATE = 60; // lần / phút / IP
const API_CACHE_MS = 60 * 1000;
// Vẽ ảnh mới (chưa có trong bộ nhớ) tốn ~20–30 ms CPU: mỗi IP tối đa 20 ảnh / phút, cả máy chủ tối đa 10 ảnh / giây
const PNG_PER_IP = 20;
const PNG_GLOBAL_PER_S = 10;

// Chính sách bảo mật nội dung: chỉ chạy script của chính trang (và Google khi bật đăng nhập Google).
// 'wasm-unsafe-eval': cho phép biên dịch WebAssembly (Rapfi của BOAT – caro/rapfi/), không mở eval cho JavaScript.
// connect-src thêm đúng thư mục mạng Rapfi (CC0) trên jsDelivr / GitHub raw ở commit đã ghim: mạng ~10 MB tải khi người chơi
// đấu BOAT (caro/rapfi/worker.js) – không mở cả origin (I-11, csp-nets.js).
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval' https://accounts.google.com/gsi/client",
  "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
  "img-src 'self' data: https://*.googleusercontent.com",
  `connect-src 'self' ws: wss: https://accounts.google.com/gsi/ ${rapfiNetSources()}`,
  'frame-src https://accounts.google.com/gsi/',
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');
const SECURITY_HEADERS = {
  'content-security-policy': CSP,
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'cross-origin-opener-policy': 'same-origin-allow-popups', // cần cho cửa sổ đăng nhập Google
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  // Chỉ có hiệu lực khi trang chạy qua HTTPS (sau Caddy / nginx): trình duyệt nhớ 180 ngày, không bị hạ xuống HTTP
  'strict-transport-security': 'max-age=15552000',
};
// Cô lập trang theo Document-Isolation-Policy (Chrome / Edge ≥ 137): có SharedArrayBuffer → BOAT chạy Rapfi đa luồng
// (caro/rapfi/worker.js). Khác COOP / COEP, không ràng buộc cửa sổ bật lên (đăng nhập Google vẫn chạy) hay iframe con;
// tài nguyên khác nguồn tải không kèm cookie (credentialless). Trình duyệt chưa hỗ trợ: bỏ qua, Rapfi chạy 1 luồng.
// RAPFI_THREADS=0: tắt.
if (process.env.RAPFI_THREADS !== '0') SECURITY_HEADERS['document-isolation-policy'] = 'isolate-and-credentialless';

const { ipInCidr, fromProxy, wsOriginAllowed, clientIp } = require('./web-net.js'); // IP thật sau proxy, Origin WebSocket
const { applyHostHeaders, injectDiscord } = require('./host-embed.js'); // Mini App Telegram / VK, Discord Activity: cho nhúng, chỉ lượt đó

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.gz': 'application/gzip',
  '.sh': 'text/plain; charset=utf-8',
  '.patch': 'text/plain; charset=utf-8',
};

const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function json(res, status, obj, extra = {}) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', ...extra });
  res.end(JSON.stringify(obj));
}

/** Địa chỉ gốc của trang (cho đường dẫn tuyệt đối trong thẻ og). */
function origin(req) {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/+$/, '');
  const host = String(req.headers.host || '');
  if (!/^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) return '';
  const proto = process.env.TRUST_PROXY && fromProxy(req.socket.remoteAddress) && req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  return proto + '://' + host;
}

function makeHandler({ store, hub, bundle = process.env.CARO_BUNDLE !== '0', release = makeRelease({ repo: process.env.CARO_RELEASE_REPO }) }) {
  const B = bundle ? makeBundle(STATIC_DIR) : null; // gộp mã trang chính (web-bundle.js)
  const rum = new Rum(); // số đo tốc độ từ máy người chơi (rum.js)
  const aboutStats = makeAboutStats({ store: store || (hub && hub.store) });
  const move = makeDomainMove({ clientIp }); // tên miền cũ → tên mới (domain-move.js)
  const seo = Seo.makeSeo({ hub }); // /robots.txt, /sitemap.xml
  const mcp = process.env.CARO_MCP === '0' ? null : require('./mcp/index.js').makeMcp({ hub, clientIp }); // connector MCP cho Claude (mcp/)
  const pngCache = new Map(); // mã -> ảnh PNG (ván đã lưu không đổi)
  const apiCache = new Map(); // đường dẫn -> { at, body }
  const apiHits = new Map(); // ip -> { n, reset }
  const pngHits = new Map(); // ip -> { n, reset }: số ảnh mới đã vẽ
  const pngGlobal = { n: 0, reset: 0 };

  /** Đếm theo cửa sổ cố định: còn lượt thì trả về 0, hết lượt trả về số giây phải chờ. */
  function hit(map, key, limit, windowMs, now) {
    let h = map.get(key);
    if (!h || h.reset < now) { h = { n: 0, reset: now + windowMs }; map.set(key, h); }
    if (map.size > 10000) for (const [k, v] of map) if (v.reset < now) map.delete(k);
    return ++h.n > limit ? Math.ceil((h.reset - now) / 1000) : 0;
  }
  const apiV1 = makeApiV1({ hub, hit, clientIp, origin }); // /api/v1/* (api-v1-http.js)
  const broadcastPage = makeBroadcastPage({ hub, staticDir: STATIC_DIR, csp: CSP, origin }); // /?bc= · /broadcast.html
  let indexHtml = null; // { mtime, text }
  /** Gửi nội dung có sẵn trong bộ nhớ (bản gộp). */
  function sendText(res, req, body, type, cache) {
    const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
    res.writeHead(200, { 'content-type': type, 'content-length': buf.length, 'cache-control': cache });
    res.end(req.method === 'HEAD' ? undefined : buf);
  }

  const APP_ID = 'io.github.marseraf7.caro';
  /** H-A5 (Android App Links): khai báo app chính thức cho tên miền này. Vân tay SHA-256 của
   *  khoá ký phát hành đặt qua env APP_LINK_SHA256 (nhiều vân tay cách nhau bằng dấu phẩy,
   *  lấy ở Play Console → App signing). Chưa đặt thì mảng rỗng: Android chưa xác minh được
   *  liên kết (app vẫn mở bằng scheme riêng), đặt xong có hiệu lực ngay, không cần sửa code. */
  function serveAssetLinks(res) {
    const prints = String(process.env.APP_LINK_SHA256 || '').split(',').map((s) => s.trim()).filter(Boolean);
    json(res, 200, [{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: APP_ID, sha256_cert_fingerprints: prints } }], { 'cache-control': 'no-cache' });
  }
  /** H-A5 (iOS Universal Links): cần mã nhóm nhà phát triển (Team ID) qua env APPLE_TEAM_ID;
   *  chưa đặt thì trả 404 — không khai bừa một appID không có thật. */
  function serveAasa(res) {
    const team = String(process.env.APPLE_TEAM_ID || '').trim();
    if (!team) { res.writeHead(404); return res.end(); }
    // Chỉ trang chính (link mời / xem lại / giải đấu đều là /?…): /privacy.html vẫn mở bằng trình duyệt
    json(res, 200, { applinks: { apps: [], details: [{ appID: `${team}.${APP_ID}`, paths: ['/', '/index.html'] }] } }, { 'cache-control': 'no-cache' });
  }

  /** RFC 9116 security.txt (I-13, rà soát 20/11/2026): báo lỗ hổng KÍN qua GitHub (Private vulnerability reporting – chủ repo
   *  bật trong Settings → Security), không đăng công khai ở Issues; không lộ email cá nhân.
   *  Expires luôn là một năm tính từ lúc hỏi – nội dung không cũ đi khi repo còn đó. */
  function serveSecurityTxt(req, res) {
    const exp = new Date(Date.now() + 365 * 86400000); exp.setUTCHours(0, 0, 0, 0);
    const body = Buffer.from(['Contact: https://github.com/marseraf7/psychic-doodle/security/advisories/new', `Expires: ${exp.toISOString()}`,
      'Preferred-Languages: vi, en, ru, zh', ''].join('\n'));
    res.writeHead(200, { 'content-type': MIME['.txt'], 'content-length': body.length, 'cache-control': 'public, max-age=86400' });
    res.end(req.method === 'HEAD' ? undefined : body);
  }

  /** Ván đã lưu để xem lại qua đường link chia sẻ (không trả id tài khoản). */
  function serveReplay(share, res) {
    const g = store.gameByShare(share);
    if (!g) return json(res, 404, { error: 'not_found' }, { 'cache-control': 'no-cache' });
    json(res, 200, {
      share: g.share, created: g.created, kind: g.kind, timeLimit: g.time_limit,
      x: g.x_name, o: g.o_name, winner: g.winner, reason: g.reason, moves: g.moves, clock: g.clock || null, opening: g.opening || 'free', rule: g.rule || 'vn',
    }, { 'cache-control': 'no-cache' }); // bản web tĩnh (CARO_SERVER) ở tên miền khác cũng đọc được
  }

  function serveReplayPng(share, req, res) {
    let png = pngCache.get(share);
    if (!png) {
      const g = store.gameByShare(share);
      if (!g) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('not found'); }
      const now = Date.now();
      if (pngGlobal.reset < now) { pngGlobal.n = 0; pngGlobal.reset = now + 1000; }
      const wait = hit(pngHits, clientIp(req), PNG_PER_IP, 60000, now) || (++pngGlobal.n > PNG_GLOBAL_PER_S ? 1 : 0);
      if (wait) { res.writeHead(429, { 'retry-after': String(wait), 'content-type': 'text/plain; charset=utf-8' }); return res.end('too many requests'); }
      // Bản ghi ván hỏng (nước trùng ô / toạ độ vô lý – dữ liệu đời cũ, sửa tay): trả 404, không để lỗi làm sập tiến trình
      try { png = boardPng(g.moves, g.rule); } catch (e) { console.error('[web] ảnh ván hỏng', share, e.message); res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('not found'); }
      pngCache.set(share, png);
      if (pngCache.size > PNG_CACHE) pngCache.delete(pngCache.keys().next().value);
    } else { pngCache.delete(share); pngCache.set(share, png); } // dùng gần đây: đưa về cuối
    res.writeHead(200, { 'content-type': 'image/png', 'content-length': png.length, 'cache-control': 'public, max-age=86400',
      'access-control-allow-origin': '*' });
    res.end(req.method === 'HEAD' ? undefined : png);
  }

  function serveAvatar(uid, query, req, res) {
    const img = hub.avatarOf(uid);
    if (!img) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-cache' }); return res.end('not found'); }
    const v = store.users.get(uid).avatar.v;
    res.writeHead(200, {
      'content-type': img.type, 'content-length': img.buf.length, 'access-control-allow-origin': '*',
      // Ảnh không chạy được gì, nhưng vẫn cấm mọi thứ nếu ai đó mở thẳng đường dẫn
      'content-security-policy': "default-src 'none'; sandbox",
      'cache-control': query.get('v') === String(v) ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(req.method === 'HEAD' ? undefined : img.buf);
  }

  /** Ảnh trong mô tả giải / đính kèm trận (hub/tour-img.js): mã ảnh không đổi nên giữ lâu trong bộ nhớ đệm. */
  function serveTourImg(id, req, res) {
    const img = hub.tourImgOf(id);
    if (!img) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-cache' }); return res.end('not found'); }
    res.writeHead(200, {
      'content-type': img.type, 'content-length': img.buf.length, 'access-control-allow-origin': '*',
      'content-security-policy': "default-src 'none'; sandbox", 'cache-control': 'public, max-age=31536000, immutable',
    });
    res.end(req.method === 'HEAD' ? undefined : img.buf);
  }

  /**
   * Trang chính; mở bằng link chia sẻ (?replay= ?room= ?t= ?o= ?club= ?u=) thì thêm thẻ og (og-meta.js, dữ liệu hub/og.js)
   * để Zalo / Messenger / Facebook hiện tiêu đề, mô tả, ảnh ngay khi dán link.
   */
  function serveIndex(req, res, query) {
    const file = path.join(STATIC_DIR, 'index.html');
    fs.stat(file, (err, st) => { try {
      if (err) { res.writeHead(404); return res.end(); }
      if (!indexHtml || indexHtml.mtime !== st.mtimeMs) {
        try { indexHtml = { mtime: st.mtimeMs, text: fs.readFileSync(file, 'utf8') }; } catch (e) { res.writeHead(503); return res.end(); } // đang cập nhật code (L-S4)
      }
      const b = B && !(query && query.get('bundle') === '0') && B.current(); // ?bundle=0: trang gốc từng file (cả khi có link chia sẻ)
      let html = b ? b.html : indexHtml.text;
      let og = null;
      try { og = query && typeof hub.ogInfo === 'function' ? hub.ogInfo(query) : null; } catch (e) { og = null; } // dữ liệu lạ: trang thường
      if (og) html = Og.inject(html, { ...og, lang: Og.pickLang(query, req.headers['accept-language']), base: origin(req) });
      html = Seo.inject(html, { query, og }); // canonical về tên miền chính, hreflang, og / JSON-LD trang chủ (seo.js)
      html = injectDiscord(html, query); // mở làm Discord Activity: thẻ meta client id (host-embed.js)
      const body = Buffer.from(html);
      // Chưa đặt PUBLIC_URL thì đường dẫn ảnh lấy theo tên miền trình duyệt gửi lên: không cho bộ nhớ đệm dùng chung (CDN) giữ lại
      res.writeHead(200, { 'content-type': MIME['.html'], 'content-length': body.length,
        'cache-control': !og || process.env.PUBLIC_URL ? 'no-cache' : 'private, no-store', vary: og ? 'host, accept-language' : 'host' });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch (e) { // callback hẹn sau: guardHttp không với tới
      console.error('[web] trang chính lỗi', e); if (!res.headersSent) { res.writeHead(500); res.end(); } else res.destroy();
    } });
  }

  /** Ảnh xem trước chung (link giải, CLB, hồ sơ, lời mời phòng): bàn cờ trang trí, vẽ một lần. */
  let cardPng = null;
  const CARD_MOVES = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [-1, 1], [3, 3], [2, 1], [4, 4]]; // X thắng đường chéo
  function serveCardPng(req, res) {
    if (!cardPng) cardPng = boardPng(CARD_MOVES, 'vn');
    res.writeHead(200, { 'content-type': 'image/png', 'content-length': cardPng.length, 'cache-control': 'public, max-age=86400', 'access-control-allow-origin': '*' });
    res.end(req.method === 'HEAD' ? undefined : cardPng);
  }
  /** Ảnh ván đang đấu (link ?room= của phòng xem được): thế cờ lúc hỏi – không lưu, cùng giới hạn vẽ như ảnh ván đã lưu. */
  function serveRoomPng(code, req, res) {
    const r = typeof hub.ogRoomMoves === 'function' ? hub.ogRoomMoves(code) : null;
    if (!r) return serveCardPng(req, res);
    const now = Date.now();
    if (pngGlobal.reset < now) { pngGlobal.n = 0; pngGlobal.reset = now + 1000; }
    const wait = hit(pngHits, clientIp(req), PNG_PER_IP, 60000, now) || (++pngGlobal.n > PNG_GLOBAL_PER_S ? 1 : 0);
    if (wait) { res.writeHead(429, { 'retry-after': String(wait), 'content-type': 'text/plain; charset=utf-8' }); return res.end('too many requests'); }
    let png;
    try { png = boardPng(r.moves, r.rule); } catch (e) { return serveCardPng(req, res); }
    res.writeHead(200, { 'content-type': 'image/png', 'content-length': png.length, 'cache-control': 'public, max-age=30', 'access-control-allow-origin': '*' });
    res.end(req.method === 'HEAD' ? undefined : png);
  }

  const tourCache = new Map(); // trang giải công khai (JSON) đã dựng gần đây
  const TOUR_CACHE_MS = 10 * 1000;

  /** API công khai: giới hạn theo IP, giữ kết quả 60 giây. */
  function serveApi(url, query, req, res) {
    const now = Date.now();
    const wait = hit(apiHits, clientIp(req), API_RATE, 60000, now);
    if (wait) return json(res, 429, { error: 'too_many_requests' }, { 'retry-after': String(wait) });
    const key = url + '?' + (query.get('pool') || query.get('week') || '');
    const c = apiCache.get(key);
    if (c && now - c.at < API_CACHE_MS) return json(res, c.status, c.body, { 'cache-control': 'public, max-age=60' });
    let status = 200, body;
    if (url === '/api/leaderboard') body = hub.publicLeaderboard(query.get('pool'));
    else if (url === '/api/storm/leaderboard') body = hub.publicStormBoard(query.get('week')); // Puzzle Storm tuần (hub/progress.js)
    else {
      body = hub.publicPlayer(url.slice('/api/player/'.length));
      if (!body) { status = 404; body = { error: 'not_found' }; }
    }
    apiCache.set(key, { at: now, status, body });
    if (apiCache.size > 2000) apiCache.delete(apiCache.keys().next().value);
    json(res, status, body, { 'cache-control': 'public, max-age=60' });
  }

  let schemaCache = null;
  /** Lược đồ + ví dụ (mẫu giải nổi tiếng) – dựng một lần. */
  function otourSchema() {
    if (!schemaCache) {
      const IO = require('../../caro/otour-spec-io.js'), TP = require('../../caro/otour-templates.js'), { SPORTS } = require('../../caro/otour-sports.js');
      schemaCache = { ...IO.SCHEMA, examples: TP.TEMPLATES.map((x) => ({ id: x.id, teams: x.n, spec: TP.specOf(x, SPORTS) })) };
    }
    return schemaCache;
  }

  return function handle(req, res) {
    let u, url;
    try { u = new URL(req.url, 'http://x'); url = decodeURIComponent(u.pathname); } catch (e) { res.writeHead(400); return res.end(); }
    // H-1 (rà soát bảo mật 20/11): byte null / ký tự điều khiển sau giải mã ('%00'…) làm fs.stat ném lỗi đồng bộ → sập
    // cả tiến trình. Không đường hợp lệ nào chứa chúng: từ chối trước khi chạm tới fs
    if (/[\x00-\x1f\x7f]/.test(url)) { res.writeHead(400); return res.end(); }
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);
    if (move(req, res, url, u)) return;
    applyHostHeaders(res, url, u.searchParams, CSP); // trang chính mở làm Mini App Telegram / VK / Discord Activity (host-embed.js)
    if (apiV1(req, res, url, u.searchParams)) return;
    if (req.method === 'OPTIONS' && url.startsWith('/api/')) {
      res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET', 'access-control-max-age': '86400' });
      return res.end();
    }
    if (mcp && url === '/mcp') return mcp(req, res);
    if (rum.handle(req, res, url, clientIp(req))) return;
    if (aboutStats(req, res, url, clientIp(req))) return;
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    if (url === '/healthz') { res.writeHead(200); return res.end('ok'); }
    if (url === '/.well-known/assetlinks.json') return serveAssetLinks(res);
    if (url === '/.well-known/apple-app-site-association') return serveAasa(res);
    if (url === '/.well-known/security.txt') return serveSecurityTxt(req, res);
    if (seo(req, res, url)) return;
    if (url.startsWith('/api/replay/')) {
      const share = url.slice(12);
      return share.endsWith('.png') ? serveReplayPng(share.slice(0, -4), req, res) : serveReplay(share, res);
    }
    if (/^\/api\/avatar\/[0-9a-f]{16}$/.test(url)) return serveAvatar(url.slice(12), u.searchParams, req, res);
    if (/^\/api\/timg\/[0-9a-f]{16}$/.test(url)) return serveTourImg(url.slice(10), req, res);
    if (url === '/api/stats') {
      const wait = hit(apiHits, clientIp(req), API_RATE, 60000, Date.now());
      if (wait) return json(res, 429, { error: 'too_many_requests' }, { 'retry-after': String(wait) });
      const c = hub.counts();
      return json(res, 200, { players: c.players, games: c.games, reconnect: hub.reconnectHist, heals: hub.heals }, { 'cache-control': 'no-cache' }); // reconnect: phân bố thời gian rớt mạng giữa ván (hub/lobby.js noteReconnect); heals: người gác dựng lại hẹn giờ ván (hub/liveness.js)
    }
    if (url === '/api/release') {
      const wait = hit(apiHits, clientIp(req), API_RATE, 60000, Date.now());
      if (wait) return json(res, 429, { error: 'too_many_requests' }, { 'retry-after': String(wait) });
      return release.get().then((d) => json(res, 200, d, { 'cache-control': 'public, max-age=300' }));
    }
    if (url === '/api/leaderboard' || url === '/api/storm/leaderboard' || /^\/api\/player\/[a-z0-9_.]{3,20}$/i.test(url)) return serveApi(url, u.searchParams, req, res);
    // Lược đồ JSON cấu hình giải đấu Offline (chatbot AI / công cụ ngoài – caro/otour-spec-io.js) + các mẫu giải làm ví dụ
    if (url === '/api/otour/schema.json') return json(res, 200, otourSchema(), { 'cache-control': 'public, max-age=3600', 'access-control-allow-origin': '*' });
    // Trang giải công khai dạng JSON (nhúng / website ngoài): giới hạn theo IP, giữ 10 giây
    // Giải đấu Offline: /api/otour/<mã | link riêng>.json (cùng bộ nhớ 10 giây, khoá "o:")
    const ot = /^\/api\/otour\/([a-z0-9][a-z0-9_-]{0,39})\.json$/i.exec(url);
    if (/^\/api\/tour\/[0-9a-f]{6,20}\.json$/.test(url) || ot) {
      const now = Date.now();
      const id = ot ? 'o:' + ot[1].toLowerCase() : url.slice(10, -5);
      // Bản đã dựng còn mới: trả luôn, không tính lượt (cả lớp học chung một IP cùng mở trang nhúng vẫn xem được)
      const c = tourCache.get(id);
      if (c && now - c.at < TOUR_CACHE_MS) return json(res, c.status, c.body, { 'cache-control': 'public, max-age=10' });
      const wait = hit(apiHits, clientIp(req), API_RATE, 60000, now);
      if (wait) return json(res, 429, { error: 'too_many_requests' }, { 'retry-after': String(wait) });
      const body = ot ? hub.publicOTour(ot[1].toLowerCase()) : hub.publicTour(id);
      const entry = { at: now, status: body ? 200 : 404, body: body || { error: 'not_found' } };
      tourCache.set(id, entry);
      if (tourCache.size > 500) tourCache.delete(tourCache.keys().next().value);
      return json(res, entry.status, entry.body, { 'cache-control': 'public, max-age=10' });
    }
    if (url === '/api/og/card.png') return serveCardPng(req, res);
    if (/^\/api\/og\/room\/\d{6}\.png$/.test(url)) return serveRoomPng(url.slice(13, 19), req, res);
    if (url.startsWith('/api/')) return json(res, 404, { error: 'not_found' });
    if (((url === '/' || url === '/index.html') && u.searchParams.get('bc')) || url === '/broadcast.html') return broadcastPage(req, res, u.searchParams);
    // Trang chính (link chia sẻ ?replay= ?room= ?t= ?o= ?club= ?u= ?cls= có thẻ og riêng – hub/og.js) luôn kèm thẻ SEO; ?bundle=0: index gốc từng file để so tốc độ
    // (docs/do-toc-do-tai-laplace-19-11-2026.md)
    if (url === '/' || url === '/index.html') return serveIndex(req, res, u.searchParams);
    if (B && url === '/sw.js' && B.current()) return sendText(res, req, B.current().sw, MIME['.js'], 'no-cache');
    if (B && url.startsWith('/b/')) {
      const f = B.file(url.slice(1));
      if (f) return sendText(res, req, f, MIME['.js'], 'public, max-age=31536000, immutable'); // tên có mã băm nội dung
    }
    if (url.endsWith('/')) url += 'index.html';
    // Trang nhúng giải (iframe trên website khác): cho phép nhúng – mọi trang khác vẫn chặn (frame-ancestors 'none')
    if (url === '/embed.html') {
      res.setHeader('content-security-policy', CSP.replace("frame-ancestors 'none'", 'frame-ancestors *'));
      res.removeHeader('x-frame-options');
    }
    const file = path.resolve(STATIC_DIR, '.' + url);
    if (!file.startsWith(STATIC_DIR + path.sep) || url.includes('/tests/')) { res.writeHead(404); return res.end(); }
    const notFound = () => { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); res.end('Không tìm thấy'); };
    try { // lớp thứ hai cho H-1: đường lạ nào khác cũng chỉ ra 404, không bao giờ giết tiến trình
      fs.stat(file, (err, st) => {
        if (err || !st.isFile()) return notFound();
        try { sendStatic(req, res, file, st, MIME[path.extname(file)] || 'application/octet-stream'); } // ETag + 304 (static-file.js)
        catch (e) { console.error('[web] file tĩnh lỗi', e.code || e.name); if (!res.headersSent) notFound(); else res.destroy(); }
      });
    } catch (e) { notFound(); }
  };
}

module.exports = { makeHandler, clientIp, fromProxy, wsOriginAllowed, ipInCidr, CSP, SECURITY_HEADERS };
