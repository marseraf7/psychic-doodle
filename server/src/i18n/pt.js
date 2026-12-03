/*
 * Chữ phía máy chủ – tiếng Bồ Đào Nha Brazil (pt). Mẫu: server/src/i18n/ja.js (bản dịch máy / AI, chưa có người bản xứ soát;
 * thuật ngữ: docs/dich/pt.md). Cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 */
'use strict';

module.exports = {
  og: {
    won: '{name} venceu', draw: 'Empate', unfinished: 'Partida inacabada', moves: 'Jogadas: {n}',
    replay_d: '{result} · Jogadas: {n} · Reveja jogada por jogada, sem precisar fazer login',
    live_t: 'Ao vivo: {x} vs {o}', live_d: 'Jogadas: {n} · Toque para assistir ao vivo, sem precisar fazer login',
    room_t: 'Convite para Gomoku · sala {code}', room_d: 'Toque para entrar na sala e jogar agora, sem precisar de cadastro',
    tour_d: 'Torneio de Gomoku · Jogadores: {n} · Calendário, resultados e inscrição',
    ot_d: 'Torneio · Times / jogadores: {n} · Chave e resultados',
    club_t: 'Clube {name}', club_d: 'Clube de Gomoku · Membros: {n}',
    user_d: 'Rating {r} · Partidas: {g} · Ver o perfil do jogador',
    bc_t: 'Ao vivo: {name}', bc_d: 'Partidas em andamento: {n} · Assista ao vivo, veja a classificação e os resultados',
    cls_d: 'Estudo de Gomoku · Capítulos: {n} · Posições, variantes, comentários',
    home_d: 'Jogue Gomoku grátis com amigos ou contra o computador – direto no navegador',
  },
  move: ['O Caro x Gomoku mudou para um novo endereço. Levando seus dados (login, progresso, configurações) junto…', 'Abrir {host}'],
  mail: {
    verify: {
      subject: 'Código de verificação de e-mail do Caro x Gomoku',
      body: (u, c) => `Olá, ${u}!\n\nSeu código de verificação de e-mail é: ${c}\nEle expira em 30 minutos.\n\nSe você não adicionou este e-mail a uma conta do Caro x Gomoku, ignore esta mensagem.`,
    },
    reset: {
      subject: 'Código de redefinição de senha do Caro x Gomoku',
      body: (u, c) => `Olá, ${u}!\n\nSeu código de redefinição de senha é: ${c}\nEle expira em 15 minutos.\n\nSe você não fez esta solicitação, ignore este e-mail.`,
    },
  },
  widget: {
    your_move: 'Sua vez', thinking: 'O computador está pensando…', you_win: 'Você venceu!', you_lose: 'O computador venceu',
    draw: 'Empate', undo: 'Desfazer', new_game: 'Novo jogo', full: 'Jogar a versão completa', you: 'Você: {side}', move_n: 'Jogada {n}',
    easy: 'Fácil', normal: 'Normal', hard: 'Difícil', rule_vn: 'Caro vietnamita', rule_free: 'Livre', rule_std: 'Padrão',
    rule_renju: 'Renju', puzzle: 'Quebra-cabeça nº {id}', daily: 'Quebra-cabeça do dia', goal: 'Vez de {side}: vença em {n}',
    tap_key: 'Toque na jogada decisiva', correct: 'Correto! Essa é a jogada decisiva.', wrong: 'Quase. Tente de novo.',
    reveal: 'Mostrar a solução', next: 'Próximo quebra-cabeça', solution: 'Solução: {move}', hint: 'Jogada sugerida para {side}: {move}',
    play_here: 'Jogar a partir daqui', error: 'Algo deu errado: {msg}', checking: 'Verificando…',
    r_win: 'Vence na hora ao completar a linha.', r_block: 'Bloqueia a vitória imediata do oponente.',
    r_forced: 'Começa uma vitória forçada em {n} jogadas.', r_defend: 'A melhor defesa, mas o oponente tem uma vitória forçada.',
    r_search: 'A jogada mais forte encontrada. Chance de vitória: {p}%.', r_opening: 'Jogada de abertura: comece no centro.',
    board: 'Tabuleiro de Caro', last: 'última jogada',
  },
};
