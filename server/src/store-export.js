/*
 * Xuất dữ liệu cá nhân (GDPR Điều 15 + 20, Nghị định 356/2025 Điều 5; docs/phap-ly-tuan-thu-02-12-2026.md mục A3):
 * exportUser(u) gom MỌI dữ liệu của một tài khoản thành một đối tượng JSON (hub/data-export.js gửi cho chính người đó).
 * Trộn vào Store.prototype (store.js). Chỉ ĐỌC. Chia ba file cho dễ sửa:
 *   store-export.js        – (file này) hằng số phủ / loại trừ, khung kết quả, tài khoản, điểm, ván, bạn bè, tin nhắn, thiết bị
 *   store-export-talk.js   – câu lạc bộ (+ chat / diễn đàn), giải trực tuyến, giải offline, ảnh trong mô tả
 *   store-export-misc.js   – tiến độ / Storm, hạng đấu tuần, ván theo lượt, lớp học, nguồn người chơi, báo cáo, điểm phân tích
 *
 * Phản chiếu Store.deleteUser (store.js): mọi bảng mà deleteUser xoá / sửa của người đó PHẢI nằm trong EXPORT_COVERS (kèm khoá
 * trong kết quả) hoặc EXPORT_EXCLUDED (kèm lý do). Bài thử server/test/data-export.test.js đọc mã nguồn deleteUser và báo đỏ nếu
 * có bảng mới mà chưa khai báo ở đây – thêm bảng vào deleteUser thì phải quyết định luôn xuất hay loại.
 * Quy ước: khoá tiếng Anh, ngày ISO 8601, KHÔNG có id / IP / mã băm của người khác (người khác chỉ hiện bằng tên hiển thị).
 */
'use strict';
const { TERMS_VERSION } = require('./terms.js');
const { iso, plain, parse, imageOf, isoAt, perfIso } = require('./store-export-util.js');
const { ExportTalk } = require('./store-export-talk.js');
const { ExportMisc } = require('./store-export-misc.js');

const FORMAT = 'caro-export-1';
// Tin gửi qua WebSocket: server.js ngắt kết nối nếu còn > 2 MB chưa gửi hết khi đẩy tin kế tiếp (MAX_BUFFERED) – bản xuất lớn hơn ngưỡng này
// thì không nhúng ảnh (base64) mà chỉ ghi đường dẫn công khai của từng ảnh (/api/timg/<mã>), ghi truncated: ['imageFiles'].
const MAX_BYTES = 1500 * 1024;
const DRAW = 3; // winner = 3: ván hoà (room.js)

/** Bảng CSDL → đường dẫn khoá trong kết quả (dấu chấm = khoá lồng) nơi dữ liệu của bảng đó nằm. */
const EXPORT_COVERS = {
  users: 'account', // tài khoản (users.data JSON): hồ sơ, điểm, cài đặt – account, ratings, friends
  sessions: 'devices',
  games: 'games',
  user_games: 'games',
  fp_game: 'games', // số lần rời tab của chính mình, gắn vào từng ván (games[].leftTab)
  h2h: 'headToHead',
  dm: 'messages.sent',
  dm_read: 'messages.readState',
  avatars: 'account.avatar',
  host_links: 'account.linkedProviders',
  rating_hist: 'ratingHistory',
  tour_imgs: 'images',
  offline_tours: 'offlineTournaments',
  tours: 'tournaments', // giải trực tuyến (hub dọn: tourUserGone) – phần liên quan tới người này
  clubs: 'clubs.memberships', // CLB (hub dọn: clubUserGone)
  club_chat: 'clubs.chatMessages',
  club_topics: 'clubs.forumTopics',
  club_posts: 'clubs.forumPosts',
  user_progress: 'progress.data',
  storm_runs: 'progress.stormRuns',
  league_div: 'league.division',
  league_week: 'league.weeks',
  league_hist: 'league.history',
  league_pairs: 'league.pairs',
  corr_games: 'correspondenceGames',
  class_studies: 'studies',
  src_first: 'acquisition.first',
  src_active: 'acquisition.activeDays',
  eval_sub: 'analysisContributions',
  reports: 'reportsFiled', // chỉ báo cáo CHÍNH người này gửi
};

/** Bảng deleteUser xoá nhưng KHÔNG xuất, kèm lý do (người khác / bí mật / quản trị). */
const EXPORT_EXCLUDED = {
  resets: 'password-reset code hash: a secret, not personal content',
  rated_pairs: 'anti-farming counter (pairs of accounts per day), pruned daily; only holds other players\' ids',
  fp_queue: 'administrator review queue for fair-play checks, kept for administrators (like reports about you)',
  host_unlinked: 'security tombstone (external id + unlink time) that blocks replay of old Telegram/VK launch data',
};

/** Nội dung bản xuất KHÔNG có (ghi vào kết quả, `notes`). */
const NOTES = [
  'Password hash, login-session hashes and password-reset codes are never exported (secrets).',
  'Private messages: only the messages YOU sent are exported. Messages written by other people are not included.',
  'Reports filed by OTHER people about you are kept for administrators and are not included. For reports you filed, the attached conversation snapshot and any content evidence captured for serious reports are not exported because they contain other people\'s data. Evidence and the moderation log are retained for legal compliance (evidence 180 days, log 12 months) and are not deleted with an account.',
  'Other people appear only by display name (and username for friends). Their ids, e-mail addresses and IP addresses are not included.',
  'Fair-play review queue entries and internal anti-abuse flags are kept for administrators and are not included.',
  'Games are kept for the most recent 300 per account; older games no longer exist on the server.',
  'Offline tournaments you created are exported in full; they may contain names and answers of participants that you entered.',
  'Tournament and club data belonging to other organisers is limited to your own entries (registration, role, your own messages).',
];

class ExportStore {
  /**
   * Toàn bộ dữ liệu của tài khoản u. maxBytes: vượt cỡ này (JSON) thì không nhúng ảnh (chỉ giữ đường dẫn) và ghi truncated: ['imageFiles'].
   * @returns {object} đối tượng JSON thuần (chưa chuỗi hoá)
   */
  exportUser(u, { maxBytes = MAX_BYTES } = {}) {
    this.flush(); // ghi nốt hàng đợi (CLB, giải, giải offline do hub giữ trong RAM) để đọc đủ từ CSDL
    const out = {
      format: FORMAT,
      exportedAt: iso(Date.now()),
      termsVersion: TERMS_VERSION,
      notes: NOTES,
      truncated: [],
      account: this.expAccount(u),
      ratings: this.expRatings(u),
      ratingHistory: this.expRatingHistory(u.id),
      headToHead: this.expH2h(u.id),
      games: this.expGames(u.id),
      friends: this.expFriends(u),
      messages: this.expMessages(u.id),
      clubs: this.expClubs(u),
      tournaments: this.expTours(u),
      offlineTournaments: this.expOfflineTours(u),
      images: this.expImages(u.id),
      progress: this.expProgress(u.id),
      league: this.expLeague(u.id),
      correspondenceGames: this.expCorr(u.id),
      studies: this.expStudies(u.id),
      acquisition: this.expAcquisition(u.id),
      devices: this.expDevices(u.id),
      reportsFiled: this.expReports(u.id),
      analysisContributions: this.expEvalSub(u.id),
    };
    if (JSON.stringify(out).length > maxBytes) {
      const n = out.images.length;
      out.images = out.images.map(({ dataUrl, ...rest }) => ({ ...rest, path: '/api/timg/' + rest.id })); // bỏ phần base64, giữ đường dẫn
      out.truncated.push('imageFiles');
      out.notes = [...NOTES, `Image files were not embedded because the download would be too large (${n} image(s)). Each image is still available on the service at the address given in its "path" field, for as long as the account exists.`];
    }
    return out;
  }

  // ------------------------------------------------------------ Tài khoản
  expAccount(u) {
    const { id, username, name, email, created, pass, emailPending, google, terms, bio, tz, tzName, histVis, avatar,
      friends, incoming, outgoing, blocked, stats, rating, rated, pools, wstreak, lstreak, tours, perf, act, titles,
      adminBind, ...other } = u; // phần còn lại (ghi chú giải, mẫu giải, cư xử…): dữ liệu riêng của người này, xuất nguyên
    void [friends, incoming, outgoing, blocked, stats, rating, rated, pools, wstreak, lstreak, tours, perf, act, titles, adminBind, avatar];
    const img = this.db.prepare('SELECT type, data FROM avatars WHERE uid = ?').get(id);
    return {
      id, username, displayName: name,
      email: email || null,
      pendingEmail: emailPending && emailPending.expires > Date.now() ? emailPending.email : null, // chờ xác minh (không có mã)
      createdAt: iso(created),
      hasPassword: !!pass, // băm mật khẩu KHÔNG xuất
      google: google ? { linked: true, email: google.email || null, subject: google.sub } : { linked: false },
      linkedProviders: this.db.prepare('SELECT provider, ext_id, at FROM host_links WHERE uid = ? ORDER BY provider').all(id)
        .map((r) => ({ provider: r.provider, externalId: r.ext_id, linkedAt: iso(r.at) })), // Telegram / VK / CrazyGames
      avatar: img ? imageOf(img.type, img.data) : null,
      bio: bio || '',
      terms: terms ? { acceptedVersion: terms.v, acceptedAt: iso(terms.at) } : null,
      privacy: { historyVisibility: histVis || 'public' }, // ai xem được Lịch sử đấu
      timezone: tz != null ? { offsetMinutes: tz, ...(tzName ? { name: tzName } : {}) } : null,
      titles: isoAt(titles),
      // Phần còn lại của hồ sơ: thông báo giải chưa nhận, mẫu giải đã lưu, lịch sử cư xử (cấm tìm trận)…
      otherFields: { ...other, ...(other.notes ? { notes: isoAt(other.notes) } : {}), ...(other.tourTpls ? { tourTpls: isoAt(other.tourTpls) } : {}),
        ...(other.play ? { play: { ...other.play, bans: isoAt(other.play.bans) } } : {}) },
    };
  }

  expRatings(u) {
    const pools = {};
    for (const [k, p] of Object.entries(u.pools || {})) pools[k] = { rating: Math.round(p.r), deviation: Math.round(p.rd), volatility: p.vol, games: p.n, lastGameAt: iso(p.at) };
    return {
      rating: u.rating, ratedGames: u.rated, pools, stats: u.stats,
      winStreak: u.wstreak, lossStreak: u.lstreak, tournamentStats: u.tours,
      performance: perfIso(u.perf), activityLast30Days: u.act || {}, // thống kê sâu (đối thủ chỉ có tên hiển thị)
    };
  }

  expRatingHistory(uid) {
    const out = {};
    for (const [pool, pts] of Object.entries(this.ratingPoints(uid))) out[pool] = pts.map(([at, r]) => ({ at: iso(at), rating: r }));
    return out;
  }

  /** Đối đầu: tên đối thủ (không id), thắng / thua / hoà nhìn từ phía mình. */
  expH2h(uid) {
    return this.db.prepare('SELECT a, b, a_wins, b_wins, draws FROM h2h WHERE a = ? OR b = ?').all(uid, uid).map((r) => {
      const mine = r.a === uid;
      const other = this.users.get(mine ? r.b : r.a);
      return { opponent: other ? other.name : null, wins: mine ? r.a_wins : r.b_wins, losses: mine ? r.b_wins : r.a_wins, draws: r.draws };
    });
  }

  // ------------------------------------------------------------ Ván đã chơi (tối đa 300 gần nhất)
  expGames(uid) {
    this.fp(); // bảng fp_game tạo lúc cần
    return this.db.prepare(`SELECT g.share, g.created, g.kind, g.time_limit, g.clock, g.opening, g.rule, g.x_id, g.x_name, g.o_name, g.winner, g.reason, g.moves,
        f.x_n, f.x_ms, f.o_n, f.o_ms FROM user_games ug JOIN games g ON g.id = ug.game_id LEFT JOIN fp_game f ON f.share = g.share
      WHERE ug.uid = ? ORDER BY g.id DESC LIMIT 300`).all(uid).map((g) => {
      const x = g.x_id === uid; // chỉ so sánh với id của mình; id đối thủ không ra khỏi hàm
      return {
        shareCode: g.share, playedAt: iso(g.created), type: g.kind, timeLimitSeconds: g.time_limit || 0, clock: g.clock || null,
        opening: g.opening || 'free', rule: g.rule || 'vn', mySide: x ? 'X' : 'O', opponent: (x ? g.o_name : g.x_name) || null,
        result: g.winner === DRAW ? 'draw' : g.winner === (x ? 1 : 2) ? 'win' : 'loss', reason: g.reason,
        moves: parse(g.moves, []),
        leftTab: g.x_n == null ? null : { count: x ? g.x_n : g.o_n, totalMs: x ? g.x_ms : g.o_ms }, // soát chơi đẹp: rời tab trong lượt của mình
      };
    });
  }

  // ------------------------------------------------------------ Bạn bè, chặn
  expFriends(u) {
    const view = (ids) => ids.map((id) => this.users.get(id)).filter(Boolean).map((x) => ({ username: x.username, displayName: x.name }));
    return { friends: view(u.friends), requestsReceived: view(u.incoming), requestsSent: view(u.outgoing), blocked: view(u.blocked) };
  }

  // ------------------------------------------------------------ Tin nhắn riêng: CHỈ tin do chính người này gửi
  expMessages(uid) {
    const sent = this.db.prepare('SELECT id, a, b, text, created FROM dm WHERE sender = ? ORDER BY id').all(uid).map((m) => {
      const to = this.users.get(m.a === uid ? m.b : m.a);
      return { to: to ? { username: to.username, displayName: to.name } : null, sentAt: iso(m.created), text: m.text };
    });
    const readState = this.db.prepare('SELECT peer, last_id FROM dm_read WHERE uid = ?').all(uid).map((r) => {
      const peer = this.users.get(r.peer);
      return { with: peer ? { username: peer.username, displayName: peer.name } : null, readUpTo: iso(plain(this.db.prepare('SELECT created FROM dm WHERE id = ?').get(r.last_id))?.created) };
    });
    return { sent, readState };
  }

  // ------------------------------------------------------------ Thiết bị / phiên đăng nhập (KHÔNG có mã băm phiên)
  expDevices(uid) {
    return this.sessionsOf(uid).map((s) => ({ createdAt: iso(s.created), lastActiveAt: iso(s.seen), platform: s.platform || null, userAgent: s.ua || null, ip: s.ip || null }));
  }
}

for (const part of [ExportTalk, ExportMisc]) for (const name of Object.getOwnPropertyNames(part.prototype)) {
  if (name !== 'constructor') Object.defineProperty(ExportStore.prototype, name, Object.getOwnPropertyDescriptor(part.prototype, name));
}

module.exports = { ExportStore, EXPORT_COVERS, EXPORT_EXCLUDED, EXPORT_NOTES: NOTES, EXPORT_FORMAT: FORMAT };
