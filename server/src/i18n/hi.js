/*
 * Chữ phía máy chủ – tiếng Hindi (hi, chữ Devanagari). Bản dịch máy / AI, chưa có người bản xứ soát (docs/dich/hi.md).
 * Mẫu: server/src/i18n/ja.js – cùng khoá và cùng biến {x} như bản tiếng Anh.
 *   og     – thẻ xem trước link chia sẻ (og-meta.js)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js)
 */
'use strict';

module.exports = {
  og: {
    won: '{name} जीता', draw: 'ड्रॉ', unfinished: 'अधूरा गेम', moves: '{n} चालें',
    replay_d: '{result} · {n} चालें · चाल दर चाल रीप्ले, साइन-इन की ज़रूरत नहीं',
    live_t: 'लाइव: {x} बनाम {o}', live_d: '{n} चालें · लाइव देखने के लिए टैप करें, साइन-इन की ज़रूरत नहीं',
    room_t: 'Gomoku का न्योता · रूम {code}', room_d: 'रूम में जुड़ने और तुरंत खेलने के लिए टैप करें, साइन-अप की ज़रूरत नहीं',
    tour_d: 'Gomoku टूर्नामेंट · {n} खिलाड़ी · शेड्यूल, नतीजे और रजिस्ट्रेशन',
    ot_d: 'टूर्नामेंट · {n} टीमें / खिलाड़ी · ब्रैकेट और नतीजे',
    club_t: '{name} क्लब', club_d: 'Gomoku क्लब · {n} सदस्य',
    user_d: 'रेटिंग {r} · {g} गेम · खिलाड़ी की प्रोफ़ाइल देखें',
    bc_t: 'लाइव: {name}', bc_d: '{n} गेम चल रहे हैं · लाइव देखें, अंक तालिका और नतीजे',
    cls_d: 'Gomoku अध्ययन · अध्याय: {n} · स्थितियाँ, विकल्प, टिप्पणियाँ',
    home_d: 'दोस्तों या कंप्यूटर के साथ मुफ़्त Gomoku खेलें – सीधे अपने ब्राउज़र में',
  },
  move: ['Caro x Gomoku एक नए पते पर चला गया है। आपका डेटा (साइन-इन, प्रगति, सेटिंग्स) साथ लाया जा रहा है…', '{host} खोलें'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku ईमेल पुष्टि कोड',
      body: (u, c) => `नमस्ते ${u},\n\nआपका ईमेल पुष्टि कोड है: ${c}\nयह कोड 30 मिनट तक मान्य है।\n\nअगर आपने इस ईमेल को Caro x Gomoku खाते में नहीं जोड़ा है, तो इस संदेश को अनदेखा करें।`,
    },
    reset: {
      subject: 'Caro x Gomoku पासवर्ड रीसेट कोड',
      body: (u, c) => `नमस्ते ${u},\n\nआपका पासवर्ड रीसेट कोड है: ${c}\nयह कोड 15 मिनट तक मान्य है।\n\nअगर आपने यह अनुरोध नहीं किया है, तो इस ईमेल को अनदेखा करें।`,
    },
  },
  widget: {
    your_move: 'आपकी चाल', thinking: 'कंप्यूटर सोच रहा है…', you_win: 'आप जीत गए!', you_lose: 'कंप्यूटर जीता',
    draw: 'ड्रॉ', undo: 'वापस लें', new_game: 'नया गेम', full: 'पूरा गेम खेलें', you: 'आप: {side}', move_n: 'चाल {n}',
    easy: 'आसान', normal: 'सामान्य', hard: 'कठिन', rule_vn: 'वियतनामी Caro', rule_free: 'फ़्रीस्टाइल', rule_std: 'स्टैंडर्ड',
    rule_renju: 'Renju', puzzle: 'पज़ल #{id}', daily: 'आज की पज़ल', goal: '{side} की चाल, {n} चाल में जीत',
    tap_key: 'निर्णायक चाल पर टैप करें', correct: 'सही! यही निर्णायक चाल है।', wrong: 'बिल्कुल सही नहीं। फिर कोशिश करें।',
    reveal: 'हल दिखाएँ', next: 'अगली पज़ल', solution: 'हल: {move}', hint: '{side} के लिए सुझाई गई चाल: {move}',
    play_here: 'यहाँ से खेलें', error: 'कुछ गड़बड़ हो गई: {msg}', checking: 'जाँच हो रही है…',
    r_win: 'कतार पूरी करके तुरंत जीत।', r_block: 'विरोधी की तुरंत जीत रोकती है।',
    r_forced: '{n} चाल में पक्की जीत की शुरुआत।', r_defend: 'सबसे अच्छा बचाव, पर विरोधी के पास पक्की जीत है।',
    r_search: 'मिली सबसे मज़बूत चाल। जीतने की संभावना: {p}%।', r_opening: 'पहली चाल: बोर्ड के बीच से शुरू करें।',
    board: 'Caro बोर्ड', last: 'आख़िरी चाल',
  },
};
