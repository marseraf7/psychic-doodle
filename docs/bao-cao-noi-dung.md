# Báo cáo + xử lý nội dung cấp nền tảng (A4)

Mục A4 trong `docs/phap-ly-tuan-thu-02-12-2026.md` (Apple App Store 1.2, Google Play UGC, DSA Điều 16 + 17).
Tài liệu giao thức cho **client** (`caro/`): mọi tin WebSocket, mã lỗi, thông báo. Phía máy chủ: `server/src/hub/reports.js`
(người gửi báo cáo), `hub/reports-admin.js` (quản trị viên), `server/src/store-moderation.js` (bảng + truy vấn),
bài thử `server/test/reports.test.js`.

Tên tin, trường, mã lỗi dưới đây là **chốt**: client dùng đúng như viết. Chuỗi giao diện (4 ngôn ngữ vi / en / ru / zh) là việc
của client; máy chủ chỉ gửi mã + tham số (`code` + `args`, khoá dịch `srv_<code>`), chữ tiếng Việt kèm theo chỉ là dự phòng.

## 1. Báo cáo (mọi người dùng có tài khoản)

### Tin `report` (client → máy chủ)

```json
{ "t": "report", "kind": "club", "ref": "a1b2c3d4e5", "reason": "illegal", "note": "Mô tả dẫn tới trang cờ bạc" }
```

| Trường | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `kind` | không | Loại đối tượng, mặc định `"user"` (xem bảng dưới) |
| `id` | chỉ kind `user` | Người bị báo cáo: id tài khoản hoặc pid `u_<id>` (đường cũ, giữ nguyên) |
| `ref` | mọi kind trừ `user` | Mã đối tượng (xem bảng dưới); phải là chuỗi |
| `reason` | có | Một trong `spam`, `abuse`, `cheat`, `other`, `illegal`, `minor_safety`, `sexual` |
| `note` | không | Ghi chú tự do, ≤ 300 ký tự (máy chủ cắt, bỏ ký tự điều khiển) |

Thành công: máy chủ trả `{ "t": "toast", "code": "reported", "args": {}, "msg": "…" }` (như cũ).

### `kind` / `ref` / điều kiện

| `kind` | `ref` | Điều kiện để báo cáo được | Chủ nội dung |
| --- | --- | --- | --- |
| `user` | (dùng `id`) | Người bất kỳ. Id lạ (khách trong phòng…) vẫn nhận, chỉ không đính kèm tin nhắn. Vẫn đính kèm 20 tin nhắn gần nhất giữa hai người; `cheat` vẫn đẩy vào hàng chờ soát chơi đẹp | người đó |
| `avatar` | id tài khoản chủ ảnh | Tài khoản có ảnh đại diện, chưa bị khoá | tài khoản đó |
| `bio` | id tài khoản | Giới thiệu bản thân không rỗng, chưa bị khoá | tài khoản đó |
| `club` | id CLB | CLB đã duyệt (`status: approved`) | chủ CLB |
| `tour` | id giải trực tuyến | Công khai: không `private`, không nháp / chờ duyệt / bị từ chối / đã gỡ, người ngoài xem được (giải `link` được, giải riêng của CLB thì không) | người tạo giải (giải hệ thống: không có) |
| `otour` | id giải offline | Không phải nháp, `access` là `public` hoặc `link` (người ngoài xem được), chưa bị gỡ | chủ giải |
| `image` | mã ảnh (16 ký tự hex, ảnh trong mô tả `![…](timg:<mã>)`, `/api/timg/<mã>`) | Ảnh còn tồn tại | người tải ảnh lên |
| `study` | id bài nghiên cứu | `vis` là `public` hoặc `unlisted`, chưa bị gỡ | chủ bài |

`cheat` chỉ hợp lệ với `kind: "user"`; các kind khác gửi `cheat` → `bad_message`.

### Giới hạn

- Như cũ: 10 lần gửi / 10 phút / người (**mọi** lần gửi tính, kể cả lỗi). Lần thứ 11 → `too_many_attempts`.
- Một người chỉ có **một** báo cáo **đang mở** cho cùng `(kind, ref)`; lần hai → `report_dup` (xử lý xong thì báo cáo lại được).
- Không báo cáo chính mình hoặc nội dung của mình → `report_self`.
- Đối tượng không tồn tại / không công khai (hoặc `ref` không phải chuỗi) → `report_gone`.
- Khách → `need_account`. Tài khoản đã bị khoá → `account_suspended` (thực tế không còn kết nối).

### Ví dụ

```json
{ "t": "report", "id": "u_5f3a9c…", "reason": "abuse" }                         // người (đường cũ)
{ "t": "report", "kind": "avatar", "ref": "5f3a9c…", "reason": "sexual" }       // ảnh đại diện (ref = id tài khoản, không có "u_")
{ "t": "report", "kind": "bio", "ref": "5f3a9c…", "reason": "spam", "note": "link quảng cáo" }
{ "t": "report", "kind": "image", "ref": "0123456789abcdef", "reason": "minor_safety" }
{ "t": "report", "kind": "study", "ref": "0123456789ab", "reason": "other", "note": "…" }
```

Gợi ý giao diện: lý do `illegal`, `minor_safety`, `sexual` là **nghiêm trọng** (máy chủ chụp bằng chứng, quản trị viên thấy ở
đầu hàng đợi) – nên ghi rõ trong hộp chọn; thêm ô ghi chú ≤ 300 ký tự. Nút báo cáo cần có ở: hồ sơ người chơi (kind `user`, `avatar`,
`bio`), trang CLB, trang giải (trực tuyến + offline), ảnh trong mô tả (kind `image`), bài nghiên cứu.

## 2. Bằng chứng (chỉ cho lý do nghiêm trọng)

Khi `reason` ∈ {`illegal`, `minor_safety`, `sexual`}, **lúc báo cáo** máy chủ chụp lại nội dung vào bảng `report_evidence`:

| Kind | Nội dung chụp |
| --- | --- |
| `avatar`, `image` | ảnh (byte + loại `image/png` / `image/jpeg` / `image/webp`) |
| `bio` | văn bản giới thiệu (UTF-8, `text/plain`) |
| `club`, `tour`, `otour`, `study` | tên + mô tả (UTF-8, `text/plain`, ≤ 8000 ký tự) |
| `user` | tên hiển thị + `@tên đăng nhập` + giới thiệu |

Vòng đời:

- **Bỏ qua (`dismiss`)** → xoá bằng chứng của báo cáo đó.
- **Gỡ (`hide`) / khoá (`suspend`)** → **giữ** (nghĩa vụ báo cáo cho cơ quan chức năng), kể cả báo cáo tự "xong theo".
- Tự dọn sau **180 ngày** (chung nhịp với dọn phiên đăng nhập: `hub.sweep` → `store.modPrune`, mỗi ngày một lần).
- **Không** nằm trong bản xuất dữ liệu cá nhân (`exportData`) của người bị báo cáo, cũng không nằm trong bản xuất của người gửi.
- `deleteUser` **không** xoá bằng chứng. Người gửi xoá tài khoản: báo cáo có bằng chứng được giữ nhưng bỏ danh tính người gửi
  (`reporter` rỗng); báo cáo không có bằng chứng bị xoá như trước. Xoá tài khoản của người bị báo cáo: báo cáo + bằng chứng giữ.
- Chủ nội dung không thấy báo cáo / bằng chứng. Quản trị viên xem bản chụp trong `preview` của `adminReports` (kể cả sau khi đã gỡ).

## 3. Quản trị viên

Mọi tin dưới đây chỉ dành cho quản trị viên (`meView.admin === true`); người khác → `admin_only`, khách → `need_account`.
Số báo cáo đang mở được cộng vào `adminCount` (`{ "t": "adminCount", "n": 3 }`) cùng số CLB / giải chờ duyệt: gửi khi vào
(`welcome`) và mỗi lần có báo cáo mới / xử lý xong. Báo cáo **nghiêm trọng** mới còn kèm toast `admin_new_item` (`args.name` = tên nội dung).

### `adminReports` – hàng đợi

```json
{ "t": "adminReports", "status": "open" }
```

`status`: `"open"` (mặc định, chỉ báo cáo đang mở) hoặc `"all"` (kèm đã xử lý; đang mở trước). Trả (tối đa 200):

```json
{ "t": "adminReports", "list": [
  { "id": 41, "kind": "avatar", "ref": "5f3a9c…", "reason": "sexual", "note": "ảnh phản cảm", "created": 1796250000000,
    "status": "open", "serious": true,
    "reporter": { "id": "9a8b…", "name": "Lan", "username": "lan" },
    "target": { "label": "Minh", "ownerId": "5f3a9c…", "ownerName": "Minh", "ownerUsername": "minh", "suspended": false, "gone": false },
    "preview": { "text": "…≤ 300 ký tự…", "image": "data:image/png;base64,…" } },
  { "id": 40, "kind": "club", "ref": "a1b2c3d4e5", "reason": "spam", "note": "", "created": 1796249000000, "status": "dismissed", "serious": false,
    "reporter": { "id": "…", "name": "…", "username": "…" },
    "target": { "label": "CLB Quảng Cáo", "ownerId": "…", "ownerName": "…", "ownerUsername": "…", "suspended": false, "gone": false },
    "preview": { "text": "CLB Quảng Cáo …" },
    "resolved": { "at": 1796251000000, "by": "boss", "action": "dismiss" } }
] }
```

- Thứ tự: đang mở trước; trong đó **nghiêm trọng** (`illegal` / `minor_safety` / `sexual`) lên đầu; rồi mới nhất trước.
- `kind` / `ref`: như lúc báo cáo (báo cáo người cũ: `kind: "user"`, `ref` = id người bị báo cáo, có thể là id khách).
- `target.label`: tên người / CLB / giải / bài ("" với `image`); `gone: true` nếu nội dung không còn (đã xoá / đã gỡ khỏi chỗ tìm được).
  `ownerId` rỗng nếu không có chủ (giải hệ thống, id khách). `suspended`: chủ đang bị khoá (để hiện nút **Mở khoá**).
- `preview.text`: ≤ 300 ký tự, đã bỏ định dạng. Với kind `user`: vài dòng cuối của tin nhắn đính kèm. Báo cáo nghiêm trọng ưu tiên
  **bản chụp lúc báo cáo**, nên vẫn xem được dù nội dung đã sửa / gỡ.
- `preview.image`: data URL ≤ 30 KB, **chỉ** khi báo cáo nghiêm trọng hoặc kind `avatar` / `image`; ảnh lớn hơn thì bỏ trường này.
- `resolved` chỉ có khi `status` ≠ `open`: `by` = tên đăng nhập quản trị viên; `action` ∈ `dismiss`, `hide`, `suspend`.
- `status`: `open` | `dismissed` | `actioned`.

### `adminReportAct` – xử lý

```json
{ "t": "adminReportAct", "id": 41, "action": "hide", "note": "Ảnh đại diện phản cảm, vi phạm Điều khoản mục 4", "status": "open" }
```

| `action` | Việc | Điều kiện |
| --- | --- | --- |
| `dismiss` | Báo cáo → `dismissed`, xoá bằng chứng | báo cáo đang mở |
| `hide` | Gỡ nội dung (bảng dưới), báo cáo → `actioned`; các báo cáo **đang mở khác** cùng `(kind, ref)` tự `actioned`; thông báo cho chủ | đang mở; `note` bắt buộc; không dùng với kind `user` (dùng `suspend`) |
| `suspend` | Khoá tài khoản chủ nội dung; báo cáo (và báo cáo đang mở cùng `(kind, ref)`) → `actioned`; thông báo cho chủ | `note` bắt buộc; được dùng cả khi báo cáo đã `actioned` (khoá thêm sau khi gỡ) |
| `unsuspend` | Mở khoá tài khoản chủ nội dung (bỏ cờ). Không đổi trạng thái báo cáo | chủ đang bị khoá, không thì `bad_message` |

- `note`: lý do **gửi cho người bị xử lý** (≤ 300 ký tự). Bắt buộc (không rỗng) với `hide` / `suspend` – DSA Điều 17; rỗng → `bad_message`.
- `status` (tuỳ chọn): `"open"` (mặc định) hoặc `"all"` – danh sách trả lại theo trạng thái nào.
- Kết quả: gửi lại `adminReports` mới (cùng dạng như trên) và `adminCount` mới cho mọi quản trị viên.
- Mọi hành động (kể cả `dismiss`, `unsuspend`) ghi vào nhật ký (mục dưới).
- `id` không phải số nguyên / không có báo cáo / báo cáo đã xử lý mà `dismiss`, `hide` lại → `review_gone`. Hành động lạ → `bad_message`.
  Nội dung đã tự biến mất khi `hide` → `report_gone` (hãy `dismiss`). Chủ không còn tài khoản khi `suspend` → `player_not_found`.
  Khoá quản trị viên (kể cả chính mình) → `admin_cannot_suspend`.

**`hide` làm gì theo `kind`:**

| Kind | Hiệu ứng | Client thấy gì |
| --- | --- | --- |
| `avatar` | xoá ảnh đại diện | `me.av` về 0 (tin `me`), `/api/avatar/<id>` → 404 |
| `bio` | xoá giới thiệu | `{ "t": "bioSaved", "bio": "" }` tới chủ; hồ sơ `bio: ""` |
| `club` | `status: "removed"` (`reviewNote` = lý do) | biến mất khỏi `clubList.clubs`, `clubList.mine` của thành viên, `clubGet` → `club_not_found`, sitemap / link xem trước. **Chủ CLB** vẫn thấy CLB với `status: "removed"` + `reviewNote` |
| `tour` | giải chưa xong thì huỷ an toàn như ban tổ chức huỷ (người chơi nhận `tour_cancelled`), rồi `status: "removed"` (`reviewNote` = lý do) | biến mất khỏi `tourList`, `tourGet` → `tour_not_found`. **Chủ giải** (và quản trị viên) vẫn thấy với `status: "removed"` |
| `otour` | `access: "private"`, đánh dấu đã gỡ; chủ **không** đưa lại công khai được (`otEdit` giữ `private`) | biến mất khỏi `otList.recent`, người ngoài mở → `ot_not_found`. Chủ thấy `access: "private"` |
| `image` | xoá ảnh khỏi kho | `/api/timg/<mã>` → 404, ảnh trong mô tả hiện lỗi tải ảnh |
| `study` | `vis: "private"`, đánh dấu đã gỡ; chủ không đưa lại công khai được (`clsMeta` giữ `private`) | biến mất khỏi `clsList.pub`, người ngoài mở → lỗi `cls_not_found`; chủ thấy `vis: "private"` |

**`suspend` làm gì:** `u.suspended = { at, reason, by }` trong hồ sơ; mọi phiên đăng nhập của tài khoản bị xoá và mọi kết nối đang mở bị
đăng xuất ngay (mục 4); không đăng nhập được bằng mật khẩu, Google, Telegram / VK / CrazyGames, đặt lại mật khẩu, phiên cũ (token);
ẩn khỏi bảng xếp hạng, tìm kiếm người chơi (`userSearch`) và trang hồ sơ (người thường nhận `player_not_found`; quản trị viên vẫn xem).
Người dùng bị khoá muốn xoá tài khoản: liên hệ qua thư (ngoài phạm vi máy chủ).

### `adminModLog` – nhật ký

```json
{ "t": "adminModLog" }
```
```json
{ "t": "adminModLog", "list": [
  { "id": 12, "at": 1796251000000, "action": "hide", "kind": "avatar", "ref": "5f3a9c…", "reason": "Ảnh phản cảm", "reportId": 41,
    "admin": { "id": "…", "name": "Sếp", "username": "boss" },
    "target": { "id": "5f3a9c…", "name": "Minh", "username": "minh" } }
] }
```

50 dòng mới nhất. `action`: `dismiss` | `hide` | `suspend` | `unsuspend`. `target` là `null` nếu không có chủ (id khách, giải hệ thống).
Nhật ký giữ 12 tháng (tự dọn cùng nhịp với bằng chứng).

## 4. Thông báo cho người bị xử lý (DSA Điều 17)

`hide` và `suspend` gửi cho chủ nội dung (không gửi cho `dismiss` / `unsuspend`). Máy chủ chỉ gửi **mã + tham số**; client dịch.
Tham số `args`:

| Trường | Giá trị |
| --- | --- |
| `action` | `hide` hoặc `suspend` |
| `kind` | `avatar`, `bio`, `club`, `tour`, `otour`, `image`, `study` (với `hide`) hoặc `account` (với `suspend`) |
| `what` | nhãn ngắn của nội dung bị gỡ: tên CLB / giải / bài (≤ 60 ký tự); rỗng với `avatar`, `bio`, `image`, `account` (client tự dịch theo `kind`) |
| `reason` | lý do quản trị viên nhập (≤ 300 ký tự) |

Ba kênh (client nên hiện ít nhất kênh 1 + 2, kèm dòng cố định **"Để phản đối: gửi thư tới hòm thư liên hệ"** – chuỗi do client thêm):

1. **Toast** (chỉ khi đang online): `{ "t": "toast", "code": "moderated", "args": { "kind": "club", "what": "CLB Quảng Cáo", "reason": "…", "action": "hide" }, "msg": "…" }`.
   Khoá dịch `srv_moderated`.
2. **Mục lưu** (chuông thông báo `topbar-inbox.js`; offline thì giữ tới lần vào sau, tối đa 30 mục): `{ "t": "notes", "items": [ { "k": "moderated", "kind": "club", "what": "CLB Quảng Cáo", "reason": "…", "action": "hide", "at": 1796251000000 } ] }`.
   Online nhận ngay, offline nhận trong lần `welcome` kế tiếp (`deliverNotes`).
3. **Thư** (nếu tài khoản có email đã xác minh và máy chủ có SMTP): thư song ngữ Việt + Anh (máy chủ chưa lưu ngôn ngữ người dùng) nêu hành động, loại nội dung, lý do và cách phản đối.

Khi **bị khoá** còn có (người đang online): `{ "t": "loggedOut", "reason": "suspended", "args": { "reason": "…" } }` trên mọi kết nối của tài khoản
(client xoá token, quay về khách, hiện lý do). Các kết nối này không còn gắn với tài khoản (tin kế tiếp có thể nhận `no_hello` cho tới khi gửi lại `hello`).

`meView` có thêm `suspended: false` (tài khoản bị khoá không đăng nhập được nên luôn `false`; cờ thật không lộ cho ai).

## 5. Đăng nhập khi bị khoá

| Đường vào | Kết quả |
| --- | --- |
| `login` (đúng mật khẩu) | `{ "t": "error", "code": "account_suspended", "args": { "reason": "…" }, "msg": "…", "ctx": "login" }` (sai mật khẩu vẫn là `bad_login`, không lộ cờ) |
| `google`, `hostLogin` (Telegram / VK / CrazyGames) | cùng lỗi `account_suspended` (`hostLogin` mode `auto` im lặng: `hostState` = `failed`) |
| `reset` (đặt lại mật khẩu, có mã đúng) | `account_suspended`, mật khẩu **không** đổi |
| `hello` kèm token cũ | phiên bị xoá, gửi `error` `account_suspended` (`ctx: "hello"`), rồi vào như **khách** (`welcome` với `me.guest: true`) |

Client: gặp `account_suspended` thì hiện hộp thông báo (`CaroConfirm.info`) với `args.reason` + cách liên hệ, không thử lại.

## 6. Mã lỗi mới (khoá dịch `srv_<mã>`, 4 ngôn ngữ vi / en / ru / zh)

| Mã | Khi nào | `args` | VI dự phòng (msg.js) |
| --- | --- | --- | --- |
| `report_dup` | còn báo cáo đang mở cho cùng (kind, ref) | – | Bạn đã báo cáo nội dung này và báo cáo còn đang được xem xét |
| `report_self` | báo cáo chính mình / nội dung của mình | – | Không thể báo cáo chính mình hoặc nội dung của mình |
| `report_gone` | đối tượng không tồn tại / không công khai | – | Nội dung này không còn hoặc không còn công khai |
| `account_suspended` | đăng nhập / dùng tài khoản bị khoá | `{ reason }` | Tài khoản đã bị khoá. Lý do: {reason} |
| `admin_cannot_suspend` | khoá quản trị viên (kể cả chính mình) | – | Không khoá được tài khoản quản trị (kể cả chính bạn) |
| `moderated` (toast, không phải lỗi) | thông báo xử lý (mục 4) | `{ kind, what, reason, action }` | Nội dung hoặc tài khoản của bạn đã bị xử lý: {reason} |

Mã cũ dùng lại: `bad_message`, `too_many_attempts`, `need_account`, `admin_only`, `review_gone`, `player_not_found`, `reported` (toast).

## 7. Cột / bảng CSDL (cho người bảo trì)

- `reports`: thêm `kind` (mặc định `user`), `ref`, `note`, `status` (mặc định `open`: `open` | `dismissed` | `actioned`), `resolved_at`, `resolved_by`, `action`
  (ALTER TABLE có kiểm tra trong `store-schema.js`). `target` = chủ nội dung. Báo cáo cũ đọc ra `kind user`, `status open` (nên hàng đợi lúc đầu có cả báo cáo người cũ chưa xử lý).
- `report_evidence (report_id PK, type, data BLOB, at)`; `moderation_log (id, at, admin, action, kind, ref, target_uid, reason, report_id)`.
- Bản xuất dữ liệu của **người gửi** (`reportsFiled`) có thêm `kind`, `note`, `status`, `resolvedAt` (và `contentId` với CLB / giải / ảnh / bài); không có `ref` của người khác, không có bằng chứng.
- Không có thay đổi nào trong `caro/` ở đợt này – client làm theo tài liệu này (nhớ tăng `CACHE` trong `caro/sw.js`, thêm chuỗi dịch đủ 4 ngôn ngữ, cập nhật `caro/terms.html` / `privacy.html` mô tả việc giữ bằng chứng 180 ngày và nhật ký 12 tháng).

## 8. Gắn cờ tự động từ khoá cá cược / tiền thật (A10)

Điều khoản cấm cá cược và tiền thật. Khi lưu **tên + mô tả** CLB, giải trực tuyến, giải offline, bài nghiên cứu hoặc **giới thiệu bản thân**,
máy chủ dò từ khoá (`moneyHits` trong `server/src/moderation.js`: vi / en / ru / zh, có cả dạng không dấu) – **không chặn lưu**
(từ khoá dễ khớp nhầm) mà tạo một báo cáo tự động vào hàng đợi quản trị (`server/src/hub/money-flag.js`):

- Người gửi (`reporter`) là `'system'` (adminReports trả `reporter: { id: '', name: 'system', username: 'system' }`), `reason` = `other`,
  `note` = `auto: money keyword: <cụm tìm thấy>`. Không thông báo cho ai ngoài chấm đỏ của quản trị viên; xử lý như báo cáo thường (bỏ qua / gỡ / khoá).
- Không lặp: không tạo thêm khi còn báo cáo tự động đang mở cho cùng (kind, ref), hoặc đã từng có báo cáo tự động cùng ghi chú
  (quản trị đã bỏ qua thì sửa lại cùng nội dung không bị gắn cờ nữa; thêm từ khoá mới thì gắn lại).
- Chữ "giải thưởng / prize / buy-in / bounty" cố ý KHÔNG nằm trong danh sách (mẫu giải của app dùng các chữ này); chỉ cụm đặc trưng của cá cược
  ("nhà cái", "cá cược", "casino", "real money", "казино", "赌博"…). Danh sách do chủ dự án / luật sư chỉnh trong `moderation.js`; bài thử `server/test/money-flag.test.js`.
- Báo cáo thuộc `study` / `bio` / `club` / `tour` / `otour` – cùng `modTarget` với báo cáo của người dùng, nên hành động gỡ / khoá dùng lại nguyên đường cũ.
