import { createCanvas } from '@napi-rs/canvas';
import fs from 'fs';
const { drawFrame } = await import('./src/scene.js');
const SCALE=0.5, out=createCanvas(540,960), ctx=out.getContext('2d'); ctx.scale(SCALE,SCALE);
const arg=process.argv[2]||'0';
if(arg==='preview'){
  const times=process.argv[3].split(',').map(Number);
  for(const t of times){ctx.save();ctx.setTransform(SCALE,0,0,SCALE,0,0);drawFrame(ctx,t);ctx.restore();
    fs.writeFileSync(`preview-${t.toFixed(1)}.png`,out.toBuffer('image/png'));console.error('preview',t)}
} else {
  const start=parseInt(arg), end=parseInt(process.argv[3]||'2289');
  for(let f=start;f<end;f++){ctx.save();ctx.setTransform(SCALE,0,0,SCALE,0,0);drawFrame(ctx,(f+1549)/30);ctx.restore(); // OFFSET task485 lokal0=global1549
    const buf=out.data();
    await new Promise((res,rej)=>process.stdout.write(buf,e=>e?rej(e):res()));
    if(f%300===0)console.error(f)}
  console.error('done',start,end);
}
