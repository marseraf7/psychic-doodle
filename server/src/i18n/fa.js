/*
 * Chữ phía máy chủ – tiếng Ba Tư (fa, chữ viết phải sang trái), bản dịch máy / AI chưa có người bản xứ soát.
 * Mẫu: server/src/i18n/ja.js, it.js – đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh
 * (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: فارسی، lịch sự (xưng "شما"), docs/dich/fa.md. Không chèn ký tự điều hướng; nửa-khoảng (ZWNJ) là chữ của từ.
 * Mã xác minh `${c}` và tên `${u}` giữ nguyên chỗ trong câu (thư văn bản thuần, mã là chữ Latin / số).
 */
'use strict';

module.exports = {
  og: {
    won: '{name} برنده شد', draw: 'مساوی', unfinished: 'بازی ناتمام', moves: '{n} حرکت',
    replay_d: '{result} · {n} حرکت · بازپخش حرکت‌به‌حرکت، بدون نیاز به ورود',
    live_t: 'زنده: {x} در برابر {o}', live_d: '{n} حرکت · برای تماشای زنده بزنید، بدون نیاز به ورود',
    room_t: 'دعوت به Gomoku · اتاق {code}', room_d: 'برای ورود به اتاق و بازی فوری بزنید، بدون نیاز به ثبت‌نام',
    tour_d: 'مسابقهٔ Gomoku · {n} بازیکن · برنامه، نتیجه‌ها و ثبت‌نام',
    ot_d: 'مسابقه · {n} تیم / بازیکن · جدول و نتیجه‌ها',
    club_t: 'باشگاه {name}', club_d: 'باشگاه Gomoku · {n} عضو',
    user_d: 'رتبه‌بندی {r} · {g} بازی · دیدن نمایهٔ بازیکن',
    bc_t: 'زنده: {name}', bc_d: '{n} بازی در حال انجام · تماشای زنده، جدول رده‌بندی و نتیجه‌ها',
    cls_d: 'آموزش Gomoku · فصل‌ها: {n} · موقعیت‌ها، شاخه‌ها، توضیحات',
    home_d: 'Gomoku را رایگان با دوستان یا رایانه بازی کنید – همین‌جا در مرورگر',
  },
  move: ['Caro x Gomoku به نشانی تازه‌ای منتقل شده است. داریم داده‌های شما (ورود، پیشرفت، تنظیمات) را همراه می‌بریم…', 'باز کردن {host}'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: کد تأیید نشانی ایمیل شما',
      body: (u, c) => `${u} عزیز، سلام\n\nکد تأیید نشانی ایمیل شما این است: ${c}\nاین کد ۳۰ دقیقه اعتبار دارد.\n\nاگر این ایمیل را به حسابی در Caro x Gomoku اضافه نکرده‌اید، این پیام را نادیده بگیرید.`,
    },
    reset: {
      subject: 'Caro x Gomoku: کد بازنشانی گذرواژه',
      body: (u, c) => `${u} عزیز، سلام\n\nکد بازنشانی گذرواژهٔ شما این است: ${c}\nاین کد ۱۵ دقیقه اعتبار دارد.\n\nاگر خودتان درخواست نکرده‌اید، این ایمیل را نادیده بگیرید.`,
    },
  },
  widget: {
    your_move: 'نوبت شماست', thinking: 'رایانه در حال فکر کردن است…', you_win: 'شما بردید!', you_lose: 'رایانه برد',
    draw: 'مساوی', undo: 'بازگرداندن حرکت', new_game: 'بازی تازه', full: 'بازی نسخهٔ کامل', you: 'شما: {side}', move_n: 'حرکت {n}',
    easy: 'آسان', normal: 'متوسط', hard: 'سخت', rule_vn: 'Caro ویتنامی', rule_free: 'آزاد', rule_std: 'استاندارد',
    rule_renju: 'رنجو', puzzle: 'معمای #{id}', daily: 'معمای روز', goal: 'نوبت {side}؛ برد در {n} حرکت',
    tap_key: 'حرکت کلیدی را بزنید', correct: 'درست است! این حرکت کلیدی است.', wrong: 'درست نیست. دوباره امتحان کنید.',
    reveal: 'نمایش راه‌حل', next: 'معمای بعدی', solution: 'راه‌حل: {move}', hint: 'حرکت پیشنهادی برای {side}: {move}',
    play_here: 'ادامهٔ بازی از اینجا', error: 'مشکلی پیش آمد: {msg}', checking: 'در حال بررسی…',
    r_win: 'با کامل شدن ردیف فوراً می‌برد.', r_block: 'برد فوریِ حریف را مسدود می‌کند.',
    r_forced: 'برد اجباری در {n} حرکت را شروع می‌کند.', r_defend: 'بهترین دفاع، اما حریف برد اجباری دارد.',
    r_search: 'قوی‌ترین حرکتِ پیداشده. شانس برد: {p}%.', r_opening: 'حرکت آغازین: از مرکز شروع کنید.',
    board: 'صفحهٔ Caro', last: 'آخرین حرکت',
  },
};
