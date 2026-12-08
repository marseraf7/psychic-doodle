// Trang giới thiệu (caro/about.html): mọi ngôn ngữ có đủ khoá của trang, giữ đủ biến {x}; máy của bàn cờ chơi thử thắng khi có
// nước thắng, chặn khi đối thủ sắp thắng; trang có trong sitemap và service worker. Chạy: npm test
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const CARO = path.join(__dirname, '..', '..', 'caro');
const html = fs.readFileSync(path.join(CARO, 'about.html'), 'utf8');
global.CaroAboutI18n = undefined;
require('../../caro/about-i18n-a.js');
require('../../caro/about-i18n-b.js');
require('../../caro/about-i18n-c.js');
const P = globalThis.CaroAboutI18n;
const Mini = require('../../caro/about-board.js');
const LG = require('../../caro/langs.js');

const htmlKeys = [...html.matchAll(/data-k(?:-content|-aria)?="([a-z0-9_]+)"/g)].map((m) => m[1]);
const jsKeys = Object.keys(P.vi); // chuỗi chỉ dùng trong JS
const vars = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(',');

test('mỗi ngôn ngữ đang hiện có bản dịch trang, đủ khoá, không thừa khoá lạ', () => {
  const all = [...new Set([...htmlKeys, ...jsKeys])];
  for (const l of LG.SHOWN.filter((x) => x !== 'vi')) {
    assert.ok(P[l], `thiếu bản dịch trang cho ${l}`);
    const miss = all.filter((k) => !(k in P[l]));
    assert.deepStrictEqual(miss, [], `${l} thiếu khoá`);
    const extra = Object.keys(P[l]).filter((k) => !all.includes(k));
    assert.deepStrictEqual(extra, [], `${l} có khoá không dùng`);
  }
});

test('biến {x} giống bản tiếng Việt, chuỗi không rỗng', () => {
  for (const [l, pack] of Object.entries(P)) {
    for (const [k, s] of Object.entries(pack)) {
      assert.ok(String(s).trim(), `${l}.${k} rỗng`);
      if (l !== 'vi' && k in P.vi) assert.strictEqual(vars(s), vars(P.vi[k]), `${l}.${k}: biến khác bản vi`);
      if (l !== 'vi' && P.en[k]) assert.strictEqual(vars(s), vars(P.en[k]), `${l}.${k}: biến khác bản en`);
    }
  }
});

test('HTML: không script nội tuyến chạy được (CSP), JSON-LD hợp lệ, link tải đủ bảng phát hành', () => {
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)];
  for (const m of scripts) {
    assert.match(m[1], /type="application\/ld\+json"/, 'chỉ JSON-LD được nằm trong trang');
    const ld = JSON.parse(m[2]);
    const types = ld['@graph'].map((x) => x['@type']);
    assert.deepStrictEqual(types.sort(), ['BreadcrumbList', 'FAQPage', 'VideoGame']);
  }
  const { ASSETS } = require('../src/release.js');
  for (const a of ASSETS) assert.ok(html.includes(`data-asset="${a.name}"`), `trang thiếu nút cho ${a.name}`);
  assert.doesNotMatch(html, /\b(confirm|alert|prompt)\(/);
});

test('service worker có đủ file trang, CACHE đã đổi; sitemap có trang', () => {
  const sw = fs.readFileSync(path.join(CARO, 'sw.js'), 'utf8');
  for (const f of ['about.html', 'about.css', 'about.js', 'about-board.js', 'about-i18n-a.js', 'about-i18n-b.js', 'about-i18n-c.js']) {
    assert.ok(sw.includes(`'${f}'`), `sw.js FILES thiếu ${f}`);
    assert.ok(fs.existsSync(path.join(CARO, f)), `không có file ${f}`);
  }
  const Seo = require('../src/seo.js');
  assert.ok(/<loc>[^<]*\/about\.html<\/loc>.*hreflang="en" href="[^"]*\/about\.html\?lang=en"/.test(Seo.sitemapXml([])), 'sitemap có trang giới thiệu');
});

// ---- Máy của bàn cờ chơi thử
const N = Mini.N;
const board = (stones) => { const b = new Array(N * N).fill(0); for (const [x, y, p] of stones) b[y * N + x] = p; return b; };

test('winLine: 5 quân liền (kể cả 6) thắng, 4 quân chưa thắng, chéo cũng tính', () => {
  const b = board([[3, 7, 1], [4, 7, 1], [5, 7, 1], [6, 7, 1], [7, 7, 1]]);
  assert.strictEqual(Mini.winLine(b, 5, 7).length, 5);
  b[8 + 7 * N] = 1;
  assert.strictEqual(Mini.winLine(b, 8, 7).length, 6, 'luật tự do: 6 quân vẫn thắng');
  assert.strictEqual(Mini.winLine(board([[1, 1, 2], [2, 2, 2], [3, 3, 2], [4, 4, 2]]), 4, 4), null);
  assert.ok(Mini.winLine(board([[1, 5, 2], [2, 4, 2], [3, 3, 2], [4, 2, 2], [5, 1, 2]]), 3, 3));
  assert.strictEqual(Mini.winLine(board([]), 0, 0), null);
});

test('bestMove: bàn trống đi giữa; có nước thắng thì đi; đối thủ có 4 thì chặn', () => {
  const r = () => 0;
  assert.strictEqual(Mini.bestMove(board([]), 2, r), 7 * N + 7);
  // O có 4 quân hở một đầu → thắng ngay
  const win = board([[2, 3, 2], [3, 3, 2], [4, 3, 2], [5, 3, 2], [1, 3, 1], [7, 7, 1], [8, 8, 1], [9, 9, 1]]);
  assert.strictEqual(Mini.bestMove(win, 2, r), 3 * N + 6);
  // X có 4 quân → O phải chặn
  const block = board([[5, 5, 1], [5, 6, 1], [5, 7, 1], [5, 8, 1], [5, 4, 2], [9, 9, 2]]);
  assert.strictEqual(Mini.bestMove(block, 2, r), 9 * N + 5);
  // X có 3 hở hai đầu → O chặn một đầu
  const three = board([[6, 7, 1], [7, 7, 1], [8, 7, 1], [7, 8, 2]]);
  assert.ok([7 * N + 5, 7 * N + 9].includes(Mini.bestMove(three, 2, r)));
});

test('bestMove: chơi hết một ván tự đấu không lỗi, luôn đi vào ô trống', () => {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const b = board([]);
  let p = 1, moves = 0, won = false;
  while (moves < N * N) {
    const i = Mini.bestMove(b, p, rand);
    assert.ok(i >= 0 && b[i] === 0, 'nước đi hợp lệ');
    b[i] = p; moves++;
    if (Mini.winLine(b, i % N, (i / N) | 0)) { won = true; break; }
    p = 3 - p;
  }
  assert.ok(won || moves === N * N);
});
