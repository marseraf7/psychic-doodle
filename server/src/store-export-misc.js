/*
 * Xuất dữ liệu cá nhân – phần còn lại (trộn vào ExportStore – store-export.js): tiến độ Giải đố / Storm, hạng đấu tuần,
 * ván chơi theo lượt, bài nghiên cứu lớp học, nguồn người chơi, báo cáo mình đã gửi, điểm phân tích mình đã gửi.
 * Chỉ phần của CHÍNH người này; người khác chỉ hiện bằng tên hiển thị.
 */
'use strict';
const { EvalCache } = require('./evalcache.js');
const { iso, parse, scrubIds } = require('./store-export-util.js');

class ExportMisc {
  /** Tiến độ (Giải đố, Storm, chuỗi ngày, huy hiệu, thang bot – JSON gốc) + các lượt Storm đã kiểm. */
  expProgress(uid) {
    const p = this.db.prepare('SELECT data, updated FROM user_progress WHERE uid = ?').get(uid);
    return {
      data: p ? parse(p.data, null) : null,
      updatedAt: p ? iso(p.updated) : null,
      stormRuns: this.db.prepare('SELECT week, score, at FROM storm_runs WHERE uid = ? ORDER BY id').all(uid).map((r) => ({ week: r.week, score: r.score, at: iso(r.at) })),
    };
  }

  /** Hạng đấu tuần: bậc, các tuần đã vào nhóm, kết quả tuần đã chốt, kết quả theo cặp với đối thủ (tên hiển thị). */
  expLeague(uid) {
    const db = this.lg();
    const div = db.prepare('SELECT div, best FROM league_div WHERE uid = ?').get(uid);
    const pairs = db.prepare('SELECT week, a, b, res FROM league_pairs WHERE a = ? OR b = ? ORDER BY week').all(uid, uid).map((r) => {
      const mine = r.a === uid;
      const other = this.users.get(mine ? r.b : r.a);
      const word = { a: mine ? 'win' : 'loss', b: mine ? 'loss' : 'win', d: 'draw' }; // res: 'a' / 'b' / 'd' theo thứ tự ván (a < b)
      return { week: r.week, opponent: other ? other.name : null, results: [...r.res].map((ch) => word[ch]).filter(Boolean) };
    });
    return {
      division: div ? { current: div.div, best: div.best } : null,
      weeks: db.prepare('SELECT week, div, grp, pts, games, last FROM league_week WHERE uid = ? ORDER BY week').all(uid)
        .map((r) => ({ week: r.week, division: r.div, group: r.grp, points: r.pts, games: r.games, lastPointAt: iso(r.last) })),
      history: db.prepare('SELECT week, div, rank, size, outcome FROM league_hist WHERE uid = ? ORDER BY week').all(uid)
        .map((r) => ({ week: r.week, division: r.div, rank: r.rank, groupSize: r.size, outcome: r.outcome })),
      pairs,
    };
  }

  /** Ván chơi theo lượt / lời mời (bảng corr_games): id người khác thay bằng tên hiển thị. */
  expCorr(uid) {
    return this.corrDb().prepare('SELECT data FROM corr_games WHERE x = ? OR o = ? ORDER BY updated').all(uid, uid).map((r) => {
      const g = parse(r.data);
      if (!g) return null;
      const x = g.x === uid;
      const { x: _x, o: _o, from, xName, oName, ...rest } = g;
      return scrubIds({ ...rest, mySide: x ? 'X' : 'O', opponent: (x ? oName : xName) || null, invitedByMe: from === uid,
        created: iso(g.created), updated: iso(g.updated), deadline: iso(g.deadline), lastAt: iso(g.lastAt) }, uid, this.users);
    }).filter(Boolean);
  }

  /** Bài nghiên cứu lớp học do người này tạo (bảng class_studies): toàn bộ nội dung. */
  expStudies(uid) {
    return this.clsDb().prepare('SELECT data FROM class_studies WHERE owner = ? ORDER BY updated').all(uid)
      .map((r) => scrubIds(parse(r.data, null), uid, this.users)).filter(Boolean);
  }

  /** Nguồn người chơi (store-sources.js): kênh + mã chiến dịch lần đầu, các ngày có hoạt động. Không có IP / User-Agent. */
  expAcquisition(uid) {
    const db = this.src();
    const pid = 'u_' + uid;
    const first = db.prepare('SELECT day, src, ref FROM src_first WHERE pid = ?').get(pid);
    return {
      first: first ? { day: first.day, source: first.src, campaign: first.ref || null } : null,
      activeDays: db.prepare('SELECT day, games FROM src_active WHERE pid = ? ORDER BY day').all(pid).map((r) => ({ day: r.day, onlineGames: r.games })),
    };
  }

  /**
   * Báo cáo do CHÍNH người này gửi (người hoặc nội dung – store-moderation.js). Đối tượng bị báo cáo chỉ có tên hiển thị của chủ nội dung;
   * mã nội dung (contentId) chỉ có với CLB / giải / ảnh / bài nghiên cứu (mã công khai), KHÔNG có với ảnh đại diện / giới thiệu (mã người khác).
   * Ảnh chụp cuộc trò chuyện đính kèm và bằng chứng nội dung không xuất (có dữ liệu của người kia).
   */
  expReports(uid) {
    return this.db.prepare('SELECT target, reason, context, created, kind, ref, note, status, resolved_at FROM reports WHERE reporter = ? ORDER BY id').all(uid).map((r) => {
      const t = this.users.get(r.target);
      const kind = r.kind || 'user';
      return {
        reportedAt: iso(r.created), kind, reason: r.reason, note: r.note || '', about: t ? { displayName: t.name } : null,
        ...(r.ref && !['user', 'avatar', 'bio'].includes(kind) ? { contentId: r.ref } : {}),
        conversationSnapshotAttached: !!r.context,
        status: r.status || 'open', resolvedAt: r.resolved_at ? iso(r.resolved_at) : null,
      };
    });
  }

  /** Điểm phân tích ván đã gửi cho bộ nhớ dùng chung (evalcache.js): chỉ đếm – mã người gửi là HMAC, mỗi dòng là một thế cờ. */
  expEvalSub(uid) {
    let n = { n: 0, first: null, last: null };
    try {
      n = this.db.prepare('SELECT COUNT(*) AS n, MIN(at) AS first, MAX(at) AS last FROM eval_sub WHERE who = ?').get(EvalCache.who(uid));
    } catch (e) { /* chưa có khoá bí mật: coi như không có */ }
    return { submissions: n.n, firstAt: iso(n.first), lastAt: iso(n.last) };
  }
}

module.exports = { ExportMisc };
