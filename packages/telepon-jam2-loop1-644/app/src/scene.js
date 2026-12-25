// TELEPON JAM 2 PAGI Part 1 (task 609) — panel sheet task-604 jadi shot ilustrasi
// bertekstur; gerak kamera/napas/gemetar fungsi waktu global (seam chunk aman).
export const W=1080,H=1920;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ss=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const lerp=(a,b,v)=>a+(b-a)*v;
// scene: [mulai, selesai, panel, zoomAwal, zoomAkhir, panX, panY]
export const SCENES=[
 [0,9,'p8',1.00,1.08,0,-18],
 [9,16,'p3',1.08,1.01,0,10],
 [16,24.4,'p6',1.00,1.05,0,-8],
 [24.4,33.4,'p3',1.00,1.045,0,-6],
 [33.4,42.4,'p2',1.00,1.07,-14,-10],
 [42.4,51.4,'p7',1.07,1.01,0,12],
 [51.4,60,'p5',1.03,1.09,0,-8],
 [60,69.4,'p4',1.07,1.01,0,8],
 [69.4,78.4,'p6',1.05,1.00,0,6],
 [78.4,86,'p2',1.10,1.20,-70,-30],
 [86,92,'p7',1.14,1.05,0,14],
];
export function sceneAt(t){for(const s of SCENES)if(t>=s[0]&&t<s[1])return s;return SCENES[SCENES.length-1]}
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
  ctx.save();ctx.shadowColor='rgba(0,0,0,0.65)';ctx.shadowBlur=46;ctx.shadowOffsetY=18;
  ctx.drawImage(fg,fx,fy,fw,fh);ctx.restore();
  // overlay per beat
  if(t>=33.4&&t<42.4)drawFootShadow(ctx,t,fx,fy,fw,fh);
  if(t>=78.4&&t<86)drawHandle(ctx,t,fx,fy,fw,fh);
  if(t>=0.5&&t<3.0)drawPhoneInset(ctx,t,imgs);
  drawCutaway(ctx,t,imgs,za,zb);
  if(t>=61.35&&t<64.9)drawSweat(ctx,t);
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
  ctx.fillStyle='#ffffff';ctx.font='800 52px sans-serif';ctx.fillText(t>=73.7?'Nomorku Sendiri':'Nomor tidak dikenal',540,134);
  ctx.restore();
}

// --- Loop1 M81 (task644): inset HP hook, cutaway crop, keringat TOK ---
function drawPhoneInset(ctx,t,imgs){
  // Inset HP 'Ibu 02:00' 0,5-3,0 dtk: crop layar HP panel6 (aset lama,
  // tanpa aset baru), bergetar halus, fade in/out. Hook visual cepat.
  const a=Math.min(ss((t-0.5)/0.25),ss((3.0-t)/0.25));
  if(a<=0)return;
  const vib=Math.sin(t*2*Math.PI*11)*2.5;
  const x=676+vib,y=158,w=332,h=452;
  ctx.save();ctx.globalAlpha=a;
  ctx.shadowColor='rgba(0,0,0,0.7)';ctx.shadowBlur=34;ctx.shadowOffsetY=14;
  ctx.fillStyle='#0a0f1e';rr(ctx,x,y,w,h,44);ctx.fill();
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.save();rr(ctx,x+10,y+10,w-20,h-20,36);ctx.clip();
  const img=imgs['p6'];
  // crop layar HP di panel6 (kira-kira x .24-.72, y .04-.66 panel)
  ctx.drawImage(img,img.width*0.24,img.height*0.04,img.width*0.48,img.height*0.62,x+10,y+10,w-20,h-20);
  ctx.restore();
  ctx.strokeStyle='rgba(255,210,63,0.85)';ctx.lineWidth=4;rr(ctx,x,y,w,h,44);ctx.stroke();
  // label Ibu + 02:00 jelas terbaca di bawah inset
  ctx.font='800 46px sans-serif';
  const label='Ibu  •  02:00',lw=ctx.measureText(label).width+64;
  ctx.fillStyle='rgba(8,6,14,0.9)';rr(ctx,x+w/2-lw/2,y+h+16,lw,76,38);ctx.fill();
  ctx.strokeStyle='rgba(255,210,63,0.6)';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#ffd23f';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(label,x+w/2,y+h+56);
  ctx.restore();
}
// cutaway crop detail per beat: [mulai,selesai,panel,cropX,cropY,cropW,cropH]
// (fraksi panel) durasi 1,2 dtk, pan berlawanan arah zoom scene utama.
const CUTAWAYS=[
 [5.0,6.2,'p8',0.52,0.00,0.48,0.46],
 [12.5,13.7,'p3',0.14,0.04,0.72,0.52],
 [20.5,21.7,'p6',0.20,0.07,0.60,0.62],
 [29.8,31.0,'p3',0.14,0.04,0.72,0.52],
 [38.5,39.7,'p2',0.58,0.64,0.42,0.36],
 [47.5,48.7,'p7',0.24,0.00,0.56,0.66],
 [56.8,58.0,'p5',0.14,0.08,0.72,0.56],
 [65.5,66.7,'p4',0.10,0.14,0.80,0.56],
 [75.2,76.4,'p6',0.20,0.07,0.60,0.62],
 [82.8,84.0,'p2',0.48,0.34,0.52,0.56],
 [89.0,90.2,'p7',0.24,0.00,0.56,0.66],
];
function drawCutaway(ctx,t,imgs,za,zb){
  for(const [a,b,p,cx,cy,cw,ch] of CUTAWAYS){
    if(t<a||t>=b)continue;
    const u=(t-a)/(b-a);
    const alpha=Math.min(ss(u/0.06),ss((1-u)/0.06)); // fade pendek anti-ghost
    const img=imgs[p];
    const w=880,h=880,x=(W-w)/2,y=300;
    ctx.save();ctx.globalAlpha=alpha;
    ctx.fillStyle='rgba(3,2,6,0.55)';ctx.fillRect(0,0,W,H);
    const sc=zb>za?1.04-0.04*ss(u):1.00+0.04*ss(u); // berlawanan arah zoom scene utama
    const dw=w*sc,dh=h*sc,dx=x-(dw-w)/2+(u-0.5)*-26,dy=y-(dh-h)/2;
    ctx.save();rr(ctx,x,y,w,h,40);ctx.clip();
    // cover-crop fraksi panel ke kotak cutaway
    const sw=img.width*cw,sh=img.height*ch;
    const k=Math.max(dw/sw,dh/sh),vw=dw/k,vh=dh/k;
    ctx.drawImage(img,img.width*cx+(sw-vw)/2,img.height*cy+(sh-vh)/2,vw,vh,dx,dy,dw,dh);
    ctx.restore();
    if(a===38.5){ // bayangan kaki di celah bawah pintu, di dalam kotak
      ctx.fillStyle='rgba(5,3,8,0.85)';
      for(const ex of [x+405,x+620]){ctx.beginPath();ctx.ellipse(ex,y+h-58,118,30,0,0,Math.PI*2);ctx.fill()}
      ctx.fillRect(x+470,y+h-210,64,160);
    }
    ctx.strokeStyle='rgba(255,210,63,0.75)';ctx.lineWidth=5;rr(ctx,x,y,w,h,40);ctx.stroke();
    ctx.restore();
    return;
  }
}
function drawSweat(ctx,t){
  // Keringat TOK: tetes statis p4 terukur layar ~(273,811) & (843,778).
  // Satu tetes meluncur per ketukan, bergantian sisi, sinkron TOK.
  ctx.save();
  const knocks=[[61.4,273,811],[62.55,843,778],[63.85,273,811]];
  for(const [k,bx,by] of knocks){
    const u=(t-k)/0.95; if(u<0||u>=1)continue;
    const x=bx+Math.sin(u*7)*5,y=by+u*190,s=1.15-u*0.3;
    ctx.globalAlpha=0.95*(1-u*u);
    ctx.fillStyle='#bfe6ff';
    ctx.beginPath();
    ctx.moveTo(x,y-34*s);
    ctx.bezierCurveTo(x+19*s,y+2*s,x+16*s,y+29*s,x,y+34*s);
    ctx.bezierCurveTo(x-16*s,y+29*s,x-19*s,y+2*s,x,y-34*s);
    ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.85)';
    ctx.beginPath();ctx.arc(x-6*s,y+9*s,5*s,0,Math.PI*2);ctx.fill();
  }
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
}
