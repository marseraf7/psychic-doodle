/* Lõi Hub: trạng thái chung, kết nối, danh tính phiên, giới hạn tần suất, dọn dẹp. */
'use strict';
const { E, fmt } = require('../msg.js');
const R = require('../rating.js');
const { TERMS_VERSION, termsOk } = require('../terms.js');
const { DRAW } = require('../room.js');
const { OFFLINE_FORFEIT_MS, NEXT_GAME_MS, INVITE_TTL_MS, ROOM_IDLE_MS, SEAT_IDLE_MS, FAIL_WINDOW_MS, DRAW_COOLDOWN_MS, userPid, uidOf } = require('./shared.js');

class Hub {
  /**
   * sendMail(to, subject, text): gửi email đặt lại mật khẩu (null = tắt tính năng quên mật khẩu).
   */
  /**
   * minAppVersion / updateUrls: bản app điện thoại cũ hơn minAppVersion bị yêu cầu cập nhật
   * (updateUrls = { android, ios } – link cửa hàng). Bản web luôn là bản mới nhất nên không bị kiểm tra.
   */
  /** weeklyCup: biến môi trường cấu hình Giải tuần (weekly-cup.js) – null = tắt (test). */
  /** hostAuth: bộ kiểm dữ liệu khởi chạy Telegram / VK (../host-auth.js · makeHostAuth) – null = tắt (host-login.js). */
  constructor({ store, googleClientId = '', verifyGoogle = null, sendMail = null, timers = {}, minAppVersion = '', updateUrls = {}, admins = [], weeklyCup = null, hostAuth = null }) {
    this.store = store;
    this.hostAuth = hostAuth;
    this.minAppVersion = minAppVersion;
    this.updateUrls = updateUrls;
    this.sendMail = sendMail;
    this.googleClientId = googleClientId;
    this.verifyGoogle = verifyGoogle;
    // SECOND_MS: độ dài 1 "giây" của đồng hồ mỗi nước (test đặt nhỏ để chạy nhanh).
    this.T = { NEXT_GAME_MS, OFFLINE_FORFEIT_MS, INVITE_TTL_MS, SECOND_MS: 1000, DRAW_COOLDOWN_MS, MATCH_TICK_MS: 1000, LOBBY_DEBOUNCE_MS: 250,
      TOUR_TICK_MS: 1000, TOUR_CHECKIN_MS: 10 * 60 * 1000, TOUR_NOSHOW_MS: 2 * 60 * 1000, TOUR_MIN_LEAD_MS: 5 * 60 * 1000, TOUR_PUSH_MS: 300,
      ARENA_REST_MS: 3000, ARENA_REPEAT_MS: 20000, THROTTLE_SCALE: 1, FIRST_MOVE_MS: 30 * 1000, TOUR_DISPUTE_MS: 5 * 60 * 1000,
      CLUB_MSG_MS: 12 * 3600 * 1000, WEEKLY_TICK_MS: 10 * 60 * 1000, ...timers };
    // Quản trị viên: duyệt câu lạc bộ và giải đấu. Cấu hình theo tên đăng nhập, nhưng quyền
    // gắn theo ID tài khoản (H-S4): adminIds/adminBinds được bindAdmins() tra cứu lúc khởi động.
    this.admins = new Set(admins.map((a) => String(a).trim().toLowerCase()).filter(Boolean));
    this.adminIds = new Set(); // id tài khoản đang giữ quyền quản trị
    this.adminBinds = new Map(); // tên đăng nhập trong cấu hình -> id tài khoản đã gắn
    this.bindAdmins();
    this.byPid = new Map(); // pid -> Set<conn>
    this.names = new Map(); // pid khách -> tên
    this.rooms = new Map(); // mã phòng -> Room
    this.roomOf = new Map(); // pid -> mã phòng
    this.invites = new Map();
    this.offlineAt = new Map(); // pid -> thời điểm mất kết nối
    this.forfeitTimers = new Map(); // pid -> hẹn giờ xử thua khi mất kết nối
    this.reconnectHist = { s5: 0, s15: 0, s30: 0, s60: 0, s90: 0, gone: 0 }; // rớt mạng giữa ván: nối lại sau ≤5/15/30/60/90 s, hoặc quá hạn (xử thua / huỷ) – /api/stats
    this.heals = { clock: 0, forfeit: 0, stale: 0 }; // người gác (liveness.js): số lần phải dựng lại hẹn giờ của ván – /api/stats
    this.fails = new Map();
    this.queue = new Map(); // pid -> { pid, timeLimit, since }: hàng chờ tìm trận nhanh
    this.matchTimer = null;
    this.lobbyWatchers = new Set(); // kết nối đang mở sảnh phòng công khai
    this.lobbyTimer = null;
    this.loadClubs();
    this.loadTours();
    this.weeklyInit(weeklyCup); // Giải tuần: bảo đảm luôn có một giải sắp tới (weekly-cup.js)
    // Ván theo lượt (corr.js): máy chủ vừa ngừng bao lâu thì dời hạn chót thêm chừng ấy, trước lượt quét hết giờ đầu tiên
    this.safeTimer('corrBeat', () => this.corrBeat());
    this.sweeper = setInterval(() => this.safeTimer('sweep', () => this.sweep()), 60 * 1000);
    this.sweeper.unref?.();
  }

  close() {
    this.closed = true; // máy chủ đang tắt: bỏ qua các sự kiện đến muộn (CSDL sắp đóng)
    clearInterval(this.sweeper);
    this.safeTimer('corrBeat', () => this.corrBeat()); // nhịp cuối: lần khởi động sau bù đúng thời gian máy chủ tắt
    this.stopMatching();
    clearTimeout(this.lobbyTimer);
    clearInterval(this.tourTimer);
    clearInterval(this.wcTimer); // weekly-cup.js
    for (const t of (this.presenceTimers || new Map()).values()) clearTimeout(t); // lobby.js
    for (const timer of (this.tourPushTimers || new Map()).values()) clearTimeout(timer);
    // Hẹn giờ của từng phòng (hết giờ, xử thua khi mất kết nối, số người xem): chạy sau khi CSDL đã đóng sẽ ghi kết quả
    // ván vào CSDL đã đóng và làm sập tiến trình ("statement has been finalized")
    for (const room of this.rooms.values()) { clearTimeout(room.clockTimer); clearTimeout(room.watchTimer); }
    for (const t of this.forfeitTimers.values()) clearTimeout(t);
    for (const id of [...(this.clsPend || new Map()).keys()]) this.clsUnqueue(id); // classroom.js
  }

  /** Chạy một việc hẹn giờ của hub (quét dọn, nhịp giải đấu, ghép trận, đẩy cập nhật…):
   *  lỗi bất ngờ chỉ ghi log, không văng ra khỏi callback hẹn giờ làm sập tiến trình (H-S1). */
  safeTimer(name, fn) {
    try { fn(); } catch (e) { console.error(`[hub] lỗi ở việc hẹn giờ ${name}:`, e); }
  }

  connect(conn) {
    conn.pid = null;
    this.conns = (this.conns || 0) + 1;
  }

  disconnect(conn) {
    conn.gone = true; // lệnh bất đồng bộ (băm mật khẩu, Google) xong sau khi đóng: không gắn lại kết nối đã đóng
    const pid = conn.pid;
    this.conns = Math.max(0, (this.conns || 0) - 1);
    this.lobbyWatchers.delete(conn);
    if (this.closed) return;
    // try/finally: lỗi khi bỏ theo dõi (ván xem, giải…) không được chặn bước gỡ kết nối – kẻo người chơi "online ma"
    try { this.unwatch(conn); } finally {
      if (pid) {
        this.detach(conn);
        if (!this.isOnline(pid)) this.wentOffline(pid);
      }
    }
  }

  async handle(conn, raw) {
    if (this.closed) return;
    let msg;
    try {
      msg = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!msg || typeof msg.t !== 'string') throw new Error();
    } catch (e) {
      return conn.send({ t: 'error', code: 'bad_message', msg: fmt('bad_message') });
    }
    const fn = this['on_' + msg.t];
    if (!fn) return conn.send({ t: 'error', code: 'unsupported', msg: fmt('unsupported'), ctx: String(msg.t).slice(0, 40) });
    if (!conn.pid && msg.t !== 'hello') return conn.send({ t: 'error', code: 'no_hello', msg: fmt('no_hello') });
    const t0 = performance.now();
    try {
      await fn.call(this, conn, msg);
    } catch (e) {
      // Lỗi có mã (GameError) để client dịch; lỗi bất ngờ thì báo chung chung.
      if (e.code) conn.send({ t: 'error', code: e.code, args: e.args, msg: e.message, ctx: msg.t });
      else { this.crashed(msg.t); conn.send({ t: 'error', code: 'error', msg: fmt('error'), ctx: msg.t }); }
    }
    this.timed(msg.t, performance.now() - t0);
  }

  send(pid, obj) {
    const set = this.byPid.get(pid);
    if (set) for (const c of set) c.send(obj);
  }

  isOnline(pid) { return (this.byPid.get(pid)?.size || 0) > 0; }

  /** RTT (ms) máy chủ đo được của người chơi: kết nối nhanh nhất trong các tab đang mở; chưa đo thì 0. */
  lagOf(pid) {
    let best = null;
    for (const c of this.byPid.get(pid) || []) {
      const v = c.lag ? c.lag.value : null;
      if (v != null && (best == null || v < best)) best = v;
    }
    return best || 0;
  }

  attach(conn, pid) {
    if (conn.pid) this.detach(conn);
    conn.pid = pid;
    const u = uidOf(pid) && this.store.users.get(uidOf(pid));
    // Múi giờ thiết bị (nhật ký hoạt động, Tổng kết, trần Storm / ngày): số phút lệch + tên IANA nếu máy gửi; máy chỉ gửi số phút
    // thì bỏ tên cũ (không để tên của máy khác lệch với số phút của máy này)
    if (u && conn.tz != null && (u.tz !== conn.tz || (u.tzName || null) !== conn.tzName)) {
      u.tz = conn.tz;
      if (conn.tzName) u.tzName = conn.tzName; else delete u.tzName;
      this.store.touch(u);
    }
    if (u) this.maybeBindAdmin(u); // tên trong cấu hình quản trị mà chưa gắn với ai → gắn quyền theo ID (H-S4)
    this.srcSeen(conn, pid); // nguồn người chơi: lần đầu thấy + hoạt động trong ngày (sources.js)
    const first = !this.isOnline(pid);
    if (!this.byPid.has(pid)) this.byPid.set(pid, new Set());
    this.byPid.get(pid).add(conn);
    if (first) this.cameOnline(pid);
  }

  detach(conn) {
    const set = this.byPid.get(conn.pid);
    if (set) {
      set.delete(conn);
      if (!set.size) this.byPid.delete(conn.pid);
    }
    conn.pid = null;
  }

  cameOnline(pid) {
    this.offlineAt.delete(pid);
    const ft = this.forfeitTimers.get(pid);
    if (ft && ft.armedAt) this.noteReconnect(Date.now() - ft.armedAt); // nối lại trong hạn: đo thời gian rớt (docs/danh-gia-12-khai-niem-laplace)
    clearTimeout(ft);
    this.forfeitTimers.delete(pid);
    const room = this.roomFor(pid);
    if (room) this.broadcastRoom(room);
    this.notifyFriends(pid);
  }

  wentOffline(pid) {
    this.offlineAt.set(pid, Date.now());
    // Online lần cuối (bạn bè thấy "Offline · 5 phút trước" – lobby.js); hoạt động đang làm thì bỏ
    const u = uidOf(pid) && this.store.users.get(uidOf(pid));
    if (u) { u.seen = Date.now(); this.store.touch(u); }
    if (this.activity) this.activity.delete(pid);
    if (this.presenceAt) this.presenceAt.delete(pid);
    this.dequeue(pid);
    const room = this.roomFor(pid);
    if (room) {
      this.armForfeit(room, pid); // trước khi phát: roomView cần hạn xử thua để gửi offlineLeftMs
      this.broadcastRoom(room);
    }
    // Lời mời chưa trả lời của người này bị huỷ.
    for (const inv of [...this.invites.values()]) {
      if (inv.from === pid || inv.to === pid) this.dropInvite(inv, inv.from === pid ? ['inviter_offline'] : null);
    }
    this.notifyFriends(pid);
  }

  /** Người chơi mất kết nối trong lúc ván đang diễn ra (kể cả khi chưa ai đánh nước nào):
   *  quá hạn mà chưa quay lại thì xử thua. */
  armForfeit(room, pid) {
    if (this.isOnline(pid) || !room.active || !room.has(pid)) return;
    clearTimeout(this.forfeitTimers.get(pid));
    const game = room.gameNo;
    const t = setTimeout(() => {
      this.forfeitTimers.delete(pid);
      if (this.closed || this.isOnline(pid) || this.rooms.get(room.code) !== room) return;
      if (!room.active || room.gameNo !== game || !room.has(pid)) return;
      this.reconnectHist.gone++;
      const opp = room.opponentOf(pid);
      if (opp && !this.isOnline(opp.id) && !room.tour) {
        // Cả hai cùng mất kết nối (#140): huỷ ván thay vì xử thua người rớt trước — ván không ai
        // chơi thì không ai thua. Huỷ luôn hẹn giờ của đối thủ để không xử lý lần hai; ván kết thúc
        // kiểu 'abandoned' được settle() bỏ qua như 'abort' (không điểm, không hồ sơ, không lưu).
        // Ván của giải giữ cách cũ (xử thua 'timeout'): giải cần một kết quả để đi tiếp, và người rớt
        // trước vẫn khiếu nại mất kết nối được (tour-disputes) – huỷ ở đây thì Arena cộng điểm hoà,
        // nhánh đấu nhận ván không người thắng.
        clearTimeout(this.forfeitTimers.get(opp.id));
        this.forfeitTimers.delete(opp.id);
        room.finish(DRAW, 'abandoned');
      } else {
        room.finish(3 - room.sideOf(pid), 'timeout');
      }
      this.afterChange(room);
    }, this.T.OFFLINE_FORFEIT_MS);
    t.unref?.();
    t.armedAt = Date.now();
    t.dueAt = t.armedAt + this.T.OFFLINE_FORFEIT_MS; // roomView gửi phần còn lại cho client đếm ngược
    this.forfeitTimers.set(pid, t);
  }

  /** Bắt đầu ván mới; ai đang offline thì bắt đầu đếm giờ xử thua ngay. */
  startNext(room) {
    room.nextGame();
    for (const p of room.players) this.armForfeit(room, p.id);
    this.broadcastRoom(room);
  }

  nameOf(pid) {
    const uid = uidOf(pid);
    if (uid) return this.store.users.get(uid)?.name || '?';
    return this.names.get(pid) || 'Khách';
  }

  meView(pid) {
    const uid = uidOf(pid);
    if (!uid) return { id: pid, name: this.nameOf(pid), guest: true, playban: this.playbanLeft(pid) };
    const u = this.store.users.get(uid);
    return {
      id: pid, uid, name: u.name, username: u.username, av: u.avatar ? u.avatar.v : 0, guest: false, google: !!u.google, hasPassword: !!u.pass,
      hosts: this.hostLinksOf(uid), // nền tảng Mini App đã gắn: ['telegram', 'vk'] (host-login.js)
      stats: u.stats, rating: u.rating, rated: u.rated, email: u.email,
      pools: Object.fromEntries(R.POOLS.map((p) => [p, R.ratingIn(u, p)])), streak: u.wstreak, lstreak: u.lstreak, tours: u.tours,
      pendingEmail: u.emailPending && u.emailPending.expires > Date.now() ? u.emailPending.email : '',
      blocked: u.blocked.map((id) => ({ id, name: this.store.users.get(id)?.name || '?' })),
      admin: this.isAdmin(uid),
      suspended: false, // tài khoản bị khoá không đăng nhập được nên luôn false ở đây (cờ thật: u.suspended, không lộ cho người khác)
      histVis: this.histVisOf(u), // ai xem được Lịch sử đấu (history.js)
      playban: this.playbanLeft(pid), // ms còn lại của lệnh cấm tìm trận (bỏ ván nhiều)
      terms: termsOk(u), // đã đồng ý Điều khoản dịch vụ bản hiện hành (false → app hỏi một lần, hub/terms.js)
    };
  }

  welcome(conn) {
    const pid = conn.pid;
    const room = this.roomFor(pid);
    conn.send({
      t: 'welcome',
      me: this.meView(pid),
      googleClientId: this.googleClientId,
      hostAuth: this.hostProviders(), // nền tảng Mini App bật đăng nhập (host-login.js)
      resetEnabled: !!this.sendMail,
      termsV: TERMS_VERSION, // phiên bản Điều khoản dịch vụ hiện hành (client gửi lại khi đăng ký / acceptTerms)
      room: room ? this.roomView(room) : null,
    });
    if (this.queue.has(pid)) conn.send(this.queueMsg(pid));
    if (uidOf(pid)) {
      conn.send(this.friendsMsg(uidOf(pid)));
      for (const inv of this.invites.values()) if (inv.to === pid) conn.send(this.inviteMsg(inv));
      if (this.isAdmin(uidOf(pid))) conn.send({ t: 'adminCount', n: this.pendingCount() });
      this.clubInbox(conn, uidOf(pid)); // tin gửi toàn CLB chưa nhận (club-manage.js)
      this.deliverNotes(conn, uidOf(pid)); // kết quả giải / tới trận khi đang offline (tour-notes.js)
      this.corrWelcome(conn, uidOf(pid)); // ván chơi theo lượt đang chờ (corr.js – C1)
    }
  }

  /** Đăng nhập thành công trên kết nối đang là khách: chuyển sang tài khoản. */
  loginConn(conn, user) {
    if (conn.gone) return;
    if (user.suspended) throw E('account_suspended', { reason: user.suspended.reason }); // mọi đường đăng nhập (mật khẩu, Google, Telegram / VK…) đi qua đây
    const oldPid = conn.pid;
    const newPid = userPid(user.id);
    const token = this.store.newSession(user.id, { platform: conn.platform, ua: conn.ua, ip: conn.ip }); // mục Thiết bị
    conn.token = token;
    if (oldPid !== newPid) {
      this.migrate(oldPid, newPid);
      this.detach(conn);
      if (oldPid && !this.isOnline(oldPid)) this.wentOffline(oldPid);
      this.attach(conn, newPid);
    }
    conn.send({ t: 'auth', token });
    this.welcome(conn);
  }

  /** Khách đang ở trong phòng mà đăng nhập: giữ chỗ trong phòng cho tài khoản. */
  migrate(oldPid, newPid) {
    // C2: chỉ cho "khách đăng nhập giữ chỗ". Đổi giữa hai tài khoản thì KHÔNG
    // chuyển ghế — ghế vẫn của tài khoản cũ, và tài khoản cũ chịu luật offline
    // (loginConn gọi wentOffline ngay sau đó, như ngắt mạng thật).
    if (!oldPid || uidOf(oldPid)) return;
    const code = this.roomOf.get(oldPid);
    if (!code || this.roomOf.has(newPid)) return;
    const room = this.rooms.get(code);
    if (!room || room.has(newPid)) return;
    const p = room.players.find((q) => q.id === oldPid);
    p.id = newPid;
    p.name = this.nameOf(newPid);
    for (const s of [1, 2]) if (room.seats[s] === oldPid) room.seats[s] = newPid;
    room.score[newPid] = room.score[oldPid] || 0;
    delete room.score[oldPid];
    if (room.rematch.delete(oldPid)) room.rematch.add(newPid);
    if (room.seriesWinner === oldPid) room.seriesWinner = newPid;
    // Swap2 / đồng hồ tổng giữ theo id người chơi
    if (room.opener === oldPid) room.opener = newPid;
    if (room.decider === oldPid) room.decider = newPid;
    if (oldPid in room.clockLeft) { room.clockLeft[newPid] = room.clockLeft[oldPid]; delete room.clockLeft[oldPid]; }
    if (room.lagUsed && oldPid in room.lagUsed) { room.lagUsed[newPid] = room.lagUsed[oldPid]; delete room.lagUsed[oldPid]; }
    if (room.clockRun && room.clockRun.id === oldPid) room.clockRun.id = newPid;
    if (room.lastDelta && oldPid in room.lastDelta) { room.lastDelta[newPid] = room.lastDelta[oldPid]; delete room.lastDelta[oldPid]; }
    this.roomOf.delete(oldPid);
    this.roomOf.set(newPid, code);
    this.broadcastRoom(room);
  }

  /*
   * Giới hạn thử sai. Nhà mạng di động dùng chung 1 IP cho rất nhiều thuê bao (CGNAT),
   * nên không khoá cả IP sau vài lần sai: khoá theo từng đối tượng bị dò (phòng, tài khoản),
   * còn ngưỡng theo IP đặt cao để chỉ chặn dò hàng loạt.
   * rules: [[khoá, số lần tối đa trong 10 phút], ...]
   */
  limit(rules) {
    const now = Date.now();
    for (const [key, max] of rules) {
      const f = this.fails.get(key);
      if (f && f.n >= max && now - f.t < FAIL_WINDOW_MS) throw E('too_many_attempts');
    }
  }

  fail(rules) {
    const now = Date.now();
    for (const [key] of rules) {
      const f = this.fails.get(key);
      if (!f || now - f.t > FAIL_WINDOW_MS) this.fails.set(key, { n: 1, t: now });
      else f.n++;
    }
  }

  /** Hoàn lại một lần đã đếm trước bằng fail() (lần thử hoá ra đúng). */
  unfail(rules) {
    for (const [key] of rules) {
      const f = this.fails.get(key);
      if (f && f.n > 0) f.n--;
    }
  }

  /**
   * Chống spam các lệnh tốn tài nguyên (truy vấn CSDL, duyệt mọi phòng): mỗi kết nối chỉ được gọi lệnh key
   * một lần mỗi ms mili giây, gọi dồn thì báo "thao tác quá nhanh".
   */
  throttle(conn, key, ms) {
    const now = Date.now();
    const t = conn.throttle || (conn.throttle = {});
    if (t[key] && now - t[key] < ms * this.T.THROTTLE_SCALE) throw E('too_fast');
    t[key] = now;
  }

  requireUser(conn) {
    const uid = uidOf(conn.pid);
    const u = uid && this.store.users.get(uid);
    if (!u) throw E('need_account');
    if (u.suspended) throw E('account_suspended', { reason: u.suspended.reason }); // bị khoá (reports-admin.js): phòng hờ – kết nối đã bị tách khi khoá
    return u;
  }

  sweep() {
    const now = Date.now();
    this.store.modPrune(now); // bằng chứng báo cáo quá 180 ngày + nhật ký xử lý quá 12 tháng: dọn mỗi ngày một lần (store-moderation.js)
    this.store.pruneSessions(now); // phiên hết hạn (kèm IP, trình duyệt của mục Thiết bị): xoá mỗi ngày một lần
    this.evalSweep(now); // bộ nhớ điểm dùng chung (evals.js): dọn mỗi giờ một lần
    this.safeTimer('league', () => this.leagueTick(now)); // hạng đấu tuần: sang tuần mới thì chốt tuần cũ (league.js)
    this.safeTimer('corrBeat', () => this.corrBeat(now)); // nhịp sống + bù thời gian máy chủ treo (corr.js) – trước khi quét hết giờ
    this.corrSweep(now); // ván chơi theo lượt quá hạn (corr.js – C1)
    this.srcSweep(now); // thống kê nguồn người chơi: dọn dữ liệu cũ mỗi ngày (sources.js)
    this.safeTimer('liveGuard', () => this.liveGuard(now)); // người gác: ván đang chạy phải có hẹn giờ kết thúc nó (liveness.js)
    this.safeTimer('fpWatch', () => this.fpWatch(now)); // soát chơi đẹp gãy im lặng: có ván mà không lần nào chạy xong (fairplay.js)
    for (const room of [...this.rooms.values()]) {
      for (const p of [...room.players]) {
        const off = this.offlineAt.get(p.id);
        if (!this.isOnline(p.id) && off && now - off > SEAT_IDLE_MS && !room.inProgress) this.leave(p.id);
      }
      const anyone = room.players.some((p) => this.isOnline(p.id));
      if (this.rooms.get(room.code) === room && !anyone && now - room.activeAt > ROOM_IDLE_MS) {
        for (const p of room.players) this.roomOf.delete(p.id);
        this.rooms.delete(room.code);
        this.dropWatchers(room);
      }
    }
    for (const [pid, t] of this.offlineAt) if (now - t > ROOM_IDLE_MS && !this.roomOf.has(pid)) this.offlineAt.delete(pid);
    for (const [k, f] of this.fails) if (now - f.t > 10 * 60 * 1000) this.fails.delete(k);
    // H-S3: tên khách của người đã rời hẳn (không còn kết nối nào, không ở trong phòng nào) thì bỏ —
    // trước đây mỗi guestKey mới cộng một mục không bao giờ xoá vào Map này, ai mở kết nối dồn dập
    // bằng guestKey ngẫu nhiên cũng làm bộ nhớ phình tới khi tiến trình bị giết.
    for (const pid of this.names.keys()) if (!this.isOnline(pid) && !this.roomOf.has(pid)) this.names.delete(pid);
    // H-S3: giải đã kết thúc chỉ giữ 100 giải gần nhất trong bộ nhớ — khớp đúng hành vi lúc khởi động
    // (store.loadTours cũng chỉ nạp 100 giải đã xong gần nhất); bản đầy đủ vẫn nằm trong CSDL.
    const done = [...this.tours.values()].filter((t) => !['pending', 'scheduled', 'running'].includes(t.status));
    if (done.length > 100) {
      done.sort((a, b) => b.created - a.created);
      for (const t of done.slice(100)) {
        this.tours.delete(t.id);
        this.tourJson?.delete(t.id);
        this.tourSnaps?.delete(t.id);
      }
    }
  }
}

module.exports = { Hub };
