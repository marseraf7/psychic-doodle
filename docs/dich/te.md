# తెలుగు (te) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add te` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | తెలుగు – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Telugu |
| Chữ viết (ISO 15924) | Telu |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | one, other |
| Intl (ngày giờ, số) | te-IN |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

| Tiếng Anh | తెలుగు | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" |
| Gomoku / Renju | గోమోకు / Renju | trong câu giữ "Gomoku" Latin khi đi với tên app; og/server dùng గోమోకు |
| X / O (quân) | X / O | giữ nguyên |
| five in a row | వరుసగా ఐదు | |
| undo | ఎత్తు వెనక్కి | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại"; "ఎత్తు" = nước đi |
| resign | ఓటమి ఒప్పుకో | câu: "ఓటమి ఒప్పుకున్నారు" |
| draw | డ్రా | |
| rematch | మళ్లీ ఆడు | |
| tournament / bracket / round | టోర్నమెంట్ / బ్రాకెట్ / రౌండ్ | stage: దశ; group: గ్రూప్; seed: సీడ్; bye: బై; standings: స్థానాల పట్టిక; tie-break: టై-బ్రేక్ |
| rating (Elo) | రేటింగ్ (Elo) | |
| puzzle | పజిల్ | |
| room / room code | గది / గది కోడ్ | |

## Số nhiều

Ngôn ngữ này có các loại: **one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên. Xưng "మీరు" (lịch sự); nhãn nút ngắn; số nhiều theo mẫu "Nhãn: {n}".
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/te/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/te.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Telu thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status te mt-draft`; có người bản xứ soát trong game thì `reviewed`.
