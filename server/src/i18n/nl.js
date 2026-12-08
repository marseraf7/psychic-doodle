/*
 * Chữ phía máy chủ – tiếng Hà Lan (nl), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: Nederlands, xưng "je/jij" (thân mật như game / app; docs/dich/nl.md).
 */
'use strict';

module.exports = {
  og: {
    won: '{name} wint', draw: 'Remise', unfinished: 'Onafgemaakte partij', moves: '{n} zetten',
    replay_d: '{result} · {n} zetten · Zet voor zet terugkijken, zonder in te loggen',
    live_t: 'Live: {x} tegen {o}', live_d: '{n} zetten · Tik om live te kijken, zonder in te loggen',
    room_t: 'Uitnodiging voor Gomoku · kamer {code}', room_d: 'Tik om de kamer binnen te gaan en meteen te spelen, zonder account',
    tour_d: 'Gomoku-toernooi · {n} spelers · Programma, uitslagen en inschrijving',
    ot_d: 'Toernooi · {n} teams / spelers · Speelschema en uitslagen',
    club_t: 'Club {name}', club_d: 'Gomoku-club · {n} leden',
    user_d: 'Rating {r} · {g} partijen · Bekijk het spelersprofiel',
    bc_t: 'Live: {name}', bc_d: '{n} lopende partijen · Kijk live, stand en uitslagen',
    cls_d: 'Gomoku-les · {n} hoofdstukken · Stellingen, varianten, commentaar',
    home_d: 'Speel gratis Gomoku met vrienden of tegen de computer – direct in je browser',
  },
  move: ['Caro x Gomoku is verhuisd naar een nieuw adres. We nemen je gegevens mee (login, voortgang, instellingen)…', 'Open {host}'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: verificatiecode voor je e-mailadres',
      body: (u, c) => `Hallo ${u},\n\nDe verificatiecode voor je e-mailadres is: ${c}\nDe code is 30 minuten geldig.\n\nAls je dit e-mailadres niet aan een Caro x Gomoku-account hebt toegevoegd, kun je dit bericht negeren.`,
    },
    reset: {
      subject: 'Caro x Gomoku: code om je wachtwoord te resetten',
      body: (u, c) => `Hallo ${u},\n\nDe code om je wachtwoord te resetten is: ${c}\nDe code is 15 minuten geldig.\n\nAls jij dit niet hebt aangevraagd, kun je dit bericht negeren.`,
    },
  },
  widget: {
    your_move: 'Jij bent aan zet', thinking: 'De computer denkt na…', you_win: 'Je wint!', you_lose: 'De computer wint',
    draw: 'Remise', undo: 'Zet terugnemen', new_game: 'Nieuwe partij', full: 'Speel de volledige versie', you: 'Jij: {side}', move_n: 'Zet {n}',
    easy: 'Makkelijk', normal: 'Normaal', hard: 'Moeilijk', rule_vn: 'Vietnamese Caro', rule_free: 'Vrije stijl', rule_std: 'Standaard',
    rule_renju: 'Renju', puzzle: 'Puzzel #{id}', daily: 'Dagpuzzel', goal: '{side} aan zet, winst in {n}',
    tap_key: 'Tik op de sleutelzet', correct: 'Goed! Dat is de sleutelzet.', wrong: 'Niet helemaal. Probeer het nog eens.',
    reveal: 'Oplossing tonen', next: 'Volgende puzzel', solution: 'Oplossing: {move}', hint: 'Voorgestelde zet voor {side}: {move}',
    play_here: 'Verder spelen vanaf deze stelling', error: 'Er ging iets mis: {msg}', checking: 'Controleren…',
    r_win: 'Wint direct door de rij af te maken.', r_block: 'Blokkeert de directe winst van de tegenstander.',
    r_forced: 'Begint een gedwongen winst in {n} zetten.', r_defend: 'Beste verdediging, maar de tegenstander heeft een gedwongen winst.',
    r_search: 'Sterkste gevonden zet. Winstkans: {p}%.', r_opening: 'Openingszet: begin in het midden.',
    board: 'Caro-bord', last: 'laatste zet',
  },
};
