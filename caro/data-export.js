/*
 * Tải dữ liệu cá nhân (GDPR Điều 15 / 20, Nghị định 356/2025 Điều 5): nút "Tải dữ liệu của tôi" trong Cài đặt tài khoản →
 * máy chủ gửi `dataExport` (server/src/hub/data-export.js: hồ sơ, ván, bạn bè, tin nhắn bạn gửi, nội dung bạn tạo, thiết bị…)
 * → lưu thành tệp JSON. App điện thoại: mở bảng chia sẻ của hệ thống (CaroNative.shareFile); trình duyệt: tải tệp.
 * API: không có (chỉ gắn nút và lắng nghe tin).
 */
(function () {
  'use strict';
  const N = window.CaroOnline;
  if (!N) return;
  const T = window.I18N.t;
  const $ = (id) => document.getElementById(id);
  const btn = $('data-export-btn');
  if (!btn) return;
  let wait = null; // hẹn giờ mở lại nút khi máy chủ không trả lời

  const idle = () => { clearTimeout(wait); wait = null; btn.disabled = false; };
  /** Chuỗi UTF-8 → base64 (cho CaroNative.shareFile). */
  function b64(text) {
    const bytes = new TextEncoder().encode(text);
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }

  /** Lưu tệp; trả true nếu đã giao cho hệ thống (không biết người dùng có lưu thật hay không). */
  async function save(name, text) {
    const native = window.CaroNative;
    if (native && native.shareFile) {
      try { await native.shareFile(name, b64(text), T('app_title')); return true; } catch (e) { if (/cancel/i.test(String(e && e.message))) return true; }
    }
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      return true;
    } catch (e) { return false; } // trình duyệt trong app (Zalo, Messenger…) có thể chặn tải tệp
  }

  N.on('dataExport', async (m) => {
    idle();
    const data = m.data || {};
    const user = String((data.account && data.account.username) || 'user').replace(/[^\w.-]/g, '_');
    const name = `caro-data-${user}-${new Date().toISOString().slice(0, 10)}.json`;
    if (await save(name, JSON.stringify(data, null, 2))) N.toast(T('data_export_done'));
    else window.CaroConfirm.info(T('data_export_failed'));
  });
  N.on('error', (m) => { if (m.ctx === 'exportData') idle(); }); // bị từ chối (vừa tải xong) – lỗi do online.js báo

  btn.onclick = () => {
    if (btn.disabled) return;
    btn.disabled = true;
    wait = setTimeout(idle, 30000);
    if (!N.send({ t: 'exportData' })) idle();
  };
})();
