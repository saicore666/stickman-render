// TELEPON JAM 2 PAGI Part 1 (task 609) — panel sheet task-604 jadi shot ilustrasi
// bertekstur; gerak kamera/napas/gemetar fungsi waktu global (seam chunk aman).
export const W=1080,H=1920;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ss=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const lerp=(a,b,v)=>a+(b-a)*v;
// scene: [mulai, selesai, panel, zoomAwal, zoomAkhir, panX, panY]
export const SCENES=[
 [0,9,'p8',1.00,1.08,0,-18],
 [9,16,'p3',1.08,1.01,0,-10],
 [16,24.4,'p6',1.00,1.05,0,-8],
 [24.4,33.4,'p3',1.06,1.00,0,-6],
 [33.4,42.4,'p2',1.00,1.07,-14,-10],
 [42.4,51.4,'p7',1.07,1.01,0,-12],
 [51.4,60,'p5',1.03,1.09,0,-8],
 [60,69.4,'p4',1.08,1.01,0,-8],
 [69.4,78.4,'p6',1.00,1.04,0,-6],
 [78.4,86,'p2',1.20,1.10,-70,-30],
 [86,92,'p7',1.04,1.13,0,-16],
];
export function sceneAt(t){for(const s of SCENES)if(t>=s[0]&&t<s[1])return s;return SCENES[SCENES.length-1]}

// cutaway crop detail 0.8-1.5dtk/beat: [t0,t1,panel,cx,cy,zoomCrop,arah] arah +1 push-in -1 pull-back
const CUTAWAYS=[
 [5.7,6.9,'p8',0.78,0.27,1.9,-1],
 [10.2,11.3,'p3',0.50,0.43,1.25,1],
 [12.0,13.1,'p3',0.50,0.58,1.6,-1],
 [19.42,20.66,'p6',0.43,0.27,1.7,1],
 [27.62,28.9,'p3',0.50,0.45,1.55,-1],
 [36.95,38.15,'p2',0.72,0.72,1.7,1],
 [40.6,41.7,'p2',0.82,0.55,1.9,-1],
 [43.74,45.0,'p7',0.45,0.50,1.7,1],
 [29.9,31.1,'p3',0.50,0.62,1.6,1],
 [38.88,40.04,'p2',0.38,0.35,1.6,-1],
 [45.94,47.28,'p7',0.60,0.78,1.7,1],
 [49.9,51.15,'p7',0.55,0.45,1.6,-1],
 [56.2,57.4,'p5',0.50,0.55,1.5,1],
 [60.2,61.2,'p4',0.50,0.45,1.5,-1],
 [66.4,67.6,'p4',0.50,0.45,1.6,1],
 [71.27,72.55,'p6',0.45,0.68,1.6,-1],
 [75.4,76.6,'p4',0.50,0.45,1.5,1],
 [79.7,81.1,'p2',0.82,0.58,2.0,-1],
 [82.6,83.9,'p2',0.38,0.35,1.6,1],
 [87.2,88.5,'p7',0.60,0.35,1.7,-1],
 [89.6,90.9,'p7',0.60,0.80,1.7,1],
];
function cutawayAt(t){for(const c of CUTAWAYS)if(t>=c[0]&&t<c[1])return c;return null}
export function drawScene(ctx,t,imgs){
  ctx.fillStyle='#0b0705';ctx.fillRect(0,0,W,H);
  if(t>=92){drawEnd(ctx,t);return}
  const [a,b,panel,za,zb,px,py]=sceneAt(t);
  const u=ss((t-a)/(b-a));
  // napas halus + gemetar takut (sinus, bukan random per-frame)
  const breath=1+0.004*Math.sin(t*2*Math.PI/3.4);
  let tremX=0,tremY=0;
  const fear=t>=51.4?clamp((t-51.4)/9,0,1):0;
  if(t>=51.4&&t<92){tremX=Math.sin(t*2*Math.PI*7.3)*2.6*fear;tremY=Math.sin(t*2*Math.PI*6.1+1)*1.6*fear}
  for(const k of [61.4,62.55,63.85]){const d=t-k;if(d>=0&&d<0.22){tremX+=Math.sin(d*90)*6*Math.exp(-d*16)}}
  // getar HP saat dering/panggilan tunggu
  let vibX=0,vibY=0;
  const vibEnv=(t>=16&&t<22.4)?Math.min(1,(22.4-t)/2+0.35):((t>=69.4&&t<74.9)?0.7:0);
  if(vibEnv>0){vibX=Math.sin(t*2*Math.PI*11)*3*vibEnv;vibY=Math.cos(t*2*Math.PI*11)*1.6*vibEnv}
  const bg=imgs[panel+'-bg'],fg=imgs[panel];
  ctx.drawImage(bg,0,0,W,H);
  const zoom=lerp(za,zb,u)*breath;
  const fw=W*zoom,fh=fg.height/fg.width*fw;
  const fx=(W-fw)/2+px*u+tremX+vibX;
  const fy=140-(fh-1330)/2+py*u+tremY+vibY+Math.sin(t*2*Math.PI/3.4)*3;
  // bayangan lembut panel
  const cut=cutawayAt(t);
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.65)';ctx.shadowBlur=46;ctx.shadowOffsetY=18;
  if(cut){
    const cimg=imgs[cut[2]],cu=(t-cut[0])/(cut[1]-cut[0]);
    const cz=cut[5]*(cut[6]>0?lerp(1,1.07,ss(cu)):lerp(1.07,1,ss(cu)));
    let sw=cimg.width/cz,sh=sw*(fh/fw);
    if(sh>cimg.height){sh=cimg.height;sw=sh*(fw/fh)}
    const sx=clamp(cut[3]*cimg.width-sw/2,0,cimg.width-sw);
    const sy=clamp(cut[4]*cimg.height-sh/2,0,cimg.height-sh);
    ctx.drawImage(cimg,sx,sy,sw,sh,fx,fy,fw,fh);
    ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,210,63,0.35)';ctx.lineWidth=4;ctx.strokeRect(fx+2,fy+2,fw-4,fh-4);
  }else ctx.drawImage(fg,fx,fy,fw,fh);
  ctx.restore();
  // overlay per beat (hanya panel utuh, koordinat crop beda)
  if(!cut&&t>=33.4&&t<42.4)drawFootShadow(ctx,t,fx,fy,fw,fh);
  if(!cut&&t>=78.4&&t<86)drawHandle(ctx,t,fx,fy,fw,fh);
  if(t>=60&&t<69.4)drawSweat(ctx,t,fx,fy,fw,fh,cut,imgs);
  if(t>=0.5&&t<3.0)drawInsetHP(ctx,t,imgs);
  if(t<3.2)pill(ctx,'TELEPON JAM 2 PAGI',540,84,46,'#f2ead9');
  if(t>=16&&t<24.4)pill(ctx,'02:00',540,104,64,'#ffd23f');
  if(t>=69.4&&t<78.4)pill2(ctx,t);
  // gelap bertahap siluet 86-92 + flicker lampu
  let dark=0;
  if(t>=86)dark=lerp(0.15,0.78,ss((t-86)/6));
  for(const k of [54.5,81.5]){const d=Math.abs(t-k);if(d<0.28)dark+=0.34*(1-d/0.28)}
  if(dark>0){ctx.fillStyle=`rgba(2,1,4,${clamp(dark,0,0.85)})`;ctx.fillRect(0,0,W,H)}
  drawDust(ctx,t);
  // vignette
  const g=ctx.createRadialGradient(540,900,520,540,960,1180);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,0.42)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
function drawFootShadow(ctx,t,fx,fy,fw,fh){
  const a=0.82*ss((t-35.4)/1.2);if(a<=0)return;
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#050308';
  const bx=fx+fw*0.80,by=fy+fh*0.985;
  for(const dx of [-30,86]){ctx.beginPath();ctx.ellipse(bx+dx,by,112,27,0,0,Math.PI*2);ctx.fill()}
  ctx.fillRect(fx+fw*0.835,fy+fh*0.86,fw*0.075,fh*0.13);
  ctx.restore();
}
function drawHandle(ctx,t,fx,fy,fw,fh){
  // knob panel2 kira-kira (0.90,0.605) panel; gerak naik-turun pelan
  const kx=fx+fw*0.898,ky=fy+fh*0.605+Math.sin((t-78.4)*2*Math.PI/1.7)*7*ss((t-78.4)/1.2);
  ctx.save();
  const g=ctx.createRadialGradient(kx-6,ky-8,2,kx,ky,30);
  g.addColorStop(0,'rgba(255,214,140,0.95)');g.addColorStop(0.55,'rgba(150,96,40,0.9)');g.addColorStop(1,'rgba(60,34,12,0.0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(kx,ky,30,0,Math.PI*2);ctx.fill();
  ctx.restore();
}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function pill(ctx,text,cx,cy,size,color){
  ctx.save();ctx.font=`800 ${size}px sans-serif`;
  const w=ctx.measureText(text).width+76;
  ctx.fillStyle='rgba(8,6,14,0.82)';rr(ctx,cx-w/2,cy-size*0.85,w,size*1.7,size*0.85);ctx.fill();
  ctx.strokeStyle='rgba(255,210,63,0.55)';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,cx,cy+2);ctx.restore();
}
function pill2(ctx,t){
  const a=ss((t-69.4)/0.5);
  ctx.save();ctx.globalAlpha=a;
  ctx.fillStyle='rgba(8,6,14,0.86)';rr(ctx,190,34,700,138,34);ctx.fill();
  ctx.strokeStyle='rgba(255,59,48,0.7)';ctx.lineWidth=3;ctx.stroke();
  ctx.textAlign='center';
  ctx.fillStyle='#ffb03a';ctx.font='800 40px sans-serif';ctx.fillText('PANGGILAN TUNGGU',540,78);
  ctx.fillStyle='#ffffff';ctx.font='800 52px sans-serif';ctx.fillText(t>=73.72?'Nomorku Sendiri':'Nomor tidak dikenal',540,134);
  ctx.restore();
}
function drawDust(ctx,t){
  ctx.save();ctx.fillStyle='rgba(255,220,170,0.20)';
  for(let i=0;i<26;i++){
    const sx=((i*173)%1000)+40, sy=((i*311)%1250)+160;
    const x=sx+Math.sin(t*0.24+i*1.7)*14, y=sy-((t*7+i*37)%90);
    ctx.beginPath();ctx.arc(x,y,1.6+(i%3),0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}
function drawEnd(ctx,t){
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  const a1=ss((t-92.25)/0.5),aR=ss((t-93.05)/0.4),a2=ss((t-94.15)/0.4);
  ctx.save();ctx.textAlign='center';
  ctx.globalAlpha=a1;ctx.font='800 66px sans-serif';
  ctx.fillStyle='#f2ead9';ctx.fillText('Yang di luar itu...',540,760);
  ctx.globalAlpha=aR;ctx.fillStyle='#ff3b30';ctx.font='900 84px sans-serif';ctx.fillText('bukan ibu.',540,862);
  ctx.globalAlpha=a2;ctx.fillStyle='#ffd23f';ctx.font='900 118px sans-serif';
  ctx.fillText('Part 2?',540,1130);
  ctx.restore();
  const fo=ss((t-96.6)/0.4);if(fo>0){ctx.fillStyle=`rgba(0,0,0,${fo})`;ctx.fillRect(0,0,W,H)}
}

function drawInsetHP(ctx,t,imgs){
  const a=Math.min(ss((t-0.5)/0.15),ss((3.0-t)/0.15));
  const vib=Math.sin(t*2*Math.PI*11)*3;
  const x=596+vib,y=196,w=428,h=595;
  ctx.save();ctx.globalAlpha=a;
  ctx.shadowColor='rgba(0,0,0,0.7)';ctx.shadowBlur=36;ctx.shadowOffsetY=14;
  rr(ctx,x,y,w,h,34);ctx.clip();
  ctx.drawImage(imgs['p6'],184,77,594,826,x,y,w,h);
  ctx.restore();
  ctx.save();ctx.globalAlpha=a;
  ctx.strokeStyle='rgba(255,210,63,0.85)';ctx.lineWidth=5;rr(ctx,x,y,w,h,34);ctx.stroke();
  ctx.font='800 52px sans-serif';const tw=ctx.measureText('02:00').width+56;
  ctx.fillStyle='rgba(8,6,14,0.88)';rr(ctx,x+w/2-tw/2,y+18,tw,82,41);ctx.fill();
  ctx.strokeStyle='rgba(255,210,63,0.7)';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#ffd23f';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('02:00',x+w/2,y+60);
  ctx.restore();
}
function drawSweat(ctx,t,fx,fy,fw,fh,cut,imgs){
  // tetes meluncur tiap TOK, fungsi t global, bentuk kaku (tanpa morph/ghost)
  const toks=[61.4,62.55,63.85];
  for(let i=0;i<toks.length;i++){
    const d=t-toks[i];if(d<0||d>1.0)continue;
    const u=d/1.0,ease=u*u;
    const side=i===1?-1:1; // kanan, kiri, kanan
    // posisi panel p4 ternormalisasi
    let px=side>0?0.735:0.255, py=0.478+ease*0.10;
    let dx,dy,sc=1;
    if(cut&&cut[2]==='p4'){
      const cimg=imgs['p4'],cu=(t-cut[0])/(cut[1]-cut[0]);
      const cz=cut[5]*(cut[6]>0?lerp(1,1.07,ss(cu)):lerp(1.07,1,ss(cu)));
      let sw=cimg.width/cz,sh=sw*(fh/fw);if(sh>cimg.height){sh=cimg.height;sw=sh*(fw/fh)}
      const sx=clamp(cut[3]*cimg.width-sw/2,0,cimg.width-sw);
      const sy=clamp(cut[4]*cimg.height-sh/2,0,cimg.height-sh);
      dx=fx+(px*cimg.width-sx)/sw*fw;dy=fy+(py*cimg.height-sy)/sh*fh;sc=cz;
    }else if(cut){continue}
    else{dx=fx+fw*px;dy=fy+fh*py}
    const r=(i===2?17:14)*sc,alpha=Math.min(1,d/0.12)*(1-ss((d-0.8)/0.2));
    ctx.save();ctx.globalAlpha=alpha;
    ctx.fillStyle='rgba(165,220,255,0.92)';ctx.strokeStyle='rgba(40,90,140,0.65)';ctx.lineWidth=2.5;
    ctx.beginPath();
    ctx.moveTo(dx,dy-r*1.7);
    ctx.bezierCurveTo(dx+r*0.95,dy-r*0.2,dx+r*0.8,dy+r*0.75,dx,dy+r*0.95);
    ctx.bezierCurveTo(dx-r*0.8,dy+r*0.75,dx-r*0.95,dy-r*0.2,dx,dy-r*1.7);
    ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,0.75)';
    ctx.beginPath();ctx.ellipse(dx-r*0.32,dy+r*0.25,r*0.18,r*0.34,-0.4,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
}
