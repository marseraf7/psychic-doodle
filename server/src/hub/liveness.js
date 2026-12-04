/*
 * Người gác (P5, docs/danh-gia-12-khai-niem-laplace-04-12-2026.md mục 9): bất biến "ván đang chạy luôn có hẹn giờ sẽ kết thúc nó".
 * Mọi đường kết thúc ván do hẹn giờ lo: hết lượt / hết đồng hồ / hạn nước đầu (rooms.js · scheduleClock) và mất kết nối quá hạn
 * (core.js · armForfeit). Nếu một nhánh code nào đó đổi hạn mà quên hẹn lại, ván treo vô hạn: người còn lại chờ mãi.
 * sweep() mỗi phút gọi liveGuard(): tìm chỗ lệch, dựng lại hẹn giờ, ghi log, đếm vào /api/stats.heals. Bình thường không làm gì.
 */
'use strict';

// Hạn lượt đã qua quá lâu (sau cả phần chờ thêm 50 ms + bù trễ của scheduleClock) mà ván vẫn chạy → hẹn giờ đã mất
const OVERDUE_SLACK_MS = 5000;

class Liveness {
  /**
   * Chỗ lệch bất biến lúc này (chỉ đọc, không sửa): mảng { kind, code?, pid? }.
   *  - 'clock'  : ván đang chạy có hạn lượt nhưng không có hẹn giờ cho đúng hạn đó, hoặc hạn đã qua lâu mà ván chưa xong;
   *  - 'forfeit': người chơi mất kết nối giữa ván mà không có hẹn giờ xử thua;
   *  - 'stale'  : còn hẹn giờ xử thua của người đang online (cameOnline lẽ ra đã huỷ) – hẹn giờ tự bỏ qua, chỉ dọn.
   */
  liveAudit(now = Date.now()) {
    const out = [];
    for (const room of this.rooms.values()) {
      if (!room.active) continue;
      const at = room.turnEndsAt;
      if (at && (room.clockAt !== at || now > at + 50 + room.lagGrace() + OVERDUE_SLACK_MS)) out.push({ kind: 'clock', code: room.code });
      for (const p of room.players) {
        if (!this.isOnline(p.id) && !this.forfeitTimers.has(p.id)) out.push({ kind: 'forfeit', code: room.code, pid: p.id });
      }
    }
    for (const pid of this.forfeitTimers.keys()) if (this.isOnline(pid)) out.push({ kind: 'stale', pid });
    return out;
  }

  /** Sửa các chỗ lệch liveAudit() tìm thấy. Trả về số chỗ đã sửa. */
  liveGuard(now = Date.now()) {
    const bad = this.liveAudit(now);
    for (const b of bad) {
      this.heals[b.kind]++;
      console.warn(`[hub] người gác: ${b.kind}${b.code ? ' phòng ' + b.code : ''}${b.pid ? ' người ' + b.pid : ''} – dựng lại hẹn giờ`);
      if (b.kind === 'stale') {
        clearTimeout(this.forfeitTimers.get(b.pid));
        this.forfeitTimers.delete(b.pid);
        continue;
      }
      const room = this.rooms.get(b.code);
      if (!room || !room.active) continue; // một chỗ sửa trước đó trong vòng này đã làm ván kết thúc
      if (b.kind === 'clock') {
        room.clockAt = undefined; // ép scheduleClock hẹn lại (kể cả khi hạn đã qua: hẹn ~0 ms → xử lý hết giờ ngay)
        this.scheduleClock(room);
      } else {
        this.armForfeit(room, b.pid); // đếm lại đủ hạn từ lúc này: người đó vẫn được trọn thời gian quay lại
        this.broadcastRoom(room); // máy khách hiện đếm ngược (offlineLeftMs)
      }
    }
    return bad.length;
  }
}

module.exports = { Liveness, OVERDUE_SLACK_MS };
