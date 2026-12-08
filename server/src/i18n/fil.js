/*
 * Chữ phía máy chủ – tiếng Filipino (fil), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: Filipino tự nhiên như app ở Philippines, xưng "ka / mo" (docs/dich/fil.md). Số nhiều: kiểu "Nhãn: {n}".
 */
'use strict';

module.exports = {
  og: {
    won: 'Panalo si {name}', draw: 'Tabla', unfinished: 'Hindi tapos na laro', moves: 'Mga tira: {n}',
    replay_d: '{result} · mga tira: {n} · I-replay nang tira-tira, walang login',
    live_t: 'Live: {x} vs {o}', live_d: 'Mga tira: {n} · Pindutin para manood nang live, walang login',
    room_t: 'Imbitasyon sa Gomoku · kuwarto {code}', room_d: 'Pindutin para pumasok sa kuwarto at maglaro agad, walang sign-up',
    tour_d: 'Torneo ng Gomoku · mga manlalaro: {n} · Iskedyul, resulta at pagpaparehistro',
    ot_d: 'Torneo · mga koponan / manlalaro: {n} · Bracket at resulta',
    club_t: 'Club {name}', club_d: 'Club ng Gomoku · mga miyembro: {n}',
    user_d: 'Rating {r} · mga laro: {g} · Tingnan ang profile ng manlalaro',
    bc_t: 'Live: {name}', bc_d: 'Mga larong nagaganap: {n} · Manood nang live, standing at resulta',
    cls_d: 'Aralin sa Gomoku · mga kabanata: {n} · Posisyon, baryasyon, komento',
    home_d: 'Maglaro ng Gomoku nang libre kasama ang mga kaibigan o laban sa computer – mismo sa browser',
  },
  move: ['Lumipat na ang Caro x Gomoku sa bagong address. Inililipat namin kasama mo ang iyong data (login, progreso, setting)…', 'Buksan ang {host}'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: code para i-verify ang email mo',
      body: (u, c) => `Kumusta ${u},\n\nAng code para i-verify ang email mo ay: ${c}\nValid ito nang 30 minuto.\n\nKung hindi mo idinagdag ang email na ito sa isang Caro x Gomoku account, huwag pansinin ang mensaheng ito.`,
    },
    reset: {
      subject: 'Caro x Gomoku: code para i-reset ang password',
      body: (u, c) => `Kumusta ${u},\n\nAng code para i-reset ang password mo ay: ${c}\nValid ito nang 15 minuto.\n\nKung hindi ikaw ang humiling nito, huwag pansinin ang mensaheng ito.`,
    },
  },
  widget: {
    your_move: 'Ikaw na ang titira', thinking: 'Nag-iisip ang computer…', you_win: 'Panalo ka!', you_lose: 'Panalo ang computer',
    draw: 'Tabla', undo: 'Bawiin ang tira', new_game: 'Bagong laro', full: 'Laruin ang buong bersyon', you: 'Ikaw: {side}', move_n: 'Tira {n}',
    easy: 'Madali', normal: 'Katamtaman', hard: 'Mahirap', rule_vn: 'Caro ng Vietnam', rule_free: 'Freestyle', rule_std: 'Standard',
    rule_renju: 'Renju', puzzle: 'Palaisipan #{id}', daily: 'Palaisipan ng araw', goal: 'Titira: {side}, panalo sa {n}',
    tap_key: 'Pindutin ang mahalagang tira', correct: 'Tama! Iyan ang mahalagang tira.', wrong: 'Hindi pa tama. Subukan ulit.',
    reveal: 'Ipakita ang solusyon', next: 'Susunod na palaisipan', solution: 'Solusyon: {move}', hint: 'Mungkahing tira para sa {side}: {move}',
    play_here: 'Maglaro mula sa posisyong ito', error: 'May nagkamali: {msg}', checking: 'Sinusuri…',
    r_win: 'Panalo agad sa pagkumpleto ng linya.', r_block: 'Hinaharangan ang agarang panalo ng kalaban.',
    r_forced: 'Sinisimulan ang sapilitang panalo sa {n} tira.', r_defend: 'Pinakamahusay na depensa, pero may sapilitang panalo ang kalaban.',
    r_search: 'Pinakamalakas na tirang nahanap. Tsansang manalo: {p}%.', r_opening: 'Pambungad na tira: magsimula sa gitna.',
    board: 'Board ng Caro', last: 'huling tira',
  },
};
