# فارسی (fa) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add fa` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | فارسی – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Persian |
| Chữ viết (ISO 15924) | Arab |
| Hướng chữ | **phải sang trái (RTL)** |
| Loại số nhiều (CLDR) | one, other |
| Intl (ngày giờ, số) | fa-IR |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (đã chốt trước khi dịch)

- Văn phong: lịch sự, xưng **شما** (chuẩn của app / game tiếng Ba Tư): "می‌کنید", "بزنید", "وارد شوید". Nút / nhãn là danh từ
  hoặc động từ ngắn ("ذخیره", "ارسال", "بازگشت"); câu hỏi xác nhận kết thúc bằng «؟» ("…حذف شود؟"); gợi ý / thông báo là câu
  đầy đủ, ngắn. Dấu câu Ba Tư: «،» «؛» «؟»; ngoặc kép «…»; dấu ba chấm một ký tự "…". Thập phân Ba Tư «٫» chỉ dùng khi viết sẵn
  (vd. "۱٫۵ امتیاز"); khoảng số dùng gạch ngang "3–20".
- Tên game "Caro x Gomoku" giữ nguyên. "Caro" giữ chữ Latin; lần đầu giải thích "Caro (بازی پنج‌تایی ویتنامی)". Tên nhân vật máy
  (Chị Bảy, Khá Bảnh, GOAT…), tên giải / định dạng nước ngoài (Tour de France, FIDE, PGC, Stableford, Buchholz, Bo3…) giữ chữ Latin.
  X / O giữ nguyên.
- **Chữ số**: văn xuôi dùng chữ số Ba Tư (۱۲۳) khi là số đếm trong câu; mã, giá trị nhập, điểm số, thời gian, kích thước, ví dụ
  (`4:12:33`, `1200`, `10 KB`, `Bo5`, `+0:12`) giữ chữ số Latin. Biến `{n}` do mã điền (chữ số Latin) – không lo lệch.
- **RTL**: chỉ dịch chữ; KHÔNG chèn ký tự điều hướng (LRM / RLM / LRE / RLI…). Chữ Latin / số lẫn trong câu để trình duyệt tự
  xử lý bidi (`dir="rtl"` đặt bởi i18n.js). Mũi tên chỉ hướng đảo theo RTL: nguồn "← Season n" (trước) dịch "→ فصل n", "Season n →" (sau) dịch "فصل n ←"
  (`ot_season_prev` / `ot_season_next`); dấu "›" trong đường dẫn cài đặt dùng "‹". Kiểm bằng `E2E_LANG=fa node caro/tests/e2e/rtl-layout.e2e.js`.
- **Nửa-khoảng (ZWNJ, U+200C)** là một phần của chữ Ba Tư, KHÔNG phải ký tự điều hướng: bắt buộc trong "می‌کنید", "رتبه‌بندی",
  "به‌روزرسانی", "هم‌امتیاز", "پیش‌بینی", "برگزارکننده", "بازی‌ها"… Gõ bằng U+200C, không dùng dấu cách.
- Số nhiều: fa có `one`, `other`; danh từ sau số không đổi dạng ("۳ بازی", "۱ بازی") nên mặc định "Nhãn: {n}" là đủ – chưa dùng
  khoá `'khoá|one'` nào.
- Dịch từ bản tiếng Anh. Giới tính: tiếng Ba Tư không phân giống nên không phải né.

| Tiếng Anh | فارسی | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu: "Caro (بازی پنج‌تایی ویتنامی)" |
| Gomoku / Renju | گوموکو / رنجو | trong tên game "Caro x Gomoku" và vài chuỗi share / og giữ Latin "Gomoku" |
| X / O (quân) | X / O | giữ nguyên; "stone" = مهره; Black / White = سیاه / سفید |
| five in a row | پنج در یک ردیف | "۴ مهره در یک ردیف" |
| open three / four | سه‌تایی باز / چهارتایی باز | |
| double threat | تهدید دوگانه | 3-3, 4-3 giữ chữ số Latin |
| block | مسدود کردن / بستن | |
| move (một nước) | حرکت | "حرکت {n}" cho nước thứ n |
| undo | بازگرداندن حرکت | hoàn tác nước vừa đi, không phải "chơi lại" |
| resign | تسلیم شدن | |
| draw | مساوی | |
| rematch | بازی دوباره | |
| game / match (cả loạt, đôi khi "đối đầu") | بازی / دیدار | |
| room / room code / password | اتاق / کد اتاق / گذرواژه | |
| tournament | مسابقه | cũng dùng cho "event" |
| bracket | جدول | |
| round | دور | "دور {n}"; matchday: روز بازی |
| stage / group | مرحله / گروه | |
| seed / seeding | سرگروه / سرگروه‌بندی | |
| standings / leaderboard | جدول رده‌بندی / رده‌بندی | |
| rating (Elo) | رتبه‌بندی (Elo) | "Elo" giữ Latin |
| puzzle | معما | Puzzle Storm giữ tên Latin |
| engine | موتور | |
| club / officer / owner | باشگاه / مسئول / مالک | |
| organizer | برگزارکننده | |
| registration / check-in | ثبت‌نام / ثبت حضور | |
| bye | بای | |
| win / loss | برد / باخت | |
| walkover | برد بدون بازی | |
| tie-break | تعیین برنده (معیار تعیین برنده) | |
| playoff | پلی‌آف | |
| knockout / single elimination | حذفی / حذفی مستقیم | |
| double round robin | دوره‌ای دوگانه | |
| Swiss | سوئیسی | |
| draft (esports / card) | درفت | |
| ban / pick | بن / پیک | trong esports; "ban" (cấm vào CLB) = محرومیت / محروم کردن |
| kick (khỏi CLB) | اخراج / حذف | |
| spectate | تماشا | |
| set / leg / rubber / board (bridge) | ست / لگ / رابر / برد | |
| par / birdie / eagle / bogey | پار / بردی / ایگل / بوگی | |
| Rapid / Blitz / Classical / Armageddon | رپید / بلیتس / کلاسیک / آرمگدون | |

## Số nhiều

Ngôn ngữ này có các loại: **one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [ ] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/fa/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
  (Nửa A – 43 file, 2.319 khoá – đã dịch xong và qua bài thử; `core.js` đã dịch, còn giữ `i18n_files: ''`.)
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/fa.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Kiểm RTL: `E2E_LANG=fa node caro/tests/e2e/rtl-layout.e2e.js` (Claude).
- [ ] Phông theo chữ viết nếu chữ Arab thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status fa mt-draft`; có người bản xứ soát trong game thì `reviewed`.
