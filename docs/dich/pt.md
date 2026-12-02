# Português (pt) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add pt` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | Português – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Portuguese |
| Chữ viết (ISO 15924) | Latn |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | many, one, other |
| Intl (ngày giờ, số) | pt-BR |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

Văn phong: tiếng Bồ Đào Nha Brazil (pt-BR) chuẩn trong giao diện game. Gọi người dùng là **"você"** (nhiều khi bỏ chủ ngữ); nhãn / nút dùng
**động từ nguyên mẫu** hoặc danh từ ("Salvar", "Criar torneio", "Classificação"); gợi ý / hướng dẫn dùng câu đầy đủ ("Toque…", "Digite…" – lối
mệnh lệnh theo "você"). Thông báo kết quả viết hiện tại hoặc danh từ để khỏi phải chia giống ("Você venceu!", "Fim de jogo"). Chỉ viết hoa chữ đầu
nhãn / tiêu đề. Số thập phân dùng dấu phẩy (0,5), phần trăm viết liền ("{p}%"), khoảng số dùng gạch ngang "3–20". Ngoặc kép “…”.
Tên game "Caro x Gomoku", tên nhân vật máy (Chị Bảy, Khá Bảnh…), 26 khai cuộc Renju giữ như bản tiếng Anh.

| Tiếng Anh | Português | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (versão vietnamita do jogo dos cinco em linha)"; luật: "Caro vietnamita" / "regras do Caro" |
| Gomoku / Renju | Gomoku / Renju | không phiên âm; "gomoku" thường ("cinco em linha") |
| X / O (quân) | X / O | giữ nguyên; Black / White trong Renju: pretas / brancas |
| stone / piece | peça | không dùng "pedra" (của cờ vây) |
| five in a row | cinco em linha | "5 em linha" khi cần gọn |
| first / second player | primeiro jogador / segundo jogador; "joga primeiro", "joga em segundo" | |
| move | jogada; "Jogada {n}", "É a sua vez" | không dùng "movimento" |
| forbidden move (Renju) | jogada proibida | |
| double three / double four / four-three | duplo três (3×3) / duplo quatro (4×4) / quatro-três (4×3) | |
| overline (6+) | linha longa (6+) | |
| open three / open four | três aberto / quatro aberto | |
| VCF / VCT | VCF / VCT (giữ viết tắt) | "vitória forçada" |
| opening / Swap, Swap2 | abertura; Swap, Swap2, Soosõrv, Taraguchi giữ nguyên | |
| undo | desfazer (jogada); nút "Desfazer" | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại" |
| resign | desistir | |
| draw | empate | |
| time out | tempo esgotado | |
| rematch | revanche | |
| tournament | torneio | |
| match / game | confronto / partida | |
| round | rodada | |
| stage / group | fase / grupo | |
| bracket | chave | |
| seed | cabeça de chave (seed) | |
| bye | folga (bye) | |
| tie-breaker | critério de desempate | |
| standings | classificação | |
| round robin | todos contra todos | |
| single / double elimination | eliminação simples / eliminação dupla | |
| grand final | grande final | |
| Swiss | sistema suíço | |
| check-in | check-in (confirmação de presença) | |
| walkover / forfeit | W.O. / derrota por W.O. | |
| organizer / co-organizer | organizador / coorganizador | |
| rating (Elo) | rating (Elo) | "Elo" giữ nguyên |
| puzzle | quebra-cabeça (Puzzle Storm giữ tên) | |
| room / room code | sala / código da sala | |
| engine / computer | engine / computador | "CPU" không dùng |
| takeback, hint, analysis, replay | desfazer, dica, análise, replay | |
| club | clube | |
| friends | amigos | |
| link, online, e-mail | link, online, e-mail | giữ như người Brazil vẫn dùng |

## Số nhiều

Ngôn ngữ này có các loại: **many, one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [ ] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/pt/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [ ] Chữ phía máy chủ `server/src/i18n/pt.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Latn thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status pt mt-draft`; có người bản xứ soát trong game thì `reviewed`.
