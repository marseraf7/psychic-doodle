/*
 * Báo cáo nội dung + xử lý của quản trị viên – lưu trữ (A4 trong docs/phap-ly-tuan-thu-02-12-2026.md; giao thức: docs/bao-cao-noi-dung.md).
 * Trộn vào Store.prototype (store.js). Chỉ là bảng + truy vấn; luật nghiệp vụ nằm ở hub/reports.js.
 *   reports          – (store-schema.js) báo cáo người cũ + cột mới: kind, ref, note, status ('open' | 'dismissed' | 'actioned'),
 *                      resolved_at, resolved_by, action. `target` = id tài khoản CHỦ nội dung (kind 'user': người bị báo cáo).
 *   report_evidence  – bản chụp nội dung lúc báo cáo nghiêm trọng (illegal / minor_safety / sexual): ảnh (byte + loại) hoặc văn bản
 *                      (UTF-8, loại 'text/plain'). Dismiss → xoá. Ẩn / khoá → GIỮ (nghĩa vụ báo cáo cơ quan chức năng), dọn sau
 *                      EVIDENCE_KEEP_MS. KHÔNG nằm trong bản xuất dữ liệu cá nhân của người bị báo cáo; deleteUser chỉ ẩn danh người GỬI
 *                      báo cáo có bằng chứng (modReporterGone) chứ không xoá bằng chứng.
 *   moderation_log   – nhật ký mọi hành động của quản trị viên (cả dismiss); giữ LOG_KEEP_MS.
 */
'use strict';

const EVIDENCE_KEEP_MS = 180 * 24 * 3600 * 1000; // 180 ngày
const LOG_KEEP_MS = 365 * 24 * 3600 * 1000; // 12 tháng
const PRUNE_EVERY_MS = 24 * 3600 * 1000; // dọn mỗi ngày một lần (gắn vào hub.sweep chạy mỗi phút)
const SERIOUS_SQL = "('illegal', 'minor_safety', 'sexual')";
const row = (r) => (r ? { ...r } : null); // node:sqlite trả về đối tượng không có prototype

class ModerationStore {
  /** Thêm một báo cáo (+ bằng chứng nếu có) trong một giao dịch. Trả về id báo cáo. */
  modAddReport({ reporter, kind, ref, target, reason, note, context, evidence }) {
    const now = Date.now();
    this.db.exec('BEGIN');
    try {
      const { lastInsertRowid } = this.db.prepare(`INSERT INTO reports (reporter, target, reason, context, created, kind, ref, note, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open')`)
        .run(reporter, target || '', String(reason).slice(0, 40), String(context || '').slice(0, 2000), now, kind, ref || '', String(note || '').slice(0, 300));
      const id = Number(lastInsertRowid);
      if (evidence) this.db.prepare('INSERT INTO report_evidence (report_id, type, data, at) VALUES (?, ?, ?, ?)').run(id, evidence.type, evidence.data, now);
      this.db.exec('COMMIT');
      return id;
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
  }

  /** Người này còn báo cáo ĐANG MỞ cho cùng (kind, ref) không (báo cáo cũ chưa có ref thì so theo target). */
  modHasOpen(reporter, kind, ref) {
    return !!this.db.prepare(`SELECT 1 FROM reports WHERE reporter = ? AND COALESCE(kind, 'user') = ? AND COALESCE(status, 'open') = 'open'
      AND COALESCE(NULLIF(ref, ''), target) = ? LIMIT 1`).get(reporter, kind, ref);
  }

  /** Đã có báo cáo TỰ ĐỘNG (người gửi 'system') cùng đối tượng + cùng ghi chú chưa (mọi trạng thái): không gắn cờ lặp lại sau khi quản trị bỏ qua. */
  modHasAuto(kind, ref, note) {
    return !!this.db.prepare(`SELECT 1 FROM reports WHERE reporter = 'system' AND COALESCE(kind, 'user') = ? AND ref = ? AND note = ? LIMIT 1`).get(kind, ref, String(note).slice(0, 300));
  }

  modReport(id) {
    return row(this.db.prepare('SELECT * FROM reports WHERE id = ?').get(id));
  }

  /** Hàng đợi: 'open' (chỉ đang mở) hoặc 'all'. Đang mở trước, nghiêm trọng trước, rồi mới nhất trước. */
  modReports(status = 'open', limit = 200) {
    const open = status !== 'all';
    return this.db.prepare(`SELECT * FROM reports WHERE (? = 0 OR COALESCE(status, 'open') = 'open')
      ORDER BY (COALESCE(status, 'open') = 'open') DESC, (reason IN ${SERIOUS_SQL}) DESC, id DESC LIMIT ?`).all(open ? 1 : 0, limit).map(row);
  }

  modOpenCount() {
    return this.db.prepare("SELECT COUNT(*) AS n FROM reports WHERE status = 'open'").get().n; // cột thêm sau: dòng cũ đọc ra mặc định 'open'
  }

  /** Đánh dấu một báo cáo đã xử lý. */
  modResolve(id, status, by, action, at = Date.now()) {
    return Number(this.db.prepare('UPDATE reports SET status = ?, resolved_by = ?, resolved_at = ?, action = ? WHERE id = ?').run(status, by, at, action, id).changes) > 0;
  }

  /** Các báo cáo đang mở KHÁC của cùng (kind, ref) → cùng trạng thái. Trả về id đã đổi. */
  modResolveSame(kind, ref, exceptId, status, by, action, at = Date.now()) {
    const ids = this.db.prepare(`SELECT id FROM reports WHERE COALESCE(kind, 'user') = ? AND COALESCE(NULLIF(ref, ''), target) = ?
      AND COALESCE(status, 'open') = 'open' AND id <> ?`).all(kind, ref, exceptId).map((r) => r.id);
    for (const id of ids) this.modResolve(id, status, by, action, at);
    return ids;
  }

  // ------------------------------------------------------------ Bằng chứng
  modEvidence(reportId) {
    const r = this.db.prepare('SELECT type, data, at FROM report_evidence WHERE report_id = ?').get(reportId);
    return r ? { type: r.type, buf: Buffer.from(r.data), at: r.at } : null;
  }

  modEvidenceDrop(reportId) {
    this.db.prepare('DELETE FROM report_evidence WHERE report_id = ?').run(reportId);
  }

  // ------------------------------------------------------------ Nhật ký
  modLog({ at = Date.now(), admin, action, kind, ref, targetUid, reason, reportId }) {
    this.db.prepare('INSERT INTO moderation_log (at, admin, action, kind, ref, target_uid, reason, report_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(at, admin, action, kind || '', ref || '', targetUid || '', String(reason || '').slice(0, 300), reportId == null ? null : reportId);
  }

  modLogList(limit = 50) {
    return this.db.prepare('SELECT * FROM moderation_log ORDER BY id DESC LIMIT ?').all(limit).map(row);
  }

  // ------------------------------------------------------------ Ảnh tải lên (bảng tour_imgs – hub/tour-img.js)
  /** Ảnh theo mã: { uid, type, buf } hoặc null. */
  modImage(id) {
    const r = this.db.prepare('SELECT uid, type, data FROM tour_imgs WHERE id = ?').get(String(id));
    return r ? { uid: r.uid, type: r.type, buf: Buffer.from(r.data) } : null;
  }

  /** Xoá ảnh (ảnh trong mô tả thành 404). Trả về true nếu có ảnh. */
  modImageDrop(id) {
    return Number(this.db.prepare('DELETE FROM tour_imgs WHERE id = ?').run(String(id)).changes) > 0;
  }

  // ------------------------------------------------------------ Dọn dẹp + xoá tài khoản
  /** Dọn bằng chứng quá 180 ngày và nhật ký quá 12 tháng; chạy thật mỗi ngày một lần (hub.sweep gọi mỗi phút). Trả về số dòng đã xoá. */
  modPrune(now = Date.now(), force = false) {
    if (!force && now - (this.modPrunedAt || 0) < PRUNE_EVERY_MS) return 0;
    this.modPrunedAt = now;
    const a = this.db.prepare('DELETE FROM report_evidence WHERE at < ?').run(now - EVIDENCE_KEEP_MS).changes;
    const b = this.db.prepare('DELETE FROM moderation_log WHERE at < ?').run(now - LOG_KEEP_MS).changes;
    return Number(a) + Number(b);
  }

  /**
   * Tài khoản người GỬI báo cáo bị xoá (Store.deleteUser): báo cáo có bằng chứng giữ lại nhưng bỏ danh tính người gửi
   * (bằng chứng ảnh / nội dung bất hợp pháp không được mất theo tài khoản); các báo cáo còn lại xoá như trước.
   */
  modReporterGone(uid) {
    this.db.prepare("UPDATE reports SET reporter = '' WHERE reporter = ? AND id IN (SELECT report_id FROM report_evidence)").run(uid);
    this.db.prepare('DELETE FROM reports WHERE reporter = ?').run(uid);
  }
}

module.exports = { ModerationStore, EVIDENCE_KEEP_MS, LOG_KEEP_MS };
