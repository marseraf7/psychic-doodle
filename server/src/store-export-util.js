/*
 * Hàm nhỏ dùng chung cho các phần "Xuất dữ liệu cá nhân" (store-export*.js). Không đụng CSDL.
 */
'use strict';

/** Thời điểm (ms) → chuỗi ISO 8601; không hợp lệ → null. */
const iso = (ms) => (Number.isFinite(ms) && ms > 0 ? new Date(ms).toISOString() : null);

/** node:sqlite trả về đối tượng không có prototype: sao ra đối tượng thường. */
const plain = (r) => (r ? { ...r } : null);

/** Đọc JSON, hỏng thì trả fallback (dòng hỏng không làm hỏng cả bản xuất). */
const parse = (s, fallback = null) => { try { return JSON.parse(s); } catch (e) { return fallback; } };

/** Ảnh nhị phân → { contentType, dataUrl } (data URL base64). */
const imageOf = (type, buf) => ({ contentType: type, bytes: buf.length, dataUrl: `data:${type};base64,${Buffer.from(buf).toString('base64')}` });

/** Danh sách đối tượng có trường `at` (ms) → `at` dạng ISO. */
const isoAt = (list) => (Array.isArray(list) ? list.map((x) => ({ ...x, at: iso(x.at) })) : []);

/** Thống kê sâu theo loại điểm (perf.js): mọi trường `at` (ms) → ISO; tên đối thủ giữ nguyên (không có id). */
function perfIso(perf) {
  const out = {};
  for (const [pool, p] of Object.entries(perf || {})) {
    out[pool] = { ...p, hi: p.hi ? { ...p.hi, at: iso(p.hi.at) } : null, lo: p.lo ? { ...p.lo, at: iso(p.lo.at) } : null, best: isoAt(p.best), worst: isoAt(p.worst) };
  }
  return out;
}

const UID_RE = /^[0-9a-f]{16}$/;

/**
 * Đi qua một cấu trúc JSON (giải offline do người xuất tạo…) và thay mọi id của TÀI KHOẢN KHÁC (chuỗi, cả khoá đối tượng) bằng
 * "[user: tên hiển thị]" – bản xuất không được chứa id người khác. Id của chính người xuất giữ nguyên.
 */
function scrubIds(value, ownId, users) {
  const fix = (s) => {
    if (typeof s === 'string' && s !== ownId && UID_RE.test(s) && users.has(s)) return `[user: ${users.get(s).name}]`;
    return s;
  };
  const walk = (v) => {
    if (typeof v === 'string') return fix(v);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') {
      const o = {};
      for (const [k, x] of Object.entries(v)) o[fix(k)] = walk(x);
      return o;
    }
    return v;
  };
  return walk(value);
}

module.exports = { iso, plain, parse, imageOf, scrubIds, isoAt, perfIso };
