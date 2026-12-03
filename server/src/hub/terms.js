/*
 * Đồng ý Điều khoản dịch vụ (caro/terms.html, phiên bản ở ../terms.js).
 *  – Tài khoản mới: đăng ký / tạo bằng Google phải gửi kèm `terms` = phiên bản hiện hành (auth.js kiểm bằng needTerms).
 *  – Tài khoản cũ hoặc tạo qua Telegram / VK (host-login.js): meView.terms = false → app hỏi một lần, gửi acceptTerms.
 * Lưu trong hồ sơ tài khoản: terms = { v: phiên bản, at: thời điểm đồng ý (ms) } – bằng chứng đã đồng ý, ghi nhận bản mới nhất.
 */
'use strict';
const { E } = require('../msg.js');
const { TERMS_VERSION } = require('../terms.js');

class Terms {
  /** Lệnh tạo tài khoản mới phải kèm đúng phiên bản điều khoản (chưa đồng ý / phiên bản cũ: báo terms_required). */
  needTerms(v) {
    if (v !== TERMS_VERSION) throw E('terms_required');
  }

  /** Ghi nhận đồng ý (lúc tạo tài khoản hoặc khi được hỏi lại). */
  setTerms(u) {
    u.terms = { v: TERMS_VERSION, at: Date.now() };
    this.store.touch(u);
  }

  on_acceptTerms(conn, { v }) {
    const me = this.requireUser(conn);
    this.needTerms(v);
    this.setTerms(me);
    for (const c of this.byPid.get(conn.pid) || []) c.send({ t: 'me', me: this.meView(conn.pid) });
  }
}

module.exports = { Terms };
