/*
 * Kiểm thử trình duyệt – P4: form tạo giải nhanh có 2 tầng. Tầng 1 (tên, thể thức, giờ bắt đầu, thời gian, số người, xếp hạng,
 * truy cập) luôn hiện; ô ít đổi (mô tả, mở đầu, luật, hạt giống, điểm danh, offline) gập trong "Tuỳ chọn khác" kèm dòng tóm tắt.
 *   node caro/tests/e2e/tour-form-tiers.e2e.js
 */
'use strict';
const { setup, sleep } = require('./helpers.js');

(async () => {
  const PORT = Number(process.env.E2E_PORT) || 8797;
  const { user, ok, finish } = await setup(PORT);

  for (const lang of ['vi', 'en']) {
    const p = await user(lang, 'boss' + lang, 390);
    await p.evaluate(() => { const d = document.getElementById('tour-dlg'); if (d && d.open) d.close(); });
    await p.evaluate(() => document.getElementById('open-tours').click()); await sleep(300);
    await p.click('[data-act="tourNew"]'); await sleep(300);

    const inMore = (n) => p.$eval('#tf', (f, n) => { const e = f.querySelector('[name="' + n + '"]'); return !!(e && e.closest('#tf-more')); }, n);
    const tier1 = ['name', 'preset', 'start', 'max', 'rated', 'access', 'time'];
    const tier2 = ['desc', 'opening', 'rule', 'seeding', 'checkin', 'offline'];
    let bad1 = [], bad2 = [];
    for (const n of tier1) if (await inMore(n)) bad1.push(n);
    for (const n of tier2) if (!(await inMore(n))) bad2.push(n);
    ok(!bad1.length, `${lang}: ô tầng 1 nằm ngoài khối gập (${bad1.join(',') || 'đủ'})`);
    ok(!bad2.length, `${lang}: ô tầng 2 nằm trong khối gập (${bad2.join(',') || 'đủ'})`);
    ok(!(await p.$eval('#tf-more', (e) => e.open)), `${lang}: khối "Tuỳ chọn khác" đóng sẵn`);

    // Tóm tắt phản ánh lựa chọn hiện tại, đổi theo ô trong khối
    const sum = () => p.$eval('#tf-more-sum', (e) => e.textContent);
    ok((await sum()).length > 3, `${lang}: có dòng tóm tắt (“${await sum()}”)`);
    await p.selectOption('#tf select[name=preset]', 'single'); await sleep(100);
    const sKo = await sum();
    await p.$eval('#tf-more', (e) => { e.open = true; });
    await p.check('#tf input[name=offline]'); await sleep(100);
    const sOff = await sum();
    ok(sOff !== sKo && sOff.split(' · ').length >= 1, `${lang}: bật offline đổi tóm tắt (“${sOff}”)`);
    await p.uncheck('#tf input[name=offline]'); await sleep(100);
    await p.fill('#tf textarea[name=desc]', 'Giới thiệu giải'); await sleep(100);
    ok((await sum()) !== sKo, `${lang}: gõ mô tả cũng đổi tóm tắt`);
    await p.fill('#tf textarea[name=desc]', ''); await sleep(100);

    // Bố cục ở 390px: không tràn ngang, tóm tắt cắt "…" thay vì xuống dòng/đẩy tiêu đề
    await p.$eval('#tf-more', (e) => { e.open = false; });
    const lay = await p.evaluate(() => {
      const f = document.getElementById('tf'), s = document.querySelector('#tf-more > summary'), sm = document.getElementById('tf-more-sum');
      const cs = getComputedStyle(sm);
      const m = document.getElementById('tf-more').getBoundingClientRect(), fr = f.getBoundingClientRect();
      return { fit: m.right <= fr.right + 1 && m.left >= fr.left - 1 && s.scrollWidth <= s.clientWidth + 1, one: s.getBoundingClientRect().height < 40, ell: cs.textOverflow === 'ellipsis' && cs.whiteSpace === 'nowrap' };
    });
    ok(lay.fit && lay.one && lay.ell, `${lang}: 390px – tóm tắt một dòng, cắt “…”, khối không tràn (${JSON.stringify(lay)})`);

    // Ô lỗi nằm trong khối gập thì mở khối ra
    await p.$eval('#tf-more', (e) => { e.open = false; });
    await p.evaluate(() => window.CaroTourKit.tourDraft.focusField(document.querySelector('#tf [name=desc]'))); await sleep(100);
    ok(await p.$eval('#tf-more', (e) => e.open), `${lang}: focusField vào ô trong khối gập sẽ mở khối`);

    // Tên quá ngắn: lỗi ở tầng 1, khối vẫn đóng
    await p.$eval('#tf-more', (e) => { e.open = false; });
    await p.fill('#tf input[name=name]', 'ab');
    await p.click('#tf button.primary'); await sleep(200);
    ok((await p.$eval('#tf-err', (e) => e.textContent)).length > 0 && !(await p.$eval('#tf-more', (e) => e.open)), `${lang}: tên ngắn báo lỗi, khối gập không tự mở`);
  }
  await finish();
})();
