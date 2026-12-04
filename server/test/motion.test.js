// CaroMotion (caro/motion.js): chưa chọn thì theo prefers-reduced-motion của thiết bị; người chơi chọn thì thắng thiết bị; nhớ lựa chọn.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRC = fs.readFileSync(path.join(__dirname, '..', '..', 'caro', 'motion.js'), 'utf8');

/** Dựng "trình duyệt" giả: matchMedia (đổi được), localStorage, body.classList, ô name="motion" trong form cài đặt. */
function load({ system = false, stored = null, noStorage = false } = {}) {
  const store = new Map(stored === null ? [] : [['caro.motion', stored]]);
  const classes = new Set();
  const listeners = {};
  const mqL = [];
  const mq = { matches: system, addEventListener: (_, fn) => mqL.push(fn) };
  const box = { checked: false };
  const form = { motion: box, addEventListener: (t, fn) => { listeners[t] = fn; } };
  const win = {
    matchMedia: () => mq,
    localStorage: noStorage ? { getItem() { throw new Error('riêng tư'); }, setItem() { throw new Error('riêng tư'); }, removeItem() { throw new Error('riêng tư'); } }
      : { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
  };
  const ctx = {
    window: win,
    localStorage: win.localStorage,
    document: { body: { classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) } }, getElementById: (id) => (id === 'settings-form' ? form : null) },
  };
  vm.runInNewContext(SRC, ctx);
  return { M: win.CaroMotion, classes, store, box, mq, mqL, change: (checked) => { box.checked = checked; listeners.change({ target: { name: 'motion', checked } }); } };
}

test('motion: chưa chọn → theo thiết bị (không giảm / giảm), body.reduce-motion khớp, ô cài đặt khớp', () => {
  let t = load({ system: false });
  assert.strictEqual(t.M.reduced, false); assert.strictEqual(t.M.auto, true);
  assert.strictEqual(t.classes.has('reduce-motion'), false); assert.strictEqual(t.box.checked, false);
  t = load({ system: true });
  assert.strictEqual(t.M.reduced, true); assert.strictEqual(t.M.auto, true);
  assert.strictEqual(t.classes.has('reduce-motion'), true); assert.strictEqual(t.box.checked, true);
});

test('motion: người chơi chọn thắng thiết bị, được nhớ, và "theo thiết bị" quay lại được', () => {
  const t = load({ system: true });
  t.change(false); // thiết bị bảo giảm nhưng người chơi tắt
  assert.strictEqual(t.M.reduced, false); assert.strictEqual(t.M.auto, false);
  assert.strictEqual(t.store.get('caro.motion'), '0'); assert.strictEqual(t.classes.has('reduce-motion'), false);
  // tải lại: vẫn nhớ
  assert.strictEqual(load({ system: true, stored: '0' }).M.reduced, false);
  assert.strictEqual(load({ system: false, stored: '1' }).M.reduced, true);
  t.M.reset();
  assert.strictEqual(t.M.auto, true); assert.strictEqual(t.M.reduced, true, 'theo thiết bị trở lại');
  assert.strictEqual(t.store.has('caro.motion'), false);
});

test('motion: thiết bị đổi cài đặt giữa chừng chỉ được theo khi người chơi chưa chọn; onChange báo', () => {
  const t = load({ system: false });
  const seen = [];
  t.M.onChange((v) => seen.push(v));
  t.mq.matches = true; t.mqL.forEach((fn) => fn());
  assert.deepStrictEqual(seen, [true]); assert.strictEqual(t.M.reduced, true);
  t.change(false); // người chơi tự chọn
  t.mq.matches = false; t.mq.matches = true; t.mqL.forEach((fn) => fn());
  assert.strictEqual(t.M.reduced, false, 'đã chọn riêng: thiết bị không đè');
});

test('motion: localStorage lỗi (chế độ riêng tư) không làm hỏng, vẫn bật tắt được trong phiên', () => {
  const t = load({ noStorage: true, system: false });
  assert.strictEqual(t.M.reduced, false);
  t.change(true);
  assert.strictEqual(t.M.reduced, true);
});

test('motion: bản vẽ (board-view.js / board-rotate.js) hỏi CaroMotion, không tự tính media query', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', '..', 'caro', f), 'utf8');
  const bv = read('board-view.js');
  assert.ok(/window\.CaroMotion/.test(bv) && (bv.match(/still\(\)/g) || []).length >= 5, 'board-view: đường thắng, mờ quân, quân mới, camera, quán tính');
  assert.ok(/CaroMotion/.test(read('board-rotate.js')));
  assert.ok(/motion\.js/.test(read('index.html')) && /'motion\.js'/.test(read('sw.js')), 'motion.js có trong index.html và danh sách file của sw.js');
});
