import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import fs from 'fs';
globalThis.document={createElement:()=>createCanvas(2,2)};

const { DURATION, sceneAt, cameraAt, counterAt, speakerAt, mouthAt, expressionAt, gestureAt }=await import('./src/timeline.js');
const { drawCharacter, blinkAt }=await import('./src/characters.js');
const { drawCaptions, drawCounter }=await import('./src/captions.js');
const { drawWarung, drawFanOverlay, drawProps, drawRain, drawEndcard, drawVignette }=await import('./src/effects.js');
const W=1080,H=1920,CHAR_W=560,CHAR_H=900;
const STAGE={raka:{x:330,groundY:1372,scale:1.0},nara:{x:740,groundY:1291,scale:0.94},pak:{x:540,groundY:1038,scale:0.72}};
const clamp01=v=>Math.max(0,Math.min(1,v));
const ramp=(t,a,b)=>clamp01((t-a)/(b-a));
const ease=v=>v*v*(3-2*v);
const fanSpeedAt=t=> t<23.2?1 : t<24.4?1-ease(ramp(t,23.2,24.4)) : t<26.2?0 : ease(ramp(t,26.2,27.4));
const rainAt=t=> t<30.8?0 : t<32?ease(ramp(t,30.8,32)) : t<47?1 : 1-ease(ramp(t,47,50.8));
const moodAt=t=> (t>=44&&t<47)?'diam' : t>=47?'hangat' : t>=30.8?'hujan' : (t>=23.2&&t<28)?'gerah':'ceria';

const bgImage = await loadImage('assets/background-warung-1080x1920.png').catch(()=>null);
const SCALE=0.5; const out = createCanvas(W*SCALE,H*SCALE), ctx = out.getContext('2d'); ctx.scale(SCALE,SCALE);
const sceneC = createCanvas(W,H), sctx = sceneC.getContext('2d');
const charC = createCanvas(CHAR_W,CHAR_H), cctx = charC.getContext('2d');

function frame(t){
  const sc=sceneAt(t), cam=cameraAt(t), mood=moodAt(t), rain=rainAt(t);
  // scene layer
  sctx.clearRect(0,0,W,H);
  if(bgImage){ sctx.drawImage(bgImage,0,0,W,H);
    if(rain>0){sctx.fillStyle=`rgba(38,50,56,${0.28*rain})`;sctx.fillRect(0,0,W,H);}
    drawFanOverlay(sctx,t,fanSpeedAt(t));
  } else drawWarung(sctx,t,{fanOn:fanSpeedAt(t)>0.02,fanSpeed:fanSpeedAt(t),rain,mood});
  const speaker=speakerAt(t), NAME={raka:'Raka',nara:'Nara',pak:'Pak'};
  const rad=d=>(d??0)*Math.PI/180;
  for(const who of ['pak','raka','nara']){
    const g=gestureAt(NAME[who],t)||{};
    cctx.clearRect(0,0,CHAR_W,CHAR_H); cctx.save(); cctx.translate(CHAR_W/2,CHAR_H);
    drawCharacter(cctx,who,{t,expression:expressionAt(NAME[who],t),
      mouth:speaker===NAME[who]?mouthAt(NAME[who],t):0,blink:blinkAt(who,t),
      armL:rad(g.armL??-8),armR:rad(g.armR??-8),headTilt:rad(g.headTilt),lean:rad(g.lean),
      wet:who==='raka'?ease(ramp(t,30.8,35.5))*(1-0.4*ramp(t,47,54)):0,
      spill:who==='raka'?ease(ramp(t,15.7,16.2)):0,scale:1});
    cctx.restore();
    const s=STAGE[who];
    const bob=Math.sin(t*1.9+(who==='nara'?2.1:who==='pak'?4.2:0))*3;
    sctx.drawImage(charC, s.x-CHAR_W*s.scale/2, s.groundY-CHAR_H*s.scale+bob, CHAR_W*s.scale, CHAR_H*s.scale);
  }
  // camera transform: zoom about center, pan fractions
  ctx.clearRect(0,0,W,H); ctx.fillStyle='#263238'; ctx.fillRect(0,0,W,H);
  ctx.save();
  ctx.translate(W/2,H/2); ctx.scale(cam.zoom??1,cam.zoom??1);
  ctx.translate(-W/2-(cam.x??0)*(W/2), -H/2+(cam.y??0)*(H/2));
  ctx.drawImage(sceneC,0,0);
  drawProps(ctx,t,sc?.id);
  ctx.restore(); ctx.setTransform(SCALE,0,0,SCALE,0,0);
  if(rain>0) drawRain(ctx,t,rain);
  drawVignette(ctx,t,mood);
  if(t>=56) drawEndcard(ctx,t);
  drawCounter(ctx,t,counterAt(t));
  if(t<56) drawCaptions(ctx,t);
}

const start=parseInt(process.argv[2]||'0'), end=parseInt(process.argv[3]||'1770');
const t0=Date.now();
for(let f=start;f<end;f++){
  frame(f/30);
  const buf=out.data(); // BGRA? napi raw
  await new Promise((res,rej)=>process.stdout.write(buf,e=>e?rej(e):res()));
  if(f%150===0) console.error(f,((Date.now()-t0)/1000).toFixed(1)+'s');
}
console.error('done',start,end,((Date.now()-t0)/1000).toFixed(1)+'s');
