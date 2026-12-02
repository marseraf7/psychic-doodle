# CodeQL – quyết định xử lý cảnh báo

Workflow: `.github/workflows/codeql.yml` (JavaScript, bộ truy vấn mặc định). Ghi ở đây mỗi cảnh báo đã phân loại:
cảnh báo thật → sửa (PR nào); cảnh báo sai (false positive) → lý do + người quyết + ngày; dùng "Dismiss alert" trên GitHub kèm lý do.

| Ngày | Quy tắc / file:dòng | Kết luận | Lý do / PR |
| --- | --- | --- | --- |
| 02/12/2026 | js/incomplete-url-substring-sanitization – `server/scripts/i18n-lt.js:34` (high) | **Sửa** (cảnh báo gần như vô hại: script phát triển chỉ chạy tay, nhưng sửa rẻ) | So `new URL(SERVER).hostname === 'api.languagetool.org'` thay vì `SERVER.includes(…)`; PR #243 |
