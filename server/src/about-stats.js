/*
 * POST /api/about/ev – đếm lượt trên trang giới thiệu (caro/about.js gửi bằng sendBeacon, text/plain nên không cần preflight CORS).
 *   Thân: { v: 'a' | 'b' | 'c', e: 'view' | 'try' | 'play' | 'dl' }  (v = biến thể tiêu đề đang thử, e = sự kiện)
 * Chỉ cộng vào bảng gộp theo ngày (store-about.js). Không lưu IP / User-Agent / cookie; IP chỉ dùng trong bộ nhớ để giới hạn
 * 20 lần / phút. Máy quét / bot (theo User-Agent) bị bỏ qua. Xem số: bảng "Nguồn người chơi" của quản trị viên.
 */
'use strict';

const VARIANTS = ['a', 'b', 'c'];
const EVENTS = ['view', 'try', 'play', 'dl'];
const RATE = 20;
const MAX_BODY = 256;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python|node-fetch/i;

/** Thân hợp lệ → { v, e }, không thì null. */
function parse(text) {
  let b;
  try { b = JSON.parse(text); } catch (e) { return null; }
  if (!b || typeof b !== 'object') return null;
  return VARIANTS.includes(b.v) && EVENTS.includes(b.e) ? { v: b.v, e: b.e } : null;
}

function makeAboutStats({ store, now = Date.now } = {}) {
  const hits = new Map(); // ip -> { n, reset } (chỉ trong bộ nhớ)

  /** Xử lý /api/about/ev; trả về true nếu đã trả lời. */
  return function handle(req, res, url, ip) {
    if (url !== '/api/about/ev') return false;
    const send = (status) => {
      res.writeHead(status, { 'cache-control': 'no-store', 'access-control-allow-origin': '*', 'content-length': 0 });
      res.end();
    };
    if (req.method !== 'POST') { send(405); return true; }
    const t = now();
    let h = hits.get(ip);
    if (!h || h.reset < t) { h = { n: 0, reset: t + 60000 }; hits.set(ip, h); }
    if (hits.size > 10000) for (const [k, v] of hits) if (v.reset < t) hits.delete(k);
    if (++h.n > RATE) { req.resume(); send(429); return true; }
    const bot = BOT.test(String(req.headers['user-agent'] || ''));
    let size = 0, done = false;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { done = true; send(413); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (done) return;
      // Callback hẹn sau: guard.js không với tới – tự bắt lỗi (CSDL hỏng không được làm sập tiến trình)
      const ev = parse(Buffer.concat(chunks).toString('utf8'));
      if (!ev) return send(400);
      if (!bot && store) {
        try { store.aboutHit(ev.v, ev.e, t); } catch (e) { console.error('[about] ghi số đếm lỗi:', e.message); }
      }
      send(204);
    });
    req.on('error', () => {});
    return true;
  };
}

module.exports = { makeAboutStats, parse, VARIANTS, EVENTS };
