import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import { drawFrame } from './src/draw.js';
const SCALE = 0.5;
try { GlobalFonts.registerFromPath('assets/font-bold.ttf', 'CaptionBold'); } catch (e) { console.error('font', e.message); }
const names = [ 'sleep-body', 'sleep-head', 'sleep-hair', 'alert-body', 'alert-head', 'alert-hair', 'scared-head', 'scared-hair', 'siluet'];
const assets = {};
assets.bg = await loadImage('assets/bg.jpg');
for (const n of names) assets[n] = await loadImage(`assets/${n}.png`);
const out = createCanvas(1080 * SCALE, 1920 * SCALE), ctx = out.getContext('2d');
ctx.scale(SCALE, SCALE);
const start = parseInt(process.argv[2] || '0'), end = parseInt(process.argv[3] || '300');
// mode pratinjau lokal: node render-node.mjs preview <detik> <file.png>
if (process.argv[2] === 'preview') {
  const fs = await import('fs');
  drawFrame(ctx, parseFloat(process.argv[3]), assets);
  fs.writeFileSync(process.argv[4], out.toBuffer('image/png'));
  console.error('preview', process.argv[3], process.argv[4]);
} else {
  for (let f = start; f < end; f++) {
    ctx.save(); drawFrame(ctx, f / 30, assets); ctx.restore();
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    const buf = out.data();
    await new Promise((res, rej) => process.stdout.write(buf, e => e ? rej(e) : res()));
    if (f % 100 === 0) console.error(f);
  }
  console.error('done', start, end);
}
