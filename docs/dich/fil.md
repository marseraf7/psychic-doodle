# Filipino (fil) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add fil` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | Filipino – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Filipino |
| Chữ viết (ISO 15924) | Latn |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | one, other |
| Intl (ngày giờ, số) | fil-PH |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

| Tiếng Anh | Filipino | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" |
| Gomoku / Renju | Gomoku / Renju | giữ nguyên |
| X / O (quân) | X / O | giữ nguyên |
| five in a row | lima nang sunod-sunod | luật Caro: "4 na sunod-sunod", "5 na sunod-sunod" |
| undo | bawiin ang tira (nút: Bawiin) | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại" |
| resign | sumuko | "Sumuko si {name}" |
| draw | tabla | |
| rematch | rematch | mượn tiếng Anh, người dùng quen |
| tournament / bracket / round | torneo / bracket / round | stage = yugto; match = laban; game = laro; team = koponan |
| rating (Elo) | rating (Elo) | rank = ranggo |
| puzzle | palaisipan | tên chế độ "Puzzle Storm" giữ nguyên |
| room / room code | kuwarto / code ng kuwarto | invite code = code ng imbitasyon |
| move (nước đi) | tira | "Ikaw na ang titira", "{p} ang titira" |
| club / officer / owner / member | club / opisyal / may-ari / miyembro | |
| settings | Mga setting | |
| player / opponent | manlalaro / kalaban | |

Văn phong: Filipino (Tagalog) tự nhiên như app ở Philippines, xưng "ka / mo / ikaw"; mượn tiếng Anh khi người dùng quen hơn
(online, link, account, password, check-in, seed, bracket, draft…) nhưng tránh để chuỗi giống hệt bản tiếng Anh. Thuật ngữ
thể thao / esports chuyên biệt (Buchholz, Armageddon, Stableford, Fearless…) giữ nguyên. Tên mục khớp trang chính sách riêng tư
bản fil: "Online → Account → Burahin ang account", "I-download ang aking data", "Kasaysayan sa device na ito", "Mga device".

## Số nhiều

Ngôn ngữ này có các loại: **one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/fil/<chủ đề>.js` (bản dịch máy / AI, chưa có người bản xứ soát); chuỗi lõi `core.js`.
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/fil.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Latn thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status fil mt-draft`; có người bản xứ soát trong game thì `reviewed`.
