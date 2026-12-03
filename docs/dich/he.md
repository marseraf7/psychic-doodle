# עברית (he) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add he` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | עברית – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Hebrew |
| Chữ viết (ISO 15924) | Hebr |
| Hướng chữ | **phải sang trái (RTL)** |
| Loại số nhiều (CLDR) | one, two, other |
| Intl (ngày giờ, số) | he-IL |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

| Tiếng Anh | עברית | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" |
| Gomoku / Renju | גומוקו / רנג'ו | dấu nháy ' (geresh) viết bằng ký tự ASCII ' |
| X / O (quân) | X / O | giữ nguyên |
| five in a row | חמש ברצף | "חמישייה" khi nói về một hàng năm quân |
| undo | ביטול מהלך | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại"; nút ngắn: "ביטול מהלך" |
| resign | להיכנע | nút / động từ nguyên mẫu; câu kể: "נכנע" |
| draw | תיקו | |
| rematch | משחק חוזר | |
| tournament / bracket / round | טורניר / עץ משחקים / סבב | "עץ" khi chỗ hẹp; vòng bảng = "בית" (nhóm) |
| rating (Elo) | דירוג (Elo) | giữ "Elo" chữ Latin |
| puzzle | חידה | số nhiều: חידות |
| room / room code | חדר / קוד חדר | |
| club | מועדון | |
| officer (câu lạc bộ) | נושא תפקיד | |
| check-in | צ'ק-אין | |
| seed / seeding | זרע / זריעה | |
| round robin | סבב | "סבב כפול" = lượt đi lượt về |
| knockout | הדחה | "הדחה ישירה" = loại trực tiếp |
| Swiss | שוויצרי | |
| Best of N (Bo) | עד N (Bo giữ Latin: Bo3) | |
| tie-break | שובר שוויון | |
| time control | בקרת זמן | |
| stage | שלב | |
| repechage | רפשאז' | |
| leaderboard / standings | טבלת מובילים / טבלת דירוג | |
| bye | מעבר חופשי | |
| walkover | ניצחון טכני | |
| score / points | תוצאה / נקודות | |
| Storm (Puzzle Storm) | Puzzle Storm | giữ tên riêng |
| tên nhân vật máy, tên khai cuộc | giữ như bản tiếng Anh | Chị Bảy, GOAT, UEFAlona… |

## Ghi chú RTL

- Chỉ dịch chữ; **không** chèn ký tự điều hướng (LRM / RLM / U+202A–E); bố cục do CSS (`<html dir="rtl">`, thuộc tính logic).
- Chữ Latin / số trong câu Hebrew (Caro, Elo, Bo3, 4:12:33, `{n}`) để nguyên; trình duyệt tự xếp theo thuật toán Unicode bidi.
- Mũi tên trong chuỗi: đã đảo hướng cho RTL ("→ עונה {n}" = trước, "עונה {n} ←" = sau; "המנצח ← {x}").
- Dấu câu Hebrew dùng dấu ASCII (`.`, `,`, `:`, `"`, `'`); viết tắt dùng geresh ASCII (שנ', דק', שע').
- Mẫu người dùng gõ (`ot_teams_hint`, `ot_seed_hint_*`, `gt_paste_hint`): giữ ký tự phân tách `|`, `:`, `>` nguyên; ví dụ tên viết bằng Hebrew.
- Giới tính: dùng ngôi hai giống đực / dạng trung tính (phổ biến trong giao diện); câu hỏi đa số dùng dạng số nhiều lịch sự ("בחרו", "הזינו") để tránh chia giống.

## Số nhiều

Ngôn ngữ này có các loại: **one, two, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/he/<chủ đề>.js` (nửa A: 43 file, 2319 khoá; nửa B: agent khác; `core.js` đã dịch – còn đổi `i18n_files` thành `'all'`).
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/he.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Kiểm RTL: `E2E_LANG=he node caro/tests/e2e/rtl-layout.e2e.js` (Claude).
- [ ] Phông theo chữ viết nếu chữ Hebr thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status he mt-draft`; có người bản xứ soát trong game thì `reviewed`.
