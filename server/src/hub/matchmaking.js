/*
 * Tìm trận nhanh và phòng công khai.
 *
 * Tìm trận nhanh: người chơi vào hàng chờ kèm thời gian mỗi nước mong muốn (-1 = sao cũng được).
 * Mỗi nhịp (T.MATCH_TICK_MS) ghép người chờ lâu nhất với người hợp thời gian có Elo gần nhất,
 * trong khoảng chênh lệch cho phép: 150 điểm, nới thêm 25 điểm mỗi giây chờ (của người chờ lâu hơn).
 * Không bao giờ ghép hai người đã chặn nhau. Người hay bỏ ván (playban.js) được ghép với nhau trước. Khách được tìm trận (tính như 1200, ván không tính Elo).
 *
 * Phòng công khai: phòng thường có cờ public, hiện trong sảnh để ai cũng vào được không cần mật khẩu.
 * Sảnh chỉ liệt kê phòng đang chờ (1 người, chủ phòng online); người đang mở sảnh được đẩy danh sách mới.
 */
'use strict';
const { E, note } = require('../msg.js');
const { TIME_LIMITS, cleanTc, uidOf } = require('./shared.js');
const R = require('../rating.js');

const ANY = -1; // thời gian mỗi nước: sao cũng được
const MATCH_BASE = 150;
const MATCH_STEP = 25; // điểm nới thêm mỗi giây chờ
const LOBBY_MAX = 50;
const SITTER_WAIT_S = 20;
const QUEUE_SLOW_MS = 45 * 1000; // chờ quá ngần này thì giao diện gợi ý cách khác (số khởi điểm – cần đo lại, docs/danh-gia-12-khai-niem-laplace)

class Matchmaking {
  // ------------------------------------------------------------ tìm trận nhanh
  queueMsg(pid) {
    const e = this.queue.get(pid);
    if (!e) return { t: 'queue', state: 'idle' };
    e.sentN = this.queuePeers(e);
    // n: số người KHÁC đang chờ có thể ghép về mặt giờ (không lộ ai); base/step: dải Elo = base + step × giây chờ (giao diện tự đếm tiếp);
    // slow: chờ quá ngần này ms thì giao diện gợi ý cách khác (không huỷ hàng chờ – chỉ thêm lối thoát)
    return { t: 'queue', state: 'searching', since: e.since, timeLimit: e.timeLimit, clock: e.clock,
      n: e.sentN, base: MATCH_BASE, step: MATCH_STEP, slow: this.T.QUEUE_SLOW_MS || QUEUE_SLOW_MS };
  }

  /** Số người khác trong hàng chờ có thể ghép với e về mặt giờ: cùng ô, hoặc một trong hai bên chọn "sao cũng được". */
  queuePeers(e) {
    let n = 0;
    for (const b of this.queue.values()) if (b !== e && (e.timeLimit === ANY || b.timeLimit === ANY || b.key === e.key)) n++;
    return n;
  }

  /** Hàng chờ vừa đổi (có người vào / ra): ai có số người hợp khác đi thì gửi lại thông tin hàng chờ (đếm theo ô một lượt, O(n)). */
  queueChanged() {
    let any = 0;
    const byKey = new Map();
    for (const b of this.queue.values()) {
      if (b.timeLimit === ANY) any++;
      else byKey.set(b.key, (byKey.get(b.key) || 0) + 1);
    }
    for (const e of this.queue.values()) {
      const n = e.timeLimit === ANY ? this.queue.size - 1 : byKey.get(e.key) - 1 + any;
      if (n !== e.sentN) this.send(e.pid, this.queueMsg(e.pid));
    }
  }

  /** Điểm dùng để ghép: theo loại thời gian đang tìm (pool), hoặc điểm chính. */
  ratingOf(pid, pool) {
    const u = uidOf(pid) && this.store.users.get(uidOf(pid));
    return u ? R.ratingIn(u, pool).r : 1200;
  }

  /** clock: đồng hồ tổng '3+2' (ưu tiên hơn timeLimit). */
  on_quickMatch(conn, { timeLimit, clock }) {
    const room = this.roomFor(conn.pid);
    if (room && (room.active || room.awaitingNextGame)) throw E('busy_in_game');
    this.checkPlayban(conn.pid); // bỏ ván nhiều: tạm thời không được tìm trận
    const ck = cleanTc({ clock }).clock;
    const tl = ck ? 0 : TIME_LIMITS.includes(Number(timeLimit)) && timeLimit !== null && timeLimit !== '' ? Number(timeLimit) : ANY;
    const key = ck ? 'c' + ck : String(tl);
    const old = this.queue.get(conn.pid);
    this.unwatch(conn);
    this.queue.set(conn.pid, { pid: conn.pid, timeLimit: tl, clock: ck, key, pool: tl === ANY ? null : R.poolOf({ timeLimit: tl, clock: ck }),
      since: old && old.key === key ? old.since : Date.now(), sitter: this.isSitter(conn.pid) });
    this.send(conn.pid, this.queueMsg(conn.pid));
    this.queueChanged(); // người đang chờ khác thấy số người hợp tăng lên
    this.matchTick();
    if (this.queue.size && !this.matchTimer) {
      this.matchTimer = setInterval(() => this.safeTimer('matchTick', () => this.matchTick()), this.T.MATCH_TICK_MS);
      this.matchTimer.unref?.();
    }
  }

  on_quickCancel(conn) {
    this.dequeue(conn.pid);
  }

  /** Bỏ khỏi hàng chờ (mất kết nối, đăng xuất, vào phòng khác, huỷ tìm). */
  dequeue(pid) {
    if (!this.queue.delete(pid)) return;
    this.send(pid, { t: 'queue', state: 'idle' });
    if (!this.queue.size) this.stopMatching();
    else this.queueChanged();
  }

  stopMatching() {
    clearInterval(this.matchTimer);
    this.matchTimer = null;
  }

  /** Khoảng chênh Elo chấp nhận được với người đã chờ từ thời điểm since. */
  matchWindow(since, now) {
    return MATCH_BASE + MATCH_STEP * Math.floor((now - since) / this.T.SECOND_MS);
  }

  matchTick() {
    if (this.closed) return this.stopMatching();
    const now = Date.now();
    const waiting = [...this.queue.values()].sort((a, b) => a.since - b.since);
    const taken = new Set();
    for (const e of waiting) {
      // Đã vào ván khác trong lúc chờ (vd. Bo3 sang ván sau): bỏ khỏi hàng chờ
      if (this.roomFor(e.pid)?.active) { this.dequeue(e.pid); taken.add(e.pid); }
    }
    for (const a of waiting) {
      if (taken.has(a.pid)) continue;
      let best = null, bestDiff = Infinity;
      for (const b of waiting) {
        if (b === a || taken.has(b.pid)) continue;
        const anyA = a.timeLimit === ANY, anyB = b.timeLimit === ANY;
        if (!anyA && !anyB && a.key !== b.key) continue;
        if (this.isBlocked(a.pid, b.pid) || this.isBlocked(b.pid, a.pid)) continue;
        // Người hay bỏ ván ghép với nhau; chỉ ghép với người khác khi đã chờ quá 20 giây
        if (a.sitter !== b.sitter && now - Math.min(a.since, b.since) < SITTER_WAIT_S * this.T.SECOND_MS) continue;
        const pool = a.pool || b.pool; // so điểm trong loại thời gian sẽ chơi
        const diff = Math.abs(this.ratingOf(a.pid, pool) - this.ratingOf(b.pid, pool));
        if (diff > this.matchWindow(Math.min(a.since, b.since), now)) continue;
        if (diff < bestDiff) { best = b; bestDiff = diff; }
      }
      if (!best) continue;
      taken.add(a.pid);
      taken.add(best.pid);
      this.startQuickGame(a, best);
    }
  }

  startQuickGame(a, b) {
    const pick = a.timeLimit !== ANY ? a : b.timeLimit !== ANY ? b : null;
    const tl = pick ? pick.timeLimit : 0;
    const clock = pick ? pick.clock : null;
    this.dequeue(a.pid);
    this.dequeue(b.pid);
    this.leave(a.pid); // bỏ phòng đang chờ (nếu có) – không có ván đang diễn ra vì đã kiểm tra lúc vào hàng chờ
    this.leave(b.pid);
    const room = this.makeRoom('room', 1, tl, { clock });
    room.quick = true;
    room.firstMoveMs = this.T.FIRST_MOVE_MS; // gặp người lạ: quá hạn đi nước đầu thì ván tự huỷ
    const [first, second] = Math.random() < 0.5 ? [a.pid, b.pid] : [b.pid, a.pid];
    this.enter(room, first, 1);
    this.enter(room, second, 2);
    for (const p of room.players) this.armForfeit(room, p.id);
    this.broadcastRoom(room);
    this.send(first, note('match_found', { name: this.nameOf(second) }));
    this.send(second, note('match_found', { name: this.nameOf(first) }));
    for (const p of room.players) this.notifyFriends(p.id);
  }

  // ------------------------------------------------------------ phòng công khai
  /** Danh sách phòng công khai đang chờ, nhìn từ người chơi pid (ẩn phòng của người đã chặn / bị chặn). */
  lobbyFor(pid) {
    const list = [];
    for (const room of this.rooms.values()) {
      if (!room.public || room.kind !== 'room' || room.players.length !== 1) continue;
      const host = room.players[0];
      if (!this.isOnline(host.id) || host.id === pid) continue;
      if (this.isBlocked(pid, host.id) || this.isBlocked(host.id, pid)) continue;
      const u = uidOf(host.id) && this.store.users.get(uidOf(host.id));
      list.push({ code: room.code, timeLimit: room.timeLimit, clock: room.clockSpec, opening: room.opening, rule: room.rule, createdAt: room.createdAt,
        host: { id: host.id, name: host.name, rating: u ? R.ratingIn(u, R.poolOf(room)).r : null } });
    }
    list.sort((x, y) => y.createdAt - x.createdAt);
    return list.slice(0, LOBBY_MAX);
  }

  on_lobby(conn) {
    conn.send({ t: 'lobby', rooms: this.lobbyFor(conn.pid) });
  }

  /** Mở / đóng sảnh: khi mở, nhận danh sách mới mỗi khi có thay đổi. */
  on_lobbyWatch(conn, { on }) {
    if (on) {
      this.lobbyWatchers.add(conn);
      const rooms = this.lobbyFor(conn.pid);
      conn.lobbySent = JSON.stringify(rooms);
      conn.send({ t: 'lobby', rooms });
    } else this.lobbyWatchers.delete(conn);
  }

  /** Có thay đổi có thể ảnh hưởng tới sảnh: gom lại rồi đẩy cho người đang xem (chỉ khi danh sách khác đi). */
  lobbyChanged() {
    if (this.lobbyTimer || this.closed || !this.lobbyWatchers.size) return;
    this.lobbyTimer = setTimeout(() => {
      this.lobbyTimer = null;
      if (this.closed) return;
      for (const conn of this.lobbyWatchers) {
        if (!conn.pid) continue;
        const rooms = this.lobbyFor(conn.pid);
        const s = JSON.stringify(rooms);
        if (s === conn.lobbySent) continue;
        conn.lobbySent = s;
        conn.send({ t: 'lobby', rooms });
      }
    }, this.T.LOBBY_DEBOUNCE_MS);
    this.lobbyTimer.unref?.();
  }
}

module.exports = { Matchmaking };
