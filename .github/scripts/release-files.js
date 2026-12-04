#!/usr/bin/env node
/*
 * Gom file dựng được (artifact của app.yml / desktop.yml, đã giải nén vào <vào>) thành bộ file phát hành tên cố định ở <ra>,
 * kèm SHA256SUMS.txt; lời giới thiệu bản phát hành ghi ra <ra>.notes.md (nằm ngoài <ra> để không bị tải lên như một file cài). Dùng trong .github/workflows/release.yml:  node .github/scripts/release-files.js dl out
 * Tên cố định → link .../releases/latest/download/<tên> trên trang giới thiệu (caro/about.html) không phải sửa mỗi lần phát hành.
 * Bảng ASSETS ở server/src/release.js (dùng chung với /api/release); bài thử server/test/release.test.js.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Bảng file phát hành dùng chung với máy chủ (/api/release) – sửa một chỗ
const { ASSETS } = require('../../server/src/release.js');

/** Mọi file trong thư mục (đường dẫn tương đối, dấu /). */
function walk(dir, base = dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, base));
    else out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out;
}

/**
 * Chọn file nguồn cho từng mục. Trả về [{ asset, src }] (src null nếu không có). upload-artifact bỏ phần đường dẫn chung
 * nên artifact Android có dạng caro-android/apk/debug/app-debug.apk, desktop có dạng caro-desktop-<triple>/nsis/x.exe.
 */
function plan(files) {
  return ASSETS.map((asset) => {
    let src = null;
    if (asset.pick) src = asset.pick.find((p) => files.includes(p)) || null;
    else src = files.filter((f) => asset.match.test(f)).sort()[0] || null;
    return { asset, src };
  });
}

function notes(picked) {
  const android = picked.find((x) => x.asset.os === 'android');
  const signed = android && android.src && android.src.endsWith('app-release.apk');
  return [
    'Bản cài Caro x Gomoku. Hướng dẫn và trang tải: https://caroxo.duckdns.org/about.html',
    '',
    '| File | Dành cho |',
    '|---|---|',
    ...picked.filter((x) => x.src).map((x) => `| \`${x.asset.name}\` | ${{ android: 'Android 7+', windows: 'Windows 10/11 (64-bit)', macos: 'macOS (Apple Silicon)', linux: 'Linux x86_64' }[x.asset.os]} |`),
    '',
    signed ? '- APK Android đã ký bằng khoá phát hành.' : '- APK Android là bản debug (chưa có khoá phát hành): cài được, nhưng bản sau có thể phải gỡ bản trước rồi cài lại.',
    '- Windows / macOS chưa ký số: Windows SmartScreen hiện cảnh báo (Thông tin thêm → Vẫn chạy); macOS: mở Cài đặt hệ thống → Quyền riêng tư & Bảo mật → Vẫn mở.',
    '- Kiểm tra file: so mã trong `SHA256SUMS.txt` (`sha256sum -c SHA256SUMS.txt`).',
    '',
  ].join('\n');
}

function main(inDir, outDir) {
  const picked = plan(walk(inDir));
  const missing = picked.filter((x) => !x.src && x.asset.required).map((x) => x.asset.name);
  if (missing.length) throw new Error('Thiếu file bắt buộc: ' + missing.join(', ') + '\nCó: ' + walk(inDir).join(', '));
  fs.mkdirSync(outDir, { recursive: true });
  const sums = [];
  for (const { asset, src } of picked) {
    if (!src) { console.log(`(bỏ qua) ${asset.name}: không có file nguồn`); continue; }
    const dst = path.join(outDir, asset.name);
    fs.copyFileSync(path.join(inDir, src), dst);
    const hash = crypto.createHash('sha256').update(fs.readFileSync(dst)).digest('hex');
    sums.push(`${hash}  ${asset.name}`);
    console.log(`${asset.name} ← ${src}`);
  }
  fs.writeFileSync(path.join(outDir, 'SHA256SUMS.txt'), sums.join('\n') + '\n');
  fs.writeFileSync(path.resolve(outDir) + '.notes.md', notes(picked));
}

if (require.main === module) {
  const [inDir, outDir] = process.argv.slice(2);
  if (!inDir || !outDir) { console.error('Dùng: node release-files.js <thư mục artifact> <thư mục ra>'); process.exit(2); }
  main(inDir, outDir);
}

module.exports = { ASSETS, plan, notes, main };
