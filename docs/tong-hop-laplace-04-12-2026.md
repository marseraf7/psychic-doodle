# Tổng hợp tài liệu Laplace / Muse 03–04/12/2026 → việc tiếp theo

Nguồn (Minh gửi 04/12/2026): `bao-cao_1.md` (header, ZAP, dung lượng, dịch), `bao-cao_2.md` (review UI/UX, kèm 15 ảnh chụp
trong `caro-unslop-review-20261203.zip`), `KE-HOACH-TRANG-GIOI-THIEU-VA-VIDEO-QUANG-BA-CARO-04-12-2026.md` và bản HTML nghiên cứu
trang giới thiệu + video. Subagent đã đối chiếu từng mục với code ở HEAD `bdbdbbf` (chỉ đọc). Tệp này ghi kết quả và việc đã làm
trong cùng đợt.

## 1. Đã làm trong đợt này

| Việc | Ở đâu |
|---|---|
| Trang giới thiệu riêng: hero + bàn cờ chơi thử, cách chơi 3 bước, 6 thẻ tính năng, video, tải về theo hệ điều hành, FAQ 6 câu | `caro/about.html`, `about.js`, `about-board.js`, `about.css` |
| 8 ngôn ngữ đang hiện (vi, en, ru, zh, zh-Hant, ja, ko, cs); ngôn ngữ ẩn rơi về en | `caro/about-i18n-a.js`, `-b.js` |
| JSON-LD VideoGame + FAQPage + BreadcrumbList, ảnh OG 1200×630 có chữ + logo, có trong sitemap kèm hreflang | `about.html`, `caro/promo/og-*.png`, `server/src/seo.js` |
| Số người online thật (`/api/stats`), không có máy chủ thì ẩn (không hiện số giả) | `about.js` |
| Phát hành bản cài: tag `v*` → dựng APK + Windows (exe, msi) + macOS (dmg) + Linux (AppImage, deb, rpm) → GitHub Release, tên file cố định, có SHA256SUMS | `.github/workflows/release.yml`, `.github/scripts/release-files.js`, `server/src/release.js` |
| `/api/release`: máy chủ hỏi GitHub, giữ 10 phút; trang tự hiện phiên bản + dung lượng, chưa có bản thì báo "đang chuẩn bị" | `server/src/release.js`, `server/src/web.js` |
| Trailer 16:9 (43 s) + bản dọc 9:16 (28 s), vi + en, dựng từ ảnh chụp ván thật trên máy chủ tại chỗ | `tools/promo/` (xem `tools/promo/README.md`) |
| Máy chủ trả `Range` (206) cho file tĩnh: Safari / iOS mới phát được video | `server/src/static-file.js` |

Số liệu dùng trong trang và video đều đã kiểm lại với code (bảng ở mục 4). Không dùng: "nhất", số người dùng, NNUE luật Việt,
"~2700" như Elo chính thức, es/pt/fr/de và 13 ngôn ngữ ẩn, "không bán vật phẩm" (chờ Minh xác nhận).

## 2. Việc còn lại (theo ưu tiên)

**Nặng (Critical)**
1. **Thanh điều hướng cắt chữ ở 1280px khi chưa đăng nhập** (vi/de/fr/pt): `caro/topbar.css:67,79-91`, `caro/shell.css:254-260`.
   Luật thu gọn ô tìm chỉ áp tới 1279px. → **Cần Minh chọn hướng** (mục 3). Ảnh trang chủ trong video đang chụp ở 1600px để né lỗi này.
2. **Khoá phóng to** `caro/index.html:5` (`maximum-scale=1, user-scalable=no`). Bỏ được vì bàn cờ đã có `touch-action: none`;
   kèm ô nhập 16px trên điện thoại để iOS không tự phóng. Phải kiểm trên iOS + Zalo (giao Laplace, mục 5).

**Thấy rõ (Noticeable)**
3. 12 mẫu bàn cờ thêm có lưới < 3:1 (`caro/style.css:99-110`; mảnh 1,36–1,65, đậm 2,02–2,58).
4. Placeholder ô tìm bị cắt ở de/es/fr/pt (`caro/i18n/{de,es,fr,pt}/topbar.js`, `ps_placeholder`).
5. Nút Back của trình duyệt thoát khỏi web: điều hướng chính chỉ dùng `replaceState` (chỉ `otour.js` có `pushState`).
6. Chấm trạng thái kết nối trên điện thoại chỉ khác màu, chưa có `aria-label` (`caro/shell.css:49`, `style-online.css:107-110`).
7. Emoji đứng thay icon: `match.js:161`, `gamex.js:126`, `online-friends.js:83,141,153,158,170`, `online-auth.js:38,48`.

**Nhẹ (Minor)**
8. Lưới mảnh bàn mặc định chế độ tối 3,20:1 (`style.css:118`).
9. "plays a {style} style" → "a Attacker" (`i18n-shell.js:106`).
10. Thẻ máy ở Trang chủ không có ảnh đại diện (`home.js:59-60`; bộ chọn máy đã có).
11. Khung chờ vùng đăng nhập mờ trên nền tối (`topbar.css:28-29`).
12. Nhãn tab in hoa giãn chữ (`shell.css`, `.tabbar > button`).
13. HSTS chưa `includeSubDomains`, local 180 ngày (`server/src/web.js:68`) – chờ sau khi đổi tên miền.

## 3. Cần Minh quyết

- **Header 1280px**: (a) kéo luật thu gọn ô tìm lên ~1440px, (b) đưa "Đăng nhập" vào "Xem thêm", hoặc (c) rút ngắn nhãn tab.
  Gợi ý: (a) – ít đổi nhất, không đổi chữ ở 21 ngôn ngữ.
- **"Đi lại" → "Hoàn tác"?** Trong game Việt "đi lại" thường hiểu là xin đi lại nước; giữ hay đổi?
- **Hiện toạ độ bàn cờ** trong ván thường (`caro/a11y-coords.js`) hay chỉ ở chế độ hỗ trợ?
- **Bật es/pt/fr/de** (đang `hidden`)? Nên sửa header + placeholder (mục 2.1, 2.4) trước.
- **Đo lường phễu** cho trang giới thiệu: đụng tuyên bố "không quảng cáo / analytics" (`caro/README.md:31`). Không đo, hoặc chỉ
  đếm phía máy chủ (không cookie)?
- **Headline**: trang đang dùng A ("Cờ caro online — chơi ngay, không cần cài đặt."). Muốn thử B/C?
- **Nhạc cho video**: video không có nhạc; cần chọn bài có license thương mại (vd. YouTube Audio Library) trước khi chạy quảng cáo.
- **Ký số bản cài**: APK ký cần Secrets `CARO_KEYSTORE_*`; Windows (chứng chỉ code signing) và macOS (Apple Developer, notarize)
  tốn phí – chưa có thì người dùng sẽ thấy cảnh báo SmartScreen / Gatekeeper (trang đã ghi cách mở).

## 4. Số liệu đã kiểm với code

| Số liệu | Nguồn |
|---|---|
| 31 đối thủ máy (6 mức ~600–~2350 × 5 lối đánh + BOAT ~2700) | `caro/bots.js` |
| 363 câu đố (239 VCT + 124 VCF) | `caro/puzzles.json` |
| 4 luật vn / free / std / renju, có Swap2 | `caro/rules.js` |
| 11 kiểu đồng hồ, giới hạn mỗi nước 10–60 s | `caro/timectl.js` |
| Chơi theo lượt 1/2/3/5/7 ngày mỗi nước | `caro/corr.js` |
| Glicko-2, 5 bảng xếp hạng, điểm đầu 1200 | `server/src/rating.js` |
| Bù trễ 250 ms – 1 s mỗi nước, tối đa 10% ván | `server/src/lag.js` |
| Giải: vòng tròn, loại trực tiếp, nhánh thắng–thua, Thuỵ Sĩ, vòng bảng, Arena, đồng đội, giải tuần tự động; tối đa 512 người | `server/src/hub/stages-*.js`, `tournaments.js`, `weekly-cup.js` |
| 29 bộ môn ở giải offline | `caro/otour-sports.js` |

## 5. Giao Laplace (máy thật)

Hướng dẫn chi tiết + mẫu báo cáo: `docs/laplace-kiem-ban-cai-va-trang-gioi-thieu-04-12-2026.md`.
