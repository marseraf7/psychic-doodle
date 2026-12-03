/*
 * Trang Duyệt của quản trị viên – mục "Báo cáo nội dung" (A4: Apple 1.2, Google Play UGC, DSA Điều 16–17).
 * Giao thức: docs/bao-cao-noi-dung.md mục 3 (adminReports / adminReportAct / adminModLog). Máy chủ: server/src/hub/reports-admin.js.
 *
 * Danh sách báo cáo đang mở (nghiêm trọng lên đầu, viền + nhãn đỏ): loại, lý do, ghi chú, người báo cáo, chủ nội dung, bản xem
 * trước chữ / ảnh. Mỗi báo cáo có: Bỏ qua (dismiss) · Gỡ nội dung (hide) · Khoá tài khoản (suspend) · Mở khoá (unsuspend, khi
 * chủ đang bị khoá). Gỡ / khoá bắt buộc nhập lý do (CaroConfirm.prompt; lý do gửi cho người bị xử lý – DSA Điều 17) rồi xác nhận.
 * Ba chế độ xem: đang mở / tất cả / nhật ký xử lý. Huy hiệu số báo cáo đang mở cộng vào huy hiệu của tab Duyệt (tour.js).
 * Nạp sau tour-admin.js; tour-admin.js gọi K.reportsHtml(), tour.js gọi K.adminReportsLoad() khi mở trang.
 */
(function () {
  'use strict';
  const K = window.CaroTourKit;
  if (!K) return;
  const { O, T, esc, D, V, when, isOpen, render } = K;
  const R = { view: 'open', list: null, log: null }; // view: 'open' | 'all' | 'log'
  const IMG_OK = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/; // ảnh xem trước từ máy chủ: chỉ nhận đúng dạng

  const openN = () => (R.list ? R.list.filter((x) => x.status === 'open').length : 0);
  K.reportsOpen = openN;
  /** Tính lại huy hiệu quản trị: CLB / giải chờ duyệt (hàng chờ đã tải) + báo cáo đang mở. */
  function recount() {
    if (!D.queue) return;
    D.adminCount = D.queue.clubs.length + D.queue.tours.length + openN();
    K.updateBadge();
  }
  const onPage = () => isOpen() && V.page === 'admin';

  /** Tải dữ liệu theo chế độ xem hiện tại. */
  function load() {
    if (R.view === 'log') O.send({ t: 'adminModLog' });
    else O.send({ t: 'adminReports', status: R.view });
  }
  K.adminReportsLoad = load;

  // ------------------------------------------------------------ Vẽ
  const who = (p) => esc(T('adm_rp_owner', { name: p.name, u: p.username }));

  function itemHtml(r) {
    const t = r.target || {};
    const rp = r.reporter || {};
    const open = r.status === 'open';
    const head = `<div class="rp-head"><span class="pill">${esc(T('rp_kind_' + r.kind))}</span>${r.serious ? `<span class="pill rp-serious">${esc(T('adm_rp_serious'))}</span>` : ''}`
      + `${open ? '' : `<span class="pill rp-done">${esc(T('adm_rp_act_' + (r.resolved && r.resolved.action || 'dismiss')))}</span>`}<time>${esc(when(r.created))}</time></div>`;
    const prev = r.preview || {};
    const body = (t.label ? `<p class="rp-label">${esc(t.label)}</p>` : '')
      + `<p class="rp-why">${esc(T('reason_' + r.reason))}</p>`
      + (r.note ? `<p class="rp-note"><b>${esc(T('adm_rp_note'))}:</b> ${esc(r.note)}</p>` : '')
      + (prev.text ? `<blockquote class="rp-prev">${esc(prev.text)}</blockquote>` : '')
      + (prev.image && IMG_OK.test(prev.image) ? `<img class="rp-img" src="${prev.image}" alt="${esc(T('adm_rp_img'))}">` : '');
    const meta = `<p class="rp-meta"><span>${esc(T('adm_rp_by', { name: rp.name || '?', u: rp.username || '?' }))}</span>`
      + `<span>${t.ownerId ? esc(T('adm_rp_owner', { name: t.ownerName, u: t.ownerUsername })) : esc(T('adm_rp_no_owner'))}</span>`
      + (t.gone ? `<span>${esc(T('adm_rp_gone'))}</span>` : '') + (t.suspended ? `<span>${esc(T('adm_rp_susp'))}</span>` : '')
      + (r.resolved ? `<span>${esc(T('adm_rp_resolved', { act: T('adm_rp_act_' + r.resolved.action), by: r.resolved.by || '?' }))}</span>` : '') + '</p>';
    const btn = (act, cls, off) => `<button type="button" class="${esc(cls)} sm" data-act="admRp" data-do="${act}" data-id="${esc(String(r.id))}"${off ? ' disabled' : ''}>${esc(T('adm_rp_' + act))}</button>`;
    const acts = [];
    if (open) acts.push(btn('dismiss', 'ghost'));
    if (open) acts.push(btn('hide', 'ghost danger', r.kind === 'user' || t.gone)); // kind người chơi: không có nội dung để gỡ (dùng khoá)
    if (t.ownerId && !t.suspended && r.status !== 'dismissed') acts.push(btn('suspend', 'ghost danger'));
    if (t.suspended) acts.push(btn('unsuspend', 'primary'));
    return `<li class="rp-item${r.serious ? ' serious' : ''}">${head}${body}${meta}${acts.length ? `<div class="row">${acts.join('')}</div>` : ''}</li>`;
  }

  function logHtml() {
    if (!R.log) return `<p class="hint">…</p>`;
    if (!R.log.length) return `<p class="hint">${esc(T('adm_rp_log_none'))}</p>`;
    return `<ul class="rp-list">${R.log.map((l) => `<li class="rp-item"><div class="rp-head"><span class="pill">${esc(T('rp_kind_' + l.kind))}</span>`
      + `<span class="pill rp-done">${esc(T('adm_rp_act_' + l.action))}</span><time>${esc(when(l.at))}</time></div>`
      + `<p class="rp-meta"><span>@${esc((l.admin && l.admin.username) || '?')}</span>${l.target ? `<span>${who(l.target)}</span>` : ''}</p>`
      + `${l.reason ? `<p class="rp-note">${esc(T('adm_rp_reason', { reason: l.reason }))}</p>` : ''}</li>`).join('')}</ul>`;
  }

  /** Mục "Báo cáo nội dung" của trang Duyệt (tour-admin.js gọi). */
  K.reportsHtml = () => {
    const n = openN();
    const tab = (v) => `<label><input type="radio" name="rpview" data-act="admRpView" value="${v}"${R.view === v ? ' checked' : ''}> <span>${esc(T('adm_rp_' + v))}${v === 'open' && n ? ` (${n})` : ''}</span></label>`;
    const bar = `<div class="rp-bar"><h4>${esc(T('adm_reports'))}</h4><div class="seg sm" role="radiogroup" aria-label="${esc(T('adm_reports'))}">${['open', 'all', 'log'].map(tab).join('')}</div></div>`;
    let body;
    if (R.view === 'log') body = logHtml();
    else if (!R.list) body = `<p class="hint">…</p>`;
    else if (!R.list.length) body = `<p class="hint">${esc(T(R.view === 'open' ? 'adm_rp_none' : 'adm_rp_none_all'))}</p>`;
    else body = `<ul class="rp-list">${R.list.map(itemHtml).join('')}</ul>`;
    return `<section class="rp-sec">${bar}${body}</section>`;
  };

  // ------------------------------------------------------------ Thao tác
  K.acts.admRpView = (b) => {
    R.view = b.value;
    if (R.view === 'log') R.log = null;
    load();
    render(true);
  };
  /** Bỏ qua / gỡ / khoá / mở khoá một báo cáo. Gỡ và khoá: hỏi lý do (bắt buộc, gửi cho người bị xử lý) rồi xác nhận. */
  K.acts.admRp = async (b) => {
    const r = (R.list || []).find((x) => String(x.id) === b.dataset.id);
    if (!r) return;
    const act = b.dataset.do;
    const name = (r.target && (r.target.ownerName || r.target.label)) || '?';
    let note = '';
    if (act === 'hide' || act === 'suspend') {
      const why = await window.CaroConfirm.prompt(T(act === 'hide' ? 'adm_rp_hide_why' : 'adm_rp_suspend_why'), '', { max: 300 });
      if (why === null) return;
      note = why.trim();
      if (!note) { await window.CaroConfirm.info(T('adm_rp_need_why')); return; }
      if (!(await window.CaroConfirm.ask(T(act === 'hide' ? 'adm_rp_hide_ask' : 'adm_rp_suspend_ask', { name })))) return;
    } else if (act === 'unsuspend') {
      if (!(await window.CaroConfirm.ask(T('adm_rp_unsuspend_ask', { name })))) return;
    } else if (act === 'dismiss' && r.serious) {
      if (!(await window.CaroConfirm.ask(T('adm_rp_dismiss_ask')))) return;
    }
    O.send({ t: 'adminReportAct', id: r.id, action: act, note, status: R.view === 'all' ? 'all' : 'open' });
  };

  // ------------------------------------------------------------ Tin từ máy chủ
  O.on('adminReports', (m) => {
    R.list = Array.isArray(m.list) ? m.list : [];
    recount();
    if (onPage()) render();
  });
  O.on('adminModLog', (m) => {
    R.log = Array.isArray(m.list) ? m.list : [];
    if (onPage()) render();
  });
})();
