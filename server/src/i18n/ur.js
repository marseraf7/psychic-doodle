/*
 * Chữ phía máy chủ – tiếng Urdu (ur, RTL), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: اردو, xưng "آپ" (lịch sự, chuẩn app; docs/dich/ur.md). Số dùng chữ số Latin; không chèn ký tự điều hướng.
 */
'use strict';

module.exports = {
  og: {
    won: '{name} جیت گئے', draw: 'برابر', unfinished: 'نامکمل کھیل', moves: 'چالیں: {n}',
    replay_d: '{result} · چالیں: {n} · چال بہ چال دوبارہ دیکھیں، لاگ اِن کے بغیر',
    live_t: 'براہِ راست: {x} بمقابلہ {o}', live_d: 'چالیں: {n} · براہِ راست دیکھنے کے لیے ٹیپ کریں، لاگ اِن کے بغیر',
    room_t: 'گوموکو کی دعوت · کمرہ {code}', room_d: 'کمرے میں جانے اور فوراً کھیلنے کے لیے ٹیپ کریں، رجسٹریشن کے بغیر',
    tour_d: 'گوموکو ٹورنامنٹ · کھلاڑی: {n} · شیڈول، نتائج اور رجسٹریشن',
    ot_d: 'ٹورنامنٹ · ٹیمیں / کھلاڑی: {n} · بریکٹ اور نتائج',
    club_t: 'کلب {name}', club_d: 'گوموکو کلب · اراکین: {n}',
    user_d: 'ریٹنگ {r} · کھیل: {g} · کھلاڑی کا پروفائل دیکھیں',
    bc_t: 'براہِ راست: {name}', bc_d: 'جاری کھیل: {n} · براہِ راست دیکھیں، درجہ بندی اور نتائج',
    cls_d: 'گوموکو سبق · ابواب: {n} · پوزیشنیں، متبادل چالیں، تبصرے',
    home_d: 'دوستوں یا کمپیوٹر کے ساتھ مفت گوموکو کھیلیں – سیدھا براؤزر میں',
  },
  move: ['Caro x Gomoku نئے پتے پر منتقل ہو گیا ہے۔ ہم آپ کا ڈیٹا (لاگ اِن، پیش رفت، سیٹنگز) ساتھ لے جا رہے ہیں…', '{host} کھولیں'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: آپ کے ای میل کا تصدیقی کوڈ',
      body: (u, c) => `السلام علیکم ${u}،\n\nآپ کے ای میل کا تصدیقی کوڈ یہ ہے: ${c}\nیہ 30 منٹ تک کارآمد ہے۔\n\nاگر آپ نے یہ ای میل کسی Caro x Gomoku اکاؤنٹ میں شامل نہیں کیا تو اس پیغام کو نظر انداز کریں۔`,
    },
    reset: {
      subject: 'Caro x Gomoku: پاس ورڈ ری سیٹ کرنے کا کوڈ',
      body: (u, c) => `السلام علیکم ${u}،\n\nپاس ورڈ ری سیٹ کرنے کا کوڈ یہ ہے: ${c}\nیہ 15 منٹ تک کارآمد ہے۔\n\nاگر آپ نے یہ درخواست نہیں کی تو اس پیغام کو نظر انداز کریں۔`,
    },
  },
  widget: {
    your_move: 'آپ کی چال', thinking: 'کمپیوٹر سوچ رہا ہے…', you_win: 'آپ جیت گئے!', you_lose: 'کمپیوٹر جیت گیا',
    draw: 'برابر', undo: 'چال واپس لیں', new_game: 'نیا کھیل', full: 'مکمل ورژن کھیلیں', you: 'آپ: {side}', move_n: 'چال {n}',
    easy: 'آسان', normal: 'درمیانہ', hard: 'مشکل', rule_vn: 'ویتنامی Caro', rule_free: 'فری اسٹائل', rule_std: 'اسٹینڈرڈ',
    rule_renju: 'رینجو', puzzle: 'پہیلی نمبر {id}', daily: 'آج کی پہیلی', goal: 'چال: {side}، {n} میں جیتیں',
    tap_key: 'اہم چال پر ٹیپ کریں', correct: 'درست! یہی اہم چال ہے۔', wrong: 'بالکل نہیں۔ دوبارہ کوشش کریں۔',
    reveal: 'حل دکھائیں', next: 'اگلی پہیلی', solution: 'حل: {move}', hint: '{side} کے لیے تجویز کردہ چال: {move}',
    play_here: 'اس پوزیشن سے کھیلیں', error: 'کچھ غلط ہو گیا: {msg}', checking: 'جانچ ہو رہی ہے…',
    r_win: 'لکیر مکمل کر کے فوراً جیتتی ہے۔', r_block: 'حریف کی فوری جیت روکتی ہے۔',
    r_forced: '{n} چالوں میں مجبور کن جیت شروع کرتی ہے۔', r_defend: 'بہترین دفاع، مگر حریف کے پاس مجبور کن جیت ہے۔',
    r_search: 'ملنے والی سب سے مضبوط چال۔ جیت کا امکان: {p}%۔', r_opening: 'ابتدائی چال: درمیان سے شروع کریں۔',
    board: 'Caro بورڈ', last: 'آخری چال',
  },
};
