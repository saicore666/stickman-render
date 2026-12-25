import { TL } from './timeline.js';
const INK='#141414';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,p)=>a+(b-a)*p;
const seg=(t,a,b)=>{const p=clamp((t-a)/(b-a),0,1);return p*p*(3-2*p);};
const pulse=(t,a,b,c,d)=>seg(t,a,b)*(1-seg(t,c,d));
// piecewise smooth track: keys [[time,value],...]
function track(t,keys){
  if(t<=keys[0][0])return keys[0][1];
  for(let i=1;i<keys.length;i++){
    if(t<=keys[i][0]){const [t0,v0]=keys[i-1],[t1,v1]=keys[i];return lerp(v0,v1,seg(t,t0,t1));}
  }
  return keys[keys.length-1][1];
}
const track2=(t,kx,ky)=>[track(t,kx),track(t,ky)];
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function circle(c,x,y,r,fill,stroke=true){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=8;c.strokeStyle=INK;c.stroke();}}
function text(c,s,x,y,size,color='#fff',align='center',weight=900){c.font=`${weight} ${size}px Arial, sans-serif`;c.textAlign=align;c.textBaseline='middle';c.lineWidth=Math.max(4,size/9);c.strokeStyle=INK;c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y);}
function line(c,x1,y1,x2,y2,w,color){c.lineCap='round';c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
export function sceneAt(t){return TL.scenes.find(s=>t>=s.start&&t<s.end)||TL.scenes[TL.scenes.length-1];}
const STATE={
1:{time:'16.52',bat:'9%',steam:0},
2:{time:'16.00',bat:'24%',steam:3,label:'MUNDUR — 16.00'},
3:{time:'16.24',bat:'18%',steam:1.5},
4:{time:'16.41',bat:'12%',steam:0.7},
5:{time:'16.52',bat:'9%',steam:0,label:'SEKARANG — 16.52'},
6:{time:'16.55',bat:'8%',steam:0},
7:{time:'16.55',bat:'dicas',steam:0},
};
function mouthShape(who,t){
  const f=clamp(Math.floor(t*30),0,TL.frames-1);
  const code={Raka:'R',Bimo:'B',BuSari:'S'}[who];
  if(TL.speaker[f]===code)return +TL.mouth[f];
  // Raka pendengar kaget S6: O berubah/settle/menutup, tidak membeku
  if(who==='Raka'&&t>=51.42&&t<52.45)return t<51.95?3:(t<52.2?1:0);
  return 0;
}
function drawClock(c,x,y,r,time){
  circle(c,x,y,r,'#FFF8E1');const [h,m]=time.split('.').map(Number);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;line(c,x+Math.sin(a)*(r-12),y-Math.cos(a)*(r-12),x+Math.sin(a)*(r-26),y-Math.cos(a)*(r-26),6,INK);}
  const ha=((h%12)+m/60)*Math.PI/6,ma=m*Math.PI/30;
  line(c,x,y,x+Math.sin(ha)*r*0.52,y-Math.cos(ha)*r*0.52,13,INK);
  line(c,x,y,x+Math.sin(ma)*r*0.78,y-Math.cos(ma)*r*0.78,9,INK);
  circle(c,x,y,10,'#D62828',false);
}
function drawBG(c,t,st,sc){
  c.fillStyle='#0F766E';c.fillRect(0,0,1080,760);
  c.fillStyle='#FFF3D6';c.fillRect(0,760,1080,690);
  c.fillStyle='#A66A3F';c.fillRect(0,1450,1080,470);
  c.strokeStyle='rgba(20,20,20,.12)';c.lineWidth=3;
  for(let x=0;x<1080;x+=90){c.beginPath();c.moveTo(x,760);c.lineTo(x,1450);c.stroke();}
  // sign
  rr(c,60,320,290,150,18);c.fillStyle='#7C2D12';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();
  text(c,'WARUNG',205,372,52,'#FFD500');text(c,'KOPI',205,430,52,'#fff');
  // kalender blur (tanpa nama hari/tanggal terbaca)
  rr(c,60,500,120,150,10);c.fillStyle='#E5E7EB';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();
  c.fillStyle='rgba(107,114,128,.55)';
  for(let i=0;i<4;i++)c.fillRect(78,528+i*28,84,13);
  drawClock(c,520,425,100,st.time);
  // shelf + cups
  c.fillStyle='#784828';c.fillRect(210,560,230,16);
  [240,310,380].forEach((x,i)=>{rr(c,x,508,48,52,8);c.fillStyle=['#fff','#FCA5A5','#93C5FD'][i];c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();});
  // menu
  rr(c,660,320,180,180,14);c.fillStyle='#1F2937';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();
  text(c,'MENU',750,360,34,'#FFD500');text(c,'Kopi 8rb',750,415,30,'#fff');text(c,'Teh 5rb',750,462,30,'#fff');
  // pintu kanan; terbuka saat entrance/motor
  // pintu berayun >=4 frame (bukan snap 1 frame) di semua beat entrance
  const doorP=Math.max(pulse(t,6.4,6.65,8.35,8.6),pulse(t,18.15,18.4,19.05,19.3),
    pulse(t,23.0,23.25,23.85,24.097),pulse(t,28.55,28.8,32.05,32.3),pulse(t,48.6,48.85,49.95,50.2));
  rr(c,880,320,170,880,10);c.fillStyle='#92400E';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
  if(doorP>0){c.save();c.globalAlpha=doorP;rr(c,880,320,170,880,10);c.fillStyle='#FDE68A';c.fill();c.restore();}
  const doorW=lerp(170,52,doorP);
  rr(c,880,320,doorW,880,8);c.fillStyle='#B45309';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
  if(doorP<0.5){c.save();c.globalAlpha=1-doorP*2;rr(c,905,365,120,300,8);c.fillStyle='#92400E';c.fill();c.stroke();circle(c,1012,760,14,'#FFD500');c.restore();}
  if(sc.id!==1)text(c,'BUKA',965,282,36,'#FFD500');
  // lampu gantung
  line(c,520,0,520,110,6,INK);
  c.beginPath();c.moveTo(445,200);c.lineTo(595,200);c.lineTo(545,110);c.lineTo(495,110);c.closePath();c.fillStyle='#F59E0B';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();
  circle(c,520,215,24,'#FFF3B0',false);
}
// ---------- karakter ----------
function drawCharacter(c,who,p,t){
  const s=p.scale||1, headY=p.headY, x=p.x;
  const skin=who==='Bimo'?'#C68642':'#F2C49B';
  const shirt=who==='Raka'?'#F59E0B':who==='Bimo'?'#14B8A6':'#9333EA';
  const pants=who==='Raka'?'#1E2952':'#1F2937'; // celana gelap: terbaca di dinding krem
  const walk=p.walk||0; // 0 diam, >0 fase langkah
  const amp=p.walkAmp!==undefined?p.walkAmp:(walk?1:0);
  const bob=lerp(Math.sin(t*1.6+(who==='Bimo'?2:who==='BuSari'?4:0))*3,Math.abs(Math.sin(walk))*10,amp)*(1-(p.still||0));
  const hy=headY-bob, lean=p.lean||0;
  const sit=p.sit!==undefined?p.sit:(p.seated?1:0);
  const torsoTop=hy+105*s, torsoBot=lerp(hy+520*s,1235,sit);
  const shY=torsoTop+55*s, shL=[x-128*s+lean,shY], shR=[x+128*s+lean,shY];
  // kaki
  {
    if(sit<1){c.save();c.globalAlpha=0.20*(1-sit);c.fillStyle='#000';
      c.beginPath();c.ellipse(x,1434,155*s,16,0,0,7);c.fill();c.restore();} // bayangan kontak: sepatu menapak
    const sw=lerp((16+44*(p.stepPose||0))*s,Math.sin(walk)*46*s,amp);
    const heel=16*(p.stepPose||0)*(1-amp);
    const liftL=amp*Math.max(0,Math.sin(walk))*20*s;
    const liftR=amp*Math.max(0,-Math.sin(walk))*20*s;
    const hipY=lerp(torsoBot-30,1210,sit), kneeY=lerp(1290,1245,sit);
    const spread=(p.legSpread||62)*s;
    const footLX=lerp(x-spread-sw,x-150*s,sit), footRX=lerp(x+spread+sw,x+150*s,sit);
    const kneeLX=lerp(x-spread-sw*0.5,x-150*s,sit), kneeRX=lerp(x+spread+sw*0.5,x+150*s,sit);
    const footLY=lerp(1408-liftL,1408,sit), footRY=lerp(1408-liftR-heel,1408,sit);
    line(c,x-62*s,hipY,kneeLX,kneeY,74*s,pants);
    line(c,x+62*s,hipY,kneeRX,kneeY,74*s,pants);
    line(c,kneeLX,kneeY,footLX,footLY,66*s,pants);
    line(c,kneeRX,kneeY,footRX,footRY,66*s,pants);
    rr(c,footLX-52*s,footLY-16,104*s,34*s,14);c.fillStyle='#fff';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();
    rr(c,footRX-52*s,footRY-16,104*s,34*s,14);c.fill();c.stroke();
    if(sit<1){c.save();c.globalAlpha=1-sit;c.fillStyle='#DC2626';
      c.fillRect(footLX-52*s,footLY+6,104*s,12);c.fillRect(footRX-52*s,footRY+6,104*s,12);c.restore();}
  }
  // torso
  c.save();c.translate(x+lean,torsoTop);c.rotate((p.tilt||0)*0.35);
  rr(c,-145*s,0,290*s,torsoBot-torsoTop,64*s);c.fillStyle=shirt;c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
  if(who==='Raka'){rr(c,-82*s,torsoBot-torsoTop-190*s,164*s,118*s,24);c.fillStyle='#D97706';c.fill();c.stroke();
    line(c,-34*s,16*s,-34*s,120*s,9,'#fff');line(c,34*s,16*s,34*s,120*s,9,'#fff');}
  if(who==='BuSari'){rr(c,-102*s,26*s,204*s,torsoBot-torsoTop-26*s,38);c.fillStyle='#16A34A';c.fill();c.stroke();
    rr(c,-58*s,torsoBot-torsoTop-180*s,116*s,108*s,16);c.fillStyle='#15803D';c.fill();c.stroke();}
  c.restore();
  // lengan: bahu -> siku -> tangan (target absolut)
  const arm=(sh,hand,side)=>{
    const elbow=[(sh[0]+hand[0])/2+side*54*s,Math.max(sh[1],hand[1])+66*s];
    line(c,sh[0],sh[1],elbow[0],elbow[1],60*s,shirt);
    line(c,elbow[0],elbow[1],hand[0],hand[1],52*s,shirt);
    circle(c,hand[0],hand[1],33*s,skin);
    if(side===1&&p.fingers)for(let i=0;i<p.fingers;i++)line(c,hand[0]+(-24+i*24)*s,hand[1]-20*s,hand[0]+(-27+i*27)*s,hand[1]-66*s,15*s,skin);
    if(side===1&&p.pointR)line(c,hand[0],hand[1]-18*s,hand[0]-42*s,hand[1]-78*s,16*s,skin);
    if(side===-1&&p.palmL){const q=p.palmL;for(let i=0;i<4;i++){line(c,hand[0]+(-24+i*16)*s,hand[1]-22*s,hand[0]+(-27+i*18)*s,hand[1]-(22+40*q)*s,19*s,INK);line(c,hand[0]+(-24+i*16)*s,hand[1]-22*s,hand[0]+(-27+i*18)*s,hand[1]-(22+40*q)*s,13*s,skin);}}
    if(side===1&&p.palmR)for(let i=0;i<4;i++)line(c,hand[0]+(-24+i*16)*s,hand[1]-22*s,hand[0]+(-27+i*18)*s,hand[1]-62*s,13*s,skin);
    if(side===-1&&p.pointL){const q=p.pointL;line(c,hand[0],hand[1],hand[0]-30*q*s,hand[1]-46*q*s,21*s,INK);line(c,hand[0],hand[1],hand[0]-30*q*s,hand[1]-46*q*s,15*s,skin);}
  };
  arm(shL,p.handL,-1);arm(shR,p.handR,1);
  if(p.point){line(c,p.handR[0],p.handR[1],p.handR[0]-38*s,p.handR[1]-62*s,34*s,INK);
    line(c,p.handR[0],p.handR[1],p.handR[0]-38*s,p.handR[1]-62*s,24*s,skin);}
  if(p.palm){c.beginPath();c.ellipse(p.handR[0],p.handR[1],24*s,42*s,0.3,0,7);
    c.fillStyle=skin;c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();}
  if(p.finger>0){const fl=72*s*p.finger;
    line(c,p.handR[0],p.handR[1]-24*s,p.handR[0]+8*s,p.handR[1]-24*s-fl,26*s,INK);
    line(c,p.handR[0],p.handR[1]-24*s,p.handR[0]+8*s,p.handR[1]-24*s-fl,18*s,skin);
    circle(c,p.handR[0]+8*s,p.handR[1]-28*s-fl,13*s,skin);}
  // kepala (tilt + look)
  const look=p.look||0, lookY=p.lookY||0;
  c.save();c.translate(x+lean+(p.look||0)*14*s,hy);c.rotate((p.tilt||0)+(p.look||0)*0.17);
  circle(c,-142*s,12*s,29*s,skin);circle(c,142*s,12*s,29*s,skin);
  circle(c,0,0,140*s,skin);
  const fx=look*28*s, fy=lookY*16*s;
  // rambut/topi/helm
  if(who==='Raka'){c.fillStyle='#111827';c.beginPath();
    for(let i=0;i<7;i++){const hx=-128*s+i*42*s;c.moveTo(hx,-92*s);c.lineTo(hx+22*s,-188*s-(i%2)*26*s);c.lineTo(hx+44*s,-88*s);}
    c.closePath();c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();}
  if(who==='BuSari'){circle(c,0,-158*s,56*s,'#9CA3AF');
    c.fillStyle='#4B5563';c.beginPath();c.arc(0,-38*s,142*s,Math.PI*1.03,Math.PI*1.97);
    c.lineTo(108*s,-92*s);c.quadraticCurveTo(0,-148*s,-108*s,-92*s);c.closePath();c.fill();}
  if(who==='Bimo'&&p.cap){ // topi merah terbalik, brim belakang kiri
    c.fillStyle='#DC2626';c.beginPath();c.arc(0,-46*s,143*s,Math.PI,0);c.closePath();c.fill();
    c.lineWidth=8;c.strokeStyle=INK;c.stroke();
    rr(c,-148*s,-80*s,64*s,32*s,15);c.fill();c.stroke();circle(c,0,-186*s,22*s,'#991B1B');}
  if(who==='Bimo'&&p.helmetOn){
    c.beginPath();c.arc(0,-18*s,152*s,Math.PI*0.98,Math.PI*2.02);c.lineTo(152*s,34*s);c.lineTo(-152*s,34*s);c.closePath();
    c.fillStyle='#2563EB';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
    rr(c,-128*s,-96*s,256*s,66*s,30);c.fillStyle='#BAE6FD';c.fill();c.lineWidth=7;c.stroke();}
  // pipi
  c.save();c.beginPath();c.arc(0,0,138*s,0,7);c.clip();
  c.fillStyle='rgba(252,165,165,.7)';
  c.beginPath();c.ellipse(fx-78*s,fy+44*s,27*s,15*s,0,0,7);c.fill();
  c.beginPath();c.ellipse(fx+78*s,fy+44*s,27*s,15*s,0,0,7);c.fill();c.restore();
  // mata
  const eyeY=fy-6*s, expr=p.expr||'santai';
  const blink=((t*0.9+0.5+(who==='Bimo'?0.45:who==='BuSari'?0.9:0))%3.3)<0.12;
  if(expr==='kaget'||expr==='bengong'){
    circle(c,fx-54*s,eyeY,26*s,'#fff');circle(c,fx+54*s,eyeY,26*s,'#fff');
    circle(c,fx-54*s+look*10*s,eyeY+lookY*6*s,11*s,INK,false);
    circle(c,fx+54*s+look*10*s,eyeY+lookY*6*s,11*s,INK,false);
  }else if(blink){
    c.lineWidth=9;c.strokeStyle=INK;c.lineCap='round';c.beginPath();
    c.moveTo(fx-82*s,eyeY);c.lineTo(fx-26*s,eyeY);c.moveTo(fx+26*s,eyeY);c.lineTo(fx+82*s,eyeY);c.stroke();
  }else{
    c.fillStyle=INK;
    c.beginPath();c.ellipse(fx-54*s+look*12*s,eyeY+lookY*7*s,14*s,(expr==='malu'?9:23)*s,0,0,7);c.fill();
    c.beginPath();c.ellipse(fx+54*s+look*12*s,eyeY+lookY*7*s,14*s,(expr==='malu'?9:23)*s,0,0,7);c.fill();
    circle(c,fx-48*s+look*12*s,eyeY-8*s,5*s,'#fff',false);
    circle(c,fx+60*s+look*12*s,eyeY-8*s,5*s,'#fff',false);
  }
  // alis
  c.lineWidth=11;c.strokeStyle=INK;c.lineCap='round';c.beginPath();
  if(expr==='kesal'){c.moveTo(fx-88*s,eyeY-58*s);c.lineTo(fx-24*s,eyeY-34*s);c.moveTo(fx+88*s,eyeY-58*s);c.lineTo(fx+24*s,eyeY-34*s);}
  else if(expr==='kaget'||expr==='bengong'){c.moveTo(fx-86*s,eyeY-66*s);c.quadraticCurveTo(fx-54*s,eyeY-84*s,fx-22*s,eyeY-66*s);c.moveTo(fx+22*s,eyeY-66*s);c.quadraticCurveTo(fx+54*s,eyeY-84*s,fx+86*s,eyeY-66*s);}
  else if(expr==='malu'||expr==='bosan'){c.moveTo(fx-86*s,eyeY-44*s);c.lineTo(fx-24*s,eyeY-52*s);c.moveTo(fx+24*s,eyeY-52*s);c.lineTo(fx+86*s,eyeY-44*s);}
  else{c.moveTo(fx-86*s,eyeY-54*s);c.quadraticCurveTo(fx-54*s,eyeY-68*s,fx-22*s,eyeY-54*s);c.moveTo(fx+22*s,eyeY-54*s);c.quadraticCurveTo(fx+54*s,eyeY-68*s,fx+86*s,eyeY-54*s);}
  c.stroke();
  if(who==='BuSari'){c.lineWidth=7;c.beginPath();c.arc(fx-54*s,eyeY,46*s,0,7);c.stroke();
    c.beginPath();c.arc(fx+54*s,eyeY,46*s,0,7);c.stroke();
    c.beginPath();c.moveTo(fx-8*s,eyeY);c.lineTo(fx+8*s,eyeY);c.stroke();}
  // hidung
  c.lineWidth=6;c.beginPath();c.moveTo(fx+4*s,fy+20*s);c.quadraticCurveTo(fx+15*s,fy+40*s,fx+2*s,fy+50*s);c.stroke();
  // mulut M0 tutup / M1 kecil / M2 lebar+gigi / M3 O kaget
  const my=fy+86*s, m=p.mouth||0;
  if(m===0){c.lineWidth=10;c.strokeStyle=INK;c.lineCap='round';c.beginPath();
    if(expr==='kesal'||expr==='bosan'){c.moveTo(fx-34*s,my);c.quadraticCurveTo(fx,my+4*s,fx+34*s,my);}
    else if(expr==='malu'){c.moveTo(fx-30*s,my+8*s);c.quadraticCurveTo(fx,my-4*s,fx+30*s,my+8*s);}
    else{c.moveTo(fx-34*s,my-6*s);c.quadraticCurveTo(fx,my+26*s,fx+34*s,my-6*s);}
    c.stroke();}
  else if(m===1){c.beginPath();c.ellipse(fx,my,31*s,15*s,0,0,7);c.fillStyle='#7F1D1D';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();}
  else if(m===2){c.beginPath();c.ellipse(fx,my,42*s,26*s,0,0,7);c.fillStyle='#7F1D1D';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();
    c.fillStyle='#fff';rr(c,fx-36*s,my-26*s,72*s,13*s,5);c.fill();
    c.fillStyle='#FCA5A5';c.beginPath();c.ellipse(fx,my+15*s,23*s,9*s,0,0,7);c.fill();}
  else{c.beginPath();c.ellipse(fx,my,20*s,28*s,0,0,7);c.fillStyle='#7F1D1D';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();}
  c.restore();
}
// ---------- properti ----------
function drawBag(c,x,y,w,h){ // tas cokelat utuh, tanpa label
  c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(x+w/2,y+h+8,w*0.52,14,0,0,7);c.fill();
  rr(c,x,y,w,h,26);c.fillStyle='#92400E';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();
  rr(c,x,y,w,h*0.42,26);c.fillStyle='#B45309';c.fill();c.stroke();
  rr(c,x+w/2-26,y+h*0.34,52,44,10);c.fillStyle='#F59E0B';c.fill();c.stroke();
}
function drawHelmet(c,x,y,w,h){ // helm biru utuh bbox x,y,w,h
  c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(x+w/2,y+h+6,w*0.52,13,0,0,7);c.fill();
  c.beginPath();c.arc(x+w/2,y+h*0.62,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();
  c.fillStyle='#2563EB';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();
  rr(c,x+16,y+h*0.30,w-32,h*0.30,26);c.fillStyle='#BAE6FD';c.fill();c.lineWidth=7;c.stroke();
  c.fillStyle='#fff';c.fillRect(x+w/2-14,y+8,28,h*0.34);c.fillStyle='#1D4ED8';c.fillRect(x,y+h-20,w,20);c.strokeRect(x,y+h-20,w,20);
}
function drawTray(c,x,y){ // nampan kosong dijulurkan x560-760 y1000-1060
  rr(c,x,y,200,34,12);c.fillStyle='#9CA3AF';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();
  rr(c,x+14,y-14,172,16,8);c.fillStyle='#D1D5DB';c.fill();c.stroke();
  // lap saja, tanpa cangkir
  rr(c,x+128,y-20,52,12,6);c.fillStyle='#fff';c.fill();c.lineWidth=5;c.stroke();
}
function drawMotorPanel(c,t){
  const alpha=(t>=28.55&&t<32.3)?1:0; if(alpha<=0)return;
  c.save();c.globalAlpha=alpha;
  // panel pintu terbuka penuh x620-1016 y500-1180
  rr(c,620,500,396,680,16);c.fillStyle='#BAE6FD';c.fill();c.lineWidth=10;c.strokeStyle=INK;c.stroke();
  c.save();rr(c,620,500,396,680,16);c.clip();
  c.fillStyle='#FDE68A';c.fillRect(620,500,396,300);
  c.fillStyle='#6B7280';c.fillRect(620,1010,396,170);
  c.fillStyle='#fff';for(let i=0;i<4;i++)c.fillRect(645+i*100,1088,58,10);
  // motor masuk 28.6-29.43 berhenti, keluar 31.55-32.45
  const mx=track(t,[[28.55,1280],[29.43,835],[31.55,835],[32.3,1280]]);
  const my=1010;
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(mx,1122,185,16,0,0,7);c.fill();
  // roda Ø110 menapak y1120
  [-100,100].forEach(dx=>{circle(c,mx+dx,1065,55,'#1F2937');circle(c,mx+dx,1065,24,'#D1D5DB');});
  // bodi motor profil
  c.lineCap='round';
  line(c,mx-100,1065,mx-30,950,30,'#374151');
  line(c,mx+100,1065,mx+62,930,28,'#374151');
  rr(c,mx-118,905,190,52,24);c.fillStyle='#111827';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke(); // jok
  rr(c,mx-70,950,150,86,30);c.fillStyle='#4B5563';c.fill();c.stroke(); // tangki/bodi abu
  line(c,mx+62,930,mx+92,862,20,'#111827'); // setang
  line(c,mx+92,862,mx+128,838,12,'#111827');
  circle(c,mx+138,832,17,'#E5E7EB'); // spion
  circle(c,mx+96,918,26,'#FEF08A'); // lampu
  line(c,mx-118,1010,mx-168,1042,24,'#9CA3AF'); // knalpot
  rr(c,mx+108,980,44,58,8);c.fillStyle='#E5E7EB';c.fill();c.lineWidth=5;c.stroke(); // plat buram
  c.fillStyle='rgba(107,114,128,.7)';c.fillRect(mx+116,996,28,10);c.fillRect(mx+116,1014,28,10);
  // pengendara ABU (bukan Bimo): jaket+helm abu, kaki turun
  line(c,mx-20,930,mx+2,1100,44,'#6B7280'); // kaki turun menapak
  rr(c,mx-24,1092,64,26,10);c.fillStyle='#111827';c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();
  c.save();c.translate(mx-38,842);c.rotate(0.10);
  rr(c,-72,-30,144,190,48);c.fillStyle='#6B7280';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();
  c.restore();
  line(c,mx+6,852,mx+88,868,40,'#6B7280'); // lengan ke setang
  circle(c,mx+90,868,24,'#C68642');
  circle(c,mx-42,742,72,'#9CA3AF'); // helm abu
  rr(c,mx-104,712,124,42,20);c.fillStyle='#374151';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke(); // visor gelap
  c.restore();c.restore();
}
function drawTable(c,t,st,sc){
  const phoneHeld=t>=2.85&&t<4.55;
  // kursi kanan terdorong masuk S7
  
  rr(c,70,1188,940,82,18);c.fillStyle='#784828';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
  c.fillStyle='#5B3418';c.fillRect(140,1270,54,180);c.fillRect(886,1270,54,180);
  // satu cangkir Raka saja; S2 muncul sesudah pesan
  const cupVisible=t<6.445||t>13.8;
  if(cupVisible){
    const cupX=372, steam=st.steam, s3=t>=18.2&&t<24.097;
    const cupA=sc.id===2?seg(t,13.8,14.05):1;
    c.save();c.globalAlpha=cupA;
    if(steam>0){const n=Math.max(1,Math.round(steam));
      c.strokeStyle=s3?'rgba(255,255,255,.55)':steam<1?'rgba(255,255,255,.45)':'rgba(255,255,255,.92)';c.lineCap='round';
      for(let i=0;i<n;i++){const x=s3?cupX-18+i*36:cupX-(n-1)*20+i*40,ph=Math.sin(t*3+i*2)*9;
        c.lineWidth=(s3||steam<1)?5:7;c.beginPath();c.moveTo(x,s3?1088:1082);
        if(s3)c.bezierCurveTo(x-10+ph,1068,x+12-ph,1052,x+ph,1040);
        else c.bezierCurveTo(x-16+ph,1052,x+18-ph,1032,x+ph,1008);
        c.stroke();}}
    rr(c,cupX-78,1096,156,92,20);c.fillStyle='#fff';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();
    c.beginPath();c.arc(cupX+92,1142,35,-1.2,1.2);c.lineWidth=13;c.stroke();
    c.fillStyle='#3B2314';c.beginPath();c.ellipse(cupX,1104,67,15,0,0,7);c.fill();
    text(c,steam>0?'KOPI':'DINGIN',cupX,1152,28,steam>0?'#92400E':'#2563EB');
    c.restore();
  }
  // HP di meja: jam = jam dinding, baterai per scene (tanpa nama hari)
  const bat=(sc.id===5&&t>=44.8)?'8%':st.bat;
  if(!phoneHeld){rr(c,452,1052,138,136,18);c.fillStyle='#111827';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();
  rr(c,464,1066,114,108,10);c.fillStyle='#E0F2FE';c.fill();
  text(c,st.time,521,1108,38,'#111827');
  text(c,bat==='dicas'?'dicas':'bat '+bat,521,1152,25,'#DC2626');}
}
function drawPhoneInsert(c,t,sc){
  let p=0,shrink=1;
  if(sc.id===2){p=seg(t,8.45,8.85)*(1-seg(t,11.95,12.50));}
  else if(t>=32.55&&t<51.12){p=seg(t,32.8,33.3)*(1-seg(t,48.35,48.6));
    shrink=1-0.38*seg(t,48.35,48.6);}
  if(p<=0)return;
  const w=406*shrink,h=430*shrink,x=610+(406-w)/2,y=680+(430-h);
  c.save();c.globalAlpha=p;
  rr(c,x,y,w,h,34*shrink);c.fillStyle='#111827';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
  rr(c,x+18*shrink,y+18*shrink,w-36*shrink,h-36*shrink,24);c.fillStyle='#DCFCE7';c.fill();
  text(c,'Bimo',x+w/2,y+58*shrink,40*shrink,'#14532D');
  rr(c,x+40*shrink,y+100*shrink,w-108*shrink,300*shrink,24);c.fillStyle='#fff';c.fill();c.lineWidth=5;c.strokeStyle='#9CA3AF';c.stroke();
  const fs=43*shrink,cx=x+w/2-16*shrink;
  if(sc.id===2){
    rr(c,x+40*shrink,y+86*shrink,292*shrink,56*shrink,18);c.fillStyle='#FDE68A';c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke();
    text(c,'notif lain',x+186*shrink,y+115*shrink,32*shrink,'#92400E');
    text(c,'…jam empat,',cx,y+192*shrink,fs,'#111827');
    text(c,'warung biasa,',cx,y+252*shrink,fs,'#111827');
    text(c,'jangan telat',cx,y+312*shrink,fs,'#111827');
  }else{
    const reveal=t>=1284/30;
    const scroll=(t>39.44&&t<41.8)?Math.sin((t-39.44)*4.6)*10*shrink*(1-seg(t,41.45,41.8)):0;
    if(reveal){rr(c,x+40*shrink,y+100*shrink,w-108*shrink,84*shrink,18);c.fillStyle='#FFD500';c.fill();}
    text(c,reveal?'BESOK':'••••••',cx,y+144*shrink+scroll,56*shrink,reveal?'#B91C1C':'#6B7280');
    if(t>=35.65&&t<41.25){rr(c,x+52*shrink,y+352*shrink,250*shrink,44*shrink,20);c.fillStyle='#E5E7EB';c.fill();c.lineWidth=4;c.strokeStyle='#9CA3AF';c.stroke();
      text(c,t<37.89?'mengetik…':'',x+177*shrink,y+375*shrink,30*shrink,'#6B7280');}
    text(c,'jam empat,',cx,y+216*shrink+scroll,fs,'#111827');
    text(c,'warung biasa,',cx,y+276*shrink+scroll,fs,'#111827');
    text(c,'jangan telat.',cx,y+336*shrink+scroll,40*shrink,'#111827');
  }
  c.restore();
}
function drawCaption(c,t){
  const cap=TL.captions.find(x=>t>=x.start&&t<x.end);if(!cap)return;
  rr(c,64,1450,952,270,34);c.fillStyle='rgba(10,10,14,.90)';c.fill();c.lineWidth=6;c.strokeStyle='rgba(255,255,255,.35)';c.stroke();
  const label={Raka:'RAKA',Bimo:'BIMO',BuSari:'BU SARI'}[cap.speaker];
  text(c,label,104,1496,32,'#93C5FD','left');
  // wrap maks 2 baris, lebar <=880 @64px
  const words=cap.text.split(' ');
  c.font='900 64px Arial, sans-serif';
  const ww=words.map(w=>c.measureText(w).width);
  const lines=[];let cur=[],curW=0;
  const wrapW=['Chatnya jelas: jam empat,','warung biasa, jangan telat.','Kubaca chatnya dari atas,','Warung biasa. Jangan telat.','Aku yang kepagian, sehari.'].includes(cap.text)?560:880;
  words.forEach((w,i)=>{
    const add=(cur.length?26:0)+ww[i];
    if(cur.length&&curW+add>wrapW){lines.push(cur);cur=[];curW=0;}
    cur.push(i);curW+=(cur.length>1?26:0)+ww[i];
  });
  if(cur.length)lines.push(cur);
  const prog=(t-cap.start)/(cap.end-cap.start);
  const active=Math.min(words.length-1,Math.floor(prog*words.length));
  lines.slice(0,2).forEach((idxs,li)=>{
    const total=idxs.reduce((a,i)=>a+ww[i],0)+26*(idxs.length-1);
    let x=540-total/2;const y=lines.length>1?(li===0?1572:1656):1614;
    idxs.forEach(i=>{
      text(c,words[i],x+ww[i]/2,y,64,i===active?'#FFD500':'#fff');
      x+=ww[i]+26;
    });
  });
}
// ---------- koreografi ----------
function poseRaka(t){
  const geleng=(a,b)=>Math.sin(clamp((t-a)/(b-a),0,1)*Math.PI*4)*0.09*pulse(t,a,a+0.08,b-0.08,b);
  let p={x:400,headY:705,scale:1,look:0,lookY:0,tilt:0,lean:0,expr:'kesal',seated:false,walk:0,
    handL:[215,1130],handR:[590,1130],mouth:mouthShape('Raka',t)};
  if(t<6.445){ // S1 hook
    p.x=track(t,[[0,400],[4.55,400],[6.14,452]]);
    p.look=track(t,[[0,0.25],[0.31,0.55],[1.57,0.55],[1.9,-0.35],[2.62,-0.35],[2.96,-0.7],[4.4,-0.7],[4.75,0.85],[6.14,0.85]]);
    p.lookY=track(t,[[0,-0.4],[1.57,-0.7],[1.9,0.75],[2.62,0.75],[2.96,0.65],[4.4,0.65],[4.75,0],[6.14,0]]);
    p.handR=track2(t,[[0,590],[0.55,620],[1.62,620],[2.05,380],[2.62,380],[2.96,590],[4.35,590],[4.75,648],[5.35,648],[6.14,600]],
                      [[0,1130],[0.55,560],[1.62,560],[2.05,1062],[2.62,1062],[2.96,1130],[4.35,1130],[4.75,945],[5.35,945],[6.14,1130]]);
    p.handL=track2(t,[[0,215],[2.62,215],[2.85,521],[3.15,252],[4.32,252],[4.55,521],[4.8,215]],
                      [[0,1130],[2.62,1130],[2.85,1178],[3.15,985],[4.32,985],[4.55,1178],[4.8,1130]]);
    p.lean=track(t,[[4.35,0],[4.75,18],[6.14,18]]); p.point=t>=0.4&&t<1.62; p.palm=t>=4.6&&t<5.35;
    p.tilt=geleng(2.62,2.96);
    p.walk=(t>5.35&&t<6.14)?(t-5.35)*9:0;
    p.expr='kesal';
  }else if(t<18.906){ // S2 masuk -> pesan -> duduk
    const walking=t<8.5;
    p.x=track(t,[[6.445,955],[8.5,430],[12.6,415],[13.83,375],[15.16,350],[18.9,345]]);
    p.headY=track(t,[[6.445,700],[13.83,705],[15.16,762],[18.9,762]]);
    p.seated=t>=14.6; p.sit=seg(t,13.9,14.6);
    p.walk=walking?(t-6.445)*8.5:0;
    p.look=track(t,[[6.445,-0.6],[7.55,-0.15],[8.05,-0.15],[8.9,0.8],[11.9,0.8],[12.6,0.85],[13.83,0.5],[15.75,0],[16.70,0],[16.95,0.85],[18.9,0.85]]);
    p.lookY=track(t,[[6.445,-0.3],[7.55,-0.5],[8.05,-0.5],[9.7,0.45],[12.6,0],[15.75,-0.15],[16.76,0],[18.9,0]]);
    p.handR=track2(t,[[6.445,760],[7.55,660],[8.05,660],[8.9,660],[11.9,660],[12.6,655],[13.8,655],[15.16,545],[15.75,430],[16.76,545],[18.9,545]],
                      [[6.445,1130],[7.55,470],[8.05,470],[8.9,1010],[11.9,1010],[12.6,845],[13.8,845],[15.16,1135],[15.75,985],[16.76,1135],[18.9,1135]]);
    p.handL=track2(t,[[6.445,790],[8.5,245],[15.16,175],[18.9,175]],[[6.445,1130],[8.5,1130],[15.16,1135],[18.9,1135]]);
    if(walking){p.handL[0]+=Math.sin(p.walk)*36;p.handL[1]+=Math.abs(Math.cos(p.walk))*14;}
    p.finger=seg(t,12.35,12.65)*(1-seg(t,13.7,13.83));
    p.headY+=track(t,[[15.75,0],[15.95,20],[16.2,0],[16.45,20],[16.7,0]]); p.tilt=0;
    p.expr=t<15.75?'lega':'lega';
  }else if(t<24.097){ // S3
    p.x=345;p.headY=762;p.seated=true;p.expr='bosan';
    p.look=track(t,[[18.9,0.85],[19.2,0.8],[22.0,0.8],[22.35,1.0],[24.09,1.0]]);
    p.lean=track(t,[[18.9,0],[22.0,0],[22.35,20],[24.09,20]]);
    p.handR=track2(t,[[18.9,545],[20.95,545],[21.25,610],[22.14,610],[22.6,545],[24.09,545]],
                      [[18.9,1135],[20.95,1135],[21.25,950],[22.14,950],[22.6,1135],[24.09,1135]]);
    p.palmR=t>=21.09&&t<22.14;
    p.handL=[175,1135];
    p.tilt=geleng(21.09,22.0);
  }else if(t<32.552){ // S4 hitung jari -> menoleh motor -> kecewa
    p.x=345;p.seated=true;p.expr='bosan';
    p.headY=track(t,[[24.1,762],[30.89,762],[31.14,784],[32.55,784]]);
    p.lean=track(t,[[29.74,0],[30.04,26],[30.89,26],[31.14,0],[32.55,0]]);
    p.look=track(t,[[24.1,0.25],[26.56,0.25],[26.94,0.1],[28.4,0.35],[29.66,0.35],[29.96,0.95],[30.56,0.95],[30.89,0.35],[32.55,0.2]]);
    p.lookY=track(t,[[24.1,0.35],[26.56,0.35],[28.4,0],[30.89,0],[31.14,0.55],[32.55,0.55]]);
    // hitung jari: tangan kanan naik 3 tahap
    p.handR=track2(t,[[24.1,545],[24.9,560],[25.93,560],[26.23,575],[26.45,590],[26.94,545],[29.85,545],[30.15,600],[30.89,600],[31.14,545]],
                      [[24.1,1135],[24.9,900],[25.93,880],[26.23,845],[26.45,810],[26.94,1135],[29.85,1135],[30.15,1040],[30.89,1040],[31.14,1135]]);
    p.fingers=t<25.93?0:t<26.23?1:t<26.45?2:t<26.94?3:0;
    p.handL=[175,1135];
    p.tilt=geleng(26.94,28.07)+geleng(30.89,31.55);
  }else if(t<51.12){ // S5: duduk -> BERDIRI (34,53) samping meja -> ketik/meraih -> freeze -> scan -> reveal
    p.x=track(t,[[32.55,345],[34.53,345],[35.49,320],[41.8,320],[42.83,320],[44.3,325],[51.12,320]]);
    p.headY=track(t,[[32.55,784],[34.53,784],[35.49,645],[41.8,645],[42.83,645],[43.05,628],[44.3,655],[50.83,655],[51.12,660]]);
    p.sit=1-seg(t,34.53,35.49); p.seated=t<34.53; p.legSpread=95;
    p.walk=(t>=34.53&&t<35.65)?(t-34.53)*7:0;
    p.walkAmp=pulse(t,34.53,34.75,35.3,35.65); // satu langkah geser saat berdiri
    p.expr=t<42.802?'kesal':(t<44.3?'kaget':'malu');
    if(t>=48.7)p.expr='bengong';
    const typing=t>=35.65&&t<37.89, scroll=t>=39.44&&t<41.8;
    const thumb=typing?Math.sin(t*14)*20*(1-seg(t,37.6,37.89)):0;
    const swipe=scroll?Math.sin((t-39.44)*4.6)*46*(1-seg(t,41.45,41.8)):0;
    p.handL=track2(t,[[32.55,175],[34.53,205],[35.49,430],[35.65,520],[41.8,520],[42.83,520],[44.3,205],[51.12,205]],
                      [[32.55,1135],[34.53,1145],[35.49,1085],[35.65,1052],[41.8,1052],[42.83,1052],[44.3,1130],[51.12,1130]]);
    p.handR=track2(t,[[32.55,545],[34.53,545],[35.49,600],[35.65,610],[41.8,610],[42.83,610],[44.3,475],[46.3,475],[48.6,575],[51.12,575]],
                      [[32.55,1135],[34.53,1145],[35.49,1085],[35.65,1052],[41.8,1052],[42.83,1052],[44.3,575],[46.3,575],[48.6,1130],[51.12,1130]]);
    p.handL[1]+=thumb;p.handR[1]-=thumb+swipe;
    p.lean=track(t,[[32.55,0],[35.65,14],[37.89,14],[39.44,14],[41.8,10],[42.83,10],[44.3,0],[51.12,0]])
      +(typing?Math.sin(t*7)*5:0); // badan ikut frasa mengetik
    if(t>=37.89&&t<39.44){p.handL=[520,1052];p.handR=[610,1052];p.lean=14;} p.still=seg(t,37.8,37.89)*(1-seg(t,39.44,39.53))+seg(t,41.75,41.8)*(1-seg(t,42.8,42.834)); // freeze 'berhenti' 1,55dtk
    if(t>=41.8&&t<42.834){p.handL=[520,1052];p.handR=[610,1052];p.lean=10;} // jeda anti-spoiler, tanpa flinch
    p.look=track(t,[[32.55,0.35],[34.53,0.55],[35.65,0.75],[41.8,0.75],[42.83,0.75],[44.3,-0.15],[48.35,-0.15],[48.6,0.85],[50.83,0.9],[51.12,0.9]]);
    // scan chat 39,44-41,8: mata+kepala turun-naik bertahap membaca dari atas
    p.lookY=track(t,[[32.55,0.4],[35.65,0.5],[37.6,0.5],[37.89,0.1],[39.44,0.1],[40.1,0.5],[40.7,0.85],[41.4,0.5],[41.8,0.45],[42.83,0.45],[44.3,0.85],[48.6,0.6],[50.83,0],[51.12,0]]);
    p.tilt=geleng(46.31,47.9)+track(t,[[39.44,0],[40.1,0.07],[40.7,0.12],[41.4,0.05],[41.8,0],[42.83,0],[43.05,-0.08],[44.3,0.10],[46.3,0.10],[48.6,0]]);
  }else if(t<60.283){ // S6: Raka duduk lagi (kontinu dari S5) -> menunjuk balik -> pendengar
    p.x=track(t,[[51.12,320],[51.7,335],[60.28,335]]);
    p.headY=track(t,[[51.12,660],[51.7,762],[60.28,762]]);
    p.sit=seg(t,51.12,51.7); p.seated=t>=51.7; p.legSpread=track(t,[[51.12,95],[51.7,62]]);
    p.expr=t<53.16?'bengong':'bosan';
    p.look=track(t,[[51.12,0.9],[53.16,0.85],[54.43,0.8],[60.28,0.8]]);
    p.handR=track2(t,[[51.12,575],[51.7,545],[53.16,640],[54.08,640],[54.43,545],[60.28,545]],
                      [[51.12,1130],[51.7,1135],[53.16,930],[54.08,930],[54.43,1135],[60.28,1135]]);
    p.handL=track2(t,[[51.12,205],[51.7,165],[60.28,165]],[[51.12,1130],[51.7,1135],[60.28,1135]]);
    p.tilt=track(t,[[54.43,0],[55.2,0.09],[60.28,0.09]]);
  }else{ // S7 duduk -> ngajak -> button kamera shrug
    p.x=335; p.headY=762;
    p.seated=true; p.sit=1;
    p.expr=t>=66.59?'lega':'bosan';
    p.look=track(t,[[60.28,0.8],[62.41,0.8],[66.59,0.8],[67.1,0],[69.97,0]]);
    p.lookY=track(t,[[60.28,0],[66.59,0],[67.1,-0.1],[69.97,-0.1]]);
    p.handR=track2(t,[[60.28,545],[60.58,625],[62.06,625],[62.41,545],[66.59,545],[68.64,640],[69.97,640]],
                      [[60.28,1130],[60.58,960],[62.06,960],[62.41,1135],[66.59,1135],[68.64,935],[69.97,935]]);
    p.handL=track2(t,[[60.283,165],[66.59,165],[68.64,95],[69.97,95]],
                      [[60.28,1135],[66.59,1135],[68.64,935],[69.97,935]]);
    p.tilt=track(t,[[60.283,0.09],[60.5,0],[66.59,0],[67.4,0.06],[69.97,0.06]]);
  }
  return p;
}
function poseBuSari(t){
  if(t<18.2||t>24.05)return null;
  const entering=t<19.1, exiting=t>23.1;
  const x=track(t,[[18.2,1330],[18.55,1080],[18.85,905],[19.1,800],[23.1,800],[23.45,930],[23.75,1110],[24.05,1340]]);
  const walk=entering?(t-18.2)*7.0:(exiting?(t-23.1)*7.0:0);
  const bob=walk?Math.abs(Math.sin(walk))*10:Math.sin(t*1.6+4)*3;
  return {x,headY:718,scale:0.94,look:-0.75,lookY:0.1,tilt:track(t,[[19.2,0],[20.2,-0.07],[20.74,0],[22.3,0],[22.6,0.08],[23.1,0]]),
    lean:0,expr:'ramah',seated:false,walk,trayY:1023-bob,
    // tangan kiri menopang nampan di bawah (nampan x560-760), kanan telapak ke cangkir
    handL:[x-140,1078-bob],
    handR:track2(t,[[18.2,1305],[19.1,720],[19.45,565],[19.85,565],[20.1,505],[20.74,505],[21.09,730],[22.3,730],[22.6,620],[23.1,760],[24.05,1300]],
                    [[18.2,1130],[19.1,1080],[19.45,925],[19.85,925],[20.1,1025],[20.74,1025],[21.09,1120],[22.3,1120],[22.6,970],[23.1,1120],[24.05,1130]]),
    mouth:mouthShape('BuSari',t)};
}
function poseBimo(t){
  if(t<48.65)return null;
  // Entrance 48,65-49,73: skala KONSTAN 1, kepala konstan, masuk dari pintu
  // kanan terpotong kusen (clip di drawFrame), >=2 langkah bergantian.
  // Settle x880 di DEPAN meja (digambar sesudah meja), kepala 640 jelas di
  // atas Raka duduk 762, kaki celana gelap utuh menapak.
  const entering=t<49.73;
  const stepWalk=(t>=60.6&&t<62.1)?(t-60.6)*8.38+0.355:0;
  const stepAmp=pulse(t,60.6,60.85,61.85,62.1);
  const x=track(t,[[48.65,1217],[49.0,1050],[49.4,940],[49.73,880],[60.6,880],[62.1,930],[71.77,930]]); // S7 melangkah KE pintu
  const removing=t>=49.73&&t<50.93;
  const enterWalk=(t-48.65)*11; // 1,08dtk = ~1,9 siklus = 3-4 langkah bergantian
  const enterAmp=pulse(t,48.65,48.8,49.45,49.73);
  const swing=entering?Math.sin(enterWalk)*30*enterAmp:0;
  let handL=[x-150+swing,1145],handR=[x+90-swing,1145];
  if(removing){ // dua tangan pegang sisi helm -> angkat -> taruh di meja
    const up=seg(t,49.73,50.05), lift=seg(t,50.05,50.47);
    const hyHand=lerp(lerp(1145,640,up),560,lift);
    handL=[lerp(x-150,x-140,up),hyHand];
    handR=[lerp(x+90,x+140,up),hyHand];
    if(t>=50.47){const q=seg(t,50.47,50.93);
      handL=[lerp(x-140,620,q),lerp(560,1155,q)];
      handR=[lerp(x+140,840,q),lerp(560,1155,q)];}
  }else if(t>=50.93&&t<60.283){
    handL=track2(t,[[50.93,620],[51.42,625],[51.9,585],[52.81,585],[53.16,625],[54.43,640],[56.54,640],[56.85,800],[57.45,780],[58.05,780],[58.35,700],[60.08,700],[60.28,730]],
                    [[50.93,1155],[51.42,1145],[51.9,950],[52.81,950],[53.16,1145],[54.43,1010],[56.54,1010],[56.85,900],[57.45,1090],[58.05,1090],[58.35,985],[60.08,985],[60.28,1145]]);
    handR=track2(t,[[50.93,840],[51.42,955],[60.28,955]],[[50.93,1155],[51.42,1145],[60.28,1145]]);
  }else if(t>=60.283){ // S7 berdiri siap pergi di dekat pintu, gestur stop/geleng/tunjuk jam
    handL=track2(t,[[60.28,730],[62.41,775],[62.7,775],[63.9,775],[64.09,775],[64.4,765],[65.35,765],[65.7,775],[71.77,775]],
                    [[60.28,1145],[62.41,1145],[62.7,915],[63.9,915],[64.09,915],[64.4,540],[65.35,540],[65.7,1145],[71.77,1145]]);
    handR=track2(t,[[60.28,955],[62.1,1010],[71.77,1010]],[[60.28,1145],[62.1,1145],[71.77,1145]]);
  }
  if(stepAmp>0){handL[0]+=Math.sin(stepWalk)*18*stepAmp;handR[0]-=Math.sin(stepWalk)*18*stepAmp;}
  return {x,headY:640,scale:1,
    look:t<60.283?-0.8:track(t,[[60.283,-0.8],[60.7,-0.55],[64.09,-0.55],[64.4,-0.95],[65.35,-0.95],[65.7,-0.55],[71.77,-0.55]]),lookY:0,
    tilt:seg(t,60.283,61.2)*0.12+((t>=63.25&&t<64.09)?Math.sin((t-63.25)*9)*0.07*pulse(t,63.25,63.45,63.89,64.09):0),
    lean:t<60.283?0:track(t,[[60.283,0],[61.2,8],[62.41,10],[66.19,10],[69.97,8]]),expr:'santai',seated:false,
    walk:entering?enterWalk:stepWalk,walkAmp:entering?enterAmp:stepAmp,
    stepPose:0,cap:t>=50.05,helmetOn:t<50.05,
    palmL:pulse(t,62.41,62.62,63.95,64.09),pointL:pulse(t,64.09,64.3,65.5,65.7),handL,handR,mouth:mouthShape('Bimo',t)};
}
export function drawFrame(c,t){
  const frame=Math.floor(t*30);
  if(frame>=2099){ // endcard pertanyaan saja 54 frame
    const p=seg(t,2099/30,2099/30+0.2), zoom=1+0.03*seg(t,2099/30,2153/30);
    c.fillStyle='#141414';c.fillRect(0,0,1080,1920);
    c.save();c.globalAlpha=p;c.translate(540,600);c.scale(zoom,zoom);
    text(c,'Paling lama kamu nunggu teman',0,-70,56,'#fff');
    text(c,'berapa menit?',0,40,76,'#FFD500');
    c.restore();
    c.fillStyle='#111827';c.fillRect(0,1720,1080,200);
    return;
  }
  const sc=sceneAt(t), st={...STATE[sc.id]};
  // Jam scene terpasang sejak awal beat entrance (bukan lompat tengah scene):
  // S3=16.24 sejak Bu Sari masuk 18,2; S6=16.55 sejak Bimo masuk 48,65.
  if(t>=18.2&&t<24.097){st.time='16.24';st.bat='18%';st.steam=1.5;}
  if(t>=48.65)st.time='16.55';
  drawBG(c,t,st,sc);
  drawMotorPanel(c,t);
  const raka=poseRaka(t), sari=poseBuSari(t), bimo=poseBimo(t);
  const chairX=123; // kursi tetap sejak S2: Raka berdiri dari kursi ini di S5
  if(t>=6.445){rr(c,chairX,930,424,335,30);c.fillStyle='#92400E';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();
    rr(c,chairX,930,424,64,30);c.fillStyle='#B45309';c.fill();c.stroke();}
  if(sari)drawCharacter(c,'BuSari',sari,t);
  drawCharacter(c,'Raka',raka,t);
  drawTable(c,t,st,sc);
  // nampan Bu Sari (kosong) di depan torso
  if(sari)drawTray(c,sari.x-240,sari.trayY);
  // Tas SATU posisi/bbox semua scene, tanpa tali: tidak ada pop antar-scene.
  drawBag(c,16,1220,180,200);
  // S5 Raka berdiri: kaki digambar ulang di depan meja (stance lebar menapak)
  if(t>=32.552&&t<51.7&&(raka.sit||0)<0.5){
    c.save();c.beginPath();c.rect(0,1180,1080,270);c.clip();
    drawCharacter(c,'Raka',raka,t);c.restore();
  }
  // Bimo di DEPAN meja: torso-kaki-sepatu utuh; entrance terpotong kusen kanan
  if(bimo){
    if(t<49.73){c.save();c.beginPath();c.rect(0,0,1046,1920);c.clip();
      drawCharacter(c,'Bimo',bimo,t);c.restore();
      c.fillStyle='#5B3418';c.fillRect(1046,320,16,1130); // kusen pintu
    }else drawCharacter(c,'Bimo',bimo,t);
  }
  // HP di tangan Raka S1: menempel handL, digambar sesudah tas
  if(t>=2.85&&t<4.55){
    const px=raka.handL[0], py=raka.handL[1]-58;
    rr(c,px-52,py-75,104,150,16);c.fillStyle='#111827';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();
    rr(c,px-40,py-61,80,112,10);c.fillStyle='#FEE2E2';c.fill();
    text(c,'16.52',px,py-19,30,'#111827');
    text(c,'9%',px,py+27,32,'#DC2626');
  }
  // Helm ukuran STABIL 285x185 kepala->tangan->meja; dasar persis di
  // permukaan meja y1188, x585-870, celah dari kaki meja x886-940.
  if(t>=50.05&&t<50.93){
    const q=seg(t,50.47,50.93), lift=seg(t,50.05,50.47);
    drawHelmet(c,lerp(738,585,q),lerp(lerp(489,420,lift),1003,q),285,185);
  }else if(t>=50.93){
    drawHelmet(c,585,1003,285,185);
  }
  if(bimo&&t>=49.73&&t<50.93){circle(c,bimo.handL[0],bimo.handL[1],33,'#C68642');
    circle(c,bimo.handR[0],bimo.handR[1],33,'#C68642');} // grip terlihat di sisi helm
  drawPhoneInsert(c,t,sc);
  if(t>=35.65&&t<42.834){ // ibu jari di tepi bawah insert: ketik/freeze/scroll beda
    const ty=t<37.89?Math.sin(t*14)*14:0;
    const sw=(t>=39.44&&t<41.8)?Math.sin((t-39.44)*4.6)*46*(1-seg(t,41.45,41.8)):0;
    [[632,1068+ty],[1000,1068-ty-sw]].forEach(([x,y])=>{
      c.beginPath();c.ellipse(x,y,26,40,0,0,7);
      c.fillStyle='#F2C49B';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();});
  }
  // rewind flash awal S2
  if(sc.id===2&&t-sc.start<0.55){c.fillStyle='rgba(255,255,255,.30)';
    for(let i=0;i<8;i++)c.fillRect(0,140+i*210,1080,24);}
  // hook / label
  if(sc.id===1&&t<6.445){
    c.save();c.globalAlpha=1-seg(t,6.0,6.445);
    rr(c,64,90,952,230,30);c.fillStyle='rgba(20,20,20,.92)';c.fill();c.lineWidth=8;c.strokeStyle='#FFD500';c.stroke();
    text(c,'52 MENIT NUNGGU,',540,165,72,'#FFD500');
    text(c,'KOPI SAMPAI DINGIN!',540,255,72,'#fff');
    c.restore();
  }else if(st.label&&((sc.id===2&&t<11)||(sc.id===5&&t<36.5))){
    rr(c,275,105,530,92,46);c.fillStyle=sc.id===2?'#2563EB':'#D62828';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();
    text(c,st.label,540,152,48,'#fff');
  }
  drawCaption(c,t);
  c.fillStyle='#111827';c.fillRect(0,1720,1080,200);
}
