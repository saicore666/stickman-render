import { createCanvas } from '@napi-rs/canvas';
import { frame } from './src/scene.js';
const out=createCanvas(540,960),ctx=out.getContext('2d');ctx.scale(0.5,0.5);
const start=parseInt(process.argv[2]||'0'),end=parseInt(process.argv[3]||'2211');
for(let f=start;f<end;f++){ctx.save();frame(ctx,f/30);ctx.restore();
 const buf=out.data();await new Promise((res,rej)=>process.stdout.write(buf,e=>e?rej(e):res()));
 if(f%300===0)console.error(f)}
console.error('done',start,end);
