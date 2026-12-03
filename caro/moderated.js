/*
 * Người dùng bị xử lý nội dung / tài khoản (A4, DSA Điều 17: nói rõ bị gỡ cái gì, lý do, hành động, cách phản đối).
 * Giao thức: docs/bao-cao-noi-dung.md mục 4 + 5. Máy chủ chỉ gửi mã + tham số, chữ dựng ở đây (4 ngôn ngữ, i18n-account.js).
 *
 *   CaroModerated.show({ action, kind, what, reason }) – hộp thông báo: "một nội dung của bạn đã bị gỡ: <loại: tên>" /
 *                                    "tài khoản bị tạm khoá" + lý do của quản trị viên + liên kết phản đối (contact.html#appeal).
 *                                    Cùng một thông báo tới hai kênh (toast + mục lưu 'notes', hoặc toast + loggedOut) chỉ hiện một lần.
 *   CaroModerated.blocked(m)         – đăng nhập / phiên cũ của tài khoản bị khoá (lỗi account_suspended): hiện lý do + liên kết
 *                                    ngay trong hộp đăng nhập, không có hộp đó thì dùng hộp thông báo.
 *   CaroModerated.loggedOut(args)    – tin loggedOut { reason: 'suspended' }: đang dùng thì bị khoá, về làm khách + báo.
 *   CaroModerated.appealUrl()        – liên kết trang Liên hệ, đoạn "Phản đối một quyết định" theo ngôn ngữ đang dùng.
 *   CaroModerated.text(args)         – chữ của thông báo (mục Thông báo của thanh trên dùng lại: topbar-inbox.js).
 */
(function () {
  'use strict';
  const N = window.CaroOnline;
  if (!N) return;
  const T = (k, a) => window.I18N.t(k, a);
  const $ = (id) => document.getElementById(id);
  const KINDS = ['avatar', 'bio', 'club', 'tour', 'otour', 'image', 'study', 'account'];
  const DEDUPE_MS = 60000;
  const shown = new Map(); // khoá thông báo → thời điểm hiện gần nhất

  /** Trang Liên hệ (cùng thư mục / máy chủ như Điều khoản), đoạn phản đối: #appeal (vi), #appeal-en / -ru / -zh (ngôn ngữ khác dùng en). */
  function appealUrl() {
    const l = String(document.documentElement.lang || 'vi').split('-')[0];
    const anchor = l === 'vi' ? 'appeal' : ['en', 'ru', 'zh'].includes(l) ? 'appeal-' + l : 'appeal-en';
    return (N.contactUrl || 'contact.html') + '#' + anchor;
  }
  const link = () => ({ href: appealUrl(), label: T('mod_appeal_link') });
  const clean = (s) => String(s == null ? '' : s).slice(0, 300);

  /** Nhãn "loại: tên" của nội dung bị gỡ (ảnh đại diện / giới thiệu / ảnh: chỉ có loại). */
  function whatOf(a) {
    const k = KINDS.includes(a.kind) ? T('rp_kind_' + a.kind) : '';
    const w = clean(a.what).slice(0, 60);
    return k && w ? `${k}: ${w}` : k || w;
  }
  /** Chữ đầy đủ ý Điều 17: việc đã làm + lý do + cách phản đối. */
  function text(a) {
    const head = a.action === 'suspend' ? T('mod_suspend') : T('mod_hide', { what: whatOf(a) });
    return [head, T('mod_reason', { reason: clean(a.reason) || '–' }), T('mod_appeal')].join('\n');
  }

  /** force: bỏ qua chống trùng (người dùng bấm xem lại trong chuông thông báo). */
  function show(a, force) {
    if (!a || typeof a !== 'object') return;
    const key = [a.action, a.kind, a.what, a.reason].join('|');
    const now = Date.now();
    if (!force && shown.has(key) && now - shown.get(key) < DEDUPE_MS) return;
    shown.set(key, now);
    window.CaroConfirm.info(text(a), { link: link() });
  }

  function blocked(m) {
    const reason = (m.args && m.args.reason) || '–';
    const msg = T('srv_account_suspended', { reason });
    const id = ['login', 'register', 'google', 'hostLogin'].includes(m.ctx) && N.isOpen('auth') ? 'auth-err'
      : m.ctx === 'reset' && N.isOpen('forgot') ? 'forgot-err' : null;
    if (!id) { window.CaroConfirm.info(msg + '\n' + T('mod_appeal'), { link: link() }); return; }
    const el = $(id);
    const l = link();
    const a = document.createElement('a');
    a.className = 'mod-appeal';
    a.href = l.href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = l.label;
    el.textContent = msg;
    el.append(' ', a);
  }

  function loggedOut(args) { show({ action: 'suspend', kind: 'account', what: '', reason: args && args.reason }); }

  // Mục lưu (offline lúc bị xử lý → nhận khi vào lại): hiện hộp thông báo. Chuông thông báo: topbar-inbox.js
  N.on('notes', (m) => { for (const x of m.items || []) if (x.k === 'moderated') show(x); });

  window.CaroModerated = { show, blocked, loggedOut, appealUrl, text, whatOf };
})();
