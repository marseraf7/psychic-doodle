# An toàn chuỗi cung ứng – đợt 1 (02/12/2026)

Nguồn: `docs/danh-gia-cong-cu-laplace-02-12-2026.md` mục 5–6. Người dùng (Minh) cho làm cả 3 đợt ngày 02/12/2026.

## Đã làm trong repo

| Việc | Ở đâu | Ghi chú |
| --- | --- | --- |
| Nâng `ws` 8.22.0 → 8.23.1 (lỗ DoS mức high, GHSA-37g9-w4hg-h9qr) và `cross-spawn` 7.0.6 → 7.1.2 (gián tiếp, chỉ lỗi trên Windows) | `server/package.json`, `server/package-lock.json` | Sàn `ws` ^8.23.1: cài mới không thể lấy bản dễ bị lỗi. `npm audit` (server + app): 0 lỗ hổng |
| Dependabot | `.github/dependabot.yml` | npm `/server`, npm `/app`, npm `/desktop`, `github-actions`; mỗi tuần; gom cập nhật nhỏ / vá một PR, bản chính riêng từng cái |
| CodeQL (JavaScript) | `.github/workflows/codeql.yml` | Chạy ở push / PR vào nhánh chính + thứ hai hằng tuần; bộ truy vấn mặc định; kết quả ở Security → Code scanning |
| Quyền tối thiểu cho workflow | `test.yml`, `app.yml`: `permissions: contents: read` | `desktop.yml`, `pages.yml` đã có sẵn. CodeQL chỉ xin thêm `security-events: write` trong job của nó |
| Quét lỗ hổng thư viện | job `audit` trong `test.yml` | `npm audit --omit=dev --audit-level=high` cho `server/` và `app/`. Không thuộc check bắt buộc: thư viện bị công bố lỗi sau khi PR xanh không làm PR đỏ oan; Dependabot mở PR nâng bản |

## Việc của Minh (GitHub Settings, chỉ chủ repo làm được)

1. **Settings → Advanced Security → bật "Dependabot alerts" và "Dependabot security updates"** (file `dependabot.yml` lo việc nâng
   bản định kỳ; hai nút này lo cảnh báo + PR vá khẩn). Chưa kiểm chứng giao diện hiện tại của GitHub.
2. **Không bật "CodeQL default setup"**: đã có `codeql.yml`; bật cả hai sẽ chạy trùng và GitHub báo xung đột.
3. Sau lần chạy CodeQL đầu: xem tab Security → Code scanning; gửi cho Claude hoặc để Claude đọc bằng `gh api` (cần quyền), Claude phân loại
   (`docs/codeql-quyet-dinh.md`).
4. Nếu muốn bắt buộc job `audit` (hoặc CodeQL) phải xanh trước khi merge: thêm vào ruleset nhánh chính – **không khuyến nghị** với `audit`
   (lý do ở bảng trên).

## Cách xử lý PR của Dependabot

- CI chạy như mọi PR. Đọc changelog bản mới (nhất là nâng bản chính); chạy `cd server && npm run coverage` nếu CI không đủ.
- Gói gom nhóm (`*-minor-patch`): merge được khi CI xanh. Nâng bản chính (major): đọc ghi chú phá vỡ tương thích, thử trên máy.
- `github-actions`: Dependabot đổi số bản của action (`@v7`…). Nên ghim theo SHA chỉ khi cần (chưa làm, tránh nhiễu).
