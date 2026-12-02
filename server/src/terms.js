/*
 * Điều khoản dịch vụ (caro/terms.html): phiên bản đang có hiệu lực.
 * Đổi chuỗi này MỖI KHI văn bản điều khoản đổi nội dung (không đổi khi chỉ sửa chính tả): mọi tài khoản đã đồng ý bản cũ sẽ
 * được hỏi lại một lần ở lần mở app sau. Phải trùng `data-version` trong caro/terms.html (bài thử server/test/terms.test.js).
 * Định dạng: ngày có hiệu lực YYYY-MM-DD.
 */
'use strict';

const TERMS_VERSION = '2026-12-02';

/** Tài khoản đã đồng ý đúng phiên bản hiện hành? */
const termsOk = (u) => !!(u && u.terms && u.terms.v === TERMS_VERSION);

module.exports = { TERMS_VERSION, termsOk };
