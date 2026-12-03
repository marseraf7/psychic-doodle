/*
 * Gắn cờ nội dung công khai có từ khoá cá cược / tiền thật (A10 – điều khoản cấm cá cược, Apple 5.3 / Google Play gambling).
 * KHÔNG chặn lưu (từ khoá dễ khớp nhầm): chỉ tạo một báo cáo TỰ ĐỘNG (người gửi 'system', lý do 'other', ghi chú bắt đầu bằng 'auto:')
 * vào hàng đợi quản trị (reports-admin.js) để người xem quyết định bỏ qua / gỡ / khoá. Danh sách từ khoá: ../moderation.js (moneyHits).
 * Gọi sau khi LƯU: this.moneyFlag(kind, ref, ownerUid, ...các chuỗi công khai).
 */
'use strict';
const { moneyHits } = require('../moderation.js');
const { plainRich } = require('./shared.js');

class MoneyFlag {
  moneyFlag(kind, ref, owner, ...texts) {
    const hits = moneyHits(...texts.map((t) => plainRich(t, 4000)));
    if (!hits.length) return;
    const note = ('auto: money keyword: ' + hits.join(', ')).slice(0, 300);
    if (this.store.modHasOpen('system', kind, ref) || this.store.modHasAuto(kind, ref, note)) return;
    this.store.modAddReport({ reporter: 'system', kind, ref, target: owner || '', reason: 'other', note, context: '', evidence: null });
    this.notifyAdmins();
  }
}

module.exports = { MoneyFlag };
