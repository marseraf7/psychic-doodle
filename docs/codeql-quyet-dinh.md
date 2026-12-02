# CodeQL – quyết định xử lý cảnh báo

Workflow: `.github/workflows/codeql.yml` (JavaScript, bộ truy vấn mặc định). Ghi ở đây mỗi cảnh báo đã phân loại:
cảnh báo thật → sửa (PR nào); cảnh báo sai (false positive) → lý do + người quyết + ngày; dùng "Dismiss alert" trên GitHub kèm lý do.

| Ngày | Quy tắc / file:dòng | Kết luận | Lý do / PR |
| --- | --- | --- | --- |
| 02/12/2026 | js/incomplete-url-substring-sanitization – `server/scripts/i18n-lt.js:34` (high) | **Sửa** (cảnh báo gần như vô hại: script phát triển chỉ chạy tay, nhưng sửa rẻ) | So `new URL(SERVER).hostname === 'api.languagetool.org'` thay vì `SERVER.includes(…)`; PR #243 |
| 02/12/2026 | js/request-forgery (SSRF) – `server/test/avatar.test.js:108–150`, `server/test/batchd.test.js:480, 507` (9 cảnh báo, critical) | **Cảnh báo sai – loại mã bài thử khỏi quét** | Mã bài thử gọi máy chủ thử `127.0.0.1:<cổng ngẫu nhiên>` bằng đường dẫn do chính bài thử ghép; không chạy trên máy chủ thật, không nhận dữ liệu người dùng. `.github/codeql/codeql-config.yml` có `paths-ignore: server/test, caro/tests` (PR gói tuân thủ PR 1). |
| 02/12/2026 | js/unvalidated-dynamic-method-call – `caro/online.js:75` (`handlers[m.t]`, `hooks[m.t]`), `caro/otour-race-edit.js:95`, `caro/tour-form.js:61, 194`, `caro/tour-stage-edit.js:400` (5 cảnh báo, high) | **Sửa** (cứng hoá, không phải lỗ hổng khai thác được: nguồn là máy chủ của chính mình hoặc cấu hình giải do người dùng tự nhập) | Tra bảng bằng khoá do bên ngoài đưa vào (`'constructor'`, `'__proto__'`…) lấy được phương thức thừa kế từ `Object.prototype` rồi gọi / lặp trên đó → ném lỗi. Nay chỉ nhận khoá của chính đối tượng (`Object.prototype.hasOwnProperty.call`). |
| 02/12/2026 | js/xss – `caro/app-status.js:90`, `caro/online-friends.js:74` (2 cảnh báo, critical) | **Sửa** (cứng hoá) | Các số điểm / số tin chưa đọc / thành tích đối đầu từ máy chủ hoặc bộ nhớ trình duyệt được ghép thẳng vào `innerHTML` không qua `esc()`. Nay ép `Number(...) \|\| 0` trước khi ghép (chuỗi khác trong cùng câu đã qua `esc()`). Không có đường khai thác thực tế (nguồn là máy chủ của chính mình / tự sửa localStorage) nhưng sửa rẻ. |

