# தமிழ் (ta) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add ta` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | தமிழ் – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Tamil |
| Chữ viết (ISO 15924) | Taml |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | one, other |
| Intl (ngày giờ, số) | ta-IN |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

| Tiếng Anh | தமிழ் | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" |
| Gomoku / Renju | கோமோகு / ரென்ஜு | tên app "Caro x Gomoku" giữ Latin |
| X / O (quân) | X / O | giữ nguyên |
| five in a row | ஒரே வரிசையில் ஐந்து | |
| undo | நகர்வைத் திரும்பப் பெறு | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại"; nút ngắn: திரும்பப் பெறு |
| resign | தோல்வியை ஏற்கவும் | |
| draw | சமநிலை | |
| rematch | மீண்டும் விளையாடு | |
| tournament / bracket / round | போட்டித் தொடர் / அட்டவணை / சுற்று | match = போட்டி, game = ஆட்டம், stage = கட்டம், seed = தரநிலை, group = குழு |
| rating (Elo) | தரவரிசை (Elo) | |
| puzzle | புதிர் | Puzzle Storm = புதிர் புயல் |
| room / room code | அறை / அறைக் குறியீடு | club = கழகம், officer = அதிகாரி, check-in = வருகை உறுதி |

## Số nhiều

Ngôn ngữ này có các loại: **one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/ta/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/ta.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Taml thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status ta mt-draft`; có người bản xứ soát trong game thì `reviewed`.
