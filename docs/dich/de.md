# Deutsch (de) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add de` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | Deutsch – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | German |
| Chữ viết (ISO 15924) | Latn |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | one, other |
| Intl (ngày giờ, số) | de-DE |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (đã chốt trước khi dịch)

- Văn phong: xưng **du** (thân mật, chuẩn của game / app; "dein", "dir", viết thường). Nút / nhãn dùng động từ nguyên mẫu hoặc
  danh từ ("Raum erstellen", "Speichern", "Rangliste"); câu hỏi xác nhận: "…?" ("Partie aufgeben?"); gợi ý và thông báo là câu đầy
  đủ, ngắn. Viết hoa danh từ đúng chuẩn; dấu ngoặc kép „…“ (hoặc ‚…‘ lồng nhau); dấu ba chấm một ký tự "…"; số + đơn vị có dấu cách
  ("10 s", "3 Min.", "10 KB"); khoảng số dùng gạch ngang "3–20"; thập phân dùng dấu phẩy khi viết sẵn trong chuỗi.
- Tránh từ ghép quá dài trong nhãn nút / thanh hẹp (390px): ưu tiên "Verlauf" hơn "Partieverlaufsübersicht"; nhãn cực ngắn
  dùng viết tắt thông dụng ("Min.", "Std.", "Rd.").
- Tên game "Caro x Gomoku" giữ nguyên. "Caro" giữ chữ Latin; lần đầu giải thích "Caro (vietnamesisches Fünf-in-einer-Reihe)".
  Tên nhân vật máy (Chị Bảy, Khá Bảnh…), tên 26 khai cuộc Renju giữ như bản tiếng Anh. X / O giữ nguyên.
- Số nhiều: de có `one`, `other`. Mặc định "Nhãn: {n}"; chỗ có danh từ ngay sau {n} mà số ít khác số nhiều
  (Zug / Züge, Partie / Partien, Runde / Runden…) thì thêm `'khoá|one'`.

| Tiếng Anh | Deutsch | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu: "Caro (vietnamesisches Fünf-in-einer-Reihe)" |
| Gomoku / Renju | Gomoku / Renju | giữ nguyên (không dịch) |
| Freestyle / standard Gomoku | Freestyle-Gomoku / Standard-Gomoku | |
| X / O (quân) | X / O | giữ nguyên; "stone" = Stein |
| five in a row | fünf in einer Reihe | |
| open three / open four | offene Drei / offene Vier | |
| double threat | Doppeldrohung | |
| forbidden move (Renju) | verbotener Zug; ô cấm: Verbotsfeld | |
| overline | Überlänge | |
| move (a stone placed) | Zug | "Zug {n}" cho nước thứ n |
| first / second player | Anziehender / Nachziehender; "zieht zuerst / zuletzt" | |
| undo / takeback | Rückgängig (nút) / Zug zurücknehmen | hoàn tác nước vừa đi, không phải "chơi lại" |
| resign | Aufgeben | |
| draw | Remis | |
| rematch | Revanche | |
| game (một ván) / match (cả loạt) | Partie / Match | |
| time control / increment / byo-yomi | Bedenkzeit / Zeitbonus / Byo-yomi | |
| time out | Zeitüberschreitung (thua vì hết giờ: "Zeit abgelaufen") | |
| room / room code / password | Raum / Raumcode / Passwort | |
| quick match / lobby | Schnellspiel / Lobby (Offene Räume) | |
| challenge | Herausforderung; "herausfordern" | |
| spectate / spectator | zuschauen / Zuschauer | |
| rating (Elo) | Wertung (Elo) | provisional: vorläufig |
| leaderboard / standings | Rangliste / Tabelle (bảng điểm giải) | |
| puzzle | Aufgabe (Puzzle Storm: Aufgaben-Sturm) | |
| replay / review / analysis | Wiedergabe / Partieanalyse / Analyse | |
| engine (AI) | Engine | |
| computer opponent (bot character) | Computergegner | |
| tournament | Turnier | |
| bracket (nhánh đấu) | Turnierbaum (Gewinner- / Verliererrunde) | |
| round / matchday | Runde / Spieltag | |
| stage / group | Phase / Gruppe | |
| seed | Setzplatz (gesetzt) | |
| bye | Freilos | |
| tie-breaker | Feinwertung | Buchholz, Sonneborn-Berger giữ nguyên |
| round robin | Jeder gegen jeden | |
| single / double elimination | K.-o.-System / Doppel-K.-o. | |
| grand final | Grand Final | |
| Swiss | Schweizer System | |
| check-in | Check-in | |
| walkover / forfeit | kampflos / kampflose Niederlage | |
| organizer / co-organizer | Veranstalter / Mitveranstalter | |
| club | Verein | |
| friends / follow | Freunde / folgen | |
| settings | Einstellungen | |

## Số nhiều

Ngôn ngữ này có các loại: **one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [ ] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/de/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [ ] Chữ phía máy chủ `server/src/i18n/de.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Latn thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status de mt-draft`; có người bản xứ soát trong game thì `reviewed`.
