import { createCanvas } from '@napi-rs/canvas';
import fs from 'fs';
const { drawFrame } = await import('./src/scene.js');
const SCALE=0.5, out=createCanvas(540,960), ctx=out.getContext('2d'); ctx.scale(SCALE,SCALE);
// Reel chunk task-483: frame lokal -> frame global Versi A (scene 3,7,8,9 saja).
// t global TIDAK digeser: VO/caption/mulut/jam/baterai persis aslinya.
const RANGES=[[284,442],[932,1247],[1247,1380]]; // task-492: scene 3,7,8 saja (606f)
const MAP=[]; for(const [a,b] of RANGES) for(let f=a;f<b;f++) MAP.push(f);
const arg=process.argv[2]||'0';
if(arg==='preview'){
  const times=process.argv[3].split(',').map(Number);
  for(const t of times){ctx.save();ctx.setTransform(SCALE,0,0,SCALE,0,0);drawFrame(ctx,t);ctx.restore();
    fs.writeFileSync(`preview-${t.toFixed(1)}.png`,out.toBuffer('image/png'));console.error('preview',t)}
} else {
  const start=parseInt(arg), end=parseInt(process.argv[3]||String(MAP.length));
  for(let f=start;f<end;f++){const g=MAP[f];ctx.save();ctx.setTransform(SCALE,0,0,SCALE,0,0);drawFrame(ctx,g/30);ctx.restore();
    const buf=out.data();
    await new Promise((res,rej)=>process.stdout.write(buf,e=>e?rej(e):res()));
    if(f%300===0)console.error(f,'global',g)}
  console.error('done',start,end,'reelTotal',MAP.length);
}
