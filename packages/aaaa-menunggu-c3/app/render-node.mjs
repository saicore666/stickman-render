import { createCanvas } from '@napi-rs/canvas';
import { drawFrame } from './src/draw.js';
const SCALE=0.5;
const out=createCanvas(1080*SCALE,1920*SCALE),ctx=out.getContext('2d');ctx.scale(SCALE,SCALE);
const start=parseInt(process.argv[2]||'0'),end=parseInt(process.argv[3]||'2195');
for(let f=start;f<end;f++){
  ctx.save();drawFrame(ctx,f/30);ctx.restore();ctx.setTransform(SCALE,0,0,SCALE,0,0);
  const buf=out.data();
  await new Promise((res,rej)=>process.stdout.write(buf,e=>e?rej(e):res()));
  if(f%300===0)console.error(f);
}
console.error('done',start,end);
