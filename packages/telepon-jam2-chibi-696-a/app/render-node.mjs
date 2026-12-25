import {createCanvas} from '@napi-rs/canvas';
import fs from 'fs';
import {drawScene} from './src/scene.js';
import {drawCaption} from './src/caption.js';
const W=1080,H=1920,SCALE=0.5;
const out=createCanvas(W*SCALE,H*SCALE),ctx=out.getContext('2d');
function frame(t){ctx.setTransform(SCALE,0,0,SCALE,0,0);drawScene(ctx,t);drawCaption(ctx,t)}
if(process.env.PREVIEW){
  for(const s of process.env.PREVIEW.split(',')){
    frame(parseFloat(s));
    const name=`preview-${s.replace('.','_')}.png`;
    fs.writeFileSync(name,out.toBuffer('image/png'));console.error('preview',name);
  }
}else{
  const start=parseInt(process.argv[2]||'0'),end=parseInt(process.argv[3]||'2910');
  for(let f=start;f<end;f++){
    frame(f/30);
    const buf=out.data();
    await new Promise((res,rej)=>process.stdout.write(buf,e=>e?rej(e):res()));
    if(f%300===0)console.error(f);
  }
  console.error('done',start,end);
}
