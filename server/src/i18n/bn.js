/*
 * Chữ phía máy chủ – tiếng Bengal (bn, বাংলা), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: বাংলা chuẩn (Bangladesh), xưng "আপনি" (lịch sự, như app phổ biến; docs/dich/bn.md). Số nhiều: kiểu "Nhãn: {n}".
 */
'use strict';

module.exports = {
  og: {
    won: '{name} জিতেছে', draw: 'ড্র', unfinished: 'অসমাপ্ত খেলা', moves: 'চাল: {n}',
    replay_d: '{result} · চাল: {n} · চাল ধরে ধরে আবার দেখুন, লগ ইন লাগবে না',
    live_t: 'সরাসরি: {x} বনাম {o}', live_d: 'চাল: {n} · সরাসরি দেখতে চাপুন, লগ ইন লাগবে না',
    room_t: 'গোমোকু খেলার আমন্ত্রণ · রুম {code}', room_d: 'রুমে ঢুকে এখনই খেলতে চাপুন, নিবন্ধন লাগবে না',
    tour_d: 'গোমোকু টুর্নামেন্ট · খেলোয়াড়: {n} · সূচি, ফলাফল ও নিবন্ধন',
    ot_d: 'টুর্নামেন্ট · দল / খেলোয়াড়: {n} · ব্র্যাকেট ও ফলাফল',
    club_t: 'ক্লাব {name}', club_d: 'গোমোকু ক্লাব · সদস্য: {n}',
    user_d: 'রেটিং {r} · খেলা: {g} · খেলোয়াড়ের প্রোফাইল দেখুন',
    bc_t: 'সরাসরি: {name}', bc_d: 'চলমান খেলা: {n} · সরাসরি দেখুন, অবস্থান তালিকা ও ফলাফল',
    cls_d: 'গোমোকু পাঠ · অধ্যায়: {n} · অবস্থান, বিকল্প চাল, মন্তব্য',
    home_d: 'বন্ধু বা কম্পিউটারের সাথে বিনামূল্যে গোমোকু খেলুন – সরাসরি ব্রাউজারে',
  },
  move: ['Caro x Gomoku নতুন ঠিকানায় চলে গেছে। আপনার তথ্য (লগ ইন, অগ্রগতি, সেটিং) সাথে নিয়ে যাওয়া হচ্ছে…', '{host} খুলুন'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: আপনার ইমেল যাচাইয়ের কোড',
      body: (u, c) => `নমস্কার ${u},\n\nআপনার ইমেল যাচাইয়ের কোড: ${c}\nএটি 30 মিনিট বৈধ থাকবে।\n\nএই ইমেল ঠিকানা কোনো Caro x Gomoku অ্যাকাউন্টে যোগ না করে থাকলে এই বার্তাটি উপেক্ষা করুন।`,
    },
    reset: {
      subject: 'Caro x Gomoku: পাসওয়ার্ড রিসেটের কোড',
      body: (u, c) => `নমস্কার ${u},\n\nআপনার পাসওয়ার্ড রিসেটের কোড: ${c}\nএটি 15 মিনিট বৈধ থাকবে।\n\nআপনি এটি না চেয়ে থাকলে এই বার্তাটি উপেক্ষা করুন।`,
    },
  },
  widget: {
    your_move: 'আপনার চাল', thinking: 'কম্পিউটার ভাবছে…', you_win: 'আপনি জিতেছেন!', you_lose: 'কম্পিউটার জিতেছে',
    draw: 'ড্র', undo: 'চাল ফেরত', new_game: 'নতুন খেলা', full: 'পূর্ণ সংস্করণে খেলুন', you: 'আপনি: {side}', move_n: 'চাল {n}',
    easy: 'সহজ', normal: 'মাঝারি', hard: 'কঠিন', rule_vn: 'ভিয়েতনামি Caro', rule_free: 'ফ্রিস্টাইল', rule_std: 'স্ট্যান্ডার্ড',
    rule_renju: 'Renju', puzzle: 'ধাঁধা #{id}', daily: 'আজকের ধাঁধা', goal: '{side}-এর চাল, {n} চালে জয়',
    tap_key: 'মূল চালটিতে চাপুন', correct: 'ঠিক! এটাই মূল চাল।', wrong: 'ঠিক হয়নি। আবার চেষ্টা করুন।',
    reveal: 'সমাধান দেখান', next: 'পরের ধাঁধা', solution: 'সমাধান: {move}', hint: '{side}-এর জন্য প্রস্তাবিত চাল: {move}',
    play_here: 'এই অবস্থান থেকে খেলুন', error: 'কিছু একটা ভুল হয়েছে: {msg}', checking: 'যাচাই হচ্ছে…',
    r_win: 'সারি পূর্ণ করে সঙ্গে সঙ্গে জেতে।', r_block: 'প্রতিপক্ষের তাৎক্ষণিক জয় আটকায়।',
    r_forced: '{n} চালে বাধ্যতামূলক জয় শুরু করে।', r_defend: 'সেরা রক্ষণ, তবে প্রতিপক্ষের বাধ্যতামূলক জয় আছে।',
    r_search: 'খুঁজে পাওয়া সবচেয়ে শক্তিশালী চাল। জয়ের সম্ভাবনা: {p}%।', r_opening: 'শুরুর চাল: মাঝখান থেকে শুরু করুন।',
    board: 'Caro বোর্ড', last: 'শেষ চাল',
  },
};
