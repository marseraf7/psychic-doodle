/*
 * Đếm lượt trang giới thiệu (about-stats.js + store-about.js): POST /api/about/ev chỉ nhận biến thể a/b/c × sự kiện
 * view/try/play/dl, bot không tính, giới hạn 20 lần / phút / IP, thân quá lớn bị từ chối; bảng gộp theo ngày cho quản trị viên;
 * không có cột IP / UA trong bảng. Trang (about.js) bốc biến thể, đổi khoá h1, tôn trọng Do Not Track.
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { Store } = require('../src/store.js');
const { makeAboutStats, parse } = require('../src/about-stats.js');
const { makeHandler } = require('../src/web.js');

test('parse: chỉ nhận đúng biến thể + sự kiện', () => {
  assert.deepStrictEqual(parse('{"v":"b","e":"play"}'), { v: 'b', e: 'play' });
  for (const bad of ['', 'x', 'null', '{"v":"d","e":"view"}', '{"v":"a","e":"buy"}', '{"v":["a"],"e":"view"}', '[]']) {
    assert.strictEqual(parse(bad), null, bad);
  }
});

test('store: cộng theo ngày × biến thể, báo cáo gộp, dọn sau 400 ngày, không có cột IP / UA', () => {
  const s = new Store(null);
  const t = Date.parse('2026-12-08T10:00:00Z');
  s.aboutHit('a', 'view', t); s.aboutHit('a', 'view', t); s.aboutHit('a', 'play', t);
  s.aboutHit('b', 'view', t - 86400000); s.aboutHit('b', 'dl', t);
  const r = s.aboutReport(30, t);
  assert.deepStrictEqual(r.variants, [{ v: 'a', view: 2, try: 0, play: 1, dl: 0 }, { v: 'b', view: 1, try: 0, play: 0, dl: 1 }]);
  assert.deepStrictEqual(r.daily.map((d) => d.day), ['2026-12-08', '2026-12-07']);
  const cols = s.db.prepare("SELECT name FROM pragma_table_info('about_daily')").all().map((c) => c.name);
  assert.deepStrictEqual(cols, ['day', 'v', 'ev', 'n']);
  s.aboutHit('c', 'view', t - 401 * 86400000);
  s.aboutPrune(t);
  assert.ok(!s.aboutReport(400, t).variants.some((x) => x.v === 'c'), 'quá 400 ngày: đã dọn');
});

function serve(handler) {
  return new Promise((ok) => { const srv = http.createServer(handler); srv.listen(0, '127.0.0.1', () => ok(srv)); });
}
const post = (port, body, ua = 'Mozilla/5.0') => fetch(`http://127.0.0.1:${port}/api/about/ev`, { method: 'POST', body, headers: { 'content-type': 'text/plain', 'user-agent': ua } });

test('HTTP qua web.js: 204 và cộng số; bot không cộng; sai thân 400; GET 405; quá lớn 413; quá 20 lần / phút 429', async () => {
  const store = new Store(null);
  const srv = await serve(makeHandler({ store, hub: {}, bundle: false }));
  const { port } = srv.address();
  try {
    assert.strictEqual((await post(port, '{"v":"c","e":"view"}')).status, 204);
    assert.strictEqual((await post(port, '{"v":"c","e":"view"}', 'Googlebot/2.1')).status, 204);
    assert.strictEqual((await post(port, '{"v":"z","e":"view"}')).status, 400);
    assert.strictEqual((await fetch(`http://127.0.0.1:${port}/api/about/ev`)).status, 405);
    assert.strictEqual((await post(port, JSON.stringify({ v: 'a', e: 'view', pad: 'x'.repeat(400) }))).status, 413);
    assert.deepStrictEqual(store.aboutReport(1).variants, [{ v: 'c', view: 1, try: 0, play: 0, dl: 0 }], 'bot không tính');
    let last = 0;
    for (let i = 0; i < 20; i++) last = (await post(port, '{"v":"a","e":"try"}')).status;
    assert.strictEqual(last, 429, 'lần thứ 21+ trong một phút');
  } finally { srv.close(); }
});

test('CSDL lỗi: vẫn trả 204, không sập', async () => {
  const h = makeAboutStats({ store: { aboutHit() { throw new Error('hỏng'); } } });
  const srv = await serve((req, res) => { if (!h(req, res, req.url, 'x')) { res.writeHead(404); res.end(); } });
  const err = console.error; console.error = () => {};
  try { assert.strictEqual((await post(srv.address().port, '{"v":"a","e":"view"}')).status, 204); } finally { console.error = err; srv.close(); }
});

test('about.js: bốc biến thể a/b/c (nhớ trên máy, ?h= để xem), đổi khoá h1, Do Not Track thì không gửi; gói dịch có h1_b / h1_c', () => {
  const src = fs.readFileSync(path.join(__dirname, '../../caro/about.js'), 'utf8');
  assert.match(src, /caro\.about\.h/);
  assert.match(src, /doNotTrack/);
  assert.match(src, /globalPrivacyControl/);
  assert.match(src, /\/api\/about\/ev/);
  global.window = global.window || {};
  for (const f of ['a', 'b', 'c']) require(`../../caro/about-i18n-${f}.js`);
  const P = (global.window.CaroAboutI18n || global.CaroAboutI18n);
  for (const [l, p] of Object.entries(P)) {
    assert.ok(p.h1_b && p.h1_c, `${l}: có h1_b, h1_c`);
  }
});
