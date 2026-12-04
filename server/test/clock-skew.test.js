// CaroClockSkew (caro/clock-skew.js): nửa RTT để bù đồng hồ hiển thị; kẹp 0…1000 ms, số lạ → 0.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const win = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', 'caro', 'clock-skew.js'), 'utf8'), { window: win });
const { half } = win.CaroClockSkew;

test('nửa RTT bình thường', () => {
  assert.strictEqual(half(80), 40);
  assert.strictEqual(half(1), 0.5);
});
test('RTT rất lớn bị kẹp 1000 ms', () => {
  assert.strictEqual(half(5000), 1000);
  assert.strictEqual(half(2000), 1000);
});
test('chưa đo hoặc số lạ thì 0', () => {
  for (const v of [undefined, null, 0, -50, NaN, Infinity, '80', {}]) assert.strictEqual(half(v), 0, String(v));
});
