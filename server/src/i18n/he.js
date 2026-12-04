/*
 * Chữ phía máy chủ – tiếng Do Thái (he, chữ viết phải sang trái), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: עברית, ngôi hai (docs/dich/he.md). Không chèn ký tự điều hướng (LRM/RLM).
 */
'use strict';

module.exports = {
  og: {
    won: '{name} ניצח', draw: 'תיקו', unfinished: 'משחק שלא הסתיים', moves: 'מהלכים: {n}',
    replay_d: '{result} · מהלכים: {n} · צפייה חוזרת מהלך אחר מהלך, בלי צורך בהתחברות',
    live_t: 'שידור חי: {x} נגד {o}', live_d: 'מהלכים: {n} · לחצו כדי לצפות בשידור חי, בלי צורך בהתחברות',
    room_t: 'הזמנה לגומוקו · חדר {code}', room_d: 'לחצו כדי להיכנס לחדר ולשחק מיד, בלי צורך בהרשמה',
    tour_d: 'טורניר גומוקו · שחקנים: {n} · לוח משחקים, תוצאות והרשמה',
    ot_d: 'טורניר · קבוצות / שחקנים: {n} · עץ משחקים ותוצאות',
    club_t: 'מועדון {name}', club_d: 'מועדון גומוקו · חברים: {n}',
    user_d: 'דירוג {r} · משחקים: {g} · צפייה בפרופיל השחקן',
    bc_t: 'שידור חי: {name}', bc_d: 'משחקים בעיצומם: {n} · צפייה בשידור חי, טבלת דירוג ותוצאות',
    cls_d: 'לימוד גומוקו · פרקים: {n} · עמדות, וריאציות, הערות',
    home_d: 'משחקים גומוקו בחינם עם חברים או מול המחשב – ישר בדפדפן',
  },
  move: ['Caro x Gomoku עבר לכתובת חדשה. אנחנו מעבירים איתך את הנתונים שלך (התחברות, התקדמות, הגדרות)…', 'פתיחת {host}'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: קוד אימות לכתובת האימייל שלך',
      body: (u, c) => `שלום ${u},\n\nקוד האימות לכתובת האימייל שלך הוא: ${c}\nהוא תקף ל-30 דקות.\n\nאם לא הוספת את כתובת האימייל הזו לחשבון Caro x Gomoku, אפשר להתעלם מההודעה הזו.`,
    },
    reset: {
      subject: 'Caro x Gomoku: קוד לאיפוס הסיסמה',
      body: (u, c) => `שלום ${u},\n\nהקוד לאיפוס הסיסמה שלך הוא: ${c}\nהוא תקף ל-15 דקות.\n\nאם לא ביקשת זאת, אפשר להתעלם מהאימייל הזה.`,
    },
  },
  widget: {
    your_move: 'התור שלך', thinking: 'המחשב חושב…', you_win: 'ניצחת!', you_lose: 'המחשב ניצח',
    draw: 'תיקו', undo: 'ביטול מהלך', new_game: 'משחק חדש', full: 'למשחק המלא', you: 'אתה: {side}', move_n: 'מהלך {n}',
    easy: 'קל', normal: 'בינוני', hard: 'קשה', rule_vn: 'Caro וייטנאמי', rule_free: 'חופשי', rule_std: 'תקני',
    rule_renju: 'רנג\'ו', puzzle: 'חידה מס\' {id}', daily: 'חידת היום', goal: 'התור של {side}: ניצחון תוך {n} מהלכים',
    tap_key: 'לחצו על מהלך המפתח', correct: 'נכון! זה מהלך המפתח.', wrong: 'לא בדיוק. נסו שוב.',
    reveal: 'הצגת הפתרון', next: 'החידה הבאה', solution: 'פתרון: {move}', hint: 'מהלך מומלץ ל-{side}: {move}',
    play_here: 'להמשיך לשחק מכאן', error: 'משהו השתבש: {msg}', checking: 'בודק…',
    r_win: 'מנצח מיד בהשלמת הרצף.', r_block: 'חוסם את הניצחון המיידי של היריב.',
    r_forced: 'פותח ניצחון כפוי תוך {n} מהלכים.', r_defend: 'ההגנה הטובה ביותר, אבל ליריב יש ניצחון כפוי.',
    r_search: 'המהלך החזק ביותר שנמצא. סיכוי ניצחון: {p}%.', r_opening: 'מהלך פתיחה: מתחילים במרכז.',
    board: 'לוח Caro', last: 'המהלך האחרון',
  },
};
