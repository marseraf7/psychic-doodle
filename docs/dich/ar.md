# العربية (ar) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add ar` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | العربية – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Arabic |
| Chữ viết (ISO 15924) | Arab |
| Hướng chữ | **phải sang trái (RTL)** |
| Loại số nhiều (CLDR) | few, many, one, two, zero, other |
| Intl (ngày giờ, số) | ar-AE |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

Văn phong: tiếng Ả Rập hiện đại chuẩn (MSA), dễ hiểu cho cả thế giới Ả Rập, tránh phương ngữ. Nút và nhãn dùng danh từ chỉ
hành động (حفظ، إلغاء، إنشاء بطولة); khi cần mệnh lệnh thì dùng số ít giống đực chuẩn (اختر، أدخل) – trung tính về giới. Chữ số
Latinh 0-9 (Intl ar-AE). Dấu câu Ả Rập trong câu văn: ، ؛ ؟ ; dấu "…" giữ nguyên; `{biến}`, Caro, Gomoku, Renju, Swap2, X / O, Elo
giữ dạng Latin giữa câu Ả Rập. Không chèn ký tự điều khiển hướng.

| Tiếng Anh | العربية | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" → Caro (لعبة خمسة في صف على الطريقة الفيتنامية) |
| Gomoku / Renju | Gomoku / Renju | giữ chữ Latin |
| X / O (quân) | X / O | giữ nguyên |
| five in a row | خمسة في صف | |
| game (một ván) | مباراة | trong ván: "اللعبة" khi nói chung (mục chơi) |
| match (trận giải) | مواجهة | |
| move | نقلة | |
| undo | تراجع | nghĩa "hoàn tác nước vừa đi" (التراجع عن النقلة), không phải "chơi lại" |
| takeback | استرجاع النقلة | |
| resign | استسلام | |
| draw / offer a draw | تعادل / اقتراح التعادل | |
| rematch | مباراة إعادة | |
| new game | لعبة جديدة | |
| tournament | بطولة | |
| bracket | شجرة المباريات | |
| round | جولة | matchday: يوم المباريات |
| stage / group | مرحلة / مجموعة | |
| seed | تصنيف أولي (مصنَّف) | |
| bye | إعفاء من الجولة | |
| tie-breaker | معيار فك التعادل | |
| standings | الترتيب | |
| round robin | نظام الدوري | |
| single / double elimination | خروج المغلوب / الإقصاء المزدوج | |
| Swiss | النظام السويسري | |
| grand final | النهائي الكبير | |
| check-in | تأكيد الحضور | |
| walkover / forfeit | فوز بالانسحاب / خسارة بالانسحاب | |
| organizer | منظِّم | |
| rating (Elo) | التصنيف (Elo) | |
| puzzle | لغز | |
| room / room code | غرفة / رمز الغرفة | |
| spectate / replay | مشاهدة / إعادة العرض | |
| engine / bot | المحرّك / لاعب آلي | nhân vật máy: tên giữ như bản tiếng Anh |
| hot-seat | لاعبان على جهاز واحد | |
| open three / open four | ثلاثية مفتوحة / رباعية مفتوحة | |
| double threat | تهديد مزدوج | |
| forbidden move (Renju) | نقلة محظورة | |
| overline | أكثر من خمسة | |
| premove | نقلة مسبقة | |
| opening | الافتتاح | |
| club | نادٍ | |
| account / sign in | حساب / تسجيل الدخول | |
| settings | الإعدادات | |
| leaderboard | قائمة المتصدرين | |

## Số nhiều

Ngôn ngữ này có các loại: **few, many, one, two, zero, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/ar/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [x] Đủ hết thì `i18n_files: 'all'` (85 file, 4545 khoá).
- [x] Chữ phía máy chủ `server/src/i18n/ar.js` (mẫu `server/src/i18n/ja.js`).
- [x] Trang tĩnh privacy / connector / licenses / api: đã dịch (03/12/2026, dịch AI, chưa người bản xứ soát; neo `claude-<mã>` / `delete-<mã>`).
- [ ] Kiểm RTL: `E2E_LANG=ar node caro/tests/e2e/rtl-layout.e2e.js` (Claude).
- [ ] Phông theo chữ viết nếu chữ Arab thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [x] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js test/i18n-quality.test.js test/i18n-vars.test.js test/web-bundle.test.js` xanh phần `ar`.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status ar mt-draft`; có người bản xứ soát trong game thì `reviewed`.

## Quy ước đã chốt khi dịch (bản máy / AI, chưa có người bản xứ soát)

- Số nhiều: ưu tiên mẫu nhãn ("الألعاب: {n}"); chỉ vài chuỗi đếm danh từ có thêm `|one` / `|two` / `|few` (nhiều ≥ 11 và other dùng khoá gốc).
- "~1200" (xấp xỉ) viết "نحو 1200" để dấu ~ không nhảy sang phía bên kia trong chữ RTL.
- Giữ chữ Latin: Caro, Gomoku, Renju, Swap2, Elo, Bo1/3/5, Glicko-2, Buchholz, Sonneborn–Berger, Fearless, Armageddon, tên khai cuộc Renju, tên nhân vật máy, PGC/PGS/MSI/CS Major/VCF/VCT…
- Thuật ngữ nghi vấn cần người bản xứ: Arena = "الساحة"; Berserk = "المجازفة"; Officer = "مسؤول"; seed = "تصنيف أولي"; bracket = "شجرة المباريات"; bye = "إعفاء"; Bullet/Blitz = "بوليت/بليتز"; Team Battle = "معركة الفرق".
