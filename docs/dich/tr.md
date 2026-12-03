# Türkçe (tr) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add tr` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | Türkçe – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Turkish |
| Chữ viết (ISO 15924) | Latn |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | one, other |
| Intl (ngày giờ, số) | tr-TR |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

| Tiếng Anh | Türkçe | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (Vietnam usulü beş taşlı oyun)" |
| Gomoku / Renju | Gomoku / Renju | giữ nguyên, không phiên âm |
| X / O (quân) | X / O | giữ nguyên |
| stone / piece | taş | "X taşı", "O taşı" |
| move (nước đi) | hamle | "{n}. hamle" |
| five in a row | arka arkaya beş taş / beşli dizi | |
| open three / open four | açık üçlü / açık dörtlü | hai đầu còn trống |
| double three / double four | 3-3 / 4-4 (çifte üçlü / çifte dörtlü) | |
| forbidden move (Renju) | yasak hamle | |
| overline | uzun dizi (altı veya daha fazla taş) | |
| undo | geri al | nghĩa "hoàn tác nước vừa đi" (nút: "Geri al"; "Hamleyi geri al") |
| resign | pes et | nút: "Pes et" |
| draw | berabere / beraberlik | |
| rematch | rövanş | |
| new game | yeni oyun | |
| game / match | oyun / maç | maç = trận thể thao / giải; oyun = ván cờ |
| tournament / bracket / round | turnuva / eşleşme ağacı / tur | matchday = hafta (lig) |
| stage / group | aşama / grup | |
| seed / bye | seri başı / bay | |
| tie-breaker | eşitlik bozma ölçütü | Buchholz, Sonneborn–Berger giữ nguyên |
| standings | puan durumu | bảng xếp hạng kỳ thủ: "sıralama" |
| round robin | herkes herkesle (lig usulü) | |
| single / double elimination | tek eleme / çift eleme | |
| grand final | büyük final | |
| Swiss | İsviçre sistemi | |
| check-in | katılım onayı | |
| walkover / forfeit | hükmen galibiyet / hükmen mağlubiyet | |
| organizer | organizatör | |
| rating (Elo) | Elo puanı / reyting | |
| puzzle | bulmaca | Puzzle Storm: "Bulmaca Fırtınası" |
| room / room code | oda / oda kodu | |
| time per move / clock / increment | hamle başına süre / saat / ek süre | |
| engine / computer opponent | motor / bilgisayar | |
| replay / analysis | tekrar / analiz | |
| opening | açılış | 26 khai cuộc Renju giữ tên như bản tiếng Anh |
| club / friend | kulüp / arkadaş | |
| sign in / account | giriş yap / hesap | |
| easy / medium / hard | kolay / orta / zor | |

Xưng hô: "sen" (thân mật); nút / nhãn dùng danh từ hoặc mệnh lệnh ngắn. Chữ hoa Thổ: i → İ, ı → I (dùng `toLocaleUpperCase('tr')`
nếu cần). Biến / tên riêng đứng trước hậu tố: viết dạng "Nhãn: {n}" để khỏi chia hậu tố hoà hợp nguyên âm.

## Số nhiều

Ngôn ngữ này có các loại: **one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/tr/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [x] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/tr.js` (mẫu `server/src/i18n/ja.js`).
- [x] Trang tĩnh privacy / connector / licenses / api: đã dịch (03/12/2026, dịch AI, chưa người bản xứ soát; neo `claude-<mã>` / `delete-<mã>`).
- [ ] Phông theo chữ viết nếu chữ Latn thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [x] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [x] Ảnh chụp 390px (Trang chủ, hộp thiết lập ván): không tràn ngang.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status tr mt-draft`; có người bản xứ soát trong game thì `reviewed`.

## Ghi chú dịch (AI, chưa có người bản xứ soát)

- Dịch AI; LanguageTool chưa hỗ trợ tiếng Thổ → soát bằng bài thử + đọc tay. Cần người bản xứ xem: văn phong "sen" trong thông báo
  máy chủ, tên môn thể thao / thuật ngữ giải đấu (Gauntlet, Play-In, Split, bounty, Shoot Out… giữ nguyên tiếng Anh theo cách
  gọi quen của người chơi), "Yüz yüze turnuvalar" (= giải ngoài đời), "Bulmaca Fırtınası" (Puzzle Storm), "Haftalık Kupa".
- Không chia hậu tố sau `{biến}`: viết "Nhãn: {n}" hoặc đặt biến ở cuối câu ("Katıldın: {name}").
- Số nhiều: sau số đếm tiếng Thổ dùng danh từ số ít ("{n} hamle"), nên không cần khoá `|one`.
