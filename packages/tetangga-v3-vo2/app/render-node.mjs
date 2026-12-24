import { createCanvas } from '@napi-rs/canvas';
globalThis.document={createElement:()=>createCanvas(2,2)};
const { DURATION, ENDCARD_AT, sceneAt, cameraAt, counterAt, speakerAt, mouthAt, expressionAt, gestureAt, stageAt, propsAt }=await import('./src/timeline.js');
const { drawCharacter, blinkAt }=await import('./src/characters.js');
const { drawCaptions, drawCounter }=await import('./src/captions.js');
const { drawBackground, drawProps, drawEndcard, drawVignette }=await import('./src/effects.js');
const W=1080,H=1920,CHAR_W=560,CHAR_H=900;
const SCALE=0.5;
const out=createCanvas(W*SCALE,H*SCALE),ctx=out.getContext('2d');ctx.scale(SCALE,SCALE);
const sceneC=createCanvas(W,H),sctx=sceneC.getContext('2d');
const charC=createCanvas(CHAR_W,CHAR_H),cctx=charC.getContext('2d');
const NAME={bimo:'Bimo',lala:'Lala',pak:'Pak Dedi'};
const RIG={bimo:'raka',lala:'nara',pak:'pak'};
function frame(t){
  const sc=sceneAt(t),cam=cameraAt(t),speaker=speakerAt(t);
  sctx.clearRect(0,0,W,H);
  drawBackground(sctx,t,sc.id);
  const stage=stageAt(t);
  const order=['pak','bimo','lala'].sort((a,b)=>(stage[a]?.groundY??0)-(stage[b]?.groundY??0));
  for(const who of order){
    const s=stage[who]; if(!s||s.alpha<=0.01)continue;
    const g=gestureAt(NAME[who],t)||{};
    const rad=d=>(d??0)*Math.PI/180;
    cctx.clearRect(0,0,CHAR_W,CHAR_H);cctx.save();cctx.translate(CHAR_W/2,CHAR_H);
    drawCharacter(cctx,RIG[who],{t,expression:expressionAt(NAME[who],t),
      mouth:speaker===NAME[who]?mouthAt(NAME[who],t):0,blink:blinkAt(RIG[who],t),
      armL:rad(g.armL??-8),armR:rad(g.armR??-8),headTilt:rad(g.headTilt),lean:rad(g.lean),
      wet:0,spill:0,scale:1});
    cctx.restore();
    const walkBob=sc.id==='jalan'&&who==='bimo'?Math.abs(Math.sin(t*5.2))*-14:Math.sin(t*1.9+(who==='lala'?2.1:who==='pak'?4.2:0))*3;
    sctx.save();sctx.globalAlpha=s.alpha;
    sctx.drawImage(charC,s.x-CHAR_W*s.scale/2,s.groundY-CHAR_H*s.scale+walkBob,CHAR_W*s.scale,CHAR_H*s.scale);
    sctx.restore();
  }
  ctx.clearRect(0,0,W,H);ctx.fillStyle='#263238';ctx.fillRect(0,0,W,H);
  ctx.save();
  ctx.translate(W/2,H/2);ctx.scale(cam.zoom??1,cam.zoom??1);
  ctx.translate(-W/2-(cam.x??0)*(W/2),-H/2+(cam.y??0)*(H/2));
  ctx.drawImage(sceneC,0,0);
  drawProps(ctx,t,sc.id,propsAt(t));
  ctx.restore();ctx.setTransform(SCALE,0,0,SCALE,0,0);
  drawVignette(ctx,t,sc.id);
  if(t>=ENDCARD_AT)drawEndcard(ctx,t,ENDCARD_AT);
  drawCounter(ctx,t,counterAt(t));
  if(t<ENDCARD_AT)drawCaptions(ctx,t);
}
const start=parseInt(process.argv[2]||'0'),end=parseInt(process.argv[3]||String(Math.round(DURATION*30)));
const t0=Date.now();
for(let f=start;f<end;f++){
  frame(f/30);
  const buf=out.data();
  await new Promise((res,rej)=>process.stdout.write(buf,e=>e?rej(e):res()));
  if(f%150===0)console.error(f,((Date.now()-t0)/1000).toFixed(1)+'s');
}
console.error('done',start,end,((Date.now()-t0)/1000).toFixed(1)+'s');
