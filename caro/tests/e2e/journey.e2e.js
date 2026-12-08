/*
 * Giả lập hành trình người chơi từ đầu đến cuối, tìm lỗi ảnh hưởng trải nghiệm:
 *  - Quét mọi màn hình / hộp thoại ở 4 ngôn ngữ × 2 cỡ màn hình (360 và 1280 px):
 *    khoá i18n chưa dịch hiện ra, tràn ngang, chữ bị cắt trong ô chọn / tràn khỏi nút, hộp thoại không đóng được bằng Esc;
 *    cả form tạo giải đấu với mọi thể thức.
 *  - Học chơi: giải thích luật Swap2 và Renju từng bước, nút Back (Android) lùi một bước.
 *  - Chơi với máy tới hết ván, đi lại, ván mới.
 *  - Trang chính sách quyền riêng tư cuộn được bằng chuột (lăn và bấm giữ kéo).
 *   node caro/tests/e2e/journey.e2e.js
 */
'use strict';
const { setup } = require('./helpers');

(async () => {
  const PORT = 8099;
  const { browser, user, ok, shot, sleep, finish } = await setup(PORT);

  /** Khoá i18n lọt ra màn hình (t() trả về chính khoá khi thiếu bản dịch) + phần tử tràn ngang. */
  const audit = (p) => p.evaluate(() => {
    const raw = [];
    const keyRe = /^[a-z][a-z0-9]*(_[a-z0-9-]+)+$/;
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      const s = n.textContent.trim();
      const el = n.parentElement;
      if (!s || !keyRe.test(s) || !el || !el.getClientRects().length) continue;
      if (el.closest('script,style,input,textarea')) continue;
      raw.push(s);
    }
    document.querySelectorAll('[placeholder],[aria-label],[title]').forEach((el) => {
      for (const a of ['placeholder', 'aria-label', 'title']) {
        const v = el.getAttribute(a);
        if (v && keyRe.test(v)) raw.push(a + ':' + v);
      }
    });
    const vw = document.documentElement.clientWidth;
    const wide = [];
    document.querySelectorAll('dialog[open] *, body > *:not(dialog) *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !el.getClientRects().length) return;
      if (r.right > vw + 1 && getComputedStyle(el).position !== 'fixed') {
        // phần tử nằm trong khung cuộn ngang có chủ đích thì bỏ qua
        for (let q = el.parentElement; q; q = q.parentElement) {
          const o = getComputedStyle(q).overflowX;
          if (o === 'auto' || o === 'scroll' || o === 'hidden') return;
        }
        wide.push((el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + el.className) + ' ' + Math.round(r.right) + '>' + vw);
      }
    });
    // Chữ bị cắt / tràn: ô chọn hẹp hơn lựa chọn dài nhất, chữ trong nút / nhãn tràn ra ngoài viền
    const clip = [];
    const cv = document.createElement('canvas').getContext('2d');
    const vis = (el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
    const scope = 'dialog[open]:not(.proxied), .shell:not([hidden]) .page:not([hidden])';
    document.querySelectorAll(scope.split(', ').map((x) => x + ' select').join(', ')).forEach((sel) => {
      if (!vis(sel)) return;
      const cs = getComputedStyle(sel);
      cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const avail = sel.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 22; // mũi tên
      for (const o of sel.options) if (cv.measureText(o.textContent).width > avail + 1) clip.push(`ô chọn "${o.textContent}"`);
    });
    document.querySelectorAll(scope.split(', ').map((x) => x + ' label, ' + x + ' button').join(', ')).forEach((el) => {
      if (!vis(el)) return;
      const r = el.getBoundingClientRect();
      for (const c of el.querySelectorAll('*')) {
        const q = c.getBoundingClientRect();
        if (vis(c) && (q.right > r.right + 1 || q.left < r.left - 1)) { clip.push(`tràn "${el.textContent.trim().slice(0, 30)}"`); break; }
      }
    });
    return { raw: [...new Set(raw)], wide: [...new Set(wide)].slice(0, 6), clip: [...new Set(clip)], docW: document.documentElement.scrollWidth, vw };
  });

  // ---------------------------------------------------------------- 1. Quét mọi hộp thoại: 4 ngôn ngữ × 2 cỡ
  const host = await user('vi', 'jrhost'); // có người chơi để danh sách / hồ sơ không rỗng
  for (const lang of ['vi', 'en', 'ru', 'zh']) {
    for (const width of [360, 1280]) {
      const p = await user(lang, `jr${lang}${width}`, width);
      await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
      const ids = await p.evaluate(() => [...document.querySelectorAll('dialog')].map((d) => d.id));
      const bad = [];
      let a = await audit(p);
      if (a.raw.length || a.docW > a.vw + 1) bad.push(`màn chính: ${a.raw.join(',')} ${a.docW > a.vw + 1 ? 'tràn ' + a.docW + '>' + a.vw + ' ' + a.wide.join(' ') : ''}`);
      for (const id of ids) {
        await p.evaluate((id) => { const d = document.getElementById(id); if (!d.open) d.showModal(); }, id);
        await sleep(120);
        const asPage = await p.evaluate((id) => document.getElementById(id).classList.contains('proxied'), id);
        a = await audit(p);
        if (a.raw.length) bad.push(`#${id}: khoá chưa dịch ${a.raw.join(', ')}`);
        if (a.wide.length) bad.push(`#${id}: tràn ngang ${a.wide.join(' ')}`);
        if (a.clip.length) bad.push(`#${id}: chữ bị cắt / tràn ${a.clip.join(', ')}`);
        if (width === 360) await shot(p, `journey-${lang}-${id}-360.png`);
        // Hộp thoại đã thành trang (Trang chủ, Câu đố, Học tập, Cài đặt): không đóng bằng Esc
        if (!asPage) await p.keyboard.press('Escape');
        await sleep(120);
        if (await p.evaluate((id) => document.getElementById(id).open, id)) {
          if (!asPage) bad.push(`#${id}: Esc không đóng`);
          await p.evaluate((id) => document.getElementById(id).close(), id);
        }
      }
      // Các tab và trang con của Cài đặt
      for (const tab of ['home', 'puzzles', 'learn', 'watch', 'more']) {
        await p.evaluate((t) => window.CaroShell.open(t), tab); await sleep(150);
        a = await audit(p);
        if (a.raw.length) bad.push(`tab ${tab}: khoá chưa dịch ${a.raw.join(', ')}`);
        if (a.wide.length) bad.push(`tab ${tab}: tràn ngang ${a.wide.join(' ')}`);
        if (a.clip.length) bad.push(`tab ${tab}: chữ bị cắt / tràn ${a.clip.join(', ')}`);
        if (width === 360) await shot(p, `journey-${lang}-tab-${tab}-360.png`);
      }
      await p.evaluate(() => document.getElementById('btn-settings').click()); await sleep(150);
      for (const sub of await p.$$eval('#settings-form [data-go]', (b) => b.map((x) => x.dataset.go))) {
        await p.evaluate((g) => window.CaroSettingsUI.show(g), sub); await sleep(120);
        a = await audit(p);
        if (a.raw.length || a.wide.length || a.clip.length) bad.push(`cài đặt ${sub}: ${[...a.raw, ...a.wide, ...a.clip].join(', ')}`);
        if (width === 360 && lang === 'vi') await shot(p, `journey-vi-set-${sub}-360.png`);
      }
      // Form tạo giải đấu: dựng bằng JS, mỗi thể thức một bộ ô khác nhau
      await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
      await p.evaluate(() => window.CaroShell.open('home')); await sleep(300);
      await p.click('#open-tours'); await sleep(300);
      await p.click('[data-act="tourNew"]'); await sleep(300);
      for (const pr of await p.$$eval('#tf select[name=preset] option', (o) => o.map((x) => x.value))) {
        await p.selectOption('#tf select[name=preset]', pr); await sleep(120);
        a = await audit(p);
        if (a.clip.length) bad.push(`form giải (${pr}): chữ bị cắt / tràn ${a.clip.join(', ')}`);
      }
      ok(!bad.length, `${lang} ${width}px: ${ids.length} hộp thoại sạch` + (bad.length ? '\n    ' + bad.join('\n    ') : ''));
      await p.context().close();
    }
  }

  // ---------------------------------------------------------------- 2. Học chơi: luật Swap2 + Renju
  for (const width of [360, 1280]) {
    const ctx = await browser.newContext({ viewport: { width, height: 800 } });
    await ctx.addInitScript(() => localStorage.setItem('caro.lang', 'vi'));
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(`http://localhost:${PORT}/`);
    await sleep(500);
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
    await p.click('#tabbar [data-tab="learn"]');
    await sleep(300);
    ok((await p.$$('#rules-list li')).length === 5 && (await p.$$('#open-list li')).length === 3 && (await p.$$('#tactic-list li')).length === 2
      && (await p.$$('#style-cards .style-card')).length === 5,
      `${width}px: Học chơi có 5 thẻ lối đánh, 5 mục luật, 3 mục khai cuộc, 2 mục chiến thuật`);
    for (const id of ['swap2', 'renju']) {
      await p.click(`#rules-list [data-rule="${id}"]`);
      await sleep(250);
      ok(await p.isVisible('#rule-dlg'), `${id}: mở hộp giải thích`);
      const total = await p.evaluate((id) => window.CaroLearn.RULES[id].length, id);
      const texts = new Set();
      for (let i = 0; i < total; i++) {
        const step = await p.textContent('#rule-step');
        ok(step === `Bước ${i + 1}/${total}`, `${id}: ${step}`);
        texts.add(await p.textContent('#rule-text'));
        if (i === 2) await shot(p, `journey-rule-${id}-${width}.png`);
        if (i === 1) {
          // Nút Back của Android lùi một bước chứ không đóng hộp
          await p.evaluate(() => document.getElementById('rule-dlg').onBack());
          ok(await p.textContent('#rule-step') === `Bước 1/${total}` && await p.isVisible('#rule-dlg'), `${id}: Back lùi về bước 1`);
          await p.click('#rule-next');
          await sleep(100);
        }
        const dlgFits = await p.evaluate(() => { const r = document.querySelector('#rule-dlg .dlg, #rule-dlg').getBoundingClientRect(); return r.right <= innerWidth + 1; });
        if (!dlgFits) ok(false, `${id} bước ${i + 1}: hộp tràn màn hình`);
        await p.click('#rule-next');
        await sleep(150);
      }
      ok(texts.size === total && ![...texts].some((s) => /^rule_/.test(s)), `${id}: ${total} bước đều có nội dung riêng`);
      ok(!(await p.isVisible('#rule-dlg')), `${id}: bấm Xong thì đóng`);
    }
    ok(await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('caro.learn') || '{}').rules)) === '["swap2","renju"]', 'đánh dấu đã đọc 2 luật');
    ok(!errs.length, `${width}px: không lỗi JS ${errs.join('|')}`);
    await ctx.close();
  }

  // ---------------------------------------------------------------- 3. Điện thoại: chơi trên máy bằng cú chạm thật
  const errs = [];
  async function phone(name, lang = 'vi', register = true) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    await ctx.addInitScript((l) => { if (!localStorage.getItem('caro.lang')) localStorage.setItem('caro.lang', l); }, lang);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(name + ': ' + e.message));
    p.on('console', (m) => { if (m.type() === 'error') errs.push(name + ' console: ' + m.text()); });
    p.on('dialog', (d) => d.accept());
    // Hộp xác nhận trong app (confirm.js) cũng tự Đồng ý như hộp gốc (đầu hàng, rời phòng…)
    const poll = setInterval(() => {
      p.evaluate(() => { const d = document.getElementById('confirm-dlg'); if (d && d.open) document.getElementById('confirm-ok').click(); }).catch(() => {});
    }, 100);
    poll.unref();
    p.on('close', () => clearInterval(poll));
    await p.goto(`http://localhost:${PORT}/`);
    await sleep(500);
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
    if (register) {
      await p.tap('#tabbar [data-tab="more"]'); await sleep(500);
      await p.tap('#go-register'); await sleep(150);
      await p.fill('#auth-form input[name=username]', name);
      await p.fill('#auth-form input[name=password]', 'caro-pass1');
      await p.check('#auth-terms'); // ô đồng ý Điều khoản dịch vụ (không tick sẵn)
      await p.tap('#auth-submit'); await sleep(700);
      p.uid = await p.evaluate(() => window.CaroOnline.state.me.id);
    }
    return p;
  }
  /** Chạm vào ô (x, y) trên bàn cờ như ngón tay thật (màn cảm ứng mặc định chạm 2 lần để xác nhận). */
  async function tapCell(p, x, y) {
    const [sx, sy] = await p.evaluate(([x, y]) => window.CaroApp.screenOf(x, y), [x, y]);
    await p.touchscreen.tap(sx, sy);
    await sleep(120);
    await p.touchscreen.tap(sx, sy);
    await sleep(120);
  }
  const nMoves = (p) => p.evaluate(() => window.CaroApp.board.moves.length);
  const closeAll = (p) => p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));

  {
    const p = await phone('local', 'vi', false);
    ok(await p.isVisible('#page-home') && !(await p.isVisible('#btn-new')), 'mở app: vào Trang chủ (bàn cờ ẩn)');
    await p.tap('[data-home="bot"]'); await sleep(250);
    await p.tap('#newgame-form input[name=mode][value=pvp]');
    await p.tap('#ng-tc [data-tcm="clock"]');
    await p.tap('#ng-tc [data-chip="c2+1"]');
    await p.tap('#newgame-form button[value=start]'); await sleep(300);
    ok(await nMoves(p) === 0 && !(await p.isVisible('#newgame')), 'ván 2 người trên máy: bàn trống');
    ok(await p.isVisible('#pl-bot .ck') && await p.textContent('#ck-x') === '2:00' && await p.textContent('#ck-o') === '2:00', 'đồng hồ 2+1: hai bên 2:00, chưa chạy trước nước đầu');
    await tapCell(p, 5, 5); await sleep(1200);
    ok(await p.textContent('#ck-x') === '2:00' && /^1:5\d$/.test(await p.textContent('#ck-o')), 'X đi xong: đồng hồ O chạy – ' + await p.textContent('#ck-o'));
    await tapCell(p, 5, 7); await sleep(200);
    ok(/^2:0[01]$/.test(await p.textContent('#ck-o')), 'O đi xong: được cộng 1 giây – ' + await p.textContent('#ck-o'));
    await p.evaluate(() => document.getElementById('btn-undo').click()); await sleep(100);
    await p.evaluate(() => document.getElementById('btn-undo').click()); await sleep(100);
    for (let i = 0; i < 4; i++) {
      await tapCell(p, i, 0);
      if (i < 3) await tapCell(p, i, 3);
    }
    await sleep(500);
    ok(await p.isVisible('#banner') && /X/.test(await p.textContent('#banner-title')), 'bốn mở: X thắng, hiện thẻ kết quả – ' + await p.textContent('#banner-title'));
    await shot(p, 'journey-local-win-360.png');
    // Chạm bàn cờ sau khi kết thúc không đặt thêm quân
    await p.tap('#banner-view'); await sleep(200);
    await tapCell(p, 6, 6);
    ok(await nMoves(p) === 7, 'ván đã xong: chạm bàn cờ không đặt thêm quân');
    // Đánh với máy, đi lại
    await closeAll(p);
    await p.tap('#btn-new'); await sleep(250);
    await p.tap('#newgame-form input[name=mode][value=ai]');
    await p.tap('#newgame-form input[name=human][value="1"]');
    await p.tap('#newgame-form button[value=start]'); await sleep(300);
    // Thoát ván vừa xong (khách): hỏi lưu vào Lịch sử đấu trên máy này (local-save.js)
    ok(await p.isVisible('#lh-ask') && /khách/.test(await p.textContent('#lh-ask-why')), 'ván mới sau ván vừa xong: hỏi lưu lịch sử đấu trên máy');
    await p.tap('#lh-ask button[value=no]'); await sleep(200);
    await tapCell(p, 0, 0);
    for (let k = 0; k < 40 && await nMoves(p) < 2; k++) await sleep(100);
    ok(await nMoves(p) === 2, 'đánh với máy: máy trả lời');
    const free = await p.evaluate(() => [[1, 1], [-1, -1], [1, -1], [-1, 1]].find(([x, y]) => !window.CaroApp.board.get(x, y)));
    await tapCell(p, ...free);
    for (let k = 0; k < 40 && await nMoves(p) < 4; k++) await sleep(100);
    await p.tap('#btn-undo'); await sleep(300);
    ok(await nMoves(p) === 2, 'đi lại: lùi cả nước của mình lẫn nước máy');
    // Tải lại trang: ván vẫn còn
    await p.reload(); await sleep(600);
    ok(await nMoves(p) === 2 && await p.isVisible('#home-resume [data-resume]'), 'tải lại trang: ván đang chơi được giữ, Trang chủ có thẻ "Tiếp tục ván"');
    await p.tap('#home-resume [data-resume]'); await sleep(300);
    ok(await p.isVisible('#btn-undo') && !(await p.isVisible('#shell')), 'bấm "Tiếp tục ván": về bàn cờ');
    // Tới lượt mình: thanh trên có viền màu nhấn; trình đọc màn hình đọc dòng lượt đi (không đọc mỗi lần đổi chữ)
    ok(await p.evaluate(() => document.querySelector('.bar.top').classList.contains('my-turn')), 'tới lượt mình: thanh trên được tô nổi bật');
    ok(await p.evaluate(() => document.getElementById('turn').getAttribute('aria-live') === null && document.getElementById('sr-live').getAttribute('aria-live') === 'polite'), 'dòng lượt đi không tự đọc, có vùng đọc riêng');
    // Bàn cờ thu nhỏ quá (ô < 26px): chạm lần đầu chỉ phóng to tới chỗ đó, chạm lần nữa mới đặt quân
    const cell = () => p.evaluate(() => { const a = window.CaroApp.screenOf(0, 0), b = window.CaroApp.screenOf(1, 0); return Math.round(b[0] - a[0]); });
    await p.mouse.move(180, 370);
    for (let k = 0; k < 12 && await cell() >= 20; k++) { await p.mouse.wheel(0, 300); await sleep(80); }
    const small = await cell();
    const target = await p.evaluate(() => [[3, 3], [-3, -3], [3, -3], [-3, 3]].find(([x, y]) => !window.CaroApp.board.get(x, y)));
    const [tx, ty] = await p.evaluate(([x, y]) => window.CaroApp.screenOf(x, y), target);
    await p.touchscreen.tap(tx, ty); await sleep(600);
    ok(small < 26 && await nMoves(p) === 2 && await cell() === 36, `ô nhỏ (${small}px): chạm lần đầu phóng to lên ${await cell()}px, chưa đặt quân`);
    const [tx2, ty2] = await p.evaluate(([x, y]) => window.CaroApp.screenOf(x, y), target);
    await p.touchscreen.tap(tx2, ty2); await sleep(200);
    ok(await p.evaluate(([x, y]) => window.CaroApp.board.get(x, y), target) === 1, 'chạm lần nữa: đặt quân đúng ô đã chọn');
    for (let k = 0; k < 40 && await nMoves(p) < 4; k++) await sleep(100);
    ok(/bạn/.test(await p.textContent('#sr-live')), 'máy đi xong: trình đọc màn hình báo tới lượt mình – ' + await p.textContent('#sr-live'));
    // Đổi giao diện, ngôn ngữ trong cài đặt
    await closeAll(p);
    ok(!(await p.isVisible('#btn-settings')), 'thanh công cụ trong ván không còn nút Cài đặt');
    await p.evaluate(() => document.getElementById('btn-settings').click()); await sleep(250); // như Xem thêm › Cài đặt
    ok(await p.isVisible('#page-settings'), 'Xem thêm › Cài đặt: mở trang Cài đặt');
    await p.tap('#settings-form [data-go="lang"]'); await sleep(200);
    await p.tap('#lang-list label:has(input[value="en"])'); await sleep(250);
    ok(/Language/.test(await p.textContent('#page-settings .pg-title')) && /Home/.test(await p.textContent('#tabbar')), 'đổi ngôn ngữ sang tiếng Anh ngay lập tức');
    const a = await audit(p);
    ok(!a.raw.length, 'sau khi đổi ngôn ngữ không còn khoá chưa dịch ' + a.raw.join(','));
    await p.tap('#page-settings [data-pg-back]'); await sleep(200);
    ok(/Settings/.test(await p.textContent('#page-settings .pg-title')) && /English/.test(await p.textContent('#settings-form [data-val="lang"]')), 'nút ‹: về trang gốc Cài đặt, hàng Ngôn ngữ ghi English');
    await p.tap('#settings-form [data-go="lang"]'); await sleep(200);
    // 12 ngôn ngữ của langs.js, tên tự gọi, vừa màn hẹp; đổi sang tiếng Nhật (ngôn ngữ thư mục – tải gói rồi đổi)
    const langs = await p.evaluate(() => ({ names: [...document.querySelectorAll('#lang-list .li-t > span')].map((e) => e.textContent),
      fit: [...document.querySelectorAll('#lang-list label')].every((e) => e.getBoundingClientRect().right <= innerWidth) && document.documentElement.scrollWidth <= innerWidth }));
    ok(langs.names.join() === 'Tiếng Việt,English,Русский,简体中文,繁體中文,日本語,한국어,Čeština,Español,Português,Français,Deutsch' && langs.fit, 'ô chọn ngôn ngữ: 12 ngôn ngữ, vừa màn hình ' + JSON.stringify(langs));
    await p.tap('#lang-list label:has(input[value="ja"])');
    let ja = false;
    for (let i = 0; i < 30 && !(ja = await p.evaluate(() => window.I18N.lang === 'ja' && /言語/.test(document.querySelector('#page-settings .pg-title').textContent))); i++) await sleep(100);
    ok(ja && /ホーム/.test(await p.textContent('#tabbar')) && (await p.evaluate(() => document.documentElement.lang)) === 'ja', 'đổi sang tiếng Nhật: chữ giao diện tiếng Nhật, <html lang="ja">');
    const aj = await audit(p);
    ok(!aj.raw.length && aj.docW <= aj.vw + 1, 'tiếng Nhật: không khoá chưa dịch, không tràn ngang ' + aj.raw.join(',') + ' ' + aj.wide.join(' '));
    await p.tap('#lang-list label:has(input[value="vi"])'); await sleep(200);
    await p.context().close();
  }

  // ---------------------------------------------------------------- 4. Điện thoại: online – ghép trận nhanh, chat, xin hoà, đầu hàng, tái đấu, xem ván
  {
    const a = await phone('jrphonea');
    const b = await phone('jrphoneb');
    for (const p of [a, b]) { await p.tap('#tabbar [data-tab="home"]'); await p.tap('.home-tabs [data-hpane="quick"]'); }
    for (const p of [a, b]) await p.tap('#qm-grid .qm-tile[data-time="0"]:not([data-clock])');
    let r;
    for (let k = 0; k < 50; k++) { r = await a.evaluate(() => window.CaroOnline.state.room); if (r && r.seats && r.seats.o) break; await sleep(100); }
    ok(!!(r && r.seats.x && r.seats.o), 'ghép trận nhanh: 2 người vào cùng một phòng');
    await closeAll(a); await closeAll(b);
    await sleep(400);
    const [x, o] = r.seats.x === a.uid ? [a, b] : [b, a];
    await shot(x, 'journey-online-start-360.png');
    // Xem ván (người thứ ba, chưa đăng nhập)
    const w = await phone('watcher', 'vi', false);
    await w.tap('#tabbar [data-tab="watch"]'); await sleep(800);
    const watchBtn = await w.$('#tv-list [data-watch]');
    ok(!!watchBtn, 'TV: thấy ván đang diễn ra');
    if (watchBtn) { await watchBtn.tap(); await sleep(600); }
    ok(await w.evaluate(() => window.CaroApp.watching), 'người xem vào xem ván');
    // Đánh bằng chạm thật
    await tapCell(x, 0, 0); await sleep(300);
    await tapCell(x, 5, 5); await sleep(200);
    ok(await nMoves(x) === 1, 'không phải lượt mình: chạm không đặt quân');
    await tapCell(o, 0, 4); await sleep(300);
    ok(await nMoves(x) === 2 && await nMoves(o) === 2, 'hai bên thấy nước đi của nhau');
    for (let k = 0; k < 20 && await nMoves(w) < 2; k++) await sleep(100);
    ok(await nMoves(w) === 2, 'người xem thấy nước đi');
    // Chat nhanh
    await o.tap('#quick-btn'); await sleep(150);
    await o.tap('#quick-menu [data-q]'); await sleep(500);
    ok(await x.isVisible('#toasts .bubble'), 'chat nhanh: đối thủ thấy bong bóng');
    // Xin hoà → từ chối
    await x.tap('#btn-draw'); await sleep(500);
    const decline = o.locator('[data-draw="no"]:visible');
    ok(await decline.count() === 1, 'đối thủ thấy lời xin hoà');
    if (await decline.count()) { await decline.first().tap(); await sleep(300); }
    ok(!(await x.evaluate(() => window.CaroOnline.state.room.drawOffer)), 'từ chối hoà: lời xin hoà biến mất');
    // Tiếp tục tới khi X thắng
    await tapCell(x, 1, 0); await sleep(250); await tapCell(o, 1, 4); await sleep(250);
    await tapCell(x, 2, 0); await sleep(250); await tapCell(o, 2, 4); await sleep(250);
    await tapCell(x, 3, 0); await sleep(600);
    ok(await x.isVisible('#banner') && await o.isVisible('#banner'), 'kết thúc: cả hai thấy thẻ kết quả');
    ok(await x.evaluate(() => !!window.CaroOnline.state.room.winner), 'máy chủ ghi nhận người thắng');
    await shot(o, 'journey-online-lose-360.png');
    for (let k = 0; k < 20 && !(await w.evaluate(() => !!(window.CaroApp.online && window.CaroApp.online.room.winner))); k++) await sleep(100);
    ok(await w.evaluate(() => !!(window.CaroApp.online && window.CaroApp.online.room.winner)), 'người xem thấy kết quả');
    // Tái đấu → đầu hàng
    await x.tap('#banner-rematch'); await o.tap('#banner-rematch');
    for (let k = 0; k < 30 && await x.evaluate(() => !!window.CaroOnline.state.room.winner); k++) await sleep(100);
    ok(!(await x.evaluate(() => !!window.CaroOnline.state.room.winner)), 'tái đấu: ván mới bắt đầu');
    await closeAll(x); await closeAll(o);
    const r2 = await x.evaluate(() => window.CaroOnline.state.room);
    const [x2, o2] = r2.seats.x === a.uid ? [a, b] : [b, a];
    await tapCell(x2, 1, 2); await sleep(300); await tapCell(o2, 2, 2); await sleep(300);
    ok(await nMoves(x2) === 2, 'tái đấu: đi được 2 nước – ' + await nMoves(x2));
    if (await nMoves(x2) !== 2) await shot(x2, 'journey-rematch-x2.png'), await shot(o2, 'journey-rematch-o2.png');
    await x2.tap('#btn-resign'); await sleep(500);
    ok(await o2.isVisible('#banner'), 'đầu hàng: đối thủ thắng, thấy thẻ kết quả');
    // Rời phòng, lịch sử ván
    await x2.tap('#banner-leave'); await sleep(500);
    ok(!(await x2.evaluate(() => !!window.CaroApp.online)), 'rời phòng: về bàn cờ trên máy');
    // Lịch sử ván + xem lại
    await x2.tap('#btn-home'); await sleep(300);
    await x2.tap('#tabbar [data-tab="more"]'); await sleep(400);
    const hist = await x2.$('[data-social="history"]:visible');
    ok(!!hist, 'Xem thêm có hàng Lịch sử');
    if (hist) {
      await hist.tap(); await sleep(600);
      ok((await x2.$$('#history-list li')).length === 2, 'lịch sử: có 2 ván vừa chơi – ' + (await x2.textContent('#history-list')).replace(/\s+/g, ' '));
      await shot(x2, 'journey-history-360.png');
    }
    ok(!errs.length, 'điện thoại: không lỗi JS ' + errs.join(' | '));
    for (const p of [a, b, w]) await p.context().close();
  }

  // ---------------------------------------------------------------- 5. Trang chính sách quyền riêng tư: cuộn bằng chuột
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const p = await ctx.newPage();
    const perr = [];
    p.on('console', (m) => { if (m.type() === 'error') perr.push(m.text()); });
    await p.goto(`http://localhost:${PORT}/privacy.html`);
    await sleep(400);
    const y = () => p.evaluate(() => scrollY);
    await p.mouse.move(640, 400); await p.mouse.wheel(0, 500); await sleep(300);
    ok(await y() === 500, 'chính sách: lăn chuột cuộn được');
    // Chrome / Yandex trên Windows: body là khung cuộn riêng + overscroll-behavior: none thì lăn chuột trên chữ
    // không cuộn trang (chỉ cuộn được khi đặt chuột lên thanh cuộn) – Chromium dùng để kiểm thử không tái hiện được,
    // nên kiểm tra thẳng: trang chỉ có một khung cuộn (html) và không chặn chuyển cuộn
    const sc = await p.evaluate(() => {
      const st = (el) => getComputedStyle(el);
      return { body: st(document.body).overflowY, bodyOb: st(document.body).overscrollBehaviorY, htmlOb: st(document.documentElement).overscrollBehaviorY, root: document.scrollingElement.tagName };
    });
    ok(sc.body === 'visible' && sc.bodyOb === 'auto' && sc.htmlOb === 'auto' && sc.root === 'HTML', 'chính sách: chỉ html cuộn, không chặn chuyển cuộn ' + JSON.stringify(sc));
    await p.evaluate(() => scrollTo(0, 0));
    await p.mouse.move(640, 600); await p.mouse.down(); await p.mouse.move(640, 200, { steps: 10 }); await p.mouse.up();
    ok(await y() === 400 && !(await p.evaluate(() => String(getSelection()))), 'chính sách: bấm giữ chuột kéo lên thì cuộn (không bôi đen chữ)');
    ok(!perr.length, 'chính sách: không lỗi (CSP) ' + perr.join(' | '));
    await ctx.close();
  }

  await host.context().close();
  await finish();
})().catch((e) => { console.error(e); process.exit(1); });
