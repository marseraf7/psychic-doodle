# Đánh giá "12 khái niệm" của Laplace (04/12/2026) – đối chiếu với code Caro

Nguồn: `DE-XUAT-AP-DUNG-12-KHAI-NIEM-CHO-CARO-04-12-2026.md` và bản trực quan `12_khái_niệm_áp_dụng_cho_Caro.html` (cùng nội
dung). Người soạn đề xuất ghi rõ "bối cảnh dự án do bên giao việc cung cấp" – tức **không đọc repo**. Vì vậy tài liệu này làm
việc còn thiếu: đối chiếu từng mục với code thật (đọc ngày 04/12/2026, nhánh `claude/vibrant-dirac-222bq2`), để biết mục nào
**đã có**, mục nào **còn thiếu thật**, mục nào **không nên làm**. Chưa sửa dòng code nào; đây là bản đánh giá + đề xuất.

## 1. Kết luận ngắn

- Hướng chung của đề xuất đúng, nhưng **khoảng một nửa việc "nền tảng" đã có sẵn** (bù trễ kiểu Lichess, cửa sổ rớt mạng, nước
  đi lạc quan có rollback, thang engine, điểm danh / vắng mặt ở giải). Làm lại theo đề xuất là làm trùng.
- Cái còn thiếu thật là những việc **nhỏ, nằm ở lớp hiển thị và quan sát**, không phải kiến trúc: hàng đợi ghép trận chỉ có đồng
  hồ đếm, rớt mạng chỉ có một chấm, hiệu ứng canvas không có nút giảm, form tạo giải còn 14 ô trên một màn, chưa có "người gác"
  kiểm tra ván không bị treo.
- Việc đáng làm nhất (xếp theo lợi / công): **P1** đối thủ mất kết nối có đếm ngược, **P2** hàng đợi ghép trận có thông tin và
  lối thoát, **P3** nút Giảm hiệu ứng, **P4** form tạo giải chia 2 tầng, **P5** người gác (invariant) + test tính chất cho
  ván / hàng đợi. Chi tiết ở mục 3.
- **Không làm**: hitstop tổng quát, ân hạn do client cấp, optimistic cho đồng hồ / kết quả / Elo, fencing nhiều instance.

## 2. Đối chiếu từng mục

Cột "Hiện trạng" dẫn file:dòng đã đọc.

| # | Khái niệm | Hiện trạng trong code | Còn thiếu thật | Kết luận |
|---|---|---|---|---|
| 11 | Linearizability / đồng hồ server | Mỗi ván là một `Room` trong bộ nhớ, `on_move` chạy **đồng bộ** (`hub/rooms.js:202`) trên vòng lặp đơn của Node → thứ tự sự kiện duy nhất sẵn có. Đồng hồ pháp lý ở server (`room-clock.js`). Server gửi **thời gian còn lại tương đối** (`turnLeft`, `clocks`), client đếm bằng `performance.now()` (`app-online.js:103-104`) → **không lệch múi giờ / đồng hồ máy**, chắc hơn kiểu "serverTimestamp + ply". Mỗi lần gửi là **trạng thái đầy đủ** của phòng nên tin tới trễ / trùng không gây sai. **Bù trễ kiểu Lichess đã có từ Issue #110**: server tự đo RTT bằng ping WebSocket (`lag.js`), trần 250–1000 ms mỗi nước (0,3% tổng giờ), trần cả ván 10% (≥5 giây), bù = min(lag, trần nước, trần còn lại, thời gian vừa chạy) (`room-clock.js:51-57`), hẹn giờ hết giờ chờ thêm đúng mức bù (`hub/rooms.js:66`). Có test `server/test/lag.test.js`. Triển khai là **một tiến trình** (systemd + Caddy, `server/deploy/`). | (a) Client hiển thị đồng hồ **hơn thật khoảng nửa RTT** vì tin tới trễ (không trừ). (b) "Kiểm chứng hai phía có mốc server" (F5 còn nợ) chưa có test tự động. | **Đã làm gần hết.** Làm P6 (nhỏ). Không cần ply / timestamp. Fencing nhiều instance: chỉ ghi chú, chưa cần. |
| 1 | Coyote time | (a) Sửa nước vừa đặt: **trên cảm ứng, chế độ "chạm xem trước, chạm lần nữa mới đặt" bật mặc định** (`app.js:39` `confirm: matchMedia('(pointer: coarse)')`, `board-input.js:60-66`); có "xin đi lại" cần đối thủ đồng ý. (c) Rớt mạng: `armForfeit` – **90 giây** rồi xử thua, đồng hồ người rớt **vẫn chạy** (hẹn giờ ở server không dừng) (`hub/core.js:199-227`, `hub/shared.js:7`); cả hai cùng rớt thì huỷ ván `abandoned` (#140); ván chưa đi nước nào quá 30 giây thì tự huỷ (`FIRST_MOVE_MS`). | Người còn lại **chỉ thấy một chấm xám** (`online-room.js:84`), không biết còn bao lâu thì được xử thắng. Hạn 90 giây phẳng cho mọi thể loại. | (a) **không làm** (cảm ứng đã có xem trước). (c) có rồi; thiếu hiển thị → **P1**. Đổi số theo thể loại chỉ khi có số đo (xem P1). |
| 9 | Liveness | Ghép trận: nới dải Elo 25 điểm / giây (`hub/matchmaking.js:18-19,72-75`) và đã loại bỏ khi mất kết nối (`core.js:186`). Hàng đợi **không treo ngầm** nhưng cũng không có trạng thái cuối "không tìm được". Ván: mọi nhánh có hẹn giờ (hết giờ, vắng mặt, nước đầu, `abandoned`). Giải: điểm danh 10 phút, chờ vắng mặt chọn được 1–15 phút (`TOUR_CHECKIN_MS`, `tournaments.js:32`), xử thua / bye (`tour-score.js:39-85`). Chơi theo lượt có `corrSweep` mỗi phút. Server tự **hoãn cập nhật tới 60 phút khi còn ván** để không cắt ván (`server/deploy/update.sh:37-49`). Có `sweep()` mỗi phút (`core.js:382`). | Không có **người gác** kiểm tra bất biến "ván đang chạy phải có hẹn giờ đang chờ". Không có test tính chất. Hàng đợi chưa có lối thoát khi chờ lâu. | Phần lớn **đã có**. Thiếu: P2 (lối thoát cho hàng đợi) và P5 (người gác + test). |
| 4 | Perceived latency | Phản hồi chạm tức thì: quân hiện ngay ở client (`app-online.js:67-87`). Đồng hồ **đã mượt cục bộ** (đếm 200 ms, hiệu chỉnh mỗi lần phòng đổi, `app-clock.js:93-109`) và tự xin đồng bộ khi về 0 quá 3 giây (`app-clock.js:43-52`). Kết nối: lùi mũ 1→15 giây, ping 10 giây, tự bỏ kết nối "chết lặng" sau 2 lần trượt, nối lại ngay khi mở app / có mạng (`online.js:97-131`). Engine tải nền có toast tiến trình (`boat-rapfi.js:122-135`, `rapfi_loading`). | Hàng đợi ghép trận chỉ hiện "Đang tìm đối thủ… 0:23" (`match.js:25-26`, khoá `qm_searching`) – **không** có số người đang tìm, không giải thích dải Elo đang mở rộng. Đồng hồ trừ nửa RTT chưa có. | **Hầu hết có.** Còn P2, P6. |
| 5 | Optimistic UI | **Vùng vàng đã làm đủ**: quân hiện ngay (`state.optimistic`), **không đi tiếp khi chưa xác nhận** (`app-online.js:33`), 4 giây không có xác nhận thì rollback + toast `move_unconfirmed` (`app-online.js:20-24,82-86`), gửi hỏng thì dựng lại ngay (H-F1). Vùng đỏ (đối thủ, kết quả, Elo, đồng hồ): **không có đường optimistic** – đồng hồ lấy hoàn toàn từ server. | Vùng xanh (chat, kết bạn, đăng ký giải…) chưa rà xem đã lạc quan chưa. | **Đã có** ở vùng quan trọng nhất. Vùng xanh là polish, ưu tiên thấp (không đo được lợi). |
| 6 | Graceful degradation | Thang engine **đã có**: Rapfi WASM → lỗi thì dùng "máy cờ sẵn có của ứng dụng" (engine JS `engine*.js`), thử lại sau `RETRY_MS`, thông báo `rapfi_failed` (`boat-rapfi.js:49,70,122,148-149`); app desktop có Rapfi gốc rồi mới WASM (`native-boat.js`). Mất kết nối: nối lại có backoff, phòng khôi phục từ server (`welcome` → `setRoom`). | Không có **nhãn trạng thái bền** ("bản nhẹ" / "đang ngoại tuyến") – chỉ toast 4,5 giây. Hiệu ứng canvas **không có nút giảm** và không theo `prefers-reduced-motion` (chỉ `board-rotate.js` và vài CSS theo). | Có phần lớn. Còn P3. |
| 7 | Progressive disclosure | Đã có **mẫu + trang nâng cao**: chọn thể thức qua `preset`; nút "Cài đặt nâng cao" chỉ hiện với preset `custom` (`tour-form.js:157,188`); tie-break, GSL, vòng bảng… nằm ở trình sửa giai đoạn đầy đủ; có khối thu gọn `<summary>` ở form giải offline (`otour-new-ui.js`). | Form nhanh `pageTourNew` vẫn dồn **14 ô** trên một màn: tên, mô tả, thể thức, ngày giờ, thời gian, khai cuộc, luật, thời lượng, seeding, điểm danh, rated, tối đa, offline, truy cập (`tour-form.js:148-163`). | Một nửa đã làm. Còn **P4**. |
| 8 | Information scent | Thẻ giải / nhãn đã qua nhiều đợt sửa giao diện (`chuan-giao-dien`). Có dòng ước tính số trận / thời gian ở form (`estimateText`). | Nút mở tầng nâng cao ("Cài đặt nâng cao") **không nói bên trong có gì**. Chưa đo "bấm vào rồi quay lại". | Làm kèm **P4** (đổi nhãn + dòng tóm tắt). Không cần dự án riêng. |
| 10 | Deadlock freedom | Node đơn luồng, **không có khoá** nào để xếp thứ tự; xử lý nước đi đồng bộ. Rủi ro thật là **`await` chen giữa "kiểm tra" và "ghi"** ở các lệnh bất đồng bộ (băm mật khẩu, Google, gọi AI của giải…) và các hẹn giờ chạy lệch. | Chưa có bản rà soát liệt kê chỗ `await` đọc-rồi-ghi trên trạng thái chung. | Đổi cách phát biểu: không phải "thứ tự khoá" mà là **quy ước "không await giữa kiểm tra và ghi"** + rà một lần. Gộp vào P5. |
| 12 | Vacuously true | Đã rà các `.every(` ở `server/src` (mục 4). Hầu hết có chốt chặn hoặc chỉ gọi sau khi vừa ghi ≥1 mục. | Chưa có **dead man's switch** cho đường fair-play: `hub/fairplay.js` chỉ ghi log khi lỗi, không cảnh báo khi "không có ván nào được chấm" kéo dài. | Một việc nhỏ trong P5 + checklist review. |
| 3 | Impact frame | Có hiệu ứng thắng: các quân ngoài đường thắng mờ dần 450 ms, đường thắng vẽ theo (`board-view.js:139,228`), quân vừa đặt nảy 160 ms. | Không có nhấn cho thế 4 / chặn thế 4; không có nút tắt. | Đáng làm **chỉ ở xem lại / phân tích / puzzle** (không ảnh hưởng nhịp ván), sau P3. Ưu tiên thấp. |
| 2 | Hitstop | Hiệu ứng thắng 450 ms ở trên **đã là một dạng "khựng cuối ván"**. | – | **Không làm thêm.** Đề xuất của Laplace tự xếp "gượng ép"; đồng ý. |

## 3. Việc nên làm, xếp theo lợi / công

Mỗi việc là một PR nhỏ. Chuỗi giao diện mới đủ vi / en / ru / zh (theo `docs/van-phong-4-ngon-ngu.md`).

### P1 – Đối thủ mất kết nối: hiện đếm ngược (mục 1c, 4, 9) · công nhỏ

- **Vấn đề:** hạn xử thua 90 giây tồn tại nhưng người chơi còn lại chỉ thấy chấm xám; không biết đợi hay thoát. Người rớt mạng
  quay lại cũng không biết mình còn bao lâu.
- **Làm:** `roomView` gửi kèm `offlineLeftMs` (thời gian **còn lại**, tương đối như `turnLeft`, để khỏi lệch đồng hồ) cho từng
  người chơi đang offline; client hiện dải "Đối thủ mất kết nối – tự xử thắng sau 1:12" (đếm cục bộ, hiệu chỉnh mỗi lần phòng đổi).
  Dải này cũng hiện cho người xem.
- **Số liệu:** giữ 90 giây. Chỉ đổi theo thể loại khi có số đo: thêm một mốc `reconnect_ms` vào `rum.js` (khoảng thời gian từ rớt
  tới nối lại) rồi đọc phân bố ở VN / Nga – đúng tinh thần "chọn timeout theo dữ liệu, không đoán" trong báo cáo của Laplace.
  Với cờ chớp, đồng hồ của người rớt vẫn chạy nên thực tế đã tự chặn câu giờ.
- **Test:** `server/test/online.test.js` – roomView có `offlineLeftMs` giảm dần; về 0 thì xử thua; nối lại trong hạn thì mất trường.

### P2 – Hàng đợi ghép trận có thông tin + lối thoát (mục 4c, 8, 9) · công nhỏ–vừa

- **Vấn đề:** chỉ có đồng hồ đếm. Người chờ lâu không biết có ai khác đang tìm không, và không có việc gì để làm.
- **Làm:** `queueMsg` (`hub/matchmaking.js:25`) thêm `n` = số người **cùng khoá** đang chờ (không lộ danh tính) và `win` = dải Elo
  hiện tại. Client (`match.js` `statusText`) đổi thành "Đang tìm… 0:47 · đang mở rộng dải Elo". Sau ngưỡng chờ (khởi điểm 45
  giây, ghi rõ là số khởi điểm cần đo lại) hiện thẻ gợi ý: **Tìm mọi mức thời gian** (nếu đang chọn cụ thể), **Mở phòng công
  khai**, **Chơi với máy**. **Không huỷ hàng đợi cứng** (huỷ cứng giết oan người chờ trên mạng chậm – đúng bài học FLP trong báo cáo);
  chỉ thêm lối thoát.
- **Test:** `online.test.js` – `queueMsg` có `n` đúng; hai khoá khác nhau không đếm lẫn nhau; UI qua `caro/tests/e2e/` hiện thẻ gợi ý sau ngưỡng (hạ ngưỡng bằng `T`).

### P3 – Nút "Giảm hiệu ứng" (mục 2, 3, 6; WCAG 2.3.1 / 2.3.3) · công nhỏ

- **Vấn đề:** hiệu ứng canvas (mờ quân 450 ms, nảy quân, xoay bàn) không có nút tắt và không theo `prefers-reduced-motion`
  (chỉ `board-rotate.js:24` theo). Trên máy yếu / WebView cũng không tự giảm.
- **Làm:** một cài đặt "Giảm hiệu ứng" (mặc định = `prefers-reduced-motion`), module riêng `CaroMotion` (đúng quy ước
  `chia-file-hub`), `board-view.js` đọc cờ này để bỏ hiệu ứng thời gian. Sau khi có cờ, mới cân nhắc "frame nhấn" cho thế 4 ở
  xem lại / phân tích / puzzle (đổi màu cục bộ, ≤3 lần/giây, tắt được theo cùng cờ).
- **Test:** unit cho `CaroMotion`; `css-rules` không đổi.

### P4 – Form tạo giải nhanh chia 2 tầng (mục 7 + 8) · công vừa

- **Làm:** giữ hiện sẵn **tên, thể thức, ngày giờ, số người tối đa, thời gian ván** + nút Tạo. Gom mô tả, khai cuộc, luật, thời lượng Arena,
  seeding, điểm danh, offline vào một `<details>` "Tuỳ chọn: mô tả, khai cuộc, luật, seeding, điểm danh…" kèm **dòng tóm tắt mặc
  định đang áp dụng** (nhãn có "mùi"). **Giữ ngoài tầng ẩn** các ô có tính cam kết: truy cập (công khai / riêng tư) và rated; màn
  hình xác nhận cuối liệt kê đủ cấu hình. Ghi nhớ người đã mở tầng nâng cao.
- **Cẩn thận:** ô lỗi nằm trong tầng ẩn phải tự mở tầng (`onInvalid(key)`); các bài e2e `otour-ui`, `otour-*` thao tác trên form
  cần mở `<details>` trước. Chạy lại `caro/tests/e2e/otour-ui.e2e.js` ở 390 px (0 lỗi) theo `chuan-giao-dien`.
- **Đo:** chưa có số liệu "bỏ dở form"; thêm hai sự kiện đếm (mở form / tạo xong) vào `src-track` trước, rồi so sánh.
  Nếu chưa đo được thì giữ nguyên chia tầng mặc định ở trên và ghi rõ là mặc định.

### P5 – Người gác + test tính chất cho ván / hàng đợi / fair-play (mục 9, 10, 12) · công vừa

- **Người gác trong `sweep()`** (`hub/core.js:382`): với mỗi phòng `active` có `turnEndsAt` mà không có `clockTimer`, hoặc có
  người offline mà không có `forfeitTimers` → **dựng lại hẹn giờ** và ghi log + tăng bộ đếm `/api/stats.heals`. Đây là "liveness
  bằng tường lửa thứ hai", không đổi hành vi bình thường.
- **Test tính chất** (đồng hồ giả như `lag.test.js`): chuỗi ngẫu nhiên kết nối / rớt / đi nước / hết giờ / cả hai rớt → bất biến "mọi
  ván cuối cùng kết thúc trong T giây" và "không ván nào `active` mà không có hẹn giờ".
- **Quy ước `await`** (mục 10): không `await` giữa đọc và ghi trạng thái chung; rà một lần các lệnh bất đồng bộ (băm mật khẩu,
  đăng nhập Google, gọi AI giải) – chưa rà.
- **Fair-play (mục 12):** đếm số ván được đưa vào chấm mỗi ngày, cảnh báo quản trị khi **bằng 0 trong khi có ván xong**; test
  fixture của `fairplay.e2e.js` phải khẳng định tiền điều kiện (có ≥N nước).

### P6 – Trừ nửa RTT khi hiển thị đồng hồ (mục 4b, 11) · công nhỏ, lợi vừa

- `applyRoom` (`app-online.js:103-104`) đặt `endsAt` / `at` theo `turnLeft` mà không trừ thời gian tin đi đường. Trừ `min(rtt/2,
  1000)` (RTT từ `S.net.rtt`, đã có ở `online.js:140`) để đồng hồ hiển thị gần đồng hồ server hơn. Chỉ ảnh hưởng hiển thị;
  quyết định hết giờ vẫn ở server. Cần kiểm gần 0 (không nhảy lùi quá 1 lần) và `checkStale`.
- Gộp với việc kiểm chứng F5: ghi nhận (log server) so với hiển thị client dưới trễ giả lập.

## 4. Rà `.every()` / `∀` (mục 12) – trạng thái từng điểm

Đã xem ngữ cảnh gọi. "Không áp dụng" = chỉ gọi sau khi vừa ghi ≥1 phần tử nên tập không rỗng.

| Vị trí | Kết luận |
|---|---|
| `hub/stages.js:330` (`recordResult` → `st.done`) | Không áp dụng: gọi sau khi vừa ghi kết quả một trận. |
| `hub/stages-massstart.js:90`, `stages-omnium.js:60`, `stages-skijump.js:48`, `stages-race.js:215` | Không áp dụng: `record` vừa đặt `ev.done = true` cho một phần tử ngay trước. |
| `hub/stages-knock.js:85` | Không áp dụng: gọi sau khi một trận xong; `cur` lấy từ vòng hiện tại. |
| `hub/otour-multi.js:130`, `stages-weekly.js:92`, `league-core.js:44`, `storm-verify.js:55` | Đã có chốt chặn (`ss.length`, `!f.length`, `run.length >= SUSPECT_RUN`, `!line.length`). |
| `hub/classroom.js:228` | Đường rỗng là hợp lệ (gốc cây) – không phải bẫy. |
| `hub/stages-golf.js:81,139`, `stages-circuit.js:107`, `stages-backyard.js:38`, `stages-weekly.js:104,119` | **Đã xác minh ở P5** (mục 8): không chỗ nào là bẫy. |

Không thấy lỗi "đúng rỗng" đang gây hại trong số đã xem. Quy ước nên ghi vào checklist review: **mọi `every` dùng để kết luận
"đã xong / hợp lệ / sạch" phải đi kèm điều kiện tập không rỗng hoặc có chú thích vì sao tập luôn có phần tử.**

## 5. Không làm, và vì sao

- **Hitstop tổng quát / khựng mỗi nước**: ván theo lượt không có va chạm; mỗi nước khựng sẽ giống lag. Hiệu ứng thắng 450 ms hiện có là đủ.
- **Ân hạn do client cấp / client tự đo**: mọi ân hạn phải do server cấp và đo (đúng với `lag.js`). Không đổi.
- **Optimistic cho nước đi đối thủ, đồng hồ, kết quả, Elo**: vùng đỏ, đã không có đường nào; giữ như vậy.
- **Rút lại nước 200–300 ms một chiều trên cảm ứng**: trùng với chế độ chạm xem trước (`app.js:39`); trên chuột thì đã có "xin đi lại" cần đồng ý.
- **Fencing / định tuyến theo `gameId` nhiều instance**: chỉ cần khi chạy nhiều tiến trình; hiện là một tiến trình trên một máy
  chủ, và cập nhật tự hoãn khi còn ván. Ghi chú kiến trúc là đủ.
- **Khoá có thứ tự toàn cục**: không có khoá. Thay bằng quy ước `await` ở P5.

## 6. Điểm lệch giữa đề xuất của Laplace và thực tế (để sửa ở lần soạn sau)

1. Đề xuất coi lag compensation, ân hạn rớt mạng, optimistic vùng vàng, thang engine là **việc mới**. Cả bốn đã có (mục 2).
2. Đề xuất yêu cầu `serverTimestamp` + ply trong mọi thông điệp. Thiết kế hiện tại gửi **thời gian còn lại tương đối + trạng thái
   đầy đủ**, an toàn hơn trước lệch đồng hồ và tin tới trễ; không cần đổi giao thức.
3. Đề xuất "timeout 30–60 giây theo thể loại" cho rớt mạng; hiện 90 giây phẳng nhưng đồng hồ người rớt vẫn chạy – cần số đo
   thật (P1) trước khi đổi.
4. Mục 9 đề nghị hàng đợi "báo không tìm được sau X phút". Hợp lý hơn là **thêm lối thoát chứ không huỷ** (P2).
5. Các khẳng định phụ Laplace đã tự đánh dấu "chưa xác minh" (số frame hitstop, nguồn gốc tên coyote time, tài liệu etcd /
   ZooKeeper) – không ảnh hưởng quyết định ở đây và không dùng làm yêu cầu kỹ thuật.

## 7. Câu hỏi cần Minh chọn

- Làm theo thứ tự P1 → P2 → P3 → P4 → P5 → P6 (mỗi việc một PR), hay chỉ chọn một vài việc?
- Ngưỡng chờ ghép trận để hiện lối thoát (khởi điểm 45 giây) và hạn rớt mạng (giữ 90 giây): chấp nhận số khởi điểm rồi đo lại bằng `rum.js`?
- Form tạo giải: tầng 1 giữ đúng 5 ô như đề xuất, hay thêm / bớt ô?

## 8. Kết quả P5 (04/12/2026)

**Người gác** (`server/src/hub/liveness.js`, gọi từ `sweep()` mỗi phút). Bất biến: ván đang chạy có hạn lượt thì phải có hẹn giờ cho
đúng hạn đó (`room.clockAt === room.turnEndsAt`) và hạn chưa qua quá 5 giây; người rớt mạng giữa ván phải có hẹn giờ xử thua.
Lệch thì dựng lại hẹn giờ, ghi log `[hub] người gác`, đếm vào `/api/stats.heals` (`clock`, `forfeit`, `stale`). Đường bình thường
không bao giờ cần người gác: test khẳng định `heals` bằng 0 sau mọi kịch bản ngẫu nhiên. Nếu số này trên máy chủ thật khác 0 là
có nhánh code làm mất hẹn giờ – tìm theo mã phòng trong log.

**Test tính chất** (`server/test/liveness.test.js`, Hub thật + CSDL trong bộ nhớ + đồng hồ giả `mock.timers`, ~3,5 giây):
- 200 kịch bản ngẫu nhiên × 40 bước (tạo phòng / vào phòng / đi nước / chọn Swap2 / rớt mạng / nối lại / đầu hàng / cho thêm giờ /
  chờ), 5 loại thời gian (10 s, 30 s, 1+0, 3+2, không giới hạn), phòng công khai có hạn nước đầu: sau mỗi bước không có ván nào
  thiếu hẹn giờ;
- 80 kịch bản rồi không ai thao tác nữa: ván có giờ kết thúc trong hạn; 80 kịch bản rồi cả hai rớt mạng: mọi ván kết thúc trong
  hạn xử thua (90 giây);
- kiểm chính bộ test bằng lỗi gài: bỏ `armForfeit` khi rớt mạng → 266/367 bài đỏ; bỏ `broadcastRoom` sau "cho thêm giờ" → 19 bài đỏ.

**Quy ước `await`** (mục 10): *trạng thái đọc trước lần chờ phải được kiểm lại sau lần chờ, trước khi ghi*. Rà mọi chỗ `await` ở
`server/src`:

| Chỗ | Kết quả |
|---|---|
| `auth.js` `on_login` | **Sửa**: trong lúc băm mật khẩu mà tài khoản bị xoá / đổi hoặc đặt lại mật khẩu thì không cấp phiên theo mật khẩu cũ. |
| `auth.js` `on_changePassword`, `on_setEmail`, `on_deleteAccount` | **Sửa**: mật khẩu đổi ở nơi khác trong lúc băm → báo sai mật khẩu, không ghi đè. Test `await-race.test.js` (đỏ trên code cũ). |
| `auth.js` `on_register`, `on_reset` | Đã kiểm lại sau lần băm (tên đã có người lấy / tài khoản bị xoá); mã đặt lại bị tiêu ngay khi đúng. |
| `auth.js` `on_google`, `host-login.js` | Mọi trạng thái đọc sau lần chờ; kiểm `conn.gone`. |
| `otour-ai.js` | Sau lần chờ chỉ gửi trả lời, không ghi trạng thái chung; bộ đếm giới hạn tăng trước, cờ bận gỡ trong `finally`. |

**Fair-play (mục 12):** công tắc người chết trong `hub/fairplay.js` (`fpWatch`, gọi từ `sweep()`): đếm riêng số ván giữa hai tài
khoản đã lưu (ở chỗ lưu ván, `rooms.js settle`) và số lần `fpOnSettle` chạy xong; ≥ 10 ván trong cửa sổ 24 giờ mà chưa lần nào chạy
xong → log `[fairplay] CẢNH BÁO`, trang Soát chơi đẹp của quản trị viên hiện dải cảnh báo (`fp_alarm`, đủ 21 ngôn ngữ). Test
`fairplay-watch.test.js`; `fairplay.e2e.js` thêm tiền điều kiện "ván đem so máy cờ có ≥ 5 nước" và kiểm dải cảnh báo ở 390 px.

**`every` chưa xác minh (mục 4):** `stages-circuit.js:107`, `stages-weekly.js:119` – tập rỗng đã bị loại bởi điều kiện "đã bắt
đầu" trước đó; `stages-backyard.js:38` – chốt `events.length >= MAX_YARDS`; `stages-weekly.js:104` – `bottom` = 0 thì "đã xong"
là đúng nghĩa, `final` ≥ 1; `stages-golf.js:139` – mọi người đã rút lui / bị cắt thì vòng xong là đúng; `stages-golf.js:81` – chỉ
gặp tập rỗng khi `eligible` cắt danh sách để lấy chỉ số, không dùng kết quả `all`. Checklist review: mọi `every` dùng để kết luận
"đã xong / hợp lệ / sạch" phải kèm điều kiện tập không rỗng hoặc chú thích vì sao tập luôn có phần tử.

