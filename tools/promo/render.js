/*
 * Dựng video quảng cáo từ trailer.html: Playwright gọi window.renderAt(t) cho từng khung hình (30 hình/giây), chụp JPEG,
 * đưa qua ống vào ffmpeg → MP4 H.264 (yuv420p, faststart: phát được trên mọi trình duyệt / mạng xã hội).
 *   node tools/promo/shots.js   (chụp ảnh màn hình thật trước, một lần)
 *   node tools/promo/render.js  → caro/promo/trailer-{vi,en}.mp4 (16:9, cho trang giới thiệu), poster-{vi,en}.jpg, og-{vi,en}.png
 *                                 tools/promo/out/ad-{vi,en}-1080x1920.mp4, ad-{vi,en}-1920x1080.mp4 (bản nét cao chạy quảng cáo)
 * Biến môi trường: PROMO_ONLY=vi|en, PROMO_FPS (mặc định 30). Video không có nhạc: tự thêm nhạc có bản quyền khi chạy quảng cáo.
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const DIR = __dirname;
const OUT = path.join(DIR, 'out');
const SITE = path.join(DIR, '..', '..', 'caro', 'promo');
const FPS = Number(process.env.PROMO_FPS) || 30;
const LANGS = process.env.PROMO_ONLY ? [process.env.PROMO_ONLY] : ['vi', 'en'];

function ffmpeg(args) {
  const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((ok, bad) => p.on('close', (c) => (c === 0 ? ok() : bad(new Error('ffmpeg lỗi ' + c)))));
  return { stdin: p.stdin, done };
}

async function open(browser, lang, fmt, w, h, scale = 1) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await page.goto('file://' + path.join(DIR, 'trailer.html') + `?lang=${lang}&fmt=${fmt}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  return page;
}

// Một video: đi từng khung hình, ghi vào ffmpeg. crf càng lớn file càng nhỏ.
async function video(browser, lang, fmt, w, h, file, crf) {
  const page = await open(browser, lang, fmt, w, h);
  const dur = await page.evaluate(() => window.DURATION);
  const f = ffmpeg(['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', file]);
  const total = Math.round(dur * FPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.renderAt(t), i / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!f.stdin.write(buf)) await new Promise((r) => f.stdin.once('drain', r));
  }
  f.stdin.end();
  await f.done;
  await page.close();
  console.log('✔', path.relative(process.cwd(), file), `${dur}s`, `${(fs.statSync(file).size / 1e6).toFixed(1)} MB`);
}

async function still(browser, lang, fmt, w, h, t, file, type) {
  const page = await open(browser, lang, fmt, w, h);
  await page.evaluate((x) => window.renderAt(x), t);
  await page.screenshot({ path: file, type, ...(type === 'jpeg' ? { quality: 85 } : {}) });
  await page.close();
  console.log('✔', path.relative(process.cwd(), file));
}

(async () => {
  if (!fs.existsSync(path.join(OUT, 'shots', 'vi-home-1600.png'))) {
    console.error('Chưa có ảnh màn hình: chạy node tools/promo/shots.js trước.');
    process.exit(1);
  }
  fs.mkdirSync(SITE, { recursive: true });
  const browser = await chromium.launch();
  for (const lang of LANGS) {
    // Bản cho trang giới thiệu: 1280×720, nén mạnh cho nhẹ (tải trên di động)
    await video(browser, lang, 'wide', 1280, 720, path.join(SITE, `trailer-${lang}.mp4`), 30);
    await still(browser, lang, 'wide', 1280, 720, 40, path.join(SITE, `poster-${lang}.jpg`), 'jpeg');
    await still(browser, lang, 'og', 1200, 630, 0, path.join(SITE, `og-${lang}.png`), 'png');
    // Bản nét cao để chạy quảng cáo (không đưa lên trang; đính kèm Release hoặc tải lên nền tảng quảng cáo)
    await video(browser, lang, 'wide', 1920, 1080, path.join(OUT, `ad-${lang}-1920x1080.mp4`), 20);
    await video(browser, lang, 'tall', 1080, 1920, path.join(OUT, `ad-${lang}-1080x1920.mp4`), 20);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
