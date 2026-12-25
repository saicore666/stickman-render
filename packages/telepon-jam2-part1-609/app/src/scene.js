// TELEPON JAM 2 PAGI Part 1 (task 609) — panel sheet task-604 jadi shot ilustrasi
// bertekstur; gerak kamera/napas/gemetar fungsi waktu global (seam chunk aman).
export const W=1080,H=1920;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ss=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const lerp=(a,b,v)=>a+(b-a)*v;
// scene: [mulai, selesai, panel, zoomAwal, zoomAkhir, panX, panY]
export const SCENES=[
 [0,9,'p8',1.00,1.08,0,-18],
 [9,16,'p3',1.01,1.07,0,-10],
 [16,24.4,'p6',1.00,1.05,0,-8],
 [24.4,33.4,'p3',1.00,1.045,0,-6],
 [33.4,42.4,'p2',1.00,1.07,-14,-10],
 [42.4,51.4,'p7',1.00,1.06,0,-12],
 [51.4,60,'p5',1.03,1.09,0,-8],
 [60,69.4,'p4',1.01,1.06,0,-8],
 [69.4,78.4,'p6',1.00,1.04,0,-6],
 [78.4,86,'p2',1.10,1.20,-70,-30],
 [86,92,'p7',1.04,1.13,0,-16],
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
