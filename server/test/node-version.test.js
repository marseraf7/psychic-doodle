/*
 * Bản vá bảo mật Node.js 09/12/2026 (22.24.0): máy chủ cài Node từ kho NodeSource, unattended-upgrades không đụng kho này,
 * nên gói nodejs đứng yên ở bản cài lần đầu. server/deploy/node-version.sh đặt mức tối thiểu NODE_MIN và hàm ensure_node
 * (update.sh gọi mỗi lần hẹn giờ) để tự nâng. Phần chạy thật dùng lệnh node / apt-get giả trong PATH, không đụng máy.
 * Chạy: npm test
 */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const DEPLOY = path.join(ROOT, 'server', 'deploy');
const LIB = path.join(DEPLOY, 'node-version.sh');
const lib = fs.readFileSync(LIB, 'utf8');
const upd = fs.readFileSync(path.join(DEPLOY, 'update.sh'), 'utf8');
const inst = fs.readFileSync(path.join(DEPLOY, 'install.sh'), 'utf8');

const haveBash = spawnSync('bash', ['-c', 'sort -V -C </dev/null'], { stdio: 'ignore' }).status === 0;

// Thư mục giả: node đọc bản từ tệp ver; apt-get ghi nhật ký, "install" đổi ver thành newver (nếu có)
function sandbox(ver, newver) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'caro-node-'));
  const bin = path.join(dir, 'bin');
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(dir, 'ver'), ver);
  if (newver) fs.writeFileSync(path.join(dir, 'newver'), newver);
  fs.writeFileSync(path.join(bin, 'node'), `#!/usr/bin/env bash
v="$(cat "${dir}/ver")"
case "$1" in -v) echo "v$v";; -p) echo "$v";; *) exit 2;; esac
`, { mode: 0o755 });
  fs.writeFileSync(path.join(bin, 'apt-get'), `#!/usr/bin/env bash
echo "$*" >> "${dir}/apt.log"
case " $* " in *" install "*) [ -f "${dir}/newver" ] && cp "${dir}/newver" "${dir}/ver";; esac
exit 0
`, { mode: 0o755 });
  return dir;
}

function run(dir, body) {
  const script = `set -euo pipefail\nsource "$1"\nNODE_TRY_STAMP="$2/stamp"\n${body}`;
  const r = spawnSync('bash', ['-c', script, 'x', LIB, dir], {
    encoding: 'utf8', env: { ...process.env, PATH: path.join(dir, 'bin') + ':' + process.env.PATH },
  });
  return r;
}
const aptLog = (dir) => (fs.existsSync(path.join(dir, 'apt.log')) ? fs.readFileSync(path.join(dir, 'apt.log'), 'utf8') : '');

test('NODE_MIN không thấp hơn bản vá bảo mật 22.24.0 (09/12/2026)', () => {
  const m = /^NODE_MIN=(\d+)\.(\d+)\.(\d+)$/m.exec(lib);
  assert.ok(m, 'có dòng NODE_MIN=x.y.z');
  const [a, b, c] = m.slice(1).map(Number);
  assert.ok(a > 22 || (a === 22 && (b > 24 || (b === 24 && c >= 0))), 'NODE_MIN >= 22.24.0');
});

test('install.sh và update.sh dùng chung node-version.sh; update.sh nâng Node trước khi xét code mới', () => {
  assert.match(inst, /\. "\$REPO\/server\/deploy\/node-version\.sh"/);
  assert.doesNotMatch(inst, /b>=13/, 'không còn mức 22.13 viết cứng trong install.sh');
  assert.match(upd, /\. "\$REPO\/server\/deploy\/node-version\.sh"/);
  const ensure = upd.indexOf('ensure_node || rc=$?');
  assert.ok(ensure > 0 && ensure < upd.indexOf('git fetch --quiet origin'), 'ensure_node chạy trước git fetch (cả khi không có code mới)');
  // Dấu "cần khởi động lại" chỉ xoá sau khi máy chủ đã chạy lại khoẻ
  for (const m of upd.matchAll(/rm -f "\$NODE_RESTART"/g)) {
    const before = upd.slice(Math.max(0, m.index - 200), m.index);
    assert.match(before, /healthy/, 'rm -f "$NODE_RESTART" đứng sau một lần kiểm healthy');
  }
});

test('node_ok so đủ 3 số theo thứ tự phiên bản', { skip: !haveBash && 'thiếu bash/sort -V' }, () => {
  const cases = { '22.24.0': 0, '22.24.1': 0, '22.100.0': 0, '24.1.0': 0, '26.15.0': 0, '22.23.9': 1, '22.13.1': 1, '21.99.99': 1, 'abc': 1 };
  for (const [ver, want] of Object.entries(cases)) {
    const dir = sandbox(ver);
    try {
      const r = run(dir, 'node_ok && exit 0 || exit 1');
      assert.strictEqual(r.status, want, `${ver}: ${r.stderr}`);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  }
});

test('ensure_node: đủ bản thì không gọi apt; thấp thì nâng một lần, trả 10; thử lại trong 1 tiếng thì không gọi apt', { skip: !haveBash && 'thiếu bash/sort -V' }, () => {
  let dir = sandbox('22.24.0');
  try {
    const r = run(dir, 'ensure_node');
    assert.strictEqual(r.status, 0, r.stderr);
    assert.strictEqual(aptLog(dir), '');
    assert.ok(!fs.existsSync(path.join(dir, 'stamp')));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }

  dir = sandbox('22.23.5', '22.24.0');
  try {
    let r = run(dir, 'ensure_node || exit $?');
    assert.strictEqual(r.status, 10, r.stdout + r.stderr);
    assert.match(aptLog(dir), /^update/m);
    assert.match(aptLog(dir), /install -y -q --only-upgrade nodejs/);
    assert.strictEqual(fs.readFileSync(path.join(dir, 'ver'), 'utf8'), '22.24.0');
    // Đã đủ: lần sau không gọi apt nữa
    fs.rmSync(path.join(dir, 'apt.log'));
    r = run(dir, 'ensure_node');
    assert.strictEqual(r.status, 0);
    assert.strictEqual(aptLog(dir), '');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }

  dir = sandbox('22.23.5'); // kho chưa có bản mới
  try {
    let r = run(dir, 'ensure_node || exit $?');
    assert.strictEqual(r.status, 1);
    assert.match(r.stderr, /cần nâng tay/);
    assert.match(aptLog(dir), /--only-upgrade nodejs/);
    fs.rmSync(path.join(dir, 'apt.log'));
    r = run(dir, 'ensure_node || exit $?'); // vừa thử xong: chờ, không gọi apt-get update mỗi 10 phút
    assert.strictEqual(r.status, 1);
    assert.strictEqual(aptLog(dir), '');
    fs.writeFileSync(path.join(dir, 'stamp'), String(Math.floor(Date.now() / 1000) - 3700));
    r = run(dir, 'ensure_node || exit $?'); // quá 1 tiếng: thử lại
    assert.strictEqual(r.status, 1);
    assert.match(aptLog(dir), /--only-upgrade nodejs/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
