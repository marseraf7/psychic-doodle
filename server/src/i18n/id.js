/*
 * Chữ phía máy chủ – tiếng Indonesia (id), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: Bahasa Indonesia thân thiện, xưng "kamu" (docs/dich/id.md).
 */
'use strict';

module.exports = {
  og: {
    won: '{name} menang', draw: 'Seri', unfinished: 'Permainan belum selesai', moves: '{n} langkah',
    replay_d: '{result} · {n} langkah · putar ulang langkah demi langkah, tanpa perlu masuk',
    live_t: 'Langsung: {x} vs {o}', live_d: '{n} langkah · ketuk untuk menonton langsung, tanpa perlu masuk',
    room_t: 'Undangan Gomoku · Ruang {code}', room_d: 'Ketuk untuk masuk ke ruang dan langsung bermain, tanpa perlu mendaftar',
    tour_d: 'Turnamen Gomoku · {n} pemain · jadwal, hasil, dan pendaftaran',
    ot_d: 'Turnamen · {n} tim / pemain · bagan dan hasil',
    club_t: 'Klub {name}', club_d: 'Klub Gomoku · {n} anggota',
    user_d: 'Rating {r} · {g} permainan · lihat profil pemain',
    bc_t: 'Langsung: {name}', bc_d: '{n} permainan berlangsung · tonton langsung, klasemen, dan hasil',
    cls_d: 'Materi Gomoku · {n} bab · posisi, variasi, komentar',
    home_d: 'Main Gomoku gratis bersama teman atau melawan komputer, langsung di browser',
  },
  move: ['Caro x Gomoku sudah pindah ke alamat baru. Datamu (login, kemajuan, pengaturan) ikut dibawa…', 'Buka {host}'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: kode verifikasi alamat email',
      body: (u, c) => `Halo ${u},\n\nKode verifikasi alamat emailmu adalah: ${c}\nKode ini berlaku selama 30 menit.\n\nKalau kamu tidak menambahkan alamat email ini ke akun Caro x Gomoku, abaikan saja email ini.`,
    },
    reset: {
      subject: 'Caro x Gomoku: kode untuk mengatur ulang kata sandi',
      body: (u, c) => `Halo ${u},\n\nKode untuk mengatur ulang kata sandimu adalah: ${c}\nKode ini berlaku selama 15 menit.\n\nKalau bukan kamu yang memintanya, abaikan saja email ini.`,
    },
  },
  widget: {
    your_move: 'Giliranmu', thinking: 'Komputer sedang berpikir…', you_win: 'Kamu menang!', you_lose: 'Komputer menang',
    draw: 'Seri', undo: 'Urungkan', new_game: 'Permainan baru', full: 'Main versi lengkap', you: 'Kamu: {side}', move_n: 'Langkah {n}',
    easy: 'Mudah', normal: 'Sedang', hard: 'Sulit', rule_vn: 'Caro Vietnam', rule_free: 'Bebas', rule_std: 'Standar',
    rule_renju: 'Renju', puzzle: 'Puzzle #{id}', daily: 'Puzzle harian', goal: 'Giliran {side}, menang dalam {n}',
    tap_key: 'Ketuk langkah kuncinya', correct: 'Benar! Itu langkah kuncinya.', wrong: 'Belum tepat. Coba lagi.',
    reveal: 'Lihat jawaban', next: 'Puzzle berikutnya', solution: 'Jawaban: {move}', hint: 'Langkah yang disarankan untuk {side}: {move}',
    play_here: 'Main dari sini', error: 'Terjadi masalah: {msg}', checking: 'Memeriksa…',
    r_win: 'Langsung menang dengan menyelesaikan deretan.', r_block: 'Menghentikan kemenangan seketika lawan.',
    r_forced: 'Memulai kemenangan paksa dalam {n} langkah.', r_defend: 'Pertahanan terbaik, tetapi lawan punya kemenangan paksa.',
    r_search: 'Langkah terkuat yang ditemukan. Peluang menang: {p}%.', r_opening: 'Langkah pembuka: mulai dari tengah papan.',
    board: 'Papan Caro', last: 'langkah terakhir',
  },
};
