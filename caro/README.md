# Caro x Gomoku

Game cờ caro (Caro x Gomoku) chạy trên web, chơi mượt trên cả điện thoại lẫn máy tính.

- **Bàn cờ vô hạn**: kéo để di chuyển, chụm 2 ngón / cuộn chuột để phóng to thu nhỏ.
- **4 luật chơi** (chọn ở "Ván mới", Cài đặt, khi tạo phòng / thách đấu / tạo giải):
  - **Caro Việt Nam** (mặc định, luật chặn 2 đầu): 4 quân liền không bị chặn đầu nào → thắng; 5 quân liền bị chặn
    1 đầu → thắng; bị chặn cả 2 đầu → không tính.
  - **Gomoku tự do**: 5 quân liên tiếp trở lên là thắng (6, 7 quân vẫn thắng), không quan tâm bị chặn.
  - **Gomoku tiêu chuẩn**: chỉ đúng 5 quân mới thắng, quá năm (6 quân trở lên) không tính.
  - **Renju** (luật thi đấu quốc tế): X chỉ thắng với đúng 5 quân và bị cấm 3-3, 4-4, quá năm (định nghĩa RIF:
    "ba" là đường thêm 1 quân ở ô không cấm thành bốn thẳng, xét đệ quy; bốn-bốn trên cùng một đường cũng tính);
    O 5 quân trở lên đều thắng. Ô cấm hiện dấu ✕ đỏ và không đặt được (máy chủ cũng từ chối).
- Chơi **2 người cùng máy**, **với máy** (24 nhân vật: 6 mức × 4 lối đánh, xem dưới), hoặc **online**:
  **giải đấu** Arena / loại trực tiếp / nhánh thắng – thua / vòng tròn / Thụy Sĩ (ghép được nhiều giai đoạn, ví dụ
  vòng bảng → playoff) và **câu lạc bộ**, **tìm trận nhanh** (ghép với người có điểm gần mình), phòng công khai (ai cũng vào được từ danh sách
  "Phòng đang chờ"), tạo phòng riêng (mã 6 số + mật khẩu 4 số, gửi link mời), tái đấu tự đổi bên đi trước,
  thách đấu bạn bè Bo1/Bo3/Bo5, tài khoản riêng hoặc Google, kết bạn và xem ai đang online,
  xin hoà, chat nhanh, nhắn tin bạn bè, lịch sử 10 trận + xem lại + link chia sẻ, đối đầu, điểm Glicko-2 và bảng xếp hạng theo loại thời gian, xem trực tiếp, hồ sơ người chơi.
  Phần online cần chạy máy chủ trong thư mục [`server/`](../server/README.md).
- Đi lại (bật/tắt trong Cài đặt: "Cho phép đi lại"), lưu ván đang chơi, tỉ số.
- **Thời gian mỗi nước**: không giới hạn / 10 / 20 / 30 giây – hết giờ mà chưa đánh thì thua
  (offline: tạm dừng khi mở Cài đặt; online: máy chủ đếm giờ, người tạo phòng/người thách đấu chọn).
- **Giao diện** Sáng / Tối / Theo hệ thống.
- **Ngôn ngữ**: Tiếng Việt, English, Русский, 简体中文, 繁體中文, 日本語, 한국어, Čeština (danh sách: `langs.js`; lần đầu tự
  chọn theo ngôn ngữ trình duyệt – zh-TW / zh-HK → phồn thể – không khớp thì dùng tiếng Việt; đổi trong Cài đặt). Bản dịch
  vi / en / ru / zh nằm trong `i18n.js` (lõi) và các file `i18n-<chủ đề>.js`; ngôn ngữ thêm sau (zh-Hant, ja, ko, cs) mỗi
  ngôn ngữ một thư mục `i18n/<mã>/` (`core.js` + `<chủ đề>.js` soi gương từng file gốc, thiếu khoá thì tiếng Anh) –
  quy trình ở `docs/van-phong-4-ngon-ngu.md`.
- Chế độ "chạm 2 lần để đánh" (bật sẵn trên điện thoại) để tránh bấm nhầm.
- **Không dùng tài nguyên bên ngoài** (không CDN, không Google Fonts, không quảng cáo, không dịch vụ analytics bên thứ ba):
  mọi thứ nằm trong thư mục này, nên không bị chặn ở Việt Nam hay Nga. Số liệu duy nhất là đếm gộp phía máy chủ của chính
  game: nguồn người chơi (`server/src/hub/sources.js`) và lượt xem / bấm trên trang giới thiệu theo biến thể tiêu đề
  (`server/src/about-stats.js`) – không cookie, không lưu IP; ghi rõ trong `privacy.html`.
  Có service worker nên đã mở một lần là chơi được cả khi mất mạng; có thể "Thêm vào màn hình chính".

## Chạy

Chỉ là file tĩnh, không cần cài đặt hay build:

```bash
cd caro
python3 -m http.server 8000   # rồi mở http://localhost:8000
```

Mở trực tiếp `index.html` cũng chơi được (khi đó không có chế độ offline).

## Đăng lên mạng

- **Có chế độ online**: chạy máy chủ ở thư mục `server/` (xem [server/README.md](../server/README.md)) –
  máy chủ phục vụ luôn giao diện này.
- **Chỉ chơi offline** – **GitHub Pages** (đã có sẵn workflow `.github/workflows/pages.yml`): vào
  *Settings → Pages → Source: GitHub Actions*; mỗi lần gộp vào nhánh `main`,
  game tự đăng lên `https://<tên-tài-khoản>.github.io/<tên-repo>/`.
- Hoặc tải thư mục `caro/` lên bất kỳ hosting tĩnh nào (Cloudflare Pages, Netlify,
  hosting trong nước…) – nên chọn nơi truy cập ổn định ở cả hai nước.

## Học cờ: máy có tính cách, phân tích ván, giải đố (học theo chess.com / Lichess)

- **31 nhân vật máy** (`bots.js`) = 6 mức sức cờ × 5 lối đánh + trùm cuối **BOAT**, mỗi người một tên và lời thoại riêng:

  | Mức | Tấn công | Phòng thủ – phản công | Nước đôi | Gài bẫy (dương đông kích tây) | Toàn diện |
  |---|---|---|---|---|---|
  | ~600 | Bé Bưởi | Chị Bảy | Cocobay | Sa Tị | Trình |
  | ~900 | Anh Độ | Khô Gà | Bã Mía | Phượng Lên Đồ | Tê Liệt |
  | ~1200 | Mân Đàn | Phấn Đào | Vardrid | Ba Sáu | Con Gái FIFA |
  | ~1500 | Khá Bảnh | Trà Từ Tay | Người Tày | Tú Sena | Sách Thể Thao |
  | ~1800 | Rung Động | Độc Tày | SVBK | Đi Bộ Vuốt Râu | The Liems |
  | ~2350 | Y Đững | UEFAlona | Penaldo | Hai Ngón | GOAT |
  | ~2700 (trùm cuối) | | | | | **BOAT** |

  **Toàn diện** (`uni`, `i18n-bots-uni.js`): không thiên lối nào, ít lỗi hơn / nghĩ lâu hơn các nhân vật cùng mức – mạnh
  nhất mỗi mức. Đo bằng `bot-match.js` (2 ván đổi bên mỗi khai cuộc): thắng các nhân vật cùng mức 65–82% (mức 1–4),
  60–65% (mức 5); GOAT thắng Y Đững 60%, Hai Ngón 56%, UEFAlona / Penaldo 58%. GOAT, các nhân vật mức ~2350 và The Liems
  dùng sách khai cuộc (`book.js`). Ở mức ~2350 bên đi trước thắng ~80–85% số ván máy – máy.
  Sức cờ: mức 1–3 dùng AI của `rules.js`; từ mức ~1500 dùng `engine.js` với độ sâu / thời gian giới hạn (như các mức Stockfish
  của Lichess – yếu hơn vì nhìn nông hơn, không phải vì đánh bừa): ~1500 sâu 1 + 30 ms, ~1800 sâu 3 + 80 ms, ~2350 900 ms.
  Đo bằng `node server/scripts/bot-match.js` (2 ván đổi bên mỗi khai cuộc): mức trên thắng mức dưới ~71% ở mỗi bậc.
  Phần còn lại của mục này: AI của `rules.js` (mức 1–3, độ sâu / thời gian tìm chuỗi ép)
  với lỗi có chủ đích (đánh "cho vui", quên chặn, không thấy nước thắng). Lối đánh đổi cách chấm điểm nước đi:
  Tấn công coi trọng thế của mình và tìm chuỗi ép (VCF) sớm; Phòng thủ coi trọng thế của đối thủ và chặn sớm mọi nước
  thắng chắc của họ; Nước đôi thưởng ô giao điểm có thế trên nhiều đường; Gài bẫy thưởng nước "nhảy" cách quãng, tránh
  đánh sát nước vừa đi của đối thủ, thưởng thế 3 có khe. Ở engine: trọng số thế mình / thế đối thủ và thưởng khi xếp
  thứ tự nước. Mới vào mở sẵn 3 mức đầu; thắng một nhân vật bất kỳ ở một mức thì mở khoá cả mức sau. 6 nhân vật cũ
  giữ mã (na, ti, bin, mai, minh, rong), người dùng bản cũ không mất lựa chọn. Thứ tự sức cờ đã kiểm bằng cho máy
  tự đấu (mỗi mức thắng mức ngay dưới 20–28 / 32 ván).
- **Ngoại hình nhân vật** (`bot-looks.js`, chỉ có dữ liệu): mỗi nhân vật một ảnh đại diện, một biểu tượng (emoji hoặc ảnh
  nhỏ) và một màu riêng. **Đổi ảnh**: chép ảnh mới (svg / png / jpg / webp, vuông) vào `img/bots/`, sửa đường dẫn
  `avatar` của nhân vật trong `bot-looks.js`, thêm đường dẫn vào `FILES` trong `sw.js` và tăng `CACHE`. Ảnh mặc định sinh
  bằng `node server/scripts/gen-bot-avatars.js` (tóc / mũ theo lối đánh, phụ kiện theo mức). Bảng chọn đối thủ
  (`bot-picker.js`, dùng chung cho Ván mới và Cài đặt) hiện ảnh, biểu tượng, lối đánh và mô tả của từng nhân vật.
- **Phân tích ván** (`analysis.js`, chạy trong Web Worker): bấm "Phân tích" ở thẻ kết quả hoặc khi xem lại ván.
  **Nhanh như Lichess** (chạy hết trên máy người chơi, máy chủ không tốn gì thêm):
  - *Phân tích ngầm khi chơi* (`live-analysis.js`): mỗi nước mới được engine chấm ngay trong một Web Worker riêng
    (400 ms/thế – bằng lượt kỹ của ván ngắn, `analysis.js fullMs`: cả ván ~20 giây một luồng; tạm dừng khi máy đang nghĩ nước / app chạy nền; đi lại thì bỏ phần đã khác). Vừa hết ván thì tạo sẵn các
    Worker phân tích song song (`an-pool.js`).
    Nước nào có thể bị đánh dấu thì chấm luôn thế sau nước tốt nhất để so (`altNeeded`). Hết ván bấm Phân tích là có kết quả
    gần như tức thì (đo ~0,2 giây với ván ngắn). Hoãn một nhịp sau mỗi nước và dừng hẳn Worker khi máy bắt đầu nghĩ, để máy
    có trọn CPU; đi lại / rẽ nhánh trong lúc đang chấm thì bỏ kết quả cũ. Tắt được ở Cài đặt › Cài đặt bàn cờ để tiết kiệm pin.
  - *Hai lượt*: ván chưa được phân tích ngầm (ván của người khác, ván cũ trong Lịch sử đấu) chạy lượt nhanh trước
    (~15–40 ms/thế, hiện kết quả sau 1–2 giây kèm dòng "đang phân tích kỹ hơn"), rồi lượt kỹ chỉ chấm lại các thế
    mới chấm nhanh và thay kết quả. Các thế đã chấm đủ kỹ luôn được dùng lại (`analyzeGame({ evals })`).
    Mở phân tích ván khác khi ván trước còn chạy: huỷ ván trước (dừng Worker), không phải chờ, không hiện lẫn kết quả.
  - *Tất định*: mỗi thế chấm theo **số nút** (160 nút cho mỗi ms của lượt; thời gian chỉ là giới hạn cứng cho máy quá
    chậm) với bảng nhớ mới, điểm lấy trung bình hai lớp cuối (lá cộng điểm "được đi" nên điểm lệch theo độ sâu chẵn / lẻ).
    Cùng ván → cùng kết quả trên mọi trình duyệt / máy / số Worker; các thế đã chấm được nhớ cho mọi ván (`an-pool.js`,
    khoá theo thế dời về gốc toạ độ). Đo chất lượng: `node server/scripts/an-bench.js` (so với bản chấm sâu 400k nút / thế:
    trùng 86,8%, trước đây chấm theo giờ 83,9% và chỉ 90% số nước ra cùng kết quả giữa hai lần chạy).
  Dùng **engine riêng của game** (`engine.js`, tự viết theo ý tưởng của các engine Gomoku mạnh, không dùng mã của họ):
  Alpha-Beta (PVS) làm sâu dần + bảng ghi nhớ thế cờ, chấm điểm theo cửa sổ 5 / 6 ô đúng luật Caro Việt Nam (hàng bị chặn
  hai đầu = 0 điểm, 3 quân không bị chặn = đe doạ thắng), bộ giải chuỗi ép (VCF) riêng có bảng ghi nhớ. Mỗi thế được đổi ra
  khả năng thắng; nước đi xếp loại theo mức tụt (?! ≥ 10%, ? ≥ 18%, ?? ≥ 30%) hoặc theo chuỗi thắng chắc (bỏ lỡ / để thua chắc);
  độ chính xác theo công thức Lichess. Đo được: giải 300/300 bài đố (TB ~9 ms/bài, bộ cũ 288/300 với 300 ms), 57 nước thắng
  mà bộ cũ không xác nhận được đã kiểm bằng bộ vét cạn độc lập; GOAT dùng engine thắng GOAT cũ 9–1.
  **Học từ ván vô địch** (cách các engine cờ vua như Stockfish chỉnh hàm đánh giá – Texel tuning – và vòng "tự đấu – học
  lại" của các engine Gomoku vô địch Gomocup; chỉ học ý tưởng, không dùng mã của họ): mỗi luật có bộ trọng số riêng,
  tách "thế của mình" và "thế của đối thủ" (`EVAL` trong `engine.js`), học từ ~340 nghìn ván Gomocup 2016–2025
  (Freestyle → luật tự do, Standard, Renju, Caro → luật Việt Nam) và ván tự đấu. Engine học xong thắng bản cũ 72%
  (tự do), 61% (tiêu chuẩn), 67% (Renju), 63% rồi thêm 61% sau vòng tự đấu (Việt Nam). Công cụ (chỉ cho người phát triển):
  - `server/scripts/gomocup-import.js` – đọc ván Gomocup (.psq) → `<luật>.jsonl`
  - `server/scripts/selfplay.js` – engine tự đấu sinh thêm ván (luật ít dữ liệu như luật Việt Nam)
  - `server/scripts/tune-eval.js` – học trọng số (hồi quy logistic, Adam; 80% học / 20% kiểm tra)
  - `server/scripts/build-book.js` – dựng sách khai cuộc (`book-data.js`): engine nghĩ 6 giây mỗi thế đầu ván
  - `server/scripts/bot-match.js` – đấu kiểm chứng (chỉ nhận trọng số / thay đổi nào thắng bản cũ); tham số `bal` dùng bộ
    khai cuộc cân bằng; `SPRT=elo0,elo1` dừng sớm khi đủ chứng cứ (`server/scripts/sprt.js`: GSPRT như Fishtest, đếm theo
    cặp ván đổi bên, in Elo ± khoảng tin cậy 95%). `server/scripts/rapfi/rapfi-match.js`: Rapfi tự đấu hai cách nghĩ
  - `server/scripts/an-bench.js` – đo chất lượng phân tích; đã thử, không giữ: chấm thêm các nước sát ngưỡng xếp loại
    (`refine@2` / `refine@3`: 88,4 / 88,7% so với 88,4%, tốn thêm 89 / 134% thời gian)
  - `server/scripts/gen-openings.js` – sinh bộ khai cuộc cân bằng (`openings.json`) cho tự đấu
  - `server/scripts/train-policy.js` – học chính sách nước đi từ ván (`policy-data.js`)

  Tìm kiếm: LMR (giảm độ sâu nước xếp cuối, như Stockfish / Rapfi) bật cho luật tiêu chuẩn – tự đấu 60% trên 192 ván;
  luật khác không lợi nên tắt. Mỗi thay đổi chỉ được giữ khi thắng bản trước trong tự đấu.
  **Nâng cấp theo tài liệu** (Allis "Go-Moku and Threat-Space Search"; Wine – arXiv 2111.01016; ý tưởng của Rapfi / Yixin –
  chỉ học ý tưởng, tự viết, không dùng mã GPL của họ):
  - *Mẫu hình theo ô* (`engine-patterns.js`): với mỗi ô trống, mỗi bên, mỗi hướng: đánh vào thì đường 11 ô thành gì (năm,
    bốn mở, bốn, ba mở, ba, hai…) – phân loại bằng **vét cạn đúng luật thắng** nên đúng cả 4 luật (kể cả "bốn mở thắng ngay",
    "năm bị chặn hai đầu" của luật Việt Nam), ghi nhớ theo mã 3^11; gộp 4 hướng thành mẫu chéo (bốn mở, bốn-ba, ba kép…).
    Mỗi nước chỉ cộng / trừ một chữ số vào mã 11 ô giữ sẵn của 44 (ô, hướng) quanh nó. Đã kiểm khớp tuyệt đối với luật thật
    trên hàng trăm nghìn ô của ván Gomocup (ô thắng, ô "bốn", "bốn mở", ô chặn, ô phòng thủ).
  - *Chuỗi bốn nhanh hơn*: còn 1 nước công thì chỉ "bốn mở" mới thắng (tra mẫu, khỏi đặt thử); còn 2 nước công thì nước
    bốn chỉ thử khi tạo được ô bốn mở mới trên đường qua nó (Allis: nước sau phụ thuộc nước trước – giữ nguyên kết quả trên
    ~7.000 thế); ô chặn duy nhất của một nước bốn là chính ô thắng (trừ luật Việt Nam – chặn đầu cũng được, tra mẫu); ứng
    viên xếp theo mẫu đường thay cho đếm cửa sổ; luật Việt Nam chỉ thử bốn mở ở lá (ba mở đã là đe doạ thắng nên nước bốn
    rất nhiều – tìm sâu hơn có lợi hơn); Renju ghi nhớ nước cấm theo thế. Kết quả trong 300 ms: luật tự do tìm sâu ~6,8 lớp
    (bản trước ~5), Việt Nam ~5,4 (trước ~3,6), Renju ~5,8.
  - *Phòng thủ bắt buộc* (Rapfi / Allis): đối thủ có ô "bốn mở" thì chỉ xét nước làm đối thủ hết ô đó + nước bốn phản công;
    *thắng nhanh*: có ô bốn mở mà đối thủ không có nước bốn nào → thắng chắc.
  - *VCT – chuỗi đe doạ ba / bốn* (`engine-vct.js`, threat-space search của Allis): bên công chỉ đi nước ba / bốn, bên thủ
    xét **mọi** cách phòng (kể cả phản công bằng bốn); chỉ nhận khi mọi nhánh đều thắng (kiểm 75 lần báo thắng bằng cách đánh
    tiếp với engine cũ nghĩ lâu: đúng 75/75). Dùng ở gốc (tìm thắng) và để **kiểm nước định đi**: sau mỗi lớp làm sâu dần,
    nếu sau nước tốt nhất đối thủ có VCT thì bỏ nước đó và tìm lại.
  - *Đo công bằng*: khai cuộc ngẫu nhiên 3 quân lợi cho X tới mức X thắng ~80% bất kể engine nào, nên tự đấu dùng **bộ khai
    cuộc cân bằng** (`server/scripts/gen-openings.js` → `openings.json`, như Gomocup / Stockfish). Bản mới thắng bản trước
    đợt nâng cấp: **Việt Nam 81%, tự do 76%, tiêu chuẩn 82%, Renju 74%** (192 ván mỗi luật, 300 ms/nước, đổi bên mỗi khai
    cuộc; bản cuối, gồm cả chính sách nước đi và học tăng cường bên dưới). GOAT (Toàn diện, 1,3 giây) với các nhân vật cùng mức 2350 (luật Việt Nam, thời gian thật của nhân vật, 96 ván):
    Y Đững 74%, Pháo 76%, Long 76%, Áo 52% (Áo – lối gài bẫy – gần như dùng engine thuần, chỉ nghĩ ít hơn; cho GOAT nghĩ
    2,5 giây cũng chỉ 59% nên giữ 1,3 giây cho người chơi khỏi chờ).
    Đã thử và **không giữ** (không thắng hơn trong tự đấu): bỏ lượt thử (null move), LMR cho mọi luật, độ rộng 8 / 12,
    trọng số mẫu chéo học từ Gomocup cho luật tự do / Renju / Việt Nam (chỉ giữ cho luật tiêu chuẩn), tìm thêm một nước
    phòng ở lá, bỏ lọc chuỗi bốn ở gốc, cửa sổ khát vọng (aspiration window).
  **Trùm cuối BOAT** (Best of All Time – mức 7, lối Toàn diện, nghĩ 3 giây, mở khoá khi thắng một nhân vật ~2350; ảnh
  `img/bots/boat.svg`, chuỗi 4 ngôn ngữ trong `i18n-bots-uni.js`, huy hiệu *Đánh chìm BOAT*). Học máy dùng cho BOAT (và mọi
  nhân vật dùng engine):
  - *Chính sách nước đi học từ ván vô địch* (`server/scripts/train-policy.js` → `policy-data.js`): như mạng policy của
    AlphaGo nhưng thay CNN bằng mô hình log-linear trên mẫu hình (chạy nhanh bằng JavaScript, không cần GPU), học từ ~200
    nghìn thế mỗi luật của ván Gomocup: đoán đúng nước của engine vô địch 31–34% (top-3 55–59%), cách xếp cũ 24–28%
    (top-3 46–51%). Dùng để xếp ứng viên: tự đấu 53% trên 768 ván.
  - *Học tăng cường bằng tự đấu* (luật Việt Nam – ít ván thật nhất): engine tự đấu 4.000 ván → học lại hàm đánh giá từ kết
    quả → lặp lại. Vòng 1 thắng bộ trước 58% (192 ván), vòng 2 thắng vòng 1 53% (384 ván).
  - *MCTS (PUCT như AlphaZero)* dùng chính sách trên làm xác suất tiên nghiệm, tìm kiếm ngắn làm hàm giá trị: **thua**
    Alpha-Beta 40–44% (96 ván / cấu hình) – không có mạng giá trị mạnh (cần GPU, hàng triệu ván) thì MCTS kém Alpha-Beta
    + chuỗi đe doạ ở cờ caro, nên không dùng.
  - Đo: BOAT thắng GOAT 63% (Việt Nam) / 58% (tự do) – 48 ván mỗi luật, cùng engine nên lợi thế đến từ nghĩ lâu hơn.
  - So với nhà vô địch Gomocup **Rapfi** (chạy cục bộ bằng `server/scripts/rapfi/`): Rapfi nghĩ 40 ms / nước vẫn thắng
    engine của game nghĩ 3 giây (engine được 19% tự do, 38% tiêu chuẩn, 38% Renju). Học hàm đánh giá tuyến tính theo
    điểm của Rapfi làm engine kém đi (33–41%) – muốn tới mức vô địch cần mạng nơ-ron (NNUE hoặc CNN + MCTS).
  **BOAT chạy Rapfi (WebAssembly) ở cả 4 luật** (`boat-rapfi.js` + `rapfi/`, như trang Gomocalc; luật Việt Nam: Rapfi-CARO):
  - Rapfi (GPL-3) dựng bằng Emscripten thành `rapfi/rapfi-single-simd128.{js,wasm}` (1,2 MB, 1 luồng, WebAssembly SIMD),
    chạy trong Worker riêng `rapfi/worker.js`, nói giao thức Piskvork; BOAT nghĩ 2,5 giây / nước (`bots.js`: `rapfi.ms`).
  - **Rapfi đa luồng** (Chrome / Edge máy tính ≥ 137): máy chủ gửi `Document-Isolation-Policy: isolate-and-credentialless`
    (`server/src/web.js`; khác COOP / COEP, không làm hỏng cửa sổ đăng nhập Google) → trang có `SharedArrayBuffer` →
    `rapfi/worker.js` nạp bản pthread (`rapfi-*-multi-simd128`), số luồng = số lõi − 1 (tối đa 8; điện thoại 2), bảng băm
    64 MB (điện thoại 16). Đo Rapfi-CARO trong Node: 3 luồng 1.945K nút / giây so với 1 luồng 600K (×3,2), độ sâu 19 → 21
    trong ~1,6 giây; tự đấu Rapfi-CARO 3 luồng với 1 luồng, cùng 200 ms / nước: 3 luồng thắng 44/64 ván (69%). Trình duyệt
    khác / app: bản 1 luồng như cũ. Bản vá `rapfi/build/rapfi-mt.patch` (xem `rapfi/SOURCE.md`).
  - **Tuỳ chọn "Rapfi đa luồng"** (Cài đặt › Cài đặt bàn cờ, mặc định bật – `rapfi-settings.js`, lưu `caro.rapfiMt`): tắt thì
    Worker dựng lại bản 1 luồng (mạng đã có trong Cache Storage). Trình duyệt không cô lập được thì ô bị khoá, ghi rõ chỉ chạy
    1 luồng; bản iOS ẩn ô. **Gợi ý khi máy giật**: trong lúc bản đa luồng nghĩ / nghĩ trước, trang đo khoảng cách giữa hai
    khung hình – 6 lần khựng ≥ 120 ms trong 15 giây thì báo (một lần mỗi phiên) gợi ý tắt "Rapfi đa luồng".
  - **Nghĩ trước** (ponder): sau nước của BOAT, Rapfi nghĩ tiếp trên thế người chơi tới lượt – **không giới hạn thời gian**
    (dừng khi người chơi đi, hết ván, ván mới; app chạy nền thì tạm dừng): người chơi nghĩ càng lâu, BOAT càng xét sâu mọi
    nước người chơi có thể đi và cách đáp lại. Giới hạn an toàn: không chạm / bấm phím 10 phút (`CaroRapfi.IDLE`) thì tạm
    dừng (pin, máy nóng); người chơi quay lại / mở lại app thì nghĩ tiếp đúng thế đó (bảng băm còn nguyên). Bản đa luồng: một lượt tìm liên tục, dừng ngay bằng YXSTOP; bản 1 luồng: lát 300 ms.
    Bảng băm giữ sang nước sau, khung bàn Rapfi giữ nguyên giữa các nước khi còn vừa. Đo (Rapfi-CARO WASM trong Node): nghĩ
    trước 1 giây + 250 ms ≈ nghĩ 500 ms (độ sâu 16,1 → 17,8); tự đấu cùng thời gian mỗi nước, bên nghĩ trước 600 ms thắng
    76/128 ván (59%); bản 3 luồng nghĩ trước 1,2 giây (dừng bằng YXSTOP) với 3 luồng không nghĩ trước, cùng 200 ms / nước:
    thắng 42/64 ván (66%). Đã thử "kịch bản" (YXNBEST 3 nước dự đoán – trúng 85% – rồi chia thời gian nghĩ sẵn từng nước): 44%
    / 64 ván so với nghĩ trên thế người chơi tới lượt; dành 1/3 đào sâu nước dự đoán đầu (trúng ~73%): 50% / 48 ván – giữ
    cách đơn giản (cây tìm kiếm của nó đã gồm các nước dự đoán).
  - **Cách nghĩ mỗi nước** (`rapfi/brain.js`, dùng chung Worker và công cụ đo; học ý tưởng "ponderhit" và chia thời gian
    của các engine cờ vua, không dùng mã của họ). Đo bằng `server/scripts/rapfi/rapfi-match.js` (Rapfi-CARO WebAssembly tự
    đấu, 1 giây / nước, 96 khai cuộc × 2 ván đổi bên, SPRT); cả hai **chưa bật** (`PLAY` trong `boat-rapfi.js`) vì chưa thắng:
    - *Đáp nhanh khi đoán trúng*: người chơi đi đúng nước Rapfi dự đoán lúc nghĩ trước (đã nghĩ ≥ thời gian một nước) thì
      chỉ nghĩ thêm 30% – trúng 36%, TB 350 ms / nước (so với 564), nhưng Elo −21,7 [−53,6; 9,7] (192 ván); nghĩ thêm 50%:
      trúng 33%, 400 / 540 ms, Elo −25,4 [−48,6; −2,4] – yếu hơn rõ. BOAT nghĩ cố định mỗi nước (không có đồng hồ cả ván
      để dồn phần tiết kiệm sang nước khác), nên đáp nhanh chỉ đổi sức lấy tốc độ: không dùng.
    - *Rapfi tự chia thời gian* theo quỹ giờ cả ván (Fischer: quỹ đầu 22 nước, mỗi nước cộng một lượt, kẹp 2 lượt … 3 lần
      quỹ đầu; `INFO time_left` phải gửi sau cùng vì `timeout_turn` / `timeout_match` đặt lại quỹ): Elo +10,9 [−16,5; 38,4]
      (192 ván) – chưa đủ chứng cứ.
  - **Tự giảm tải** (`rapfi-load.js`): máy căng / nóng (Compute Pressure API – Chrome / Edge: `serious` → bớt nửa số luồng,
    `critical` → 1 luồng) hoặc pin ≤ 20% không sạc (Battery Status API) → thôi nghĩ trước; hết căng thì trả lại số luồng
    (`INFO thread_num` lúc đang chạy) và nghĩ tiếp đúng thế đang chờ. Trình duyệt không có các API này: như cũ.
  - **Phân tích hai Worker**: máy đủ RAM (không phải điện thoại) có thêm một Worker Rapfi – chấm hai thế cùng lúc, mỗi
    Worker một đoạn liền các thế (cố định, không tranh việc – kết quả lặp lại được), cùng số nút mỗi thế nên xong nhanh
    gấp ~2; tạo sẵn khi hết ván, rảnh 1 phút thì dừng.
    Đã thử, không giúp: chấm ngược từ cuối ván, bảng băm 64 MB (độ sâu như nhau ở 250 ms / thế).
  - Engine của game – đã thử chấm điểm theo số ô từng mẫu đường thay cho cửa sổ 5 / 6 ô (học từ 1.421 ván Rapfi-CARO tự
    đấu, nhãn = điểm Rapfi): khớp điểm Rapfi hơn (sai số 0,598 so với 0,672) và đi / lùi nhanh gấp ~2, nhưng tự đấu cùng
    thời gian chỉ thắng 31% / 192 ván (mất thông tin số quân trong cửa sổ). Cửa sổ học lại theo cùng dữ liệu: 47% – nên
    giữ bộ cũ; thay vào đó cửa sổ tính bằng mặt nạ bit (cùng kết quả, nhanh hơn ~15%).
  - Mạng NNUE "mix9svq" (CC0, ~10 MB; Renju 2 file) chỉ tải khi bắt đầu ván với BOAT – thử `rapfi/nets/` trên máy chủ,
    rồi jsDelivr, rồi GitHub raw (fork của mình trước, kho gốc sau) – giữ trong Cache Storage `caro-rapfi-nets-v1` (sw.js không xoá), lần sau không tải lại.
  - **Sách khai cuộc riêng của BOAT** (`book-data.js`: `free-rapfi` 152, `std-rapfi` 153, `renju-rapfi` 162 thế – dựng bằng
    `BOOK_RAPFI=wasm node server/scripts/build-book.js free,std,renju 10000 8 4`: đúng bản Rapfi WebAssembly của app nghĩ
    10 giây mỗi thế, 8 nước, 4 nhánh; ~19 phút trên 4 lõi): tối đa 7 quân đầu ván BOAT đi ngay nước trong sách (kể cả khi
    mạng NNUE còn đang tải lần đầu), Renju bỏ nước cấm; trong sách thì không nghĩ trước. Sách của các nhân vật máy khác
    giữ nguyên để không lệch mức Elo.
  - Bàn vô hạn → bàn Rapfi (tự do 20×20, tiêu chuẩn / Renju 15×15): mỗi nước đặt khung bao các quân vào giữa, chừa ≥ 1 ô
    mỗi bên. Không vừa bàn, trình duyệt không có WebAssembly SIMD, tải mạng lỗi / quá 6 giây, Rapfi treo hay trả nước
    sai, bản iOS → nước đó dùng engine của game.
  - **Luật Việt Nam – Rapfi-CARO**: Rapfi không có luật chặn hai đầu, nên Cờ Caro thêm vào bằng bản vá
    `rapfi/build/rapfi-caro.patch` (GPL-3; nhận dạng mẫu hình, sinh nước chặn, tìm kiếm – chi tiết, kiểm đúng luật và đo
    sức: `server/scripts/rapfi/caro/README.md`) → `rapfi/rapfi-caro-simd128.{js,wasm}` (1,3 MB). Không mạng NNUE: đánh giá
    cổ điển với bảng học từ 2.000 ván Rapfi-CARO tự đấu (`rapfi/model-caro.bin`, 27 KB, đi kèm app – không tải gì).
    Kiểm đúng luật: 0 sai khác với `rules.js` trên hàng trăm nghìn lần so. Đo như bảng dưới (bàn Rapfi 20×20): Rapfi-CARO
    1 giây (bản gốc) **73%** (64 ván), bản WebAssembly 0,6 giây (≈ BOAT 2,5 giây trên điện thoại) **78%** (32 ván) – đối
    thủ vẫn là engine của game nghĩ 3 giây (gấp 3–5 lần thời gian); cho engine kiểm mọi nước của Rapfi-CARO không mạnh
    hơn nên chỉ kiểm khi sát mép.
    12 nước đầu ván lấy từ sách `vn-rapfi` (`book-data.js`: cây khai cuộc của sách cũ, Rapfi-CARO nghĩ 10 giây mỗi thế).
    Mạng NNUE riêng cho luật Việt Nam (mục tiêu > 90% với engine của game) đang luyện trên VPS bằng
    `server/scripts/rapfi/caro/nnue/` (tự đấu → huấn luyện → đấu chọn mạng, chạy liên tục); xong sẽ đưa vào BOAT và phân tích.
  - Đo đúng như trong app (`server/scripts/rapfi/boat-match.js`: bàn vô hạn, đặt thế vào bàn Rapfi, engine kiểm khi
    sát mép; 24 ván mỗi ô, khai cuộc cân bằng, đối thủ là engine của game nghĩ 3 giây):

    | Luật | Rapfi 2,5 giây (máy tính) | Rapfi 0,6 giây (≈ điện thoại chậm hơn ~4 lần) |
    |---|---|---|
    | Tự do | **88%** | **83%** |
    | Tiêu chuẩn | **75%** | **75%** |
    | Renju | **75%** | **79%** |

    Trên bàn cố định 15×15 / 20×20 (không phải đặt thế vào khung) Rapfi 1 giây được 94 / 81 / 81%: phần chênh là do thế
    rộng hơn bàn Rapfi phải nhường engine của game, và mép bàn.
  - Phân tích ván: lượt kỹ do Rapfi chấm (`rapfi-analysis.js`; luật Việt Nam: Rapfi-CARO); thế sát mép bàn Rapfi có engine
    của game kiểm chuỗi ép cùng lúc; Rapfi đi ngay không in điểm (có nước thắng ngay / chỉ một nước) thì tự chấm.
    Chấm theo **số nút** (`INFO max_node` = thời gian Rapfi thật nghĩ ~ms − 30 × tốc độ chuẩn WebAssembly 1 luồng theo luật:
    Việt Nam 555K, tự do 99K, tiêu chuẩn 106K, Renju 91K nút / giây), cả ván một khung cố định trên bàn Rapfi, bảng băm xoá
    ở thế đầu rồi giữ suốt ván. Đo (`server/scripts/rapfi/an-bench-rapfi.js`, 300 ms / thế, so với chấm ×8 nút), theo giờ →
    theo số nút: trùng chuẩn Việt Nam 81,5 → 80,5% (12 ván), tự do 89,4 → 87,8% (24 ván) – trong sai số đo; hai lần chạy cùng
    xếp loại 89–96% → **100%** khi Rapfi chạy một luồng (máy nhanh / chậm chỉ khác lúc xong); bản đa luồng – mặc định trên
    Chrome / Edge máy tính – chia số nút cho các luồng mỗi lần một khác nên có thể lệch chút. Xoá bảng băm mỗi thế kém hơn
    (79,1%).
    **Bộ nhớ chấm dùng chung** (`eval-key.js`, `eval-cloud.js`; máy chủ `server/src/evalcache.js`): khi đã đăng nhập, các thế
    đã có người chấm (cùng phiên bản Rapfi + mạng, cùng số nút; khoá chuẩn hoá dời / xoay / lật) lấy từ máy chủ thay vì chấm
    lại; thế chấm mới gửi lên. Máy chủ chỉ trả một thế khi **2 tài khoản khác nhau** (tạo ≥ 1 ngày) gửi kết quả khớp: **cùng
    nước tốt nhất** và khả năng thắng lệch ≤ 4% (hoặc cùng chiều thắng chắc) – một người gửi sai, kể cả chép đúng điểm mà kèm
    nước sai, không làm hỏng được; hai tài khoản thông đồng thì vẫn được. Người gửi lưu dạng mã HMAC của id tài khoản (khoá
    bí mật ở file riêng `DATA_DIR/eval-key`, không nằm trong `caro.db` / bản sao lưu), 30 ngày, xoá khi xoá tài khoản; giới
    hạn 3.000 thế / giờ mỗi tài khoản. Chưa đăng nhập: không gửi gì (`privacy.html`).
  - Giấy phép: trang `licenses.html` (Xem thêm / Cài đặt → *Giấy phép mã nguồn mở*, 4 ngôn ngữ) ghi công Rapfi, toàn văn
    GPL-3 (`rapfi/COPYING.txt`), mã nguồn đúng commit đang dùng (`rapfi/build/rapfi-src-3c94c2a.tar.gz`), cách dựng lại
    (`rapfi/build/build.sh`, `rapfi/SOURCE.md`). CSP máy chủ thêm `'wasm-unsafe-eval'` và 2 CDN của mạng.
  - Bản sao lưu (fork): https://github.com/marseraf7/rapfi và https://github.com/marseraf7/rapfi-networks – Worker tải mạng
    từ fork trước, kho gốc sau; script dựng clone từ fork trước.
  **Phân tích song song** (`an-pool.js`): các thế của ván chia cho min(4, lõi − 1) Web Worker (như Lichess chạy Stockfish
  nhiều luồng) – ván 36 nước trên máy 4 lõi: kết quả nhanh 1,4 giây (trước 2,9), phân tích kỹ xong 6,8 giây (trước 18,4).
  Phân tích ngầm gắn khoá thế cờ vào từng kết quả: đi lại / rẽ nhánh bao nhiêu lần cũng không dùng nhầm (e2e: 300 lần).
  **Sách khai cuộc** (`book-data.js`, 814 thế cho 4 luật, dựng lại bằng engine mới): engine nghĩ 6 giây mỗi thế (gấp ~5 lần
  thời gian GOAT được nghĩ).
  Lấy thêm ván để học: Gomocup – mỗi năm một file `https://gomocup.org/static/tournaments/<năm>/results/gomocup<năm>results.zip`
  (bảng Caro có từ 2021); Renju – cơ sở dữ liệu ván của RenjuNet (renju.net, định dạng RIF); ván Caro Việt Nam của
  người chơi: xuất ván từ chính app (Lịch sử đấu / API `/api/replay/<mã>`) hoặc gửi dãy nước dạng `x,y` mỗi dòng.
  Tối ưu (cùng kết quả, nhanh ~2,5 lần): đọc mỗi đường một lần rồi trượt cửa sổ, ô chặn chỉ xét trên hướng làm thành ô thắng,
  bỏ tính điểm khi đang tìm chuỗi ép; ở gốc bỏ các nước để đối thủ có chuỗi ép. Lối đánh của nhân vật máy chỉ tính theo góc
  nhìn của máy và chỉ đổi thứ tự trong nhóm nước tốt nhất (trước đây làm GOAT "Gài bẫy" yếu hẳn).
  Phân tích: nước đã đi trùng nước tốt nhất của engine thì không bị chấm sai; mức tụt so với thế sau nước tốt nhất cùng độ sâu.
  Ký hiệu: Chưa chính xác `?!` (mới), Xuất sắc `!!` (tự tìm ra chuỗi thắng ≥ 3 nước),
  Tốt nhất `!`, Tốt, Bỏ lỡ `×` (có nước / chuỗi thắng mà không đi), Sai lầm `?` (để đối thủ có chuỗi ép thắng
  trong khi có nước tránh được), Sai lầm nặng `??` (để thua sau 1–2 nước), Thế đã thua, Nước duy nhất `□` (thế chưa ngã
  ngũ mà lọc phòng thủ của engine chỉ còn đúng một nước giữ được, người chơi tìm ra – như Lichess / chess.com; chặn nước
  bốn không tính). Có độ chính xác (%) từng bên – cả ván tính như Lichess: trung bình của (trung bình có trọng số theo độ
  biến động khả năng thắng trong cửa sổ n/10 nước) và (trung bình điều hoà, mỗi nước ít nhất 1 điểm),
  dải màu từng nước, thời điểm quan trọng; trên bàn cờ đánh dấu loại nước và khoanh xanh nước tốt hơn.
  **Thử lại**: bày lại thế cờ trước nước sai để tự tìm nước đúng (máy kiểm tra và tự chặn).
- **Giải đố** (`puzzles.js`, dữ liệu `puzzles.json`): tìm chuỗi nước ép thắng; máy tự chặn sau mỗi nước đúng.
  Các chế độ: *Có xếp hạng* (điểm giải đố kiểu Elo, chọn bài gần điểm của bạn), *Chuỗi đúng* (khó dần, sai là hết),
  *Bài của ngày* (giống nhau cho mọi người). Có Gợi ý, Đáp án (tự đi hết lời giải). Điểm, kỷ lục lưu trên máy.
  Bộ 300 bài sinh tự động: `node server/scripts/gen-puzzles.js [số bài] [hạt giống]` – cho các nhân vật máy
  đấu với nhau, lấy thế cờ sớm nhất có chuỗi ép 2–7 nước (và một bài dễ ở giữa chuỗi), bỏ bài trùng hình
  (kể cả xoay / lật), chấm độ khó theo độ dài chuỗi và số nước "bẫy". Sau đó `node server/scripts/tag-puzzles.js` gắn
  chủ đề **VCF** (thắng chỉ bằng nước bốn) / **VCT** (cần cả nước ba mở), và `node server/scripts/gen-vcf-puzzles.js`
  thêm bài VCF thuần theo luật Gomoku tự do. Hiện có 363 bài: 124 VCF, 239 VCT; mục Giải đố có thêm hai chế độ luyện
  theo chủ đề *Chuỗi nước bốn (VCF)* và *Chuỗi đe doạ (VCT)* (không tính điểm).
- Nút **Về giữa** chuyển thành nút tròn nổi ở góc phải để thanh dưới có chỗ cho **Giải đố**.

## Thi đấu, cộng đồng và tuỳ chỉnh (đợt B/C)

- **Đồng hồ tổng + cộng giờ** (1+1, 3+2, 5+3, 10+5) bên cạnh giới hạn mỗi nước: chọn ở Chơi nhanh, tạo phòng,
  thách đấu, tạo giải. Thanh trên hiện đồng hồ hai bên, đỏ khi còn dưới 10 giây.
- **Luật khai cuộc Swap2** (tuỳ chọn): thẻ hướng dẫn đặt 3 quân, nút chọn bên.
- **Điểm Glicko-2 theo loại thời gian**, dấu ? cho điểm tạm, bảng xếp hạng có tab Siêu chớp / Chớp / Nhanh / Chậm.
- **Hồ sơ người chơi** (`profile.js`): bấm tên ở bạn bè, bảng xếp hạng, phòng, giải đấu. Biểu đồ điểm (chạm / rê để xem),
  thống kê, chuỗi thắng, giải đấu, ván gần đây.
- **Xem trực tiếp** (`watch.js`): mục "Đang diễn ra" trong bảng Online, nút "Xem" cạnh bạn bè đang chơi, nhãn "● Đang đấu"
  và biểu tượng mắt trong trang giải. Chế độ xem chỉ đọc, có nút "Ván khác" / "Thôi xem".
- **Học chơi** (`learn.js`): 9 bài tương tác (năm quân, chặn hai đầu, bốn mở, ba mở, thắng kép, chuỗi nước bốn VCF
  theo luật tự do, chuỗi đe doạ VCT theo luật Việt Nam, thế Nón lá, Renju bốn-ba tránh ô cấm). Các mục giải thích từng
  bước có hình minh hoạ (mọi hình đã kiểm bằng `rules.js`):
  - **Luật chơi**: Caro Việt Nam, Gomoku tự do, Gomoku tiêu chuẩn, Renju, khai cuộc Swap2.
  - **Khai cuộc**: 26 thế khai cuộc chuẩn (13 trực chỉ, 13 gián chỉ, tên Hán – Việt, thế nào X / O thắng),
    Hoa Nguyệt (花月) & Phố Nguyệt (浦月), thế Nón lá.
  - **Chiến thuật**: VCF, VCT.
  - **Lối đánh của máy**: 4 thẻ lối đánh (ảnh nhân vật, mô tả ngắn) mở phần giới thiệu từng lối.
  - **Phim minh hoạ có phụ đề** (`learn-board.js` phát, `learn-demos.js` dữ liệu, `i18n-demos.js` phụ đề 4 ngôn ngữ):
    quân hiện lần lượt, quân mới có vòng sáng, phụ đề theo ngôn ngữ đang chọn (đổi ngôn ngữ thì phụ đề đổi ngay, giữ
    khung đang xem), có nút phát lại / tạm dừng / khung tiếp. Mọi phim được `caro/tests/demos.test.js` kiểm bằng luật
    thật (nước hợp lệ, khung "thắng / đe doạ / chặn / ô cấm" đúng như phụ đề nói, đủ phụ đề 4 ngôn ngữ).
  - **Luyện ngay** (`learn-practice.js`): có ở mọi bước và ngay trong danh sách (nút "Luyện"), kể cả khi đọc lại. Luật
    chơi → ván với máy theo luật đó; khai cuộc → ván Renju với máy bày sẵn 3 quân của một thế (Hoa / Phố Nguyệt hoặc
    ngẫu nhiên trong 26 thế); VCF / VCT → giải đố theo chủ đề; Renju, Nón lá → bài thực hành; lối đánh → bảng chọn đối thủ.
  Mở game lần đầu: thẻ "Bạn chơi Caro tới đâu?" để chọn bài học / đối thủ phù hợp (không chặn bàn cờ).
- **Thành tích** (`habits.js`): chuỗi ngày chơi liên tiếp (lịch 14 ngày) và 19 huy hiệu (thắng từng nhân vật máy,
  giải đố, học xong, online, điểm, vô địch giải). Lưu trên máy; huy hiệu online dựa vào thống kê tài khoản.
- **Chia sẻ ảnh / GIF** (`share.js`): trong chế độ xem lại bấm "Chia sẻ" → ảnh PNG thế cờ cuối hoặc GIF động từng nước
  (mã hoá GIF ngay trên máy, không cần thư viện), hoặc link xem lại. Điện thoại: bảng chia sẻ của hệ thống
  (ứng dụng dùng thêm plugin `@capacitor/filesystem` để ghi file tạm); máy tính: tải file về.
- **Tuỳ chỉnh bàn cờ** (`boardstyle.js`, Cài đặt → Bàn cờ): màu bàn Giấy / Gỗ / Xanh lá / Xanh dương / Đêm,
  kiểu quân X/O mảnh / đậm / quân đá đen trắng, kiểu âm thanh Mặc định / Gõ gỗ / Nhẹ.

## Học từ Lichess (đợt D)

- **Thao tác trong ván** (`gamex.js`, thẻ nổi trên thanh dưới): đếm ngược đi nước đầu ở phòng gặp người lạ,
  "+15 giây cho đối thủ", "Xin đi lại" (phòng riêng / bạn bè) và trả lời lời xin đi lại, "Berserk" ở giải Arena.
  Nút "Đầu hàng" thành "Huỷ ván" khi ván chưa quá 1 nước.
- **Puzzle Storm** (`storm.js`): giải càng nhiều bài càng tốt trong 3 phút, bài khó dần; đi sai mất 10 giây,
  chuỗi đúng 5 / 12 / 20 / 30 bài được cộng 3 / 5 / 7 / 10 giây; kỷ lục lưu trên máy.
- **Độ khó bài đố tính điểm**: Dễ nhất / Dễ / Vừa sức / Khó / Khó nhất (lệch −600 … +600 so với điểm giải đố).
- **Hồ sơ**: thống kê sâu theo loại thời gian và hoạt động 30 ngày; **trang Duyệt** của quản trị viên có số liệu máy chủ.
- **Trang giải**: mục "Ván mất kết nối" – ban tổ chức bấm Công nhận / Huỷ kết quả / Cho đấu lại (`tour-disputes.js`).

## Phím tắt (máy tính)

`←↑→↓` di chuyển · `+`/`-` phóng to/thu nhỏ · `C` về giữa · `N` ván mới · `Ctrl+Z` đi lại

## Giao diện (học theo Lichess)

- **Khung 5 tab** như app Lichess (`shell.js`, `shell.css`): Trang chủ · Câu đố · Học tập · Xem · Xem thêm. Điện thoại: thanh tab
  dưới đáy; màn hình rộng (≥900px): menu chữ trên cùng, Trang chủ 3 cột. Mở app là vào Trang chủ; bàn cờ hiện khi vào ván,
  nút ‹ trên thanh trên của bàn cờ đưa về trang đang xem dở. Nền tối là mặc định (đổi trong Cài đặt → Giao diện).
- **Trang chủ** (`home.js`): thẻ Xếp cặp nhanh (lưới ô thời gian) · Phòng chờ (tạo phòng + sảnh) · Với máy (ô luật × sức cờ, bấm là chơi);
  nút lớn Tạo phòng / Thách đấu bạn / Chơi với máy / 2 người một máy; thẻ "Tiếp tục ván" khi có ván dở.
- **Xem thêm** (`more.js`): tài khoản, Chơi (giải đấu, câu lạc bộ, vào phòng bằng mã), Công cụ, Cộng đồng (bạn bè), Cài đặt.
- **Cài đặt dạng danh sách** (`settings-ui.js`): hàng có giá trị hiện bên phải, công tắc, trang con (Âm thanh, Giao diện có
  bàn cờ xem trước, Cài đặt bàn cờ, Ngôn ngữ, Ván cờ mặc định, Đối thủ máy).
- **Thiết lập ván đấu** (hộp Ván mới, như Lichess): luật, thời gian, đối thủ, bên X / Ngẫu nhiên / O.
- **Thời gian tuỳ chỉnh** (`timectl.js` dùng chung máy chủ + trình duyệt, `tc-picker.js`): 3 thẻ Không giới hạn · Mỗi nước · Đồng hồ;
  thanh trượt số giây mỗi nước (5…120) hoặc "phút + giây cộng" (1…180 phút, 0…180 giây) + ô chọn nhanh. Dùng cho Ván mới,
  Cài đặt, Tạo phòng, Thách đấu. Chơi trên máy cũng có đồng hồ tổng (`local-clock.js`): chạy từ sau nước đầu, tạm dừng khi
  mở trang / hộp thoại, giữ thời gian còn lại khi tải lại trang. Lưới ghép trận ở Trang chủ có 9 ô đồng hồ + giây mỗi nước + Tuỳ chỉnh.
- **Màn chơi** (`player-strips.js`, `game.css`): thẻ người chơi trên (đối thủ) / dưới (mình) với ảnh, tên, Elo, quân X / O và đồng hồ;
  thẻ của bên tới lượt sáng lên. Điện thoại: thanh công cụ phẳng sát đáy (Ván mới · Đi lại · Phân tích · Về giữa · Cài đặt);
  máy tính rộng: thẻ người chơi ở cột phải như Lichess.
- **Tab Câu đố** (`puzzle-home.js`, `pages.css`): thẻ "Câu đố hôm nay" có bàn cờ thu nhỏ + nút Giải ngay, các chế độ dạng danh sách.
  Tab Học tập, Xem cũng chuyển sang khối danh sách; tab Xem có thêm lối tắt Giải đấu / Xếp hạng / Lịch sử.
- **Lịch sử đấu** (`history.js`, máy chủ `server/src/hub/history.js`): lưu tối đa 300 ván / tài khoản, mỗi lần tải 20 ván.
  Chủ lịch sử chọn ai xem được: Công khai · Bạn bè · Chỉ mình tôi. Xem lịch sử người khác từ hồ sơ của họ;
  mỗi ván có Xem lại, Phân tích (chạy trên máy người xem), Chia sẻ.
- **Lịch sử đấu trên máy này** (`local-games.js` kho, `local-history.js` danh sách, `local-save.js` hỏi lưu + cài đặt):
  hộp thoại Lịch sử đấu có 2 thẻ *Trên máy này* · *Online*; mở được cả khi offline / là khách. Ván với máy, 2 người trên
  một máy và ván online chơi bằng tài khoản khách (máy chủ không lưu) được lưu ngay trên thiết bị – localStorage, khoá
  `caro.lg.*`, tối đa 200 ván, không gửi lên máy chủ. Chơi xong rồi thoát ván (ván mới, rời phòng, về trang, mở lại app)
  thì hỏi "Bạn đang offline / đang chơi bằng tài khoản khách… lưu lịch sử đấu trên máy này?" (có "Luôn lưu, không hỏi lại").
  Nhiều ván chờ (tái đấu, loạt Bo3) thì hỏi một lần khi rời phòng, mỗi ván một ô chọn; không bao giờ hỏi khi đang có ván
  online. Esc / chạm ra ngoài: giữ ván, hỏi lại lần sau. "Đi lại" sau khi hết ván: bỏ ván đó (đã tự lưu thì xoá).
  Phân tích ván đã lưu thì lưu kèm kết quả (mở lại hiện ngay). Đầu thẻ ghi nơi lưu + dung lượng; "Chọn để xoá" chọn nhiều
  ván / tất cả – xoá là xoá hẳn khỏi bộ nhớ máy, không cần thêm bước nào. Cài đặt → *Lịch sử đấu trên máy này*: bật / tắt lưu,
  bật / tắt hỏi, **ván online của tài khoản** (Không lưu trên máy · Lưu tất cả · Hỏi từng ván), nơi lưu + dung lượng, mở
  danh sách, xoá toàn bộ. Thẻ Online có nút "Lưu về máy" từng ván và "Lưu tất cả ván đang hiện về máy" (không lưu trùng).
- **Thiết bị** (`devices.js`, máy chủ `server/src/hub/devices.js`): Cài đặt tài khoản (hoặc Xem thêm → Thiết bị) liệt kê
  nơi tài khoản đang đăng nhập như Google / Telegram – app hay trình duyệt, hệ điều hành, đời máy, IP, đăng nhập lúc nào,
  hoạt động lần cuối / đang trực tuyến; đăng xuất từng thiết bị hoặc mọi thiết bị khác (thiết bị đó về làm khách ngay).
  Đổi mật khẩu cũng đăng xuất ngay các thiết bị khác đang mở.
- **Thanh trên** (`topbar.js`, `topbar.css`, như Lichess): ô **tìm kỳ thủ** có gợi ý khi gõ (`player-search.js`; dùng chung cho
  ô kết bạn – gợi ý `@tennguoichoi`), **Đăng nhập / Đăng ký** khi là khách hoặc ảnh + tên khi đã đăng nhập, **bánh răng Cài đặt
  nhanh** (`quick-settings.js`): Ngôn ngữ, Âm thanh, Giao diện, Bàn cờ, Quân cờ, Ảnh nền, Tất cả cài đặt; cuối bảng **Ping**
  (thời gian tin đi – về máy chủ) và **Máy chủ** (độ trễ xử lý trên máy chủ). Lựa chọn lấy từ chính trang Cài đặt và đổi qua
  `CaroApp.setSetting` nên giống hệt đổi trong Cài đặt. Màn hình rộng: cuối menu trên cùng; điện thoại: đầu Trang chủ.
- **Thanh trên co giãn**: bánh răng Cài đặt luôn nằm trong màn hình ở mọi bề rộng (kể cả Windows phóng to 125–150 %):
  ≥ 1400 px đủ tên; 1280–1399 px bỏ tên (còn ảnh); 900–1279 px bỏ chữ logo, ô tìm thu về kính lúp; < 1060 px bỏ biểu tượng tab.
  Tên dài cắt "…" (tối đa 120 px). Khách: "Đăng nhập" + "Đăng ký" (chữ ngắn), điện thoại hẹp còn logo.
- **Cài đặt nhanh – Giao diện** như Lichess: Sáng / Tối / Theo hệ thống, **Bo tròn** 0–20 px (`corners.js`, chạy trong `<head>`;
  chưa chỉnh thì giữ dáng mặc định) và **Ảnh nền**. **Âm thanh**: bật / tắt, **âm lượng** 0–100 %, 10 kiểu (cổ điển, gỗ, nhẹ, quân đá,
  piano, 8-bit, bong bóng, rô-bốt, tương lai, phím bấm – tổng hợp bằng Web Audio, không cần file). **Bàn cờ**: 13 màu.
- **Hồ sơ – bạn bè**: Kết bạn → thông báo "Đã gửi lời mời kết bạn", nút thành **Huỷ kết bạn** (huỷ lời mời); họ mời mình →
  **Chấp nhận kết bạn**; đã là bạn → **Huỷ kết bạn**. Nút tự đổi khi danh sách bạn bè đổi.
- **Bong bóng chat** (`chat-bubbles.js`, như Messenger): nút tròn góc phải dưới (số tin chưa đọc) → danh sách bạn bè kèm trạng thái
  (`presence.js`: đang online · đang chơi *Ghép trận nhanh · 3+2* · đang chơi với máy · *BOAT* · đang giải đố / học · hoạt động
  *5 phút trước*). Màn hình rộng: cửa sổ chat gắn đáy (tối đa 2), thu nhỏ thành chat head; tin mới từ người chưa mở → chat head
  có số tin. Điện thoại: mở hộp chat toàn màn hình.
- **Số kỳ thủ online / số ván đang đấu** (`online-count.js`) ở góc phải dưới Trang chủ: số thật máy chủ đếm, gửi kèm pong.
- **Ảnh nền** (`backdrop.js`, `img/backdrop.webp` 1000×1000, 64 KB): bật / tắt trong Cài đặt → Giao diện hoặc Cài đặt nhanh,
  mặc định tắt, phủ lớp màu nền cho chữ dễ đọc; bàn cờ không có ảnh nền.
- **Vị trí thanh công cụ** (`bar-pos.js`, Issue #128): thanh dưới ván đấu đặt ở ngang dưới / ngang trên / dọc trái / dọc phải;
  kéo thả trực tiếp chỉ đổi trong ván hiện tại (hết ván về vị trí đã lưu), chọn trong Cài đặt → Giao diện thì lưu lâu dài.
- **Giao diện ván đấu** (`matchui.js`, Issue #128): trang con mới trong Cài đặt, xem trước giao diện ván đấu như khi thi đấu
  (thanh trên, thẻ người chơi, bàn cờ mẫu, thanh công cụ, nút Xin đi lại); kéo thả thanh công cụ (snap 4 vị trí) và nút Xin đi lại
  ngay trong khung xem trước, thay đổi áp dụng ngay cho ván thật; có nút Về mặc định. Khung xem trước theo đúng máy đang dùng
  (full-width trên điện thoại, tối đa 560px trên tablet/máy tính — không còn khung 360px cố định); nút thanh giả lập dùng đúng
  luật nút thanh thật nên chữ không bẻ dòng, thanh không che thẻ người chơi, nút Xin đi lại đứng tách khỏi thanh. Tùy chọn
  "Chữ trên thanh công cụ" (`bar-pos.js`: `caro.barlabels`): Hiện chữ hoặc Chỉ biểu tượng, áp cho cả thanh thật lẫn khung xem trước.
- **Chế độ tập trung** (`focus-mode.js`, Issue #128): chỉ để lại bàn cờ — ẩn thanh trên, thẻ người chơi, thanh công cụ, nút Về giữa,
  thẻ nổi, bong bóng chat và toast (thẻ kết quả vẫn hiện); góc trên bên trái có logo + nút thoát, thoát bằng Esc hoặc bấm nút đó;
  chỉ có hiệu lực trong phiên, điểm vào từ menu 3 gạch (hạng mục 7).
- **Lời thách đấu** (Issue #128): thẻ "Đang chờ nhận lời" dạt sang bên phải + đếm ngược 5 phút (đồng hồ cát, khác đồng hồ thời gian
  mỗi nước), hết giờ tự hủy; máy chủ đổi TTL lời mời 60 giây → 5 phút (`server/src/hub/shared.js`, khớp đếm ngược máy khách).
  Thách đấu còn gửi kèm tin nhắn DM mang mã lời mời (`challenge-msg.js`): bên nhận vẽ thành thẻ bấm được Chấp nhận / Từ chối
  (cả bong bóng desktop lẫn hộp chat mobile, thẻ vẽ lại thành "đã hết hạn" khi lời mời biến mất), bên gửi thấy dòng thông báo.
  Thẻ lời mời nổi gọn lại: một ô hẹp (tối đa 340px) dạt hẳn sang phải, không đè thanh công cụ; đồng hồ đếm ngược chỉ cập nhật
  chữ mỗi giây, không vẽ lại thẻ nên không nhấp nháy (trước đây ticker vẽ lại innerHTML mỗi giây làm animation pop chạy lại).
  Thẻ thách đấu nhận được có thêm nút góc trên phải: − thu gọn thành bong bóng chat kèm đồng hồ đếm ngược (bấm bong bóng
  khôi phục lại thẻ), × tắt thẻ nổi — tắt thẻ không gửi từ chối và không xóa lời mời: thẻ trong đoạn chat vẫn còn nút
  Nhận/Từ chối, hộp thoại Online vẫn còn lời mời (muốn từ chối hẳn thì bấm Từ chối). Thẻ nhận hiện đầy đủ cũng có đồng hồ
  đếm ngược 5 phút (cùng TTL máy chủ), cập nhật mỗi giây như thẻ chờ, kể cả khi thu gọn thành bong bóng.
- **Chat nhanh** (Issue #128): 2 nút bấm là gửi trên ô nhập chat (cả bong bóng desktop lẫn hộp chat mobile) — "Okeeee"
  (giữ nguyên cả 4 ngôn ngữ, vốn là câu cửa miệng chơi game) và "Hẹn gặp lại" (vi / See you again / До встречи / 再见);
  câu gửi đi là bản theo ngôn ngữ giao diện của người gửi.
- **Menu 3 gạch cuối thanh công cụ** (`bar-menu.js` + `draft-mode.js`, Issue #128): nút ☰ cuối 4 thanh công cụ trong ván
  (trừ thanh luyện tập do study-trainer.js vẽ lại); menu gồm Lật ngang / Lật dọc bàn cờ (lật ở tầng ánh xạ
  board-view.js nên bấm vẫn đúng ô, kéo / chụm / quán tính / zoom cũng đổi dấu theo), Chế độ tập trung, Quân nháp X / O
  (quân mờ viền chấm, chỉ phủ máy khách, bấm lại cùng loại thì gỡ, nước thật / đi lại / ván mới tự xóa) và Xóa hết quân nháp.
- **Vẽ đường chuột phải** (`draw-lines.js`, Issue #128; chỉ máy tính): nhấn phải vào một ô rồi kéo — đường thẳng bám theo ô,
  bắt theo 1 trong 8 hướng (ngang / dọc / chéo 45°, ranh giới 22,5° như Lichess); vẽ được nhiều đường, màu đường là màu quân
  người vẽ đang cầm (online: bên của mình; đánh máy: quân người chơi; 2 người một máy: lượt hiện tại); nước thật / đi lại /
  ván mới xóa hết đường.
- **Thanh lăn trang** (Issue #128; chỉ CSS, `shell.css`): trước đây chính khung cuộn `.pg-body` bị bóp về 760px nên lăn chuột
  ở lề ngoài không cuộn được gì; giờ khung cuộn giữ full-width, từng khối con tự co về 760px và căn giữa (kể cả các trang
  con `.sp` qua form `display: contents` của trang Cài đặt) — nhìn y hệt trước, nhưng lăn ở đâu cũng cuộn.
- **Ảnh đại diện** (`avatar.js`): thẻ tài khoản → Đổi ảnh đại diện. Ảnh được cắt vuông, thu nhỏ 128×128 và nén WebP (không
  hỗ trợ thì JPEG) ngay trên máy, tối đa 10 KB; hiện ở thẻ tài khoản, thanh trên, hồ sơ, bạn bè, gợi ý tìm kiếm.
- Các hộp thoại cũ (Online, Giải đố, Học chơi, Cài đặt) được `CaroShell.proxy()` chuyển thành trang: mã cũ vẫn gọi
  `showModal()` / `close()` như trước.
- **Phông Noto Sans** (giống Lichess), lưu trong `fonts/`, không tải từ dịch vụ ngoài; đủ dấu tiếng Việt và chữ Nga,
  chữ Hán dùng phông Noto Sans SC / PingFang của máy. Trang tiếng Việt chỉ tải ~49 KB phông.
- **Thang cỡ chữ** duy nhất trong `style.css` (`--fs-2xs` … `--fs-xl`): co giãn theo bề rộng màn hình bằng `clamp()`
  và tính theo `rem` (theo cỡ chữ người dùng đặt). Không ghi cỡ chữ bằng px ở chỗ khác; ô nhập luôn ≥16px (iOS không tự phóng to).
- **Biểu tượng SVG** (`index.html`, `<symbol id="i-…">`): nét 2px cùng một kiểu, thay cho ký tự / emoji vốn hiện khác nhau trên mỗi máy.
- **Nút chọn dạng phân đoạn** (`.seg`): các lựa chọn liền một khối trên một hàng; ô radio thật vẫn còn (trong suốt, phủ kín ô)
  để bàn phím, trình đọc màn hình và kiểm thử dùng được.
- **Chơi nhanh**: lưới ô như Lichess – bấm một ô là tìm trận ngay với thời gian đó.
- Hiệu ứng mở hộp thoại / bấm nút ngắn; tắt hết khi máy bật "giảm chuyển động".

## Kiểm thử

```bash
node caro/tests/rules.test.js
node caro/tests/engine-position.test.js  # chốt chặn C3: thế trải quá rộng bị từ chối có kiểm soát
node caro/tests/study.test.js    # phân tích ván, nhân vật máy, kiểm từng bài đố có lời giải đúng
node caro/tests/demos.test.js    # phim minh hoạ phần Học: nước hợp lệ, đúng như phụ đề, đủ 4 ngôn ngữ
```

Kiểm thử trình duyệt cho giải đấu (cần Playwright + Chromium; mỗi kịch bản tự bật máy chủ trên dữ liệu tạm,
ảnh chụp màn hình lưu ở `E2E_OUT` hoặc thư mục tạm):

```bash
node caro/tests/e2e/tour-basic.e2e.js    # câu lạc bộ, Arena, loại trực tiếp
node caro/tests/e2e/tour-stages.e2e.js   # vòng bảng (xếp bảng tay) → playoff, Thụy Sĩ → nhánh thắng – thua
node caro/tests/e2e/study.e2e.js         # nhân vật máy, phân tích ván + Thử lại, giải đố (3 chế độ)
node caro/tests/e2e/attention.e2e.js     # tiêu đề tab báo lượt, hết ván, đổi ngôn ngữ; kết nối chết lặng thì tự kết nối lại
node caro/tests/e2e/live.e2e.js          # phân tích ngầm khi chơi (hết ván có ngay), phân tích hai lượt, công tắc trong Cài đặt
node caro/tests/e2e/play2.e2e.js         # đồng hồ + Swap2, xem trực tiếp, hồ sơ, học chơi, thành tích, chia sẻ ảnh/GIF, bàn cờ
node caro/tests/e2e/batchd.e2e.js        # huỷ ván, nước đầu, đi lại, +15 giây, thống kê sâu, số liệu máy chủ, ván giải mất kết nối, Storm, ảnh og
node caro/tests/e2e/boat-rapfi.e2e.js    # BOAT chạy Rapfi ở 3 luật + Rapfi-CARO ở luật Việt Nam, mạng lấy từ bộ nhớ đệm, trang giấy phép (RAPFI_NETS=<thư mục mạng> nếu không ra được Internet)
node caro/tests/e2e/localhist.e2e.js     # Lịch sử đấu trên máy (hỏi lưu khi khách / offline, chọn nhiều ván để xoá, phân tích lưu kèm, Cài đặt), Thiết bị
node caro/tests/e2e/journey.e2e.js       # hành trình người chơi: quét mọi hộp thoại 4 ngôn ngữ × 360/1280 px, luật Swap2/Renju, chạm thật trên điện thoại, online + xem ván
node caro/tests/e2e/friends-chat.e2e.js  # thanh trên với tên dài ở mọi bề rộng (khách / đăng nhập, vi / ru), nút Kết bạn ↔ Huỷ kết bạn, bong bóng chat + trạng thái bạn bè
node caro/tests/e2e/quickmatch.e2e.js    # xếp cặp nhanh: ghép lần 2 từ Trang chủ tự vào bàn cờ + đi được nước đầu, thẻ "Quay lại ván" đúng mã phòng, lệnh cấm tìm trận + đếm ngược
node caro/tests/e2e/topbar.e2e.js        # thanh trên: tìm kỳ thủ, Đăng nhập / Đăng ký, Cài đặt nhanh + ping, số kỳ thủ / ván, ảnh nền, ảnh đại diện
node caro/tests/e2e/boot.e2e.js          # mở / tải lại khi mạng chậm: Trang chủ hiện ngay (không phải bàn cờ trống), service worker lấy file từ bộ nhớ đệm trước
node caro/tests/e2e/devices.e2e.js       # bố cục đa thiết bị: điện thoại (360/390/430 px), iPad dọc/ngang (768/820/1024/1180 px), xoay màn hình, 4 ngôn ngữ
```

## Cấu trúc

| File | Nội dung |
|---|---|
| `rules.js`, `rules-ai.js` | 4 luật thắng, nước cấm Renju; AI cục bộ (ứng viên, chấm điểm, VCF, chọn nước) – dùng chung cho trình duyệt, Worker và Node (Node: `rules.js` tự nạp `rules-ai.js`) |
| `app.js` | Điều phối: trạng thái ván, lưu trạng thái, máy đánh, thanh trên, kết quả, `window.CaroApp` |
| `app-clock.js`, `app-online.js`, `app-dialogs.js`, `app-ext.js`, `app-ai.js`, `app-status.js` | Phần ván của `app.js`: đồng hồ; chơi / xem online; bảng Ván mới + Cài đặt; bàn cờ cho module khác (giải đố, bài học) + thông tin thẻ người chơi; máy đánh (Worker, mở khoá nhân vật); dòng lượt / tỉ số, báo tới lượt, thẻ kết quả ván |
| `board-view.js`, `board-input.js`, `board-replay.js` | Bàn cờ: vẽ canvas + camera (zoom, kéo, quán tính); chạm / chuột / phím; chế độ xem lại ván |
| `premove.js` | Đặt trước nước đi (premove, ý tưởng từ Lichess): ván online chưa tới lượt thì chạm ô để đặt trước, tới lượt là tự đánh; bật / tắt trong Cài đặt → Bàn cờ |
| `ai-worker.js` | Chạy AI (nhân vật máy) và phân tích ván trong Web Worker để giao diện không bị khựng |
| `bots.js` | 31 nhân vật máy (6 mức × 5 lối đánh + trùm cuối BOAT): số liệu sức cờ, trọng số lối đánh, sách khai cuộc, `botMove` |
| `policy-data.js` | Trọng số chính sách nước đi theo luật (sinh bởi `server/scripts/train-policy.js`) – engine dùng để xếp ứng viên |
| `an-pool.js` | Phân tích ván song song trên nhiều Web Worker (chấm thế + thế sau nước tốt nhất), `study.js` chỉ còn xếp loại |
| `book.js`, `book-data.js` | Sách khai cuộc của nhân vật mức cao: tra thế cờ (chuẩn hoá xoay / lật / dời) → nước đã phân tích sẵn |
| `engine.js` | Engine phân tích (hub): `analyse()` – chuỗi ép ở gốc, làm sâu dần có kiểm nước định đi; gom các phần `engine-*.js` (dùng chung trình duyệt, Worker, Node) |
| `engine-patterns.js` | Mẫu đường / mẫu chéo theo ô (vét cạn đúng luật cả 4 luật, bảng tra theo mã 11 ô) |
| `engine-position.js` | Thế cờ của engine: đi / lùi, cập nhật dần mẫu hình, ô thắng, khoá Zobrist |
| `engine-renju.js`, `engine-eval.js`, `engine-moves.js` | Gắn vào thế cờ: nước cấm Renju; chấm điểm (trọng số học từ Gomocup, lối đánh); sinh nước, nước bốn, ô chặn, phòng thủ bắt buộc |
| `engine-search.js` | Alpha-Beta (PVS) làm sâu dần, bảng ghi nhớ, chuỗi bốn (VCF) ở lá và ở gốc |
| `engine-vct.js` | Chuỗi đe doạ ba / bốn (VCT – threat-space search của Allis): tìm thắng và kiểm nước định đi |
| `boat-rapfi.js`, `i18n-rapfi.js` | BOAT gọi Rapfi (Worker) ở 4 luật (luật Việt Nam: Rapfi-CARO): tải mạng khi cần, đặt thế vào bàn Rapfi, dự phòng engine của game |
| `rapfi-board.js` | Đặt thế cờ lên bàn cố định của Rapfi (giữ khung giữa các nước), engine của game kiểm thế sát mép |
| `rapfi-settings.js` | Ô "Rapfi đa luồng" trong Cài đặt; đo khung hình khi bản đa luồng chạy, máy giật thì gợi ý tắt |
| `rapfi-ponder.js` | Nghĩ trước của BOAT trên thế người chơi tới lượt: tạm dừng khi bỏ máy / chạy nền / máy căng, nghĩ tiếp đúng thế đó |
| `rapfi-load.js` | Tự giảm tải Rapfi: Compute Pressure + pin yếu → thôi nghĩ trước, bớt luồng |
| `rapfi-analysis.js` | Phân tích ván bằng Rapfi theo số nút, hai Worker, nhãn "Nước duy nhất" |
| `eval-key.js`, `eval-cloud.js` | Bộ nhớ chấm dùng chung: khoá thế chuẩn hoá (dời / xoay / lật, dùng chung máy chủ); hỏi / gửi máy chủ khi đã đăng nhập |
| `rapfi/` | Rapfi WebAssembly (GPL-3): `worker.js`, `brain.js` (cách nghĩ mỗi nước, đọc chuỗi nước tốt nhất), `rapfi-single-simd128.{js,wasm}`, `rapfi-caro-simd128.{js,wasm}` (Rapfi-CARO), mô hình cổ điển + `model-caro.bin`, `COPYING.txt`, `SOURCE.md`, `build/` (mã nguồn, bản vá Rapfi-CARO, cách dựng) |
| `licenses.html` | Giấy phép mã nguồn mở (Rapfi GPL-3, mạng CC0, phông OFL) – 4 ngôn ngữ, dùng `privacy.js` |
| `contact.html` | Liên hệ và yêu cầu (vi / en / ru / zh): liên hệ, báo cáo nội dung, xoá tài khoản (địa chỉ web cho Google Play), dữ liệu, phản đối quyết định – điểm liên hệ DSA Điều 11–12 |
| `terms.html` | Điều khoản dịch vụ (vi / en / ru / zh, dùng `privacy.js`); phiên bản ở `server/src/terms.js`, quy trình ở `docs/dieu-khoan-dich-vu-02-12-2026.md` |
| `connector.html`, `policy-page.css` | Hướng dẫn connector Caro x Gomoku cho Claude (máy chủ MCP `server/src/mcp/`) – 4 ngôn ngữ, dùng `privacy.js`; kiểu trang chữ dùng chung với `privacy.html` |
| `attention.js` | Ván online: tiêu đề tab "Đến lượt bạn" / "Đang chờ đối thủ", biểu tượng tab nhấp nháy khi tới lượt mà đang ở tab khác; giữ màn hình sáng khi đang có ván và đang ở bàn cờ (Wake Lock) |
| `live-analysis.js` | Phân tích ngầm ván đang chơi trong Web Worker riêng; `study.js` lấy các thế đã chấm qua `CaroLive.evalsFor` |
| `analysis.js` | Phân tích ván: xếp loại từng nước, độ chính xác, kiểm tra nước thắng / nước giữ thế (dùng chung trình duyệt, Worker, Node) |
| `study.js`, `study-trainer.js`, `puzzles.js` | Bảng phân tích trong chế độ xem lại, "Thử lại"; luyện tập trên một thế cờ (dùng chung cho Thử lại / Giải đố / bài học); Giải đố (tính điểm, chuỗi, bài của ngày, VCF / VCT). Mượn bàn cờ của `app.js` qua `CaroApp.enterExt` |
| `an-explore.js`, `an-graph.js`, `an-banner.js` | Phân tích sau ván (phần thêm): đi thử tự do khi xem lại (chạm ô trống), "Tìm nước tốt hơn", dòng máy gợi ý 4 nước; biểu đồ kéo để tua + thời điểm quan trọng; dòng "Phân tích nhanh" trên thẻ kết quả ván với máy |
| `swap.js` | Luật Swap2: thẻ hướng dẫn đặt quân, nút chọn bên |
| `watch.js` | Xem trực tiếp: danh sách "Đang diễn ra", nút Xem (bạn bè, trận trong giải), chế độ người xem |
| `profile.js` | Hồ sơ người chơi: điểm từng loại + biểu đồ, thống kê, ván gần đây |
| `learn.js`, `habits.js` | Học chơi (9 bài + giải thích luật, khai cuộc, chiến thuật, lối đánh) + thẻ chào người mới; chuỗi ngày chơi + huy hiệu |
| `learn-board.js`, `learn-demos.js`, `learn-practice.js` | Phần Học: hình bàn cờ + trình phát phim có phụ đề; dữ liệu phim; nút "Luyện ngay" |
| `bot-looks.js`, `bot-picker.js`, `img/bots/` | Ngoại hình nhân vật máy (ảnh, biểu tượng, màu – sửa được); bảng chọn đối thủ dùng chung |
| `share.js` | Ảnh PNG / GIF động của ván để chia sẻ |
| `boardstyle.js` | Màu bàn, kiểu quân (chạy trong `<head>`), hàm vẽ quân dùng chung |
| `puzzles.json` | 363 bài đố (thế cờ, bên đi, độ dài chuỗi, độ khó, lời giải, chủ đề VCF / VCT, luật nếu khác luật Việt Nam) |
| `sound.js` | Âm thanh tạo bằng Web Audio (không cần file âm thanh) |
| `langs.js`, `i18n/<mã>/*.js` | Danh sách 8 ngôn ngữ (mã, tên tự gọi, `<html lang>`, Intl, hreflang, dự phòng), nhận ra ngôn ngữ trình duyệt (`CaroLangs.fromTag`) – dùng chung với máy chủ (`server/src/langs.js`). `i18n/<mã>/`: chuỗi của ngôn ngữ thư mục (zh-Hant, ja, ko, cs) – bản gộp xếp vào gói ngôn ngữ, trang từng file do `i18n.js` tự chèn |
| `i18n.js`, `i18n-rules.js`, `i18n-bots.js`, `i18n-demos.js`, `i18n-shell.js`, `i18n-tc.js`, `theme.js` | Bản dịch 4 ngôn ngữ (`i18n-shell.js`: khung trang, Trang chủ, Cài đặt; `i18n-tc.js`: thời gian, Thiết lập ván đấu; `i18n-rules.js`: luật + phần Học, `i18n-bots.js`: lối đánh, tên và lời thoại 24 nhân vật, `i18n-demos.js`: phụ đề phim minh hoạ); giao diện Sáng/Tối/Hệ thống |
| `i18n-online.js`, `i18n-online-msg.js`, `i18n-play.js`, `i18n-replay.js`, `i18n-analysis.js`, `i18n-account.js`, `i18n-social.js`, `i18n-tour.js`, `i18n-tour-stages.js`, `i18n-club.js`, `i18n-study.js`, `i18n-puzzles.js`, `i18n-bots-old.js`, `i18n-learn.js` | Chuỗi 4 ngôn ngữ tách từ `i18n.js` theo chủ đề: phòng / sảnh / thách đấu; trong ván (hoà, Swap2, xem, phát lại, chia sẻ); tài khoản; bạn bè, tin nhắn, xếp hạng, hồ sơ; giải đấu; thể thức + khiếu nại; CLB; phân tích ván + Thử lại; giải đố + Storm; 6 nhân vật máy đầu tiên + mở khoá đối thủ; học chơi + huy hiệu. Nạp ngay sau `i18n.js` |
| `online.js`, `online-auth.js`, `online-friends.js`, `online-room.js`, `config.js` | Chế độ online (lõi kết nối trong `online.js`; tài khoản / đăng nhập, bạn bè + lời mời, phòng + kết thúc ván ở 3 file `online-*.js`): kết nối máy chủ (ping mỗi 10 giây, trượt 2 lần liên tiếp thì tự kết nối lại; quá 10 giây chưa có "welcome" cũng kết nối lại; máy chủ cũ chưa có lệnh ping thì thôi ping, không báo lỗi), tài khoản, bạn bè, phòng, thách đấu |
| `native.js` | Chỉ có tác dụng trong ứng dụng Android / iOS ([`app/`](../app/README.md)): nút Back, chia sẻ, rung, đăng nhập Google gốc |
| `host-detect.js`, `host.css`, `i18n-host.js`, `portal.js`, `portal-crazygames.js` | Chạy trong nền tảng khác. Bản cổng game (`window.CARO_PORTAL` = `crazygames` \| `itch`, đặt lúc đóng gói bởi [`server/scripts/build-portal.js`](../server/scripts/build-portal.js)): khách mặc định, ẩn đăng nhập / link ra ngoài / chat tự do, không service worker, tiếng Anh mặc định, `CARO_SRC`; SDK CrazyGames v3 mức Basic (loading / gameplay start–stop, muteAudio). `portal*.js` chỉ có trong gói bản cổng |
| `host.js`, `host-telegram.js`, `host-vk.js`, `vendor/vk-bridge.js` | Mini App Telegram / VK (`window.CARO_HOST`, `CaroHost`): `host-detect.js` nhận ra nền tảng trước khi thư viện nạp, chèn `telegram-web-app.js` (chính thức) hoặc VK Bridge (tự phục vụ, MIT), link sâu `startapp` / `#hash` → `?room=` `?replay=` `?t=` `?o=`…; ready / expand, nút Back của Telegram, giao diện sáng / tối theo nền tảng, link ra ngoài qua `openLink`; VKWebAppInit. Máy chủ: [`server/src/host-embed.js`](../server/src/host-embed.js) |
| `host-discord.js`, `vendor/discord-sdk.js` | Discord Activity bản đầu (`window.CaroDiscord`): `host-detect.js` nhận ra `?frame_id&instance_id&platform` / tên miền `*.discordsays.com`, chèn Embedded App SDK (tự phục vụ, MIT, ~150 KB – chỉ nạp trong Discord); chế độ khách như bản cổng, link ra ngoài qua `openExternalLink`, nút mời `openInviteDialog` trong hộp Thông tin phòng, không service worker. Hướng dẫn: [`docs/discord-activity.md`](../docs/discord-activity.md) |
| `host-auth.js`, `i18n-hostauth.js` | Đăng nhập bằng Telegram / VK Mini App (Đợt 3): gửi dữ liệu khởi chạy có chữ ký (`Telegram.WebApp.initData`; VK: `vk_…&sign=` mà `host-detect.js` chép vào sessionStorage rồi bỏ `sign` khỏi địa chỉ) – đã liên kết thì đăng nhập im lặng, khách thấy nút "Lưu tiến độ bằng Telegram / VK", tài khoản Caro có nút liên kết (hỏi xác nhận); Cài đặt tài khoản: huỷ liên kết. Máy chủ kiểm chữ ký: [`server/src/host-auth.js`](../server/src/host-auth.js), [`server/src/hub/host-login.js`](../server/src/hub/host-login.js) – chỉ bật khi có `TELEGRAM_BOT_TOKEN` / `VK_APP_SECRET` |
| `confirm.js` | Hộp xác nhận trong app (`CaroConfirm.ask` → Promise) thay `confirm()` gốc cho luồng ván online: đầu hàng, rời phòng, đăng xuất, bỏ ván dở, nhận thách đấu khi đang bận, Berserk |
| `match.js` | Tìm trận nhanh, danh sách phòng công khai đang chờ |
| `gamex.js` | Thao tác phụ trong ván: đếm ngược nước đầu, +15 giây, xin đi lại, Berserk |
| `storm.js` | Puzzle Storm (3 phút) |
| `tour-disputes.js` | Trang giải: ván mất kết nối, ban tổ chức công nhận / huỷ kết quả / cho đấu lại |
| `tour-patch.js` | Áp bản cập nhật trang giải (máy chủ chỉ gửi phần đổi); dùng chung với kiểm thử máy chủ |
| `tour.js` | Giải đấu – phần lõi: điều hướng trong hộp thoại, danh sách giải, trang giải (thông tin, nút thao tác, người chơi, bảng xếp hạng Arena). Các file dưới cắm vào `window.CaroTourKit` |
| `tour-admin.js` | Trang Duyệt của quản trị viên: hàng chờ duyệt giải / CLB, số liệu máy chủ |
| `admin-reports.js` | Mục "Báo cáo nội dung" trên trang Duyệt: danh sách báo cáo đang mở (nghiêm trọng lên đầu), Bỏ qua / Gỡ nội dung / Khoá tài khoản / Mở khoá (gỡ và khoá bắt buộc nhập lý do gửi cho người bị xử lý), xem tất cả + nhật ký xử lý; huy hiệu cộng vào tab Duyệt. Giao thức: [`docs/bao-cao-noi-dung.md`](../docs/bao-cao-noi-dung.md) |
| `report.js` | Hộp "Báo cáo" dùng chung (`CaroReport.open`, `CaroReport.btn`): người chơi, ảnh đại diện, giới thiệu, CLB, giải trực tuyến / offline, bài nghiên cứu, ảnh trong mô tả; lý do spam / lăng mạ / trái pháp luật / nguy hại trẻ em / khiêu dâm / khác (+ gian lận với người chơi) + ghi chú ≤ 300 ký tự. Bấm ảnh trong mô tả mở khung xem lớn có nút Báo cáo |
| `moderated.js` | Người bị gỡ nội dung / khoá tài khoản (DSA Điều 17): hộp thông báo bị gỡ gì + lý do + liên kết phản đối (`contact.html#appeal`), đăng nhập tài khoản bị khoá hiện lý do + liên kết |
| `tour-stages.js` | Vẽ các giai đoạn của giải: nhánh loại trực tiếp, nhánh thắng – thua + chung kết tổng, bảng vòng tròn, bảng Thụy Sĩ, danh sách trận |
| `tour-form.js` | Form tạo giải: mẫu có sẵn và trình ghép tối đa 3 giai đoạn |
| `tour-groups.js` | Xếp bảng (ban tổ chức, trước khi bắt đầu): kéo thả hoặc chọn bảng cho từng người, lưu / chia tự động |
| `club.js` | Câu lạc bộ: danh sách, trang CLB, tạo CLB, quản lý thành viên |
| `social.js` | Lịch sử & xem lại, bảng xếp hạng, nhắn tin, chặn / báo cáo người chơi (hộp báo cáo: `report.js`), mật khẩu & email, chat nhanh |
| `share-link.js`, `i18n-share.js` | Link chia sẻ (`CaroShareLink`): dựng link `?replay=` `?room=` `?t=` `?o=` `?club=` `?u=`, gửi bằng bảng chia sẻ của máy hoặc sao chép kèm lời nhắn; khách mở link thấy nội dung ngay kèm thẻ "Chơi ngay" / "Vào phòng" / "Đăng ký giải"; link hồ sơ `?u=`. Máy chủ chèn thẻ xem trước og (`server/src/og-meta.js`, `hub/og.js`) |
| `pwa-install.js`, `i18n-install.js` | Cài ứng dụng (`CaroInstall`): hàng ở Cài đặt + thẻ Trang chủ từ lần mở thứ 2 – hộp cài của trình duyệt (beforeinstallprompt), gợi ý iPhone "Chia sẻ → Thêm vào MH chính", trong Zalo / Messenger gợi ý "Mở bằng trình duyệt"; ẩn trong app điện thoại / máy tính và khi đã cài |
| `a11y.js`, `a11y-coords.js`, `a11y.css`, `i18n-a11y.js` | Trợ năng (`CaroA11y`, C5): Tab vào bàn cờ, mũi tên dời khung viền tương phản cao, Enter / Space đánh, tên ô đọc qua aria-live ("X đánh h8" – khung 15×15 quanh tâm h8); phím tắt ? U F A L T K B; chế độ không nhìn bàn (ẩn bàn, danh sách nước, ô gõ lệnh h8 / undo / threats…, đọc nước đối thủ + nước đe doạ); Cài đặt › Trợ năng |
| `api.html`, `api-page.css`, `i18n-api.js`, `game-text.js` | Tài liệu API công khai v1 (C4, 4 ngôn ngữ, link ở Cài đặt / Xem thêm); máy chủ: `server/src/api-v1-http.js` (CORS, giới hạn IP, ETag, lỗi), `server/src/hub/api-v1.js` (dữ liệu, quyền riêng tư), `server/src/api-v1-openapi.js` (`/api/v1/openapi.json`). `game-text.js`: ván dạng chữ kiểu PGN theo ký hiệu ô h8 (xuất + đọc lại) |
| `corr.js`, `corr.css`, `i18n-corr.js` | Chơi theo lượt (`CaroCorr`, C1): 1/2/3/5/7 ngày mỗi nước, chỉ tài khoản; thẻ "Ván đang chờ bạn" ở Trang chủ, Xem thêm › Chơi theo lượt (thách đấu, danh sách), ván mở trên bàn dạng ext + thanh dưới (xin hoà / đi lại, đầu hàng, rời bàn), thông báo ở chuông. Máy chủ: `server/src/hub/corr.js`, `server/src/store-corr.js` (bảng corr_games, quét hết giờ mỗi phút), loại điểm `corr` |
| `broadcast.html`, `broadcast.js`, `broadcast.css`, `i18n-broadcast.js`, `tour-broadcast.js` | Tường thuật giải (C3): /?bc=<mã giải> hoặc /?bc=o.<mã giải Offline> – lưới bàn nhỏ các ván đang đấu (bấm để xem), bảng xếp hạng, kết quả gần đây, tự cập nhật mỗi 5 giây (vòng mới tự hiện); giải Offline hiện trang nhúng sẵn có; thẻ og + nhúng iframe được (`server/src/broadcast-page.js`, dữ liệu `server/src/hub/broadcast.js`, `/api/v1/broadcast/<key>`); nút "Tường thuật trực tiếp" cạnh Chia sẻ ở trang giải |
| `classroom.js`, `class-view.js`, `class-tree.js`, `class.css`, `i18n-class.js` | Lớp học / Nghiên cứu (`CaroClassroom`, `CaroClassView`, C2): Xem thêm › Lớp học – bài nhiều chương, cây nước có biến (`class-tree.js`, dùng chung máy chủ), lời bình CaroRich, dấu ô / mũi tên, nhập ván (chữ h8 i9… hoặc mã xem lại – `game-text.js`), quyền xem công khai / link / CLB / riêng, link /?cls=<mã>; học viên "Theo giáo viên" (clsSync) hoặc tự thử nước trên máy. Máy chủ: `server/src/hub/classroom.js`, `server/src/store-class.js` |
| `progress-merge.js`, `progress-sync.js`, `storm-board.js`, `profile-badges.js`, `i18n-progress.js` | Tiến độ trong tài khoản (A5): gộp không mất tiến độ (`CaroProgress` – dùng chung máy chủ), đồng bộ Giải đố / Storm / chuỗi ngày / huy hiệu khi đăng nhập (`CaroProgressSync`), bảng xếp hạng Puzzle Storm tuần ở tab Câu đố (`CaroStormBoard`), mục Thành tích trong hồ sơ (`CaroProfileBadges`). Máy chủ: `hub/progress.js`, `store-progress.js`, `storm-verify.js` |
| `sched.js`, `sw-boot.js`, `sw.js` | Chia việc khởi động thành việc CPU ngắn (`CaroSched`: `yield`, `afterPaint`, `idle`, `afterLoad`); đăng ký service worker sau khi trang tải xong, nhờ lưu nốt file cho chơi offline lúc rảnh, tải lại khi có bản mới (`CaroSW.status()` cho ô `?perf=1`); service worker (lúc cài chỉ lưu vỏ tối thiểu) |
| `shell.js`, `shell.css` | Khung 5 tab, trang, chuyển hộp thoại cũ thành trang (`CaroShell`); kiểu hàng danh sách, công tắc, Trang chủ |
| `home.js`, `more.js`, `settings-ui.js` | Trang chủ; Xem thêm; Cài đặt dạng danh sách + trang con + bàn cờ xem trước |
| `home-hero.js` | Trang chủ: thẻ người mới (chưa chơi ván nào) – nút lớn "Chơi với máy", bấm là vào ván với máy mức dễ; ẩn sau ván đầu / khi bấm ✕ |
| `history.js`, `i18n-history.js` | Lịch sử đấu: thẻ Trên máy này / Online, quyền xem, danh sách ván, xem lại, phân tích |
| `local-games.js`, `local-history.js`, `local-save.js`, `i18n-local.js` | Lịch sử đấu trên máy này: kho ván (localStorage), danh sách + chọn nhiều để xoá, hỏi lưu khi thoát ván, Cài đặt |
| `devices.js`, `i18n-devices.js` | Thiết bị: nơi tài khoản đang đăng nhập, đăng xuất từ xa |
| `data-export.js` | Tải dữ liệu cá nhân (JSON): nút trong Cài đặt tài khoản ↔ máy chủ `server/src/hub/data-export.js` + `server/src/store-export*.js` (phản chiếu `Store.deleteUser`) |
| `timectl.js`, `tc-picker.js`, `local-clock.js`, `setup.css` | Mức thời gian cho phép (dùng chung máy chủ); bộ chọn thời gian; đồng hồ tổng khi chơi trên máy; giao diện Thiết lập ván đấu |
| `player-strips.js`, `game.css`, `puzzle-home.js`, `pages.css` | Thẻ người chơi + thanh công cụ màn chơi; thẻ Câu đố hôm nay; kiểu danh sách của tab Câu đố / Học tập / Xem |
| `feat-dlg.js`, `style-stats.css` | Khung chung cho trang tính năng mở dạng hộp (tạo `<dialog>` lúc cần, hàng ở tab Xem thêm) + biểu đồ thanh thắng / hoà / thua, đường độ chính xác |
| `insights-core.js`, `insights-an.js`, `insights.js`, `i18n-insights.js` | Thống kê cá nhân: thắng / hoà / thua theo màu, luật, loại thời gian, sức đối thủ, khai cuộc (chuẩn hoá xoay / lật), độ dài ván; độ chính xác + kiểu lỗi (kết quả phân tích lưu trên máy), "Phân tích N ván gần nhất" chạy nền. Máy chủ: `server/src/hub/insights.js` |
| `league.js`, `i18n-league.js` | Hạng đấu tuần: bậc Đồng → Cao thủ, nhóm ≤ 30 người, điểm từ ván online tính điểm, vùng lên / xuống bậc, luật chống cày điểm, kết quả các tuần trước; huy hiệu bậc ở hồ sơ. Máy chủ: `server/src/hub/league.js`, `league-core.js`, `store-league.js` |
| `coach.js`, `coach-ui.js`, `i18n-coach.js` | Huấn luyện viên: giải thích bằng lời (theo mẫu, 4 ngôn ngữ, không dùng mô hình ngôn ngữ) cho nước chưa chính xác / sai lầm / bỏ lỡ – bỏ lỡ thắng ngay / VCF, không chặn bốn, chặn sai đầu, bỏ mặc 3 mở, để đối thủ có VCF, nước tốt nhất / nước đôi; gợi ý trong "Tìm nước tốt hơn" |
| `bot-ladder-core.js`, `bot-ladder.js`, `i18n-ladder.js` | Thang nhân vật máy: 31 nhân vật theo sức cờ, tiến độ "đã thắng tới bậc N" theo luật, huy hiệu, "Thử thách tiếp" (không khoá ván); lưu trên máy (`caro.ladder`) + đồng bộ tài khoản cùng tiến độ A5 (`progress-sync.js` → `server/src/hub/progress.js`, bảng `user_progress`) |
| `fairplay-core.js`, `fairplay.js`, `fairplay-admin.js`, `i18n-fairplay.js` | Soát chơi đẹp (nhẹ, không xử phạt tự động): đếm rời tab trong lượt của mình ở ván online (gửi máy chủ, lưu kèm ván); trang quản trị: hàng chờ (rời tab nhiều, bàn đầu giải, bị báo cáo gian lận), so nước đi với máy cờ ngay trên trình duyệt quản trị viên. Máy chủ: `server/src/hub/fairplay.js`, `store-fairplay.js` |
| `recap-core.js`, `recap.js`, `i18n-recap.js` | Tổng kết tháng / năm: số ván, luật / thời gian chơi nhiều nhất, thắng đẹp nhất, chuỗi thắng dài nhất, đối thủ gặp nhiều nhất (chỉ khi cả hai công khai), giải đố, kỷ lục Storm; thẻ PNG để chia sẻ. Máy chủ: `server/src/hub/recap.js` |
| `index.html`, `style.css`, `style-online.css`, `style-tour.css`, `style-study.css`, `style-extras.css`, `style-report.css` | Giao diện (`style.css`: phông, biến màu, biểu tượng, khung chung; các file `style-*.css` nạp ngay sau theo đúng thứ tự cũ: online, giải đấu & CLB, giải đố + phân tích, phần còn lại; `style-report.css`: báo cáo nội dung) |
| `sw.js`, `manifest.webmanifest`, `icon.svg` | Chạy offline, cài như ứng dụng |
| `weekly-cup.js`, `i18n-weekly.js` | Giải tuần: thẻ ở Trang chủ (tên, giờ bắt đầu theo giờ thiết bị, đếm ngược, số người đăng ký, Đăng ký / Vào giải, kết quả tuần trước + Chia sẻ kết quả), danh hiệu trên hồ sơ, dòng trạng thái quản trị. Máy chủ: `server/src/hub/weekly-cup.js` (docs/giai-tuan.md) |
| `src-track.js`, `src-admin.js`, `i18n-src.js` | Nguồn người chơi: `src-track.js` gửi kèm hello `src` (`window.CARO_SRC` của lớp chạy trong app khác, không thì app / desktop / pwa / embed / web) + `ref` (?ref= / utm_source của lần mở đầu, lưu `caro.ref`); `src-admin.js`: bảng cho quản trị viên ở tab Xem thêm – 30 ngày theo nguồn: người mới, D1, D7, ván / người (máy chủ `hub/sources.js`) |
| `migrate-in.js`, `migrate-out.js` | Chuyển tên miền không mất dữ liệu (`docs/doi-ten-mien.md`): ở tên cũ, trang chuyển của máy chủ (`server/src/domain-move.js`) gỡ service worker, gửi các khoá `caro.*` (≤ 500 KB) lấy mã dùng một lần rồi sang tên mới `?mig=<mã>`; ở tên mới, `migrate-in.js` (nạp đầu tiên trong `<head>`) dừng nạp trang, khôi phục các khoá chưa có, mở lại trang không kèm `?mig=` |
| `watchdog.js` | Canh khởi động: nạp đầu tiên; trang đã nạp xong mà chưa khởi động (file bị chặn / lỗi) hoặc quá 60 giây thì hiện thông báo (4 ngôn ngữ) kèm nút tải lại |
