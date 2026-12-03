# Indonesia (id) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add id` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | Indonesia – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Indonesian |
| Chữ viết (ISO 15924) | Latn |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | other |
| Intl (ngày giờ, số) | id-ID |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (đã chốt)

- Văn phong: giao diện game / app Indonesia hiện đại, thân thiện. Gọi người dùng là **kamu** (không dùng "Anda" ở giao diện
  thường; chỉ bỏ chủ ngữ khi được). Nhãn, nút dùng động từ gốc không có "me-" / danh từ ("Simpan", "Buat turnamen", "Papan
  peringkat"); câu hỏi xác nhận "…?" ("Hapus ruang ini?"). Câu đầy đủ viết tự nhiên, không dịch từng chữ.
- Dấu câu như tiếng Anh; số đếm: "{n} langkah", "{n} pemain", "{n} detik"; dùng "Nhãn: {n}" khi được. Tiếng Indonesia không chia
  số nhiều (lặp từ "pemain-pemain" tránh dùng), nên không cần khoá `|one`.
- Tên game "Caro x Gomoku" giữ nguyên. "Caro" giữ chữ Latin; lần đầu: "Caro (gomoku ala Vietnam)" – giải thích
  "permainan lima berderet ala Vietnam". Tên nhân vật máy (Chị Bảy, Khá Bảnh…), tên 26 khai cuộc Renju giữ như bản tiếng Anh. X / O giữ nguyên.

| Tiếng Anh | Indonesia | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (permainan lima berderet ala Vietnam)" |
| Gomoku / Renju | Gomoku / Renju | giữ nguyên |
| Freestyle / standard Gomoku | Gomoku bebas / Gomoku standar | |
| X / O (quân) | X / O | giữ nguyên; "stone / piece" = bidak |
| five in a row | lima berderet | |
| open three / open four | tiga terbuka / empat terbuka | |
| double threat | ancaman ganda | |
| forbidden move (Renju) | langkah terlarang; ô cấm: titik terlarang | |
| overline (6+) | overline (enam atau lebih) | |
| move (a stone placed) | langkah | "Langkah {n}" |
| first / second player | pemain pertama / pemain kedua; "jalan duluan" | |
| undo / takeback | Urungkan (nút) / urungkan langkah | hoàn tác nước vừa đi, không phải "main ulang" |
| resign | Menyerah | |
| draw | Seri | |
| rematch | Tanding ulang | |
| game (một ván) / match (cả loạt) | Permainan / Pertandingan | |
| time control / increment / byo-yomi | Kontrol waktu / Tambahan waktu / Byo-yomi | |
| time out | Waktu habis | |
| room / room code / password | Ruang / Kode ruang / Kata sandi | |
| quick match / lobby | Cari lawan cepat / Lobi | |
| challenge | Tantangan; "tantang" | |
| spectate / spectator | Tonton / Penonton | |
| rating (Elo) | Rating (Elo) | provisional: sementara |
| leaderboard / standings | Papan peringkat / Klasemen (bảng điểm giải) | |
| puzzle | Puzzle (Puzzle Storm: Puzzle Storm) | |
| replay / review / analysis | Putar ulang / Tinjau permainan / Analisis | |
| engine (AI) | Engine | |
| computer opponent (bot character) | Lawan komputer | |
| tournament | Turnamen | |
| bracket (nhánh đấu) | Bagan (sisi pemenang / sisi yang kalah) | |
| round / matchday | Babak / Hari pertandingan | |
| stage / group | Tahap / Grup | |
| seed | Unggulan | |
| bye | Bye (lolos otomatis) | |
| tie-breaker | Penentu seri | Buchholz, Sonneborn-Berger giữ nguyên |
| round robin | Liga penuh (round robin) | |
| single / double elimination | Gugur tunggal / Gugur ganda | |
| grand final | Final utama (nhãn ngắn); trong câu dài giữ "grand final" | |
| Swiss | Sistem Swiss | |
| check-in | Check-in | |
| walkover / forfeit | menang WO / kalah WO | |
| organizer | Penyelenggara | |
| club | Klub | |
| friend / chat | Teman / Obrolan | |
| log in / sign up / log out | Masuk / Daftar / Keluar | |
| settings / profile | Pengaturan / Profil | |

## Số nhiều

Ngôn ngữ này có các loại: **other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/id/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [x] Đủ hết thì `i18n_files: 'all'` (đã đặt).
- [x] Chữ phía máy chủ `server/src/i18n/id.js` (mẫu `server/src/i18n/ja.js`).
- [x] Trang tĩnh privacy / connector / licenses / api: đã dịch (03/12/2026, dịch AI, chưa người bản xứ soát; neo `claude-<mã>` / `delete-<mã>`).
- [ ] Phông theo chữ viết nếu chữ Latn thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [x] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status id mt-draft`; có người bản xứ soát trong game thì `reviewed`.
