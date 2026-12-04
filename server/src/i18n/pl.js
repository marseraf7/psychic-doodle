/*
 * Chữ phía máy chủ – tiếng Ba Lan (pl), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: Polski, xưng "ty" (thân mật như game / app; docs/dich/pl.md). Số nhiều: kiểu "Nhãn: {n}" để khỏi chia.
 */
'use strict';

module.exports = {
  og: {
    won: 'Wygrywa {name}', draw: 'Remis', unfinished: 'Nieukończona partia', moves: 'Ruchy: {n}',
    replay_d: '{result} · ruchy: {n} · Odtwarzaj ruch po ruchu, bez logowania',
    live_t: 'Na żywo: {x} kontra {o}', live_d: 'Ruchy: {n} · Dotknij, aby oglądać na żywo, bez logowania',
    room_t: 'Zaproszenie do Gomoku · pokój {code}', room_d: 'Dotknij, aby wejść do pokoju i od razu grać, bez rejestracji',
    tour_d: 'Turniej Gomoku · graczy: {n} · Terminarz, wyniki i zapisy',
    ot_d: 'Turniej · drużyn / graczy: {n} · Drabinka i wyniki',
    club_t: 'Klub {name}', club_d: 'Klub Gomoku · członków: {n}',
    user_d: 'Ranking {r} · partii: {g} · Zobacz profil gracza',
    bc_t: 'Na żywo: {name}', bc_d: 'Partii w toku: {n} · Oglądaj na żywo, tabela i wyniki',
    cls_d: 'Nauka Gomoku · rozdziałów: {n} · Pozycje, warianty, komentarze',
    home_d: 'Graj w Gomoku za darmo ze znajomymi lub z komputerem – prosto w przeglądarce',
  },
  move: ['Caro x Gomoku przeniosło się pod nowy adres. Przenosimy z tobą twoje dane (logowanie, postępy, ustawienia)…', 'Otwórz {host}'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: kod weryfikacyjny twojego adresu e-mail',
      body: (u, c) => `Cześć ${u},\n\nKod weryfikacyjny twojego adresu e-mail to: ${c}\nJest ważny przez 30 minut.\n\nJeśli ten adres e-mail nie był dodawany do konta Caro x Gomoku, zignoruj tę wiadomość.`,
    },
    reset: {
      subject: 'Caro x Gomoku: kod do zresetowania hasła',
      body: (u, c) => `Cześć ${u},\n\nKod do zresetowania hasła to: ${c}\nJest ważny przez 15 minut.\n\nJeśli to nie ty o niego prosisz, zignoruj tę wiadomość.`,
    },
  },
  widget: {
    your_move: 'Twój ruch', thinking: 'Komputer myśli…', you_win: 'Wygrywasz!', you_lose: 'Wygrywa komputer',
    draw: 'Remis', undo: 'Cofnij ruch', new_game: 'Nowa gra', full: 'Graj w pełną wersję', you: 'Ty: {side}', move_n: 'Ruch {n}',
    easy: 'Łatwy', normal: 'Średni', hard: 'Trudny', rule_vn: 'Wietnamskie Caro', rule_free: 'Dowolna', rule_std: 'Standardowa',
    rule_renju: 'Renju', puzzle: 'Zagadka nr {id}', daily: 'Zagadka dnia', goal: 'Ruch: {side}, wygrana w {n}',
    tap_key: 'Dotknij kluczowego ruchu', correct: 'Dobrze! To kluczowy ruch.', wrong: 'Nie do końca. Spróbuj jeszcze raz.',
    reveal: 'Pokaż rozwiązanie', next: 'Następna zagadka', solution: 'Rozwiązanie: {move}', hint: 'Proponowany ruch dla {side}: {move}',
    play_here: 'Graj od tej pozycji', error: 'Coś poszło nie tak: {msg}', checking: 'Sprawdzanie…',
    r_win: 'Wygrywa od razu, kończąc linię.', r_block: 'Blokuje natychmiastową wygraną rywala.',
    r_forced: 'Zaczyna wymuszoną wygraną w {n} ruchach.', r_defend: 'Najlepsza obrona, ale rywal ma wymuszoną wygraną.',
    r_search: 'Najsilniejszy znaleziony ruch. Szansa na wygraną: {p}%.', r_opening: 'Ruch otwierający: zacznij od środka.',
    board: 'Plansza Caro', last: 'ostatni ruch',
  },
};
