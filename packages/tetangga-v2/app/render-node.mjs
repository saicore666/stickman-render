import { createCanvas } from '@napi-rs/canvas';
globalThis.document={createElement:()=>createCanvas(2,2)};

const { DURATION, ENDCARD_START, sceneAt, cameraAt, counterAt, speakerAt, mouthAt, expressionAt, gestureAt, marksAt }=await import('./src/timeline.js');
const { drawCharacter, blinkAt }=await import('./src/characters.js');
const { drawCaptions, drawCounter }=await import('./src/captions.js');
const { drawBackground, drawEndcard, drawVignette }=await import('./src/effects.js');
const W=1080,H=1920,CHAR_W=560,CHAR_H=900;
// raka=Bimo, nara=Lala, pak=Pak Dedi
const STAGE={
  'garasi-pagi':{raka:{x:330,groundY:1390,scale:1.0},nara:{x:750,groundY:1370,scale:0.95},pak:null},
  'flashback':{pak:{x:225,groundY:1420,scale:0.92},raka:{x:475,groundY:1430,scale:0.96},nara:{x:695,groundY:1415,scale:0.92}},
  'jalan':{raka:{x:615,groundY:1510,scale:1.0},nara:{x:885,groundY:1490,scale:0.95},pak:null},
  'pintu-sore':{raka:{x:265,groundY:1460,scale:0.98},nara:{x:545,groundY:1470,scale:0.96},pak:{x:835,groundY:1450,scale:0.94}},
  'garasi-malam':{raka:{x:295,groundY:1400,scale:1.0},nara:{x:555,groundY:1385,scale:0.95},pak:{x:825,groundY:1390,scale:0.95}},
  'endcard':{raka:{x:320,groundY:1400,scale:1.0},nara:{x:755,groundY:1385,scale:0.95},pak:null},
};
const NAME={raka:'Bimo',nara:'Lala',pak:'Pak Dedi'};
const MOOD={'garasi-pagi':'ceria','flashback':'flash','jalan':'ceria','pintu-sore':'sore','garasi-malam':'malam','endcard':'malam'};
const clamp01=v=>Math.max(0,Math.min(1,v));
const ramp=(t,a,b)=>clamp01((t-a)/(b-a));
const ease=v=>v*v*(3-2*v);

const SCALE=0.5; const out=createCanvas(W*SCALE,H*SCALE), ctx=out.getContext('2d'); ctx.scale(SCALE,SCALE);
const sceneC=createCanvas(W,H), sctx=sceneC.getContext('2d');
const charC=createCanvas(CHAR_W,CHAR_H), cctx=charC.getContext('2d');

function frame(t){
  const sc=sceneAt(t), cam=cameraAt(t);
  sctx.clearRect(0,0,W,H);
  drawBackground(sctx,t,sc.id,marksAt(t,sc.id));
  const speaker=speakerAt(t);
  const rad=d=>(d??0)*Math.PI/180;
  const stage=STAGE[sc.id]||STAGE['garasi-pagi'];
  for(const who of ['pak','raka','nara']){
    const s=stage[who]; if(!s) continue;
    const g=gestureAt(NAME[who],t)||{};
    cctx.clearRect(0,0,CHAR_W,CHAR_H); cctx.save(); cctx.translate(CHAR_W/2,CHAR_H);
    drawCharacter(cctx,who,{t,expression:expressionAt(NAME[who],t),
      mouth:speaker===NAME[who]?mouthAt(NAME[who],t):0,blink:blinkAt(who,t),
      armL:rad(g.armL??-8),armR:rad(g.armR??-8),headTilt:rad(g.headTilt),lean:rad(g.lean),
      wet:0,spill:0,scale:1});
    cctx.restore();
    const bob=Math.sin(t*1.9+(who==='nara'?2.1:who==='pak'?4.2:0))*3;
    sctx.drawImage(charC,s.x-CHAR_W*s.scale/2,s.groundY-CHAR_H*s.scale+bob,CHAR_W*s.scale,CHAR_H*s.scale);
  }
  ctx.clearRect(0,0,W,H); ctx.fillStyle='#263238'; ctx.fillRect(0,0,W,H);
  ctx.save();
  ctx.translate(W/2,H/2); ctx.scale(cam.zoom??1,cam.zoom??1);
  ctx.translate(-W/2-(cam.x??0)*(W/2),-H/2+(cam.y??0)*(H/2));
  ctx.drawImage(sceneC,0,0);
  ctx.restore(); ctx.setTransform(SCALE,0,0,SCALE,0,0);
  drawVignette(ctx,t,MOOD[sc.id]||'ceria');
  if(t>=ENDCARD_START) drawEndcard(ctx,t,ENDCARD_START);
  drawCounter(ctx,t,counterAt(t));
  if(t<ENDCARD_START) drawCaptions(ctx,t);
}

const start=parseInt(process.argv[2]||'0'), end=parseInt(process.argv[3]||String(Math.round(DURATION*30)));
const t0=Date.now();
for(let f=start;f<end;f++){
  frame(f/30);
  const buf=out.data();
  await new Promise((res,rej)=>process.stdout.write(buf,e=>e?rej(e):res()));
  if(f%150===0) console.error(f,((Date.now()-t0)/1000).toFixed(1)+'s');
}
console.error('done',start,end,((Date.now()-t0)/1000).toFixed(1)+'s');
