# Українська (uk) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add uk` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | Українська – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Ukrainian |
| Chữ viết (ISO 15924) | Cyrl |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | few, many, one, other |
| Intl (ngày giờ, số) | uk-UA |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (đã điền)

| Tiếng Anh | Українська | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" |
| Gomoku / Renju | Ґомоку / Рендзю | tên app "Caro x Gomoku" giữ Latin; trong câu chữ Cyrillic dùng "Ґомоку" |
| X / O (quân) | X / O | giữ nguyên |
| five in a row | п'ять у ряд | "4 у ряд", "5 у ряд" khi nêu số |
| undo | скасувати хід | nút ngắn: "Скасувати хід"; không phải "chơi lại" |
| resign | здатися | |
| draw | нічия | |
| rematch | реванш | |
| tournament / bracket / round | турнір / сітка / раунд | winners / losers bracket: верхня / нижня сітка |
| rating (Elo) | рейтинг (Elo) | |
| puzzle | задача | Puzzle Storm giữ tên Latin |
| room / room code | кімната / код кімнати | |
| match / game | матч / гра | "ván" = гра, "trận" = матч |
| stage | етап | |
| group | група | |
| seed / seeding | посів | |
| bye | вільний тур | |
| walkover / forfeit | технічна перемога / неявка | |
| tie-breaker | додатковий показник (тай-брейк khi là ván phụ) | |
| standings | таблиця / турнірна таблиця | |
| round robin | коло | double = подвійне коло |
| single / double elimination | на вибування / подвійне вибування | |
| Swiss | швейцарська система | |
| grand final | гранд-фінал | |
| check-in | підтвердження участі | |
| organizer / co-organizer | організатор / співорганізатор | |
| club / officer / owner | клуб / офіцер / власник | |
| Team Battle | командна битва | |
| leaderboard | таблиця лідерів | |
| Weekly Cup | Weekly Cup | giữ tên Latin |
| template | шаблон | |
| announcement | оголошення | |
| draft (esports / cờ thẻ) | драфт | |
| pick / ban | пік / бан | |
| lobby | лобі | |
| circuit | цикл | PGC |
| fixtures | календар | |
| Bo3 / Bo5 | Bo3 / Bo5 | giữ nguyên |
| Armageddon | армагеддон | |
| leg / set (darts) | лег / сет | |
| rubber (quần vợt đồng đội) | поєдинок | tie = зустріч |
| par / birdie / eagle | пар / берді / іглі | golf |
| cut (golf) | відсікання | |
| stage race jerseys | жовта / зелена / біла майка, майка в горошок | |
| puzzle rating | рейтинг задач | |
| analysis / accuracy | аналіз / точність | |
| blunder / mistake / inaccuracy | груба помилка / помилка / неточність | |
| engine | рушій | Rapfi giữ nguyên |
| account / log in | обліковий запис / увійти | |
| sign-up / register | реєстрація / зареєструватися | |
| link (đường dẫn) | посилання | |
| notification | сповіщення | |

Văn phong: xưng "ви" (không "ти"); dấu nối ngang " – " có dấu cách; số đếm theo mẫu "Nhãn: {n}" (ví dụ "Гравців: {n}") để khỏi chia số nhiều.
Tên nhân vật máy (Chị Bảy, GOAT, Penaldo…) giữ nguyên Latin như bản tiếng Anh.

## Số nhiều

Ngôn ngữ này có các loại: **few, many, one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/uk/<chủ đề>.js` (nửa A: 43 file xong, 2.319 khoá + core 56 khoá; `i18n_files` còn để rỗng, Claude đổi `all` khi đủ nửa B).
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/uk.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Cyrl thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status uk mt-draft`; có người bản xứ soát trong game thì `reviewed`.
