/*
 * Chữ phía máy chủ – tiếng Thổ Nhĩ Kỳ (tr). Cùng khoá và cùng biến {x} như bản tiếng Anh (mẫu: server/src/i18n/ja.js;
 * bài thử i18n-langs.test.js). Văn phong: xưng "sen"; không chia hậu tố sau {biến} – docs/dich/tr.md. Bản dịch AI, chưa có người bản xứ soát.
 *   og     – thẻ xem trước link chia sẻ (og-meta.js, bảng S.en)
 *   move   – trang chuyển tên miền (domain-move.js): [chữ, nút có {host}]
 *   mail   – thư mã xác minh / đặt lại mật khẩu (hub/shared.js): body(u = tên, c = mã)
 *   widget – widget bàn cờ của connector MCP (mcp/ui/widget-i18n.js, bảng en)
 */
'use strict';

module.exports = {
  og: {
    won: '{name} kazandı', draw: 'Berabere', unfinished: 'Bitmemiş oyun', moves: '{n} hamle',
    replay_d: '{result} · {n} hamle · Hamle hamle tekrar oynat, giriş gerekmez',
    live_t: 'Canlı: {x} – {o}', live_d: '{n} hamle · Canlı izlemek için dokun, giriş gerekmez',
    room_t: 'Gomoku daveti · oda {code}', room_d: 'Odaya katılıp hemen oynamak için dokun, kayıt gerekmez',
    tour_d: 'Gomoku turnuvası · {n} oyuncu · Program, sonuçlar ve kayıt',
    ot_d: 'Turnuva · {n} takım / oyuncu · Ağaç ve sonuçlar',
    club_t: '{name} kulübü', club_d: 'Gomoku kulübü · {n} üye',
    user_d: 'Puan {r} · {g} oyun · Oyuncu profili',
    bc_t: 'Canlı yayın: {name}', bc_d: '{n} oyun sürüyor · Canlı izle, puan durumu ve sonuçlar',
    cls_d: 'Gomoku çalışması · {n} bölüm · Konumlar, varyantlar, yorumlar',
    home_d: 'Gomoku\'yu arkadaşlarınla ya da bilgisayarla ücretsiz oyna – doğrudan tarayıcında',
  },
  move: ['Caro x Gomoku yeni bir adrese taşındı. Verilerin (giriş, ilerleme, ayarlar) birlikte taşınıyor…', '{host} adresini aç'],
  mail: {
    verify: {
      subject: 'Caro x Gomoku e-posta doğrulama kodu',
      body: (u, c) => `Merhaba ${u},\n\nE-posta doğrulama kodun: ${c}\nKod 30 dakika geçerlidir.\n\nBu e-postayı bir Caro x Gomoku hesabına eklemediysen bu iletiyi yok sayabilirsin.`,
    },
    reset: {
      subject: 'Caro x Gomoku şifre sıfırlama kodu',
      body: (u, c) => `Merhaba ${u},\n\nŞifre sıfırlama kodun: ${c}\nKod 15 dakika geçerlidir.\n\nBunu sen istemediysen bu iletiyi yok sayabilirsin.`,
    },
  },
  widget: {
    your_move: 'Sıra sende', thinking: 'Bilgisayar düşünüyor…', you_win: 'Kazandın!', you_lose: 'Bilgisayar kazandı',
    draw: 'Berabere', undo: 'Geri al', new_game: 'Yeni oyun', full: 'Tam sürümü oyna', you: 'Sen: {side}', move_n: '{n}. hamle',
    easy: 'Kolay', normal: 'Orta', hard: 'Zor', rule_vn: 'Vietnam usulü Caro', rule_free: 'Serbest', rule_std: 'Standart',
    rule_renju: 'Renju', puzzle: 'Bulmaca #{id}', daily: 'Günün bulmacası', goal: 'Sıra: {side} · galibiyet: {n} hamle',
    tap_key: 'Anahtar hamleye dokun', correct: 'Doğru! Anahtar hamle bu.', wrong: 'Pek değil. Tekrar dene.',
    reveal: 'Çözümü göster', next: 'Sonraki bulmaca', solution: 'Çözüm: {move}', hint: '{side} için önerilen hamle: {move}',
    play_here: 'Buradan oyna', error: 'Bir şeyler ters gitti: {msg}', checking: 'Kontrol ediliyor…',
    r_win: 'Dizisini tamamlayarak hemen kazanır.', r_block: 'Rakibin anında galibiyetini engeller.',
    r_forced: '{n} hamlelik zorunlu bir galibiyet başlatır.', r_defend: 'En iyi savunma, ama rakibin zorunlu bir galibiyeti var.',
    r_search: 'Bulunan en güçlü hamle. Kazanma şansı: %{p}.', r_opening: 'Açılış hamlesi: tahtanın ortasından başla.',
    board: 'Caro tahtası', last: 'son hamle',
  },
};
