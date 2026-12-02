/*
 * Chữ phía máy chủ – tiếng Ý (it), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: Italiano, xưng "tu" (docs/dich/it.md).
 */
'use strict';

module.exports = {
  og: {
    won: 'Ha vinto {name}', draw: 'Patta', unfinished: 'Partita non conclusa', moves: '{n} mosse',
    replay_d: '{result} · {n} mosse · Rivedi mossa per mossa, senza bisogno di accedere',
    live_t: 'In diretta: {x} contro {o}', live_d: '{n} mosse · Tocca per guardare in diretta, senza bisogno di accedere',
    room_t: 'Invito a Gomoku · stanza {code}', room_d: 'Tocca per entrare nella stanza e giocare subito, senza bisogno di registrarti',
    tour_d: 'Torneo di Gomoku · {n} giocatori · Calendario, risultati e iscrizione',
    ot_d: 'Torneo · {n} squadre / giocatori · Tabellone e risultati',
    club_t: 'Club {name}', club_d: 'Club di Gomoku · {n} membri',
    user_d: 'Rating {r} · {g} partite · Vedi il profilo del giocatore',
    bc_t: 'In diretta: {name}', bc_d: '{n} partite in corso · Guarda in diretta, classifica e risultati',
    cls_d: 'Studio di Gomoku · capitoli: {n} · Posizioni, varianti, commenti',
    home_d: 'Gioca gratis a Gomoku con gli amici o contro il computer, direttamente nel browser',
  },
  move: ['Caro x Gomoku si è trasferito a un nuovo indirizzo. Stiamo portando con te i tuoi dati (accesso, progressi, impostazioni)…', 'Apri {host}'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: codice di verifica del tuo indirizzo email',
      body: (u, c) => `Ciao ${u},\n\nIl codice di verifica del tuo indirizzo email è: ${c}\nÈ valido per 30 minuti.\n\nSe non hai aggiunto questo indirizzo email a un account Caro x Gomoku, puoi ignorare questo messaggio.`,
    },
    reset: {
      subject: 'Caro x Gomoku: codice per reimpostare la password',
      body: (u, c) => `Ciao ${u},\n\nIl codice per reimpostare la password è: ${c}\nÈ valido per 15 minuti.\n\nSe non l'hai richiesto tu, puoi ignorare questa email.`,
    },
  },
  widget: {
    your_move: 'Tocca a te', thinking: 'Il computer sta pensando…', you_win: 'Hai vinto!', you_lose: 'Vince il computer',
    draw: 'Patta', undo: 'Annulla mossa', new_game: 'Nuova partita', full: 'Gioca la versione completa', you: 'Tu: {side}', move_n: 'Mossa {n}',
    easy: 'Facile', normal: 'Media', hard: 'Difficile', rule_vn: 'Caro vietnamita', rule_free: 'Libero', rule_std: 'Standard',
    rule_renju: 'Renju', puzzle: 'Problema n. {id}', daily: 'Problema del giorno', goal: 'Tocca a {side}: vittoria in {n}',
    tap_key: 'Tocca la mossa chiave', correct: 'Giusto! È la mossa chiave.', wrong: 'Non proprio. Riprova.',
    reveal: 'Mostra la soluzione', next: 'Problema successivo', solution: 'Soluzione: {move}', hint: 'Mossa consigliata per {side}: {move}',
    play_here: 'Gioca da qui', error: 'Qualcosa è andato storto: {msg}', checking: 'Controllo in corso…',
    r_win: 'Vince subito completando la linea.', r_block: 'Blocca la vittoria immediata dell\'avversario.',
    r_forced: 'Inizia una vittoria forzata in {n} mosse.', r_defend: 'La migliore difesa, ma l\'avversario ha una vittoria forzata.',
    r_search: 'La mossa più forte trovata. Probabilità di vittoria: {p}%.', r_opening: 'Mossa d\'apertura: inizia dal centro.',
    board: 'Scacchiera di Caro', last: 'ultima mossa',
  },
};
