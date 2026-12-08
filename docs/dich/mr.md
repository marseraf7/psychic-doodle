# मराठी (mr) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add mr` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | मराठी – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Marathi |
| Chữ viết (ISO 15924) | Deva |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | one, other |
| Intl (ngày giờ, số) | mr-IN |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

| Tiếng Anh | मराठी | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" |
| Gomoku / Renju | गोमोकू / रेन्जू (trong câu thường giữ Latin: Gomoku, Renju) | |
| X / O (quân) | X / O | giữ nguyên |
| five in a row | एका ओळीत पाच | |
| undo | चाल मागे घ्या (nút ngắn: मागे घ्या) | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại" |
| resign | हार माना / हार मानली | |
| draw | बरोबरी | |
| rematch | पुन्हा खेळा | |
| tournament / bracket / round | स्पर्धा / वेळापत्रक / फेरी | match = सामना, game = डाव, team = संघ, seed = मानांकन, standings = गुणतालिका, playoffs = प्लेऑफ |
| rating (Elo) | रेटिंग (Elo) | |
| puzzle | कोडे (số nhiều: कोडी) | |
| room / room code | खोली / खोली कोड | club = क्लब, officer = पदाधिकारी, owner = मालक |

## Số nhiều

Ngôn ngữ này có các loại: **one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên. Xưng "तुम्ही" (lịch sự); động từ mệnh lệnh -आ (खेळा, निवडा, टॅप करा); không chép tiếng Hindi.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/mr/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/mr.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Deva thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status mr mt-draft`; có người bản xứ soát trong game thì `reviewed`.
