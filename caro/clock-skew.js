// Bù độ trễ mạng cho đồng hồ hiển thị trong ván online (P6): tin phòng đã đi đường ~nửa RTT từ lúc máy chủ gửi,
// nên đồng hồ máy chủ đã chạy thêm chừng đó. Chỉ ảnh hưởng số hiển thị – máy chủ vẫn quyết định hết giờ.
(function () {
  'use strict';
  const MAX_MS = 1000;
  /** Nửa RTT (ms), kẹp 0…1000; chưa đo được hoặc số lạ (NaN, âm, chuỗi) thì 0. */
  function half(rtt) {
    return typeof rtt === 'number' && Number.isFinite(rtt) && rtt > 0 ? Math.min(rtt / 2, MAX_MS) : 0;
  }
  window.CaroClockSkew = { half, MAX_MS };
})();
