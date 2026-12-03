# Điều khoản dịch vụ – gói tuân thủ PR 1 (02/12/2026)

Nguồn: mục A1 trong `docs/phap-ly-tuan-thu-02-12-2026.md`. Minh duyệt làm PR 1 **trừ cổng tuổi (A2)** – cổng tuổi chưa làm.

**Văn bản `caro/terms.html` là bản dự thảo kỹ thuật, chưa qua luật sư.** Cần luật sư duyệt trước khi coi là điều khoản có
hiệu lực pháp lý (xem mục 4). Bản dịch vi / en / ru / zh viết trực tiếp, chưa người bản xứ soát.

## 1. Đã làm

| Phần | Ở đâu |
| --- | --- |
| Trang điều khoản 4 ngôn ngữ (vi, en, ru, zh), dùng chung khuôn `privacy.html` + `privacy.js` (ngôn ngữ khác hiện bản tiếng Anh) | `caro/terms.html`; thêm vào `FILES` của `caro/sw.js` (CACHE v292) và sitemap (`server/src/seo.js`) |
| Phiên bản điều khoản hiện hành `TERMS_VERSION` (ngày có hiệu lực) | `server/src/terms.js`; phải trùng `data-version` ở mỗi `<section>` của `terms.html` (bài thử bắt) |
| Đăng ký tài khoản bắt buộc kèm đồng ý; ô đồng ý **không tick sẵn**, mở lại hộp thoại là bỏ tick | `caro/index.html` (`#auth-terms`), `caro/online-auth.js`, `server/src/hub/auth.js` (`needTerms`) |
| Tạo tài khoản mới bằng Google: máy chủ báo `terms_required`, app hỏi (hộp trong app) rồi gửi lại; Google vào tài khoản đã có thì không hỏi | `caro/online-auth.js` (`askGoogleTerms`), `caro/online.js` |
| Lưu bằng chứng: `user.terms = { v: phiên bản, at: thời điểm ms }`, ghi ngay cùng lúc tạo tài khoản | `server/src/store.js` `createUser`, `server/src/hub/terms.js` |
| Tài khoản cũ / tạo qua Telegram, VK / điều khoản đổi bản mới: `me.terms === false` → app hỏi **một lần mỗi lần mở trang**; Đồng ý → `acceptTerms`; Huỷ → vẫn dùng bình thường, lần mở sau hỏi lại | `caro/online.js` (`askTerms`), `server/src/hub/terms.js` (`on_acceptTerms`) |
| Liên kết Điều khoản ở hộp đăng nhập, trang chủ, Xem thêm, Cài đặt, hộp Tài khoản | `caro/index.html` (`.terms-link`, `href` gán ở `caro/online.js`) |
| Chuỗi giao diện `terms`, `terms_agree`, `terms_need`, `terms_google`, `terms_update`, `srv_terms_required` | `caro/i18n-account.js` + `caro/i18n/<mã>/account.js` (đủ 17 ngôn ngữ đang có) |
| Bài thử | `server/test/terms.test.js`, `caro/tests/e2e/terms.e2e.js`; các bài cũ đăng ký tài khoản đã thêm `terms` |

## 2. Cách đổi điều khoản

1. Sửa nội dung trong `caro/terms.html` (cả 4 ngôn ngữ, cùng số mục).
2. Nếu **ý nghĩa đổi** (không phải chỉ sửa chính tả): đổi `TERMS_VERSION` trong `server/src/terms.js` và `data-version` ở cả 4 `<section>`,
   đổi dòng "Có hiệu lực từ" – mọi tài khoản sẽ được hỏi lại một lần.
3. Tăng `CACHE` trong `caro/sw.js`. Chạy `node --test server/test/terms.test.js`.

## 3. Chưa làm / cố ý để ngoài

- **Cổng tuổi và chính sách tuổi (A2)** – Minh bảo để sau. Hiện điều khoản **không ghi độ tuổi tối thiểu** (cố ý, cùng quyết định
  với A2 để khỏi lệch nhau).
- Điều khoản chưa nêu **pháp nhân vận hành** và **luật áp dụng / nơi giải quyết tranh chấp** – chủ dự án chưa chốt pháp nhân
  (xem mục 2.3 báo cáo pháp lý). Chỉ có câu "không làm mất quyền theo luật bắt buộc".
- Đăng nhập Telegram / VK (tạo tài khoản tự động trong mini app) chưa có ô đồng ý lúc tạo; được hỏi ở lần mở sau (cùng đường với tài khoản cũ).
  Cần quyết định có hỏi **trước** khi tạo hay không.
- Chưa có mục "báo cáo nội dung" (A4), "xuất dữ liệu" (A3) – điều khoản chỉ nhắc báo cáo người chơi và xoá tài khoản như đang có.
- Ngôn ngữ ngoài vi / en / ru / zh xem bản tiếng Anh (cố ý: không để máy dịch văn bản pháp lý).
- Bản cổng CrazyGames / itch tắt đăng nhập; trang `terms.html` có trong gói nhưng không có ô đồng ý (không có tài khoản).

## 4. Việc cho Minh / luật sư

- Luật sư duyệt `terms.html` (mục "Trò chuyện / nội dung người dùng", "Giải đấu, điểm và danh hiệu" – cấm tiền / cá cược, "Không bảo đảm"),
  điền pháp nhân + luật áp dụng, quyết định có cần khoản về trẻ em khi làm A2.
- Quyết định có ép đồng ý trước khi dùng tài khoản cũ (hiện chỉ hỏi, Huỷ vẫn dùng được).
- Có muốn đưa liên kết Điều khoản vào mô tả cửa hàng (Google Play, App Store, @BotFather) khi nộp.
