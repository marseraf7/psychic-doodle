# বাংলা (bn) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add bn` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | বাংলা – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Bangla |
| Chữ viết (ISO 15924) | Beng |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | one, other |
| Intl (ngày giờ, số) | bn-BD |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

| Tiếng Anh | বাংলা | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" |
| Gomoku / Renju | গোমোকু / Renju | tên app "Caro x Gomoku" giữ Latin; tên luật Renju giữ Latin |
| X / O (quân) | X / O | giữ nguyên |
| five in a row | এক সারিতে পাঁচ | |
| undo | চাল ফেরত | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại" |
| resign | হার মানুন | trạng thái: "হার মেনেছে" |
| draw | ড্র | |
| rematch | আবার খেলুন | |
| tournament / bracket / round | টুর্নামেন্ট / ব্র্যাকেট / রাউন্ড | stage = পর্ব; match = ম্যাচ; game (ván) = খেলা |
| rating (Elo) | রেটিং (Elo) | |
| puzzle | ধাঁধা | "Puzzle Storm" giữ tên riêng |
| room / room code | রুম / রুম কোড | |

## Số nhiều

Ngôn ngữ này có các loại: **one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên. Xưng "আপনি"; số dùng chữ số Latin 0–9 (giống biến {n}); câu kết thúc bằng "।".
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/bn/<chủ đề>.js` (+ `core.js`); thêm tên chủ đề vào `i18n_files` của `core.js`.
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/bn.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Beng thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status bn mt-draft`; có người bản xứ soát trong game thì `reviewed`.
