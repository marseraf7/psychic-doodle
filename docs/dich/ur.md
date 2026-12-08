# اردو (ur) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add ur` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | اردو – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Urdu |
| Chữ viết (ISO 15924) | Arab |
| Hướng chữ | **phải sang trái (RTL)** |
| Loại số nhiều (CLDR) | one, other |
| Intl (ngày giờ, số) | ur-PK |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

| Tiếng Anh | اردو | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" |
| Gomoku / Renju | گوموکو / رینجو | |
| X / O (quân) | X / O | giữ nguyên |
| five in a row | ایک قطار میں پانچ | |
| undo | چال واپس لیں | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại" |
| resign | ہار مان لیں | |
| draw | برابر | |
| rematch | دوبارہ کھیلیں | |
| tournament / bracket / round | ٹورنامنٹ / بریکٹ / راؤنڈ | |
| rating (Elo) | ریٹنگ (Elo) | |
| puzzle | پہیلی | tên chế độ "Puzzle Storm" / "Storm" giữ Latin như các ngôn ngữ khác |
| room / room code | کمرہ / کمرے کا کوڈ | |
| club / officer / owner | کلب / عہدیدار / مالک | |
| team / match / stage / seed | ٹیم / میچ / مرحلہ / سیڈ | |
| settings / save / cancel | سیٹنگز / محفوظ کریں / منسوخ کریں | |

Xưng hô: "آپ" (lịch sự). Số: chữ số Latin 0–9; dấu câu Urdu (۔ ، ؛ ؟). Không chèn ký tự điều hướng (LRM/RLM). Tên bot tiếng Việt,
tên giải / thể thức riêng (PGC, LoL MSI, Overwatch League, Fearless…) và từ viết tắt cột bảng (BH, ARO…) giữ Latin.

## Số nhiều

Ngôn ngữ này có các loại: **one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/ur/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/ur.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Kiểm RTL: `E2E_LANG=ur node caro/tests/e2e/rtl-layout.e2e.js` (Claude).
- [ ] Phông theo chữ viết nếu chữ Arab thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status ur mt-draft`; có người bản xứ soát trong game thì `reviewed`.
