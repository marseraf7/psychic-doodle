# Español (es) – ghi chú dịch

Tạo bằng `node server/scripts/new-lang.js add es` (dữ liệu CLDR qua ICU của Node). Quy trình: `docs/quy-trinh-them-ngon-ngu.md`.

| Mục | Giá trị |
| --- | --- |
| Tên tự gọi (CLDR) | Español – **người bản xứ xác nhận** trước khi đổi status |
| Tên tiếng Anh | Spanish |
| Chữ viết (ISO 15924) | Latn |
| Hướng chữ | trái sang phải |
| Loại số nhiều (CLDR) | many, one, other |
| Intl (ngày giờ, số) | es-ES |
| Trạng thái | hidden (chưa hiện ở ô chọn) |

## Thuật ngữ (điền trước khi dịch)

Văn phong: español neutro (dùng được ở Tây Ban Nha lẫn Mỹ Latinh). Gợi ý / lệnh / lỗi dùng **tú** (tuteo: "Elige", "Inténtalo de nuevo");
không dùng usted, không dùng vosotros ("vosotros" → câu số nhiều trung tính hoặc "tus amigos"). Nhãn, nút, tiêu đề cột dùng danh từ hoặc
động từ nguyên mẫu ("Crear torneo", "Guardar", "Clasificación"). Câu hỏi xác nhận: "¿…?" (luôn có dấu mở "¿" "¡"). Dấu ba chấm một ký tự "…".
Ngoặc kép “…” (hoặc «…» cho mẫu gõ); không dấu cách trước ? ! : ; Số + đơn vị có dấu cách ("10 s", "{n} min"). Tránh từ vùng miền:
"ordenador" / "computadora" → **CPU** hoặc "IA"; "móvil" / "celular" → "teléfono"; "vale" / "ok" → "De acuerdo" / "Aceptar".

| Tiếng Anh | Español | Ghi chú |
| --- | --- | --- |
| Caro | Caro | giữ chữ Latin; lần đầu giải thích "Caro (cinco en línea al estilo vietnamita)"; không dịch "Cờ Caro" |
| Gomoku / Renju | Gomoku / Renju | giữ nguyên, không "gomocu" |
| X / O (quân) | X / O | giữ nguyên; stone / piece = "ficha"; kiểu quân "Piedras negras / blancas" = "Piedras" |
| five in a row | cinco en línea | |
| open / blocked end | extremo abierto / bloqueado | "bloquear", "bloqueo" (không "cerrar") |
| open three / open four | tres abierto / cuatro abierto | |
| double three / double four / four-three | doble tres (3×3) / doble cuatro (4×4) / cuatro-tres (4×3) | |
| overline (6+) | línea larga (6 o más) | |
| forbidden move (Renju) | jugada prohibida | ô cấm: "casilla prohibida" |
| VCF / VCT | VCF / VCT (secuencia forzada) | giữ viết tắt |
| move (a stone placed) | jugada | "Turno de {p}" = lượt; "Jugada {n}"; "mover" khi là động từ |
| first / second player | primer jugador / segundo jugador | "juega primero / juega segundo" |
| undo | Deshacer | nghĩa "hoàn tác nước vừa đi", không phải "chơi lại" ("Otra partida"); takeback = "deshacer jugada" / "pedir deshacer" |
| resign | rendirse ("se rindió") | không "abandonar" (dành cho rời phòng: "salir") |
| draw | empate | offer draw = "Proponer empate" (không dùng "tablas") |
| rematch | revancha | |
| time out | tiempo agotado | time control = "control de tiempo"; increment = "incremento"; byo-yomi giữ "byo-yomi" |
| game / match | partida / enfrentamiento | "partido" chỉ cho thể thao khác (otour: golf, e-sport…) |
| tournament / bracket | torneo / cuadro (de eliminatorias) | |
| round / matchday | ronda / jornada | |
| stage / group | fase / grupo | |
| seed | cabeza de serie (seeding = "cabezas de serie", "siembra" khi ngắn) | |
| bye | descanso (bye) | giữ "bye" trong ngoặc lần đầu |
| tie-breaker | desempate | Buchholz, Sonneborn–Berger giữ nguyên |
| standings | clasificación | leaderboard = "clasificación" / "ranking" |
| round robin | todos contra todos | |
| single / double elimination | eliminación directa / doble eliminación | |
| grand final / bracket reset | gran final / reinicio del cuadro | |
| Swiss | sistema suizo | |
| check-in | confirmación de asistencia ("confirmar asistencia") | |
| walkover / forfeit | victoria por incomparecencia / derrota por incomparecencia | |
| organizer | organizador (co-organizer: coorganizador) | |
| club | club | |
| rating (Elo) | puntuación (Elo) | provisional = "provisional"; không dùng "rating" |
| engine (AI) / computer | motor / CPU | bot character = "personaje de la CPU" |
| puzzle | puzle (Puzzle Storm: Tormenta de puzles) | |
| replay / review / analysis | repetición / revisión / análisis | |
| room / room code | sala / código de sala | |
| friend / spectator | amigo / espectador | |
| game mode / difficulty | modo de juego / dificultad (Fácil, Media, Difícil) | |
| settings | Ajustes | không "Configuración" |
| online | en línea | |
| sign in / register / password | Iniciar sesión / Registrarse / contraseña | username = "nombre de usuario" |
| link / share / copy | enlace / compartir / copiar | |
| streak / badge / lesson | racha / insignia / lección | |
| Arena / Berserk | Arena / Berserk | giữ tên chế độ |

## Số nhiều

Ngôn ngữ này có các loại: **many, one, other**. Mặc định viết theo mẫu "Nhãn: {n}" để không phải chia số nhiều. Khi cần đúng ngữ
pháp, thêm dạng riêng cạnh khoá gốc (chỉ với chuỗi có `{n}`): `'khoá|one': '…'`, `'khoá|few': '…'` – i18n.js tự chọn theo
Intl.PluralRules; thiếu dạng thì dùng khoá gốc.

## Danh sách việc

- [x] Điền bảng thuật ngữ ở trên.
- [ ] Dịch từng file `caro/i18n-<chủ đề>.js` → `caro/i18n/es/<chủ đề>.js`; thêm tên chủ đề vào `i18n_files` của `core.js`.
- [ ] Đủ hết thì `i18n_files: 'all'`.
- [ ] Chữ phía máy chủ `server/src/i18n/es.js` (mẫu `server/src/i18n/ja.js`).
- [ ] Trang tĩnh privacy / connector / licenses / api (xem `docs/van-phong-4-ngon-ngu.md`, mục "Thêm ngôn ngữ").
- [ ] Phông theo chữ viết nếu chữ Latn thiếu trên máy phổ biến (Claude – `caro/lang-scripts.css`).
- [ ] Bài thử: `cd server && node --test test/i18n-langs.test.js test/i18n-script.test.js` xanh.
- [ ] Ảnh chụp 390px: Trang chủ, trong ván, Cài đặt → Ngôn ngữ.
- [ ] Claude đổi status: `node server/scripts/new-lang.js status es mt-draft`; có người bản xứ soát trong game thì `reviewed`.
