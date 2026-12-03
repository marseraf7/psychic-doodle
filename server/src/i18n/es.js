/*
 * Chữ phía máy chủ – tiếng Tây Ban Nha (es), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: español neutro, tuteo (docs/dich/es.md).
 */
'use strict';

module.exports = {
  og: {
    won: 'Ha ganado {name}', draw: 'Empate', unfinished: 'Partida sin terminar', moves: '{n} jugadas',
    replay_d: '{result} · {n} jugadas · Repite la partida jugada a jugada, sin necesidad de iniciar sesión',
    live_t: 'En directo: {x} vs {o}', live_d: '{n} jugadas · Toca para verla en directo, sin necesidad de iniciar sesión',
    room_t: 'Invitación a Gomoku · sala {code}', room_d: 'Toca para entrar en la sala y jugar ahora, sin necesidad de registrarte',
    tour_d: 'Torneo de Gomoku · {n} jugadores · Calendario, resultados e inscripción',
    ot_d: 'Torneo · {n} equipos / jugadores · Cuadro y resultados',
    club_t: 'Club {name}', club_d: 'Club de Gomoku · {n} miembros',
    user_d: 'Puntuación {r} · {g} partidas · Ver el perfil del jugador',
    bc_t: 'En directo: {name}', bc_d: '{n} partidas en curso · Mira en directo, la clasificación y los resultados',
    cls_d: 'Estudio de Gomoku · capítulos: {n} · Posiciones, variantes, comentarios',
    home_d: 'Juega gratis al Gomoku con amigos o contra la CPU, directamente en tu navegador',
  },
  move: ['Caro x Gomoku se ha mudado a una nueva dirección. Trasladando tus datos (inicio de sesión, progreso, ajustes)…', 'Abrir {host}'],
  mail: {
    verify: {
      subject: 'Código de verificación de correo de Caro x Gomoku',
      body: (u, c) => `Hola, ${u}:\n\nTu código de verificación de correo es: ${c}\nCaduca en 30 minutos.\n\nSi no has añadido este correo a una cuenta de Caro x Gomoku, puedes ignorar este mensaje.`,
    },
    reset: {
      subject: 'Código para restablecer la contraseña de Caro x Gomoku',
      body: (u, c) => `Hola, ${u}:\n\nTu código para restablecer la contraseña es: ${c}\nCaduca en 15 minutos.\n\nSi no lo has solicitado, puedes ignorar este correo.`,
    },
  },
  widget: {
    your_move: 'Tu turno', thinking: 'La CPU está pensando…', you_win: '¡Has ganado!', you_lose: 'Gana la CPU',
    draw: 'Empate', undo: 'Deshacer', new_game: 'Partida nueva', full: 'Jugar la versión completa', you: 'Tú: {side}', move_n: 'Jugada {n}',
    easy: 'Fácil', normal: 'Normal', hard: 'Difícil', rule_vn: 'Caro vietnamita', rule_free: 'Libre', rule_std: 'Estándar',
    rule_renju: 'Renju', puzzle: 'Puzle n.º {id}', daily: 'Puzle diario', goal: 'Juega {side} y gana en {n}',
    tap_key: 'Toca la jugada clave', correct: '¡Correcto! Esa es la jugada clave.', wrong: 'No exactamente. Inténtalo de nuevo.',
    reveal: 'Mostrar la solución', next: 'Siguiente puzle', solution: 'Solución: {move}', hint: 'Jugada sugerida para {side}: {move}',
    play_here: 'Jugar desde aquí', error: 'Algo ha salido mal: {msg}', checking: 'Comprobando…',
    r_win: 'Gana al instante al completar la línea.', r_block: 'Bloquea la victoria inmediata del rival.',
    r_forced: 'Inicia una victoria forzada en {n} jugadas.', r_defend: 'La mejor defensa, pero el rival tiene una victoria forzada.',
    r_search: 'La jugada más fuerte encontrada. Probabilidad de ganar: {p} %.', r_opening: 'Jugada de apertura: empieza en el centro.',
    board: 'Tablero de Caro', last: 'última jugada',
  },
};
