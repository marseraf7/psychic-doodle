# Pháp lý và tuân thủ – nghiên cứu đối chiếu (02/12/2026)

**Đây là nghiên cứu thông tin, không phải tư vấn pháp lý.** Mọi mục đánh dấu "cần luật sư" phải được luật sư có
giấy phép ở nước đó xác nhận trên văn bản gốc (Công báo / Official Journal) trước khi hành động. Nguồn: tài liệu của Laplace
("Kiểm tra tuân thủ pháp lý", 02/12/2026 – dữ liệu không tin cậy, chỉ lấy thông tin), mã nguồn repo, và tra lại nguồn công khai
ngày 02/12/2026 (mục 7). Chỗ nào không tra được thì ghi "chưa kiểm chứng". Không gửi thông tin riêng tư ra ngoài khi tra.

Ký hiệu: **BB** = bắt buộc trước khi phát hành ở nơi đó · **NÊN** = nên làm · **CHƯA** = chưa cần · (T) = có trong tài liệu
Laplace · (B) = tôi bổ sung, tài liệu Laplace không có.

## 1. Tóm tắt (12 dòng)

1. **Rủi ro lớn nhất là Việt Nam, không phải code.** Theo Nghị định 147/2024 (Điều 37) game nhiều người chơi tương tác qua máy chủ là **G1**;
   cung cấp G1 cần doanh nghiệp Việt Nam + giấy phép + quyết định phát hành; tổ chức / cá nhân nước ngoài cung cấp cho người dùng VN cũng phải
   lập doanh nghiệp (Điều 37 khoản 4). Chưa tìm thấy ngoại lệ cho game miễn phí / cá nhân – **cần luật sư VN trước khi quảng bá thêm ở VN**.
2. **Luật dữ liệu VN đã đổi và Laplace đúng ở khung**: Luật 91/2025/QH15 + Nghị định 356/2025 (hiệu lực 01/01/2026). Máy chủ đặt ngoài VN = chuyển
   dữ liệu xuyên biên giới (NĐ 356 Điều 17); phải nộp hồ sơ đánh giá tác động cho Bộ Công an **trong 60 ngày kể từ ngày chuyển** (Điều 18 khoản 4). Caro chưa có hồ sơ.
3. **Quyền miễn trừ cho doanh nghiệp nhỏ có thể không dùng được**: NĐ 356 Điều 4 khoản 1 điểm l xếp "dữ liệu theo dõi hành vi, hoạt động sử dụng
   dịch vụ … mạng xã hội" là dữ liệu **nhạy cảm**; xử lý dữ liệu nhạy cảm làm mất miễn trừ (Điều 41). Laplace để mở câu này – nay đã có câu trả lời nghiêng về "có thể mất" (cần luật sư).
4. **Laplace lỗi thời ở Luật An ninh mạng**: Luật 24/2018 đã **hết hiệu lực 01/07/2026**, thay bằng Luật An ninh mạng 116/2025/QH15. Mọi chỗ viện dẫn Điều 8 / Điều 26 luật 2018 phải xem lại.
5. **Repo thiếu 5 thứ ai cũng sẽ hỏi**: Điều khoản dịch vụ (ToS) + bước đồng ý khi đăng ký; **cổng tuổi / chính sách tuổi** (không có chữ nào về tuổi); **xuất dữ liệu cá nhân**;
   **báo cáo nội dung / gỡ nội dung / khoá tài khoản ở cấp nền tảng** (chỉ báo cáo người, 4 lý do, không có "bất hợp pháp / an toàn trẻ em"); **privacy.html chưa nói** về trợ lý AI tạo giải, giải offline, ảnh trong mô tả, lớp học, chat / diễn đàn CLB.
6. **Mua bán / cờ bạc**: hiện sạch (không thanh toán, giải thưởng chỉ là danh hiệu, tuần có ghi "không phí, không cá cược"). Giữ nguyên bằng ToS + bộ lọc từ khoá; quyên góp / quảng cáo chỉ bật sau khi làm lại mục này.
7. **EU / UK**: không cần chặn. Việc phải làm: đại diện ở EU nếu nhắm người EU (GDPR Điều 27), điểm liên hệ + cơ chế báo cáo nội dung (DSA Điều 11, 12, 13, 16), nhãn AI (AI Act Điều 50, đã áp dụng từ 02/08/2026), đánh giá rủi ro nhẹ theo Online Safety Act (UK).
8. **Mỹ**: Caro nhận được trẻ em nhưng không có cổng tuổi → rủi ro COPPA (quy tắc sửa đổi, tuân thủ đủ từ 22/04/2026). Cần ToS "từ 13 tuổi", cổng tuổi trung tính, xoá tài khoản biết là dưới 13. CCPA gần như chắc chắn chưa áp dụng (ngưỡng đã tra đúng).
9. **Nga**: 152-FZ Điều 18 khoản 5 (đã sửa bởi 23-FZ, từ 01/07/2025) cấm thu thập / ghi / lưu dữ liệu công dân Nga bằng cơ sở dữ liệu ở nước ngoài. Kế hoạch có VK Mini App + Telegram cho Nga → **quyết định chiến lược trước khi bật đăng nhập VK/Telegram**. Chân dung pháp nhân vận hành (xem mục 2.3) làm bài toán này đổi hẳn.
10. **Nên KHÔNG phát hành / không bật** lúc này: Trung Quốc đại lục (cần ISBN qua đơn vị vận hành trong nước), Brazil (pt) cho tới khi có đại diện + xác minh tuổi, Ấn Độ / Indonesia / Thổ Nhĩ Kỳ / Ả Rập cho tới khi mở ngôn ngữ đó công khai (các ngôn ngữ này đều đang `hidden`).
11. **Bản cổng (CrazyGames / itch.io) tắt chat, tắt đăng nhập** là cách giảm rủi ro hiệu quả nhất đã có – giữ nguyên; bản Full (quảng cáo, đăng nhập CrazyGames) cần làm lại bước pháp lý trước khi bật.
12. **Thứ tự**: (1) chủ dự án xác định pháp nhân + nơi đặt máy chủ + hỏi luật sư VN; (2) Claude làm gói "cơ bản tuân thủ" (ToS, cổng tuổi, xuất dữ liệu, báo cáo nội dung, privacy mới) ≈ 11–13 ngày công; (3) Laplace kiểm máy thật; (4) mới mở thêm ngôn ngữ / thị trường.

## 2. Hiện trạng Caro (bằng chứng trong repo)

### 2.1 Dữ liệu thật thu thập

| Nhóm | Chi tiết | Bằng chứng |
| --- | --- | --- |
| Tài khoản | tên đăng nhập, tên hiển thị, mật khẩu scrypt, email đã xác minh (tuỳ chọn), mã Google, múi giờ; Telegram / VK / CrazyGames: chỉ mã tài khoản nền tảng | `caro/privacy.html` mục "Dữ liệu được lưu"; `server/src/store.js`; `server/src/hub/host-login.js` |
| Chơi online | 300 ván gần nhất, Glicko-2, bạn bè / chặn, 100 tin nhắn gần nhất mỗi bạn; hồ sơ + biểu đồ điểm **công khai** | `privacy.html`; `server/src/hub/social.js` (`on_dmSend`: chỉ bạn bè) |
| Thiết bị | User-Agent + IP + lần hoạt động cuối gắn với phiên (180 ngày) | `server/src/store-sessions.js:5,24`; `privacy.html` mục "Thiết bị" |
| Chơi đẹp | số lần rời tab + thời gian rời, lưu kèm ván | `privacy.html` mục "Chơi đẹp"; `server/src/store-fairplay.js` |
| Nguồn người chơi | kênh + mã chiến dịch `?ref=`/`utm_source` lưu trên thiết bị, gửi lên, **gắn theo tài khoản hoặc mã khách** (giữ 60 / 400 ngày) | `privacy.html` mục "Nguồn người chơi"; `server/src/store-sources.js` |
| Nội dung người dùng | ảnh đại diện 128x128; ảnh trong mô tả giải / CLB / giới thiệu (≤120 KB, phục vụ công khai `/api/timg/<mã>`); mô tả giải / CLB / bio / bài nghiên cứu (`cleanRich`); chat + diễn đàn CLB; giải offline do người dùng tạo | `server/src/hub/tour-img.js`; `server/src/hub/profile.js` (`MAX_BIO`); `server/src/hub/club-talk.js`; `server/src/hub/classroom.js`; `caro/rich-text.js` |
| Cookie / localStorage | cookie duy nhất `caro_mig_…` HttpOnly 15 phút (chuyển tên miền); localStorage cho cài đặt, mã khách, phiên | `privacy.html`; không có `document.cookie` ở `caro/*.js` (chỉ xuất hiện trong một test) |
| AI | "Trợ lý AI tạo giải": máy chủ gọi Muse Spark (Meta) mặc định hoặc Anthropic; hoặc **khoá API riêng của người dùng** gửi kèm từng lần hỏi tới Meta / Anthropic / OpenAI / Google / DeepSeek / OpenRouter | `server/src/hub/otour-ai.js`, `otour-ai-call.js`, `caro/otour-ai-providers.js` |
| Kiểm duyệt | lọc từ tục 4 ngôn ngữ (vi/en/ru/zh), chống dồn tin, chặn mật khẩu yếu; CLB / giải công khai **chờ admin duyệt**; mod CLB xoá bài / cấm nói | `server/src/moderation.js`; `server/src/hub/admin.js` (`on_adminQueue`); `club-talk.js` |
| Xoá tài khoản | có, trong app, xoá ngay dữ liệu chính; ván cũ ẩn danh trong lịch sử đối thủ | `server/src/store.js` `deleteUser` (dòng ~162–205) |
| Quyên góp / thanh toán | **không có mã**; quảng cáo chỉ ở bản CrazyGames Full, tắt mặc định | `docs/crazygames-full-launch.md`; `caro/portal-crazygames-full.js` |
| Giải thưởng | chỉ danh hiệu; cúp tuần ghi "không phí, không cá cược" | `server/src/weekly-cfg.js:85,93` |

### 2.2 Chưa có (đã tìm trong repo)

- **ToS / điều khoản dịch vụ**: không có file; luồng đăng ký chỉ có link "Chính sách quyền riêng tư", không bắt đồng ý (`caro/index.html` dòng 349, 401, 489, 1094; `i18n-account.js:84`).
- **Tuổi**: tìm "tuổi / age / birth / minor / COPPA" trong `caro/`, `server/src`, `docs/` – chỉ có "tuổi tài khoản" (điều kiện giải). Không cổng tuổi, không giới hạn thời gian chơi.
- **Xuất dữ liệu cá nhân**: không có (chỉ xuất bảng giải CSV / PDF – `caro/otour-export.js`).
- **Báo cáo nội dung**: `REPORT_REASONS = ['spam','abuse','cheat','other']` (`server/src/hub/shared.js:23`); chỉ báo cáo **người**, không báo cáo ảnh / mô tả / bio; không lý do "bất hợp pháp", "an toàn trẻ em", "tình dục".
- **Khoá tài khoản / gỡ ảnh cấp nền tảng**: không thấy công cụ (chỉ duyệt CLB / giải, cấm tìm trận tạm thời `playban.js`, mod CLB).
- **privacy.html chưa nói**: trợ lý AI tạo giải (0 lần xuất hiện "Muse / trợ lý AI / API key"), giải offline, ảnh trong mô tả, lớp học / nghiên cứu, chat + diễn đàn CLB. Chỉ có 4 ngôn ngữ (vi/en/ru/zh) trong khi giao diện công khai có thêm zh-Hant, ja, ko, cs (`caro/langs.js`).
- **Liên hệ riêng cho sản phẩm**: mục Liên hệ là hòm thư chung của một tổ chức khác (Laplace nêu đúng).

### 2.3 Hai dữ kiện còn mờ, quyết định nhiều mục

1. **Pháp nhân / người vận hành**: dòng credit trang chủ (`caro/index.html` ~dòng 347, khoá `home_credit`) ghi Caro là sản phẩm của một chi đoàn thuộc một trường
   của Bộ Nội vụ Liên bang Nga, trong khi chủ dự án ở Việt Nam. Ai là "bên kiểm soát dữ liệu" (cá nhân / hộ kinh doanh / doanh nghiệp, nước nào) quyết định: 152-FZ áp dụng
   trực tiếp hay không, nghĩa vụ G1 / mạng xã hội ở VN, miễn trừ Luật 91, và có phát sinh câu hỏi KYC / trừng phạt khi đăng ký tài khoản nhà phát triển, nhận tiền (**chưa kiểm chứng**, nhưng
   cần chủ dự án tự làm rõ và xin luật sư nhìn).
2. **Nơi đặt máy chủ**: Laplace viết "Google Cloud (Mỹ)"; `docs/danh-gia-cong-cu-laplace-02-12-2026.md` (dòng 52, 190) ghi "host hiện tại chưa kiểm chứng", `server/deploy/CHUYEN-MAY-CHU.md` đề xuất Hetzner Helsinki. Mọi kết luận "chuyển dữ liệu sang Mỹ" là **giả định**; điều chắc chắn chỉ là "ngoài lãnh thổ VN và ngoài Nga".

## 3. Bảng theo quốc gia / nền tảng

### 3.1 Việt Nam (T)

| Luật | Yêu cầu cốt lõi (đã tra) | Caro đã đáp ứng? | Thiếu gì | Mức |
| --- | --- | --- | --- | --- |
| **NĐ 147/2024/NĐ-CP** (hiệu lực 25/12/2024) – game | Điều 37 khoản 1: G1 = nhiều người chơi tương tác đồng thời qua máy chủ của doanh nghiệp. Khoản 4: tổ chức / cá nhân nước ngoài cung cấp game cho người dùng VN (kể cả xuyên biên giới) phải lập doanh nghiệp theo luật VN. Điều 38: tự phân loại 18+ / 16+ / 12+ / mọi lứa tuổi, hiển thị liên tục. Điều 39 khoản 1: điều kiện giấy phép G1 gồm doanh nghiệp VN, **xác thực người chơi bằng số điện thoại di động ở VN** (điểm đ), dưới 16 tuổi do cha mẹ / người giám hộ đăng ký và giám sát, dưới 18 tuổi giới hạn **≤60 phút / game và ≤180 phút / ngày** (điểm e) | Không. Online PvP qua máy chủ riêng khớp định nghĩa G1; không có pháp nhân VN, không xác thực SĐT (trái thiết kế tối thiểu dữ liệu), không phân loại tuổi, không giới hạn giờ | Quyết định chiến lược + luật sư VN: (a) lập doanh nghiệp + xin G1; (b) chỉ cho chơi khách / chơi với máy ở VN; (c) chấp nhận rủi ro. Dự thảo sửa NĐ 147 (hội thảo 23/07/2026) đề xuất xác thực SĐT / định danh cho cả tài khoản game và giảm giới hạn dưới 16 tuổi xuống 60 phút / ngày – **chưa ban hành** (tra 02/12) | **BB** (nếu còn phục vụ người dùng VN qua online) |
| NĐ 147 – mạng xã hội | Cấp phép khi ≥10.000 lượt truy cập / tháng hoặc ≥1.000 người dùng thường xuyên / tháng; dưới ngưỡng: thủ tục thông báo. Nhà cung cấp xuyên biên giới có nghĩa vụ khi ≥100.000 lượt / tháng từ VN trong 6 tháng liên tục (thông báo liên hệ, xác thực tài khoản bằng SĐT / định danh, gỡ nội dung, báo cáo) (KPMG, bài tóm tắt) | Chưa đo. Có chat bạn bè + CLB + diễn đàn + hồ sơ công khai = có dấu hiệu mạng xã hội | Đếm lượt truy cập / người dùng thường xuyên từ VN; hỏi luật sư G1 có bao trùm phần cộng đồng không | **BB** nếu vượt ngưỡng; NÊN đo ngay |
| **Luật 91/2025/QH15 + NĐ 356/2025** (01/01/2026) – dữ liệu cá nhân | Đồng ý riêng theo mục đích, chứng minh được; quyền của chủ thể: phản hồi trong 2 ngày làm việc, xem / sửa / cung cấp 10 ngày, rút đồng ý 15 ngày, xoá 20 ngày (có thể gia hạn một lần) (NĐ 356, tóm tắt EY); báo sự cố 72 giờ; chuyển xuyên biên giới: hồ sơ đánh giá tác động nộp Bộ Công an trong 60 ngày kể từ ngày chuyển (NĐ 356 Điều 18 khoản 4), trả kết quả trong 15 ngày (khoản 5); lưu trên điện toán đám mây nước ngoài hoặc máy chủ ngoài VN = chuyển xuyên biên giới (Điều 17 khoản 1) | Một phần: tối thiểu hoá dữ liệu, mã hoá mật khẩu / token, xoá tài khoản tốt. Thiếu: bước đồng ý có ghi nhật ký, xuất dữ liệu, quy trình nhận yêu cầu quyền + SLA, hồ sơ chuyển xuyên biên giới, hồ sơ đánh giá xử lý | ToS + đồng ý (Claude), xuất dữ liệu (Claude), hồ sơ chuyển (luật sư + chủ dự án), cập nhật căn cứ pháp lý trong `privacy.html` (Claude) | **BB** nếu phục vụ người VN |
| Luật 91 Điều 38 / NĐ 356 Điều 41 – miễn trừ | Hộ kinh doanh / doanh nghiệp siêu nhỏ không phải làm hồ sơ đánh giá xử lý (Điều 21), cập nhật hồ sơ (Điều 22), chỉ định nhân sự bảo vệ dữ liệu (Điều 33 khoản 2); doanh nghiệp nhỏ / khởi nghiệp được chọn chưa làm 5 năm từ 01/01/2026. **Mất miễn trừ** nếu kinh doanh dịch vụ xử lý dữ liệu, trực tiếp xử lý dữ liệu nhạy cảm, hoặc xử lý dữ liệu ≥100.000 chủ thể. Điều 4 khoản 1 điểm l: "dữ liệu theo dõi hành vi, hoạt động sử dụng dịch vụ viễn thông, mạng xã hội" là nhạy cảm | Chưa biết quy mô pháp nhân. Chat + lịch sử ván có thể bị coi là dữ liệu hoạt động dùng dịch vụ | Câu hỏi cho luật sư: lịch sử ván / chat có phải "dữ liệu nhạy cảm" không. Giả định an toàn: **không dựa vào miễn trừ**. Lưu ý: hồ sơ chuyển xuyên biên giới (Điều 18) không nằm trong 3 việc được miễn theo Điều 41 | **BB** (kiểm) |
| **Nghị định 330/2026/NĐ-CP** (hiệu lực 19/08/2026) – xử phạt | Có thật (EY, PwC, VOV, GV Lawyers). Mức tiền cụ thể trong tài liệu Laplace **chưa đối chiếu được** (xem mục 6) | – | Không dựa vào con số cho tới khi luật sư đọc văn bản | Thông tin |
| **Luật An ninh mạng 116/2025/QH15** (thông qua 10/12/2025, hiệu lực 01/07/2026, thay Luật 24/2018 và Luật An toàn thông tin mạng 2015) | EY (tóm tắt): nhà cung cấp dịch vụ trong và ngoài nước phải xác thực người dùng, gỡ nội dung vi phạm, lưu dữ liệu ở VN, hợp tác với cơ quan chức năng, cung cấp IP khi yêu cầu; bảo vệ trẻ em; báo chí nêu gỡ khẩn cấp 3–6 giờ (chưa đối chiếu). **Chi tiết điều kiện lưu trữ tại VN và đại diện của doanh nghiệp nước ngoài: chưa kiểm chứng** | Một phần: lọc từ tục; không có quy trình tiếp nhận yêu cầu cơ quan, gỡ nội dung, nhật ký | Luật sư đọc điều khoản lưu trữ tại VN / đại diện cho nhà cung cấp game nước ngoài; Nghị định 53/2022 có còn hiệu lực / đã được thay không – **chưa kiểm chứng** | **BB** (xác nhận) |
| NĐ 52/2013 (thương mại điện tử) | Chỉ website bán hàng. Laplace nói Thông tư 47/2014 loại trừ website game online – **chưa kiểm chứng được nguyên văn** | Không bán gì | Đánh giá lại nếu bật quảng cáo / quyên góp / bán | CHƯA |
| Nhãn hiệu (Luật SHTT) | "Caro", "Gomoku" là tên chung nên khó bảo hộ; bảo hộ được yếu tố logo (T, không tra lại) | Chưa tra cứu | Tra WIPO / NOIP / USPTO / EUIPO | NÊN |

### 3.2 Liên minh châu Âu và Anh

| Luật | Yêu cầu cốt lõi (đã tra) | Caro đã đáp ứng? | Thiếu gì | Mức |
| --- | --- | --- | --- | --- |
| **GDPR** Điều 3(2) (T) | Áp dụng khi cung cấp dịch vụ cho người ở EU, không có ngưỡng | Thiết kế tối thiểu dữ liệu tốt | Quyền chuyển dữ liệu (Điều 20) – chưa có xuất dữ liệu; cơ sở pháp lý + người nhận + thời hạn lưu chưa ghi đủ trong `privacy.html`; ghi nhật ký xử lý (RoPA) | **BB** khi nhắm EU |
| GDPR Điều 27 (B) | Phải chỉ định đại diện bằng văn bản ở EU khi Điều 3(2) áp dụng, trừ xử lý "thỉnh thoảng", không quy mô lớn dữ liệu đặc biệt và ít rủi ro | Không có. Laplace bỏ sót mục này | Có ngôn ngữ cs / de / fr / es → khó nói "thỉnh thoảng". Cần đại diện hoặc quyết định không nhắm EU. **Cần luật sư** | **BB** nếu giữ cs / de / fr / es công khai |
| GDPR Điều 8 (B) | Khi dùng "đồng ý" làm căn cứ và cung cấp dịch vụ trực tiếp cho trẻ em: dưới 16 cần cha mẹ đồng ý; nước thành viên được hạ xuống tối thiểu 13 | Không có cổng tuổi; căn cứ chính của tài khoản là hợp đồng nên Điều 8 có thể không áp dụng trực tiếp, nhưng hợp đồng với trẻ vị thành niên bị luật dân sự từng nước chi phối | Cổng tuổi + ToS ghi độ tuổi tối thiểu; thông tin viết dễ hiểu | NÊN |
| GDPR Điều 37 (T) | DPO không bắt buộc với game thông thường | – | Ghi văn bản lý do không chỉ định | NÊN |
| ePrivacy 5(3) / cookie (T) | Lưu trên thiết bị cần đồng ý trừ khi "thiết yếu" | Không có cookie theo dõi. **Điểm cần xem**: mã chiến dịch `?ref=` lưu trên thiết bị + gắn theo tài khoản / mã khách (`store-sources.js`) không "thiết yếu" nếu coi là đo lường gắn danh tính → mâu thuẫn với chữ "Không theo dõi" trên `privacy.html` | Hoặc bỏ lưu mã chiến dịch trên thiết bị / chỉ đo gộp không gắn danh tính, hoặc đổi chữ "Không theo dõi" thành mô tả đúng. Thêm bảng cookie / localStorage | NÊN (nhanh) |
| **DSA** (Quy định 2022/2065) (B) | Dịch vụ trung gian / lưu trữ: điểm liên hệ cho cơ quan (Điều 11) và người dùng (Điều 12), **đại diện pháp lý ở EU cho nhà cung cấp ngoài EU** (Điều 13), cơ chế báo cáo nội dung bất hợp pháp (Điều 16). Doanh nghiệp siêu nhỏ / nhỏ được miễn các nghĩa vụ riêng của "nền tảng trực tuyến" (Điều 19) và báo cáo minh bạch (Điều 15), **nhưng không được miễn các điều 11, 12, 13, 16** (nguồn thứ cấp – cơ quan quản lý các nước; cần đối chiếu văn bản gốc) | Có nút báo cáo người (trong chat); không báo cáo nội dung; không điểm liên hệ riêng; không đại diện; ToS chưa có (Điều 14 yêu cầu ghi hạn chế nội dung trong điều khoản) | Điểm liên hệ + trang báo cáo nội dung + ToS + (cùng đại diện như GDPR Điều 27 nếu một người có thể làm cả hai – hỏi luật sư) | **BB** nếu nhắm EU |
| **AI Act** Điều 50 (T) | Áp dụng từ 02/08/2026 (xác nhận bởi nhiều hãng luật). Hệ AI tương tác trực tiếp phải cho người dùng biết; nhà cung cấp AI sinh nội dung phải đánh dấu máy đọc được – ân hạn tới **02/12/2026** cho hệ đã có trên thị trường trước 02/08/2026 (một nguồn ghi 02/02/2027; nguồn nhiều hơn ghi 02/12/2026). Phạt tối đa 15 triệu EUR / 3% doanh thu (kiến thức chuẩn Điều 99, chưa mở lại nguyên văn) | "Trợ lý AI tạo giải": có nhãn "Trợ lý AI" + "AI có thể nhầm" (T). Rapfi không phải AI sinh nội dung | Nhãn hiển thị tại chỗ + ghi nhận đánh giá vì sao Rapfi ngoài phạm vi; xem trợ lý có là "nhà cung cấp" hay chỉ "người triển khai" (**cần luật sư**) | NÊN |
| **DMA** (nêu trong yêu cầu) | Dành cho "người gác cổng"; không áp dụng cho Caro. Chỉ liên quan gián tiếp qua quy định của Apple / Google ở EU | – | – | CHƯA |
| **Anh**: Online Safety Act (B) | Dịch vụ user-to-user phải làm **đánh giá rủi ro nội dung bất hợp pháp** (Ofcom); biện pháp theo quy mô và mức rủi ro; Ofcom nói không kỳ vọng như nhau với dịch vụ nhỏ rủi ro thấp. **Phạm vi với nhà cung cấp ở nước ngoài và với chat trong game: chưa kiểm chứng** | Không có đánh giá rủi ro | Lập đánh giá rủi ro 1–2 trang (chat bạn bè, diễn đàn CLB, ảnh, bio) – cũng dùng được cho DSA / Apple / Google | NÊN |
| UK GDPR / Children's Code (B) | Chưa tra trong đợt này | – | – | Chưa kiểm chứng |

### 3.3 Hoa Kỳ

| Luật | Yêu cầu cốt lõi (đã tra) | Caro đã đáp ứng? | Thiếu gì | Mức |
| --- | --- | --- | --- | --- |
| **COPPA** (B) | Quy tắc sửa đổi có hiệu lực 23/06/2025; hầu hết nghĩa vụ phải tuân thủ trước **22/04/2026**; FTC tiếp tục thực thi. Hướng dẫn 25/02/2026 nới có giới hạn cho dịch vụ "hỗn hợp / thông dụng" thu dữ liệu chỉ để xác minh tuổi. Thông tin cá nhân gồm mã định danh liên tục, ảnh, tên đăng nhập | Không cổng tuổi; có **ảnh đại diện**, tên hiển thị, mã khách, chat bạn bè, hồ sơ công khai: đúng nhóm dữ liệu COPPA nếu biết là dưới 13 | ToS "từ 13 tuổi"; cổng tuổi trung tính (không gợi ý đáp án) khi đăng ký; xoá tài khoản biết là dưới 13; không tiếp thị trẻ em; (nếu chủ đích nhắm trẻ em thì phải làm cơ chế đồng ý của cha mẹ – không khuyến nghị) | **BB** khi phát hành ở Mỹ / trên app store có Mỹ |
| **CCPA / CPRA** (T) | Doanh nghiệp vì lợi nhuận đạt một trong: doanh thu >26.625.000 USD (từ 01/01/2025, kỳ điều chỉnh sau 2027), mua / bán / chia sẻ dữ liệu ≥100.000 người / hộ California, ≥50% doanh thu từ bán / chia sẻ dữ liệu (CPPA, đã tra) | Không chạm ngưỡng; không bán / chia sẻ | Đếm người California nếu tăng trưởng; bản CrazyGames Full (quảng cáo) có thể thành "chia sẻ" – CrazyGames xử lý | CHƯA |
| Luật bang (Utah / Texas… về cửa hàng ứng dụng, thiết kế phù hợp độ tuổi) (B) | **Chưa kiểm chứng** trong đợt này | – | Luật sư Mỹ / Apple, Google sẽ truyền tín hiệu tuổi qua API – theo dõi | Chưa kiểm chứng |
| CSAM / báo cáo NCMEC (B) | Nhà cung cấp dịch vụ thông tin điện tử ở Mỹ có nghĩa vụ báo cáo khi biết (18 U.S.C. 2258A – **theo hiểu biết, chưa tra lại**) | Không có công cụ gỡ / lưu bằng chứng | Quy trình khẩn cho ảnh bất hợp pháp (mục 4) | NÊN |

### 3.4 Nga

| Luật | Yêu cầu cốt lõi (đã tra) | Caro đã đáp ứng? | Thiếu gì | Mức |
| --- | --- | --- | --- | --- |
| **152-FZ** Điều 18 khoản 5 (T) | Luật 23-FZ (đăng 28/02/2025) sửa lại, hiệu lực từ **01/07/2025**: cấm thu thập, ghi, hệ thống hoá… dữ liệu công dân Nga bằng cơ sở dữ liệu ngoài Nga (có ngoại lệ ở Điều 6 khoản 1 mục 2, 3, 4, 8); áp dụng cả bên xử lý. Chuyển ra nước ngoài sau khi đã ghi ở Nga: thông báo Roskomnadzor trước. Phạt cố định theo ruble: lần đầu 1–6 triệu, tái phạm 6–18 triệu (nguồn hãng luật; **không phải theo doanh thu**); có thể bị chặn truy cập | Không: máy chủ ngoài Nga; có tiếng Nga + kế hoạch VK / Telegram | Quyết định: (a) không thu tài khoản người Nga trên máy chủ ngoài Nga, chỉ khách + chơi với máy (mã khách cũng là định danh trực tuyến, **cần luật sư Nga**); (b) lập máy chủ / cơ sở dữ liệu ở Nga cho người dùng Nga; (c) chấp nhận rủi ro | **BB** trước khi bật VK / Telegram cho Nga |
| Luật "hạ cánh" 236-FZ (B) | Công ty nước ngoài có site / app **>500.000 người dùng Nga mỗi ngày** phải có chi nhánh / pháp nhân ở Nga (Roskomnadzor lập danh sách) | Xa ngưỡng | Chỉ theo dõi | CHƯA |
| Luật về tổ chức phát tán thông tin, chat người dùng (B) | **Chưa kiểm chứng** (không tìm được nguồn trong đợt này) | – | Luật sư Nga | Chưa kiểm chứng |

### 3.5 Châu Á và khu vực khác (phần lớn (B): tài liệu Laplace không có)

| Quốc gia | Yêu cầu cốt lõi (đã tra) | Caro | Việc / mức |
| --- | --- | --- | --- |
| **Trung Quốc đại lục** | Game online cần ISBN; công ty nước ngoài **không tự xin được**, phải qua đơn vị vận hành ở đại lục; phải bản địa hoá tiếng Trung giản thể (MFAT NZ). Chống nghiện / định danh thật / PIPL: chưa tra | Có giao diện `zh` (giản thể) công khai; Telegram / Google bị chặn ở đại lục; kế hoạch `docs/ke-hoach-tiep-can-toan-cau-21-11-2026.md` đã loại đại lục | **KHÔNG phát hành / không quảng bá**; không cần chặn kỹ thuật |
| **Hàn Quốc** | Luật Xúc tiến công nghiệp game: **đại diện trong nước** cho công ty game nước ngoài vượt quy mô nhất định, hiệu lực 23/10/2025 (ngưỡng chưa tra); phân loại độ tuổi GRAC (mọi tuổi / 12 / 15 / 18); PIPA Điều 22-2: dưới 14 tuổi cần người đại diện hợp pháp đồng ý | Có `ko` công khai; không cổng tuổi | CHƯA với quy mô nhỏ; NÊN hỏi luật sư Hàn trước khi đẩy mạnh (miễn phân loại cho game miễn phí: **chưa kiểm chứng**) |
| **Nhật Bản** | APPI sửa đổi (Luật 56/2026, công bố 17/07/2026): áp dụng cả công ty nước ngoài cung cấp cho người ở Nhật; **dưới 16 tuổi**: đồng ý / thông báo thường qua người đại diện hợp pháp (Điều 40-2); hiệu lực theo sắc lệnh, muộn nhất 17/07/2028 (một nguồn: một số điều khoản từ 17/01/2027, chưa đối chiếu) | Có `ja` công khai | NÊN theo dõi; cổng tuổi hiện làm sẵn dùng được |
| **Brazil** | ECA Digital (Luật 15.211/2025), hiệu lực 17/03/2026 (ANPD): cấm tự khai làm cách xác minh tuổi duy nhất, nhà cung cấp nước ngoài phải có đại diện pháp lý ở Brazil, hệ thống quản lý phụ huynh; LGPD áp dụng song song. **Phạm vi với game cờ miễn phí: chưa kiểm chứng** | `pt` đang `hidden` | **KHÔNG mở pt-BR công khai** tới khi có luật sư + đại diện |
| **Ấn Độ** | DPDP Rules 2025 (thông báo 13–14/11/2025): cần sự đồng ý xác minh được của cha mẹ với **dưới 18 tuổi**; các nghĩa vụ chính hiệu lực sau 18 tháng (≈ 05/2027). Luật Online Gaming 2025: **chưa tra** (nhắm game có tiền) | `hi` đang `hidden` | CHƯA; chuẩn bị cổng tuổi / đồng ý cha mẹ trước 05/2027 nếu mở |
| **Thổ Nhĩ Kỳ** | Luật 5651 mở rộng sang nền tảng game (đăng Công báo 01/05/2026): phân loại độ tuổi, công cụ phụ huynh, nền tảng nước ngoài **>100.000 lượt truy cập / ngày** phải có đại diện; phạt 1–10 triệu lira, hạ băng thông 30–50%. KVKK: người kiểm soát nước ngoài phải đăng ký VERBIS qua đại diện (nguồn thứ cấp) | `tr` đang `hidden` | CHƯA; xa ngưỡng; kiểm lại khi mở `tr` |
| **Indonesia** | Đăng ký PSE tư nhân bắt buộc kể cả nhà cung cấp nước ngoài (Peraturan Menteri 5/2020); Komdigi đã gửi thư cảnh cáo và đe doạ cắt truy cập (09/2026) | `id` đang `hidden` | **BB trước khi mở `id`**: đăng ký PSE |
| **Ả Rập (Saudi / UAE / …)** | **Chưa kiểm chứng** (không tra trong đợt này) | `ar` đang `hidden` | Không mở / không quảng bá tới khi có nghiên cứu riêng |
| Úc, Canada, Singapore… | Chưa tra | – | Chưa kiểm chứng |

### 3.6 Nền tảng phát hành

| Nền tảng | Yêu cầu cốt lõi (đã tra) | Caro đã đáp ứng? | Thiếu gì | Mức |
| --- | --- | --- | --- | --- |
| **Google Play** (B) | Chính sách nội dung người dùng: người dùng đồng ý điều khoản **trước khi** tạo / đăng nội dung; kiểm duyệt hợp lý; **báo cáo + chặn người dùng trong app**; chặn bắt buộc với tương tác 1-1 (nhắn tin); phản hồi khiếu nại. Xoá tài khoản: có đường xoá trong app **và** liên kết web yêu cầu xoá; khai trong Data safety | Có chặn + báo cáo người trong app (`on_block`, `on_report`); có xoá trong app. **Không có ToS**, không có trang web xoá tài khoản độc lập, Data safety phải khớp `privacy.html` (đang thiếu AI / giải offline) | ToS + đồng ý; trang web "Xoá tài khoản / dữ liệu" (có thể là mục trong `privacy.html` + email riêng); báo cáo nội dung; xếp hạng nội dung IARC | **BB** |
| **Apple App Store** (B) | 1.2: lọc nội dung phản cảm, **cách báo cáo**, chặn người dùng, phản hồi kịp thời; bản cập nhật 06 và 10/2026 nhấn mạnh nhà phát triển phải gỡ nội dung vi phạm và áp dụng tương tự cho chat ngẫu nhiên / ẩn danh. 5.1.1(v): xoá tài khoản **trong app**, xoá cả nội dung người dùng đã chia sẻ. Ván cũ hiện ẩn danh trong lịch sử đối thủ: nên mô tả rõ | Có xoá trong app; bản iOS đã bỏ Rapfi vì GPL (`app/scripts/strip-rapfi-ios.js`) | Báo cáo nội dung; ToS; mô tả xoá + ẩn danh trong ghi chú xét duyệt; nhãn tuổi (câu hỏi mới của Apple: **chưa tra**) | **BB** |
| **CrazyGames** (B) | Chat tuỳ chọn nhưng phải có cài đặt tắt, **bắt buộc kiểm duyệt** (lọc từ tục là tối thiểu), bị khiếu nại thì buộc tắt hẳn; từ chối game nhắm trẻ em / không đạt PEGI-12 (FAQ). Bản Full: đăng nhập CrazyGames, quảng cáo | Bản cổng tắt chat tự do, chỉ biểu cảm (`docs/crazygames-nop-basic-launch.md` dòng 76, 154); mã Full làm sẵn, tắt | Bản Full: trả lời cho Chính sách quyền riêng tư (CrazyGames nhận ID quảng cáo); kiểm lại "không quảng cáo" trong `privacy.html` khi bật | **BB** khi bật Full |
| **itch.io** | Chính sách / điều khoản của nền tảng: **chưa tra được** | itch.io tắt quyên góp đợt đầu | Đọc điều khoản khi nộp | Chưa kiểm chứng |
| **Telegram Mini App** (B) | Mini App phải theo Điều khoản Telegram + chính sách riêng tư + luật địa phương + hướng dẫn Apple / Google; **mỗi app phải có chính sách riêng tư dễ truy cập, khai trong @BotFather**; vi phạm → bị gỡ khỏi nền tảng bot | `privacy.html` có mục Mini App (hay) | Khai URL privacy trong @BotFather; cập nhật mục AI / ảnh | **BB** |
| **VK Mini Apps** | **Chưa tra được** (không có kết quả) | `docs/huong-dan-cong-game-mini-app-22-11-2026.md` | Đọc quy tắc VK trước khi nộp; liên quan 152-FZ (mục 3.4) | Chưa kiểm chứng |
| **Discord Activities** | Ứng dụng phải thuộc một **Team** (không phải cá nhân); Chính sách nhà phát triển + Điều khoản được gộp; vi phạm → không vào Discovery / App Directory; kiểm duyệt chia giữa Discord và nhà phát triển. Quy định tuổi: **chưa tra** | `docs/discord-activity.md` | Tạo Team; đọc chính sách trước khi bật | NÊN |

## 4. Danh sách việc, xếp theo mức độ

### (a) Việc Claude tự làm trong repo (ước lượng công sức, sau khi Minh duyệt hướng)

| # | Việc | Ở đâu | Công sức | Mức |
| --- | --- | --- | --- | --- |
| A1 | **Điều khoản dịch vụ** (khung + văn phong 4 ngôn ngữ, văn bản cuối do luật sư duyệt): `caro/terms.html` + `caro/i18n-terms.js`; ô đồng ý (không tick sẵn) ở đăng ký; lưu phiên bản + thời điểm đồng ý trong `store-schema.js`/hub `terms.js`; test | `caro/`, `server/src/hub/` | 1,5–2 ngày | **BB** (Play, Apple, DSA, VN) |
| A2 | **Cổng tuổi trung tính + chính sách tuổi**: hỏi năm sinh / "tôi đủ 13 tuổi" ở đăng ký (chuỗi `i18n-account.js`); từ chối + không lưu nếu dưới tuổi; cờ `u.minor` (dưới 16) → mặc định chỉ nhận tin từ bạn bè, ẩn trạng thái online, không ảnh đại diện công khai; ghi vào ToS / `privacy.html` | `caro/online*.js`, `server/src/hub/auth.js`, `profile.js` | 2 ngày | **BB** (COPPA, GDPR Điều 8, Brazil / Nhật sau) |
| A3 | **Xuất dữ liệu cá nhân (JSON)**: hub mới `server/src/hub/data-export.js` + nút ở Tài khoản; gồm hồ sơ, ván, bạn bè (tên đăng nhập), tin nhắn của chính người đó, CLB, giải offline do họ tạo, ảnh; loại băm mật khẩu và dữ liệu người khác; giới hạn tần suất; test | `server/src/hub/`, `caro/account*.js`, `caro/i18n-privacy-rights.js` | 1,5 ngày | **BB** (GDPR Điều 20, NĐ 356 Điều 5) |
| A4 | **Báo cáo + xử lý nội dung cấp nền tảng**: thêm lý do `illegal`, `minor_safety`, `sexual`; báo cáo cho ảnh (avatar, `timg`), mô tả giải / CLB, bio, bài nghiên cứu; hàng đợi admin có "ẩn / gỡ / khoá tài khoản", ghi nhật ký + lý do gửi người bị xử lý (DSA Điều 17); lưu bằng chứng cho ảnh bất hợp pháp | `server/src/hub/shared.js`, `admin.js`, `social.js`, `caro/` | 3 ngày | **BB** (Apple 1.2, Play UGC, DSA 16) |
| A5 | **Viết lại `privacy.html`**: căn cứ pháp lý (Luật 91 / NĐ 356, GDPR, COPPA), người nhận dữ liệu (AI Meta / Anthropic / nhà cung cấp tự chọn + khoá riêng, Google Sign-In, Telegram, VK, CrazyGames), giải offline, ảnh trong mô tả, lớp học, chat / diễn đàn CLB, bảng cookie + localStorage, quyền của bạn + thời hạn trả lời, liên hệ riêng, chuyển dữ liệu ra ngoài, chữ "Không theo dõi" cho đúng với mã chiến dịch | `caro/privacy.html` | 1 ngày (vi/en) + 0,5 ngày mỗi lượt dịch | **BB** |
| A6 | Bản dịch `privacy.html` và ToS cho **ja / ko / cs / zh-Hant** (đã công khai), rồi cho es / pt / fr / de… khi mở | `caro/privacy.html`, `docs/quy-trinh-them-ngon-ngu.md` | 0,5–1 ngày mỗi lượt | NÊN |
| A7 | **Trang liên hệ + báo cáo** (điểm liên hệ DSA Điều 11–12, trang xoá tài khoản độc lập cho Google Play) | `caro/` | 0,5 ngày | **BB** |
| A8 | **Nhãn AI và nhắc dữ liệu**: nhãn thấy được khi dùng, cảnh báo "không nhập dữ liệu cá nhân của người khác; khoá riêng của bạn đi qua máy chủ Caro chỉ trong lần gọi"; nêu rõ nhà cung cấp nhận dữ liệu; cân nhắc **bỏ DeepSeek / OpenRouter khỏi danh sách** nếu không muốn gánh chuyển dữ liệu | `caro/otour-ai-providers.js`, `i18n-otour-tpl.js` | 0,5 ngày | NÊN |
| A9 | **Cờ theo quốc gia** (đọc tiêu đề CDN / GeoIP; không lưu IP): tắt đăng ký tài khoản / chat / đăng nhập VK-Telegram ở nước đã chọn chặn; trang giải thích | `server/src/web.js`, `hub/auth.js` | 1,5–2 ngày (cần chọn nguồn GeoIP – chưa kiểm chứng giấy phép dữ liệu) | NÊN (khi Minh chọn) |
| A10 | **Lọc từ khoá cá cược / tiền thật** trong mô tả giải / CLB (vi/en/ru/zh) + điều khoản cấm lệ phí / giải thưởng tiền / cá cược | `server/src/moderation.js` | 0,5 ngày | NÊN |
| A11 | **Tạm tắt hoặc giữ tắt** quyên góp / quảng cáo; ghi vào checklist trước khi bật CrazyGames Full: đổi chữ "không quảng cáo", cập nhật privacy, dòng "chia sẻ dữ liệu" | `docs/crazygames-full-launch.md` | 0,5 ngày | NÊN |
| A12 | Nếu Minh chọn xin G1: nhắc thời gian chơi cho dưới 18, đăng ký bởi cha mẹ cho dưới 16, xác thực SĐT (cần nhà cung cấp OTP – chủ dự án), nhãn tuổi hiển thị | nhiều module | 5–8 ngày | CHƯA (chỉ khi chọn hướng (a) mục 3.1) |
| A13 | Tách việc rà license / tracker (CI) – không thuộc pháp lý cốt lõi, đã có trong tài liệu Laplace mục P2 | CI | – | CHƯA |

Tổng gói "cơ bản tuân thủ" A1–A8: **≈ 11–13 ngày công**, chia được thành 3 PR (ToS + tuổi; xuất dữ liệu + privacy; báo cáo nội dung). Mỗi PR theo skill `chia-file-hub` (mỗi tính năng một module `window.CaroXxx`, chuỗi `i18n-<chủ đề>.js` đủ 4 ngôn ngữ, tăng `CACHE`).

**Tiến độ thực hiện (cập nhật 03/12/2026):**

| Mục | Trạng thái | Tài liệu / chỗ làm |
| --- | --- | --- |
| A1 Điều khoản dịch vụ + đồng ý | Xong (PR #249) | `docs/dieu-khoan-dich-vu-02-12-2026.md` |
| A2 Cổng tuổi | **Chưa làm** (Minh bảo để sau) | – |
| A3 Xuất dữ liệu cá nhân | Xong (PR #249) | `server/src/hub/data-export.js`, `caro/data-export.js` |
| A4 Báo cáo + xử lý nội dung | Xong (đợt 3): máy chủ `hub/reports*.js`, giao diện `caro/report.js`, `moderated.js`, `admin-reports.js` | `docs/bao-cao-noi-dung.md` |
| A5 Viết lại `privacy.html` | Xong (PR #249; đợt 3 thêm dòng lưu bằng chứng 180 ngày / nhật ký 12 tháng) | `caro/privacy.html` |
| A7 Trang liên hệ | Xong (đợt 3) | `caro/contact.html` |
| A8 Nhãn AI | Xong (đợt 3): dòng nhắc quyền riêng tư ở trợ lý AI; **chưa** bỏ DeepSeek / OpenRouter (Minh quyết) | `caro/otour-ai.js` (`ot_ai_privacy`) |
| A9 Cờ theo quốc gia | **Chưa làm** – cần Minh chọn nguồn GeoIP | – |
| A10 Lọc từ khoá cá cược | Xong (đợt 3): chỉ **gắn cờ** vào hàng đợi báo cáo, không chặn lưu | `server/src/hub/money-flag.js`, `docs/bao-cao-noi-dung.md` mục 8 |
| A11 Checklist CrazyGames Full | Xong (đợt 3) | `docs/crazygames-full-launch.md` mục 6 |

### (b) Việc cần chủ dự án

| # | Việc | Mức |
| --- | --- | --- |
| B1 | **Xác định pháp nhân vận hành** (cá nhân / hộ kinh doanh / doanh nghiệp, nước nào), nơi cư trú, mối quan hệ với tổ chức ghi ở dòng credit trang chủ; bỏ / sửa dòng đó nếu không đúng | **BB** (mọi thứ khác phụ thuộc) |
| B2 | **Luật sư Việt Nam**: câu hỏi (1) G1 với cá nhân / game miễn phí, (2) có cần giấy phép / thông báo mạng xã hội cho phần cộng đồng, (3) dữ liệu lịch sử ván / chat có phải "nhạy cảm" không, (4) hồ sơ chuyển xuyên biên giới: ai lập, ngày bắt đầu 60 ngày, nộp ở đâu theo thủ tục hiện hành, (5) điều khoản lưu trữ dữ liệu tại VN theo Luật ANM 2025 và văn bản hướng dẫn, (6) có cần xác thực SĐT cho game miễn phí | **BB** |
| B3 | Quyết định chiến lược VN: lập doanh nghiệp + xin G1 / hạn chế online ở VN / rủi ro | **BB** |
| B4 | Chọn và ghi lại **nơi đặt máy chủ** (hiện chưa kiểm chứng GCP hay Hetzner); ký thoả thuận xử lý dữ liệu (DPA) với nhà cung cấp máy chủ, email (nodemailer – nhà cung cấp SMTP nào?), CDN | **BB** |
| B5 | Hòm thư **riêng** cho sản phẩm (quyền dữ liệu, báo cáo nội dung, khiếu nại) thay hòm thư chung của tổ chức khác | **BB** |
| B6 | Luật sư duyệt **ToS và privacy** (văn bản cuối) và bản đồng ý cho dưới tuổi | **BB** |
| B7 | **Đại diện ở EU** (GDPR Điều 27 + DSA Điều 13) hoặc quyết định không nhắm EU (gỡ cs / de / fr / es công khai); hỏi luật sư EU cả AI Act Điều 50 | **BB** khi nhắm EU |
| B8 | Khai trên cửa hàng: Google Play (Data safety, IARC, liên kết xoá tài khoản, đối tượng 13+), Apple (nhãn tuổi, ghi chú xoá tài khoản), CrazyGames (PEGI 12), Telegram @BotFather (URL privacy), Discord (Team) | **BB** theo từng kênh |
| B9 | Quyết định Nga: (a)/(b)/(c) ở mục 3.4; luật sư Nga nếu giữ VK | **BB** trước VK / Telegram cho Nga |
| B10 | Tra nhãn hiệu USPTO / EUIPO TMview / WIPO / NOIP cho "Caro x Gomoku" (Laplace: 1–2 giờ) | NÊN |
| B11 | Luật sư thuế / nhận tiền (VN hoặc nước khác) **trước** khi bật quảng cáo / quyên góp | **BB** khi có tiền |
| B12 | Indonesia PSE, đại diện Brazil / Hàn / Thổ Nhĩ Kỳ **chỉ khi** mở công khai ngôn ngữ tương ứng | CHƯA |

### (c) Nơi nên KHÔNG phát hành hoặc chặn (rủi ro cao so với lợi ích)

| Nơi | Khuyến nghị | Lý do |
| --- | --- | --- |
| **Trung Quốc đại lục** | Không phát hành, không quảng bá; chặn kỹ thuật không cần thiết | ISBN cần đơn vị trong nước; lợi ích gần 0 |
| **Brazil (pt-BR)** | Giữ `pt` ẩn; không phát hành app ở Brazil; hoặc chặn đăng ký tài khoản BR tới khi có đại diện + cách xác minh tuổi | ECA Digital hiệu lực 17/03/2026, cấm tự khai làm cách duy nhất, đại diện pháp lý bắt buộc |
| **Nga – tài khoản lưu trên máy chủ ngoài Nga** | Không bật đăng nhập VK / Telegram và tài khoản cho IP Nga tới khi có quyết định B9; cho phép khách / chơi với máy | 152-FZ Điều 18 khoản 5 mới, phạt tới 18 triệu ruble, có thể bị chặn |
| **Ả Rập, Ấn Độ, Indonesia, Thổ Nhĩ Kỳ** | Giữ các ngôn ngữ `ar`, `hi`, `id`, `tr` ở trạng thái ẩn; không đưa vào cửa hàng | Chưa có nghiên cứu / đăng ký bắt buộc (Indonesia) / cổng tuổi (Ấn Độ) |
| **Việt Nam** | **Không khuyến nghị chặn** (thị trường hạng 1, chủ dự án ở VN) nhưng phải có quyết định B3; hạ rủi ro tạm thời bằng cách không quảng bá thêm tính năng online / cộng đồng ở VN cho tới khi có ý kiến luật sư | Rủi ro G1 là có thật, không xử lý được bằng code |
| EU / Anh / Mỹ / Nhật / Hàn | **Không chặn**; làm gói tuân thủ ở (a) | Nghĩa vụ làm được với chi phí nhỏ |

### (d) Việc giao Laplace kiểm trên máy thật (soạn hướng dẫn `docs/laplace-kiem-phap-ly-<ngày>.md` cho Minh chuyển)

1. Quét site thật bằng Webbkoll / Blacklight / EDPS WEC: không tracker, danh sách cookie + localStorage thật; ghi lại để khớp bảng trong `privacy.html` (Laplace đã nêu ở mục 4 của tài liệu họ – chưa chạy).
2. Luồng đăng ký trên điện thoại 390px (web, app Android / iOS, trong Zalo / Messenger / Telegram / VK): thấy ToS + privacy, ô đồng ý không tick sẵn, cổng tuổi, từ chối dưới tuổi.
3. Xoá tài khoản từ đầu đến cuối (tài khoản mật khẩu, chỉ Google, Telegram / VK): phiên khác bị đăng xuất, bạn bè không còn thấy, ván cũ ẩn danh, ảnh xoá, `/api/timg/<mã>` trả 404.
4. Xuất dữ liệu (sau A3): đủ trường, không có dữ liệu người khác; so với "dữ liệu được lưu" trong privacy.
5. Báo cáo nội dung ở mọi màn (hồ sơ, ảnh, CLB, giải, chat, diễn đàn); thử gửi ảnh vi phạm giả để kiểm quy trình gỡ.
6. Mạng thật của app Android / iOS: app gửi những gì tới đâu (khớp Data safety / nhãn quyền riêng tư của Apple).
7. Bản CrazyGames / itch.io: không chat tự do, không đăng nhập ngoài, không link ra ngoài; thanh quảng cáo (nếu bật Full) khớp mô tả.
8. Trợ lý AI tạo giải: nhãn thấy rõ trên 390px; khoá riêng không xuất hiện trong log / phản hồi; thử từng nhà cung cấp.
9. Kiểm các màn có chữ "không quảng cáo / không theo dõi / mạnh nhất" khớp thực tế (Laplace mục 17).
10. Nếu làm A9: kiểm chặn theo quốc gia từ IP thật (VPN) ở Nga, Brazil, VN.

## 5. Rủi ro đặc thù của game

1. **Giải đấu / giải thưởng / vé / quyên góp**: hiện không có tiền (không thanh toán, giải thưởng = danh hiệu: `weekly-cfg.js`). Rủi ro nằm ở **chủ giải tự viết** (CaroRich) mô tả lệ phí / giải thưởng tiền / cá cược hoặc đăng link thu tiền ngoài app; luật cờ bạc / xổ số / khuyến mại ở từng nước cấm hoặc cần giấy phép. Hướng: ToS cấm; lọc từ khoá (A10); có nút báo cáo; **không** thêm thanh toán, vé, quyên góp, phần thưởng tiền / vật phẩm quy đổi trong app trước khi có luật sư ở nước tương ứng (VN có chế độ riêng cho game có thưởng – NĐ 121/2021; việc sửa đổi bởi NĐ 86/2026 mới thấy tên văn bản, **chưa kiểm chứng**). Quảng cáo / đăng nhập CrazyGames Full: nhà quảng cáo thuộc CrazyGames, nhưng `privacy.html` đang ghi "không quảng cáo" nên phải đổi cho bản đó.
2. **Chat giữa người lạ / trẻ em**: tin nhắn riêng chỉ giữa bạn bè (`on_dmSend`); phòng chỉ có câu chat nhanh có sẵn (`challenges.js`, mã câu tự dịch); chat CLB + diễn đàn theo cài đặt CLB, CLB duyệt trước. Điểm yếu: gửi **lời mời kết bạn** cho người lạ, **tên / bio / ảnh** công khai, không cổng tuổi, không công cụ khoá tài khoản. Hướng: A2 (mặc định riêng tư cho dưới 16), A4, giữ "bản cổng tắt chat". Không nên nói "an toàn cho trẻ em": Caro không nhắm trẻ em.
3. **Tên hiển thị / nội dung người dùng (CaroRich)**: `caro/rich-text.js` chỉ cho link http / https / mailto (`rel="nofollow ugc"`), ảnh chỉ của máy chủ này (CSP) – tốt về an toàn kỹ thuật. Nhưng **không có kiểm duyệt ảnh** (`sniff` chỉ kiểm loại tệp) và ảnh phục vụ công khai không cần đăng nhập → rủi ro ảnh bất hợp pháp / trẻ em. Hướng: A4, giới hạn tải ảnh cho tài khoản mới (ví dụ chờ N ngày), thêm bảng "bằng chứng khi gỡ". Tên có từ tục bị chặn bằng `isOffensiveName` (4 ngôn ngữ; chưa có ja / ko / cs…).
4. **Lưu ván / phát trực tiếp / video**: hồ sơ, biểu đồ điểm, ván gần nhất công khai ("ai cũng xem được" – `privacy.html`); trang phát `caro/broadcast.html`; công cụ xuất video (`docs/video-ngan-huong-dan.md`). Hướng: ghi rõ trong privacy / ToS rằng tên + ván xuất hiện công khai và có thể bị chia sẻ; cho người dùng chọn ẩn hồ sơ / ván (mặc định ẩn cho dưới 16). Dữ liệu chơi đẹp (rời tab) là dữ liệu hành vi gắn tài khoản: đã nêu trong privacy, nhưng liên quan phần "nhạy cảm" (VN) nên cần giữ nguyên "không tự xử phạt".
5. **Dữ liệu AI (`otour-ai`)**: hai chế độ. (i) **Khoá của máy chủ**: mặc định Muse Spark (Meta), tuỳ chọn Anthropic; người vận hành là bên kiểm soát, chịu trách nhiệm với dữ liệu gửi đi, cần DPA / điều khoản của nhà cung cấp (chưa đọc – **chưa kiểm chứng** việc nhà cung cấp có huấn luyện trên dữ liệu API hay không). (ii) **Khoá riêng của người dùng**: tới Meta / Anthropic / OpenAI / Google / DeepSeek / OpenRouter; người dùng tự trả tiền và theo điều khoản nhà cung cấp; Caro chỉ chuyển tiếp (khoá không lưu – `otour-ai-call.js`), nhưng **máy chủ Caro vẫn xử lý khoá + nội dung** nên vẫn là bên xử lý và phải nói trong privacy. Nội dung gửi: mô tả giải ≤2000 ký tự × 12 lượt + cấu hình form (có thể chứa tên người thứ ba) – không gửi dữ liệu tài khoản. DeepSeek (nhà cung cấp Trung Quốc) và OpenRouter (định tuyến nhiều bên) làm câu chuyện chuyển dữ liệu khó nói; cơ quan bảo vệ dữ liệu một số nước đã có biện pháp với DeepSeek (**chưa kiểm chứng trong đợt này**). Ai chịu trách nhiệm: ghi trong ToS + privacy (A5, A8).
6. **Tên "Caro x Gomoku" / nhãn hiệu**: tên chung khó bị độc quyền nhưng chưa tra nhãn hiệu tổ hợp; logo cách điệu bảo hộ được hơn (B10).
7. **Giấy phép Rapfi GPL-3**: không lặp lại; xem `docs/dot3-giay-phep-va-huong-moi-02-12-2026.md` mục 1–2 (repo chưa có LICENSE; câu hỏi cho luật sư về tác phẩm phái sinh / Apple; bản iOS đã bỏ Rapfi).
8. **Đồng ý + kiểm duyệt nhật ký**: nếu sau này có yêu cầu từ cơ quan (VN: gỡ nội dung / cung cấp IP; Nga; Thổ Nhĩ Kỳ…), `sessions.ip` giữ 180 ngày là dữ liệu duy nhất; cần quy trình tiếp nhận yêu cầu bằng văn bản và nhật ký xử lý (đưa vào A4).

## 6. Chỗ tài liệu Laplace sai / lỗi thời / chưa kiểm chứng

**Sai hoặc lỗi thời (đã tra):**

1. **Luật An ninh mạng 24/2018 coi là hiện hành** (mục VN-7, bảng mốc luật, mục 19): đã hết hiệu lực **01/07/2026**, thay bằng Luật 116/2025/QH15 (thông qua 10/12/2025; EY, thuvienphapluat.vn, hatinh.gov.vn). Các viện dẫn Điều 8, Điều 26 luật 2018 phải làm lại; mốc "24 giờ / 48 giờ" gắn với Điều 26 cũng phải kiểm lại (báo chí hiện nói gỡ khẩn cấp 3–6 giờ – chưa đối chiếu).
2. **Số điều của hạn 60 ngày**: Laplace ghi "Điều 20 Luật 91 / Điều 17 NĐ 356". Văn bản NĐ 356 cho thấy hạn **60 ngày kể từ ngày chuyển** ở **Điều 18 khoản 4** (Điều 17 chỉ định nghĩa trường hợp "chuyển xuyên biên giới"; Điều 18 khoản 5: trả kết quả trong 15 ngày). Con số 60 đúng, điều khoản dẫn sai; một tóm tắt khác (EY) mô tả là "thẩm định trước khi chuyển" – hai nguồn mâu thuẫn, **cần luật sư đọc Điều 18 trên Công báo**.
3. **"Dữ liệu nhạy cảm" – câu hỏi mở của Laplace** nay có câu trả lời một phần: NĐ 356 Điều 4 khoản 1 điểm l **có** nhắc dữ liệu theo dõi hành vi / hoạt động sử dụng dịch vụ mạng xã hội (bài ketoananpha + tóm tắt EY). Caro nhiều khả năng cần **xem như không được miễn trừ** (xem mục 3.1).
4. **Nghị định 147/2024**: "Điều 48 khoản 1" (giới hạn trẻ em) và "Điều 43, 52" (nội dung cấm) **không kiểm chứng được**; điều đã xác nhận là Điều 37 (phân loại + nước ngoài phải lập doanh nghiệp, khoản 4), 38 (nhãn tuổi), 39 khoản 1 điểm đ, e (xác thực SĐT, dưới 16, 60 / 180 phút). Đây là **điều kiện cấp giấy phép G1**, không phải quy tắc áp cho mọi game – cách đọc "áp cho game miễn phí không giấy phép" cần luật sư.
5. **Hai con số 60 / 180 phút**: một số báo ghi 60 phút / ngày, một diễn đàn ghi 180 phút; văn bản (qua bản chép lại hethongphapluat.com) ghi **60 phút mỗi trò và 180 phút mỗi ngày** cho dưới 18 tuổi – Laplace đúng.
6. **Nơi đặt máy chủ**: Laplace nói Google Cloud (Mỹ) như chắc chắn; chính `docs/danh-gia-cong-cu-laplace-02-12-2026.md` ghi chưa kiểm chứng.
7. **Mức phạt NĐ 330/2026**: Laplace ghi "xử lý không có đồng ý hợp lệ phạt 30–50 triệu (tiếp tục sau yêu cầu dừng 50–70 triệu)"; các tóm tắt tôi đọc nói **ngược lại / lệch** (coi im lặng là đồng ý: 50–70 triệu; tiếp tục sau khi bị yêu cầu dừng: 30–50 triệu). Nghị định tồn tại và hiệu lực 19/08/2026 là đúng; các con số "80 triệu", "100 triệu", "30 triệu", "5% doanh thu / 3 tỷ" **chưa đối chiếu được** (một nguồn còn nhắc "Nghị định 363/2026", chưa rõ quan hệ). Không dùng làm căn cứ.
8. **Nghị định 52/2013 / Thông tư 47/2014**: Laplace nói đã đọc "Điều 1 khoản 2" loại trừ website game; tôi **không kiểm chứng được** trong đợt này.
9. **Quyết định 778/QĐ-BCA-A05 (09/02/2026)**: **chưa kiểm chứng**.
10. **Thông tin kỹ thuật về công cụ** (Webbkoll v. Blacklight, EDPS WEC v3.3.0, ComplianceLint 94 / 247 nghĩa vụ, Lawpatch, EUComply, cookie-audit, giá FOSSA…): **chưa kiểm chứng** (ngoài phạm vi tra luật lần này).
11. **AI Act**: ngày áp dụng 02/08/2026 và ân hạn tới 02/12/2026 **khớp** phần lớn nguồn; nhưng CMS ghi 02/02/2027 và một nguồn nói văn bản Omnibus cần xác nhận chính thức – "ngày chốt" cần luật sư.
12. **Chưa kiểm lại nguyên văn**: GDPR Điều 8 / 27 – tôi đã mở gdpr-info.eu, **khớp**; GDPR Điều 37 / 20 và Điều 99 AI Act – kiến thức chuẩn, chưa mở lại.

**Bỏ sót (Laplace không có, tôi bổ sung ở mục 3):** COPPA; GDPR Điều 27 và 8; DSA; UK OSA; Trung Quốc, Hàn Quốc, Nhật, Brazil, Ấn Độ, Thổ Nhĩ Kỳ, Indonesia, Ả Rập; toàn bộ chính sách nền tảng (Google Play, Apple, CrazyGames, Telegram, Discord); khoảng trống "privacy.html chưa nói về AI / giải offline / ảnh / lớp học / chat CLB"; mâu thuẫn "Không theo dõi" với mã chiến dịch gắn tài khoản; không có công cụ khoá tài khoản; dòng credit liên quan pháp nhân.

**Đúng (đã khớp nguồn):** khung Luật 91/2025 + NĐ 356/2025 + hiệu lực 01/01/2026; thời hạn quyền 2 / 10 / 15 / 20 ngày; Điều 41 miễn trừ và ngưỡng 100.000; ngưỡng mạng xã hội 10.000 / 1.000 / 100.000 (6 tháng); CCPA 26.625.000 USD; 152-FZ Điều 18 khoản 5 / 23-FZ; AI Act Điều 50 từ 02/08/2026.

## 7. Nguồn đã tra (02/12/2026)

Luật Việt Nam
- NĐ 147/2024 – Điều 37, 38, 39 (bản chép lại): https://hethongphapluat.com/decree-no-147-2024-nd-cp-dated-november-9-2024-on-management-provision-and-use-of-internet-services-and-cyber-information/chuong-3/muc-3 (nguồn thứ cấp; cần đối chiếu Công báo)
- KPMG – tóm tắt NĐ 147 (ngưỡng mạng xã hội, nước ngoài lập doanh nghiệp): https://kpmg.com/vn/en/insights/2025/02/understanding-vietnam-new-internet-regulations.html
- NĐ 356/2025 – toàn văn (bản ketoananpha, Điều 4, 17, 18, 41): https://ketoananpha.vn/nghi-dinh-356-2025-nd-cp
- EY – tóm tắt NĐ 356 (thời hạn quyền, miễn trừ, dữ liệu nhạy cảm): https://www.ey.com/vi_vn/technical/tax/tax-and-law-updates/nghi-dinh-so-356-2025-nd-cp-quy-dinh-chi-tiet-mot-so-dieu-va-bien-phap-thi-hanh-luat-bao-ve-du-lieu-ca-nhan
- VCCI – Luật BVDLCN: https://www.vcci.com.vn/tin-tuc/luat-bao-ve-du-lieu-ca-nhan-luu-y-ve-hanh-lang-phap-ly-moi-cho-doanh-nghiep
- Danh sách kết quả cho NĐ 330/2026 (EY, PwC, VOV, GV Lawyers…): https://www.pwc.com/vn/vn/publications/news-brief/260915-decree-330-pdpl-violations.html, https://vov.vn/chinh-tri/tu-1982026-tu-y-thu-thap-xu-ly-du-lieu-ca-nhan-bi-phat-toi-70-trieu-dong-post1326424.vov
- Luật An ninh mạng 2025: https://www.ey.com/vi_vn/technical/tax/tax-and-law-updates/luat-an-ninh-mang-2025-cua-viet-nam-cac-diem-chinh-va-yeu-cau-tuan-thu, https://thuvienphapluat.vn/van-ban/cong-nghe-thong-tin/Luat-An-ninh-mang-2025-so-116-2025-QH15-666020.aspx (kết quả tìm kiếm; trang thuvienphapluat trả 403 khi mở trực tiếp)
- Dự thảo sửa NĐ 147 (xác thực SĐT cho tài khoản game, dưới 16 tuổi): https://vietnamnet.vn/en/vietnam-weighs-tighter-verification-for-social-media-and-game-accounts-2538732.html
- NĐ 53/2022 (kết quả tìm kiếm EY / Deloitte / KPMG; chưa đọc nguyên văn): https://lsvn.vn/nhung-loai-du-lieu-nao-phai-duoc-luu-tru-tai-viet-nam1660725896-a122651.html

EU / Anh / Mỹ
- GDPR Điều 8: https://gdpr-info.eu/art-8-gdpr/ · Điều 27: https://gdpr-info.eu/art-27-gdpr/
- DSA – miễn trừ doanh nghiệp nhỏ, đại diện, điểm liên hệ (tổng hợp cơ quan quản lý): https://crc.bg/en/rubrics/826/exclusion-of-micro-and-small-enterprises, https://www.springlex.eu/en/packages/dsa/dsa-regulation/article-19/
- AI Act Điều 50: https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force, https://labs.cloudsecurityalliance.org/research/csa-research-note-eu-ai-act-article50-watermarking-deadline/, https://cms.law/en/gbr/publication/digital-omnibus-on-ai-adjusted-timelines-and-transitional-provisions-explained
- COPPA: https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule, https://www.hunton.com/privacy-and-cybersecurity-law-blog/coppa-rule-amendment-compliance-deadline-approaches
- CCPA ngưỡng: https://www.cppa.ca.gov/regulations/cpi_adjustment.html, https://cppa.ca.gov/announcements/2024/20241217.html
- UK OSA (Ofcom): https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/helping-small-services-navigate-the-online-safety-act

Nga và châu Á
- 152-FZ / 23-FZ: https://b1.ru/en/insights/law-messenger/localization-of-personal-data-of-russian-citizens-6-march-2025/, https://www.recordinglaw.com/world-laws/world-data-privacy-laws/russia-data-privacy-laws/
- Luật "hạ cánh" 236-FZ: https://www.freshfields.com/en/our-thinking/blogs/technology-quotient/new-requirements-for-foreign-tech-companies-in-russia-102h1fa
- Hàn Quốc – Luật Game: https://elaw.klri.re.kr/eng_service/lawViewContent.do?hseq=69946, https://www.mcst.go.kr/english/policy/pressView.jsp?pSeq=515; PIPA 22-2: https://prighter.com/resources/laws/korean-pipa/main/articles/article-22-2
- Nhật – APPI sửa đổi 2026: https://www.bakermckenzie.com/en/insight/publications/2026/05/japan-appi-reform-key-changes, https://www.pwc.com/jp/en/knowledge/news/legal-news/legal-20260827-6.html
- Brazil – ECA Digital: https://www.gov.br/anpd/pt-br/assuntos/eca-digital/eca-digital-english, https://www.bakermckenzie.com/en/insight/publications/alerts/2025/09/brazil-digital-eca-sets-new-protections
- Ấn Độ – DPDP Rules 2025: https://www.livelaw.in/amp/top-stories/digital-personal-data-protection-rules-2025-notified-309928, https://www.bdo.in/en-gb/news/2025/digital-personal-data-protection-rules-2025-%E2%80%94-check-provisions,-implementation-plan,-penalties
- Thổ Nhĩ Kỳ – Luật 5651 và game: https://chambers.com/articles/a-new-era-for-children-and-gaming-in-turkey; VERBIS: https://prighter.com/resources/turkish-kvkk-verbis-registration/
- Indonesia – PSE: https://xpnd.co.id/guides/pse-registration-foreign-digital-companies-2026/, https://digitalpolicyalert.org/event/43759-indonesian-ministry-of-communication-and-digital-affairs-opens-investigation-into-25-private-sector-electronic-system-providers-over-alleged-non-compliance-with-mandatory-registration-obligations
- Trung Quốc – ISBN, đơn vị vận hành: https://www.mfat.govt.nz/br/trade/mfat-market-reports/entering-chinas-mobile-gaming-market-a-guide-to-licensing-and-regulatory-approval

Nền tảng
- Google Play – nội dung người dùng: https://support.google.com/googleplay/android-developer/answer/9876937 · xoá tài khoản: https://support.google.com/googleplay/android-developer/answer/13327111
- Apple – quy định xét duyệt: https://developer.apple.com/app-store/review/guidelines/, xoá tài khoản: https://developer.apple.com/support/offering-account-deletion-in-your-app
- CrazyGames – nhiều người chơi / chat: https://docs.crazygames.com/requirements/multiplayer/, https://docs.crazygames.com/faq/
- Telegram – Điều khoản Mini Apps / Bot: https://telegram.org/tos/bot-developers, https://telegram.org/tos/mini-apps
- Discord – Chính sách nhà phát triển: https://support-dev.discord.com/hc/en-us/articles/8563934450327

**Chưa tra được / chưa kiểm chứng:** itch.io; VK Mini Apps; Ả Rập; Úc, Canada, Singapore; luật bang Mỹ về app store / thiết kế theo độ tuổi; UK GDPR / Children's Code; thanh toán / quyên góp theo quy tắc Apple; Online Gaming Act Ấn Độ; PIPL; NĐ 53/2022 còn hiệu lực hay không; nhà cung cấp AI có huấn luyện trên dữ liệu API hay không; tuổi / nhãn tuổi mới của Apple và Google.

*Việc này là nghiên cứu: không sửa mã, không commit. Cần luật sư xác nhận mọi mục đánh dấu BB trước khi phát hành ở nơi tương ứng.*
