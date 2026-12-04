/*
 * Bàn cờ chơi thử trên trang giới thiệu (about.html): 15×15, luật tự do (5 quân liền trở lên là thắng), người đi X, máy đi O.
 * Máy cố ý nhẹ (chấm điểm thế công / thủ từng ô, không tìm sâu) để trang tải nhanh và người mới thắng được – muốn đánh thật thì
 * vào game (31 đối thủ, engine đầy đủ). Không dùng engine của game để trang không phải tải ~100 KB mã.
 * window.CaroMini = { N, winLine, bestMove, mount }  ·  dùng được trong Node (module.exports) cho bài thử.
 */
(function (root) {
  'use strict';
  const N = 15;
  const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
  const at = (b, x, y) => (x < 0 || y < 0 || x >= N || y >= N ? -1 : b[y * N + x]); // -1 = ngoài bàn (như bị chặn)

  /** 5 quân liền trở lên của người vừa đi ở (x, y) → mảng chỉ số ô, không có thì null. */
  function winLine(b, x, y) {
    const p = at(b, x, y);
    if (p <= 0) return null;
    for (const [dx, dy] of DIRS) {
      const line = [y * N + x];
      for (const s of [1, -1]) {
        for (let k = 1; at(b, x + dx * k * s, y + dy * k * s) === p; k++) line.push((y + dy * k * s) * N + x + dx * k * s);
      }
      if (line.length >= 5) return line;
    }
    return null;
  }

  /** Điểm của một hướng khi p đặt quân ở (x, y): theo số quân liền và số đầu còn mở. */
  function lineScore(b, x, y, dx, dy, p) {
    let n = 1, open = 0;
    for (const s of [1, -1]) {
      let k = 1;
      while (at(b, x + dx * k * s, y + dy * k * s) === p) { n++; k++; }
      if (at(b, x + dx * k * s, y + dy * k * s) === 0) open++;
    }
    if (n >= 5) return 1e6;
    if (open === 0) return 0;
    return [0, 1, 10, 100, 1000][n] * (open === 2 ? 10 : 1);
  }
  const cellScore = (b, x, y, p) => DIRS.reduce((s, [dx, dy]) => s + lineScore(b, x, y, dx, dy, p), 0);

  /**
   * Nước của máy (người chơi `me`, đối thủ 3 - me). Chỉ xét ô cạnh quân đã có. Công nặng hơn thủ một chút; rand (0..1) thêm
   * nhiễu nhỏ để mỗi ván một khác. Bàn trống → giữa bàn.
   */
  function bestMove(b, me, rand = Math.random) {
    let best = -1, bestS = -1;
    const any = b.some((v) => v);
    if (!any) return (N >> 1) * N + (N >> 1);
    for (let i = 0; i < N * N; i++) {
      if (b[i]) continue;
      const x = i % N, y = (i / N) | 0;
      let near = false;
      for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (at(b, x + dx, y + dy) > 0) { near = true; break; }
      if (!near) continue;
      const s = cellScore(b, x, y, me) * 1.1 + cellScore(b, x, y, 3 - me) + rand() * 5;
      if (s > bestS) { bestS = s; best = i; }
    }
    return best;
  }

  /**
   * Gắn bàn cờ vào phần tử `el` (role="grid"). t(key) lấy chuỗi giao diện; onStatus(key) báo trạng thái để trang hiện chữ.
   * Trả về { reset } để nút "Ván mới" gọi.
   */
  function mount(el, { t, onStatus }) {
    let b, over, busy;
    const cells = [];
    el.textContent = '';
    for (let y = 0; y < N; y++) {
      const row = document.createElement('div');
      row.setAttribute('role', 'row');
      for (let x = 0; x < N; x++) {
        const c = document.createElement('button');
        c.type = 'button';
        c.className = 'cell';
        c.setAttribute('role', 'gridcell');
        c.dataset.i = y * N + x;
        row.appendChild(c);
        cells.push(c);
      }
      el.appendChild(row);
    }
    const label = (i) => {
      const col = String.fromCharCode(97 + (i % N)), row = N - ((i / N) | 0);
      const v = b[i] === 1 ? 'X' : b[i] === 2 ? 'O' : t('try_empty');
      cells[i].setAttribute('aria-label', `${col}${row} ${v}`);
    };
    function put(i, p) {
      b[i] = p;
      cells[i].textContent = p === 1 ? 'X' : 'O';
      cells[i].classList.add(p === 1 ? 'x' : 'o');
      cells[i].setAttribute('aria-disabled', 'true'); // không dùng disabled: ô đã đi vẫn nhận focus để đi bằng phím mũi tên
      cells.forEach((c) => c.classList.remove('last'));
      cells[i].classList.add('last');
      label(i);
      const w = winLine(b, i % N, (i / N) | 0);
      if (w) {
        over = true;
        w.forEach((k) => cells[k].classList.add('win'));
        onStatus(p === 1 ? 'try_win' : 'try_lose');
      } else if (!b.includes(0)) { over = true; onStatus('try_draw'); }
      if (over) cells.forEach((c) => c.setAttribute('aria-disabled', 'true'));
    }
    function reset() {
      b = new Array(N * N).fill(0); over = false; busy = false;
      cells.forEach((c, i) => { c.textContent = ''; c.className = 'cell'; c.removeAttribute('aria-disabled'); c.tabIndex = -1; label(i); });
      cells[(N * N) >> 1].tabIndex = 0; // một điểm Tab vào bàn (ô giữa), trong bàn đi bằng mũi tên
      onStatus('try_you');
    }
    el.addEventListener('click', (e) => {
      const c = e.target.closest('.cell');
      if (!c || over || busy) return;
      const i = +c.dataset.i;
      if (b[i]) return;
      put(i, 1);
      if (over) return;
      busy = true;
      onStatus('try_bot');
      setTimeout(() => { busy = false; if (!over) { put(bestMove(b, 2), 2); if (!over) onStatus('try_you'); } }, 350);
    });
    // Phím mũi tên đi giữa các ô (bàn cờ là một lưới: Tab vào một lần, mũi tên để chọn ô)
    el.addEventListener('keydown', (e) => {
      const c = e.target.closest('.cell');
      if (!c) return;
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -N, ArrowDown: N }[e.key];
      if (d === undefined) return;
      e.preventDefault();
      const j = +c.dataset.i + d;
      if (j >= 0 && j < N * N && (Math.abs(d) === N || ((j / N) | 0) === ((+c.dataset.i / N) | 0))) {
        c.tabIndex = -1; cells[j].tabIndex = 0; cells[j].focus();
      }
    });
    reset();
    return { reset };
  }

  const api = { N, winLine, bestMove, mount };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CaroMini = api;
})(typeof window !== 'undefined' ? window : globalThis);
