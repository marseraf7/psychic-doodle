/*
 * Quản trị viên xử lý báo cáo nội dung (A4 – DSA Điều 17 "lý do gửi người bị xử lý"). Phía người gửi báo cáo: reports.js.
 * Lưu trữ: ../store-moderation.js. Giao thức đầy đủ: docs/bao-cao-noi-dung.md.
 *
 *   adminReports { status?: 'open' | 'all' } → { t: 'adminReports', list }   (nghiêm trọng lên đầu, mới nhất trước, ≤ 200)
 *   adminReportAct { id, action: 'dismiss' | 'hide' | 'suspend' | 'unsuspend', note, status? } → adminReports mới + adminCount
 *   adminModLog {} → { t: 'adminModLog', list }  (50 dòng mới nhất)
 *
 * hide = gỡ nội dung (avatar / bio / club / tour / otour / image / study; kind 'user' không có nội dung để gỡ → dùng suspend).
 * suspend = khoá tài khoản chủ nội dung (u.suspended): đăng nhập bị chặn (account_suspended), mọi phiên bị đăng xuất ngay.
 * hide / suspend bắt buộc có lý do (note) và gửi cho người bị xử lý: note('moderated', { kind, what, reason, action }) + mục "notes"
 * lưu (tour-notes.js, offline thì nhận khi vào lại) + thư (nếu có email đã xác minh).
 * Bằng chứng: dismiss → xoá; hide / suspend → giữ (dọn sau 180 ngày: store-moderation.js modPrune).
 */
'use strict';
const { E, note } = require('../msg.js');
const { REPORT_SERIOUS, cleanText, plainRich, userPid } = require('./shared.js');
const { MAX_NOTE } = require('./reports.js');

const ACTIONS = ['dismiss', 'hide', 'suspend', 'unsuspend'];
const MAX_LIST = 200;
const MAX_PREVIEW_TEXT = 300;
const MAX_PREVIEW_IMAGE = 30 * 1024; // ảnh xem trước nhúng trong tin (dataUrl): lớn hơn thì bỏ
const LOG_LIST = 50;

// Thư báo xử lý (song ngữ Việt + Anh trong cùng một thư: máy chủ chưa lưu ngôn ngữ của người dùng; ngôn ngữ khác dùng tiếng Anh)
const ACTION_EN = { hide: 'Some of your content was removed', suspend: 'Your account was suspended' };
const ACTION_VI = { hide: 'Một nội dung của bạn đã bị gỡ', suspend: 'Tài khoản của bạn đã bị khoá' };
function moderatedMail(u, { kind, what, reason, action }) {
  const item = what ? ` (${what})` : '';
  return {
    subject: 'Caro x Gomoku: ' + ACTION_EN[action] + ' / ' + ACTION_VI[action],
    body: `Hi ${u.name},\n\n${ACTION_EN[action]} (${kind}${item}).\nReason: ${reason}\n\n` +
      'If you disagree you can appeal: reply to this email or write to the contact address on our Terms of Service page.\n\n' +
      `Xin chào ${u.name},\n\n${ACTION_VI[action]} (${kind}${item}).\nLý do: ${reason}\n\n` +
      'Nếu không đồng ý, bạn có thể phản đối: trả lời thư này hoặc gửi thư tới hòm thư liên hệ ghi trong trang Điều khoản dịch vụ.',
  };
}

const person = (u) => ({ id: u ? u.id : '', name: u ? u.name : '?', username: u ? u.username : '' });

class ReportsAdmin {
  // ------------------------------------------------------------ Hàng đợi
  /** Một báo cáo → dạng gửi cho quản trị viên (xem docs/bao-cao-noi-dung.md). */
  reportView(r) {
    const kind = r.kind || 'user';
    const ref = r.ref || r.target;
    const tgt = this.modTarget(kind, ref, false);
    const owner = this.store.users.get(r.target) || (tgt && this.store.users.get(tgt.owner)) || null;
    const serious = REPORT_SERIOUS.includes(r.reason);
    // Xem trước: bằng chứng chụp lúc báo cáo (nếu có) trước, rồi tới nội dung hiện tại
    const ev = serious ? this.store.modEvidence(r.id) : null;
    const preview = {};
    let text = ev && ev.type === 'text/plain' ? ev.buf.toString('utf8') : tgt ? tgt.text : '';
    if (!text && kind === 'user') text = String(r.context || '').split('\n').slice(-3).join(' ');
    if (text) preview.text = plainRich(text, MAX_PREVIEW_TEXT);
    const img = ev && ev.type !== 'text/plain' ? { type: ev.type, buf: ev.buf } : tgt && tgt.image;
    if (img && (serious || kind === 'avatar' || kind === 'image') && img.buf.length <= MAX_PREVIEW_IMAGE) {
      preview.image = `data:${img.type};base64,${img.buf.toString('base64')}`;
    }
    const out = {
      id: r.id, kind, ref, reason: r.reason, note: r.note || '', created: r.created, status: r.status || 'open', serious,
      reporter: r.reporter === 'system' ? { id: '', name: 'system', username: 'system' } : person(this.store.users.get(r.reporter)), // 'system': gắn cờ tự động (money-flag.js)
      target: {
        label: tgt ? tgt.label : '', ownerId: owner ? owner.id : '', ownerName: owner ? owner.name : '', ownerUsername: owner ? owner.username : '',
        suspended: !!(owner && owner.suspended), gone: !tgt,
      },
      preview,
    };
    if (out.status !== 'open') {
      const by = this.store.users.get(r.resolved_by);
      out.resolved = { at: r.resolved_at, by: by ? by.username : '', action: r.action || out.status };
    }
    return out;
  }

  adminReportsMsg(status) {
    return { t: 'adminReports', list: this.store.modReports(status, MAX_LIST).map((r) => this.reportView(r)) };
  }

  on_adminReports(conn, { status } = {}) {
    this.requireAdmin(conn);
    conn.send(this.adminReportsMsg(status === 'all' ? 'all' : 'open'));
  }

  on_adminModLog(conn) {
    this.requireAdmin(conn);
    const U = this.store.users;
    conn.send({
      t: 'adminModLog',
      list: this.store.modLogList(LOG_LIST).map((l) => ({
        id: l.id, at: l.at, action: l.action, kind: l.kind, ref: l.ref, reason: l.reason, reportId: l.report_id,
        admin: person(U.get(l.admin)), target: l.target_uid ? person(U.get(l.target_uid)) : null,
      })),
    });
  }

  // ------------------------------------------------------------ Xử lý
  on_adminReportAct(conn, { id, action, note: reasonRaw, status } = {}) {
    const admin = this.requireAdmin(conn);
    const r = Number.isInteger(id) ? this.store.modReport(id) : null;
    if (!r) throw E('review_gone');
    if (!ACTIONS.includes(action)) throw E('bad_message');
    const reason = cleanText(reasonRaw, MAX_NOTE);
    if ((action === 'hide' || action === 'suspend') && !reason) throw E('bad_message'); // DSA Điều 17: phải có lý do gửi người bị xử lý
    const open = (r.status || 'open') === 'open';
    if ((action === 'dismiss' || action === 'hide') && !open) throw E('review_gone');
    const kind = r.kind || 'user';
    const ref = r.ref || r.target;
    const ownerUid = this.store.users.has(r.target) ? r.target : null; // r.target = chủ nội dung (kind 'user': người bị báo cáo)
    const now = Date.now();
    let removed = null; // nhãn nội dung vừa gỡ (cho thông báo)

    if (action === 'dismiss') {
      this.store.modResolve(r.id, 'dismissed', admin.id, 'dismiss', now);
      this.store.modEvidenceDrop(r.id);
    } else if (action === 'hide') {
      if (kind === 'user') throw E('bad_message');
      const tgt = this.modTarget(kind, ref, false);
      if (!tgt) throw E('report_gone');
      this.modHide(kind, tgt, admin.id, reason, now);
      removed = tgt.label;
      this.store.modResolve(r.id, 'actioned', admin.id, 'hide', now);
      this.store.modResolveSame(kind, ref, r.id, 'actioned', admin.id, 'hide', now); // báo cáo khác cùng nội dung → xong theo
      if (ownerUid) this.modNotify(ownerUid, { kind, what: ['avatar', 'bio', 'image'].includes(kind) ? '' : plainRich(removed, 60), reason, action: 'hide' });
    } else {
      const u = ownerUid && this.store.users.get(ownerUid);
      if (!u) throw E('player_not_found');
      if (u.id === admin.id || this.isAdmin(u.id)) throw E('admin_cannot_suspend');
      if (action === 'suspend') {
        this.modSuspend(u, admin.id, reason, now);
        if (open) {
          this.store.modResolve(r.id, 'actioned', admin.id, 'suspend', now);
          this.store.modResolveSame(kind, ref, r.id, 'actioned', admin.id, 'suspend', now);
        }
      } else {
        if (!u.suspended) throw E('bad_message');
        delete u.suspended;
        this.store.touch(u);
        this.ratingsChanged();
      }
    }
    this.store.modLog({ at: now, admin: admin.id, action, kind, ref, targetUid: ownerUid || '', reason, reportId: r.id });
    this.notifyAdmins(); // cập nhật số báo cáo đang mở cho mọi quản trị viên
    conn.send(this.adminReportsMsg(status === 'all' ? 'all' : 'open'));
  }

  /** Gỡ nội dung theo loại (tgt: kết quả modTarget). */
  modHide(kind, tgt, adminUid, reason, now) {
    const meta = { at: now, by: adminUid, reason };
    switch (kind) {
      case 'avatar': {
        const u = this.store.users.get(tgt.ref);
        this.avatarDb().drop(u.id);
        delete u.avatar;
        this.avatarChanged(u);
        break;
      }
      case 'bio': {
        const u = this.store.users.get(tgt.ref);
        u.bio = '';
        this.store.touch(u);
        this.send(userPid(u.id), { t: 'bioSaved', bio: '' });
        break;
      }
      case 'club': {
        const c = this.clubs.get(tgt.ref);
        c.status = 'removed'; // mọi nơi liệt kê / mở CLB công khai chỉ nhận 'approved'; chủ CLB vẫn thấy + đọc lý do (reviewNote)
        c.reviewNote = reason;
        c.reviewedAt = now;
        c.removed = meta;
        this.saveClub(c);
        this.pushClub(c);
        break;
      }
      case 'tour': {
        const t = this.tours.get(tgt.ref);
        // Giải chưa xong thì huỷ an toàn như khi ban tổ chức huỷ (báo người chơi, ván dở không tính vào giải), rồi đánh dấu gỡ
        if (['pending', 'scheduled', 'running'].includes(t.status)) this.cancelTour(t, 'removed');
        t.status = 'removed';
        t.reviewNote = reason;
        t.removed = meta;
        this.saveTour(t);
        this.pushTour(t);
        break;
      }
      case 'otour': {
        const t = this.otGet(tgt.ref);
        t.access = 'private'; // khỏi danh sách / link công khai; on_otEdit giữ riêng tư khi có t.removed
        t.removed = meta;
        this.otSave(t);
        break;
      }
      case 'image':
        this.store.modImageDrop(tgt.ref); // ảnh trong mô tả thành 404
        break;
      case 'study': {
        const s = this.store.clsGet(tgt.ref);
        s.vis = 'private';
        s.removed = meta; // on_clsMeta giữ riêng tư khi có s.removed
        this.clsSave(s, { k: 'meta', title: s.title, desc: s.desc, vis: s.vis });
        break;
      }
      default: throw E('bad_message');
    }
  }

  /** Khoá tài khoản: cờ trong hồ sơ, đăng xuất mọi phiên + kết nối ngay, báo lý do. */
  modSuspend(u, adminUid, reason, now) {
    u.suspended = { at: now, reason, by: adminUid };
    this.store.touch(u);
    this.modNotify(u.id, { kind: 'account', what: '', reason, action: 'suspend' }); // báo TRƯỚC khi đá ra (đang online thì nhận ngay)
    this.store.dropOtherSessions(u.id, null); // xoá mọi phiên (mã băm rỗng không khớp phiên nào)
    const pid = userPid(u.id);
    const conns = [...(this.byPid.get(pid) || [])];
    for (const c of conns) {
      c.token = null;
      c.send({ t: 'loggedOut', reason: 'suspended', args: { reason } });
      this.detach(c);
    }
    if (conns.length) this.wentOffline(pid); // rời hàng chờ / phòng như mất kết nối; xử thua theo luật thường
    this.ratingsChanged(); // bỏ khỏi bảng xếp hạng
  }

  /** Thông báo lý do cho người bị xử lý (DSA Điều 17): mục lưu (offline thì nhận khi vào lại) + toast nếu đang online + thư. */
  modNotify(uid, { kind, what, reason, action }) {
    const u = this.store.users.get(uid);
    if (!u) return;
    const args = { kind, what, reason, action };
    this.pushNote(uid, { k: 'moderated', ...args });
    if (this.isOnline(userPid(uid))) this.send(userPid(uid), note('moderated', args));
    if (u.email && this.sendMail) {
      const m = moderatedMail(u, args);
      Promise.resolve().then(() => this.sendMail(u.email, m.subject, m.body)).catch(() => {});
    }
  }
}

module.exports = { ReportsAdmin };
