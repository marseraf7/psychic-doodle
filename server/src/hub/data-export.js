/*
 * Xuất dữ liệu cá nhân (GDPR Điều 15 / 20, Nghị định 356/2025 Điều 5): người đã đăng nhập bấm "Tải dữ liệu của tôi" → máy chủ
 * trả MỘT tin chứa mọi dữ liệu cá nhân của chính họ.
 *   exportData {} → { t: 'dataExport', data: { format: 'caro-export-1', exportedAt, notes, account, games, … } }
 * Cấu trúc và phần loại trừ (băm mật khẩu / phiên, tin của người khác…): ../store-export.js (EXPORT_COVERS / EXPORT_EXCLUDED).
 *  - Chưa đăng nhập → need_account. Tối đa 1 lần / 10 phút / tài khoản (export_wait) – truy vấn nhiều bảng + vài MB JSON.
 *  - Tin gửi riêng cho kết nối gọi, không phát cho thiết bị khác. Quá ~1,5 MB (dưới ngưỡng MAX_BUFFERED 2 MB của server.js, nếu không kết nối bị ngắt) thì không nhúng ảnh, chỉ ghi đường dẫn, truncated: ['imageFiles'].
 *  - Chỉ tính một lần dùng khi xuất xong (lỗi giữa chừng không mất lượt).
 */
'use strict';
const { E } = require('../msg.js');

const EXPORT_PER_WINDOW = 1; // lần xuất trong mỗi cửa sổ 10 phút (FAIL_WINDOW_MS của limit / fail – core.js)

class DataExport {
  on_exportData(conn) {
    const me = this.requireUser(conn);
    const rules = [['export:' + me.id, EXPORT_PER_WINDOW]];
    try { this.limit(rules); } catch (e) { throw E('export_wait'); } // lỗi riêng, rõ nghĩa hơn "thử sai quá nhiều lần"
    const data = this.store.exportUser(me);
    this.fail(rules); // ghi nhận lần dùng
    conn.send({ t: 'dataExport', data });
  }
}

module.exports = { DataExport };
