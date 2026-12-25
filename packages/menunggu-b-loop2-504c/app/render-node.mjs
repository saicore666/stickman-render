// render-node.mjs (H4) — renderer Versi B Loop2 task-504. Lihat ../SPEC.md.
//   node render-node.mjs <start> <end>     raw RGBA 540x960 ke stdout,
//                                          frame f di [start,end), t=f/30
//   node render-node.mjs still <t> <out.png>  still PNG 540x960
// Koordinat logis 1080x1920, canvas diskala 0.5. Log ke stderr saja.
import { createCanvas } from '@napi-rs/canvas';
import { frameAll } from './src/komposisi.js';
import fs from 'fs';

const W = 540, H = 960;

function makeCtx() {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.scale(0.5, 0.5); // logis 1080x1920 -> fisik 540x960
  return { canvas, ctx };
}

if (process.argv[2] === 'still') {
  const t = parseFloat(process.argv[3]);
  const out = process.argv[4];
  if (!Number.isFinite(t) || !out) {
    console.error('pakai: node render-node.mjs still <t> <out.png>');
    process.exit(2);
  }
  const { canvas, ctx } = makeCtx();
  frameAll(ctx, t);
  fs.writeFileSync(out, canvas.toBuffer('image/png'));
  console.error('still', t, out);
} else {
  const start = parseInt(process.argv[2], 10);
  const end = parseInt(process.argv[3], 10);
  if (!Number.isInteger(start) || !Number.isInteger(end) || end <= start) {
    console.error('pakai: node render-node.mjs <start> <end> | still <t> <out.png>');
    process.exit(2);
  }
  const { canvas, ctx } = makeCtx();
  for (let f = start; f < end; f++) {
    ctx.save();
    frameAll(ctx, f / 30);
    ctx.restore();
    const buf = canvas.data(); // RGBA W*H*4
    // Hormati backpressure: tunggu chunk benar-benar terkirim sebelum
    // frame berikutnya menimpa buffer canvas.
    await new Promise((res, rej) =>
      process.stdout.write(buf, e => (e ? rej(e) : res())));
    if (f % 300 === 0) console.error(f);
  }
  console.error('done', start, end);
}
