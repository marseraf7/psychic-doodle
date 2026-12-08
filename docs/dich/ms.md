# Melayu (ms) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add ms` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | Melayu – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Malay |
| Chữ viết (ISO 15924) | Latn |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | other |
| Intl (ngày giờ, số) | ms-MY |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

| Tiếng Anh | Melayu | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" |
| Gomoku / Renju | Gomoku / Renju | giữ nguyên |
| X / O (quân) | X / O | giữ nguyên |
| five in a row | lima sebaris | luật: "4 sebaris", "Lima sebaris" |
| undo | buat asal langkah | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại"; nút ngắn: "Buat asal" |
| resign | menyerah | |
| draw | seri | |
| rematch | main semula | |
| tournament / bracket / round | kejohanan / carta / pusingan | stage = peringkat; seed = pilihan; check-in = daftar masuk; knockout = kalah mati |
| rating (Elo) | penarafan (Elo) | rated = berpenarafan |
| puzzle | teka-teki | streak = rentetan |
| room / room code | bilik / kod bilik | |

## Số nhiều

Ngôn ngữ này có các loại: **other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên. Xưng "anda" (không "kamu"); dùng từ Malaysia, không dùng từ Indonesia (tetapan – không "pengaturan", pelayar – không "peramban", kemas kini – không "perbarui").
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/ms/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/ms.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Latn thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status ms mt-draft`; có người bản xứ soát trong game thì `reviewed`.
