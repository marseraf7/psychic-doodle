# Máy chủ Caro x Gomoku online

Một tiến trình Node.js duy nhất vừa phục vụ giao diện game (thư mục `caro/`) vừa xử lý
chơi online qua WebSocket (`/ws`):

- **Phòng chơi**: mã 6 số + mật khẩu 4 số, người tạo chọn đi trước/đi sau, gửi link mời
  (`https://…/?room=123456`) – người vào vẫn phải nhập mật khẩu. **Tái đấu** cần cả hai bấm,
  mỗi ván tái đấu tự đổi bên đi trước.
- **Phòng công khai**: đánh dấu khi tạo phòng → phòng hiện trong mục "Phòng đang chờ" của mọi người
  (cập nhật tức thì), vào không cần mật khẩu. Phòng đã đủ 2 người hoặc chủ phòng offline thì ẩn đi;
  người đã chặn nhau không thấy phòng của nhau.
- **Thời gian**: giới hạn mỗi nước (10/20/30 giây) hoặc **đồng hồ tổng + cộng giờ** như cờ vua:
  1+1, 3+2, 5+3, 10+5 (phút + giây cộng sau mỗi lần đi). Máy chủ giữ đồng hồ (theo người chơi), hết giờ thì thua.
  **Bù trễ mạng** (như Lichess): máy chủ tự đo thời gian khứ hồi của từng người bằng gói ping WebSocket và trả lại sau
  mỗi nước (1+0: tới 250 ms / nước, 10+0 trở lên: tới 1 giây; cả ván tới 10% thời gian), người chơi ở xa máy chủ không
  bị trừ giờ vì đường truyền. Hết giờ thì máy chủ chờ thêm đúng mức đó mới xử thua (`src/lag.js`).
- **Luật khai cuộc Swap2** (chống lợi thế đi trước, tuỳ chọn khi tạo phòng / thách đấu / tạo giải): người cầm X
  đặt 3 quân (X, O, X); người kia chọn cầm X, cầm O, hoặc đặt thêm 2 quân (O, X) rồi để người đầu chọn bên.
  Quân luôn xen kẽ X/O nên lịch sử và xem lại không đổi. Máy chủ cho biết ai phải hành động (`actor`, `phase`).
- **Xem trực tiếp** (như Lichess TV): danh sách "Đang diễn ra" (điểm trung bình cao trước), xem ván của bạn bè
  đang chơi, trận đang đấu trong giải. Xem được phòng công khai / tìm nhanh / giải đấu / thách đấu bạn bè (phòng riêng
  có mật khẩu thì không); người xem không thấy mật khẩu, người chơi thấy số người đang xem.
- **Tìm trận nhanh**: chọn thời gian mỗi nước / đồng hồ tổng (hoặc "Bất kỳ") rồi bấm tìm; máy chủ ghép với người
  đang tìm có điểm gần nhất (trong đúng loại thời gian) (lệch tối đa 150 điểm, nới thêm 25 điểm mỗi giây chờ), ngẫu nhiên ai đi trước.
  Không ghép người đã chặn nhau; khách tìm trận được nhưng ván không tính Elo. Mất kết nối, vào phòng khác
  hoặc tái đấu với đối thủ cũ thì tự thôi tìm.
- **Thách đấu bạn bè**: Bo1 / Bo3 / Bo5, ván đầu: mình đi trước / bạn đi trước / ngẫu nhiên;
  các ván sau tự đổi bên, ai thắng trước 1/2/3 ván thắng chung cuộc.
- **Tài khoản**: đăng ký tên đăng nhập + mật khẩu (mã hoá scrypt), hoặc đăng nhập /
  liên kết **Google**. Không có tài khoản vẫn chơi phòng được với tư cách khách.
- **Tìm kỳ thủ** (`userSearch`): gợi ý theo đầu tên đăng nhập / tên hiển thị (≥ 2 ký tự, tối đa 8 người, người online trước;
  người đã chặn mình không hiện); mỗi kết nối tối đa 5 lần / giây, gọi dồn thì lặng lẽ bỏ qua.
- **Trạng thái cho bạn bè** (`presence`, `src/hub/lobby.js`): thẻ bạn bè có thêm ván đang đấu (`game`: loại – ghép nhanh /
  thách đấu / giải / phòng, luật, thời gian), hoạt động trên máy (`act`: chơi với máy + nhân vật, 2 người một máy, giải đố, học,
  phân tích, xem ván – chỉ nhận đúng các giá trị này, giữ trong bộ nhớ khi online) hoặc online lần cuối (`seen`, lưu kèm tài khoản).
  Chỉ gửi cho bạn bè; báo bạn bè gom tối đa 1 lần / 2 giây mỗi người.
- **Ping kèm số liệu sảnh**: pong trả độ trễ vòng lặp sự kiện của máy chủ (`lag`, ms), số người đang kết nối (`players`, mỗi
  người một lần dù mở nhiều tab) và số ván đang đấu (`games`) – số thật, đếm lại tối đa 5 giây một lần.
- **Ảnh đại diện** (`avatarSet` / `avatarClear`, `src/avatar.js`, `src/hub/avatar.js`): chỉ nhận WebP / JPEG / PNG nhận ra bằng
  byte đầu file, ≤ 10 KB, cạnh ≤ 256 px (đọc trong phần đầu ảnh – chặn "bom giải nén"); máy chủ không giải mã ảnh. Lưu ở bảng
  `avatars`, phục vụ qua `/api/avatar/<id>?v=<phiên bản>` (đúng loại ảnh, `nosniff`, CSP `default-src 'none'; sandbox`,
  giữ lâu theo phiên bản); tối đa 10 lần đổi / 10 phút; xoá tài khoản thì xoá ảnh.
- **Bạn bè & trạng thái**: kết bạn bằng tên đăng nhập (hoặc ngay trong phòng),
  xem bạn bè Online / Đang chơi / Offline theo thời gian thực.
- **Trong ván**: xin hoà (đối thủ đồng ý / từ chối, đánh tiếp coi như từ chối), chat nhanh bằng
  8 câu có sẵn (mỗi người thấy theo ngôn ngữ của mình, không có chữ tự do nên không bị spam/lăng mạ).
- **Lịch sử & xem lại**: mỗi tài khoản giữ 10 trận gần nhất; xem lại từng nước, chia sẻ link
  `https://…/?replay=<mã>` (ai có link cũng xem được, không cần tài khoản).
- **Đối đầu, điểm Glicko-2, bảng xếp hạng**: thành tích thắng–thua–hoà giữa hai người; điểm **Glicko-2** như Lichess
  (`src/rating.js`), tách theo loại thời gian: Siêu chớp / Chớp / Nhanh / Chậm (theo thời lượng ước tính
  phút×60 + 40×giây cộng; giới hạn 10 giây/nước = Chớp, 20–30 = Nhanh, không giới hạn = Chậm). Bắt đầu 1200;
  người mới có điểm "tạm" (dấu ?) và lên xuống nhanh, chơi nhiều thì ổn định; lâu không chơi thì độ tin cậy giảm dần.
  Tài khoản cũ: mọi loại bắt đầu từ điểm Elo cũ. "Điểm chính" = loại chơi nhiều nhất. Bảng xếp hạng chung + từng loại
  (như Lichess: chỉ xếp người có độ lệch rd ≤ 75; lâu không chơi thì rd tăng từ 60 lên 110 sau 1 năm; mỗi ván thay đổi
  tối đa 700 điểm; người chưa đủ điều kiện mở bảng xếp hạng sẽ thấy độ lệch hiện tại của mình). Sau ván, thẻ kết quả hiện điểm thay đổi. Chỉ tính ván giữa hai tài khoản.
- **Trang hồ sơ**: điểm từng loại + biểu đồ điểm theo thời gian (400 điểm gần nhất), thắng / thua / hoà,
  chuỗi thắng dài nhất, số giải vô địch / đã chơi, 10 ván gần đây, đối đầu với mình.
  Chống cày điểm: ván kết thúc sớm dưới 10 nước (đầu hàng, hoà, rời phòng, hết giờ…) không tính,
  mỗi cặp chỉ tính tối đa 5 ván mỗi ngày; ván lặp lại y hệt 20 nước đầu và cùng người thắng với 1 trong 2 ván trước giữa
  hai người không tính; người thua là tài khoản dưới 7 ngày mà đầu hàng / bỏ ván / mất kết nối thì không tính.
- **Câu lạc bộ** (giống Team của Lichess): ai có tài khoản cũng tạo được (tối đa 2 CLB mình làm chủ),
  quản trị viên duyệt mới hiện công khai. Vào tự do / gửi yêu cầu chờ duyệt / bằng mã mời; vai trò chủ –
  quản lý – thành viên (duyệt, mời ra, trao quyền chủ); thông báo ghim; thành viên xếp theo Elo, ai đang online;
  giải đấu riêng của CLB.
- **Giải đấu** (kết hợp Arena của Lichess và nhánh đấu của Challonge), ai cũng tạo được (tối đa 3 giải chưa
  xong), quản trị viên duyệt mới mở đăng ký:
  - *Arena*: chơi trong 15–120 phút, xong ván là tự được ghép ván mới với người có điểm gần mình;
    thắng 2, hoà 1 (hoà dưới 10 nước: 0), thắng 2 ván liền thì 🔥 nhân đôi điểm. Vào muộn / tạm nghỉ được.
  - *Nhánh đấu / vòng bảng*: ghép tự do 1–3 giai đoạn, mỗi giai đoạn một thể thức:
    - **loại trực tiếp** (tuỳ chọn tranh hạng 3),
    - **nhánh thắng – thua** (double elimination: thua 2 trận mới bị loại, chung kết tổng có thể "reset"),
    - **vòng tròn** (chia theo số bảng hoặc theo số người mỗi bảng như Challonge, tối đa 16 người/bảng – bảng
      lớn hơn tự chia thêm; chia kiểu rắn theo hạt giống, hoặc ban tổ chức tự xếp bảng trước khi bắt đầu;
      gặp nhau 1 hoặc 2 lượt, điểm thắng / hoà / thua tự đặt; bằng điểm xét đối đầu rồi hiệu số ván),
    - **hệ Thụy Sĩ** (1–15 vòng, ghép người cùng điểm chưa gặp nhau, miễn đấu cho người thấp nhất chưa
      được miễn; bằng điểm xét Buchholz rồi Sonneborn–Berger). Số vòng tự giảm còn khoảng nửa số người
      (3–4 người: đủ vòng) vì đánh gần hết n−1 vòng thì thường không còn cách ghép nào tránh gặp lại.

    Giai đoạn trước giai đoạn cuối phải là vòng tròn / Thụy Sĩ và có "số người đi tiếp", ví dụ vòng bảng
    (4 bảng, nhì bảng trở lên đi tiếp) → playoff loại trực tiếp hoặc nhánh thắng – thua. Người đi tiếp được
    xếp hạt giống theo thành tích (các nhất bảng trước, rồi các nhì bảng…), nhất bảng không gặp người cùng
    bảng ở trận đầu playoff. Mỗi giai đoạn có Bo1/3/5 riêng (ván sau đổi bên đi trước; vòng tròn / Thụy Sĩ
    hoà được). Hạt giống theo Elo hoặc ngẫu nhiên, thiếu người thì hạt giống cao được miễn đấu; điểm danh
    10 phút trước giờ (không điểm danh = không được xếp); tới lượt mà vắng mặt quá 2 phút = thua (cả hai
    vắng: ở vòng tròn / Thụy Sĩ cả hai cùng thua); rời trận giữa chừng = thua cả trận.
    Logic các thể thức nằm riêng trong `src/hub/stages.js` (không phụ thuộc mạng, có kiểm thử riêng).
  - Máy chủ tự mở phòng và đưa người chơi vào ván; trang giải cập nhật trực tiếp (nhánh đấu, bảng xếp hạng,
    link xem lại từng ván, bục trao giải). Ban tổ chức: bắt đầu sớm, huỷ, loại người chơi. Giải theo thời gian
    thực có giới hạn mỗi nước (10/20/30 giây), tuỳ chọn tính / không tính Elo, mở cho mọi người / ai có link /
    thành viên CLB. Link mời `https://…/?t=<mã>`, CLB `https://…/?club=<mã>`. Lưu trong SQLite: máy chủ khởi
    động lại thì giải vẫn chạy tiếp (ván đang dở được đấu lại).
  - Tối đa 512 người mỗi giải. Để chạy được trên VPS nhỏ (1 vCPU, 1 GB RAM), trang giải chỉ gửi **phần đổi**
    so với lần trước (trận / dòng bảng xếp hạng vừa đổi), phần chung dựng một lần cho mọi người xem, các
    thay đổi được gom (0,3 giây với giải nhỏ, tới 2 giây với giải 512 người), tin lớn được nén
    (permessage-deflate). Đo với giải vòng bảng 512 người, 512 người cùng xem: mỗi lần cập nhật khoảng
    0,1 giây CPU và 0,5 MB dữ liệu gửi đi (trước đó: vài giây CPU và ~40 MB).
- **Nhắn tin bạn bè**: lưu 100 tin gần nhất mỗi cặp, báo số tin chưa đọc; **chặn** (huỷ kết bạn,
  không nhắn / thách đấu / chat nhanh được nữa) và **báo cáo** (máy chủ tự đính kèm tin nhắn gần nhất).
- **Xoá tài khoản** ngay trong game (Online → Tài khoản → Xoá tài khoản): xoá phiên đăng nhập, bạn bè,
  tin nhắn, Elo, đối đầu, email; ván đã chơi với người khác còn trong lịch sử của họ nhưng bỏ tên và id.
  Trang chính sách quyền riêng tư: `https://…/privacy.html` (4 ngôn ngữ, mục `#delete` hướng dẫn xoá tài khoản).
- **Connector MCP cho Claude** (`src/mcp/`, đường dẫn `/mcp`, Streamable HTTP không trạng thái, không đăng nhập; tắt bằng
  `CARO_MCP=0`): 6 tool chỉ đọc – `play_caro` (chơi với máy trên bàn cờ tương tác – MCP App), `suggest_caro_move`,
  `caro_puzzle`, `caro_rules`, `caro_leaderboard`, `caro_player`. Ván là danh sách nước người gọi gửi lên, máy chủ không lưu
  gì. Máy cờ chạy ở luồng phụ (`think.js`, `CARO_MCP_WORKERS`, mặc định 1; nghĩ ≤ 1,3 giây) để không chặn ván online.
  Giới hạn `CARO_MCP_RATE` lần / phút / IP (mặc định 240), mỗi IP tối đa 2 việc trong hàng đợi máy cờ, thân yêu cầu ≤ 64 KB,
  Host phải là tên miền của game (`CARO_PUBLIC_HOST` thêm vào các tên máy của game – `server/src/site.js`: `PUBLIC_URL` hoặc tên miền mặc định, `MOVED_TO`, `MOVED_FROM`; localhost),
  Origin lạ bị chặn (`CARO_MCP_ORIGINS` để thêm). Hướng dẫn: `/connector.html`; hồ sơ nộp thư mục connector của Claude: `docs/claude-directory/`.
- **Mật khẩu**: đổi mật khẩu (đăng xuất các thiết bị khác), đặt mật khẩu cho tài khoản Google,
  thêm email và **quên mật khẩu** qua mã 6 số gửi email (cần cấu hình SMTP).
- **Học từ Lichess (đợt D)** – chỉ lấy ý tưởng, không chép mã (Lichess dùng giấy phép AGPL):
  - *Huỷ ván*: khi ván chưa quá 1 nước, nút "Đầu hàng" thành "Huỷ ván"; ván bị huỷ không tính thống kê, điểm, không lưu.
    Phòng gặp người lạ (tìm nhanh, phòng công khai) có **hạn đi nước đầu 30 giây** – quá hạn thì ván tự huỷ.
  - *Chống bỏ ván* (`src/hub/playban.js`): ghi lại cư xử ở phòng gặp người lạ (huỷ / không đi nước đầu / bấm rời phòng
    giữa ván). **Mất kết nối không bị tính là bỏ ván.**
    Bỏ ván nhiều thì **tạm cấm tìm trận và vào phòng công khai**: 10 phút, tái phạm trong 48 giờ thì ×3, tài khoản mới
    (dưới 3 ngày) / khách ×2, tối đa 3 ngày. Người hay bỏ ván được ghép với nhau trước (trừ khi đã chờ quá 20 giây).
  - *Trong ván*: **+15 giây** cho đối thủ (ván có đồng hồ tổng); **xin đi lại** chỉ ở phòng riêng / thách đấu bạn bè
    (ván có đi lại không tính điểm; bị từ chối thì 30 giây sau mới xin lại được); **Berserk** ở giải Arena có đồng hồ tổng (chia đôi thời gian, không cộng giờ,
    thắng từ 10 nước thì +1 điểm giải).
  - *Thống kê sâu trên hồ sơ*: điểm cao / thấp nhất (kèm ngày), 5 trận thắng đối thủ mạnh nhất, 5 trận thua đối thủ
    yếu nhất, chuỗi thắng / thua dài nhất theo từng loại thời gian; nhật ký hoạt động 30 ngày (`src/perf.js`, tính ngày
    theo múi giờ máy của người chơi).
  - *Ván giải đấu mất kết nối* (`src/hub/disputes.js`): ban tổ chức (người tạo giải, quản lý CLB, quản trị viên) thấy
    danh sách trên trang giải và chọn **Công nhận** / **Huỷ kết quả** / **Cho đấu lại**.
    Arena: điểm tính ngay, huỷ thì trả lại điểm, đấu lại thì ghép lại hai người ngay nếu cả hai đang rảnh; xử lý được tới
    khi giải kết thúc. Nhánh đấu / vòng bảng: trận tạm dừng chờ quyết định – huỷ kết quả thì đấu tiếp từ tỉ số trước ván đó,
    đấu lại thì đánh lại cả trận từ 0–0; quá 5 phút chưa ai xử lý thì tự công nhận để giải không bị treo.
- **Kiểm duyệt nội dung** (`src/moderation.js`, không gọi dịch vụ ngoài): lọc từ tục 4 thứ tiếng (Việt, Anh, Nga, Trung),
  chống viết lách (`đ.ị.t`, `f*u*c*k`, `sh1t`, chữ Nga giả chữ Latin, chữ lặp). Tên người chơi / CLB / giải có từ tục thì
  bị từ chối; tin nhắn, mô tả, thông báo thì bị che bằng dấu `*`. Gốc từ tiếng Nga chỉ khớp ở đầu từ (không bắt nhầm
  "рубля", "употребляя"); "妈妈" (mẹ) không bị coi là chửi; viết tắt "cl" chỉ che trong tin nhắn, vẫn đặt tên được. Tin nhắn bạn bè gửi dồn (5 tin / 10 giây) hoặc
  lặp lại gần giống 2 tin trước thì bị từ chối. Chặn mật khẩu phổ biến (`123456`, `password`, `matkhau`…), mật khẩu
  trùng tên đăng nhập hoặc một ký tự lặp lại.
- **Ảnh xem trước + API công khai** (`src/web.js`, `src/png.js`):
  - `GET /api/replay/<mã>.png` – ảnh bàn cờ 1200×630 vẽ ngay trên máy chủ (không cần thư viện, ~20–30 ms), giữ 300 ảnh
    gần nhất; vẽ ảnh mới tối đa 20 ảnh / phút mỗi IP và 10 ảnh / giây cả máy chủ.
  - Link `https://…/?replay=<mã>` có thẻ `og:title` / `og:image` nên Facebook, Zalo, Telegram… hiện ảnh ván cờ.
    Đặt `PUBLIC_URL=https://ten-mien-cua-ban` để đường dẫn ảnh luôn đúng.
  - API chỉ đọc (gọi được từ trang khác – CORS): `GET /api/player/<tên đăng nhập>` (điểm từng loại, số ván, không có
    email / bạn bè), `GET /api/leaderboard?pool=blitz` (50 người đầu), `GET /api/stats` (số kỳ thủ đang kết nối, số ván đang đấu). Giữ kết quả 60 giây, mỗi IP tối đa 60 lần / phút.
- **Đổi tên miền không mất dữ liệu** (`src/site.js`, `src/domain-move.js`, `docs/doi-ten-mien.md`): `MOVED_TO=https://tên-mới`
  (+ `MOVED_FROM`) – tên cũ trả trang chuyển dữ liệu trình duyệt (mã một lần `/api/migrate`, 10 phút, ≤ 512 KB) hoặc 301;
  đổi tên miền trong mã: `bash scripts/set-domain.sh <tên>`; trên máy chủ: `deploy/move-domain.sh`.
- **Số liệu máy chủ cho quản trị viên** (Giải đấu → tab Duyệt): số kết nối, người online, phòng, người xem, hàng chờ,
  RAM, các lệnh xử lý chậm (≥ 50 ms, 50 lệnh gần nhất), số lệnh theo loại và số lỗi bất ngờ.
- Máy chủ kiểm tra mọi nước đi bằng chính `caro/rules.js` (không gian lận được từ client).
- Mất mạng giữa ván: tự kết nối lại và vào lại phòng; mất kết nối quá 90 giây → xử thua.
  Rời phòng khi đang đánh → xử thua. Giới hạn số lần nhập sai mật khẩu/đăng nhập.
  Đang có lời thách đấu chờ mà vào ván khác thì lời mời tự huỷ.

## Chạy thử trên máy

```bash
cd server
npm install
npm start            # mở http://localhost:8080
npm test             # kiểm thử tự động (2 người chơi giả lập qua WebSocket)
npm run coverage     # kiểm thử + đo độ phủ mã (CI báo lỗi nếu dưới 90% dòng / 80% nhánh / 85% hàm)
```

Mã máy chủ: `server.js` (WebSocket), `src/web.js` (HTTP: file tĩnh, ảnh xem trước, thẻ og, API công khai),
`src/png.js` (vẽ ảnh PNG), `src/avatar.js` (kiểm + lưu ảnh đại diện), `src/store.js` (SQLite; bảng + câu lệnh SQL ở `src/store-schema.js`; phiên đăng nhập + thông tin thiết bị ở `src/store-sessions.js`), `src/useragent.js` (đọc User-Agent cho mục Thiết bị), `src/room.js` (một phòng chơi; đồng hồ ở
`src/room-clock.js`, bù trễ mạng ở `src/lag.js`, luật Swap2 ở `src/room-swap2.js`, huỷ ván / thêm giờ / đi lại / Berserk ở `src/room-extras.js`),
`src/rating.js` (Glicko-2), `src/perf.js` (thống kê sâu, hoạt động), `src/moderation.js` (kiểm duyệt nội dung),
`src/hub/` – xử lý tin nhắn, chia theo chủ đề: `core.js` (kết nối, phiên, giới hạn tần suất),
`auth.js` (tài khoản, mật khẩu, email), `devices.js` (Thiết bị: tài khoản đang đăng nhập ở đâu, đăng xuất từ xa), `social.js` (bạn bè, lịch sử, chặn, tin nhắn), `profile.js` (bảng xếp hạng, hồ sơ),
`rooms.js` (phòng, ván đấu, điểm), `challenges.js` (thách đấu bạn bè, xin hoà, chat nhanh), `matchmaking.js` (tìm trận nhanh, phòng công khai),
`watch.js` (xem trực tiếp, danh sách ván hay), `lobby.js` (ping + số liệu sảnh, tìm kỳ thủ), `avatar.js` (ảnh đại diện), `playban.js` (chống bỏ ván), `disputes.js` (ván giải đấu mất kết nối), `api.js` (số liệu quản trị, API công khai),
`clubs.js` (câu lạc bộ), `tournaments.js` (giải đấu – phần chung: tạo, đăng ký, xem), `tour-run.js` (ban tổ chức, nhịp chạy, phòng cho ván của giải, kết thúc giải),
`arena.js` (giải Arena), `bracket.js` (giải theo giai đoạn: mở trận, ghi kết quả, chuyển giai đoạn),
`stages.js` (logic thuần các thể thức; phần loại trực tiếp / nhánh thắng – thua ở `stages-elim.js`, vòng tròn / Thụy Sĩ / bảng điểm ở `stages-groups.js`, hằng số chung ở `stages-base.js`),
`tourpush.js` (gửi cập nhật trang giải: gom, chỉ gửi phần đổi), `admin.js` (quản trị viên duyệt), `reports.js` + `reports-admin.js` (báo cáo nội dung, gỡ / khoá, thông báo lý do – kho: `src/store-moderation.js`),
`evals.js` (bộ nhớ chấm Rapfi dùng chung – lưu trữ ở `src/evalcache.js`).
Tin nhắn loại `X` do phương thức `on_X` xử lý.

Cần **Node.js 22.13 trở lên** để chạy (dùng SQLite có sẵn trong Node, không phải cài thêm CSDL); máy chủ thật nên từ
**22.24.0** (bản vá bảo mật 09/12/2026, mức tối thiểu `NODE_MIN` trong `deploy/node-version.sh`).

Biến môi trường:

| Biến | Ý nghĩa |
|---|---|
| `PORT` | Cổng (mặc định `8080`) |
| `HOST` | Địa chỉ lắng nghe (mặc định mọi địa chỉ). Chạy sau Caddy/nginx trên cùng máy thì đặt `127.0.0.1` để không ai gọi thẳng vào cổng Node |
| `DATA_DIR` | Thư mục chứa CSDL `caro.db` (mặc định `server/data`) – nhớ sao lưu |
| `GOOGLE_CLIENT_ID` | Bật nút "Đăng nhập bằng Google" (bỏ trống thì nút bị ẩn) |
| `TELEGRAM_BOT_TOKEN`, `VK_APP_SECRET`, `VK_APP_ID`, `HOST_AUTH_MAX_AGE` | Đăng nhập bằng Telegram / VK Mini App (`src/host-auth.js`, `src/hub/host-login.js`): token bot / khoá bí mật VK để kiểm chữ ký dữ liệu khởi chạy (bỏ trống = tắt). Bí mật: chỉ đặt trên máy chủ, không bao giờ ghi log / gửi máy khách. `HOST_AUTH_MAX_AGE`: số giây dữ liệu còn hiệu lực (60–86400, mặc định 86400) |
| `SMTP_URL` | Bật "Quên mật khẩu" qua email, ví dụ `smtps://ten%40gmail.com:mat-khau-ung-dung@smtp.gmail.com:465` (bỏ trống thì tính năng bị ẩn) |
| `ADMIN_USERNAMES` | Tên đăng nhập của quản trị viên, cách nhau bởi dấu phẩy, ví dụ `minh,lan`. Quản trị viên duyệt câu lạc bộ và giải đấu mới (nút **Giải đấu → Duyệt**). Tạo tài khoản bình thường trong game rồi điền tên đăng nhập vào đây. Bỏ trống = không ai duyệt được, giải / CLB mới chỉ nằm ở trạng thái chờ |
| `MIN_APP_VERSION` | Bản app điện thoại thấp nhất còn được chơi online, ví dụ `1.0.0`. App cũ hơn hiện "Cần cập nhật app" (chơi offline vẫn được). Bỏ trống = không kiểm tra. Bản web luôn mới nhất nên không bị ảnh hưởng |
| `CARO_BUNDLE` | Mặc định bật: trang chính được gộp ~240 file JS thành vài khối và chỉ nạp chuỗi dịch của ngôn ngữ đang dùng (`src/web-bundle.js`). Đặt `0` để phục vụ từng file như cũ. Mở `/?bundle=0` cũng xem được bản từng file; `/?perf=1` hiện ô số đo tải trang. |
| `CARO_RULES_SHADOW` | Mặc định bật: mỗi nước của ván online được tính lại bằng lõi luật Rust (`vendor/caro_rules.wasm`, `src/rules-shadow.js`) và so với `caro/rules.js`; ván vẫn theo JS, chỉ đếm chỗ khác nhau (xem mục `rulesShadow` của `GET /api/rum`, [docs/thi-diem-rust-luat-choi.md](../docs/thi-diem-rust-luat-choi.md) mục 8). Đặt `0` để tắt. |
| `ANDROID_UPDATE_URL`, `IOS_UPDATE_URL` | Link cửa hàng cho nút "Cập nhật app", ví dụ `https://play.google.com/store/apps/details?id=io.github.marseraf7.caro` |
| `MAIL_FROM` | Người gửi, ví dụ `"Cờ Caro <caro@ten-mien.com>"` (mặc định: tài khoản trong `SMTP_URL`) |
| `TRUST_PROXY=1` | **Chỉ bật khi chạy sau nginx/Caddy** (lấy IP người chơi từ header `X-Forwarded-For`). Máy chủ chỉ tin header này khi kết nối đến từ chính máy hoặc mạng nội bộ (proxy), nên người gọi thẳng từ Internet không giả IP được |

## Đưa lên mạng (để người ở Việt Nam và Nga đều vào được)

GitHub Pages chỉ phục vụ file tĩnh nên **không chạy được phần online** – cần một máy chủ
chạy Node.js. Cách đơn giản nhất là thuê 1 VPS nhỏ (1 CPU / 512MB là đủ):

- Nên chọn VPS ở khu vực mà cả hai nước truy cập ổn định (ví dụ Singapore, Hồng Kông,
  Kazakhstan, Thổ Nhĩ Kỳ…), hoặc tách 2 máy chủ riêng cho từng nước nếu cần.
- Nên tránh các nền tảng có thể chặn người dùng theo quốc gia vì lệnh trừng phạt.
- Máy chủ không dùng dịch vụ nước ngoài nào (không Firebase, không CDN). Chỉ riêng tính năng
  Google cần truy cập `accounts.google.com` / `oauth2.googleapis.com`; nếu mạng chặn Google
  thì người chơi vẫn dùng tài khoản riêng bình thường.

### Cách 1 – Script cài tự động (khuyên dùng, VPS Ubuntu 22.04 / 24.04)

```bash
sudo git clone -b <nhánh> https://github.com/<chủ>/<repo>.git /opt/caro
sudo bash /opt/caro/server/deploy/install.sh caro.ten-mien.com
sudo nano /etc/caro/caro.env          # ADMIN_USERNAMES, GOOGLE_CLIENT_ID, SMTP_URL…
sudo systemctl restart caro
```

`install.sh` cài Node.js 22 + Caddy (HTTPS tự động) và bật sẵn các lớp bảo vệ:

- Máy chủ chạy bằng user `caro` không có quyền gì, bị cách ly bằng systemd (`deploy/caro.service`:
  chỉ ghi được thư mục dữ liệu, không thấy `/home`, chặn lệnh hệ thống nguy hiểm, giới hạn 600 MB RAM;
  `systemd-analyze security caro` chấm 1.2 – mức "OK"). Mã nguồn thuộc root, dịch vụ không sửa được.
- Cổng Node chỉ nghe `127.0.0.1`; ra Internet chỉ qua Caddy (HTTPS, HSTS, ẩn phiên bản, chặn yêu cầu > 16 KB).
- Tường lửa `ufw`: chỉ mở SSH, 80, 443. SSH: tắt đăng nhập bằng mật khẩu và đăng nhập root (chỉ khi
  bạn đang đăng nhập bằng khoá – nếu không, script giữ nguyên để bạn không bị khoá ở ngoài); `fail2ban`
  chặn 1 giờ IP đăng nhập SSH sai 5 lần.
- Bí mật (`SMTP_URL`…) nằm trong `/etc/caro/caro.env`, chỉ root đọc được (file dịch vụ ai cũng đọc được).
- Tự cài bản vá bảo mật Ubuntu, giới hạn nhật ký 200 MB, tham số mạng an toàn (sysctl),
  sao lưu CSDL mỗi ngày vào `/var/backups/caro` (giữ 14 ngày).

Cập nhật code: `sudo bash /opt/caro/server/deploy/update.sh` – sao lưu dữ liệu trước, tải code mới,
khởi động lại; bản mới không chạy được thì tự quay lại bản cũ. Lần chạy tay đầu tiên cũng bật **tự cập nhật**.

**Tự cập nhật** (`deploy/caro-update.timer` + `caro-update.service`, `install.sh` / `update.sh` tự cài): 10 phút một lần
máy chủ chạy `update.sh --auto` – không có code mới thì thôi; có code mới (vd. vừa gộp PR vào nhánh máy chủ đang dùng)
thì sao lưu, cập nhật, khởi động lại như chạy tay. Đang có ván đấu (hỏi `/api/stats`) thì hoãn để không làm người chơi
mất kết nối giữa ván, tối đa 60 phút rồi cập nhật luôn. Mỗi lần chạy cũng kiểm **bản Node.js**: dưới `NODE_MIN`
(`deploy/node-version.sh`) thì nâng gói `nodejs` bằng apt (tối đa 1 tiếng thử một lần) rồi khởi động lại, cũng hoãn khi
đang có ván – vì `unattended-upgrades` chỉ lấy bản vá từ kho Ubuntu, không nâng Node cài từ kho NodeSource. Xem nhật ký: `journalctl -u caro-update -n 50`; lịch:
`systemctl list-timers caro-update`; tắt: `sudo systemctl disable --now caro-update.timer` (chạy tay sau đó không bật lại).

Repo riêng tư: clone bằng *deploy key* (khoá chỉ đọc, GitHub → Settings → Deploy keys), rồi
`sudo git -C /opt/caro config core.sshCommand "ssh -i /root/.ssh/caro_deploy"` để `update.sh` tải được.

### Cách 2 – Docker

```bash
docker build -f server/Dockerfile -t caro .
docker run -d --name caro --restart unless-stopped -p 127.0.0.1:8080:8080 -v caro-data:/data \
  -e GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com -e TRUST_PROXY=1 -e PUBLIC_URL=https://caro.ten-mien.com caro
```

`TRUST_PROXY=1` là bắt buộc khi chạy sau Caddy/nginx: không có nó, mọi người chơi đều mang IP của proxy và dùng chung
một lượt giới hạn (API công khai, ảnh xem trước, thử sai mật khẩu…). Chỉ bật khi cổng chỉ mở cho máy này (như dòng trên).

`-p 127.0.0.1:8080:8080`: chỉ mở cổng trong máy, người ngoài vào qua Caddy/nginx.

### Cách 3 – Node trực tiếp + systemd (tự làm từng bước)

```bash
git clone <repo> /opt/caro && cd /opt/caro/server && npm ci --omit=dev
HOST=127.0.0.1 PORT=8080 DATA_DIR=/var/lib/caro node --disable-warning=ExperimentalWarning server.js
```

Mẫu file dịch vụ và cấu hình: `deploy/caro.service`, `deploy/caro.env.example`, `deploy/Caddyfile`.

### HTTPS (bắt buộc cho điện thoại & đăng nhập Google)

Dùng [Caddy](https://caddyserver.com) – tự lấy chứng chỉ miễn phí. File `/etc/caddy/Caddyfile`:

```
caro.ten-mien-cua-ban.com {
    reverse_proxy localhost:8080
}
```

Caddy tự chuyển tiếp cả WebSocket. Nếu dùng nginx, nhớ thêm
`proxy_set_header Upgrade $http_upgrade; proxy_set_header Connection "upgrade";` cho `/ws`.

### Bật đăng nhập Google

1. Vào <https://console.cloud.google.com/apis/credentials> → *Create credentials* →
   *OAuth client ID* → loại **Web application**.
2. *Authorized JavaScript origins*: thêm `https://caro.ten-mien-cua-ban.com`.
3. Đặt Client ID vào biến `GOOGLE_CLIENT_ID` rồi khởi động lại máy chủ.

### Bật quên mật khẩu qua email

Cần một tài khoản gửi thư SMTP. Dễ nhất là Gmail: bật xác minh 2 bước, tạo
*App password* tại <https://myaccount.google.com/apppasswords>, rồi đặt
`SMTP_URL=smtps://ten%40gmail.com:matkhau16kytu@smtp.gmail.com:465` (ký tự `@` trong tên
đăng nhập viết thành `%40`). Có thể dùng Yandex, Mail.ru, Zoho… theo cách tương tự.
Người chơi phải tự thêm email trong mục **Tài khoản** và **xác minh** bằng mã 6 số gửi tới
email đó thì mới lấy lại mật khẩu được (không xác minh thì không ai dùng được email của người khác).

### Bật trợ lý AI tạo giải đấu Offline (tuỳ chọn, có tính phí)

Trong form tạo giải offline có khung **Trợ lý AI**: người dùng tả giải bằng lời, AI đề xuất cấu hình, người dùng xem trước
rồi tự bấm dùng (`server/src/hub/otour-ai.js`). Có hai cách, dùng song song được:

**1. AI của máy chủ – mặc định Muse Spark (Meta), rẻ.** Giá ở <https://dev.meta.ai/docs/pricing-rate-limits>
(lúc viết: `muse-spark-1.3` $1,25 / $4,25 mỗi triệu token vào / ra; bản `muse-spark-1.3-contributor` $0,10 / $0,20 –
xem điều khoản của bản *contributor* trước khi dùng).

1. Tạo tài khoản và khoá ở <https://dev.meta.ai> (Model API → API keys); nên đặt hạn mức chi tiêu trong trang quản lý.
2. **Tự đặt khoá trên VPS bằng SSH** – không gửi khoá qua chat, email hay Issue, không đưa vào repo:
   `install -m 600 -o caro /dev/null /var/lib/caro/muse-key` rồi mở file đó bằng `nano` dán khoá vào
   (thay `/var/lib/caro` bằng `DATA_DIR` của bạn, `caro` bằng tài khoản chạy máy chủ). Hoặc đặt biến `MODEL_API_KEY`.
   Máy chủ đọc lại file mỗi lần hỏi – không cần khởi động lại; xoá file là tắt.
3. Muốn dùng Claude thay Muse: file `DATA_DIR/anthropic-key` hoặc biến `ANTHROPIC_API_KEY` (có cả hai khoá thì đặt
   `OTOUR_AI_PROVIDER=anthropic`).
4. Trần chi phí (biến môi trường, tuỳ chọn): `OTOUR_AI_USER_DAY` (lượt / tài khoản / ngày, mặc định 20), `OTOUR_AI_DAY`
   (lượt / cả máy chủ / ngày, mặc định 100), `OTOUR_AI_MODEL` (mặc định `muse-spark-1.3`; Claude: `claude-opus-5-5`).
   Ước tính với Muse Spark: mỗi lượt khoảng 3 nghìn token vào, 1–2 nghìn token ra ≈ 0,01 USD; trần 100 lượt / ngày ≈
   1 USD / ngày.
5. `muse-key` / `anthropic-key` là file bí mật như `eval-key`: không đưa lên web hay vào chat; bản sao lưu mã hoá không
   cần chứa chúng (mất thì tạo khoá mới).

**2. Người dùng tự dùng khoá API của mình** (máy chủ không tốn tiền): mục *Dùng khoá API AI của riêng bạn* trong khung
trợ lý – chọn Muse Spark, Claude, OpenAI, Gemini, DeepSeek hoặc OpenRouter (danh sách cố định ở
`caro/otour-ai-providers.js`; máy chủ chỉ gọi đúng các địa chỉ đó), dán khoá, tuỳ chọn tên model. Khoá nằm trên máy người
dùng (chỉ lưu lại nếu họ chọn "Nhớ"), gửi kèm từng lần hỏi; máy chủ chỉ dùng cho đúng lần gọi đó – không lưu, không ghi log.
Không tính vào trần của máy chủ; vẫn có `OTOUR_AI_OWN_DAY` (lượt / tài khoản / ngày, mặc định 200) để máy chủ đỡ tải.

### Sao lưu dữ liệu

Toàn bộ tài khoản, lịch sử, tin nhắn nằm trong `DATA_DIR/caro.db` (kèm 2 file tạm
`caro.db-wal`, `caro.db-shm` khi đang chạy). Sao lưu an toàn khi máy chủ đang chạy:

```bash
sqlite3 /var/lib/caro/caro.db ".backup '/root/caro-$(date +%F).db'"
```

Hoặc dừng máy chủ rồi chép cả thư mục. Nâng cấp từ bản cũ dùng `db.json`: lần đầu chạy
máy chủ tự nhập vào `caro.db` và đổi tên file cũ thành `db.json.imported`.

`DATA_DIR/eval-key` (khoá bí mật cho mã người gửi điểm phân tích – xem *Bảo mật đã có*) cố ý nằm ngoài `caro.db`: lệnh
`.backup` ở trên không chép nó. Chuyển máy chủ thì chép file này riêng (quyền 600), cất tách khỏi các bản sao lưu CSDL;
không có nó máy chủ vẫn chạy, chỉ là các lần gửi điểm cũ không còn gắn được với tài khoản (tự hết hạn sau 30 ngày).

**Sao lưu ngoài máy** (VPS hỏng thì các bản trong `/var/backups/caro` mất theo): `sudo bash server/deploy/offsite-backup.sh`
cài một lần – mỗi ngày 3:25 chụp CSDL + `eval-key`, kiểm toàn vẹn, **mã hoá bằng age** rồi đặt ở
`https://<tên miền>/offsite/<tên bí mật>/caro.tar.gz.age` cho người giữ bản sao tự kéo về. Khoá giải mã chỉ in ra một lần
lúc cài (không lưu trên máy chủ) – chủ máy chủ giữ riêng, không gửi cho người giữ bản sao, nên link có lộ cũng không đọc
được gì. Không bao giờ đưa `caro.db` / `eval-key` chưa mã hoá lên web hay vào chat: CSDL có email, mật khẩu đã băm và phiên
đăng nhập đang hoạt động. Khôi phục: `age -d -i khoá.txt caro.tar.gz.age | tar xz` rồi làm như mục 3 của
`deploy/CHUYEN-MAY-CHU.md`.

### Giao diện ở nơi khác, máy chủ ở nơi khác

Nếu muốn giữ giao diện trên GitHub Pages, sửa `caro/config.js`:
`window.CARO_SERVER = 'https://caro.ten-mien-cua-ban.com';`.
Khuyên dùng cách để chính máy chủ phục vụ giao diện (link mời và Google hoạt động gọn hơn).

## Bảo mật đã có

- **Chống quá tải khi xem trực tiếp / xếp hạng**: mỗi phòng tối đa 200 người xem, mỗi kết nối xem 1 phòng; trạng thái
  gửi người xem chuyển JSON một lần cho tất cả; số người xem vào/ra dồn dập được gom (tối đa 1 lần/giây/phòng);
  danh sách "Đang diễn ra" dựng chung mỗi 3 giây; bảng xếp hạng giữ kết quả tới ván tính điểm tiếp theo (tối đa 60 giây);
  hồ sơ (truy vấn CSDL) và lệnh xem bị giới hạn tần suất theo kết nối. Kết nối không đọc dữ liệu (dồn quá 2 MB) bị ngắt.

- **Bộ nhớ chấm Rapfi dùng chung** (`evalGet` / `evalPut`, `src/evalcache.js`): chỉ tài khoản đã đăng nhập, tạo ≥ 1 ngày
  mới được gửi; mỗi lần ≤ 200 thế, 1 lần / 2 giây, 3.000 thế / giờ; kiểm khoá thế, nước, điểm trước khi lưu. Một thế chỉ được
  trả cho người khác khi 2 tài khoản khác nhau gửi kết quả khớp (cùng số nút, **cùng nước tốt nhất**, khả năng thắng lệch
  ≤ 4% hoặc cùng chiều thắng chắc) – một tài khoản chép đúng điểm mà kèm nước sai không đầu độc được; hai tài khoản thông
  đồng thì vẫn được. Người gửi lưu dạng HMAC-SHA256 của id tài khoản (không lưu id); khoá bí mật 32 byte ở file
  `DATA_DIR/eval-key` (tạo ở lần chạy đầu, quyền 600, **không** nằm trong `caro.db` nên bản sao lưu CSDL bị lộ cũng không dò
  ngược được ai gửi). Mất file khoá thì xoá tài khoản không tìm được các lần gửi cũ (chúng tự hết hạn sau 30 ngày); file
  khoá hỏng thì máy chủ không khởi động (không tự tạo khoá mới). Bản gửi giữ 30 ngày, xoá tài khoản thì xoá luôn; bộ nhớ
  tối đa 300 nghìn thế (bỏ thế lâu không dùng).

- Mật khẩu băm scrypt; token đăng nhập (192 bit) chỉ lưu dạng băm SHA-256. Mã 6 số đặt lại mật khẩu / xác minh email lưu
  dạng HMAC-SHA256 với khoá riêng `DATA_DIR/code-key` (`src/code-hash.js`, L-1 rà soát 20/11/2026): đọc được `caro.db` mà
  thiếu khoá thì không dò ngược ra mã. Khoá này **không cần** sao lưu hay chép khi chuyển máy (mất khoá chỉ làm các mã đang
  chờ ≤ 30 phút hết hiệu lực) – cố ý để ngoài bản sao lưu.
- Quên mật khẩu: luôn trả lời giống nhau dù tài khoản có tồn tại hay không; mã 6 số hết hạn sau
  15 phút, sai 5 lần là huỷ; đặt lại xong thì đăng xuất mọi thiết bị.
- Link xem lại không chứa id tài khoản; tin nhắn tối đa 500 ký tự, 60 tin / 10 phút.
- Email phải được xác minh (mã 6 số, 30 phút, sai 5 lần phải gửi mã mới; tối đa 3 thư / 10 phút
  tới cùng một địa chỉ) mới được dùng để khôi phục mật khẩu.
- Chống dò email đã đăng ký: lưu email tối đa 10 lần / 10 phút mỗi tài khoản (30 lần / IP);
  "Quên mật khẩu" trả lời ngay, gửi thư chạy nền (thời gian trả lời không lộ tài khoản có email hay không).
- Xin hoà: đang chờ trả lời thì không báo lại cho đối thủ; bị từ chối thì 30 giây sau mới được xin lại.
- Máy chủ kiểm tra mọi nước đi; tên người chơi được lọc/escape (chống XSS).
- Header CSP, chống nhúng iframe (clickjacking), `nosniff`; chỉ cho phép GET/HEAD file tĩnh, chặn truy cập ngoài thư mục `caro/`.
- Giới hạn thử sai (mỗi 10 phút), tính theo đối tượng bị dò chứ không khoá cả IP, vì nhà mạng di động
  cho rất nhiều thuê bao dùng chung 1 IP (CGNAT):
  - Mật khẩu phòng: 8 lần/IP cho mỗi phòng, 40 lần cho mỗi phòng (mọi IP), 60 lần/IP tổng cộng.
  - Đăng nhập: 8 lần/IP cho mỗi tài khoản, 30 lần cho mỗi tài khoản (mọi IP), 100 lần/IP.
  - Tạo tài khoản: 30 tài khoản/IP.
- 200 kết nối/IP; 15 tin nhắn/giây mỗi kết nối (vượt quá bị ngắt); tin nhắn tối đa 16KB.
- Mất kết nối quá 90 giây khi ván đang diễn ra (kể cả chưa đánh nước nào, hoặc rớt mạng giữa 2 ván Bo3/Bo5)
  thì bị xử thua, không để đối thủ chờ vô hạn. Đăng xuất khi đang trong phòng thì rời phòng luôn.
- Chống spam "mở trang giải" (mỗi lần mở giải 512 người là ~1,4 MB dữ liệu): phần chung của trang giải được
  lưu sẵn và dùng lại; số lần tải trang đầy đủ giới hạn theo IP (giải càng đông càng tốn lượt), hết lượt thì
  nhận ở nhịp cập nhật kế tiếp. Trước khi sửa, 1 kết nối spam đã chiếm ~0,9 vCPU; nay ~0,14 và bị chặn sau ~40 lần.
- Chỉ tin `X-Forwarded-For` khi kết nối đến từ proxy (chính máy / mạng nội bộ); cổng Node có thể chỉ nghe `127.0.0.1`.
- `deploy/install.sh` cài sẵn: dịch vụ cách ly (systemd, mức 1.2 "OK"), tường lửa, SSH chỉ dùng khoá, fail2ban,
  tự vá bảo mật, sao lưu hằng ngày (xem mục *Đưa lên mạng*).

## Giới hạn hiện tại

- Dữ liệu lưu trong 1 file SQLite: thoải mái tới hàng chục nghìn người dùng trên VPS 1 CPU / 512MB.
  Phòng chơi nằm trong bộ nhớ – khởi động lại máy chủ thì các ván đang đánh bị mất
  (tài khoản, bạn bè, lịch sử vẫn còn).
- Chỉ chạy 1 tiến trình (không chia tải nhiều máy).
- Chưa có kiểm tra mật khẩu bị lộ (HaveIBeenPwned) và captcha – cả hai cần gọi dịch vụ ngoài.
- Báo cáo (người + nội dung: ảnh đại diện, giới thiệu, CLB, giải, ảnh, bài nghiên cứu) lưu trong bảng `reports` của `caro.db`;
  quản trị viên xử lý qua tin `adminReports` / `adminReportAct` / `adminModLog` (giao thức: `docs/bao-cao-noi-dung.md`).
  Bằng chứng báo cáo nghiêm trọng (`report_evidence`) giữ 180 ngày, nhật ký xử lý (`moderation_log`) 12 tháng.
