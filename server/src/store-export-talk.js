/*
 * Xuất dữ liệu cá nhân – phần cộng đồng (trộn vào ExportStore – store-export.js): câu lạc bộ (thành viên, chat, diễn đàn, tin
 * toàn CLB), giải trực tuyến (vai trò, đăng ký, ván của mình), giải offline do người này tạo, ảnh trong mô tả.
 * Chỉ phần của CHÍNH người này: tin của người khác, danh sách người chơi khác trong giải / CLB không được xuất.
 */
'use strict';
const { iso, parse, imageOf, scrubIds } = require('./store-export-util.js');

// Trường cấu hình của giải do người này tạo (chỉ giá trị đơn giản – không kéo theo danh sách người chơi khác)
const TOUR_CONFIG = ['name', 'desc', 'format', 'status', 'timeLimit', 'minutes', 'rated', 'access', 'club', 'maxPlayers', 'rule', 'opening',
  'clock', 'seeding', 'offline', 'slug', 'recur', 'checkin', 'scoreMode', 'hideSeeds'];

class ExportTalk {
  expClubs(u) {
    const uid = u.id;
    const memberships = [];
    const names = new Map(); // id CLB → tên (cho chat / diễn đàn ở CLB đã rời)
    for (const r of this.db.prepare('SELECT data FROM clubs').all()) {
      const c = parse(r.data);
      if (!c) continue;
      names.set(c.id, c.name);
      const role = c.owner === uid ? 'owner' : (c.members && c.members[uid]) || null;
      const applied = (c.requests || []).includes(uid);
      const declined = (c.declined || []).some((x) => x.uid === uid);
      const banned = !!(c.banned && c.banned[uid]);
      if (!role && !applied && !declined && !banned) continue;
      memberships.push({
        id: c.id, name: c.name, status: c.status || null, role, joinedAt: iso(c.joinedAt && c.joinedAt[uid]),
        permissions: role === 'officer' ? (c.perms && c.perms[uid]) || null : null,
        pendingJoinRequest: applied, requestMessage: applied ? (c.reqMsg && c.reqMsg[uid]) || '' : null,
        requestDeclined: declined, removedFromClub: banned,
        mutedInClub: (c.muted || []).includes(uid), chatForumMuted: (c.talkMuted || []).includes(uid),
        // Tin toàn CLB chỉ lưu tên hiển thị người gửi: chỉ lấy khi mình là chủ / quản lý và trùng tên hiển thị
        broadcasts: role === 'owner' || role === 'officer' ? (c.msgs || []).filter((m) => m.by === u.name).map((m) => ({ at: iso(m.at), text: m.text })) : [],
      });
    }
    const club = (id) => ({ clubId: id, clubName: names.get(id) || null });
    return {
      memberships,
      chatMessages: this.db.prepare('SELECT club, at, text FROM club_chat WHERE uid = ? ORDER BY id').all(uid)
        .map((m) => ({ ...club(m.club), at: iso(m.at), text: m.text })),
      forumTopics: this.db.prepare('SELECT id, club, title, at, posts, pinned, locked FROM club_topics WHERE uid = ? ORDER BY id').all(uid)
        .map((t) => ({ topicId: t.id, ...club(t.club), title: t.title, createdAt: iso(t.at), posts: t.posts, pinned: !!t.pinned, locked: !!t.locked })),
      forumPosts: this.db.prepare(`SELECT p.id, p.club, p.topic, t.title AS topic_title, p.at, p.text, p.edited FROM club_posts p
        LEFT JOIN club_topics t ON t.id = p.topic WHERE p.uid = ? ORDER BY p.id`).all(uid)
        .map((p) => ({ postId: p.id, topicId: p.topic, topicTitle: p.topic_title || null, ...club(p.club), at: iso(p.at), editedAt: iso(p.edited), text: p.text })),
    };
  }

  /** Giải trực tuyến (bảng tours): giải mình tạo / đăng ký / làm ban tổ chức – chỉ phần của mình. */
  expTours(u) {
    const uid = u.id;
    const out = [];
    // Tìm nhanh theo chuỗi id trong bản JSON rồi kiểm lại chính xác (uid là 16 ký tự hex, không có ký tự đặc biệt của LIKE)
    for (const r of this.db.prepare('SELECT data FROM tours WHERE data LIKE ? ORDER BY created').all(`%${uid}%`)) {
      const t = parse(r.data);
      if (!t) continue;
      const player = (t.players || []).find((p) => p.uid === uid);
      const staff = (t.staff || []).find((s) => s.uid === uid);
      const creator = t.creator === uid;
      if (!player && !staff && !creator) continue;
      const nameOf = (id) => (t.players || []).find((p) => p.uid === id)?.name || this.users.get(id)?.name || null;
      const item = {
        id: t.id, name: t.name, status: t.status, startsAt: iso(t.startsAt), createdAt: iso(t.created), finishedAt: iso(t.finishedAt),
        roles: [creator && 'organizer', staff && 'co-organizer', player && 'player'].filter(Boolean),
        playerCount: (t.players || []).length,
        coOrganizerPermissions: staff ? staff.perms || [] : null,
        registration: null, games: [], settings: null,
      };
      if (player) {
        const { uid: _own, joined, ...rest } = player;
        item.registration = { joinedAt: iso(joined), ...rest };
      }
      // Ván của giải Arena (danh sách phẳng): chỉ ván mình đánh, đối thủ là tên hiển thị
      for (const g of t.games || []) {
        if (g.x !== uid && g.o !== uid) continue;
        const x = g.x === uid;
        item.games.push({ at: iso(g.at), shareCode: g.share || null, mySide: x ? 'X' : 'O', opponent: nameOf(x ? g.o : g.x),
          result: g.w == null ? 'draw' : g.w === uid ? 'win' : 'loss', myPoints: x ? g.px : g.po });
      }
      if (creator) {
        item.settings = {};
        for (const k of TOUR_CONFIG) if (t[k] != null && typeof t[k] !== 'object') item.settings[k] = t[k];
      }
      out.push(item);
    }
    return out;
  }

  /** Giải offline do người này tạo (bảng offline_tours): toàn bộ JSON, đã thay id tài khoản khác bằng tên hiển thị. */
  expOfflineTours(u) {
    return this.db.prepare('SELECT id, slug, name, status, access, created, updated, data FROM offline_tours WHERE owner = ? ORDER BY created').all(u.id)
      .map((r) => ({
        id: r.id, slug: r.slug || null, name: r.name, status: r.status, access: r.access, createdAt: iso(r.created), updatedAt: iso(r.updated),
        data: scrubIds(parse(r.data, null), u.id, this.users),
      }));
  }

  /** Ảnh đã tải lên cho mô tả giải / CLB / giới thiệu (bảng tour_imgs). */
  expImages(uid) {
    return this.db.prepare('SELECT id, type, at, data FROM tour_imgs WHERE uid = ? ORDER BY at').all(uid)
      .map((r) => ({ id: r.id, uploadedAt: iso(r.at), ...imageOf(r.type, r.data) }));
  }
}

module.exports = { ExportTalk };
