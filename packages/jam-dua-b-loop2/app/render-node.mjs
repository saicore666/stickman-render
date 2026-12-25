import { createCanvas, loadImage } from '@napi-rs/canvas';
import { drawFrame, W, H, FPS } from './src/scene.js';

const A = {
  bg: await loadImage('assets/bg.jpg'),
  siluet: await loadImage('assets/siluet.png'),
  body: await loadImage('assets/body.png'),
  head: await loadImage('assets/head.png'),
  headClosed: await loadImage('assets/head-closed.png'),
  headTurn: await loadImage('assets/head-turn.png'),
  headTurnClosed: await loadImage('assets/head-turn-closed.png'),
};
const SCALE = 0.5;
const out = createCanvas(W * SCALE, H * SCALE);
const ctx = out.getContext('2d');
ctx.scale(SCALE, SCALE);
const start = parseInt(process.argv[2] || '0'), end = parseInt(process.argv[3] || '300');
for (let f = start; f < end; f++) {
  drawFrame(ctx, f / FPS, A);
  const buf = out.data();
  await new Promise((res, rej) => process.stdout.write(buf, e => e ? rej(e) : res()));
}
console.error('done', start, end);
