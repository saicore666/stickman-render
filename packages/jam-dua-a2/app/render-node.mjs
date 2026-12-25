// Render node Klip Tes Smooth Jam Dua A: keluar raw RGBA 540x960 per frame
// (workflow GitHub upscale lanczos ke 1080x1920, 6 chunk paralel).
// Mode preview lokal: PREVIEW=0,0.5,2,5,9.5 node render-node.mjs -> preview-*.png
import { createCanvas, loadImage } from '@napi-rs/canvas';
import fs from 'fs';
import { drawFrame } from './src/scene.js';

const W = 1080, H = 1920, SCALE = 0.5, FPS = 30;
const assets = {
  bg: await loadImage('assets/bg-bersih.png'),
  silhouette: await loadImage('assets/siluet-layer.png').catch(() => null),
  karakter: await loadImage('assets/karakter-patch.png'),
  kepala: await loadImage('assets/kepala-patch.png'),
};
const out = createCanvas(W * SCALE, H * SCALE);
const ctx = out.getContext('2d');

function frame(t) {
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  drawFrame(ctx, t, assets);
}

if (process.env.PREVIEW) {
  for (const s of process.env.PREVIEW.split(',')) {
    const t = parseFloat(s);
    frame(t);
    const name = `preview-${s.replace('.', '_')}.png`;
    fs.writeFileSync(name, out.toBuffer('image/png'));
    console.error('preview', name);
  }
} else {
  const start = parseInt(process.argv[2] || '0'), end = parseInt(process.argv[3] || '300');
  const t0 = Date.now();
  for (let f = start; f < end; f++) {
    frame(f / FPS);
    const buf = out.data();
    await new Promise((res, rej) => process.stdout.write(buf, e => (e ? rej(e) : res())));
    if (f % 60 === 0) console.error(f, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
  console.error('done', start, end, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
