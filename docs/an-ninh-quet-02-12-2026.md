# Đợt 2 – quét bảo mật và dung lượng (02/12/2026)

Nguồn: `docs/danh-gia-cong-cu-laplace-02-12-2026.md` hướng 4, 5, 13. Mọi số liệu dưới đây Claude đo trên máy làm việc ngày 02/12/2026.

## 1. Gitleaks – quét toàn bộ lịch sử git một lần

- Công cụ: Gitleaks (MIT) dựng bằng `go install github.com/zricethezav/gitleaks/v8@latest` (tải bản dựng sẵn bị chặn trong môi trường này);
  chạy `gitleaks git . --redact=100` trên 991 commit (mọi nhánh). **Không gắn vào CI**: GitHub secret scanning + push protection đã bật.
- Kết quả: **6 phát hiện, cả 6 là giả (false positive), 0 bí mật thật.**

| Quy tắc | Chỗ | Là gì |
| --- | --- | --- |
| generic-api-key ×4 | `caro/tests/e2e/otour-ai.e2e.js` (35, 43), `server/test/otour-ai.test.js` (100, 103), commit 2eb3bdd1 (05/11/2026) | Khoá giả `sk-pro…` / `sk-dee…` của bài thử gọi nhà cung cấp AI |
| generic-api-key ×2 | `.github/workflows/test.yml` (45), `webkit-debug.yml` (33) | Tên khoá cache `key: rapfi-…` của `actions/cache` |

- Kiểm thêm: không có tệp `.env`, `.db`, `.pem`, `.jks`, keystore, `eval-key`, `code-key` thật nào từng nằm trong lịch sử (kể cả đã xoá);
  `server/deploy/caro.env.example` chỉ có chú thích và giá trị mẫu. `caro/eval-key.js` là mã tính khoá thế cờ, không phải bí mật.
- Kết luận: **không cần xoay khoá nào.** Báo cáo thô nằm ngoài repo (có thể chứa dòng mã); không đưa giá trị lên chat / Issue / PR.
- Chạy lại sau này: `gitleaks git . --redact=100 -r báo-cáo.json -f json` rồi chỉ đọc `RuleID`, `File`, `Commit`, `StartLine`.

## 2. Ngân sách dung lượng – `server/test/size-budget.test.js`

Bài thử `node:test` (không thêm thư viện) đo bản gộp mà máy chủ phát (`server/src/web-bundle.js`), nén gzip -9:

| Hạng mục | Mốc 02/12/2026 | Ngưỡng bài thử |
| --- | --- | --- |
| Khối mã lớn nhất | ~70–72 KB | ≤ 85 KB |
| Tổng mã (11 khối) | ~605–619 KB | ≤ 700 KB |
| `index.html` | ~17 KB | ≤ 24 KB |
| Gói ngôn ngữ lớn nhất (ru) | ~95–97 KB | ≤ 130 KB |
| Lần mở đầu (HTML + mã + gói ngôn ngữ) | ru ≈ 718–733 KB | ≤ 850 KB |
| Mỗi tệp Rapfi `.wasm` / `.bin` | 1,2–1,3 MB / ≤ 30 KB | ≤ 1,5 MB / ≤ 64 KB; tổng ≤ 5,5 MB |
| Phông, ảnh đóng gói | 306 KB, 94 KB | ≤ 400 KB, ≤ 160 KB |

PR làm trang phình quá ngưỡng thì CI đỏ; nâng ngưỡng ngay trong PR kèm lý do. Số đo in ra khi chạy (`# đo: …`).
Đây là số **lab**, chưa phải máy thật: Laplace đo lại trong Zalo / Messenger (mục 4).

## 3. Kiểm header phản hồi (đã làm cục bộ, thay phần "curl -I" của Laplace)

Chạy máy chủ thật trên cổng thử, đọc header của `/`, `/embed.html`, `/privacy.html`, `/api.html`, `/connector.html`, `/sw.js`, `/manifest.webmanifest`,
`/robots.txt`: **máy chủ Node tự gửi** CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
`Permissions-Policy`, `Strict-Transport-Security` (max-age 180 ngày, chưa `includeSubDomains`), `Cross-Origin-Opener-Policy: same-origin-allow-popups`.
`X-Frame-Options: DENY` có ở trang chính và trang tĩnh, **cố ý không có ở `embed.html`** (trang nhúng giải đấu). Kết luận như báo cáo
đánh giá: **không thêm CSP ở Caddy** (sẽ ghi đè CSP riêng từng trang). Còn thiếu so với khuyến nghị chuẩn: `includeSubDomains` / `preload` của HSTS –
chỉ nên thêm khi mọi tên miền con đều chạy HTTPS (quyết định của Minh sau khi đổi tên miền, `docs/doi-ten-mien.md`).
Header qua Caddy + trong Telegram / VK / Discord vẫn phải kiểm trên máy thật (mục 4).

## 4. Việc giao Laplace (Minh chuyển; mẫu báo cáo gọn: `AGENTS.md`)

1. **Header thật qua Caddy**: `curl -sI https://<tên miền>/` và `/embed.html`; so với mục 3: CSP, HSTS, `X-Frame-Options` giống nhau (không đổi, không
   trùng). Mở game trong Telegram / VK / Discord và trang giải nhúng: không lỗi CSP (`Refused to …`) trong console.
2. **ZAP baseline một lần** trên **bản chạy cục bộ của Laplace** (không quét tên miền thật): máy này không chạy được ZAP (không có Docker daemon, tải
   bản dựng sẵn bị chặn). Lệnh: `docker run --rm -v "$PWD:/zap/wrk" ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:<cổng> -r zap.html`
   (máy chủ: `cd server && node server.js`). Gửi: số cảnh báo theo mức, và từng cảnh báo mức Medium trở lên (URL + tên cảnh báo). Không gửi cookie / token.
3. **Đo dung lượng tải thật** (Zalo / Messenger WebView, 4G): so với mốc mục 2 và `docs/do-toc-do-tai-laplace-19-11-2026.md`.
4. Khi es / pt / fr / de được bật hiện: đọc thử trong game, ghi lỗi nghĩa (mẫu bảng: số khoá, nguyên văn, đề xuất).
