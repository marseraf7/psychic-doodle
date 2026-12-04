# Giao Laplace: kiểm bản cài, trang giới thiệu, video trên máy thật (04/12/2026)

Minh chuyển tệp này cho Laplace. Mỗi mục: việc cần làm → cách đo → điền mẫu báo cáo ở cuối. Ghi rõ máy, hệ điều hành, trình duyệt.

## Chuẩn bị

- Bản cài lấy ở `https://github.com/marseraf7/psychic-doodle/releases/latest` (sau khi Minh chạy workflow "Phát hành" hoặc đẩy tag
  `v1.0.0`). Kiểm mã băm: so với `SHA256SUMS.txt` (`sha256sum <file>` / PowerShell `Get-FileHash <file>`).
- Trang giới thiệu: `https://caroxo.duckdns.org/about.html` (thêm `?lang=en` … để đổi ngôn ngữ).

## 1. Bản cài

| Máy | Việc | Đạt khi |
|---|---|---|
| Android 10+ (2 máy khác hãng nếu có) | Tải `Caro-Android.apk`, cài (cho phép "nguồn không xác định"), mở, chơi 1 ván với máy, 1 ván online | Cài được, không văng; ghi rõ APK có ký hay bản debug (ghi chú trong trang Release) |
| Windows 10/11 | Chạy `Caro-Windows-x64-setup.exe` (bấm "More info → Run anyway" ở SmartScreen), rồi thử `.msi` | Cài + mở được; chụp hộp cảnh báo; gỡ cài sạch |
| macOS (Apple Silicon) | Mở `Caro-macOS-arm64.dmg`, kéo vào Applications, mở bằng chuột phải → Open | Mở được; chụp hộp Gatekeeper; ghi nếu phải vào System Settings → Privacy |
| Ubuntu / Fedora | `chmod +x Caro-Linux-x86_64.AppImage && ./Caro-…`; `sudo apt install ./Caro-Linux-amd64.deb`; `sudo dnf install ./Caro-Linux-x86_64.rpm` | Cả 3 mở được |

Với mỗi bản desktop: chơi 1 ván với máy mức cao nhất (BOAT), đổi ngôn ngữ, đăng nhập, tắt mạng giữa ván rồi bật lại.

## 2. Trang giới thiệu

- Mở ở điện thoại (390px), máy tính 1280px và 1920px; tiếng Việt, Anh, Nga, Trung, Nhật. Chụp màn hình từng khối.
- Nút tải được tô nổi đúng hệ điều hành đang dùng; bấm từng nút tải đúng file.
- Bàn cờ chơi thử: chơi hết 1 ván bằng chạm, 1 ván bằng bàn phím (mũi tên + Enter) trên máy tính.
- Video: phát được trên iPhone Safari, Android Chrome, trong Zalo và Messenger (mở link từ tin nhắn). Ghi thời gian từ bấm đến khi chạy.
- Chia sẻ link `about.html` lên Zalo, Messenger, Facebook, Telegram: ảnh xem trước phải có chữ + logo (ảnh OG).
- Đo Lighthouse (di động): LCP ≤ 2,5 s, CLS ≤ 0,1. Ghi số.

## 3. Việc còn từ báo cáo 03/12

- Chạy ZAP baseline với `https://caroxo.duckdns.org` (sandbox trước không mở được TCP): gửi file báo cáo HTML.
- Đo FCP / DCL trong WebView Zalo / Messenger trên 4G (`?perf=1`).
- Xem lỗi CSP ở console khi mở game trong Telegram / VK / Discord.

## Mẫu báo cáo

```
Máy / HĐH / trình duyệt:
Mục:            (vd. 1 – Windows .exe)
Kết quả:        Đạt / Không đạt
Bước tái hiện:  (nếu không đạt)
Ảnh / video:    (đính kèm)
Số đo:          (nếu có)
```
