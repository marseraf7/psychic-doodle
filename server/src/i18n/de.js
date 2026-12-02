/*
 * Chữ phía máy chủ – tiếng Đức (de), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: Deutsch, xưng "du" (docs/dich/de.md).
 */
'use strict';

module.exports = {
  og: {
    won: '{name} hat gewonnen', draw: 'Remis', unfinished: 'Unbeendete Partie', moves: '{n} Züge',
    replay_d: '{result} · {n} Züge · Zug für Zug ansehen, keine Anmeldung nötig',
    live_t: 'Live: {x} gegen {o}', live_d: '{n} Züge · Tippen, um live zuzuschauen, keine Anmeldung nötig',
    room_t: 'Gomoku-Einladung · Raum {code}', room_d: 'Tippen, um dem Raum beizutreten und sofort zu spielen, keine Registrierung nötig',
    tour_d: 'Gomoku-Turnier · {n} Spieler · Zeitplan, Ergebnisse und Anmeldung',
    ot_d: 'Turnier · {n} Teams / Spieler · Turnierbaum und Ergebnisse',
    club_t: 'Verein {name}', club_d: 'Gomoku-Verein · {n} Mitglieder',
    user_d: 'Wertung {r} · {g} Partien · Spielerprofil ansehen',
    bc_t: 'Live: {name}', bc_d: '{n} Partien laufen · Live zuschauen, Tabelle und Ergebnisse',
    cls_d: 'Gomoku-Studie · Kapitel: {n} · Stellungen, Varianten, Kommentare',
    home_d: 'Spiele kostenlos Gomoku mit Freunden oder gegen den Computer – direkt im Browser',
  },
  move: ['Caro x Gomoku ist unter eine neue Adresse umgezogen. Deine Daten (Anmeldung, Fortschritt, Einstellungen) werden mitgenommen…', '{host} öffnen'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: Bestätigungscode für deine E-Mail-Adresse',
      body: (u, c) => `Hallo ${u},\n\ndein Bestätigungscode für die E-Mail-Adresse lautet: ${c}\nEr ist 30 Minuten gültig.\n\nWenn du diese E-Mail-Adresse nicht zu einem Caro-x-Gomoku-Konto hinzugefügt hast, kannst du diese Nachricht ignorieren.`,
    },
    reset: {
      subject: 'Caro x Gomoku: Code zum Zurücksetzen des Passworts',
      body: (u, c) => `Hallo ${u},\n\ndein Code zum Zurücksetzen des Passworts lautet: ${c}\nEr ist 15 Minuten gültig.\n\nWenn du das nicht angefordert hast, kannst du diese E-Mail ignorieren.`,
    },
  },
  widget: {
    your_move: 'Du bist am Zug', thinking: 'Der Computer denkt nach…', you_win: 'Du gewinnst!', you_lose: 'Der Computer gewinnt',
    draw: 'Remis', undo: 'Rückgängig', new_game: 'Neue Partie', full: 'Vollversion spielen', you: 'Du: {side}', move_n: 'Zug {n}',
    easy: 'Leicht', normal: 'Mittel', hard: 'Schwer', rule_vn: 'Vietnamesisches Caro', rule_free: 'Freestyle', rule_std: 'Standard',
    rule_renju: 'Renju', puzzle: 'Aufgabe #{id}', daily: 'Tagesaufgabe', goal: '{side} ist am Zug und gewinnt in {n}',
    tap_key: 'Tippe auf den Schlüsselzug', correct: 'Richtig! Das ist der Schlüsselzug.', wrong: 'Nicht ganz. Versuche es noch einmal.',
    reveal: 'Lösung zeigen', next: 'Nächste Aufgabe', solution: 'Lösung: {move}', hint: 'Zugvorschlag für {side}: {move}',
    play_here: 'Von hier aus spielen', error: 'Etwas ist schiefgelaufen: {msg}', checking: 'Wird geprüft…',
    r_win: 'Gewinnt sofort, indem die Reihe vollendet wird.', r_block: 'Blockiert den sofortigen Gewinn des Gegners.',
    r_forced: 'Beginnt einen erzwungenen Gewinn in {n} Zügen.', r_defend: 'Beste Verteidigung, aber der Gegner hat einen erzwungenen Gewinn.',
    r_search: 'Stärkster gefundener Zug. Gewinnchance: {p} %.', r_opening: 'Eröffnungszug: Beginne in der Mitte.',
    board: 'Caro-Brett', last: 'letzter Zug',
  },
};
