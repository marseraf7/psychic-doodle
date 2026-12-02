# Français (fr) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add fr` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | Français – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | French |
| Chữ viết (ISO 15924) | Latn |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | many, one, other |
| Intl (ngày giờ, số) | fr-FR |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

Bản dịch máy / AI (Claude), chưa có người bản xứ soát. Người dùng: **vous** trong gợi ý và thông báo; nút / nhãn dùng động từ nguyên mẫu
hoặc danh từ ("Créer un tournoi", "Enregistrer"). Dấu câu: dấu cách không ngắt trước `; ! ?` (U+202F) và trước `:` (U+00A0),
trong « » (U+00A0); nháy kép « … », số thập phân dùng dấu phẩy khi viết lại số trong chữ.

| Tiếng Anh | Français | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cờ năm quân kiểu Việt Nam)" |
| Gomoku / Renju | Gomoku / Renju | giữ nguyên |
| X / O (quân) | X / O | giữ nguyên |
| stone / piece | pion | không dùng "pierre" (của cờ vây) |
| move | coup | |
| five in a row | cinq pions alignés / aligner cinq | |
| open three / open four | trois ouvert / quatre ouvert | hai đầu còn trống |
| double threat | double menace | |
| forbidden move / overline | coup interdit / ligne de six ou plus | Renju |
| undo | annuler le coup | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại" |
| takeback | annulation de coup | |
| premove | coup anticipé | |
| resign | abandonner | |
| draw | partie nulle / nulle | |
| rematch | revanche | |
| game (ván) / match (trận) | partie / match | |
| tournament | tournoi | |
| round | ronde | |
| stage / group | phase / groupe | |
| bracket | tableau | |
| seed | tête de série | |
| bye | exempt | |
| tie-breaker | critère de départage | |
| standings / ladder | classement | |
| round robin | toutes rondes | |
| single / double elimination | élimination directe / double élimination | |
| grand final / bracket reset | grande finale / match supplémentaire | |
| Swiss | système suisse | |
| league phase | phase de ligue | |
| placement match | match de classement | |
| check-in | confirmer sa présence | |
| walkover / forfeit | victoire par forfait / forfait | |
| organizer | organisateur | |
| preview / copy | aperçu / copier | |
| rating (Elo) | cote Elo | |
| puzzle | problème | "Problème du jour" |
| room / room code | salon / code du salon | |
| engine / bot | moteur / bot | |
| time control / clock | cadence / pendule | |
| hot-seat | 2 joueurs sur le même appareil | |
| sign in / sign up / log out | se connecter / créer un compte / se déconnecter | |
| settings | paramètres | |
| club / friend | club / ami | |
| Team Battle | bataille d'équipes | |
| rubber (tennis) | rubber | giữ như thuật ngữ quần vợt |
| Fearless, Armageddon, Swap2, Berserk, PKO… | giữ nguyên | tên luật / định dạng |

## Số nhiều

Ngôn ngữ này có các loại: **many, one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [x] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/fr/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [x] Đủ hết thì `i18n_files: 'all'`.
- [x] Chữ phía máy chủ `server/src/i18n/fr.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Latn thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status fr mt-draft`; có người bản xứ soát trong game thì `reviewed`.
