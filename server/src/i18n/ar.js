/*
 * Chữ phía máy chủ – tiếng Ả Rập hiện đại chuẩn (ar, chữ Ả Rập, viết từ phải sang trái). Bản dịch máy / AI chưa có người bản xứ soát.
 * Cùng khoá và cùng biến {x} như bản tiếng Anh (bài thử i18n-langs.test.js); mẫu: server/src/i18n/ja.js.
 *   og     – thẻ xem trước link chia sẻ (og-meta.js)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js)
 */
'use strict';

module.exports = {
  og: {
    won: 'فاز {name}', draw: 'تعادل', unfinished: 'لعبة غير منتهية', moves: 'النقلات: {n}',
    replay_d: '{result} · النقلات: {n} · إعادة عرض نقلة بنقلة، دون حاجة إلى تسجيل الدخول',
    live_t: 'مباشر: {x} ضد {o}', live_d: 'النقلات: {n} · انقر للمشاهدة المباشرة، دون حاجة إلى تسجيل الدخول',
    room_t: 'دعوة إلى Gomoku · الغرفة {code}', room_d: 'انقر للانضمام إلى الغرفة واللعب الآن، دون حاجة إلى تسجيل',
    tour_d: 'بطولة Gomoku · اللاعبون: {n} · المواعيد والنتائج والتسجيل',
    ot_d: 'بطولة · الفرق / اللاعبون: {n} · شجرة المباريات والنتائج',
    club_t: 'نادي {name}', club_d: 'نادي Gomoku · الأعضاء: {n}',
    user_d: 'التصنيف {r} · الألعاب: {g} · عرض الملف الشخصي للاعب',
    bc_t: 'مباشر: {name}', bc_d: 'الألعاب الجارية: {n} · مشاهدة مباشرة والترتيب والنتائج',
    cls_d: 'دراسة Gomoku · الفصول: {n} · أوضاع وتفريعات وتعليقات',
    home_d: 'العب Gomoku مجانًا مع الأصدقاء أو ضد الحاسوب – مباشرة في متصفحك',
  },
  move: ['انتقل Caro x Gomoku إلى عنوان جديد. جارٍ نقل بياناتك (تسجيل الدخول والتقدم والإعدادات) معك…', 'فتح {host}'],
  mail: {
    verify: {
      subject: 'رمز التحقق من بريدك الإلكتروني في Caro x Gomoku',
      body: (u, c) => `مرحبًا ${u}،\n\nرمز التحقق من بريدك الإلكتروني هو: ${c}\nتنتهي صلاحية هذا الرمز بعد 30 دقيقة.\n\nإذا لم تضف هذا البريد الإلكتروني إلى حسابك في Caro x Gomoku فتجاهل هذه الرسالة.`,
    },
    reset: {
      subject: 'رمز إعادة تعيين كلمة المرور في Caro x Gomoku',
      body: (u, c) => `مرحبًا ${u}،\n\nرمز إعادة تعيين كلمة المرور هو: ${c}\nتنتهي صلاحية هذا الرمز بعد 15 دقيقة.\n\nإذا لم تطلب ذلك فتجاهل هذه الرسالة.`,
    },
  },
  widget: {
    your_move: 'دورك', thinking: 'الحاسوب يفكّر…', you_win: 'لقد فزت!', you_lose: 'فاز الحاسوب',
    draw: 'تعادل', undo: 'تراجع', new_game: 'لعبة جديدة', full: 'العب النسخة الكاملة', you: 'أنت: {side}', move_n: 'النقلة {n}',
    easy: 'سهل', normal: 'عادي', hard: 'صعب', rule_vn: 'Caro الفيتنامية', rule_free: 'حرة', rule_std: 'قياسية',
    rule_renju: 'Renju', puzzle: 'اللغز #{id}', daily: 'لغز اليوم', goal: 'دور {side} للّعب والفوز في {n}',
    tap_key: 'انقر النقلة الحاسمة', correct: 'صحيح! هذه هي النقلة الحاسمة.', wrong: 'ليس تمامًا. حاول مرة أخرى.',
    reveal: 'عرض الحل', next: 'اللغز التالي', solution: 'الحل: {move}', hint: 'النقلة المقترحة لـ {side}: {move}',
    play_here: 'العب من هنا', error: 'حدث خطأ: {msg}', checking: 'جارٍ التحقق…',
    r_win: 'تفوز فورًا بإكمال الصف.', r_block: 'تصدّ فوز الخصم الفوري.',
    r_forced: 'بداية فوز إجباري في {n} نقلات.', r_defend: 'أفضل دفاع، لكن لدى الخصم فوزًا إجباريًا.',
    r_search: 'أقوى نقلة وُجدت. فرصة الفوز: {p}%.', r_opening: 'نقلة الافتتاح: ابدأ من المركز.',
    board: 'لوحة Caro', last: 'آخر نقلة',
  },
};
