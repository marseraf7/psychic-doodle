/*
 * Chữ phía máy chủ – tiếng Pháp (fr), theo mẫu server/src/i18n/ja.js: cùng các mục, cùng khoá và cùng biến {x} như bản tiếng
 * Anh (server/src/langs.js; bài thử i18n-langs.test.js). Bản dịch máy / AI, chưa có người bản xứ soát (docs/dich/fr.md).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Dấu câu Pháp: dấu cách không ngắt trước ; ! ? : % (U+202F / U+00A0) – như chuỗi giao diện caro/i18n/fr/.
 */
'use strict';

module.exports = {
  og: {
    won: '{name} a gagné', draw: 'Partie nulle', unfinished: 'Partie inachevée', moves: '{n} coups',
    replay_d: '{result} · {n} coups · Rejouez coup par coup, sans connexion',
    live_t: 'En direct : {x} contre {o}', live_d: '{n} coups · Touchez pour regarder en direct, sans connexion',
    room_t: 'Invitation au Gomoku · salon {code}', room_d: 'Touchez pour rejoindre le salon et jouer tout de suite, sans inscription',
    tour_d: 'Tournoi de Gomoku · {n} joueurs · Calendrier, résultats et inscription',
    ot_d: 'Tournoi · {n} équipes / joueurs · Tableau et résultats',
    club_t: 'Club {name}', club_d: 'Club de Gomoku · {n} membres',
    user_d: 'Cote {r} · {g} parties · Voir le profil du joueur',
    bc_t: 'En direct : {name}', bc_d: '{n} parties en cours · Suivez en direct, classement et résultats',
    cls_d: 'Étude de Gomoku · chapitres : {n} · Positions, variantes, commentaires',
    home_d: 'Jouez gratuitement au Gomoku avec des amis ou l’ordinateur – directement dans votre navigateur',
  },
  move: ['Caro x Gomoku a déménagé à une nouvelle adresse. Transfert de vos données (connexion, progression, paramètres)…', 'Ouvrir {host}'],
  mail: {
    verify: {
      subject: 'Code de vérification de l’e-mail Caro x Gomoku',
      body: (u, c) => `Bonjour ${u},\n\nVotre code de vérification de l’e-mail est : ${c}\nIl expire dans 30 minutes.\n\nSi vous n’avez pas ajouté cette adresse à un compte Caro x Gomoku, vous pouvez ignorer ce message.`,
    },
    reset: {
      subject: 'Code de réinitialisation du mot de passe Caro x Gomoku',
      body: (u, c) => `Bonjour ${u},\n\nVotre code de réinitialisation du mot de passe est : ${c}\nIl expire dans 15 minutes.\n\nSi vous n’avez pas fait cette demande, vous pouvez ignorer cet e-mail.`,
    },
  },
  widget: {
    your_move: 'À vous de jouer', thinking: 'L’ordinateur réfléchit…', you_win: 'Vous gagnez !', you_lose: 'L’ordinateur gagne',
    draw: 'Nulle', undo: 'Annuler le coup', new_game: 'Nouvelle partie', full: 'Jouer à la version complète', you: 'Vous : {side}', move_n: 'Coup {n}',
    easy: 'Facile', normal: 'Normal', hard: 'Difficile', rule_vn: 'Caro vietnamien', rule_free: 'Freestyle', rule_std: 'Standard',
    rule_renju: 'Renju', puzzle: 'Problème n° {id}', daily: 'Problème du jour', goal: '{side} joue et gagne en {n}',
    tap_key: 'Touchez le coup clé', correct: 'Correct ! C’est le coup clé.', wrong: 'Pas tout à fait. Réessayez.',
    reveal: 'Voir la solution', next: 'Problème suivant', solution: 'Solution : {move}', hint: 'Coup suggéré pour {side} : {move}',
    play_here: 'Jouer à partir d’ici', error: 'Une erreur s’est produite : {msg}', checking: 'Vérification…',
    r_win: 'Gagne aussitôt en complétant la ligne.', r_block: 'Bloque le gain immédiat de l’adversaire.',
    r_forced: 'Lance un gain forcé en {n} coups.', r_defend: 'Meilleure défense, mais l’adversaire a un gain forcé.',
    r_search: 'Meilleur coup trouvé. Chances de gain : {p} %.', r_opening: 'Coup d’ouverture : commencez au centre.',
    board: 'Plateau de Caro', last: 'dernier coup',
  },
};
