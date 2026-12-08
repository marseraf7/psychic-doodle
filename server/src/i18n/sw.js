/*
 * Chữ phía máy chủ – tiếng Swahili (sw), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: Kiswahili, xưng "wewe" (thân mật như game / app; docs/dich/sw.md). Số nhiều: kiểu "Nhãn: {n}" để khỏi chia.
 */
'use strict';

module.exports = {
  og: {
    won: '{name} ameshinda', draw: 'Sare', unfinished: 'Mchezo haujakamilika', moves: 'Hatua: {n}',
    replay_d: '{result} · hatua: {n} · Rudia hatua kwa hatua, bila kuingia',
    live_t: 'Mubashara: {x} dhidi ya {o}', live_d: 'Hatua: {n} · Gusa ili kutazama mubashara, bila kuingia',
    room_t: 'Mwaliko wa Gomoku · chumba {code}', room_d: 'Gusa ili kuingia chumbani na kucheza mara moja, bila kujisajili',
    tour_d: 'Mashindano ya Gomoku · wachezaji: {n} · Ratiba, matokeo na usajili',
    ot_d: 'Mashindano · timu / wachezaji: {n} · Ratiba ya mtoano na matokeo',
    club_t: 'Klabu {name}', club_d: 'Klabu ya Gomoku · wanachama: {n}',
    user_d: 'Kiwango {r} · michezo: {g} · Tazama wasifu wa mchezaji',
    bc_t: 'Mubashara: {name}', bc_d: 'Michezo inayoendelea: {n} · Tazama mubashara, msimamo na matokeo',
    cls_d: 'Kujifunza Gomoku · sura: {n} · Nafasi, mibadala, maoni',
    home_d: 'Cheza Gomoku bure na marafiki au dhidi ya kompyuta – moja kwa moja kwenye kivinjari',
  },
  move: ['Caro x Gomoku imehamia anwani mpya. Tunahamisha data yako pamoja nawe (kuingia, maendeleo, mipangilio)…', 'Fungua {host}'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: msimbo wa kuthibitisha barua pepe yako',
      body: (u, c) => `Habari ${u},\n\nMsimbo wa kuthibitisha barua pepe yako ni: ${c}\nUnatumika kwa dakika 30.\n\nIkiwa hukuongeza barua pepe hii kwenye akaunti ya Caro x Gomoku, puuza ujumbe huu.`,
    },
    reset: {
      subject: 'Caro x Gomoku: msimbo wa kuweka upya nenosiri',
      body: (u, c) => `Habari ${u},\n\nMsimbo wako wa kuweka upya nenosiri ni: ${c}\nUnatumika kwa dakika 15.\n\nIkiwa hukuuomba, puuza ujumbe huu.`,
    },
  },
  widget: {
    your_move: 'Zamu yako', thinking: 'Kompyuta inafikiri…', you_win: 'Umeshinda!', you_lose: 'Kompyuta imeshinda',
    draw: 'Sare', undo: 'Rudisha hatua', new_game: 'Mchezo mpya', full: 'Cheza toleo kamili', you: 'Wewe: {side}', move_n: 'Hatua {n}',
    easy: 'Rahisi', normal: 'Wastani', hard: 'Gumu', rule_vn: 'Caro ya Kivietinamu', rule_free: 'Huru', rule_std: 'Kawaida',
    rule_renju: 'Renju', puzzle: 'Fumbo #{id}', daily: 'Fumbo la siku', goal: 'Zamu: {side}, shinda ndani ya {n}',
    tap_key: 'Gusa hatua muhimu', correct: 'Sahihi! Hiyo ndiyo hatua muhimu.', wrong: 'Si kabisa. Jaribu tena.',
    reveal: 'Onyesha suluhisho', next: 'Fumbo linalofuata', solution: 'Suluhisho: {move}', hint: 'Hatua inayopendekezwa kwa {side}: {move}',
    play_here: 'Cheza kuanzia nafasi hii', error: 'Hitilafu imetokea: {msg}', checking: 'Inakagua…',
    r_win: 'Inashinda papo hapo kwa kukamilisha mstari.', r_block: 'Inazuia ushindi wa papo hapo wa mpinzani.',
    r_forced: 'Inaanza ushindi wa kulazimisha wa hatua {n}.', r_defend: 'Ulinzi bora, lakini mpinzani ana ushindi wa kulazimisha.',
    r_search: 'Hatua yenye nguvu zaidi iliyopatikana. Nafasi ya kushinda: {p}%.', r_opening: 'Hatua ya kufungua: anza katikati.',
    board: 'Ubao wa Caro', last: 'hatua ya mwisho',
  },
};
