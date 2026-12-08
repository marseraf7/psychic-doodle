/*
 * Chữ phía máy chủ – tiếng Thái (th), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: ไทย, xưng "คุณ", trung tính (không dùng ครับ/ค่ะ); thuật ngữ: docs/dich/th.md.
 */
'use strict';

module.exports = {
  og: {
    won: '{name} ชนะ', draw: 'เสมอ', unfinished: 'เกมยังไม่จบ', moves: '{n} ตา',
    replay_d: '{result} · {n} ตา · ดูย้อนหลังทีละตา ไม่ต้องเข้าสู่ระบบ',
    live_t: 'สด: {x} พบ {o}', live_d: '{n} ตา · แตะเพื่อดูสด ไม่ต้องเข้าสู่ระบบ',
    room_t: 'คำเชิญเล่นโกโมคุ · ห้อง {code}', room_d: 'แตะเพื่อเข้าห้องและเล่นได้ทันที ไม่ต้องสมัคร',
    tour_d: 'ทัวร์นาเมนต์โกโมคุ · ผู้เล่น {n} คน · ตารางแข่ง ผลการแข่ง และการสมัคร',
    ot_d: 'ทัวร์นาเมนต์ · {n} ทีม / ผู้เล่น · สายการแข่งขันและผลการแข่ง',
    club_t: 'คลับ {name}', club_d: 'คลับโกโมคุ · สมาชิก {n} คน',
    user_d: 'เรตติ้ง {r} · {g} เกม · ดูโปรไฟล์ผู้เล่น',
    bc_t: 'สด: {name}', bc_d: 'กำลังเล่น {n} เกม · ดูสด ตารางคะแนน และผลการแข่ง',
    cls_d: 'บทเรียนโกโมคุ · {n} บท · ตำแหน่ง รูปแบบการเดิน คำอธิบาย',
    home_d: 'เล่นโกโมคุฟรีกับเพื่อนหรือคอมพิวเตอร์ ได้ทันทีในเบราว์เซอร์',
  },
  move: ['Caro x Gomoku ย้ายไปที่อยู่ใหม่แล้ว กำลังย้ายข้อมูลของคุณ (การเข้าสู่ระบบ ความคืบหน้า การตั้งค่า) ไปด้วย…', 'เปิด {host}'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: รหัสยืนยันอีเมลของคุณ',
      body: (u, c) => `สวัสดี ${u}\n\nรหัสยืนยันอีเมลของคุณคือ: ${c}\nรหัสนี้ใช้ได้ 30 นาที\n\nถ้าคุณไม่ได้เพิ่มอีเมลนี้ในบัญชี Caro x Gomoku โปรดเพิกเฉยต่ออีเมลนี้`,
    },
    reset: {
      subject: 'Caro x Gomoku: รหัสสำหรับรีเซ็ตรหัสผ่าน',
      body: (u, c) => `สวัสดี ${u}\n\nรหัสสำหรับรีเซ็ตรหัสผ่านของคุณคือ: ${c}\nรหัสนี้ใช้ได้ 15 นาที\n\nถ้าคุณไม่ได้ขอรหัสนี้ โปรดเพิกเฉยต่ออีเมลนี้`,
    },
  },
  widget: {
    your_move: 'ตาของคุณ', thinking: 'คอมพิวเตอร์กำลังคิด…', you_win: 'คุณชนะ!', you_lose: 'คอมพิวเตอร์ชนะ',
    draw: 'เสมอ', undo: 'ย้อนตา', new_game: 'เกมใหม่', full: 'เล่นเวอร์ชันเต็ม', you: 'คุณ: {side}', move_n: 'ตาที่ {n}',
    easy: 'ง่าย', normal: 'ปานกลาง', hard: 'ยาก', rule_vn: 'Caro เวียดนาม', rule_free: 'อิสระ', rule_std: 'มาตรฐาน',
    rule_renju: 'เรนจู', puzzle: 'โจทย์ #{id}', daily: 'โจทย์ประจำวัน', goal: 'ตาของ {side} ชนะใน {n} ตา',
    tap_key: 'แตะตาสำคัญ', correct: 'ถูกต้อง! นี่คือตาสำคัญ', wrong: 'ยังไม่ใช่ ลองอีกครั้ง',
    reveal: 'แสดงเฉลย', next: 'โจทย์ถัดไป', solution: 'เฉลย: {move}', hint: 'ตาที่แนะนำสำหรับ {side}: {move}',
    play_here: 'เล่นต่อจากตำแหน่งนี้', error: 'เกิดข้อผิดพลาด: {msg}', checking: 'กำลังตรวจ…',
    r_win: 'ชนะทันทีด้วยการต่อแถวให้ครบ', r_block: 'กันไม่ให้คู่แข่งชนะทันที',
    r_forced: 'เริ่มทางชนะบังคับใน {n} ตา', r_defend: 'การป้องกันที่ดีที่สุด แต่คู่แข่งมีทางชนะบังคับ',
    r_search: 'ตาที่แข็งที่สุดที่พบ โอกาสชนะ: {p}%', r_opening: 'ตาเปิดเกม: เริ่มที่กึ่งกลาง',
    board: 'กระดาน Caro', last: 'ตาล่าสุด',
  },
};
