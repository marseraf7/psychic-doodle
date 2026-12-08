/*
 * Chữ phía máy chủ – tiếng Marathi (mr), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: मराठी, chữ Devanagari, xưng "तुम्ही" (lịch sự, như app); không chép tiếng Hindi (docs/dich/mr.md).
 * Số nhiều: kiểu "Nhãn: {n}" để khỏi chia.
 */
'use strict';

module.exports = {
  og: {
    won: '{name} जिंकले', draw: 'बरोबरी', unfinished: 'अपूर्ण डाव', moves: 'चाली: {n}',
    replay_d: '{result} · चाली: {n} · चालीमागून चाल पुन्हा पाहा, लॉग इनची गरज नाही',
    live_t: 'थेट: {x} विरुद्ध {o}', live_d: 'चाली: {n} · थेट पाहण्यासाठी टॅप करा, लॉग इनची गरज नाही',
    room_t: 'Gomoku चे आमंत्रण · खोली {code}', room_d: 'खोलीत येऊन लगेच खेळण्यासाठी टॅप करा, नोंदणीची गरज नाही',
    tour_d: 'Gomoku स्पर्धा · खेळाडू: {n} · वेळापत्रक, निकाल आणि नोंदणी',
    ot_d: 'स्पर्धा · संघ / खेळाडू: {n} · वेळापत्रक आणि निकाल',
    club_t: 'क्लब {name}', club_d: 'Gomoku क्लब · सदस्य: {n}',
    user_d: 'रेटिंग {r} · डाव: {g} · खेळाडूचे प्रोफाइल पाहा',
    bc_t: 'थेट: {name}', bc_d: 'सुरू असलेले डाव: {n} · थेट पाहा, गुणतालिका आणि निकाल',
    cls_d: 'Gomoku शिका · प्रकरणे: {n} · स्थिती, पर्याय, टिप्पण्या',
    home_d: 'मित्रांसोबत किंवा संगणकाविरुद्ध Gomoku मोफत खेळा – थेट ब्राउझरमध्ये',
  },
  move: ['Caro x Gomoku नवीन पत्त्यावर गेले आहे. तुमचा डेटा (लॉग इन, प्रगती, सेटिंग्ज) तुमच्यासोबत नेत आहोत…', '{host} उघडा'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: तुमच्या ईमेलचा पडताळणी कोड',
      body: (u, c) => `नमस्कार ${u},\n\nतुमच्या ईमेल पत्त्याचा पडताळणी कोड: ${c}\nतो 30 मिनिटे वैध आहे.\n\nहा ईमेल पत्ता तुम्ही Caro x Gomoku खात्यात जोडला नसेल, तर हा संदेश दुर्लक्षित करा.`,
    },
    reset: {
      subject: 'Caro x Gomoku: पासवर्ड रीसेट कोड',
      body: (u, c) => `नमस्कार ${u},\n\nतुमचा पासवर्ड रीसेट कोड: ${c}\nतो 15 मिनिटे वैध आहे.\n\nतुम्ही ही विनंती केली नसेल, तर हा संदेश दुर्लक्षित करा.`,
    },
  },
  widget: {
    your_move: 'तुमची चाल', thinking: 'संगणक विचार करत आहे…', you_win: 'तुम्ही जिंकलात!', you_lose: 'संगणक जिंकला',
    draw: 'बरोबरी', undo: 'चाल मागे घ्या', new_game: 'नवीन डाव', full: 'पूर्ण आवृत्ती खेळा', you: 'तुम्ही: {side}', move_n: 'चाल {n}',
    easy: 'सोपे', normal: 'मध्यम', hard: 'कठीण', rule_vn: 'व्हिएतनामी Caro', rule_free: 'फ्रीस्टाइल', rule_std: 'स्टँडर्ड',
    rule_renju: 'Renju', puzzle: 'कोडे #{id}', daily: 'आजचे कोडे', goal: 'चाल: {side}, {n} चालींत विजय',
    tap_key: 'महत्त्वाच्या चालीवर टॅप करा', correct: 'बरोबर! हीच महत्त्वाची चाल.', wrong: 'बरोबर नाही. पुन्हा प्रयत्न करा.',
    reveal: 'उत्तर दाखवा', next: 'पुढचे कोडे', solution: 'उत्तर: {move}', hint: '{side} साठी सुचवलेली चाल: {move}',
    play_here: 'या स्थितीपासून खेळा', error: 'काहीतरी चुकले: {msg}', checking: 'तपासत आहे…',
    r_win: 'ओळ पूर्ण करून लगेच जिंकते.', r_block: 'प्रतिस्पर्ध्याचा लगेचचा विजय अडवते.',
    r_forced: '{n} चालींत सक्तीचा विजय सुरू करते.', r_defend: 'सर्वोत्तम बचाव, पण प्रतिस्पर्ध्याकडे सक्तीचा विजय आहे.',
    r_search: 'सापडलेली सर्वात ताकदवान चाल. जिंकण्याची शक्यता: {p}%.', r_opening: 'सुरुवातीची चाल: मध्यापासून सुरू करा.',
    board: 'Caro पट', last: 'शेवटची चाल',
  },
};
