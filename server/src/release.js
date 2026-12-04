/*
 * Bản cài tải về (trang giới thiệu caro/about.html): danh sách file phát hành tên cố định + /api/release.
 * - ASSETS: tên file cố định trên GitHub Release (do .github/scripts/release-files.js đổi tên lúc phát hành, workflow release.yml).
 *   Link tải luôn là https://github.com/<repo>/releases/latest/download/<tên> – không phải sửa trang mỗi lần phát hành.
 * - makeRelease(): hỏi GitHub bản mới nhất (tag, ngày, dung lượng từng file), giữ 10 phút; lỗi / chưa có bản nào → { tag: null }
 *   để trang ẩn nút tải thay vì dẫn tới link 404. Không gửi gì về người dùng lên GitHub (máy chủ tự hỏi, không chuyển tiếp IP).
 */
'use strict';

const REPO = 'marseraf7/psychic-doodle';

/**
 * os: nhóm nút trên trang; pick / match: cách release-files.js chọn file nguồn trong artifact đã giải nén
 * (upload-artifact bỏ phần đường dẫn chung: caro-android/apk/debug/app-debug.apk, caro-desktop-<triple>/nsis/x.exe).
 * Android: APK đã ký (app-release.apk, khi có Secrets CARO_KEYSTORE_*) được ưu tiên; không có thì APK debug.
 */
const ASSETS = [
  { name: 'Caro-Android.apk', os: 'android', pick: ['caro-android/apk/release/app-release.apk', 'caro-android/apk/debug/app-debug.apk'], required: true },
  { name: 'Caro-Windows-x64-setup.exe', os: 'windows', match: /^caro-desktop-x86_64-pc-windows-msvc\/nsis\/.+\.exe$/, required: true },
  { name: 'Caro-Windows-x64.msi', os: 'windows', match: /^caro-desktop-x86_64-pc-windows-msvc\/msi\/.+\.msi$/ },
  { name: 'Caro-macOS-arm64.dmg', os: 'macos', match: /^caro-desktop-aarch64-apple-darwin\/dmg\/.+\.dmg$/, required: true },
  { name: 'Caro-Linux-x86_64.AppImage', os: 'linux', match: /^caro-desktop-x86_64-unknown-linux-gnu\/appimage\/.+\.AppImage$/, required: true },
  { name: 'Caro-Linux-amd64.deb', os: 'linux', match: /^caro-desktop-x86_64-unknown-linux-gnu\/deb\/.+\.deb$/ },
  { name: 'Caro-Linux-x86_64.rpm', os: 'linux', match: /^caro-desktop-x86_64-unknown-linux-gnu\/rpm\/.+\.rpm$/ },
];
const NAMES = new Set(ASSETS.map((a) => a.name));

/** Rút gọn câu trả lời của GitHub (releases/latest) về đúng các file trong ASSETS. */
function summarize(rel, repo = REPO) {
  if (!rel || typeof rel.tag_name !== 'string' || rel.draft || rel.prerelease) return { tag: null };
  const assets = (Array.isArray(rel.assets) ? rel.assets : [])
    .filter((a) => a && NAMES.has(a.name))
    .map((a) => ({ name: a.name, size: Number(a.size) || 0, url: `https://github.com/${repo}/releases/download/${encodeURIComponent(rel.tag_name)}/${a.name}` }));
  return { tag: rel.tag_name, published: rel.published_at || null, page: `https://github.com/${repo}/releases/tag/${encodeURIComponent(rel.tag_name)}`, assets };
}

/**
 * @param {{ repo?: string, ttlMs?: number, fetchImpl?: Function, now?: () => number }} o
 * @returns {{ get: () => Promise<object> }}
 */
function makeRelease(o = {}) {
  const repo = /^[\w.-]+\/[\w.-]+$/.test(o.repo || '') ? o.repo : REPO;
  const ttl = o.ttlMs || 10 * 60 * 1000;
  const doFetch = o.fetchImpl || ((...a) => fetch(...a));
  const now = o.now || Date.now;
  let cache = null; // { at, data }
  let pending = null; // một lượt hỏi GitHub tại một thời điểm, các yêu cầu khác chờ chung
  async function load() {
    try {
      const r = await doFetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        signal: AbortSignal.timeout(5000), headers: { accept: 'application/vnd.github+json', 'user-agent': 'caro-server' },
      });
      // 404 = chưa có bản phát hành nào: câu trả lời đúng, giữ như thường
      const data = r.status === 404 ? { tag: null } : r.ok ? summarize(await r.json(), repo) : null;
      if (data) cache = { at: now(), data };
      return data || (cache ? cache.data : { tag: null });
    } catch (e) {
      return cache ? cache.data : { tag: null }; // mất mạng: dùng bản cũ nếu có
    }
  }
  return {
    async get() {
      if (cache && now() - cache.at < ttl) return cache.data;
      if (!pending) pending = load().finally(() => { pending = null; });
      return pending;
    },
  };
}

module.exports = { REPO, ASSETS, summarize, makeRelease };
