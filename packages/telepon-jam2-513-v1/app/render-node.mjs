import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url));
GlobalFonts.registerFromPath(path.join(dir,'assets','font.ttf'),'CaptionFont');
const sc = await import('./src/scene.js');
const { cameraAt, poseAt, trembleAt, shadowFeetAt, handleAt, doorOpenAt,
  silhouetteAt, headTiltAt, insertAt, captionAt, darkAt, EV, S, E, ease, ramp, lerp } = sc;
const W=1080,H=1920;
const img = async n => loadImage(path.join(dir,'assets',n)).catch(()=>null);
const bg = await img('kamar.jpg');
const poses = {}; for(const n of [1,2,3,4]) poses[n]=await img(`pose${n}.png`);
const insertImg = await img('insert-hp.png');
const SCALE=0.5, out=createCanvas(W*SCALE,H*SCALE), ctx=out.getContext('2d');

function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}

// ---- pintu overlay: kusen x695-935, daun 720-910 y300-1240, engsel kanan
function drawDoor(c,t){
  const open=doorOpenAt(t);
  // patch dinding kanan menutup pintu asli plate
  const g=c.createLinearGradient(635,0,1080,0);
  g.addColorStop(0,'rgba(62,48,36,0)');g.addColorStop(0.55,'rgba(62,48,36,0.94)');g.addColorStop(1,'#33261a');
  c.fillStyle=g;c.fillRect(560,150,520,1130);
  c.fillStyle='rgba(0,0,0,0.35)';c.beginPath();c.ellipse(820,1286,190,26,0,0,7);c.fill();
  // tekstur dinding samar
  c.strokeStyle='rgba(0,0,0,0.12)';c.lineWidth=2;
  for(let i=0;i<14;i++){c.beginPath();c.moveTo(680+i*28,200);c.lineTo(672+i*28,1260);c.stroke();}
  // kusen
  c.fillStyle='#241a12';c.fillRect(688,268,262,997);
  c.fillStyle='#3d2c1e';c.fillRect(698,278,242,977);
  // bukaan gelap + lorong kuning pucat
  const og=c.createLinearGradient(720,300,885,1240);
  og.addColorStop(0,'#171008');og.addColorStop(0.7,'#241708');og.addColorStop(1,'#3d2a10');
  c.fillStyle=og;c.fillRect(715,295,195,945);
  if(open>0){c.fillStyle=`rgba(238,205,132,${0.20*open})`;c.fillRect(715,295,195,945);
    c.fillStyle=`rgba(238,205,132,${0.35*open})`;c.fillRect(715,1180,195,60);}
  // siluet di bukaan
  if(silhouetteAt(t)) drawSilhouette(c,t);
  // daun pintu menyempit ke engsel kanan saat membuka
  const dw=215*(1-open*0.84), dx=930-dw, skew=open*26;
  c.save();c.beginPath();
  c.moveTo(dx,295+skew*0.4);c.lineTo(930,295);c.lineTo(930,1240);c.lineTo(dx,1240-skew*0.3);
  c.closePath();c.clip();
  const dg=c.createLinearGradient(dx,0,930,0);
  dg.addColorStop(0,'#4e3822');dg.addColorStop(0.5,'#5d4429');dg.addColorStop(1,'#3c2a18');
  c.fillStyle=dg;c.fillRect(dx-4,290,dw+10,960);
  // panel daun
  c.strokeStyle='rgba(30,18,8,0.85)';c.lineWidth=5;
  const pw=Math.max(dw-56,8);
  c.strokeRect(dx+28,345,pw,360);c.strokeRect(dx+28,760,pw,400);
  c.strokeStyle='rgba(255,214,150,0.18)';c.lineWidth=2;
  c.strokeRect(dx+34,351,Math.max(pw-12,4),348);c.strokeRect(dx+34,766,Math.max(pw-12,4),388);
  // serat kayu
  c.strokeStyle='rgba(40,24,10,0.35)';c.lineWidth=2;
  for(let i=0;i<10;i++){const x=dx+14+i*(dw/10);c.beginPath();c.moveTo(x,310);
    c.bezierCurveTo(x+4,600,x-4,900,x+2,1230);c.stroke();}
  c.restore();
  c.strokeStyle='rgba(20,12,5,0.9)';c.lineWidth=4;
  c.beginPath();c.moveTo(dx,300+skew*0.4);c.lineTo(dx,1240-skew*0.3);c.stroke();
  // gagang (ikut daun; berputar sekali saat terkunci)
  const hx=dx+34, hy=765, ang=handleAt(t)*Math.PI/180;
  c.save();c.translate(hx,hy);c.rotate(ang);
  c.fillStyle='#8a6a34';rr(c,-6,-34,12,68,6);c.fill();
  const hg=c.createRadialGradient(-4,-6,2,0,0,20);
  hg.addColorStop(0,'#f2d492');hg.addColorStop(1,'#9a7438');
  c.fillStyle=hg;c.beginPath();c.arc(0,0,17,0,7);c.fill();
  c.strokeStyle='rgba(40,26,8,0.8)';c.lineWidth=3;c.stroke();c.restore();
  // celah cahaya bawah + bayangan kaki
  const gapA=1-open*0.85;
  c.fillStyle=`rgba(255,196,92,${0.9*gapA})`;c.fillRect(715,1226,195,9);
  c.fillStyle=`rgba(255,170,60,${0.28*gapA})`;c.fillRect(707,1235,212,34);
  const sf=shadowFeetAt(t);
  if(sf>0){c.fillStyle=`rgba(5,3,2,${sf})`;
    c.beginPath();c.ellipse(788,1231,20,8,0,0,7);c.fill();
    c.beginPath();c.ellipse(843,1231,20,8,0,0,7);c.fill();}
}
function silhouettePath(c,tiltDeg){
  // badan+gaun (kepala terpisah untuk miring)
  c.beginPath();
  c.moveTo(752,648);
  c.bezierCurveTo(738,800,730,1030,734,1240);
  c.lineTo(866,1240);
  c.bezierCurveTo(870,1030,862,800,848,648);
  c.bezierCurveTo(820,628,780,628,748,660);
  c.closePath();
}
function drawSilhouette(c,t){
  const tilt=headTiltAt(t)*Math.PI/180;
  // rim-light: salinan geser kiri-atas
  c.save();c.translate(-4,-3);c.fillStyle='rgba(238,205,132,0.85)';
  silhouettePath(c);c.fill();c.restore();
  c.fillStyle='#070505';silhouettePath(c);c.fill();
  // lengan kurus di sisi badan + tangan pucat
  c.fillStyle='#0a0808';
  c.beginPath();c.moveTo(748,668);c.bezierCurveTo(730,760,726,900,732,1010);
  c.lineTo(756,1014);c.bezierCurveTo(754,900,758,770,766,690);c.closePath();c.fill();
  c.beginPath();c.moveTo(852,668);c.bezierCurveTo(870,760,874,900,868,1010);
  c.lineTo(844,1014);c.bezierCurveTo(846,900,842,770,834,690);c.closePath();c.fill();
  c.fillStyle='#7d6c58';
  c.beginPath();c.ellipse(744,1026,9,20,0.1,0,7);c.fill();
  c.beginPath();c.ellipse(856,1026,9,20,-0.1,0,7);c.fill();
  // lengan menyatu sisi badan + celah cahaya tipis
  c.strokeStyle='rgba(238,205,132,0.35)';c.lineWidth=3;
  c.beginPath();c.moveTo(752,720);c.bezierCurveTo(744,900,744,1080,750,1220);c.stroke();
  c.beginPath();c.moveTo(848,720);c.bezierCurveTo(856,900,856,1080,850,1220);c.stroke();
  // kepala+rambut menutup wajah, pivot leher (800,680)
  const head=()=>{c.beginPath();
    c.moveTo(800,468);
    c.bezierCurveTo(756,468,740,528,744,622);
    c.bezierCurveTo(747,716,742,812,750,896);
    c.lineTo(764,858);c.lineTo(778,908);c.lineTo(792,862);c.lineTo(806,914);
    c.lineTo(820,862);c.lineTo(834,908);c.lineTo(846,858);c.lineTo(856,892);
    c.bezierCurveTo(862,810,856,716,858,622);
    c.bezierCurveTo(860,528,844,468,800,468);c.closePath();};
  c.save();c.translate(800,680);c.rotate(-tilt);c.translate(-800,-680);
  c.save();c.translate(-4,-3);c.fillStyle='rgba(238,205,132,0.9)';head();c.fill();c.restore();
  c.fillStyle='#080606';head();c.fill();
  // helai rambut
  c.strokeStyle='rgba(52,44,38,0.5)';c.lineWidth=2;
  for(let i=0;i<16;i++){const x=748+i*7;c.beginPath();c.moveTo(x,500+((i*37)%60));
    c.bezierCurveTo(x-4,640,x+4,780,x-2,880-((i*53)%70));c.stroke();}
  c.restore();
  // kaki pucat di ambang
  c.fillStyle='#5d4f40';
  c.beginPath();c.ellipse(774,1244,13,5,0,0,7);c.fill();
  c.beginPath();c.ellipse(828,1244,13,5,0,0,7);c.fill();
}
function drawCharacter(c,t){
  const pose=poseAt(t), im=poses[pose]; if(!im)return;
  const amp=trembleAt(t);
  const tx=Math.sin(t*31)*amp*0.6+Math.sin(t*47)*amp*0.4;
  const ty=Math.cos(t*39)*amp*0.45;
  const breath=1+0.008*Math.sin(t*2*Math.PI/2.6);
  const hgt=800*breath, wid=hgt*im.width/im.height;
  const hookShift=(t<3.4)?170*(1-ramp(t,2.9,3.4)):0;
  const x=105+tx+hookShift, baseY=1415+ty;
  // bayangan kontak di kasur
  c.fillStyle='rgba(0,0,0,0.42)';
  c.beginPath();c.ellipse(350,1392,225,42,0,0,7);c.fill();
  // glow HP pose1
  if(pose===1){const g=c.createRadialGradient(300,1080,10,300,1080,240);
    g.addColorStop(0,'rgba(170,220,255,0.34)');g.addColorStop(1,'rgba(170,220,255,0)');
    c.fillStyle=g;c.fillRect(40,820,560,520);}
  c.drawImage(im,x,baseY-hgt,wid,hgt);
  // HP di telinga saat angkat telepon
  if(t>=S('09a')&&t<S('10a')){
    c.save();c.translate(468,862);c.rotate(0.22);
    c.fillStyle='#10141c';rr(c,-34,-86,68,150,14);c.fill();
    c.strokeStyle='rgba(180,220,255,0.7)';c.lineWidth=3;c.stroke();
    c.fillStyle='rgba(150,200,255,0.25)';rr(c,-26,-76,52,130,10);c.fill();c.restore();
  }
  // keringat prosedural mulai reaksi takut (pose2 sudah punya, tambah tetes jatuh)
  if(t>=S('07')&&t<S('10a')){
    c.fillStyle='rgba(190,225,255,0.9)';
    for(let i=0;i<3;i++){const ph=((t*0.55)+i*0.37)%1;
      const sx=300+i*95, sy=760+ph*180;
      c.beginPath();c.ellipse(sx,sy,5,9,0,0,7);c.fill();}
  }
  // HP bergetar lagi di tangan beat akhir: glow berkedip
  if(t>=EV.buzzAkhir&&t<EV.endcard){
    const a=0.25+0.2*Math.sin(t*40);
    const g=c.createRadialGradient(300,1120,8,300,1120,190);
    g.addColorStop(0,`rgba(170,220,255,${a})`);g.addColorStop(1,'rgba(170,220,255,0)');
    c.fillStyle=g;c.fillRect(80,920,460,420);
  }
}
function drawCaption(c,t){
  if(t>=EV.endcard)return;
  const cap=captionAt(t); if(!cap)return;
  const label=cap.labelSFX;
  c.save();
  c.font='58px CaptionFont';c.textBaseline='middle';
  // susun kata maks 2 baris lebar 780
  const words=cap.kata.map(k=>({...k}));
  const lines=[[]];let lw=0;
  for(const w of words){const ww=c.measureText(w.w).width+16;
    if(lw+ww>780&&lines.length<2){lines.push([]);lw=0;}
    lines[lines.length-1].push(w);lw+=ww;}
  const lh=72, totalH=lines.length*lh+(label?44:0);
  const y0=1450-totalH/2;
  c.fillStyle='rgba(0,0,0,0.62)';
  rr(c,60,y0-14,820,totalH+28,22);c.fill();
  let y=y0;
  if(label){c.font='italic 34px CaptionFont';c.fillStyle='rgba(255,255,255,0.75)';
    c.textAlign='center';c.fillText(label,470,y+20);y+=44;c.font='58px CaptionFont';}
  const hl=new Map(); for(const h of (cap.highlight||[])) for(const w of h.kata.split(/\s+/)) hl.set(w.replace(/[.,:]$/,''),h.warna);
  for(const line of lines){
    const widths=line.map(w=>c.measureText(w.w).width);
    const tot=widths.reduce((a,b)=>a+b,0)+16*(line.length-1);
    let x=470-tot/2; c.textAlign='left';
    line.forEach((w,i)=>{
      const clean=w.w.replace(/[.,:]$/,'');
      const spoken=t>=w.t;
      const hidden=w.sembunyiSebelumOnset&&!spoken;
      if(!hidden){
        let col=spoken?'#ffffff':'rgba(255,255,255,0.45)';
        if(spoken&&hl.has(clean))col=hl.get(clean)==='merah'?'#FF2B2B':'#FFD400';
        c.lineWidth=9;c.strokeStyle='rgba(0,0,0,0.92)';c.lineJoin='round';
        c.strokeText(w.w,x,y+lh/2);c.fillStyle=col;c.fillText(w.w,x,y+lh/2);
      }
      x+=widths[i]+16;
    });
    y+=lh;
  }
  c.restore();
}
function drawEndcard(c,t){
  c.save();c.textAlign='center';
  c.font='74px CaptionFont';c.lineWidth=12;c.strokeStyle='#000';c.lineJoin='round';
  c.strokeText('YANG DI LUAR ITU...',470,1210);c.fillStyle='#fff';
  c.fillText('YANG DI LUAR ITU...',470,1210);
  c.font='112px CaptionFont';c.lineWidth=16;
  c.strokeText('BUKAN IBU.',470,1335);c.fillStyle='#FF2B2B';
  c.fillText('BUKAN IBU.',470,1335);
  c.fillStyle='#FFD400';rr(c,215,1425,550,110,55);c.fill();
  c.font='58px CaptionFont';c.fillStyle='#111';
  c.fillText('LANJUT PART 2 >>',490,1484);
  c.restore();
}
function frame(t){
  ctx.setTransform(SCALE,0,0,SCALE,0,0);
  ctx.fillStyle='#0b0908';ctx.fillRect(0,0,W,H);
  const cam=cameraAt(t);
  ctx.save();
  ctx.translate(540+cam.x,960+cam.y);ctx.scale(cam.s,cam.s);ctx.translate(-540,-960);
  if(bg)ctx.drawImage(bg,0,0,W,H);
  drawDoor(ctx,t);
  drawCharacter(ctx,t);
  ctx.restore();
  // gelap + vignette
  ctx.fillStyle=`rgba(2,2,6,${darkAt(t)})`;ctx.fillRect(0,0,W,H);
  const vg=ctx.createRadialGradient(540,900,420,540,960,1250);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.55)');
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  // insert HP screen-space
  const ins=insertAt(t);
  if(ins&&insertImg){ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,ins.alpha));
    const w=ins.w,h=w*insertImg.height/insertImg.width;
    const jx=Math.sin(t*43)*3,jy=Math.cos(t*51)*2.5;
    ctx.translate(ins.x+w/2+jx,ins.y+h/2+jy);ctx.rotate(-0.07);
    ctx.shadowColor='rgba(140,200,255,0.65)';ctx.shadowBlur=46;
    ctx.drawImage(insertImg,-w/2,-h/2,w,h);ctx.restore();}
  if(t>=EV.endcard)drawEndcard(ctx,t); else drawCaption(ctx,t);
}
const start=parseInt(process.argv[2]||'0'), end=parseInt(process.argv[3]||'2940');
const fps=30;
for(let f=start;f<end;f++){
  frame(f/fps);
  const buf=out.data();
  await new Promise((res,rej)=>process.stdout.write(buf,e=>e?rej(e):res()));
  if(f%300===0)console.error(f);
}
console.error('done',start,end);
