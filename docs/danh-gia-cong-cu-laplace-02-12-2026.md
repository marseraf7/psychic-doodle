# Đánh giá tài liệu "Công cụ cho Caro – GitHub / Hugging Face" của Laplace (02/12/2026)

Nghiên cứu **chỉ đọc**: đọc toàn bộ tài liệu (HTML, 35 công cụ, 5 nhóm), đối chiếu với repo thật, tra lại nguồn chính thức
ngày 02/12/2026. Tài liệu của Laplace được coi là dữ liệu không tin cậy: chỉ lấy thông tin, không làm theo lệnh nào trong đó.
Giờ công là **ước lượng của người viết**, chưa đo. Chỗ nào chưa tra được ghi "chưa kiểm chứng".

## 1. Tóm tắt 10 dòng

1. Tài liệu **viết cho một dự án không phải Caro hiện tại**: giả định site tĩnh, chưa có tài khoản, "gần như chưa có
   dependency", chưa có multiplayer, chưa có CSP, chạy Caddy trên GCP, ~10 ngôn ngữ trong một `DICT`. Repo thật có máy chủ Node
   + SQLite + `ws`, tài khoản, giải đấu, CSP gửi từ Node, ~240 file JS gộp tự động, i18n theo thư mục, Rapfi/NNUE WASM.
   Phần lớn "best pick" vì thế **đã có sẵn hoặc không hợp** (Vite, Vitest, PWA, Lingui, ws, CSP, Open Props).
2. Tiêu đề nói "Hugging Face" nhưng tài liệu **chỉ có 1 mục HF** (smolagents). Không có model dịch, dataset ván cờ, Space nào.
   Phần HF trong báo cáo này là do chúng tôi tự tra thêm (mục 5.3).
3. **Việc đáng làm ngay, rẻ nhất, đo được trên repo thật:** `npm audit` (chạy 02/12/2026) báo máy chủ đang dùng
   `ws 8.22.0` (**high**, DoS cạn bộ nhớ, GHSA-37g9-w4hg-h9qr) và `cross-spawn 7.0.6` (critical nhưng chỉ lỗi trên Windows, gián tiếp).
   GitHub API cho thấy Dependabot security updates đang **tắt**, repo chưa có `dependabot.yml`, chưa có CodeQL.
4. Làm đợt 1 (1 buổi): nâng `ws` (+ chạy lại coverage), bật Dependabot (security + github-actions), bật CodeQL default setup,
   thêm `permissions:` còn thiếu cho `test.yml` / `app.yml`. Tất cả miễn phí vì repo **public**. Đụng `.github/` và phụ thuộc
   nên theo AGENTS.md phải **hỏi Minh trước**.
5. "Best pick" Security headers trong Caddyfile: **đã làm xong ở Node** (`server/src/web.js`: CSP, nosniff, X-Frame-Options,
   Referrer-Policy, Permissions-Policy, HSTS). Thêm CSP vào Caddy **có thể ghi đè** CSP riêng từng trang của Node (trang nhúng
   giải, Telegram / VK / Discord cần `frame-ancestors` khác) và làm hỏng chúng. **Không làm theo tài liệu.**
6. Bỏ: Vite/Vitest/size-limit-visualizer (trùng `web-bundle.js` + `node:test`), Lingui (đã quyết giữ i18n riêng), Knip (mã là script
   toàn cục, không có import graph), Animate.css (giấy phép Hippocratic), mọi repo AI Gomoku để "port" (GPL-3 / không giấy phép),
   Colyseus / PartyKit / boardgame.io, Renovate / Snyk / CodeRabbit / E2B, và cả nhóm "vibe coding" (OpenCode, superpowers…).
7. Phát hiện lớn nhất về **giấy phép** trong tài liệu: `k-gerner/Game-Pigeon-Solvers` được ghi "miễn phí, code tham khảo, port
   sang JS" nhưng trang repo **không có LICENSE** (mặc định: giữ mọi quyền) và `kevin2014123/gomoku-ai` là **GPL-3.0**. Không đọc để
   chép, không port.
8. NLLB-200 (HF) là **CC-BY-NC-4.0**, "research model, not for production": không dùng. Thay thế phi rủi ro nếu cần kiểm dịch
   tự động: Opus-MT (Apache-2.0) hoặc MADLAD-400 3B (Apache-2.0) — chỉ làm công cụ soát, không thay người dịch.
9. Điều tài liệu **không thấy** nhưng đáng làm hơn mọi mục trong nó: (a) kiểm soát giấy phép Rapfi (GPL-3, đã nằm trong
   `caro/rapfi/` và `desktop/`) với người có chuyên môn; (b) repo public mà **chưa có file LICENSE**; (c) ngân sách dung lượng
   tải trang bằng bài thử `node:test` không thêm dependency; (d) bộ dữ liệu ván người thật cho khai cuộc / câu đố (RenjuNet — điều
   khoản **chưa kiểm chứng**).
10. Khuyến nghị thứ tự: đợt 1 an toàn chuỗi cung ứng (mục 6, Claude làm + Minh duyệt) → đợt 2 chất lượng (bài thử dung lượng,
    soát CodeQL, chạy Gitleaks một lần) → đợt 3 chỉ khi có số đo (HF cho dữ liệu NNUE, QA dịch ngược cho 36 ngôn ngữ mới).

## 2. Tài liệu giả định gì và repo thật có gì

| Tài liệu giả định | Repo thật (đã đối chiếu) |
|---|---|
| Site vanilla JS/CSS tĩnh, "chưa có tài khoản" | Máy chủ Node (`server/`), `node:sqlite`, tài khoản + Google, phòng, giải đấu offline/online, CLB, lớp học, MCP, API v1 |
| "Gần như chưa có dependency" | `server/package.json`: `ws`, `zod`, `nodemailer`, `@anthropic-ai/sdk`, `@modelcontextprotocol/*`; `app/`: Capacitor 8 (7 cảnh báo audit, 5 vừa / 1 cao / 1 nghiêm trọng) |
| Multiplayer là việc "sau này" (`ws` tự viết) | Đã có `ws ^8.18` + phòng, ghép trận, giờ phía máy chủ, soát chơi đẹp (`fairplay*.js`), xác thực nước đi |
| Chưa có CSP / headers, nên thêm vào Caddy | `server/src/web.js` gửi CSP, nosniff, XFO, Referrer-Policy, Permissions-Policy, HSTS, DIP; `Caddyfile` chỉ thêm HSTS và `-Server`, có chú thích "header bảo mật nội dung do Node gửi" |
| Bundle viết tay, nên chuyển Vite để tách chunk i18n | `server/src/web-bundle.js` đã gộp ~240 file thành vài khối + gói chuỗi theo ngôn ngữ, tên có mã băm, **không cần build** |
| Cần Vitest | Hàng trăm bài thử `node:test` + `caro/tests/*.test.js` + e2e Playwright; `npm run coverage` ngưỡng 90 % dòng / 80 % nhánh |
| Cần PWA plugin | `caro/sw.js` + `pwa-install.js` + `manifest.webmanifest` đã có, có bài thử `sw.test.js` |
| i18n `DICT` ~10 ngôn ngữ, nên đổi Lingui | `caro/langs.js` + `caro/i18n/<mã>/`: 8 ngôn ngữ hiện + es/pt/fr/de đang `hidden`; quyết định **giữ**, không chuyển i18next (`docs/quy-trinh-them-ngon-ngu.md`) |
| AI chỉ "chơi được", cần Zobrist + bảng chuyển vị | `caro/engine.js`, `engine-position.js` đã có Zobrist / transposition (grep); thêm Rapfi/NNUE WASM (`caro/rapfi/`), VCF/VCT, sách khai cuộc |
| GCP + Caddy + DuckDNS | Có `docs/doi-ten-mien.md` và `server/deploy/CHUYEN-MAY-CHU.md` (đề xuất Hetzner Helsinki); host hiện tại **chưa kiểm chứng** |
| Chủ dự án ở Nga, Claude bị chặn | Repo vận hành bằng Claude Code + Antigravity + Laplace; thị trường chính Việt Nam, Nga là thị trường hạng 2 (`docs/ke-hoach-tiep-can-toan-cau-21-11-2026.md`). **Chưa kiểm chứng** tiền đề này |
| Chưa có CodeQL / secret scanning | GitHub API (02/12/2026): repo **public**, secret scanning **bật**, push protection **bật**, Dependabot security updates **tắt**, chưa có CodeQL / `dependabot.yml` |

Số liệu GitHub (sao, giấy phép, archived) tài liệu ghi **khớp khá sát** trang repo tôi tra lại (xem mục 11). Điểm yếu của tài liệu không
phải ở số sao mà ở **tiền đề về dự án** và vài lỗi giấy phép.

## 3. Bảng công cụ

Cột "Công sức" = giờ làm ước lượng nếu **làm trong repo này**. Khuyến nghị: **Làm** / **Cân nhắc** / **Bỏ**. "—" = không áp dụng.

### 3.1 Nhóm 1 – UI

| Tên | Giấy phép (đã tra) | Dùng vào đâu | Công sức | Rủi ro | Khuyến nghị |
|---|---|---|---|---|---|
| Open Props | Trang có LICENSE, không ghi tên loại; tài liệu nói MIT (khớp cách hiểu thông thường, chưa tra tệp LICENSE); 5,6k sao; không archived | Token CSS màu / bóng / easing | 4–8 giờ để thay biến hiện có | Trùng: `caro/` đã có biến `--accent`, `--fs-*`, `--fw-*`, `--panel`…; thêm token mới dễ làm lệch `css-rules.test.js`; con số "~4 kB" chưa kiểm chứng | **Bỏ** |
| Animate.css | **Hippocratic License** (trang ghi; không nêu phiên bản); 83,1k sao | Hiệu ứng thắng | 2 giờ | Giấy phép "đạo đức", **không phải OSI**, có điều khoản hạn chế lĩnh vực sử dụng; khó cho Capacitor / cổng game / CrazyGames duyệt; có thể tự viết 3–4 `@keyframes` | **Bỏ** (tự viết keyframes) |
| Pico CSS | MIT; **archived 04/10/2026** (xác nhận); 16,8k sao | — | — | Không còn bảo trì | **Bỏ** (tài liệu đã nói đúng) |
| boardgame.io | MIT (theo tài liệu; chưa tra lại) | Tham khảo log nước đi | — | Bàn hữu hạn, engine nặng, trùng máy chủ phòng của repo | **Bỏ** |

### 3.2 Nhóm 2 – Kiểm tra repo

| Tên | Giấy phép | Dùng vào đâu | Công sức | Rủi ro | Khuyến nghị |
|---|---|---|---|---|---|
| Biome | **MIT hoặc Apache-2.0** (README); 26,3k sao; lint JS/CSS/JSON/HTML…; >750 quy tắc | Chỉ **lint** (không format) `caro/` + `server/` thử | 3–6 giờ chỉnh cấu hình | Mã là script toàn cục (IIFE) nên quy tắc "biến chưa khai báo" nổ hàng nghìn cảnh báo; format toàn repo (1.588 file, nhiều agent) gây xung đột lớn | **Cân nhắc**: chạy thử local, không gắn CI, không format hàng loạt |
| CodeQL (GitHub code scanning) | Truy vấn mã mở; **dịch vụ miễn phí cho repo public**; tài liệu của tôi tra **không nêu** điều khoản giá cho repo private (chưa kiểm chứng giá $30/committer) | Bắt XSS qua `innerHTML`, injection phía Node | 0,5 giờ bật + 2–4 giờ phân loại cảnh báo | Có false positive; Minh phải bật trong Settings (hoặc duyệt workflow mới trong `.github/`); nếu sau này repo thành **private** thì tính phí | **Làm** |
| CodeRabbit | Thương mại, GitHub App; giá chưa kiểm chứng | Review PR | — | Cài App (cần Minh), đã có review chéo Claude / Antigravity; gửi diff lên dịch vụ ngoài | **Bỏ** |
| Knip | ISC (theo tài liệu) | Tìm file / export thừa | — | Mã nạp bằng `<script>` toàn cục, không `import`: báo sai gần như toàn bộ | **Bỏ** |
| rollup-plugin-visualizer + size-limit | size-limit MIT (theo tài liệu) | Ngân sách dung lượng | — | Cần bundler; repo không có | **Bỏ** — thay bằng bài thử `node:test` đo kích thước gói của `web-bundle.js` (mục 5, hướng 5) |
| ESLint | MIT (theo tài liệu) | Lint | — | Cấu hình nặng, Biome đủ | **Bỏ** |

### 3.3 Nhóm 3 – Nâng cấp

| Tên | Giấy phép | Dùng vào đâu | Công sức | Rủi ro | Khuyến nghị |
|---|---|---|---|---|---|
| Vite | MIT (theo tài liệu) | Bundler | 40+ giờ | Phải biến ~240 script toàn cục thành module ES; `web-bundle.js` đã giải đúng bài toán không cần build; tăng bề mặt dependency và phụ thuộc Node mới | **Bỏ** |
| Vitest | MIT (theo tài liệu) | Test | — | `node:test` đã đủ, có đo độ phủ | **Bỏ** |
| aallali/gomoku | **MIT**, **2 sao**, 313 commit | Tham khảo minimax song song | — | Luật có capture / double-three khác Caro; repo đã có engine mạnh hơn (Rapfi) | **Bỏ** (không đem lại gì) |
| kevin2014123/gomoku-ai | **GPL-3.0**, 51 sao | — | — | Lây nhiễm; trái nguyên tắc dự án | **Bỏ**, không mở mã để chép |
| k-gerner/Game-Pigeon-Solvers | **Trang repo không thấy LICENSE** (45 sao; gồm nhiều trò, Python) | — | — | Không giấy phép = giữ mọi quyền; tài liệu đề nghị "port sang JS" là phát sinh tác phẩm phái sinh. Zobrist + TT đã có trong `engine.js` | **Bỏ** |
| ws | MIT (theo tài liệu) | **Đã dùng** | 1–2 giờ nâng bản | Bản `8.22.0` trong `package-lock.json` bị `npm audit` báo **high**; `npm view ws version` (02/12/2026) = 8.23.1 | **Làm** (nâng bản) |
| Colyseus | MIT (theo tài liệu) | — | — | Thay thế cả hệ phòng đã chạy; không khớp bàn vô hạn | **Bỏ** |
| PartyKit | MIT; repo gốc chuyển nhà sang Cloudflare (theo tài liệu) | — | — | Phụ thuộc Cloudflare, trùng máy chủ | **Bỏ** |
| vite-plugin-pwa | MIT (theo tài liệu) | PWA | — | Đã có `sw.js` | **Bỏ** |
| Lingui | MIT (theo tài liệu) | i18n | — | Trái quyết định đã chốt 27/11/2026; hệ `i18n.js` + CLDR + `Intl.PluralRules` đã làm số nhiều | **Bỏ** |

### 3.4 Nhóm 4 – Bảo mật

| Tên | Giấy phép | Dùng vào đâu | Công sức | Rủi ro | Khuyến nghị |
|---|---|---|---|---|---|
| Security headers trong Caddyfile | — | Thêm CSP ở Caddy | — | **Đã có ở Node**; Caddy ghi đè có thể làm hỏng trang nhúng / Telegram / VK / Discord (chưa thử trên máy thật) | **Bỏ**. Việc thật: Laplace/ZAP kiểm `curl -I` trang chính và trang nhúng (mục 8) |
| Gitleaks | **MIT**; 31,5k sao; README: "feature-complete", bản sau **chỉ vá bảo mật**, tác giả chuyển sang Betterleaks | Quét lịch sử git một lần | 1 giờ | GitHub secret scanning + push protection đã bật; gitleaks-action có điều khoản riêng (chưa kiểm chứng) → chỉ chạy CLI | **Làm một lần** (CLI local, không gắn CI) |
| Dependabot | Tính năng GitHub; trang tài liệu tôi tra không nêu giá, **repo public nên miễn phí** | Cảnh báo CVE + PR nâng cấp, kể cả `github-actions` | 1 giờ (`dependabot.yml` + bật) | PR ồn; thêm file vào `.github/` cần Minh duyệt | **Làm** |
| Renovate | **AGPL-3.0**, 23,4k sao | Tương tự Dependabot | — | Chỉ dùng như dịch vụ ngoài thì không lây, nhưng trùng Dependabot và cần cài App | **Bỏ** |
| Trivy | Apache-2.0 (theo tài liệu); **sự cố supply-chain 21/03/2026 có thật** (GHSA-69fq-xp46-6x23, Critical); chi tiết bản bị ảnh hưởng và "pin ≥ 0.76.2": chưa kiểm chứng | Quét CVE / Dockerfile | 2 giờ | Từng bị chiếm tag Action; `npm audit` đã đủ cho 7 gói | **Bỏ** (xét lại khi có image Docker thật dùng sản xuất) |
| OWASP ZAP | **Apache-2.0**; "ZAP by Checkmarx"; 16,3k sao; phiên bản hiện tại chưa kiểm chứng | Quét máy chủ đang chạy | 3–5 giờ chạy + phân loại | Nặng (Java), nhiều cảnh báo thấp; chỉ quét máy **của mình** | **Cân nhắc**: chạy một lần trên bản chạy cục bộ, không đưa vào CI |
| mholt/caddy-ratelimit | **Apache-2.0** (tài liệu ghi MIT: sai); không phải repo chính thức của Caddy; 45 commit; trang có mục "PLANNED" | Giới hạn tần suất ở Caddy | — | Phải dựng lại Caddy bằng xcaddy, phá `install.sh`; Node đã có giới hạn riêng (`guard.js`, PNG theo IP) | **Bỏ** |
| Snyk | Thương mại; giá chưa kiểm chứng | SCA | — | Gửi manifest ra ngoài; trùng Dependabot | **Bỏ** |

### 3.5 Nhóm 5 – "Vibe coding"

Cả nhóm xây trên tiền đề "Claude bị chặn" mà repo không ủng hộ (chưa kiểm chứng). Dự án đã có quy trình riêng:
`.claude/skills/`, AGENTS.md, Antigravity / Laplace.

| Tên | Giấy phép (đã tra) | Dùng vào đâu | Công sức | Rủi ro | Khuyến nghị |
|---|---|---|---|---|---|
| OpenCode (anomalyco) | **MIT**; ~230,5k sao | Agent đổi model | — | Một agent thứ ba cạnh Claude / Antigravity phá luật phân vùng file trong AGENTS.md | **Bỏ** |
| obra/superpowers | **MIT**; ~330,8k sao; hỗ trợ 16 harness, gồm Claude Code, Antigravity, OpenCode | Quy trình brainstorm → plan → TDD | 2 giờ đọc | Tốn token (README thừa nhận); trùng skill của repo | **Cân nhắc nhẹ**: chỉ **đọc** SKILL.md `systematic-debugging` lấy ý, không cài |
| anthropics/skills | "Many skills … Apache 2.0"; README hiện nói cả docx/pdf/pptx/xlsx là Apache 2.0 (khớp lời tự sửa của tài liệu); giấy phép **từng skill** cần xem LICENSE riêng | frontend-design, webapp-testing | — | Môi trường Claude đã có sẵn nhiều skill tương tự | **Bỏ** |
| smolagents | **Apache-2.0**; ~30,6k sao; Python | Tự dựng agent | — | Không phải coding agent; Python; không giải quyết việc nào của Caro | **Bỏ** |
| E2B | Apache-2.0 (theo tài liệu); giá chưa kiểm chứng | Sandbox | — | Dịch vụ trả phí, cần khoá; CI đã chạy trong runner cách ly | **Bỏ** |
| vercel-labs/agent-skills | MIT (theo tài liệu) | React/Next | — | Không dùng React | **Bỏ** |
| awesome-claude-skills | (theo tài liệu) | Danh sách | — | Chỉ là danh sách | **Bỏ** |

### 3.6 "Đã biết từ nghiên cứu trước" trong tài liệu

Arman92/Gomoku, lewisbenj/gomoku-co_caro (chưa tra giấy phép; chỉ tham khảo giao diện, không chép), i18next / Tolgee / Crowdin
(đã chốt không đổi hệ i18n), Lighthouse CI + Playwright + axe: Playwright **đã dùng** (`caro/tests/e2e/`, có `a11y.e2e.js`); Lighthouse
CI **Cân nhắc** (đã có `docs/do-toc-do-tai-laplace-19-11-2026.md` đo bằng máy thật, trùng một phần).

## 4. Mục "Hugging Face" mà tài liệu thiếu: đã tra thêm

| Tên | Giấy phép (trang HF, 02/12/2026) | Kích thước | Dùng cho Caro | Khuyến nghị |
|---|---|---|---|---|
| `facebook/nllb-200-distilled-600M` | **CC-BY-NC-4.0**; "research model, not released for production deployment" | ~600 triệu tham số (suy từ tên) | Dịch giao diện | **Bỏ** — phi thương mại; game có quyên góp / cổng thương mại / tải ứng dụng |
| `Helsinki-NLP/opus-mt-en-vi` (OPUS-MT) | **Apache-2.0**; BLEU 37,2 trên Tatoeba (câu ngắn) | Nhỏ (dung lượng chưa kiểm chứng) | Chỉ làm công cụ **soát** (dịch ngược); từng cặp ngôn ngữ riêng | **Cân nhắc thấp** |
| `google/madlad400-3b-mt` | **Apache-2.0**; ~419 ngôn ngữ, chỉ đánh giá 204; "research, chưa đánh giá cho sản xuất" | 3B; file 11,8 GB (F32), bản lượng tử q4k 1,65 GB | Soát dịch ngược cho nhiều ngôn ngữ | **Cân nhắc thấp** (cần máy có RAM / GPU; chất lượng ngôn ngữ ít tài nguyên kém) |
| `facebook/m2m100_418M` | **MIT**; 100 ngôn ngữ | ~418M (suy từ tên) | Dự phòng cho soát dịch ngược | **Cân nhắc thấp** |
| Dataset `Karesis/Gomoku` | MIT (kết quả tìm kiếm); 875 ván tự đấu của máy alpha-beta (~26.000 mẫu) | nhỏ | — | **Bỏ**: quá nhỏ, luật Gomoku, không phải ván người |
| Dataset `PoolC/gomoku-dataset-1.8M(-fixed)` | **Không nêu giấy phép**, "More Information needed"; 1,88 triệu dòng, 95,8 MB, một cột `input_ids` không giải thích | 95,8 MB | — | **Bỏ**: không rõ nguồn / luật / giấy phép |
| Space Gomoku trên HF (`eienmojiki/gomoku-game`, `OpenDILabCommunity/gomoku`) | chưa tra | — | Kênh khám phá | xem hướng 9 |

**Lưu ý giấy phép Rapfi** (không có trong tài liệu Laplace): Rapfi theo **GPL-3.0** (trang `dhbloo/rapfi`), mạng NNUE
`rapfi-networks` theo **CC0** (README "All weight files are released freely under the CC0 license"). Repo hiện **đã chứa** Rapfi WASM trong
`caro/rapfi/` (có `COPYING.txt`, `SOURCE.md`) và dựng Rapfi gốc làm tiến trình phụ cho desktop (`docs/thi-diem-desktop-tauri.md` mục 5,
"chưa được xác nhận" về pháp lý). Điều này **mâu thuẫn bề ngoài** với nguyên tắc "không dùng mã GPL trong repo"; đã có tài liệu
tuân thủ nhưng **cần Minh hỏi người có chuyên môn** nhất là khi lên Microsoft Store / Mac App Store / iOS App Store.

## 5. Hướng mới đáng làm, xếp theo giá trị / công sức

Ai làm: **C** = Claude tự làm trong repo; **M** = cần Minh (tài khoản, quyền, tiền, VPS, khoá); **L** = giao Laplace kiểm trên máy thật.

| # | Hướng | Giá trị | Công sức | Ai | Ghi chú |
|---|---|---|---|---|---|
| 1 | **Nâng `ws` (và `cross-spawn`) + Dependabot** | Cao: lỗ DoS **high** trên máy chủ đang chạy | 2 giờ | C + M duyệt | PR sửa `package-lock.json` + chạy `npm run coverage`; M bật Dependabot security updates (Settings → Advanced Security) và duyệt `dependabot.yml` (npm `server/`, `app/`, `github-actions`) |
| 2 | **CodeQL default setup** | Cao | 0,5 + 2–4 giờ | M bật, C phân loại | Chỉ nên để mức "mặc định"; ghi quyết định bỏ qua false positive vào `docs/` |
| 3 | **Siết quyền workflow** | Trung bình – cao | 1–2 giờ | C + M duyệt | `test.yml` và `app.yml` không có khối `permissions:` (chỉ `desktop.yml`, `pages.yml` có); thêm `permissions: contents: read`; xem "Workflow permissions" mặc định của repo (chưa kiểm chứng); cân nhắc ghim Action theo SHA qua Dependabot |
| 4 | **Chạy Gitleaks CLI một lần** trên lịch sử | Trung bình | 1 giờ | C (nếu cài được) | Không gắn CI vì secret scanning + push protection đã bật; kết quả có bí mật thật thì phải **xoay khoá** (M) |
| 5 | **Bài thử ngân sách dung lượng** (`node:test`, không dependency): gói JS đầu trang, gói ngôn ngữ, Rapfi | Trung bình | 3 giờ | C | Dùng đầu ra của `web-bundle.js`; chặn lần PR làm trang tải phình (đã có số đo ở `docs/nghien-cuu-viet-lai-rust-17-11-2026.md`) |
| 6 | **`npm audit --omit=dev --audit-level=high`** thành bước CI | Trung bình | 1 giờ | C | Làm **sau** mục 1, nếu không CI đỏ |
| 7 | **Thêm file LICENSE** cho repo public | Trung bình (pháp lý) | 0,5 giờ | **M quyết** | GitHub API trả `license: null`: mặc định giữ mọi quyền. Phụ thuộc quyết định của Minh về GPL của Rapfi và việc kiếm tiền |
| 8 | **Soát pháp lý GPL Rapfi** trước khi lên cửa hàng ứng dụng | Cao nếu lên store | — | **M** | Theo `docs/thi-diem-desktop-tauri.md` mục 5 |
| 9 | **Kênh khám phá trên HF Space** (trang tĩnh trỏ về game) | Thấp – trung bình | 2 giờ | M tài khoản, C nội dung | Chưa kiểm chứng chính sách nhúng game / quảng bá; không đưa dữ liệu người chơi lên |
| 10 | **HF Datasets cho dữ liệu tự đấu NNUE** (thay repo riêng `caro-nnue-data`) | Thấp, chưa có số đo | 4–8 giờ | M tài khoản | Điều tra 21/11 kết luận nghẽn ở **chất lượng dữ liệu**, không ở nơi lưu; làm sau khi sửa 3 lỗi nhãn. Giới hạn dung lượng miễn phí: chưa kiểm chứng |
| 11 | **QA dịch ngược** (MADLAD / Opus-MT, Apache-2.0) cho đợt 36 ngôn ngữ mới | Thấp – trung bình | 6–10 giờ | C | Chỉ để **bắt lỗi nghĩa lớn** (đảo nghĩa, thiếu câu), không thay người bản xứ; bài thử `i18n-quality` + LanguageTool (`i18n-lt.js`) đã bắt phần lớn lỗi hình thức. Chỉ làm khi lượt dịch đầu cho thấy cần |
| 12 | **Dữ liệu ván người thật (RenjuNet)** làm khai cuộc / câu đố | Trung bình | 6–12 giờ | C sau khi M xin phép | Điều khoản sử dụng dữ liệu **chưa kiểm chứng**; đã có `gomocup-import.js`, `gen-puzzles.js`, `tag-puzzles.js`. Hỏi chủ dữ liệu trước |
| 13 | **ZAP một lần** trên bản chạy cục bộ | Thấp – trung bình | 3–5 giờ | L hoặc C | Chạy trên máy dev, không quét production |
| 14 | **Biome chỉ-lint** thử nghiệm | Thấp – trung bình | 3–6 giờ | C | Chỉ giữ nếu tỉ lệ lỗi thật / cảnh báo đủ cao; không format hàng loạt |

Không đưa vào danh sách vì không thuộc phạm vi tài liệu: xuất video (đã có `video-core.js`, `docs/video-ngan-huong-dan.md`), coach bằng
LLM (coach hiện **cố ý** không dùng mô hình ngôn ngữ, mẫu câu theo `i18n-coach.js`), chống gian lận mới (đã có `fairplay*.js`).

## 6. Lộ trình đề xuất theo đợt

**Đợt 1 – chuỗi cung ứng (1 buổi, ~6 giờ Claude + 15 phút Minh).** Mục 1, 2, 3, 6 ở trên. Một PR nâng `ws` / audit, một PR nhỏ
`.github/` (`dependabot.yml`, `permissions:`, bước `npm audit`). Theo AGENTS.md: đổi `.github/` và phụ thuộc → **hỏi Minh trước**.

**Đợt 2 – chất lượng (khoảng nửa ngày).** Mục 5 (ngân sách dung lượng), 4 (Gitleaks), phân loại CodeQL, mục 13 nếu rảnh.

**Đợt 3 – chỉ khi có số đo hoặc có quyết định.** Mục 7, 8 (pháp lý, LICENSE), 10–12 (HF / RenjuNet / dịch ngược), 14 (Biome).

## 7. Danh sách việc cần Minh làm

1. Bật **Dependabot security updates** và duyệt `dependabot.yml`; bật **CodeQL default setup** (Settings → Advanced Security).
   Mở trang Settings tại GitHub để xem lại khi bật: chưa kiểm chứng giao diện hiện tại của GitHub.
2. Duyệt các PR đụng `.github/` và nâng `ws` (theo AGENTS.md).
3. Quyết định **LICENSE** cho repo public; hỏi người có chuyên môn về **GPL của Rapfi** trước khi phát hành qua store.
4. Nếu Gitleaks tìm thấy bí mật thật: **xoay khoá** (khoá API, Google OAuth, SMTP trong `caro.env`…). Không dán giá trị lên chat / Issue / PR.
5. (Tuỳ chọn, đợt 3) Tài khoản Hugging Face; xin phép chủ dữ liệu RenjuNet; kiểm tra máy chủ hiện đang ở GCP hay Hetzner (tài liệu
   Laplace và `CHUYEN-MAY-CHU.md` mâu thuẫn nhau; chưa kiểm chứng).

## 8. Việc giao Laplace (kiểm trên máy thật)

Theo CLAUDE.md: Claude soạn hướng dẫn trong `docs/`, Minh chuyển cho Laplace. Đề xuất:

1. **Kiểm header thật**: `curl -I` tới trang chính, `embed.html`, trang giải nhúng, mở trong Telegram / VK / Discord — xác nhận CSP /
   `frame-ancestors` đúng từng bối cảnh (lấy làm bằng chứng không cần sửa Caddy).
2. **Chạy ZAP baseline một lần** trên bản chạy cục bộ và gửi báo cáo gọn (mẫu `AGENTS.md` mục "Báo cáo gọn").
3. **Đo dung lượng tải trang thật** (Zalo / Messenger WebView) làm mốc cho bài thử ngân sách ở mục 5 hướng 5; mẫu đã có ở
   `docs/do-toc-do-tai-laplace-19-11-2026.md`.
4. Khi có lượt dịch đầu (es, pt, fr, de): đọc thử trong game, ghi lỗi nghĩa, so với kết quả dịch ngược nếu hướng 11 được làm.

## 9. Không nên dùng (gom lại, kèm lý do)

- **GPL / không giấy phép**: `kevin2014123/gomoku-ai` (GPL-3.0), `k-gerner/Game-Pigeon-Solvers` (không thấy LICENSE).
- **Phi thương mại / hạn chế**: NLLB-200 (CC-BY-NC-4.0), Animate.css (Hippocratic, không OSI).
- **Trùng việc đã có**: Vite, Vitest, size-limit, vite-plugin-pwa, Lingui, ws (đã dùng), Open Props, Caddy headers, caddy-ratelimit, Renovate, Snyk, CodeRabbit.
- **Không khớp mã nguồn**: Knip (script toàn cục), Pico CSS (archived), vercel-labs/agent-skills (React), boardgame.io, Colyseus, PartyKit.
- **Nặng / rủi ro**: Trivy-action (đã bị chiếm tag 03/2026), E2B (trả phí), smolagents (Python, không phải coding agent).
- **Phá quy trình nhiều agent**: OpenCode, superpowers cài nguyên bộ.
- **Dataset HF**: `PoolC/gomoku-dataset-1.8M` (không giấy phép), `Karesis/Gomoku` (quá nhỏ).

## 10. Chỗ tài liệu của Laplace sai / lỗi thời / không kiểm chứng được

**Sai hoặc sai lệch so với nguồn / repo:**
1. Tiền đề dự án sai (mục 2): "gần như chưa có dependency", "chưa có tài khoản", "multiplayer là việc sau này", "chưa có CSP".
2. `caddy-ratelimit`: ghi MIT, trang repo ghi **Apache-2.0**; ghi "README WIP" nhưng trang tôi đọc không có chữ này (chỉ có mục "PLANNED").
3. `Game-Pigeon-Solvers`: ghi "Miễn phí · code tham khảo" và đề xuất "port sang JS"; trang không có LICENSE.
4. "Security headers vào Caddyfile là best pick": đã có ở Node; làm theo có thể ghi đè CSP riêng từng trang nhúng.
5. "Vite mở khoá test, PWA, i18n lazy-load, phân tích bundle": repo đã có từng việc đó bằng công cụ riêng, không cần bundler.
6. Tiêu đề "GitHub & Hugging Face" nhưng gần như không có nội dung HF.
7. Open Props: "Releases dừng ở v1.6.0": trang repo tôi đọc ghi mục Releases **trống** (có thể trình bày khác tuỳ nguồn; chưa kiểm chứng).

**Không kiểm chứng được (chưa tra được hoặc nguồn không hiển thị):**
- Ngày commit / phiên bản gần nhất của hầu hết repo (trang GitHub lấy qua công cụ không hiện ngày); số sao thì khớp tài liệu trong sai số.
- Gitleaks "v8.30.1 (21/03/2026) vá CVE-2026-63728"; "gitleaks-action v2 hỏng khi GitHub bỏ Node 20 ngày 16/09/2026".
- Trivy "pin ≥ 0.76.2" và dải bản độc v0.69.4–0.69.6 (chỉ xác nhận có advisory GHSA-69fq-xp46-6x23, 21/03/2026, Critical).
- Giá CodeQL $30 / committer, CodeRabbit $24, Snyk $25, E2B Pro $150, hạn mức E2B Hobby.
- "Open Props ~4 kB", "ZAP ~240 MB", "Trivy DB ~45 MB", "Dependabot miễn phí cho private" (repo của chúng ta public nên không ảnh hưởng).
- Tiền đề "chủ dự án ở Nga, Claude bị chặn" và việc site đang chạy trên Google Cloud / DuckDNS.

**Điểm tốt của tài liệu:** ghi rõ dấu sao thứ cấp, cảnh báo GPL-3.0 của gomoku-ai, đánh dấu Pico archived đúng (04/10/2026),
sự cố Trivy có thật, lời tự sửa về giấy phép `anthropics/skills` khớp README hiện tại, và khuyên "đừng thêm login chỉ vì bảo mật".

## 11. Nguồn đã tra (ngày tra 02/12/2026)

Trang repo GitHub (công cụ lấy trang trả về bản tóm tắt; nhiều trang không hiện ngày commit / release):
- https://github.com/argyleink/open-props — 5,6k sao, không archived, LICENSE không rõ tên
- https://github.com/daneden/animate.css — Hippocratic License, 83,1k sao
- https://github.com/picocss/pico — archived 04/10/2026, MIT, 16,8k sao
- https://github.com/biomejs/biome — MIT hoặc Apache-2.0, ~26,3k sao
- https://github.com/gitleaks/gitleaks — MIT, 31,5k sao, README: chỉ vá bảo mật, chuyển sang Betterleaks
- https://github.com/kevin2014123/gomoku-ai — GPL-3.0, 51 sao
- https://github.com/k-gerner/Game-Pigeon-Solvers — không thấy LICENSE, 45 sao
- https://github.com/aallali/gomoku — MIT, 2 sao
- https://github.com/renovatebot/renovate — AGPL-3.0, 23,4k sao
- https://github.com/zaproxy/zaproxy — Apache-2.0, "ZAP by Checkmarx", 16,3k sao
- https://github.com/anomalyco/opencode — MIT, ~230,5k sao
- https://github.com/obra/superpowers — MIT, ~330,8k sao, 16 harness
- https://github.com/huggingface/smolagents — Apache-2.0, ~30,6k sao
- https://github.com/mholt/caddy-ratelimit — Apache-2.0, 45 commit, không chính thức
- https://github.com/aquasecurity/trivy/security/advisories — "Trivy ecosystem supply chain temporarily compromised", GHSA-69fq-xp46-6x23, 21/03/2026, Critical
- https://github.com/anthropics/skills — README: "Many skills … Apache 2.0", docx/pdf/pptx/xlsx cũng Apache 2.0
- https://github.com/dhbloo/rapfi — GPL-3.0; https://github.com/dhbloo/rapfi-networks — CC0
Hugging Face:
- https://huggingface.co/facebook/nllb-200-distilled-600M — CC-BY-NC-4.0, "not released for production deployment"
- https://huggingface.co/Helsinki-NLP/opus-mt-en-vi — Apache-2.0
- https://huggingface.co/google/madlad400-3b-mt — Apache-2.0
- https://huggingface.co/facebook/m2m100_418M — MIT
- https://huggingface.co/datasets/PoolC/gomoku-dataset-1.8M — không nêu giấy phép
- https://huggingface.co/datasets/Karesis/Gomoku — MIT, 875 ván (qua kết quả tìm kiếm, chưa mở trang)
Tài liệu GitHub:
- https://docs.github.com/en/code-security/code-scanning/introduction-to-code-scanning/about-code-scanning-with-codeql — hỗ trợ JavaScript/TypeScript; không nêu giá
- https://docs.github.com/en/code-security/dependabot/dependabot-security-updates/configuring-dependabot-security-updates — cách bật; không nêu giá
Đo trực tiếp trong môi trường này:
- `npm audit --package-lock-only` trên `server/` và `app/` (registry npm, 02/12/2026); `npm view ws version` = 8.23.1
- `gh api repos/marseraf7/psychic-doodle` (02/12/2026): public, `license: null`, secret scanning + push protection bật, Dependabot security updates tắt
- Không có thông tin riêng tư nào (email, tên dự án) được gửi ra ngoài khi tra cứu; các truy vấn chỉ nêu tên công cụ công khai.
