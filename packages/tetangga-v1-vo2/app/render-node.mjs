import { createCanvas } from '@napi-rs/canvas';
globalThis.document={createElement:()=>createCanvas(2,2)};
const { sceneAt, cameraAt, counterAt, speakerAt, mouthAt, expressionAt, gestureAt }=await import('./src/timeline.js');
const { drawCharacter, blinkAt }=await import('./src/characters.js');
const { drawCaptions, drawCounter }=await import('./src/captions.js');
const { drawBackground, drawProps, drawRain, drawEndcard, drawVignette }=await import('./src/effects.js');
const W=1080,H=1920,CHAR_W=560,CHAR_H=900;
// raka=Bimo, nara=Lala, pak=Pak Dedi (mesin karakter Sok Tahu)
const STAGE={raka:{x:300,groundY:1400,scale:0.98},nara:{x:780,groundY:1330,scale:0.92},pak:{x:540,groundY:1120,scale:0.78}};
const clamp01=v=>Math.max(0,Math.min(1,v));
const ramp=(t,a,b)=>clamp01((t-a)/(b-a));
const ease=v=>v*v*(3-2*v);
const rainAt=t=> t<27.315?0 : t<28.376?ease(ramp(t,27.315,28.376)) : t<32.399?1 : 1-ease(ramp(t,32.399,34.856));
const moodAt=t=> t>=39.952?'malam' : (t>=27.315&&t<34.856)?'hujan':'ceria';
const SCALE=0.5;
const out=createCanvas(W*SCALE,H*SCALE),ctx=out.getContext('2d');ctx.scale(SCALE,SCALE);
const sceneC=createCanvas(W,H),sctx=sceneC.getContext('2d');
const charC=createCanvas(CHAR_W,CHAR_H),cctx=charC.getContext('2d');
function frame(t){
  const sc=sceneAt(t),cam=cameraAt(t),mood=moodAt(t),rain=rainAt(t);
  sctx.clearRect(0,0,W,H);
  drawBackground(sctx,t,sc.id);
  const speaker=speakerAt(t),NAME={raka:'Bimo',nara:'Lala',pak:'Pak Dedi'};
  const rad=d=>(d??0)*Math.PI/180;
  for(const who of ['pak','raka','nara']){
    const g=gestureAt(NAME[who],t)||{};
    cctx.clearRect(0,0,CHAR_W,CHAR_H);cctx.save();cctx.translate(CHAR_W/2,CHAR_H);
    drawCharacter(cctx,who,{t,expression:expressionAt(NAME[who],t),
      mouth:speaker===NAME[who]?mouthAt(NAME[who],t):0,blink:blinkAt(who,t),
      armL:rad(g.armL??-8),armR:rad(g.armR??-8),headTilt:rad(g.headTilt),lean:rad(g.lean),
      wet:who==='pak'?ease(ramp(t,27.315,31.842))*(1-ramp(t,34.271,39.717)):0,spill:0,scale:1});
    cctx.restore();
    const s=STAGE[who];
    const bob=Math.sin(t*1.9+(who==='nara'?2.1:who==='pak'?4.2:0))*3;
    sctx.drawImage(charC,s.x-CHAR_W*s.scale/2,s.groundY-CHAR_H*s.scale+bob,CHAR_W*s.scale,CHAR_H*s.scale);
  }
  ctx.clearRect(0,0,W,H);ctx.fillStyle='#263238';ctx.fillRect(0,0,W,H);
  ctx.save();
  ctx.translate(W/2,H/2);ctx.scale(cam.zoom??1,cam.zoom??1);
  ctx.translate(-W/2-(cam.x??0)*(W/2),-H/2+(cam.y??0)*(H/2));
  ctx.drawImage(sceneC,0,0);
  drawProps(ctx,t,sc.id);
  ctx.restore();ctx.setTransform(SCALE,0,0,SCALE,0,0);
  if(rain>0)drawRain(ctx,t,rain);
  drawVignette(ctx,t,mood);
  if(t>=64.932)drawEndcard(ctx,t);
  drawCounter(ctx,t,counterAt(t));
  if(t<64.932)drawCaptions(ctx,t);
}
const start=parseInt(process.argv[2]||'0'),end=parseInt(process.argv[3]||'1830');
const t0=Date.now();
for(let f=start;f<end;f++){
  frame(f/30);
  const buf=out.data();
  await new Promise((res,rej)=>process.stdout.write(buf,e=>e?rej(e):res()));
  if(f%150===0)console.error(f,((Date.now()-t0)/1000).toFixed(1)+'s');
}
console.error('done',start,end,((Date.now()-t0)/1000).toFixed(1)+'s');
