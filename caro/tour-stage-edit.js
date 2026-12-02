/*
 * Giải đấu – trình sửa các giai đoạn khi tạo giải (dùng ở form nhanh và trang Cài đặt nâng cao).
 * Form nhanh: thể thức, Bo, tranh hạng ba / reset chung kết, chia bảng, số vòng, điểm, số người đi tiếp.
 * Trang nâng cao (adv) thêm các tuỳ chọn như Challonge: trận xếp hạng (chọn từng cặp hạng 3–4, 5–6, 7–8…), chung kết
 * tổng 2 trận / 1 trận / không có, split, Bo riêng bán kết / chung kết (Bo1–7 hoặc tự nhập số lẻ tới 15), gặp nhau
 * 3 lượt, xếp hạng theo (rankBy), điểm ván thắng / hoà / miễn đấu, tie-break 5 cấp (theo quy chế FIDE – kèm giải thích),
 * Thụy Sĩ: 0 vòng = tự động, cách xếp cặp (Hà Lan / liền kề), cách tính trận không đấu (FIDE / như bản cũ).
 *   K.stageEdit = { DEFAULT, MAX, MAX_EXT, html(stages, adv, ctx), change(stages, el), click(stages, btn, max) } – change / click sửa
 *   mảng stages tại chỗ, trả true nếu có đổi; ctx.max: số người tối đa (số cặp hạng chọn được); ctx.ext: hiện ô điểm
 *   thắng / thua "sát" (giải offline – set quyết định, hiệp phụ); ctx.result: kiểu kết quả giải offline (2 lượt chỉ với
 *   'score') và các thể thức thêm của giải offline (stages-league.js ở
 *   máy chủ): league phase, đội xếp sau tốt nhất, Thụy Sĩ theo số thắng / thua, knock-out 2 lượt, bảng tới 64 đội.
 *   Nạp sau tour.js, tour-stages.js; trước tour-form.js.
 */
(function () {
  'use strict';
  const K = window.CaroTourKit;
  if (!K) return;
  const { T, esc, icon } = K;
  const { stageName, advText } = K;
  const FD = K.stageFold; // thu gọn ô ít dùng, rút gọn lựa chọn dài (tour-stage-fold.js)

  const PT = { w: 3, d: 1, l: 0 };
  const DEFAULT = {
    single: () => ({ type: 'single', bestOf: 3, thirdPlace: true }),
    double: () => ({ type: 'double', bestOf: 3, reset: true, gf: '2' }),
    roundrobin: () => ({ type: 'roundrobin', bestOf: 1, groups: 1, meetings: 1, points: { ...PT }, advance: 2 }),
    swiss: () => ({ type: 'swiss', bestOf: 1, rounds: 5, points: { w: 2, d: 1, l: 0 }, advance: 4 }),
    // Hệ Race (chỉ giải offline – ctx.ext): chặng đua cả đoàn, điểm theo hạng (bảng F1) hoặc thời gian
    race: () => ({ type: 'race', bestOf: 1, events: 1, score: 'points', table: [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], advance: 8 }),
    // Bảng đấu loại kép 4 đội kiểu GSL (chỉ giải offline): nhất và nhì mỗi bảng đi tiếp
    gsl: () => ({ type: 'gsl', bestOf: 1, advance: 2 }),
    // Vòng tranh hạt giống + cơ hội cuối (chỉ giải offline, giai đoạn giữa): 3/4 số đội đi tiếp, không có ô số đi tiếp
    kings: () => ({ type: 'kings', bestOf: 3 }),
  };
  // Xe đạp nhiều chặng (cách tính 'gt' – stages-gt.js): loại từng chặng
  const GT_KINDS = ['flat', 'hilly', 'mtn', 'itt'];
  const gtKinds = (c) => Array.from({ length: c.events || 1 }, (_, j) => (GT_KINDS.includes((c.kinds || [])[j]) ? c.kinds[j] : GT_PATTERN[j % GT_PATTERN.length]));
  // Mẫu loại chặng mặc định (như một Grand Tour 21 chặng: đồng bằng, đồi, núi, 2 chặng tính giờ) – lặp lại nếu nhiều hơn
  const GT_PATTERN = ['flat', 'hilly', 'flat', 'hilly', 'itt', 'hilly', 'hilly', 'flat', 'flat', 'mtn', 'flat', 'mtn', 'itt', 'mtn', 'hilly', 'mtn', 'flat', 'mtn', 'mtn', 'hilly', 'flat'];
  const gtStage = (n) => ({ type: 'race', bestOf: 1, events: n, score: 'gt', bonus: true, kinds: Array.from({ length: n }, (_, j) => GT_PATTERN[j % GT_PATTERN.length]) });
  // Golf đấu gậy (cách tính 'golf' – stages-golf.js): par từng lỗ, nhập tổng vòng / từng lỗ, cắt sau vòng N
  const PAR72 = [4, 5, 4, 3, 4, 3, 4, 5, 4, 4, 4, 3, 5, 4, 5, 3, 4, 4];
  const golfStage = () => ({ type: 'race', bestOf: 1, events: 4, score: 'golf', input: 'round', par: [...PAR72], cut: { after: 2, top: 50 }, po: [18, 10] });
  const MAX = 3; // giải Caro trực tuyến
  const MAX_EXT = 6; // giải offline (PGC 2022: bảng, 2 nhánh thua, nhánh thắng, Grand Survival, chung kết)
  const RANK_BY = ['points', 'match_wins', 'game_wins', 'game_pct', 'game_diff'];
  // Như máy chủ (stages-tiebreak.js): thứ tự trong ô chọn
  const TIEBREAKS = ['h2h', 'bh', 'bh1', 'bh2', 'mbh', 'mbh2', 'fb', 'aob', 'sb', 'koya', 'ps', 'wins', 'won', 'bpg', 'aro', 'aroc1', 'tpr', 'apro',
    'gdiff', 'gwins', 'gpct', 'pdiff', 'ppct', 'oppWinPct', 'oppOppWinPct', 'h2hMap'];
  const BO_OPTS = [1, 3, 5, 7];
  const MAX_BO = 25; // như máy chủ (stages.js)
  const PLACE_CHIPS = 64; // chọn từng cặp hạng tới hạng 64; sau đó một ô "tất cả các hạng sau"
  const pow2 = (n) => { let s = 2; while (s < n) s *= 2; return s; };
  /** Các cặp hạng đang chọn (số lẻ 3, 5, 7…) – giải cũ: mọi vị trí (placement) / chỉ hạng ba (thirdPlace). */
  const placesOf = (c, size) => (Array.isArray(c.places) ? c.places
    : c.placement ? Array.from({ length: Math.max(0, size / 2 - 1) }, (_, i) => 3 + 2 * i) : c.thirdPlace !== false ? [3] : []);
  // Như máy chủ (stages-tiebreak.js) khi chưa chọn
  const DEFAULT_TB = { roundrobin: ['h2h', 'gdiff', 'gwins'], swiss: ['bh', 'sb', 'wins'] };
  const tbsOf = (c) => (Array.isArray(c.tiebreaks) ? c.tiebreaks : DEFAULT_TB[c.type] || []);
  const gfOf = (c) => c.gf || (c.reset === false ? '1' : '2');
  // Ô chọn có giá trị chữ (còn lại là số)
  const STRING_KEYS = ['exitLabel', 'rankBy', 'gf', 'tbAdd', 'gmode', 'type', 'pairing', 'unplayed', 'score', 'table', 'kind', 'input', 'par', 'mpMode', 'head', 'tb', 'tbm', 'rtTo', 'rtAfter', 'tbmLines', 'freshMode'];

  // Tiêu chí chọn được: Koya chỉ ở vòng tròn; số trận thua chỉ ở Thụy Sĩ theo số thắng / thua (như máy chủ)
  const tbChoices = (c) => [...TIEBREAKS.filter((x) => x !== 'koya' || c.type === 'roundrobin'), ...(c.record ? ['losses'] : [])];
  /** Chỉ số phụ (tie-break): danh sách theo thứ tự ưu tiên (↑ / ↓ / bỏ) + ô "Thêm chỉ số phụ" – chọn bao nhiêu tuỳ ý. */
  function tbList(i, c) {
    const tbs = tbsOf(c);
    const btn = (act, n, label, inner, off) => `<button type="button" class="ghost sm icon" data-sact="${act}" data-i="${i}" data-n="${n}" title="${esc(label)}" aria-label="${esc(label)}" ${off ? 'disabled' : ''}>${inner}</button>`;
    const rows = tbs.map((x, n) => `<li><span class="tb-n">${n + 1}</span><span class="tb-crit">${esc(T('tb_' + x))}</span>
      ${btn('tbUp', n, T('tb_up'), '↑', n === 0)}${btn('tbDown', n, T('tb_down'), '↓', n === tbs.length - 1)}${btn('tbDel', n, T('tb_del'), icon('close'))}</li>`).join('');
    const left = tbChoices(c).filter((x) => !tbs.includes(x));
    const add = left.length ? `<select class="tb-add" data-i="${i}" data-k="tbAdd" aria-label="${esc(T('tb_add'))}"><option value="">${esc('+ ' + T('tb_add'))}</option>${left.map((x) => `<option value="${x}">${esc(T('tb_' + x))}</option>`).join('')}</select>` : '';
    return `<div class="field tb-row"><span>${esc(T('opt_tiebreaks'))}</span><small class="hint">${esc(T('tb_order_hint'))}</small>
      ${rows ? `<ol class="tb-list">${rows}</ol>` : `<p class="hint">${esc(T('tb_empty'))}</p>`}${add}</div>`;
  }

  function html(stages, adv, ctx = {}) {
    const st = stages || [];
    const num = (i, k, v, min, max) => `<input type="number" data-i="${i}" data-k="${k}" value="${v}" min="${min}" max="${max}">`;
    // Lựa chọn dài: trong hộp chỉ hiện phần trước ngoặc, phần giải thích hiện dưới hộp (tour-stage-fold.js – FD.short)
    const short = FD.short;
    const sel = (i, k, items, v) => {
      const cur = items.find(([x]) => String(x) === String(v));
      const tip = cur ? short(cur[1])[1] : '';
      return `<select data-i="${i}" data-k="${k}" title="${esc(cur ? cur[1] : '')}">${items.map(([x, l]) => `<option value="${x}" ${String(x) === String(v) ? 'selected' : ''}>${esc(short(l)[0])}</option>`).join('')}</select>${tip ? `<small class="hint sel-tip">${esc(tip)}</small>` : ''}`;
    };
    const chk = (i, k, v, label) => `<label class="check"><input type="checkbox" data-i="${i}" data-k="${k}" ${v ? 'checked' : ''}> <span>${esc(label)}</span></label>`;
    const field = (label, inner) => `<label class="field inline"><span>${esc(label)}</span>${inner}</label>`;
    // Bo của cả giai đoạn: Bo1–7 hoặc tự nhập số lẻ bất kỳ tới MAX_BO
    // even: thêm lựa chọn Bo2 có hoà (vòng tròn / Thụy Sĩ của giải offline)
    const boPick = (i, k, v, even) => {
      const opts = even ? [1, 2, 3, 5, 7] : BO_OPTS;
      const custom = !opts.includes(Number(v));
      return sel(i, k, [...opts.map((n) => [n, n === 2 ? T('bo2_draw') : 'Bo' + n]), ['c', T('bo_custom')]], custom ? 'c' : v)
        + (custom ? `<span class="bo-n">Bo${num(i, k + 'N', v, 1, MAX_BO)}</span>` : '');
    };
    // Bo riêng: "giống các vòng khác (BoN)", Bo1–7, hoặc tự nhập số lẻ (ô số hiện ra khi chọn "Tự nhập")
    const boSel = (i, k, v, stageBo) => {
      const custom = v && !BO_OPTS.includes(Number(v));
      return sel(i, k, [[0, T('bo_same_n', { n: stageBo })], ...BO_OPTS.map((n) => [n, 'Bo' + n]), ['c', T('bo_custom')]], custom ? 'c' : v || 0)
        + (custom ? `<span class="bo-n">Bo${num(i, k + 'N', v, 1, MAX_BO)}</span>` : '');
    };
    // Trận xếp hạng: mỗi ô một cặp hạng (3–4, 5–6…) theo số người tối đa của giải
    const placePick = (i, c) => {
      const size = pow2(Math.max(4, Number(ctx.max) || 16));
      const on = new Set(placesOf(c, size));
      const chips = [];
      for (let p = 3; p < Math.min(size, PLACE_CHIPS); p += 2) chips.push(`<label class="chip"><input type="checkbox" data-i="${i}" data-k="place" data-p="${p}" ${on.has(p) ? 'checked' : ''}><span>${p}–${p + 1}</span></label>`);
      const rest = size > PLACE_CHIPS ? `<label class="check"><input type="checkbox" data-i="${i}" data-k="placeRest" data-size="${size}" ${on.has(PLACE_CHIPS + 1) ? 'checked' : ''}> <span>${esc(T('place_rest', { a: PLACE_CHIPS + 1, b: size }))}</span></label>` : '';
      return `<div class="field place-pick"><span>${esc(T('opt_places'))}</span><small class="hint">${esc(T('opt_places_hint'))}</small>
        <div class="chips">${chips.join('')}</div>${rest}
        <div class="row"><button type="button" class="ghost sm" data-sact="placeAll" data-i="${i}" data-size="${size}">${esc(T('place_all'))}</button>
        <button type="button" class="ghost sm" data-sact="placeNone" data-i="${i}">${esc(T('place_none'))}</button></div></div>`;
    };
    // Tên thể thức trong hộp chọn: loại có tên theo tham số (pool {n} người) lấy từ registry K.kinds, không để lộ {n}
    const typeLabel = (x, c) => (K.kinds && K.kinds[x] && x === c.type ? K.kinds[x].name(c) : T('fmt_' + x, { n: 16 }));
    const cards = st.map((c, i) => {
      const last = i === st.length - 1;
      // Giải offline: loại trực tiếp cũng được làm giai đoạn giữa (vòng loại đội thách đấu kiểu America's Cup)
      // Loại trong registry phía trình duyệt (K.kinds – nhánh đồ thị…): chỉ giải offline
      const types = [...(last || ctx.ext ? ['single', 'double', 'roundrobin', 'swiss'] : ['roundrobin', 'swiss']), ...(ctx.ext ? ['gsl', 'race', ...(last ? [] : ['kings']), ...Object.keys(K.kinds || {}).filter((x) => !(last && K.kinds[x].mid))] : [])].map((x) => [x, typeLabel(x, c)]);
      const f = [field(T('format'), sel(i, 'type', types, c.type))];
      if (K.kindOf && K.kindOf(c.type)) f.push(...K.kindOf(c.type).edit(i, c, st, last)); // nhánh đồ thị… (registry)
      else if (c.type !== 'race') f.push(field(T('format_bo'), boPick(i, 'bestOf', c.bestOf, ctx.ext && (c.type === 'roundrobin' || c.type === 'swiss') && !c.record)));
      if (c.type === 'kings') f.push(field(T('opt_kings_low'), boSel(i, 'boLow', c.boLow, c.bestOf)), `<small class="hint">${esc(T('opt_kings_hint'))}</small>`);
      if (c.type === 'gsl') f.push(field(T('opt_gsl_size'), sel(i, 'size', [[4, T('gsl_size4')], [8, T('gsl_size8')]], c.size === 8 ? 8 : 4)), field(T('opt_gsl_decider'), boSel(i, 'boDecider', c.boDecider, c.bestOf)), `<small class="hint">${esc(T('opt_gsl_hint'))}</small>`);
      // Hệ Race: số chặng, cách tính (điểm theo hạng / thời gian), bảng điểm theo hạng, bảng xếp hạng đội
      if (c.type === 'race') {
        if (c.score !== 'gt' && c.score !== 'golf') f.push(field(T('opt_race_heat'), num(i, 'heat', c.heat || 0, 0, 64))); // chia lượt cho đoàn đông (0 = không chia)
        // Vòng tuần tự có số trận (Survival / Weekly Final / Bottom) – không dùng ô số chặng; xe đạp / golf tối đa 30
        if (!c.weekly) f.push(field(T('opt_race_events'), num(i, 'events', c.events, 1, c.score === 'gt' || c.score === 'golf' ? 30 : 60)));
        f.push(
          field(T('opt_race_score'), sel(i, 'score', [['points', T('race_points')], ['time', T('race_time')], ['gt', T('race_gt')], ['golf', T('race_golf')], ...(K.raceEdit ? K.raceEdit.scores.map((x) => [x, T('race_' + x)]) : [])], c.score || 'points')));
        if (K.raceEdit) f.push(...K.raceEdit.html(i, c, st, ctx)); // golf (par, cắt, Stableford), omnium, mass start… (otour-race-edit.js)
        if (c.score === 'gt') { // loại từng chặng + giây thưởng về đích
          const kinds = GT_KINDS.map((x) => [x, T('gt_kind_' + x)]);
          f.push(`<div class="field gt-kinds"><span>${esc(T('opt_gt_kinds'))}</span><small class="hint">${esc(T('opt_gt_kinds_hint'))}</small><div class="gt-kind-grid">${
            gtKinds(c).map((x, j) => `<label class="gt-kind-sel"><small>${j + 1}</small><select data-i="${i}" data-k="kind" data-n="${j}" aria-label="${esc(T('gt_stage_n', { n: j + 1 }))}">${
              kinds.map(([v, l]) => `<option value="${v}" ${v === x ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`).join('')}</div></div>`,
          chk(i, 'bonus', c.bonus !== false, T('opt_gt_bonus')));
        }
        if ((c.score || 'points') === 'points') {
          f.push(`<label class="field"><span>${esc(T('opt_race_table'))}</span><input data-i="${i}" data-k="table" value="${esc((c.table || []).join(' '))}" inputmode="numeric"><small class="hint">${esc(T('opt_race_table_hint'))}</small></label>`,
            chk(i, 'teams', !!c.teams, T('opt_race_teams')));
          // Sinh tồn (battle royale): điểm mỗi lần hạ gục; kết thúc kiểu match point
          const mode = !c.mp ? 'none' : c.mp.at ? 'at' : 'after';
          f.push(field(T('opt_br_kill'), num(i, 'kill', c.kill || 0, 0, 10)),
            field(T('opt_mp'), sel(i, 'mpMode', [['none', T('mp_none')], ['at', T('mp_at')], ...((c.events || 1) > 1 ? [['after', T('mp_after')]] : [])], mode)));
          if (mode === 'at') f.push(field(T('opt_mp_at'), num(i, 'mpAt', c.mp.at, 1, 100000)), field(T('opt_mp_min'), num(i, 'mpMin', c.mp.min || 1, 1, c.events || 1)));
          if (mode === 'after') f.push(field(T('opt_mp_after'), num(i, 'mpAfter', c.mp.after, 1, Math.max(1, (c.events || 2) - 1))), field(T('opt_mp_plus'), num(i, 'mpPlus', c.mp.plus, 0, 1000)));
          if (mode !== 'none') f.push(`<small class="hint">${esc(T('opt_mp_hint'))}</small>`);
          // Chia 3 bảng xoay vòng (mỗi trận hai bảng đấu); điểm thưởng mang sang cho giai đoạn sau giai đoạn đầu
          if (!c.heat && !c.groups && !c.gate && !c.circuit && !c.weekly) f.push(chk(i, 'rot', !!c.rot, T('opt_br_rot')));
          // Chia bảng cố định (kiểu PGC: mỗi bảng đấu riêng, xếp hạng / đi tiếp theo bảng); hệ số phụ kiểu PUBG
          if (!c.heat && !c.rot && !c.gate && !c.circuit && !c.weekly) f.push(field(T('opt_br_groups'), num(i, 'groups', c.groups || 0, 0, 8)));
          f.push(field(T('opt_br_tb'), sel(i, 'tb', [['countback', T('br_tb_countback')], ['pubg', T('br_tb_pubg')], ['pubg_k', T('br_tb_pubg_k')]], c.tb || 'countback')));
          if (ctx.ext && K.routeEdit) f.push(...K.routeEdit.race(i, c, st)); // xoay N bảng, cổng thắng trận, mang điểm (otour-route-edit.js)
          if (i > 0) f.push(`<label class="field"><span>${esc(T('opt_br_head'))}</span><input data-i="${i}" data-k="head" value="${esc((c.head || []).join(' '))}" inputmode="numeric"><small class="hint">${esc(T('opt_br_head_hint'))}</small></label>`);
        }
      }
      const more = []; // tuỳ chọn nâng cao (chỉ ở trang nâng cao)
      if (c.type === 'single') {
        f.push(chk(i, 'thirdPlace', placesOf(c, 4).includes(3), T('third_place_opt')));
        if (adv) more.push(placePick(i, c));
      }
      if (c.type === 'double') {
        if (adv) {
          more.push(field(T('opt_gf'), sel(i, 'gf', [['2', T('gf_2')], ['1', T('gf_1')], ['none', T('gf_none')]], gfOf(c))));
          more.push(chk(i, 'split', c.split, T('opt_split')));
        } else f.push(chk(i, 'reset', gfOf(c) === '2', T('opt_reset')));
      }
      if (adv && (c.type === 'single' || c.type === 'double')) {
        more.push(`<p class="hint">${esc(T('opt_bo_sf_hint'))}</p>`, field(T('opt_bo_semi'), boSel(i, 'boSemi', c.boSemi, c.bestOf)), field(T('opt_bo_final'), boSel(i, 'boFinal', c.boFinal, c.bestOf)));
      }
      // Giải offline (ctx.ext): league phase kiểu Champions League – mỗi đội gặp N đối thủ chia theo nhóm hạt giống
      // Giải offline: mùa giải kiểu nhà nghề Mỹ – miền, bảng con, số lần gặp theo quan hệ (otour-season-edit.js)
      if (ctx.ext && c.type === 'roundrobin' && K.seasonEdit && !c.league) f.push(...K.seasonEdit.html(i, c, ctx));
      if (ctx.ext && c.type === 'roundrobin' && !c.season) {
        f.push(chk(i, 'league', !!c.league, T('opt_league')));
        // Cấu hình nhập từ JSON có thể thiếu trường: hiện giá trị mặc định như máy chủ (stages-league.js)
        if (c.league) f.push(field(T('opt_league_games'), num(i, 'lgGames', c.league.games || 8, 1, 20)), field(T('opt_league_pots'), num(i, 'lgPots', c.league.pots || 4, 1, 8)), `<small class="hint">${esc(T('opt_league_hint'))}</small>`);
      }
      if (c.type === 'roundrobin' && !c.league && !c.season) {
        // Chia theo số bảng, hoặc theo số người mỗi bảng (như Challonge); giải offline: bảng tới 64 đội
        const bySize = c.groupSize != null;
        f.push(field(T('gmode'), sel(i, 'gmode', [['count', T('gmode_count')], ['size', T('gmode_size')]], bySize ? 'size' : 'count')));
        f.push(bySize ? field(T('gmode_size'), num(i, 'groupSize', c.groupSize, 2, ctx.ext ? 64 : 16)) : field(T('opt_groups'), num(i, 'groups', c.groups, 1, 64)));
        f.push(field(T('opt_meetings'), sel(i, 'meetings', [[1, T('meet_1')], [2, T('meet_2')], ...(adv ? [[3, T('meet_3')]] : []), ...(ctx.ext ? [[4, T('meet_4')]] : [])], c.meetings)));
      }
      if (c.type === 'roundrobin' && adv) more.push(field(T('opt_rankby'), sel(i, 'rankBy', RANK_BY.map((x) => [x, T('rank_' + x)]), c.rankBy || 'points')));
      // Giải offline: thêm các đội đứng ngay sau suất đi tiếp có thành tích tốt nhất (World Cup 2026: 8 đội hạng ba)
      if (ctx.ext && c.type === 'roundrobin' && !last && !c.league && !c.season) f.push(field(T('opt_best_next'), num(i, 'bestNext', c.bestNext || 0, 0, 32)));
      // Giải offline: Thụy Sĩ theo số thắng / thua kiểu LoL (đủ số thắng thì đi tiếp, đủ số thua thì bị loại)
      if (ctx.ext && c.type === 'swiss') {
        f.push(chk(i, 'record', !!c.record, T('opt_record')));
        if (c.record) f.push(field(T('opt_rec_win'), num(i, 'recWin', c.record.win || 3, 1, 5)), field(T('opt_rec_lose'), num(i, 'recLose', c.record.lose || 3, 1, 5)),
          field(T('opt_rec_bo'), sel(i, 'recBo', [[0, T('bo_same_n', { n: c.bestOf })], ...BO_OPTS.map((n) => [n, 'Bo' + n])], c.record.bo || 0)));
      }
      // 0 = tự động (⌈log₂ n⌉) – cả hai form cùng một ô để không hiện số khác với số sẽ gửi
      if (c.type === 'swiss' && !c.record) f.push(field(T('opt_rounds_auto'), num(i, 'rounds', c.rounds, 0, 15)));
      // Giải offline: knock-out 2 lượt (tổng tỉ số, hoà thì luân lưu)
      // (chỉ kiểu tỉ số: set / chỉ người thắng không có tổng tỉ số hai lượt)
      if (ctx.ext && (ctx.result || 'score') === 'score' && (c.type === 'single' || c.type === 'double')) {
        f.push(chk(i, 'legs', !!c.legs, T('opt_legs')));
        if (c.legs && c.type === 'single') f.push(chk(i, 'legsFinal', !!c.legsFinal, T('opt_legs_final')));
      }
      // Giải offline: nhánh theo vị trí trong bảng (1A–2B, 1E–3…) khi giai đoạn trước là vòng bảng nhiều bảng
      const prev = st[i - 1];
      // Giải offline: playoff kiểu nhà nghề Mỹ sau mùa giải (otour-playoff-edit.js) – thay cho nhánh theo vị trí trong bảng
      if (ctx.ext && c.type === 'single' && prev && prev.season && K.playoffEdit) f.push(...K.playoffEdit.html(i, c, prev, ctx));
      if (ctx.ext && (c.type === 'single' || c.type === 'double') && !(c.playoff && prev && prev.season) && prev && prev.type === 'roundrobin' && !prev.league && ((prev.groups || 1) > 1 || prev.groupSize)) {
        f.push(chk(i, 'path', c.path === 'groups', T('opt_path')));
      }
      // Giải offline: đội hạt giống cao vào thẳng giai đoạn này (LoL Worlds: 15 đội vào thẳng vòng Thụy Sĩ); Thụy Sĩ vòng 1
      // tránh hai đội cùng khu vực (cột quốc gia)
      if (ctx.ext && i > 0) f.push(field(T('opt_direct'), num(i, 'direct', c.direct || 0, 0, 256)));
      // 3 giai đoạn: các đội đầu của giai đoạn 1 vào thẳng giai đoạn 3, phần còn lại đá giai đoạn 2 (vòng vớt)
      if (ctx.ext && i === 0 && st.length >= 3 && ['roundrobin', 'swiss', 'race', 'gsl'].includes(c.type) && !c.record && !c.routes) f.push(field(T(c.type === 'gsl' || (c.type === 'roundrobin' && !c.league) ? 'opt_skip_group' : 'opt_skip'), num(i, 'skip', c.skip || 0, 0, c.type === 'gsl' ? (c.advance || 2) - 1 : 256)));
      if (ctx.ext && K.routeEdit) f.push(...K.routeEdit.html(i, c, st)); // dải hạng vào thẳng giai đoạn sau nữa
      if (ctx.ext && c.type === 'swiss') f.push(chk(i, 'region', !!c.region, T('opt_region')));
      // Trận phụ phân hạng (vòng tròn chia bảng có người đi tiếp – kiểu LoL Worlds 2021–2022)
      if (ctx.ext && !last && c.type === 'roundrobin' && !c.league && !c.season) f.push(field(T('opt_tbm'), sel(i, 'tbm', [['off', T('tbm_off')], ['match', T('tbm_match')], ['h2h', T('tbm_h2h')]], c.tbm || 'off')));
      // Bốc thăm nhánh theo thành tích Thụy Sĩ thắng / thua (kiểu tứ kết LoL Worlds)
      if (ctx.ext && c.type === 'single' && prev && prev.type === 'swiss' && prev.record && !c.playoff) f.push(chk(i, 'drawRec', c.draw === 'record', T('opt_draw_record')));
      if (ctx.ext && c.type === 'single' && last && !c.playoff && K.repEdit) f.push(...K.repEdit.html(i, c)); // vòng vớt kiểu Olympic
      // Thụy Sĩ: cách xếp cặp (Hà Lan – chuẩn FIDE / liền kề – như bản cũ)
      // Thụy Sĩ theo thắng / thua của giải offline: thêm kiểu CS Major (vòng 1: 1 gặp 9…, sau đó theo độ khó, cao gặp thấp)
      if (adv && c.type === 'swiss') more.push(field(T('opt_pairing'), sel(i, 'pairing', [['dutch', T('pair_dutch')], ['adjacent', T('pair_adjacent')], ...(ctx.ext && c.record ? [['valve', T('pair_valve')], ['valve16', T('pair_valve16')], ['draw', T('pair_draw')], ['faceit', T('pair_faceit')]] : []), ...(ctx.ext && !c.record ? [['monrad', T('pair_monrad')], ['danish', T('pair_danish')], ['baku', T('pair_baku')]] : [])], c.pairing || 'dutch')));
      if (ctx.ext && c.type === 'swiss' && !c.record && K.swissEdit) f.push(...K.swissEdit.html(i, c, last)); // King of the Hill, Gibson, cắt theo số thua (otour-swiss-edit.js)
      if (ctx.ext && ['single', 'roundrobin', 'swiss'].includes(c.type) && !c.record && K.ladderEdit) more.push(...K.ladderEdit.html(i, c)); // thang ván (otour-ladder-ui.js)
      if (c.points) {
        f.push(`<div class="field inline"><span>${esc(T('opt_points'))}</span><span class="pts3">${num(i, 'pw', c.points.w, 0, 10)}${num(i, 'pd', c.points.d, 0, 10)}${num(i, 'pl', c.points.l, 0, 10)}</span></div>`);
        if (adv) {
          more.push(`<div class="field inline"><span>${esc(T('opt_pts_game'))}</span><span class="pts3">${num(i, 'pgw', c.points.gw || 0, 0, 10)}${num(i, 'pgt', c.points.gt || 0, 0, 10)}</span></div>`);
          // Giải offline: điểm thắng / thua ở set quyết định / sau hiệp phụ – luân lưu (bóng chuyền 3–2, khúc côn cầu)
          if (ctx.ext) more.push(`<div class="field inline"><span>${esc(T('opt_pts_ext'))}</span><span class="pts3">${num(i, 'pwx', c.points.wx != null ? c.points.wx : c.points.w, 0, 10).replace('>', ' step="0.5">')}${num(i, 'plx', c.points.lx != null ? c.points.lx : c.points.l, 0, 10).replace('>', ' step="0.5">')}</span></div>`);
          if (c.type === 'swiss') more.push(field(T('opt_pts_bye'), num(i, 'pbye', c.points.bye != null ? c.points.bye : c.points.w, 0, 10)));
          more.push(tbList(i, c));
          // Trận không đấu (miễn đấu, thắng / thua do vắng mặt): theo FIDE / như bản cũ
          more.push(field(T('opt_unplayed'), sel(i, 'unplayed', [['fide', T('unplayed_fide')], ['raw', T('unplayed_raw')]], c.unplayed || 'fide')));
          more.push(`<details class="tb-help"><summary>${esc(T('tb_help'))}</summary><dl>${TIEBREAKS.map((x) => `<dt>${esc(T('tb_' + x))}</dt><dd>${esc(T('tbx_' + x))}</dd>`).join('')}</dl></details>`);
        }
      }
      // Thụy Sĩ theo số thắng / thua: ai đủ số thắng đều đi tiếp (không cần ô số người đi tiếp)
      if (!last && !c.record && !c.gate && !c.advanceMode && c.type !== 'gsl' && c.type !== 'kings') f.push(field(T(c.season ? 'adv_per_conf' : c.type === 'roundrobin' && !c.league ? 'adv_per_group' : 'adv_total'), num(i, 'advance', c.advance, c.routes ? 0 : 1, c.type === 'race' ? 512 : 32))); // race: tới MAX_RACE_HEATS (512) như máy chủ
      const del = st.length > 1 ? `<button type="button" class="ghost sm icon" data-sact="del" data-i="${i}" title="${esc(T('stage_remove'))}" aria-label="${esc(T('stage_remove'))}">${icon('close')}</button>` : '';
      // Giải offline: ô ít dùng (bridge, đích đội bị loại, trận phụ, vào thẳng, King of the Hill…) đang để mặc định thì chuyển
      // vào khối thu gọn – ô đã đặt giá trị (mẫu giải, người dùng) vẫn hiện ngoài để không giấu cấu hình đang dùng
      if (ctx.ext) {
        const keep = [], rare = [];
        for (const h of f) (FD.RARE.has((/data-k="([^"]+)"/.exec(h) || [])[1]) && FD.isDefault(h) ? rare : keep).push(h);
        f.length = 0;
        f.push(...keep);
        more.unshift(...rare);
      }
      // Giải offline: khối "Tuỳ chọn nâng cao" của giai đoạn thu gọn sẵn (ít dùng – form ngắn hơn), dòng tóm tắt giá trị đang
      // đặt; mở / đóng được nhớ qua các lần vẽ lại (tour-stage-fold.js). Trang nâng cao giải Caro giữ như cũ (luôn mở).
      const extra = !more.length ? '' : ctx.ext
        ? `<details class="sc-more fold-more" data-si="${i}" ${FD.open.has(i) ? 'open' : ''}><summary><b>${esc(T('stage_more'))}</b><span class="ellip muted">${esc(FD.summary(c, { gfOf, tbsOf }))}</span></summary><div class="sc-body">${more.join('')}</div></details>`
        : `<div class="sc-more"><b>${esc(T('stage_more'))}</b><div class="sc-body">${more.join('')}</div></div>`;
      return `<div class="stage-card"><div class="sc-head"><b>${esc(T('stage_n', { n: i + 1 }))}</b>${last && st.length > 1 ? ` <span class="muted">${esc(T('stage_final'))}</span>` : ''}${del}</div><div class="sc-body">${f.join('')}</div>${extra}</div>`;
    });
    const arrows = [];
    st.forEach((c, i) => { arrows.push(stageName(c)); if (i < st.length - 1) arrows.push(advText(c) + (st[i + 1].direct ? ' ' + T('adv_direct', { n: st[i + 1].direct }) : '') + (c.skip && i + 2 < st.length ? ' ' + T('adv_skip', { n: c.skip }) : '') + (c.routes && K.routeEdit ? ' ' + K.routeEdit.flow(c) : '')); });
    return `<p class="flow">${arrows.map((x, i) => (i % 2 ? `<span class="muted">→ ${esc(x)} →</span>` : `<b>${esc(x)}</b>`)).join(' ')}</p>
      ${cards.join('<div class="sc-arrow">↓</div>')}
      ${st.length < (ctx.ext ? MAX_EXT : MAX) ? `<button type="button" class="ghost sm" data-sact="add">${icon('plus')}${esc(T('stage_add'))}</button>` : ''}`;
  }

  /** Sửa một ô của giai đoạn. Trả true nếu đã đổi. */
  function change(stages, el) {
    const i = Number(el.dataset.i), k = el.dataset.k;
    const c = stages && stages[i];
    if (!c || !k) return false;
    const v = STRING_KEYS.includes(k) ? el.value : Number(el.value);
    const clamp = (n) => Math.max(Number(el.min), Math.min(Number(el.max), Math.floor(n) || 0));
    if (k === 'type') {
      const nc = DEFAULT[v] ? DEFAULT[v]() : K.kindOf && K.kindOf(v) ? K.kindOf(v).def() : DEFAULT.single();
      nc.bestOf = c.bestOf;
      if (i === stages.length - 1) delete nc.advance; // giai đoạn cuối không có "đi tiếp"
      else if (nc.advance == null) nc.advance = 1; // loại trực tiếp làm giai đoạn giữa: mặc định vô địch nhánh đi tiếp
      stages[i] = nc;
    } else if (k === 'score') { // đổi cách tính hệ Race: dọn tuỳ chọn không còn dùng
      c.score = v;
      for (const k2 of ['kinds', 'bonus', 'par', 'input', 'cut', 'po', 'kill', 'mp', 'rot', 'head', 'groups', 'tb', 'gate', 'carry', 'circuit', 'dmg', 'weekly', ...(K.raceEdit ? K.raceEdit.keys : [])]) delete c[k2];
      if (v === 'gt') { Object.assign(c, { bonus: true, kinds: gtKinds(c) }); delete c.table; delete c.teams; delete c.heat; }
      else if (v === 'golf') { const g = golfStage(); Object.assign(c, { events: c.events > 1 ? c.events : 4, input: g.input, par: g.par, po: g.po }); if (c.events > 2) c.cut = { after: 2, top: 50 }; delete c.table; delete c.teams; delete c.heat; }
      else if (K.raceEdit && K.raceEdit.init(c, v)) { /* cách tính mới: giá trị mặc định (otour-race-edit.js) */ }
      else if (v === 'points' && !c.table) c.table = DEFAULT.race().table;
    } else if (K.raceEdit && K.raceEdit.change(c, k, el, clamp)) { /* golf, omnium, mass start… (otour-race-edit.js) */ }
    else if (k === 'kind') { c.kinds = gtKinds(c); if (GT_KINDS.includes(v)) c.kinds[Number(el.dataset.n)] = v; }
    else if (k === 'gmode') {
      if (v === 'size') { delete c.groups; c.groupSize = 4; } else { delete c.groupSize; c.groups = 2; }
    } else if (k === 'reset') { c.gf = el.checked ? '2' : '1'; c.reset = el.checked; }
    else if (k === 'gf') { c.gf = v; c.reset = v === '2'; }
    else if (k === 'thirdPlace' || k === 'place' || k === 'placeRest') {
      // Mọi thay đổi trận xếp hạng đều chuyển sang danh sách cặp hạng (places)
      const size = Number(el.dataset.size) || 1024;
      const set = new Set(placesOf(c, size));
      const list = k === 'thirdPlace' ? [3] : k === 'place' ? [Number(el.dataset.p)] : Array.from({ length: (size - PLACE_CHIPS) / 2 }, (_, j) => PLACE_CHIPS + 1 + 2 * j);
      for (const p of list) { if (el.checked) set.add(p); else set.delete(p); }
      setPlaces(c, [...set]);
    } else if (k === 'mpMode') { // match point: tắt / ngưỡng cố định / theo đội dẫn đầu sau N trận
      if (v === 'at') c.mp = { at: 50 }; else if (v === 'after') c.mp = { after: Math.max(1, Math.min((c.events || 2) - 1, Math.ceil((c.events || 2) * 2 / 3))), plus: 10 }; else delete c.mp;
    } else if (k === 'mpAt') c.mp = { ...c.mp, at: clamp(v) };
    else if (k === 'mpMin') { c.mp = { at: 50, ...c.mp }; if (clamp(v) > 1) c.mp.min = clamp(v); else delete c.mp.min; }
    else if (k === 'mpAfter' || k === 'mpPlus') c.mp = { after: 1, plus: 10, ...c.mp, [k === 'mpAfter' ? 'after' : 'plus']: clamp(v) };
    else if (k === 'boSemi' || k === 'boFinal' || k === 'boDecider' || k === 'bestOf') c[k] = el.value === 'c' ? 9 : Number(el.value) || (k === 'bestOf' ? 1 : 0);
    else if (k === 'boSemiN' || k === 'boFinalN' || k === 'boDeciderN' || k === 'bestOfN') {
      let n = clamp(v);
      if (n % 2 === 0) n = n < MAX_BO ? n + 1 : n - 1; // Bo luôn là số lẻ
      c[k.slice(0, -1)] = n;
    }
    else if (K.seasonEdit && K.seasonEdit.change(c, k, el)) { /* mùa giải kiểu Mỹ (otour-season-edit.js) */ }
    else if (K.playoffEdit && K.playoffEdit.change(stages, i, k, el)) { /* playoff kiểu Mỹ (otour-playoff-edit.js) */ }
    else if (K.routeEdit && K.routeEdit.change(stages, i, k, el)) { /* dải hạng, cổng thắng trận, mang điểm (otour-route-edit.js) */ }
    else if (K.kindOf && K.kindOf(c.type) && K.kindOf(c.type).change(stages, i, k, el)) { /* nhánh đồ thị… (registry) */ }
    else if (K.repEdit && K.repEdit.change(c, k, el)) { /* vòng vớt kiểu Olympic (otour-graph-ui.js) */ }
    else if (K.swissEdit && K.swissEdit.change(c, k, el)) { /* Thụy Sĩ: King of the Hill, Gibson, cắt theo số thua */ }
    else if (K.ladderEdit && K.ladderEdit.change(c, k, el)) { /* thang ván */ }
    else if (k === 'league') {
      if (el.checked) { c.league = { games: 8, pots: 4 }; delete c.groupSize; c.groups = 1; c.meetings = 1; } else delete c.league;
    } else if (k === 'lgGames' || k === 'lgPots') c.league = { games: 8, pots: 4, ...c.league, [k === 'lgGames' ? 'games' : 'pots']: clamp(v) };
    else if (k === 'record') { if (el.checked) c.record = { win: 3, lose: 3, bo: 3 }; else delete c.record; }
    else if (k === 'recWin' || k === 'recLose') c.record = { win: 3, lose: 3, ...c.record, [k === 'recWin' ? 'win' : 'lose']: clamp(v) };
    else if (k === 'recBo') c.record.bo = Number(el.value) || 0;
    else if (k === 'size') { if (v === 8) c.size = 8; else delete c.size; c.advance = (c.size || 4) / 2; if (c.skip) c.skip = Math.min(c.skip, c.advance - 1); }
    else if (k === 'tbm') { if (v === 'match' || v === 'h2h') c.tbm = v; else delete c.tbm; }
    else if (k === 'drawRec') { if (el.checked) c.draw = 'record'; else delete c.draw; }
    else if (k === 'tb') { if (v === 'pubg' || v === 'pubg_k') c.tb = v; else delete c.tb; }
    else if (k === 'groups' && c.type === 'race') { const g = clamp(v); if (g >= 2) { c.groups = g; delete c.rot; delete c.mp; delete c.heat; } else delete c.groups; }
    else if (k === 'head') { const h = String(el.value).split(/[\s,;]+/).filter(Boolean).map((x) => Math.max(0, Math.min(1000, Math.floor(Number(x)) || 0))).slice(0, 64); if (h.some((x) => x > 0)) c.head = h; else delete c.head; }
    else if (k === 'table') c.table = String(el.value).split(/[\s,;]+/).filter(Boolean).map((x) => Math.max(0, Math.min(1000, Math.floor(Number(x)) || 0))).slice(0, 64);
    else if (k === 'path') { if (el.checked) c.path = 'groups'; else delete c.path; } // nhánh theo vị trí trong bảng (otour-path.js)
    else if (el.type === 'checkbox') c[k] = el.checked;
    else if (k === 'tbAdd') {
      const tbs = tbsOf(c);
      if (!tbChoices(c).includes(v) || tbs.includes(v)) return false;
      c.tiebreaks = [...tbs, v];
    } else if (k === 'pwx' || k === 'plx') c.points[k.slice(1)] = Math.max(0, Math.min(10, Math.round(v * 2) / 2 || 0)); // nửa điểm (Norway Chess 1,5 / 1)
    else if (k[0] === 'p' && ['pw', 'pd', 'pl', 'pgw', 'pgt', 'pbye'].includes(k)) c.points[k.slice(1)] = clamp(v);
    else if (el.tagName === 'SELECT') c[k] = v;
    else if (Number.isFinite(v)) c[k] = clamp(v);
    if (k === 'events' && c.mp && c.mp.after) { if (c.events < 2) delete c.mp; else c.mp.after = Math.min(c.mp.after, c.events - 1); }
    if (k === 'events' && c.score === 'gt') c.kinds = gtKinds(c); // đổi số chặng: giữ loại các chặng đầu
    if (k === 'events' && c.score === 'golf' && c.cut) { if (c.events < 2) delete c.cut; else c.cut.after = Math.min(c.cut.after, c.events - 1); }
    // `skip` (vào thẳng giai đoạn 3) chỉ có nghĩa ở giai đoạn 1 của giải từ 3 giai đoạn trở lên
    stages.forEach((x, j) => { if (x.skip != null && !(x.skip > 0 && j === 0 && stages.length >= 3)) delete x.skip; });
    dropPlayoff(stages);
    if (K.routeEdit) K.routeEdit.clean(stages);
    return true;
  }

  /** Playoff kiểu Mỹ chỉ có nghĩa ngay sau mùa giải (như normalizeStages của máy chủ): bỏ khi mùa giải bị tắt / xoá. */
  function dropPlayoff(stages) {
    stages.forEach((c, i) => { if (c.playoff && !(i > 0 && stages[i - 1].season)) { delete c.playoff; delete c.boRounds; } });
  }

  /** Đặt danh sách cặp hạng (bỏ cách ghi cũ placement / thirdPlace). */
  function setPlaces(c, list) {
    c.places = [...new Set(list)].filter((p) => p >= 3 && p % 2 === 1).sort((a, b) => a - b);
    c.placement = false;
    c.thirdPlace = c.places.includes(3);
  }

  /** Nút thêm / bỏ giai đoạn. Trả true nếu đã đổi. */
  /** max: số giai đoạn tối đa (giải offline: MAX_EXT). */
  function click(stages, b, max = MAX) {
    const c = stages[Number(b.dataset.i)];
    if (b.dataset.sact === 'placeAll' && c) { setPlaces(c, Array.from({ length: Number(b.dataset.size) / 2 - 1 }, (_, j) => 3 + 2 * j)); return true; }
    if (b.dataset.sact === 'placeNone' && c) { setPlaces(c, []); return true; }
    // Chỉ số phụ: đổi thứ tự / bỏ
    if (/^tb(Up|Down|Del)$/.test(b.dataset.sact) && c) {
      const tbs = [...tbsOf(c)], n = Number(b.dataset.n), act = b.dataset.sact;
      if (!(n >= 0 && n < tbs.length)) return false;
      if (act === 'tbDel') tbs.splice(n, 1);
      else {
        const m = act === 'tbUp' ? n - 1 : n + 1;
        if (m < 0 || m >= tbs.length) return false;
        [tbs[n], tbs[m]] = [tbs[m], tbs[n]];
      }
      c.tiebreaks = tbs;
      return true;
    }
    const RE = K.routeEdit;
    if (b.dataset.sact === 'add' && stages.length < max) { stages.unshift(DEFAULT.roundrobin()); if (RE) RE.shift(stages, 0, 1); if (FD) FD.shift(0, 1); }
    else if (b.dataset.sact === 'del' && stages.length > 1) {
      if (RE) RE.shift(stages, Number(b.dataset.i), -1); // dời đích các dải hạng trước khi bỏ giai đoạn
      if (FD) FD.shift(Number(b.dataset.i), -1); // khối "Tuỳ chọn nâng cao" đang mở đi theo giai đoạn của nó
      stages.splice(Number(b.dataset.i), 1);
      const last = stages[stages.length - 1];
      if (last) delete last.advance; // giai đoạn cuối không có "đi tiếp"
      if (last && (last.type === 'kings' || (K.kindOf && K.kindOf(last.type) && K.kindOf(last.type).mid))) stages[stages.length - 1] = DEFAULT.single(); // chỉ ở giữa: vòng tranh hạt giống, pool
    } else return false;
    // Giai đoạn đứng trước phải là vòng tròn / Thụy Sĩ và có số người đi tiếp
    stages.forEach((c, i) => {
      if (i < stages.length - 1 && !c.points && c.type !== 'race' && c.type !== 'gsl' && c.type !== 'kings' && !((c.type === 'single' || c.type === 'double' || (K.kindOf && K.kindOf(c.type))) && c.advance)) stages[i] = DEFAULT.roundrobin();
      else if (i < stages.length - 1 && !c.advance && c.type !== 'kings') c.advance = Object.prototype.hasOwnProperty.call(DEFAULT, c.type) ? DEFAULT[c.type]().advance : 1;
    });
    dropPlayoff(stages);
    if (RE) RE.clean(stages);
    return true;
  }

  K.stageEdit = { DEFAULT, MAX, MAX_EXT, gtStage, golfStage, html, change, click, tbsOf, gfOf, placesOf, TIEBREAKS };
})();
