# Italiano (it) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add it` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | Italiano – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Italian |
| Chữ viết (ISO 15924) | Latn |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | many, one, other |
| Intl (ngày giờ, số) | it-IT |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (đã chốt trước khi dịch)

- Văn phong: xưng **tu** (thân mật, chuẩn của game / app Ý; "tuo", "ti", viết thường). Nút / nhãn dùng động từ nguyên mẫu hoặc
  danh từ ("Crea stanza", "Salva", "Classifica"); câu hỏi xác nhận: "…?" ("Abbandonare la partita?"); gợi ý và thông báo là câu
  đầy đủ, ngắn, dùng mệnh lệnh ngôi "tu" ("Tocca…", "Scegli…"). Dấu ngoặc kép «…» (lồng nhau: “…”); dấu ba chấm một ký tự "…";
  số + đơn vị có dấu cách ("10 s", "3 min", "10 KB"); khoảng số gạch ngang "3–20"; thập phân dùng dấu phẩy khi viết sẵn.
- Tên game "Caro x Gomoku" giữ nguyên. "Caro" giữ chữ Latin; lần đầu giải thích "Caro (cinque in fila alla vietnamita)";
  luật: "Caro vietnamita". Tên nhân vật máy (Chị Bảy, Khá Bảnh…), tên 26 khai cuộc Renju giữ như bản tiếng Anh. X / O giữ nguyên.
- Tránh giới tính ở thì quá khứ khi nói với người dùng ("Hai vinto" thay vì "Sei stato / stata…"; dùng hiện tại hoặc danh từ).
- Số nhiều: it có `one`, `many`, `other` (`many` chỉ cho số rất lớn kiểu 1.000.000 – bỏ qua). Mặc định "Nhãn: {n}"; chỗ có danh
  từ ngay sau {n} mà số ít khác số nhiều (mossa / mosse, partita / partite, giocatore / giocatori) thì thêm `'khoá|one'`.

| Tiếng Anh | Italiano | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu: "Caro (cinque in fila alla vietnamita)" |
| Gomoku / Renju | Gomoku / Renju | giữ nguyên |
| Freestyle / standard Gomoku | Gomoku libero / Gomoku standard | |
| X / O (quân) | X / O | giữ nguyên; "stone" = pedina; Black / White = nero / bianco (Renju: nero = X, bianco = O) |
| five in a row | cinque in fila | |
| open three / open four | tre aperto / quattro aperto | |
| double threat | doppia minaccia | |
| forbidden move (Renju) | mossa vietata; ô cấm: casella vietata | |
| double three / double four | doppio tre (3-3) / doppio quattro (4-4) | |
| overline | linea lunga (più di cinque) | |
| move (a stone placed) | mossa | "Mossa {n}" cho nước thứ n |
| first / second player | primo giocatore / secondo giocatore; "muove per primo" | |
| undo / takeback | Annulla mossa (nút ngắn: Annulla) | hoàn tác nước vừa đi, không phải "chơi lại" |
| resign | Abbandona (hỏi: "Abbandonare la partita?") | |
| draw | Patta | |
| rematch | Rivincita | |
| game (một ván) / match (cả loạt) | partita / incontro | |
| time control / increment / byo-yomi | tempo di gioco / incremento / byo-yomi | "Tempo per mossa" |
| time out | tempo scaduto | |
| room / room code / password | stanza / codice stanza / password | |
| quick match / lobby | partita veloce / lobby (Stanze aperte) | |
| challenge | sfida; "sfidare" | |
| spectate / spectator | guardare / spettatore | |
| rating (Elo) | rating (Elo); provisional: provvisorio | |
| leaderboard / standings | classifica / classifica del torneo | |
| puzzle | problema (Puzzle Storm: Puzzle Storm, giữ tên) | |
| replay / review / analysis | replay → "rivedi" / revisione / analisi | |
| engine (AI) | motore | |
| computer opponent (bot character) | avversario del computer; "personaggio" | |
| tournament | torneo | |
| bracket (nhánh đấu) | tabellone (lato vincenti / lato perdenti) | |
| round / matchday | turno / giornata | |
| stage / group | fase / girone | |
| seed | testa di serie | |
| bye | turno di riposo (bye) | |
| tie-breaker | spareggio; chỉ số: Buchholz, Sonneborn-Berger giữ nguyên | |
| round robin | girone all'italiana | |
| single / double elimination | eliminazione diretta / doppia eliminazione | |
| grand final / bracket reset | finalissima / bracket reset → "partita di spareggio" | |
| Swiss | sistema svizzero | |
| check-in | check-in (conferma presenza) | |
| walkover / forfeit | vittoria / sconfitta a tavolino (forfait) | |
| organizer / co-organizer | organizzatore / co-organizzatore | |
| club | club | |
| friend / guest / sign in | amico / ospite / accedere | |
| settings | impostazioni | |

## Số nhiều

Ngôn ngữ này có các loại: **many, one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/it/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [x] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/it.js` (mẫu `server/src/i18n/ja.js`).
- [x] Trang tĩnh privacy / connector / licenses / api: đã dịch (03/12/2026, dịch AI, chưa người bản xứ soát; neo `claude-<mã>` / `delete-<mã>`).
- [ ] Phông theo chữ viết nếu chữ Latn thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [x] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [x] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status it mt-draft`; có người bản xứ soát trong game thì `reviewed`.
