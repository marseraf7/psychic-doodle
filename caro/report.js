/*
 * Báo cáo người chơi và NỘI DUNG (A4 – Apple 1.2, Google Play UGC, DSA Điều 16). Một hộp dùng chung cho mọi nơi.
 * Giao thức máy chủ: docs/bao-cao-noi-dung.md (server/src/hub/reports.js). Quản trị viên xử lý: admin-reports.js.
 *
 *   CaroReport.open({ kind, ref, label })  – mở hộp báo cáo. kind: user (ref = id người chơi), avatar, bio (ref = id tài
 *                                            khoản chủ), club, tour, otour, study (ref = mã), image (ref = mã ảnh 16 hex).
 *                                            label: tên hiện trên tiêu đề (tên người / CLB / giải / bài).
 *   CaroReport.btn({ kind, ref, label, key, cls }) – HTML nút "Báo cáo" (cờ nhỏ + chữ). Chỉ trả chuỗi khi đã đăng nhập tài
 *                                            khoản (khách: ''). Bấm nút là mở hộp (bắt sự kiện chung ở document, không
 *                                            cần gắn từng nút). key: khoá chữ nút (mặc định 'report').
 *   CaroReport.canReport()                 – đã đăng nhập tài khoản (không phải khách)?
 *   CaroReport.errorTarget(ctx)            – chỗ hiện lỗi của tin 'report' (online.js): dòng lỗi trong hộp.
 *
 * Ảnh trong mô tả (rich-text.js, ![…](timg:<mã>)): bấm vào ảnh mở khung xem lớn (avatar.js), có nút Báo cáo nếu đã đăng nhập.
 * Báo cáo xong (máy chủ gửi toast 'reported') thì hộp tự đóng; lỗi (report_dup / report_self / report_gone…) hiện ngay trong hộp.
 */
(function () {
  'use strict';
  const N = window.CaroOnline;
  if (!N) return;
  const T = (k, a) => window.I18N.t(k, a);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (id) => document.getElementById(id);
  const S = N.state;
  const KINDS = ['user', 'avatar', 'bio', 'club', 'tour', 'otour', 'image', 'study'];
  const SERIOUS = ['illegal', 'minor_safety', 'sexual'];
  const MAX_NOTE = 300;
  let target = null; // { kind, ref, label }
  let sending = false;

  const canReport = () => !!(S.me && !S.me.guest);
  /** Lý do theo loại đối tượng: "gian lận" chỉ có với người chơi. */
  const reasonsFor = (kind) => ['spam', 'abuse', 'illegal', 'minor_safety', 'sexual'].concat(kind === 'user' ? ['cheat'] : [], ['other']);

  /** HTML nút "Báo cáo". Khách / chưa có đối tượng → ''. */
  function btn(o) {
    if (!canReport() || !o || !KINDS.includes(o.kind) || !o.ref) return '';
    return `<button type="button" class="ghost sm rp-btn ${esc(o.cls || '')}" data-rp-kind="${esc(o.kind)}" data-rp-ref="${esc(o.ref)}" data-rp-label="${esc(o.label || '')}">`
      + `<svg class="ico i-in" aria-hidden="true"><use href="#i-flag"/></svg><span>${esc(T(o.key || 'report'))}</span></button>`;
  }

  function title(t) {
    if (t.kind === 'user') return T('report_title', { name: t.label });
    if (t.kind === 'image') return T('report_image');
    return T('report_title_' + (t.kind === 'otour' ? 'tour' : t.kind), { name: t.label });
  }
  function drawReasons(kind) {
    $('report-reasons').innerHTML = reasonsFor(kind).map((r, i) => `<label><input type="radio" name="reason" value="${r}"${i === 0 ? ' checked' : ''}> <span>${esc(T('reason_' + r))}</span></label>`).join('');
    syncUrgent();
  }
  function syncUrgent() {
    const f = $('report-form');
    $('report-urgent').hidden = !SERIOUS.includes(f.reason.value);
  }
  function syncCount() {
    const n = $('report-form').note.value.length;
    $('report-count').textContent = n ? `${n}/${MAX_NOTE}` : '';
  }
  function setSending(v) {
    sending = v;
    $('report-send').disabled = v;
  }

  /** Mở hộp báo cáo. */
  function open(o) {
    if (!o || !KINDS.includes(o.kind) || !o.ref) return;
    if (!canReport()) return N.toast(T('srv_need_account'));
    target = { kind: o.kind, ref: String(o.ref), label: o.label || '' };
    const f = $('report-form');
    f.reset();
    $('report-title').textContent = title(target);
    $('report-hint').textContent = T(target.kind === 'user' ? 'report_hint' : 'report_hint_content');
    $('report-err').textContent = '';
    drawReasons(target.kind);
    syncCount();
    setSending(false);
    N.openDlg('report');
  }

  $('report-form').addEventListener('change', (e) => { if (e.target.name === 'reason') syncUrgent(); });
  $('report-form').addEventListener('input', (e) => { if (e.target.name === 'note') syncCount(); });
  $('report-form').onsubmit = (e) => {
    e.preventDefault();
    if (!target || sending) return;
    const f = e.target;
    $('report-err').textContent = '';
    const msg = { t: 'report', reason: f.reason.value, note: f.note.value.trim().slice(0, MAX_NOTE) };
    if (target.kind === 'user') msg.id = target.ref; // đường cũ: kind mặc định 'user'
    else { msg.kind = target.kind; msg.ref = target.ref; }
    if (N.send(msg)) setSending(true); // đóng hộp khi máy chủ báo 'reported'; lỗi thì hiện trong hộp
  };
  // Thành công: máy chủ gửi toast 'reported' (online.js hiện chữ) → đóng hộp
  N.on('toast', (m) => { if (m.code === 'reported' && N.isOpen('report')) { setSending(false); N.closeDlg('report'); } });
  N.on('error', (m) => { if (m.ctx === 'report') setSending(false); });
  N.on('close', () => setSending(false)); // mất kết nối giữa chừng: cho gửi lại
  $('report').addEventListener('close', () => { target = null; setSending(false); });

  // Nút "Báo cáo" ở mọi nơi (dựng bằng btn())
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-rp-kind]');
    if (!b) return;
    e.preventDefault();
    open({ kind: b.dataset.rpKind, ref: b.dataset.rpRef, label: b.dataset.rpLabel });
  });

  // Ảnh trong mô tả (giải / CLB / bài / giới thiệu): bấm để xem lớn, kèm nút Báo cáo
  document.addEventListener('click', (e) => {
    const img = e.target.closest && e.target.closest('img.rt-img');
    if (!img || img.closest('a') || !window.CaroAvatar || !window.CaroAvatar.openView) return;
    const m = /\/api\/timg\/([0-9a-f]{16})/.exec(img.currentSrc || img.src);
    e.preventDefault();
    window.CaroAvatar.openView(img.currentSrc || img.src, img.alt || '', m ? { kind: 'image', ref: m[1], label: '' } : null);
  });

  window.CaroReport = {
    open, btn, canReport,
    errorTarget: (ctx) => (ctx === 'report' && N.isOpen('report') ? 'report-err' : null),
  };
})();
