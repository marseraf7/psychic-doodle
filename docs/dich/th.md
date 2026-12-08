# ไทย (th) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add th` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | ไทย – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Thai |
| Chữ viết (ISO 15924) | Thai |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | other |
| Intl (ngày giờ, số) | th-TH |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

| Tiếng Anh | ไทย | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" |
| Gomoku / Renju | โกโมคุ / เรนจู | |
| X / O (quân) | X / O | giữ nguyên |
| five in a row | ห้าตัวเรียง | |
| undo | ย้อนตา | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại" |
| resign | ยอมแพ้ | |
| draw | เสมอ | |
| rematch | เล่นอีกตา | |
| tournament / bracket / round | ทัวร์นาเมนต์ / สายการแข่งขัน / รอบ | stage (giai đoạn) = ช่วง; seed = มือวาง; match = แมตช์ |
| rating (Elo) | เรตติ้ง (Elo) | |
| puzzle | โจทย์ | |
| room / room code | ห้อง / รหัสห้อง | |

## Số nhiều

Ngôn ngữ này có các loại: **other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên. Xưng "คุณ", trung tính (không ครับ/ค่ะ); nhãn nút ngắn; tên bot / tên giải giữ nguyên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/th/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/th.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Thai thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status th mt-draft`; có người bản xứ soát trong game thì `reviewed`.
