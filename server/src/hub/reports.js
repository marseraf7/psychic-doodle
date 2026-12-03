/*
 * Báo cáo người và NỘI DUNG (A4 – Apple 1.2, Google Play UGC, DSA Điều 16): phía người gửi báo cáo + tra cứu đối tượng bị báo cáo.
 * Phía quản trị viên (hàng đợi, ẩn / khoá, nhật ký, thông báo lý do): reports-admin.js. Lưu trữ: ../store-moderation.js.
 * Giao thức đầy đủ + ví dụ JSON: docs/bao-cao-noi-dung.md.
 *
 *   report { kind?, id?, ref?, reason, note? }   kind mặc định 'user' (id = người bị báo cáo, đường cũ giữ nguyên);
 *     kind khác dùng ref: avatar / bio (id tài khoản chủ), club, tour, otour, image (mã ảnh tour_imgs), study.
 *   → note('reported'). Lỗi: bad_message, too_many_attempts, report_self, report_gone, report_dup, account_suspended (qua requireUser).
 *
 * Bằng chứng: lý do nghiêm trọng (illegal / minor_safety / sexual) thì máy chủ chụp nội dung lúc báo cáo vào report_evidence.
 */
'use strict';
const { E, note } = require('../msg.js');
const { REPORT_REASONS, REPORT_SERIOUS, REPORT_KINDS, cleanText, plainRich, uidOf } = require('./shared.js');

const MAX_NOTE = 300;
const MAX_EVIDENCE_TEXT = 8000; // văn bản chụp làm bằng chứng (tên + mô tả…)
const NOT_PUBLIC_TOUR = ['draft', 'pending', 'rejected', 'removed']; // trạng thái giải trực tuyến không công khai

class Reports {
  /**
   * Đối tượng bị báo cáo → { ref (mã chuẩn), owner (id tài khoản chủ hoặc null), label, text, image: { type, buf } | null }.
   * pub = true: chỉ khi nội dung đang CÔNG KHAI (điều kiện để báo cáo); pub = false: tìm bất kể trạng thái (hàng đợi quản trị).
   * Không có → null.
   */
  modTarget(kind, ref, pub = false) {
    ref = typeof ref === 'string' ? ref.slice(0, 64) : '';
    const S = this.store;
    const owned = (uid) => (uid && S.users.has(uid) ? uid : null);
    switch (kind) {
      case 'user': {
        const u = S.users.get(uidOf(ref) || ref);
        return u ? { ref: u.id, owner: u.id, label: u.name, text: u.bio || '', image: null } : null;
      }
      case 'avatar': {
        const u = S.users.get(ref);
        if (!u || !u.avatar || (pub && u.suspended)) return null;
        const img = this.avatarOf(u.id);
        return { ref: u.id, owner: u.id, label: u.name, text: '', image: img ? { type: img.type, buf: img.buf } : null };
      }
      case 'bio': {
        const u = S.users.get(ref);
        if (!u || !String(u.bio || '').trim() || (pub && u.suspended)) return null;
        return { ref: u.id, owner: u.id, label: u.name, text: u.bio, image: null };
      }
      case 'club': {
        const c = this.clubs.get(ref);
        if (!c || (pub && c.status !== 'approved')) return null;
        return { ref: c.id, owner: owned(c.owner), label: c.name, text: [c.name, c.intro, c.desc].filter(Boolean).join('\n'), image: null };
      }
      case 'tour': {
        const t = this.tours.get(ref);
        if (!t || (pub && (t.access === 'private' || NOT_PUBLIC_TOUR.includes(t.status) || !this.canSeeTour(t, null)))) return null;
        return { ref: t.id, owner: owned(t.creator), label: t.name, text: [t.name, t.desc].filter(Boolean).join('\n'), image: null };
      }
      case 'otour': {
        const t = ref ? this.otGet(ref) : null;
        if (!t || (pub && (t.status === 'draft' || t.removed || !this.otCanSee(t, null)))) return null;
        return { ref: t.id, owner: owned(t.owner), label: t.name, text: [t.name, t.desc].filter(Boolean).join('\n'), image: null };
      }
      case 'image': {
        const m = /^[0-9a-f]{16}$/.test(ref) ? S.modImage(ref) : null; // ảnh nào cũng được phục vụ công khai (/api/timg/<mã>)
        return m ? { ref, owner: owned(m.uid), label: '', text: '', image: { type: m.type, buf: m.buf } } : null;
      }
      case 'study': {
        const s = S.clsGet(ref);
        if (!s || (pub && (s.removed || !['public', 'unlisted'].includes(s.vis)))) return null;
        return { ref: s.id, owner: owned(s.owner), label: s.title, text: [s.title, s.desc].filter(Boolean).join('\n'), image: null };
      }
      default: return null;
    }
  }

  /** Bản chụp làm bằng chứng: ảnh (byte + loại) hoặc văn bản UTF-8 ('text/plain'); không có gì để chụp thì null. */
  modSnapshot(tgt) {
    if (tgt.image) return { type: tgt.image.type, data: tgt.image.buf };
    const text = String(tgt.text || '').slice(0, MAX_EVIDENCE_TEXT);
    return text ? { type: 'text/plain', data: Buffer.from(text, 'utf8') } : null;
  }

  on_report(conn, msg) {
    const me = this.requireUser(conn);
    const rules = [['report:' + me.id, 10]]; // 10 báo cáo / 10 phút / người (như cũ; lần sai cũng tính)
    this.limit(rules);
    this.fail(rules);
    const kind = msg.kind === undefined ? 'user' : msg.kind;
    const { reason } = msg;
    if (!REPORT_KINDS.includes(kind) || !REPORT_REASONS.includes(reason)) throw E('bad_message');
    if (reason === 'cheat' && kind !== 'user') throw E('bad_message'); // gian lận chỉ với người
    const noteText = cleanText(msg.note, MAX_NOTE);
    let ref, target, tgt = null, context = '';
    if (kind === 'user') {
      // Đường cũ: id = người bị báo cáo (pid hoặc id tài khoản); id lạ (khách…) vẫn nhận, chỉ không có tin nhắn đính kèm
      if (typeof msg.id !== 'string') throw E('bad_message');
      const targetUid = uidOf(msg.id) || (this.store.users.has(msg.id) ? msg.id : null);
      if (targetUid === me.id) throw E('report_self');
      ref = targetUid || msg.id.slice(0, 40);
      target = ref;
      tgt = targetUid ? this.modTarget('user', targetUid) : null;
      if (targetUid) {
        context = this.store.listDm(me.id, targetUid, null, 20)
          .map((m) => `[${new Date(m.created).toISOString()}] ${this.store.users.get(m.sender)?.username || m.sender}: ${m.text}`).join('\n');
      }
    } else {
      tgt = typeof msg.ref === 'string' ? this.modTarget(kind, msg.ref, true) : null;
      if (!tgt) throw E('report_gone'); // không có / không công khai
      if (tgt.owner === me.id) throw E('report_self');
      ref = tgt.ref;
      target = tgt.owner || '';
    }
    if (this.store.modHasOpen(me.id, kind, ref)) throw E('report_dup');
    const serious = REPORT_SERIOUS.includes(reason);
    let evidence = null;
    if (serious && tgt) {
      // Người bị báo cáo: chụp tên + tên đăng nhập + giới thiệu (không có ảnh – ảnh đại diện báo cáo riêng bằng kind 'avatar')
      const u = kind === 'user' ? this.store.users.get(tgt.owner) : null;
      evidence = this.modSnapshot(u ? { ...tgt, text: `${u.name} (@${u.username})\n${u.bio || ''}` } : tgt);
    }
    this.store.modAddReport({ reporter: me.id, kind, ref, target, reason, note: noteText, context, evidence });
    if (reason === 'cheat' && kind === 'user' && this.store.users.has(target)) this.fpReport(me.id, target); // hàng chờ soát chơi đẹp (fairplay.js)
    this.notifyAdmins(serious ? plainRich((tgt && tgt.label) || kind, 60) : undefined); // chấm đỏ; lý do nghiêm trọng thì thêm thông báo
    conn.send(note('reported'));
  }
}

module.exports = { Reports, MAX_NOTE };
