/*
 * Gửi một file tĩnh của caro/ (web.js gọi sau khi đã kiểm đường dẫn và fs.stat) – có ETag + Last-Modified để trình duyệt hỏi
 * lại rẻ: file không đổi thì trả 304 (không thân), không phải tải lại cả file mỗi lần mở trang.
 * Trước đây (rà soát 20/11/2026): ~12 file CSS và các file lẻ ở ?bundle=0 trả "no-cache" mà không có ETag / Last-Modified
 * → ngoài Service Worker, mỗi lần mở trang tải lại đủ byte. Vẫn "no-cache" (luôn hỏi lại máy chủ) để bản mới tới ngay.
 * ETag yếu theo kích thước + thời điểm sửa (giống express/serve-static) – không phải đọc file để băm.
 * Range (một khoảng byte, RFC 9110 §14): Safari / iOS chỉ phát <video> khi máy chủ trả 206 cho yêu cầu Range (video trang
 * giới thiệu caro/promo/*.mp4). Nhiều khoảng hoặc khoảng sai cú pháp → bỏ qua, gửi cả file (200); khoảng ngoài file → 416.
 *   sendStatic(req, res, file, st, type)
 */
'use strict';
const fs = require('fs');

/** ETag yếu của file từ fs.Stats. */
const etagOf = (st) => `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;

/** Yêu cầu có điều kiện còn khớp (file chưa đổi)? If-None-Match ưu tiên hơn If-Modified-Since (RFC 9110 §13.2.2). */
function fresh(req, etag, mtimeMs) {
  const inm = req.headers['if-none-match'];
  if (inm) {
    if (inm.trim() === '*') return true;
    // so sánh yếu: bỏ tiền tố W/
    const bare = (t) => t.trim().replace(/^W\//, '');
    return inm.split(',').some((t) => bare(t) === bare(etag));
  }
  const ims = Date.parse(req.headers['if-modified-since'] || '');
  // Last-Modified chỉ chính xác tới giây
  return !Number.isNaN(ims) && Math.floor(mtimeMs / 1000) * 1000 <= ims;
}

function sendStatic(req, res, file, st, type) {
  const etag = etagOf(st);
  const head = { etag, 'last-modified': new Date(st.mtimeMs).toUTCString(), 'cache-control': 'no-cache' };
  if ((req.method === 'GET' || req.method === 'HEAD') && fresh(req, etag, st.mtimeMs)) {
    res.writeHead(304, head);
    return res.end();
  }
  head['accept-ranges'] = 'bytes';
  const r = req.method === 'GET' ? parseRange(req.headers.range, st.size) : null;
  if (r === false) {
    res.writeHead(416, { ...head, 'content-range': `bytes */${st.size}` });
    return res.end();
  }
  if (r) res.writeHead(206, { 'content-type': type, 'content-length': r[1] - r[0] + 1, 'content-range': `bytes ${r[0]}-${r[1]}/${st.size}`, ...head });
  else res.writeHead(200, { 'content-type': type, 'content-length': st.size, ...head });
  if (req.method === 'HEAD') return res.end();
  // File bị thay / xoá giữa chừng (update.sh đang cập nhật code): đóng kết nối, không để lỗi luồng làm sập tiến trình (L-S4)
  fs.createReadStream(file, r ? { start: r[0], end: r[1] } : undefined).on('error', () => res.destroy()).pipe(res);
}

/** "bytes=a-b" | "bytes=a-" | "bytes=-n" → [đầu, cuối] (gồm cả cuối); null = không có / không dùng được (gửi cả file); false = ngoài file. */
function parseRange(h, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(h || '').trim());
  if (!m || (m[1] === '' && m[2] === '')) return null;
  if (!size) return false; // file rỗng: không có byte nào để lấy
  let a, b;
  if (m[1] === '') { const n = Number(m[2]); if (!n) return false; a = Math.max(0, size - n); b = size - 1; } else {
    a = Number(m[1]); if (a >= size) return false;
    b = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
    if (b < a) return null;
  }
  return [a, b];
}

module.exports = { sendStatic, etagOf, fresh, parseRange };
