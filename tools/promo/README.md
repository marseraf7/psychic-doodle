# Video / ảnh quảng cáo

Dựng lại toàn bộ từ ảnh chụp game thật, không cần phần mềm dựng phim:

```bash
node tools/promo/shots.js    # 1. chụp màn hình thật (máy chủ chạy tại chỗ, ván thật giữa 2 tài khoản thử) → out/shots/
node tools/promo/render.js   # 2. dựng video (Playwright chụp từng khung hình → ffmpeg)
```

Kết quả:

| File | Dùng cho |
|---|---|
| `caro/promo/trailer-{vi,en}.mp4` (1280×720, 43 s, ~1–2 MB) | video trong trang giới thiệu (`about.html`) – có commit |
| `caro/promo/poster-{vi,en}.jpg` | ảnh chờ của video |
| `caro/promo/og-{vi,en}.png` (1200×630) | ảnh xem trước khi chia sẻ link |
| `out/ad-{vi,en}-1920x1080.mp4` | quảng cáo ngang (YouTube, Facebook) – không commit |
| `out/ad-{vi,en}-1080x1920.mp4` (28 s) | quảng cáo dọc (TikTok, Reels, Shorts) – không commit |

- Sửa chữ / thứ tự cảnh: `trailer.js` (bảng `TX`, bảng thời gian `T`). Xem nhanh: mở `trailer.html?lang=vi&fmt=wide` trong trình duyệt,
  gọi `renderAt(giây)` ở console.
- Video **không có nhạc**. Thêm nhạc có license thương mại trước khi chạy quảng cáo, ví dụ:
  `ffmpeg -i out/ad-vi-1080x1920.mp4 -i nhac.mp3 -c:v copy -c:a aac -shortest out/ad-vi-nhac.mp4`
- Chỉ chạy một ngôn ngữ: `PROMO_ONLY=en node tools/promo/render.js`.
- Số liệu trong chữ đã kiểm với code (xem `docs/tong-hop-laplace-04-12-2026.md`, mục 4). Đổi tính năng thì sửa lại chữ.
