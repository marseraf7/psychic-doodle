/*
 * Số đếm trang giới thiệu (about.html) – trộn vào Store.prototype (store.js); ghi từ about-stats.js, đọc ở hub/sources.js
 * (bảng quản trị viên "Nguồn người chơi"). Chỉ là số gộp theo ngày, KHÔNG có IP, User-Agent, cookie hay mã người xem:
 *   about_daily (day, v, ev, n) – ngày (UTC) × biến thể tiêu đề (a / b / c) × sự kiện (view, try, play, dl) → số lần
 * Giữ 400 ngày như src_daily.
 */
'use strict';
const { dayOf, addDays } = require('./store-sources.js');

const SCHEMA = `CREATE TABLE IF NOT EXISTS about_daily (day TEXT NOT NULL, v TEXT NOT NULL, ev TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, v, ev));`;
const KEEP_DAYS = 400;

class AboutStore {
  aboutDb() {
    if (!this.aboutReady) { this.db.exec(SCHEMA); this.aboutReady = true; }
    return this.db;
  }

  /** Cộng một sự kiện (đã kiểm v / ev ở about-stats.js). */
  aboutHit(v, ev, at = Date.now()) {
    this.aboutDb().prepare(`INSERT INTO about_daily (day, v, ev, n) VALUES (?, ?, ?, 1)
      ON CONFLICT(day, v, ev) DO UPDATE SET n = n + 1`).run(dayOf(at), v, ev);
  }

  /** `days` ngày gần nhất: { variants: [{ v, view, try, play, dl }], daily: [{ day, view, play, dl }] }. */
  aboutReport(days = 30, at = Date.now()) {
    const db = this.aboutDb();
    const from = addDays(dayOf(at), -(days - 1));
    const rows = db.prepare('SELECT day, v, ev, n FROM about_daily WHERE day >= ?').all(from);
    const by = new Map(), daily = new Map();
    const blank = () => ({ view: 0, try: 0, play: 0, dl: 0 });
    for (const r of rows) {
      if (!by.has(r.v)) by.set(r.v, { v: r.v, ...blank() });
      by.get(r.v)[r.ev] += r.n;
      if (!daily.has(r.day)) daily.set(r.day, { day: r.day, ...blank() });
      daily.get(r.day)[r.ev] += r.n;
    }
    return {
      variants: [...by.values()].sort((x, y) => (x.v < y.v ? -1 : 1)),
      daily: [...daily.values()].sort((x, y) => (x.day < y.day ? 1 : -1)),
    };
  }

  aboutPrune(at = Date.now()) {
    this.aboutDb().prepare('DELETE FROM about_daily WHERE day < ?').run(addDays(dayOf(at), -KEEP_DAYS));
  }
}

module.exports = { AboutStore };
