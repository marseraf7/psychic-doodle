// Bản cài tải về (trang giới thiệu): bảng file cố định, /api/release (GitHub releases/latest, giữ 10 phút) và script đổi tên lúc
// phát hành (.github/scripts/release-files.js). Chạy: npm test
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { ASSETS, summarize, makeRelease } = require('../src/release.js');
const RF = require('../../.github/scripts/release-files.js');

const REL = {
  tag_name: 'v1.2.0', published_at: '2026-12-04T10:00:00Z', draft: false, prerelease: false,
  assets: [
    { name: 'Caro-Android.apk', size: 12345678 },
    { name: 'Caro-macOS-arm64.dmg', size: 9000000 },
    { name: 'SHA256SUMS.txt', size: 400 }, // không phải bản cài: bỏ
    { name: '../evil', size: 1 },
  ],
};

test('summarize: chỉ giữ file trong bảng, link tải đúng tag', () => {
  const s = summarize(REL);
  assert.strictEqual(s.tag, 'v1.2.0');
  assert.deepStrictEqual(s.assets.map((a) => a.name), ['Caro-Android.apk', 'Caro-macOS-arm64.dmg']);
  assert.strictEqual(s.assets[0].url, 'https://github.com/marseraf7/psychic-doodle/releases/download/v1.2.0/Caro-Android.apk');
  assert.strictEqual(s.assets[0].size, 12345678);
  assert.deepStrictEqual(summarize({ ...REL, draft: true }), { tag: null });
  assert.deepStrictEqual(summarize({ ...REL, prerelease: true }), { tag: null });
  assert.deepStrictEqual(summarize(null), { tag: null });
});

test('makeRelease: giữ 10 phút, một lượt hỏi cho nhiều yêu cầu cùng lúc, 404 = chưa có bản', async () => {
  let t = 0, calls = 0, status = 200;
  const rel = makeRelease({ now: () => t, fetchImpl: async (url, o) => {
    calls++;
    assert.strictEqual(url, 'https://api.github.com/repos/marseraf7/psychic-doodle/releases/latest');
    assert.ok(o.signal, 'có giới hạn thời gian');
    return { status, ok: status === 200, json: async () => REL };
  } });
  const [a, b] = await Promise.all([rel.get(), rel.get()]);
  assert.strictEqual(calls, 1);
  assert.strictEqual(a, b);
  assert.strictEqual(a.tag, 'v1.2.0');
  t = 9 * 60 * 1000; await rel.get();
  assert.strictEqual(calls, 1, 'chưa hết 10 phút: không hỏi lại');
  t = 11 * 60 * 1000; status = 404;
  assert.deepStrictEqual(await rel.get(), { tag: null });
  assert.strictEqual(calls, 2);
});

test('makeRelease: GitHub lỗi / mất mạng → dùng bản cũ, chưa có bản cũ thì { tag: null }', async () => {
  let t = 0, mode = 'down';
  const rel = makeRelease({ now: () => t, fetchImpl: async () => {
    if (mode === 'down') throw new Error('ECONNRESET');
    if (mode === '500') return { status: 500, ok: false, json: async () => ({}) };
    return { status: 200, ok: true, json: async () => REL };
  } });
  assert.deepStrictEqual(await rel.get(), { tag: null });
  mode = 'ok'; t = 1;
  assert.strictEqual((await rel.get()).tag, 'v1.2.0');
  mode = '500'; t = 20 * 60 * 1000;
  assert.strictEqual((await rel.get()).tag, 'v1.2.0', 'lỗi 500: giữ bản cũ');
  mode = 'down'; t = 40 * 60 * 1000;
  assert.strictEqual((await rel.get()).tag, 'v1.2.0', 'mất mạng: giữ bản cũ');
});

test('makeRelease: repo lạ trong env không lọt vào URL', async () => {
  let seen = '';
  const rel = makeRelease({ repo: 'x/y?z=1#', fetchImpl: async (u) => { seen = u; return { status: 404, ok: false }; } });
  await rel.get();
  assert.strictEqual(seen, 'https://api.github.com/repos/marseraf7/psychic-doodle/releases/latest');
});

function tmp(t) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'caro-rel-'));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  return d;
}
function put(dir, rel, body = rel) {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), body);
}
const DESKTOP = [
  'caro-desktop-x86_64-pc-windows-msvc/nsis/Caro x Gomoku_0.1.0_x64-setup.exe',
  'caro-desktop-x86_64-pc-windows-msvc/msi/Caro x Gomoku_0.1.0_x64_en-US.msi',
  'caro-desktop-aarch64-apple-darwin/dmg/Caro x Gomoku_0.1.0_aarch64.dmg',
  'caro-desktop-x86_64-unknown-linux-gnu/appimage/Caro x Gomoku_0.1.0_amd64.AppImage',
  'caro-desktop-x86_64-unknown-linux-gnu/deb/Caro x Gomoku_0.1.0_amd64.deb',
  'caro-desktop-x86_64-unknown-linux-gnu/rpm/Caro x Gomoku-0.1.0-1.x86_64.rpm',
];

test('release-files: đổi sang tên cố định, SHA256SUMS đúng, ghi chú nằm ngoài thư mục tải lên', (t) => {
  const d = tmp(t), dl = path.join(d, 'dl'), out = path.join(d, 'out');
  for (const f of DESKTOP) put(dl, f);
  put(dl, 'caro-android/apk/debug/app-debug.apk', 'debug');
  put(dl, 'caro-android/apk/release/app-release-unsigned.apk', 'chưa ký');
  put(dl, 'caro-android/bundle/release/app-release.aab');
  const log = console.log; console.log = () => {};
  try { RF.main(dl, out); } finally { console.log = log; }
  const got = fs.readdirSync(out).sort();
  assert.deepStrictEqual(got, [...ASSETS.map((a) => a.name), 'SHA256SUMS.txt'].sort());
  assert.strictEqual(fs.readFileSync(path.join(out, 'Caro-Android.apk'), 'utf8'), 'debug', 'chưa ký: dùng APK debug, không dùng bản release chưa ký');
  const sums = fs.readFileSync(path.join(out, 'SHA256SUMS.txt'), 'utf8').trim().split('\n');
  assert.strictEqual(sums.length, ASSETS.length);
  const crypto = require('crypto');
  for (const line of sums) {
    const [h, name] = line.split(/ {2}/);
    assert.strictEqual(h, crypto.createHash('sha256').update(fs.readFileSync(path.join(out, name))).digest('hex'));
  }
  const notes = fs.readFileSync(out + '.notes.md', 'utf8');
  assert.match(notes, /APK Android là bản debug/);
  assert.match(notes, /Caro-Linux-x86_64\.AppImage/);
});

test('release-files: có APK đã ký thì dùng; thiếu file bắt buộc thì dừng', (t) => {
  const files = [...DESKTOP, 'caro-android/apk/debug/app-debug.apk', 'caro-android/apk/release/app-release.apk'];
  const p = RF.plan(files);
  assert.strictEqual(p.find((x) => x.asset.os === 'android').src, 'caro-android/apk/release/app-release.apk');
  assert.match(RF.notes(p), /đã ký bằng khoá phát hành/);
  const d = tmp(t), dl = path.join(d, 'dl');
  for (const f of DESKTOP.filter((f) => !f.includes('dmg'))) put(dl, f);
  put(dl, 'caro-android/apk/debug/app-debug.apk');
  assert.throws(() => RF.main(dl, path.join(d, 'out')), /Thiếu file bắt buộc: Caro-macOS-arm64\.dmg/);
});
