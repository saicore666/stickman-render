import { createCanvas, loadImage } from '@napi-rs/canvas';
import fs from 'fs';
import { cameraAt } from './src/timeline.js';
import { drawCharacter, drawPhoneInsert, drawCaption, drawOverlays } from './src/draw.js';
const W=1080,H=1920,SCALE=0.5;
const bgKamar=await loadImage('assets/bg-kamar.png');
const bgPintu=await loadImage('assets/bg-pintu.png');
const out=createCanvas(W*SCALE,H*SCALE),ctx=out.getContext('2d');ctx.scale(SCALE,SCALE);
const scene=createCanvas(W,H),s=scene.getContext('2d');
function frame(t){
  s.globalAlpha=1;ctx.globalAlpha=1;
  const cam=cameraAt(t);
  s.clearRect(0,0,W,H);
  s.fillStyle='#241708';s.fillRect(0,0,W,H);
  // bg sedikit lebih besar agar pan tidak membuka tepi
  s.drawImage(bgKamar,0,0,W,H);
  drawCharacter(s,t);
  drawOverlays(s,t,bgPintu);
  ctx.clearRect(0,0,W,H);ctx.fillStyle='#160E05';ctx.fillRect(0,0,W,H);
  ctx.save();
  ctx.translate(W/2+cam.x,H/2+cam.y);ctx.scale(cam.scale,cam.scale);ctx.translate(-W/2,-H/2);
  ctx.drawImage(scene,0,0);
  ctx.restore();ctx.setTransform(SCALE,0,0,SCALE,0,0);
  drawPhoneInsert(ctx,t);
  drawCaption(ctx,t);
}
if(process.env.PNG_T){
  frame(parseFloat(process.env.PNG_T));
  fs.writeFileSync(process.env.PNG_OUT||'/tmp/frame.png',out.toBuffer('image/png'));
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
