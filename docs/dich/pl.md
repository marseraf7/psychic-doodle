# Polski (pl) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add pl` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | Polski – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Polish |
| Chữ viết (ISO 15924) | Latn |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | few, many, one, other |
| Intl (ngày giờ, số) | pl-PL |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (đã chốt trước khi dịch)

- Văn phong: xưng **ty** (thân mật, chuẩn của game / app; viết thường "ty", "twój", "cię"). Nút / nhãn dùng danh từ hoặc động từ mệnh lệnh
  ("Utwórz klub", "Zapisz", "Ranking"); câu hỏi xác nhận: "…?" ("Opuścić klub {name}?"); gợi ý là câu đầy đủ, ngắn, mệnh lệnh ngôi "ty"
  ("Dotknij…", "Wybierz…"). Dấu ngoặc kép „…” (lồng nhau: «…»); dấu ba chấm một ký tự "…"; số + đơn vị có dấu cách ("10 s", "3 min", "10 KB");
  khoảng số gạch ngang "3–20"; thập phân viết sẵn dùng dấu phẩy ("1,5").
- Tránh giới tính ở thì quá khứ khi nói với người dùng (không "Wygrałeś / Wygrałaś"; dùng hiện tại hoặc danh từ: "Wygrywasz!", "Przegrana").
- Tên game "Caro x Gomoku" giữ nguyên. "Caro" giữ chữ Latin; lần đầu giải thích "Caro (pięć w rzędzie po wietnamsku)"; luật: "Caro wietnamskie".
  Tên nhân vật máy (Chị Bảy, Khá Bảnh…), tên khai cuộc Renju, tên giải / phong cách mẫu (PGC, MSI, Overwatch League…) giữ như bản tiếng Anh. X / O giữ nguyên.
- Số nhiều (CLDR: one, few, many, other): mặc định "Nhãn: {n}". Chỗ có danh từ ngay sau {n} thì thêm `'khoá|one'` (1), `'khoá|few'` (2–4,
  22–24…); khoá gốc = dạng `many` (0, 5–21…). Danh từ nam-người (członek, gracz, uczestnik): few = many = số nhiều sở hữu cách ("2 graczy").

| Tiếng Anh | Polski | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu: "Caro (pięć w rzędzie po wietnamsku)" |
| Gomoku / Renju | Gomoku / Renju | giữ nguyên; freestyle = dowolna (reguła) |
| X / O (quân) | X / O | giữ nguyên; "stone" = kamień; Black / White = czarne / białe |
| five in a row | pięć w rzędzie | |
| open three / open four | otwarta trójka / otwarta czwórka | |
| double threat | podwójne zagrożenie | |
| undo | cofnij ruch (nút ngắn: Cofnij) | hoàn tác nước vừa đi, không phải "chơi lại" |
| resign | poddaj się (r_resign: "{name} się poddaje") | |
| draw | remis | |
| rematch | rewanż | |
| game (một ván) / match (cả loạt) | partia / mecz | |
| move (nước đi) | ruch | "Ruch {n}" |
| tournament / bracket / round | turniej / drabinka / runda | stage = etap, group = grupa, bye = wolny los |
| single / double elimination | pojedyncza / podwójna eliminacja | round robin = system kołowy; Swiss = system szwajcarski |
| seed / seeding | rozstawienie (rozstawiony 1) | |
| standings | tabela | |
| tie-breaker | rozstrzygnięcie remisu; mecz rozstrzygający | |
| playoff | play-off | |
| check-in | potwierdzenie obecności | nút: "Potwierdź obecność" |
| organizer / co-organizer | organizator / współorganizator | |
| fixtures / schedule | terminarz / harmonogram | |
| match sheet / roster | protokół meczu / skład | |
| rating (Elo) | ranking (Elo) | |
| puzzle | zagadka | Puzzle Storm giữ nguyên; "Storm" ngắn |
| room / room code | pokój / kod pokoju | |
| club / owner / officer / member | klub / właściciel / zarządca / członek | |
| Team Battle | bitwa drużyn | lineup = skład; board = szachownica |
| Weekly Cup | Puchar Tygodnia | |
| Arena | Arena | giữ nguyên |
| bounty (poker, knockout) | bounty | giữ nguyên |
| repechage | repesaże | |
| leg / set / frame (rzutki, tenis, snooker) | leg / set / frame | giữ nguyên |
| rider / jersey | kolarz / koszulka | żółta, zielona, w grochy, biała |
| analysis: Great / Best / Good / Miss / Mistake / Blunder | Świetny / Najlepszy / Dobry / Przeoczenie / Błąd / Poważny błąd | Inaccuracy = Niedokładność |
| Buchholz, Sonneborn–Berger, Koya, TPR… | giữ nguyên | cột viết tắt (BH, SB…) giữ |
| server: kick / ban | wyrzuć / zablokuj | |

## Số nhiều

Ngôn ngữ này có các loại: **few, many, one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/pl/<chủ đề>.js` (nửa A: 43 file xong; nửa B: agent khác; `i18n_files` do điều phối viên đặt).
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/pl.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Latn thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status pl mt-draft`; có người bản xứ soát trong game thì `reviewed`.
