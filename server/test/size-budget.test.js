/*
 * Ngân sách dung lượng tải trang (đợt 2 – docs/danh-gia-cong-cu-laplace-02-12-2026.md hướng 5; lý do:
 * docs/nghien-cuu-viet-lai-rust-17-11-2026.md – app chậm vì số byte / số file phải tải, không phải vì CPU).
 * Đo trên đúng bản gộp mà máy chủ phát (server/src/web-bundle.js), nén gzip -9 (Caddy nén cùng cỡ). Không thêm thư viện.
 *
 * Mốc ghi ngày 02/12/2026 (gzip, đo hai lần ra 605–619 KB tổng mã vì dịch dở của ngôn ngữ mới đổi theo ngày): mỗi khối mã ≤ 72 KB, gói ngôn ngữ lớn nhất (ru) 95–97 KB, trang HTML 17 KB;
 * lần mở đầu của một ngôn ngữ = HTML + khối mã + gói ngôn ngữ ≈ 733 KB (ru). Ngưỡng = mốc + ~10–30 %: bắt PR làm trang phình
 * (vd. thêm 100 KB mã, hoặc dịch dài gấp đôi), không bắt tăng nhỏ. Vượt ngưỡng vì lý do chính đáng → nâng ngưỡng NGAY TRONG PR,
 * ghi lý do ở commit (người review thấy). Rapfi (WASM, tải khi phân tích) tính riêng: mỗi bản ≤ 1,5 MB, tổng bốn bản không đổi nhiều.
 * Cuối cùng báo số đo ra màn hình (node --test hiển thị) để so sánh qua các PR.
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { build } = require('../src/web-bundle.js');

const CARO = path.join(__dirname, '..', '..', 'caro');
const KB = 1024;
const gz = (b) => zlib.gzipSync(b, { level: 9 }).length;

const B = build(CARO);
const rows = [...B.files].map(([name, buf]) => ({ name, raw: buf.length, gz: gz(buf) }));
const code = rows.filter((r) => /^b\/core-/.test(r.name));
const packs = rows.filter((r) => /^b\/i18n-/.test(r.name));
const htmlGz = gz(Buffer.from(B.html));
const kb = (n) => (n / KB).toFixed(1) + ' KB';

test('Khối mã: mỗi khối và tổng (gzip) trong ngưỡng', () => {
  const total = code.reduce((s, r) => s + r.gz, 0), big = code.reduce((m, r) => Math.max(m, r.gz), 0);
  console.log(`# đo: ${code.length} khối mã, tổng ${kb(total)}, lớn nhất ${kb(big)}, HTML ${kb(htmlGz)}`);
  assert.ok(big <= 85 * KB, `khối mã lớn nhất ${kb(big)} > 85 KB (mốc 71,7 KB) – CHUNK ở web-bundle.js, hoặc một file mới quá lớn`);
  assert.ok(total <= 700 * KB, `tổng mã ${kb(total)} > 700 KB (mốc 619 KB) – PR này làm trang phình`);
  assert.ok(htmlGz <= 24 * KB, `index.html ${kb(htmlGz)} > 24 KB (mốc 17,4 KB)`);
});

test('Gói ngôn ngữ: mỗi gói (gzip) trong ngưỡng; lần mở đầu của mỗi ngôn ngữ trong ngưỡng', () => {
  assert.ok(packs.length >= 8, 'phải có gói của mọi ngôn ngữ trong langs.js');
  const total = code.reduce((s, r) => s + r.gz, 0), bad = [];
  for (const p of packs) {
    const first = htmlGz + total + p.gz + 2 * KB;
    console.log(`# đo: ${p.name} ${kb(p.gz)} (thô ${kb(p.raw)}) · lần mở đầu ≈ ${kb(first)}`);
    if (p.gz > 130 * KB) bad.push(`${p.name}: ${kb(p.gz)} > 130 KB (mốc lớn nhất 97 KB – ru)`);
    if (first > 850 * KB) bad.push(`${p.name}: lần mở đầu ≈ ${kb(first)} > 850 KB (mốc ru ≈ 733 KB)`);
  }
  assert.deepStrictEqual(bad, []);
});

test('Rapfi (WASM) và mạng NNUE: mỗi tệp và tổng trong ngưỡng', () => {
  const dir = path.join(CARO, 'rapfi'), bad = [];
  const files = fs.readdirSync(dir).filter((f) => /\.(wasm|bin)$/.test(f));
  assert.ok(files.length >= 4, 'thiếu tệp Rapfi');
  let total = 0;
  for (const f of files) {
    const n = fs.statSync(path.join(dir, f)).size;
    total += n;
    if (/\.wasm$/.test(f) && n > 1.5 * 1024 * KB) bad.push(`${f}: ${kb(n)} > 1,5 MB (mốc 1,31 MB)`);
    if (/\.bin$/.test(f) && n > 64 * KB) bad.push(`${f}: ${kb(n)} > 64 KB (mốc 30 KB)`);
  }
  console.log(`# đo: Rapfi ${files.length} tệp, tổng ${(total / KB / KB).toFixed(2)} MB`);
  assert.ok(total <= 5.5 * KB * KB, `Rapfi tổng ${(total / KB / KB).toFixed(2)} MB > 5,5 MB (mốc 5,1 MB)`);
  assert.deepStrictEqual(bad, []);
});

test('Phông và ảnh nền đóng gói trong game: tổng trong ngưỡng', () => {
  const sum = (d) => fs.readdirSync(path.join(CARO, d)).reduce((s, f) => s + fs.statSync(path.join(CARO, d, f)).size, 0);
  const fonts = sum('fonts'), img = sum('img');
  console.log(`# đo: phông ${kb(fonts)}, ảnh ${kb(img)}`);
  assert.ok(fonts <= 400 * KB, `phông ${kb(fonts)} > 400 KB (mốc 306 KB): phông theo chữ viết mới phải tải theo ngôn ngữ (lang-scripts.css), mỗi phông ≤ 100 KB`);
  assert.ok(img <= 160 * KB, `ảnh ${kb(img)} > 160 KB (mốc 94 KB)`);
});
