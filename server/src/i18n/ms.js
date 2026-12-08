/*
 * Chữ phía máy chủ – tiếng Mã Lai (ms), bản dịch máy / AI chưa có người bản xứ soát. Mẫu: server/src/i18n/ja.js –
 * đúng các mục dưới đây, cùng khoá và cùng biến {x} như bản tiếng Anh (server/src/langs.js; bài thử i18n-langs.test.js).
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 * Văn phong: Bahasa Melayu (Malaysia), xưng "anda" (không dùng từ Indonesia; docs/dich/ms.md). Số nhiều: kiểu "Nhãn: {n}".
 */
'use strict';

module.exports = {
  og: {
    won: '{name} menang', draw: 'Seri', unfinished: 'Permainan belum selesai', moves: 'Langkah: {n}',
    replay_d: '{result} · langkah: {n} · Main semula langkah demi langkah, tanpa log masuk',
    live_t: 'Langsung: {x} lwn {o}', live_d: 'Langkah: {n} · Ketik untuk menonton secara langsung, tanpa log masuk',
    room_t: 'Jemputan Gomoku · bilik {code}', room_d: 'Ketik untuk masuk ke bilik dan terus bermain, tanpa mendaftar',
    tour_d: 'Kejohanan Gomoku · pemain: {n} · Jadual, keputusan dan pendaftaran',
    ot_d: 'Kejohanan · pasukan / pemain: {n} · Carta dan keputusan',
    club_t: 'Kelab {name}', club_d: 'Kelab Gomoku · ahli: {n}',
    user_d: 'Penarafan {r} · permainan: {g} · Lihat profil pemain',
    bc_t: 'Langsung: {name}', bc_d: 'Permainan sedang berlangsung: {n} · Tonton secara langsung, kedudukan dan keputusan',
    cls_d: 'Belajar Gomoku · bab: {n} · Kedudukan, variasi, ulasan',
    home_d: 'Main Gomoku secara percuma bersama rakan atau menentang komputer – terus dalam pelayar',
  },
  move: ['Caro x Gomoku telah berpindah ke alamat baharu. Kami sedang memindahkan data anda (log masuk, kemajuan, tetapan)…', 'Buka {host}'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku: kod pengesahan e-mel anda',
      body: (u, c) => `Hai ${u},\n\nKod pengesahan e-mel anda ialah: ${c}\nKod ini sah selama 30 minit.\n\nJika anda tidak menambah e-mel ini pada akaun Caro x Gomoku, abaikan mesej ini.`,
    },
    reset: {
      subject: 'Caro x Gomoku: kod untuk menetapkan semula kata laluan',
      body: (u, c) => `Hai ${u},\n\nKod untuk menetapkan semula kata laluan anda ialah: ${c}\nKod ini sah selama 15 minit.\n\nJika anda tidak memintanya, abaikan mesej ini.`,
    },
  },
  widget: {
    your_move: 'Giliran anda', thinking: 'Komputer sedang berfikir…', you_win: 'Anda menang!', you_lose: 'Komputer menang',
    draw: 'Seri', undo: 'Buat asal langkah', new_game: 'Permainan baharu', full: 'Main versi penuh', you: 'Anda: {side}', move_n: 'Langkah {n}',
    easy: 'Mudah', normal: 'Sederhana', hard: 'Sukar', rule_vn: 'Caro Vietnam', rule_free: 'Bebas', rule_std: 'Standard',
    rule_renju: 'Renju', puzzle: 'Teka-teki #{id}', daily: 'Teka-teki harian', goal: 'Giliran {side}, menang dalam {n}',
    tap_key: 'Ketik langkah utama', correct: 'Betul! Itulah langkah utama.', wrong: 'Belum tepat. Cuba lagi.',
    reveal: 'Tunjukkan penyelesaian', next: 'Teka-teki seterusnya', solution: 'Penyelesaian: {move}', hint: 'Langkah dicadangkan untuk {side}: {move}',
    play_here: 'Main dari kedudukan ini', error: 'Ada masalah: {msg}', checking: 'Menyemak…',
    r_win: 'Menang serta-merta dengan melengkapkan barisan.', r_block: 'Menyekat kemenangan serta-merta lawan.',
    r_forced: 'Memulakan kemenangan paksa dalam {n} langkah.', r_defend: 'Pertahanan terbaik, tetapi lawan ada kemenangan paksa.',
    r_search: 'Langkah terkuat yang ditemui. Peluang menang: {p}%.', r_opening: 'Langkah pembukaan: mula dari tengah.',
    board: 'Papan Caro', last: 'langkah terakhir',
  },
};
