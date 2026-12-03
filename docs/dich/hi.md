# हिन्दी (hi) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add hi` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | हिन्दी – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Hindi |
| Chữ viết (ISO 15924) | Deva |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | one, other |
| Intl (ngày giờ, số) | hi-IN |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

Văn phong: Hindi hiện đại cho người dùng trẻ ở thành thị; xưng "आप" (lịch sự) xuyên suốt; thuật ngữ công nghệ / thể thao quen
thuộc giữ dạng mượn tiếng Anh viết bằng Devanagari (टूर्नामेंट, रेटिंग, प्रोफ़ाइल, चैट, लॉग इन…); chữ số 0-9 (Intl hi-IN);
dấu câu "।" cho câu Hindi, "?" "!" như tiếng Anh; nhãn / nút ngắn gọn, động từ ở dạng mệnh lệnh lịch sự ("…करें", "…लें").

| Tiếng Anh | हिन्दी | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (वियतनामी शैली का पाँच-गोटी वाला खेल)" |
| Gomoku / Renju | गोमोकू / रेंजू | |
| X / O (quân) | X / O | giữ nguyên |
| stone / piece | गोटी | không dùng "मोहरा" (dành cho cờ vua) |
| five in a row | लगातार पाँच गोटियाँ / पाँच की कतार | |
| move (nước đi) | चाल | "{n}वीं चाल" |
| first / second player | पहला / दूसरा खिलाड़ी | |
| undo | चाल वापस लें (nút ngắn: वापस लें) | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại" |
| resign | हार मानें | |
| draw | ड्रॉ | |
| rematch | रीमैच | |
| new game | नया गेम | |
| game (một ván) / match | गेम / मैच | |
| tournament / bracket / round | टूर्नामेंट / ब्रैकेट / राउंड | |
| stage / group | चरण / ग्रुप | |
| seed / bye | सीड / बाय | |
| tie-breaker | टाई-ब्रेकर | |
| standings | अंक तालिका | |
| round robin / Swiss | राउंड रॉबिन / स्विस | |
| single / double elimination | सिंगल / डबल एलिमिनेशन | |
| grand final | ग्रैंड फ़ाइनल | |
| organizer / co-organizer | आयोजक / सह-आयोजक | |
| walkover / forfeit | वॉकओवर / हार घोषित | |
| rating (Elo) | रेटिंग (Elo) | |
| puzzle | पज़ल | |
| room / room code | रूम / रूम कोड | |
| club | क्लब | |
| friend | दोस्त | |
| engine / computer opponent | इंजन / कंप्यूटर | tên nhân vật máy giữ như tiếng Anh |
| analysis / replay | विश्लेषण / रीप्ले | |
| forbidden move (Renju) | वर्जित चाल | |
| overline | ओवरलाइन (पाँच से लंबी कतार) | |
| open three / open four | खुली तीन / खुली चार | |
| opening | ओपनिंग | |
| time control / time per move | समय सीमा / हर चाल का समय | |
| log in / sign up / account / password | लॉग इन / साइन अप / खाता / पासवर्ड | |
| profile / chat / settings | प्रोफ़ाइल / चैट / सेटिंग्स | |
| theme / sound | थीम / साउंड | |
| Easy / Medium / Hard | आसान / मध्यम / कठिन | |

## Số nhiều

Ngôn ngữ này có các loại: **one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/hi/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [x] Đủ hết thì `i18n_files: 'all'` (85 file + core, 4.545 khoá).
- [x] Chữ phía máy chủ `server/src/i18n/hi.js` (mẫu `server/src/i18n/ja.js`).
- [x] Trang tĩnh privacy / connector / licenses / api: đã dịch (03/12/2026, dịch AI, chưa người bản xứ soát; neo `claude-<mã>` / `delete-<mã>`).
- [ ] Phông theo chữ viết nếu chữ Deva thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [x] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh (phần `hi`).
- [x] Ảnh chụp 390px: Trang chủ, hộp Cài đặt ván, Cài đặt (không tràn ngang, không lỗi JS).
- [ ] Claude đổi status: `node server/scripts/new-lang.js status hi mt-draft`; có người bản xứ soát trong game thì `reviewed`.

## Ghi chú dịch (bản máy / AI, chưa có người bản xứ soát)

- Xưng hô: "आप" xuyên suốt; nút / nhãn dùng mệnh lệnh lịch sự ("…करें"); câu khẳng định kết thúc bằng "।".
- LanguageTool chưa hỗ trợ tiếng Hindi (`i18n-lt.js hi` bỏ qua) – soát tay theo bảng trên.
- Chỗ cần người bản xứ xem: "टाई-ब्रेकर" / "Buchholz" và các tên chỉ số phụ; thuật ngữ thể thao chuyên (रेपेचेज, गॉन्टलेट, स्टेबलफ़ोर्ड, ओम्नियम);
  "गोटी" cho quân cờ (so với "मोहरा"); cột bảng rút gọn "खे / जी-ड्रॉ-हा"; kiểu viết số lớn (1,000 thay vì 1,00,000) trong mẫu giải đấu;
  tên nhân vật máy, tên 26 khai cuộc Renju, Swap2, VCF / VCT giữ chữ Latin theo bản tiếng Anh.
