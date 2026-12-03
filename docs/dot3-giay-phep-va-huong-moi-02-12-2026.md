# Đợt 3 – giấy phép, pháp lý, và các hướng "chỉ khi có số đo" (02/12/2026)

Nguồn: `docs/danh-gia-cong-cu-laplace-02-12-2026.md` mục 5 (hướng 7, 8, 10–12, 14). Đây là tài liệu **ghi nhận + chuẩn bị quyết định**;
Claude không tự chọn giấy phép hay quyết định pháp lý thay chủ dự án, và không đăng ký tài khoản ngoài.

## 1. LICENSE cho repo public – việc của Minh quyết

**Hiện trạng (đo 02/12/2026):** repo `marseraf7/psychic-doodle` public, GitHub API `license: null` → **không có file LICENSE**: mặc định luật cho phép
xem / fork trên GitHub nhưng **mọi quyền khác được giữ** (không ai có quyền dùng lại mã). Trong repo có phần mang giấy phép riêng:

| Phần | Giấy phép | Chỗ |
| --- | --- | --- |
| Rapfi (WebAssembly + `worker.js`, `brain.js`, bản vá luật Việt Nam) | **GPL-3.0** | `caro/rapfi/`, `desktop/` (tiến trình phụ); toàn văn `caro/rapfi/COPYING.txt`, mã nguồn `caro/rapfi/build/rapfi-src-3c94c2a.tar.gz` |
| Mạng NNUE, `model*.bin` | CC0 1.0 | `caro/rapfi/`, tải từ `rapfi-networks` |
| Phông Noto Sans | SIL OFL | `caro/fonts/OFL-LICENSE.txt` |
| Thư viện máy chủ (`ws`, `nodemailer`, `zod`, SDK…) | theo từng gói (MIT / Apache-2.0…) | `server/package.json`; liệt kê ở `caro/licenses.html` |
| Mã của Cờ Caro (phần còn lại) | **chưa khai báo** | — |

**Các lựa chọn** (không phải tư vấn pháp lý):

1. **Giữ nguyên, không LICENSE** – an toàn nhất lúc chưa quyết; nhưng người ngoài không biết mình được phép làm gì, và Rapfi GPL-3 nằm trong repo
   công khai càng làm câu hỏi này lộ rõ. Cải thiện nhỏ, không cần quyết: thêm mục "Giấy phép" trong README trỏ tới `caro/licenses.html` và
   `caro/rapfi/SOURCE.md` (nói rõ phần nào theo giấy phép nào, "phần còn lại: chưa cấp phép sử dụng lại").
2. **Giấy phép riêng của Cờ Caro, cho xem mã nhưng không cho dùng thương mại** (source-available) – hợp với ý định kiếm tiền / cổng game; cần luật sư soạn.
3. **Giấy phép mở (MIT / Apache-2.0) cho mã Cờ Caro** – cho phép ai cũng dùng lại, kể cả thương mại. Lưu ý Rapfi GPL-3 đứng riêng (chương trình riêng / Worker);
   mã Cờ Caro giao tiếp với Rapfi chỉ qua thông điệp Worker (`caro/rapfi/SOURCE.md`) – là **lập luận kỹ thuật**, chưa được luật sư xác nhận.
4. **GPL-3 cho cả repo** – nhất quán với Rapfi nhưng buộc mọi bản phân phối phải mở mã và **xung khắc với điều khoản App Store** (`docs/thi-diem-desktop-tauri.md` mục 5).

**Khuyến nghị:** làm ngay bước 1 (README, không cam kết gì); chọn 2 / 3 / 4 **sau** khi trả lời câu hỏi pháp lý ở mục 2 và quyết định có kiếm tiền
từ mã (quảng cáo CrazyGames Full, quyên góp, bán app) hay không. Quy tắc nội bộ của repo "không dùng mã AGPL / GPL của người khác" **không** mâu thuẫn
với việc Rapfi đã nằm trong repo: đó là ngoại lệ đã có tài liệu tuân thủ (mục 2), không phải mã chép vào lõi game.

## 2. Pháp lý GPL của Rapfi – câu hỏi cho người có chuyên môn

Trước khi phát hành qua **Microsoft Store / Mac App Store / iOS App Store** (tải trực tiếp từ GitHub Releases / web ít rủi ro hơn – `docs/thi-diem-desktop-tauri.md` mục 5):

1. Chạy Rapfi như **tiến trình / Worker riêng**, trao đổi qua thông điệp, thì mã Cờ Caro có bị coi là "tác phẩm phái sinh" của Rapfi không (cả bản desktop lẫn bản web WASM)?
2. Điều khoản cửa hàng ứng dụng (đặc biệt Apple App Store: hạn chế người dùng chép / chia sẻ, DRM) có cho phép phân phối phần GPL-3 không; có cần bỏ Rapfi khỏi bản iOS (hiện `app/scripts/strip-rapfi-ios.js` đã bỏ khỏi bản iOS)?
3. Nghĩa vụ "Corresponding Source": đã cung cấp `rapfi-src-3c94c2a.tar.gz` + bản vá + `build.sh`; đã đủ cho bản web, bản desktop, bản Android chưa?
4. Cần ghi nhận bản quyền Rapfi ở đâu trong giao diện / cửa hàng (hiện: trang Giấy phép `caro/licenses.html`, `AUTHORS.txt`)?

Minh mang các câu hỏi này cho luật sư / người am hiểu; Claude cập nhật tài liệu tuân thủ theo câu trả lời.

## 3. Các hướng còn lại – điều kiện bắt đầu

| Hướng | Quyết định hôm nay | Điều kiện để làm | Ai |
| --- | --- | --- | --- |
| HF Datasets cho dữ liệu tự đấu NNUE | **Chưa làm** | Điều tra NNUE 21/11 kết luận nghẽn ở chất lượng dữ liệu (3 lỗi nhãn), không ở nơi lưu; chỉ xét sau khi sửa nhãn và khi repo `caro-nnue-data` thật sự đầy | Minh (tài khoản HF) |
| HF Space "trang giới thiệu" (kênh khám phá) | **Chưa làm** | Tài khoản HF + chính sách nhúng / quảng bá chưa kiểm chứng; không đưa dữ liệu người chơi lên | Minh + Claude (nội dung) |
| Dữ liệu ván người thật (RenjuNet) làm khai cuộc / câu đố | **Chưa làm** | **Xin phép chủ dữ liệu** (điều khoản sử dụng chưa kiểm chứng). Đã có sẵn `server/scripts/gomocup-import.js`, `gen-puzzles.js`, `tag-puzzles.js` | Minh xin phép → Claude làm |
| QA dịch ngược (Opus-MT / MADLAD-400, Apache-2.0) cho các ngôn ngữ mới | **Chưa làm** | Chỉ khi lượt dịch đầu (es, pt, fr, de) cho thấy lỗi nghĩa mà `i18n-quality` + LanguageTool không bắt được; cần máy có RAM / GPU và tải mô hình từ Hugging Face (môi trường làm việc hiện chặn tải) | Claude |
| Biome chỉ-lint | **Đã thử một lần, không đưa vào CI** (mục 4) | — | — |

## 4. Biome (chỉ-lint) – thử một lần, 02/12/2026

Cách thử: `@biomejs/biome` 2.6.9 cài ở **thư mục tạm ngoài repo**, bộ quy tắc `recommended`, không format, quét `caro/*.js`, `server/src`, `server/scripts` (không đổi file nào).

- **3.756 chẩn đoán** (210 "error", 2.287 cảnh báo, 1.259 thông tin) – hầu hết là **ý thích về kiểu viết**: `useTemplate` 1.085, `useOptionalChain` 981,
  `noRedundantUseStrict` 539 (file nào cũng có 'use strict' trong IIFE – cố ý), `useArrowFunction` 344, `useNodejsImportProtocol` 154.
- **Lỗi thật tìm được: 2 chỗ** (đã sửa trong PR này):
  1. `caro/otour-spec-io.js` – lược đồ JSON **công khai** (`/api/otour/schema.json`, dành cho chatbot / công cụ ngoài) khai báo **ba khoá hai lần** (`points`,
     `groups`, `split`); khoá sau đè khoá trước nên lược đồ thiếu phần `points` của vòng tròn / Thụy Sĩ, `groups` của vòng bảng, `split` kiểu boolean của nhánh thắng – thua.
     Đã gộp, có bài thử `server/test/otour-spec-io.test.js`.
  2. `caro/board-input.js` – hai lệnh `requestDraw(); saveSoon();` sau `switch` mà mọi nhánh đều `return` (mã chết; `zoomAt` / `centerView` đã tự vẽ lại và lưu). Đã bỏ.
- Còn lại đáng xem sau (chưa sửa, không gấp): `noUnusedVariables` 345 + `noUnusedFunctionParameters` 45 (có thể có mã chết thật), `noAssignInExpressions` 73,
  `noPrototypeBuiltins` 11. 4 lỗi "parse" là script CommonJS có `return` ở cấp cao nhất – không phải lỗi.
- **Quyết định:** không đưa Biome vào CI / repo (tỉ lệ lỗi thật ≈ 2 / 3.756). Khi nghi có mã chết hoặc khoá trùng, chạy lại thủ công bằng cách trên,
  chỉ bật `noDuplicateObjectKeys`, `noUnreachable`, `noUnusedVariables`.
