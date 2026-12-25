import {createCanvas,loadImage} from '@napi-rs/canvas';
import fs from 'fs';
import {drawScene} from './src/scene.js';
import {drawCaption} from './src/caption.js';
const W=1080,H=1920,SCALE=0.5;
const imgs={};
for(let i=1;i<=8;i++){imgs['p'+i]=await loadImage(`assets/p${i}.jpg`);imgs['p'+i+'-bg']=await loadImage(`assets/p${i}-bg.jpg`)}
const out=createCanvas(W*SCALE,H*SCALE),ctx=out.getContext('2d');ctx.scale(SCALE,SCALE);
function frame(t){ctx.setTransform(SCALE,0,0,SCALE,0,0);drawScene(ctx,t,imgs);drawCaption(ctx,t)}
if(process.env.PNG_T){
  frame(parseFloat(process.env.PNG_T));
  fs.writeFileSync(process.env.PNG_OUT||'frame.png',out.toBuffer('image/png'));
  console.error('png',process.env.PNG_T);
}else{
  const start=parseInt(process.argv[2]||'0'),end=parseInt(process.argv[3]||'2850');
  for(let f=start;f<end;f++){
    frame(f/30);
    const buf=out.data();
    await new Promise((res,rej)=>process.stdout.write(buf,e=>e?rej(e):res()));
    if(f%300===0)console.error(f);
  }
  console.error('done',start,end);
}
