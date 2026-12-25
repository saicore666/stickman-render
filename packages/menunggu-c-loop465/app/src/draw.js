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
  const doorOpen=(t>6.4&&t<8.6)||(t>18.15&&t<19.3)||(t>23.0&&t<24.1)||(t>28.55&&t<32.5)||(t>48.6&&t<50.2);
  rr(c,880,320,170,880,10);c.fillStyle=doorOpen?'#FDE68A':'#92400E';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
  if(doorOpen){rr(c,880,320,52,880,8);c.fillStyle='#B45309';c.fill();c.stroke();}
  else{rr(c,905,365,120,300,8);c.fillStyle='#B45309';c.fill();c.stroke();circle(c,1012,760,14,'#FFD500');}
  text(c,'BUKA',965,282,36,'#FFD500');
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
  const pants=who==='Raka'?'#1E2952':who==='Bimo'?'#FEF3C7':'#374151';
  const walk=p.walk||0; // 0 diam, >0 fase langkah
  const bob=walk?Math.abs(Math.sin(walk))*10:Math.sin(t*1.6+(who==='Bimo'?2:who==='BuSari'?4:0))*3;
  const hy=headY-bob, lean=p.lean||0;
  const torsoTop=hy+105*s, torsoBot=p.seated?1235:hy+520*s;
  const shY=torsoTop+55*s, shL=[x-128*s+lean,shY], shR=[x+128*s+lean,shY];
  // kaki
  if(!p.seated){
    const sw=walk?Math.sin(walk)*46*s:(p.stepPose?60*s:16*s);
    line(c,x-62*s,torsoBot-30,x-62*s-sw,1408,74*s,pants);
    line(c,x+62*s,torsoBot-30,x+62*s+sw,1408,74*s,pants);
    // sepatu
    rr(c,x-62*s-sw-52*s,1392,104*s,34*s,14);c.fillStyle='#fff';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();
    rr(c,x+62*s+sw-52*s,1392,104*s,34*s,14);c.fill();c.stroke();
    c.fillStyle='#DC2626';c.fillRect(x-62*s-sw-52*s,1414,104*s,12);c.fillRect(x+62*s+sw-52*s,1414,104*s,12);
  }else{
    // paha horizontal + betis (sebagian di balik meja)
    line(c,x-70*s,1210,x-150*s,1245,76*s,pants);
    line(c,x+70*s,1210,x+150*s,1245,76*s,pants);
    line(c,x-150*s,1245,x-150*s,1408,66*s,pants);
    line(c,x+150*s,1245,x+150*s,1408,66*s,pants);
    rr(c,x-202*s,1392,104*s,34*s,14);c.fillStyle='#fff';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();
    rr(c,x+98*s,1392,104*s,34*s,14);c.fill();c.stroke();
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
  };
  arm(shL,p.handL,-1);arm(shR,p.handR,1);
  // kepala (tilt + look)
  const look=p.look||0, lookY=p.lookY||0;
  c.save();c.translate(x+lean+(p.look||0)*26*s,hy);c.rotate((p.tilt||0)+(p.look||0)*0.06);
  circle(c,-142*s,12*s,29*s,skin);circle(c,142*s,12*s,29*s,skin);
  circle(c,0,0,140*s,skin);
  const fx=look*44*s, fy=lookY*16*s;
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
    rr(c,-238*s,-84*s,112*s,36*s,17);c.fill();c.stroke();circle(c,0,-186*s,22*s,'#991B1B');}
  if(who==='Bimo'&&p.helmetOn){
    c.beginPath();c.arc(0,-18*s,152*s,Math.PI*0.98,Math.PI*2.02);c.lineTo(152*s,34*s);c.lineTo(-152*s,34*s);c.closePath();
    c.fillStyle='#2563EB';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
    rr(c,-128*s,-96*s,256*s,66*s,30);c.fillStyle='#BAE6FD';c.fill();c.lineWidth=7;c.stroke();}
  // pipi
  c.fillStyle='rgba(252,165,165,.7)';
  c.beginPath();c.ellipse(fx-86*s,fy+44*s,31*s,16*s,0,0,7);c.fill();
  c.beginPath();c.ellipse(fx+86*s,fy+44*s,31*s,16*s,0,0,7);c.fill();
  // mata
  const eyeY=fy-6*s, expr=p.expr||'santai';
  const blink=((t*0.9+(who==='Bimo'?0.45:who==='BuSari'?0.9:0))%3.3)<0.12;
  if(expr==='kaget'||expr==='bengong'){
    circle(c,fx-54*s,eyeY,26*s,'#fff');circle(c,fx+54*s,eyeY,26*s,'#fff');
    circle(c,fx-54*s+look*10*s,eyeY+lookY*6*s,11*s,INK,false);
    circle(c,fx+54*s+look*10*s,eyeY+lookY*6*s,11*s,INK,false);
  }else if(blink||expr==='malu'){
    c.lineWidth=9;c.strokeStyle=INK;c.lineCap='round';c.beginPath();
    c.moveTo(fx-82*s,eyeY);c.lineTo(fx-26*s,eyeY);c.moveTo(fx+26*s,eyeY);c.lineTo(fx+82*s,eyeY);c.stroke();
  }else{
    c.fillStyle=INK;
    c.beginPath();c.ellipse(fx-54*s+look*12*s,eyeY+lookY*7*s,14*s,23*s,0,0,7);c.fill();
    c.beginPath();c.ellipse(fx+54*s+look*12*s,eyeY+lookY*7*s,14*s,23*s,0,0,7);c.fill();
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
    if(expr==='kesal'||expr==='bosan'){c.moveTo(fx-34*s,my+6*s);c.quadraticCurveTo(fx,my-2*s,fx+34*s,my+6*s);}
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
  const pIn=seg(t,28.55,28.85), pOut=seg(t,32.15,32.5);
  const alpha=pIn*(1-pOut); if(alpha<=0)return;
  c.save();c.globalAlpha=alpha;
  // panel pintu terbuka penuh x620-1016 y500-1180
  rr(c,620,500,396,680,16);c.fillStyle='#BAE6FD';c.fill();c.lineWidth=10;c.strokeStyle=INK;c.stroke();
  c.save();rr(c,620,500,396,680,16);c.clip();
  c.fillStyle='#FDE68A';c.fillRect(620,500,396,300);
  c.fillStyle='#6B7280';c.fillRect(620,1010,396,170);
  c.fillStyle='#fff';for(let i=0;i<4;i++)c.fillRect(645+i*100,1088,58,10);
  // motor masuk 28.6-29.43 berhenti, keluar 31.55-32.45
  const mx=track(t,[[28.6,1120],[29.43,835],[31.55,835],[32.45,1150]]);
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
  line(c,mx-20,930,mx-6,1035,44,'#6B7280'); // kaki turun
  rr(c,mx-168,1400-420,0,0,0);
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
  const phoneHeld=t>=2.96&&t<4.55;
  // kursi kanan terdorong masuk S7
  if(sc.id===7){rr(c,716,1120,170,90,20);c.fillStyle='#92400E';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();}
  rr(c,70,1188,940,82,18);c.fillStyle='#784828';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
  c.fillStyle='#5B3418';c.fillRect(140,1270,54,180);c.fillRect(886,1270,54,180);
  // satu cangkir Raka saja; S2 muncul sesudah pesan
  const cupVisible=t<6.445||t>13.8;
  if(cupVisible){
    const cupX=372, steam=(sc.id===2&&t<14.2)?0:st.steam;
    if(steam>0){const n=Math.max(1,Math.round(steam));
      c.strokeStyle='rgba(255,255,255,.92)';c.lineCap='round';
      for(let i=0;i<n;i++){const x=cupX-40+i*40,ph=Math.sin(t*3+i*2)*9;
        c.lineWidth=7;c.beginPath();c.moveTo(x,1082);
        c.bezierCurveTo(x-16+ph,1052,x+18-ph,1032,x+ph,1008);c.stroke();}}
    rr(c,cupX-78,1096,156,92,20);c.fillStyle='#fff';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();
    c.beginPath();c.arc(cupX+92,1142,35,-1.2,1.2);c.lineWidth=13;c.stroke();
    c.fillStyle='#3B2314';c.beginPath();c.ellipse(cupX,1104,67,15,0,0,7);c.fill();
    text(c,steam>0?'KOPI':'DINGIN',cupX,1152,28,steam>0?'#92400E':'#2563EB');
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
  if(sc.id===2){p=seg(t,8.45,8.85)*(1-seg(t,12.35,12.85));}
  else if(t>=32.55&&t<51.12){p=seg(t,32.8,33.3)*(1-seg(t,49.85,50.3));
    shrink=1-0.38*seg(t,48.85,49.55);}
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
    const reveal=t>=42.802;
    const scroll=(t>39.0&&t<41.25)?Math.sin((t-39.0)*4.2)*10*shrink:0;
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
  words.forEach((w,i)=>{
    const add=(cur.length?26:0)+ww[i];
    if(cur.length&&curW+add>880){lines.push(cur);cur=[];curW=0;}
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
    p.look=track(t,[[0,0.25],[0.31,0.55],[1.57,0.55],[1.8,-0.35],[2.62,-0.35],[2.96,-0.7],[4.32,-0.7],[4.55,0.85],[6.14,0.85]]);
    p.lookY=track(t,[[0,-0.4],[1.57,-0.7],[1.8,0.75],[2.62,0.75],[2.96,0.25],[4.32,0.25],[4.55,0],[6.14,0]]);
    p.handR=track2(t,[[0,590],[0.31,625],[1.57,625],[1.8,438],[2.62,438],[2.96,590],[4.55,648],[5.35,648],[6.14,600]],
                      [[0,1130],[0.31,545],[1.57,545],[1.8,1115],[2.62,1115],[2.96,1130],[4.55,945],[5.35,945],[6.14,1130]]);
    p.handL=track2(t,[[0,215],[2.96,252],[4.32,252],[4.55,215]],[[0,1130],[2.96,905],[4.32,905],[4.55,1130]]);
    p.tilt=geleng(2.62,2.96);
    p.walk=(t>5.35&&t<6.14)?(t-5.35)*9:0;
    p.expr='kesal';
  }else if(t<18.906){ // S2 masuk -> pesan -> duduk
    const walking=t<8.5;
    p.x=track(t,[[6.445,955],[8.5,430],[12.6,415],[13.83,375],[15.16,350],[18.9,345]]);
    p.headY=track(t,[[6.445,700],[13.83,705],[15.16,762],[18.9,762]]);
    p.seated=t>=14.6;
    p.walk=walking?(t-6.445)*8.5:0;
    p.look=track(t,[[6.445,-0.6],[8.5,0.35],[9.7,0.8],[11.9,0.8],[12.6,0.85],[13.83,0.5],[15.75,0],[16.76,0.85],[18.9,0.85]]);
    p.lookY=track(t,[[6.445,-0.3],[8.5,-0.5],[9.7,0.45],[12.6,0],[15.75,-0.15],[16.76,0],[18.9,0]]);
    p.handR=track2(t,[[6.445,760],[8.5,628],[9.7,660],[11.9,660],[12.6,655],[13.8,655],[15.16,545],[15.75,430],[16.76,545],[18.9,545]],
                      [[6.445,1130],[8.5,560],[9.7,1010],[11.9,1010],[12.6,845],[13.8,845],[15.16,1135],[15.75,985],[16.76,1135],[18.9,1135]]);
    p.handL=track2(t,[[6.445,790],[8.5,245],[15.16,175],[18.9,175]],[[6.445,1130],[8.5,1130],[15.16,1135],[18.9,1135]]);
    p.tilt=track(t,[[15.75,0],[15.95,0.10],[16.2,0],[16.45,0.10],[16.7,0]]);
    p.expr=t<15.75?'lega':'lega';
  }else if(t<24.097){ // S3
    p.x=345;p.headY=762;p.seated=true;p.expr='bosan';
    p.look=track(t,[[18.9,0.85],[19.2,0.8],[20.74,0.8],[21.09,0.8],[22.14,0.9],[24.09,0.9]]);
    p.handR=track2(t,[[18.9,545],[21.09,610],[22.14,610],[22.6,545],[24.09,545]],
                      [[18.9,1135],[21.09,950],[22.14,950],[22.6,1135],[24.09,1135]]);
    p.handL=[175,1135];
    p.tilt=geleng(21.09,22.0);
  }else if(t<32.552){ // S4 hitung jari -> menoleh motor -> kecewa
    p.x=345;p.seated=true;p.expr='bosan';
    p.headY=track(t,[[24.1,762],[30.7,762],[30.95,784],[32.55,784]]);
    p.lean=track(t,[[29.7,0],[30.1,26],[30.7,26],[30.95,0],[32.55,0]]);
    p.look=track(t,[[24.1,0.25],[26.56,0.25],[26.94,0.1],[28.4,0.35],[29.7,0.95],[30.7,0.95],[30.89,0.35],[32.55,0.2]]);
    p.lookY=track(t,[[24.1,0.35],[26.56,0.35],[28.4,0],[30.89,0.55],[32.55,0.55]]);
    // hitung jari: tangan kanan naik 3 tahap
    p.handR=track2(t,[[24.1,545],[24.9,560],[25.93,560],[26.23,575],[26.45,590],[26.94,545],[29.7,545],[30.1,600],[30.7,600],[30.95,545]],
                      [[24.1,1135],[24.9,900],[25.93,880],[26.23,845],[26.45,810],[26.94,1135],[29.7,1135],[30.1,1040],[30.7,1040],[30.95,1135]]);
    p.handL=[175,1135];
    p.tilt=geleng(26.94,28.07)+geleng(30.89,31.55);
  }else if(t<51.12){ // S5 berdiri, tas di bahu, insert HP, reveal
    p.x=380;p.headY=track(t,[[32.55,705],[42.83,705],[43.05,688],[44.3,712],[50.83,712],[51.12,705]]);
    p.expr=t<42.802?'kesal':(t<44.3?'kaget':'malu');
    if(t>=50.83)p.expr='bengong';
    const typing=t>=35.65&&t<37.89, scroll=t>=39.0&&t<41.25;
    const thumb=typing?Math.sin(t*14)*16:0;
    const swipe=scroll?Math.sin((t-39.0)*4.2)*52:0;
    p.handL=track2(t,[[32.55,205],[34.53,300],[35.65,520],[41.8,520],[42.83,520],[44.3,225],[51.12,205]],
                      [[32.55,1130],[34.53,1085],[35.65,1052],[41.8,1052],[42.83,1052],[44.3,1130],[51.12,1130]]);
    p.handR=track2(t,[[32.55,575],[34.53,575],[35.65,655],[41.8,655],[42.83,655],[44.3,545],[46.3,545],[48.6,575],[51.12,575]],
                      [[32.55,1130],[34.53,1130],[35.65,1052],[41.8,1052],[42.83,1052],[44.3,650],[46.3,650],[48.6,1130],[51.12,1130]]);
    p.handL[1]+=thumb;p.handR[1]-=thumb+swipe;
    if(t>=37.89&&t<39.0){p.handL=[520,1036];p.handR=[655,1036];} // freeze berhenti
    if(t>=41.25&&t<42.834){p.handL=[520,1052];p.handR=[655,1052];} // pose tahan jeda, tanpa flinch
    p.look=track(t,[[32.55,0.55],[35.65,0.75],[41.8,0.75],[42.83,0.75],[44.3,-0.15],[46.3,-0.15],[48.6,0.1],[50.83,0.9],[51.12,0.9]]);
    p.lookY=track(t,[[32.55,0.3],[41.8,0.45],[42.83,0.45],[44.3,0.85],[48.6,0.6],[50.83,0],[51.12,0]]);
    p.tilt=geleng(46.31,47.9)+track(t,[[42.83,0],[43.05,-0.08],[44.3,0.10],[46.3,0.10],[48.6,0]]);
  }else if(t<60.283){ // S6 bengong -> menunjuk balik -> pendengar
    p.x=325;p.headY=705;p.expr=t<53.16?'bengong':'bosan';
    p.look=track(t,[[51.12,0.9],[53.16,0.85],[54.43,0.8],[60.28,0.8]]);
    p.handR=track2(t,[[51.12,545],[53.16,640],[54.08,640],[54.43,545],[60.28,545]],
                      [[51.12,1130],[53.16,930],[54.08,930],[54.43,1130],[60.28,1130]]);
    p.handL=[155,1130];
    p.tilt=track(t,[[54.43,0],[55.2,0.09],[60.28,0.09]]);
  }else{ // S7 duduk beat -> ngajak -> button kamera shrug
    p.x=335;
    p.headY=track(t,[[60.28,705],[60.5,762],[69.97,762]]);
    p.seated=t>=60.15;
    p.expr=t>=66.59?'lega':'bosan';
    p.look=track(t,[[60.28,0.8],[62.41,0.8],[66.59,0.8],[67.1,0],[69.97,0]]);
    p.lookY=track(t,[[60.28,0],[66.59,0],[67.1,-0.1],[69.97,-0.1]]);
    p.handR=track2(t,[[60.28,545],[60.58,625],[62.06,625],[62.41,545],[66.59,545],[68.64,640],[69.97,640]],
                      [[60.28,1130],[60.58,960],[62.06,960],[62.41,1135],[66.59,1135],[68.64,935],[69.97,935]]);
    p.handL=track2(t,[[60.28,165],[66.59,165],[68.64,95],[69.97,95]],
                      [[60.28,1130],[66.59,1135],[68.64,935],[69.97,935]]);
    p.tilt=track(t,[[66.59,0],[67.4,0.06],[69.97,0.06]]);
  }
  return p;
}
function poseBuSari(t){
  if(t<18.2||t>24.05)return null;
  const entering=t<19.1, exiting=t>23.1;
  const x=track(t,[[18.2,1035],[18.75,905],[19.1,800],[23.1,800],[23.65,920],[24.05,1045]]);
  return {x,headY:718,scale:0.94,look:-0.75,lookY:0.1,tilt:track(t,[[19.2,0],[20.2,-0.07],[20.74,0],[22.3,0],[22.6,0.08],[23.1,0]]),
    lean:0,expr:'ramah',seated:false,walk:(entering||exiting)?t*8.5:0,
    // tangan kiri menopang nampan di bawah (nampan x560-760), kanan telapak ke cangkir
    handL:[660,1078],
    handR:track2(t,[[18.2,1010],[19.1,720],[19.45,565],[20.74,565],[21.09,730],[22.3,730],[22.6,620],[23.1,760],[24.05,1010]],
                    [[18.2,1130],[19.1,1080],[19.45,925],[20.74,925],[21.09,1120],[22.3,1120],[22.6,970],[23.1,1120],[24.05,1130]]),
    mouth:mouthShape('BuSari',t)};
}
function poseBimo(t){
  if(t<48.8)return null;
  const entering=t<49.6;
  const x=track(t,[[48.8,955],[49.6,845],[54.43,820],[60.28,800],[62.41,760],[71.77,760]]);
  const removing=t>=49.73&&t<50.93;
  let handL=[x-195,1145],handR=[x+195,1145];
  if(removing){ // dua tangan naik lepas helm -> turun ke meja
    const up=pulse(t,49.73,50.05,50.35,50.93);
    handL=[lerp(x-195,x-150,up),lerp(1145,640,up)];
    handR=[lerp(x+195,x+150,up),lerp(1145,640,up)];
    if(t>=50.47){const q=seg(t,50.47,50.93);
      handL=[lerp(x-150,825,q),lerp(640,1160,q)];
      handR=[lerp(x+150,955,q),lerp(640,1160,q)];}
  }else if(t>=51.42&&t<60.283){
    handL=track2(t,[[51.42,625],[51.9,585],[52.81,585],[53.16,625],[54.43,640],[56.69,905],[58.2,760],[60.08,760],[60.28,610]],
                    [[51.42,1145],[51.9,950],[52.81,950],[53.16,1145],[54.43,1010],[56.69,1090],[58.2,985],[60.08,985],[60.28,1145]]);
    handR=track2(t,[[51.42,1015],[54.43,1015],[58.2,1015],[60.28,975]],[[51.42,1145],[54.43,1145],[58.2,1145],[60.28,1145]]);
  }else if(t>=60.283){ // S7 berdiri siap pergi, gestur stop/geleng/tunjuk jam
    handL=track2(t,[[60.28,565],[62.41,565],[62.7,515],[63.9,515],[64.09,565],[66.19,565],[71.77,565]],
                    [[60.28,1145],[62.41,1145],[62.7,915],[63.9,915],[64.09,1145],[66.19,1145],[71.77,1145]]);
    handR=track2(t,[[60.28,955],[64.09,955],[64.4,700],[65.35,700],[65.7,955],[71.77,955]],
                    [[60.28,1145],[64.09,1145],[64.4,560],[65.35,560],[65.7,1145],[71.77,1145]]);
  }
  return {x,headY:track(t,[[48.8,745],[49.6,700],[71.77,700]]),scale:track(t,[[48.8,0.78],[49.6,0.97],[71.77,0.97]]),look:t<60.283?-0.8:-0.55,lookY:0,
    tilt:(t>=63.25&&t<64.09)?Math.sin((t-63.25)*9)*0.07:0,
    lean:t>=62.41?40:0,expr:'santai',seated:false,walk:entering?t*8.5:0,
    stepPose:t>=62.41,cap:t>=50.15,helmetOn:t<50.05,handL,handR,mouth:mouthShape('Bimo',t)};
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
  // transisi jam saat MUNDUR/SEKARANG ditangani label; jam per scene tetap
  drawBG(c,t,st,sc);
  drawMotorPanel(c,t);
  const raka=poseRaka(t), sari=poseBuSari(t), bimo=poseBimo(t);
  if(raka.seated){rr(c,raka.x-185,965,370,300,30);c.fillStyle='#92400E';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();
    rr(c,raka.x-185,965,370,64,30);c.fillStyle='#B45309';c.fill();c.stroke();}
  if(sari)drawCharacter(c,'BuSari',sari,t);
  if(bimo)drawCharacter(c,'Bimo',bimo,t);
  drawCharacter(c,'Raka',raka,t);
  // HP di tangan Raka S1 baterai
  if(t>=2.96&&t<4.55){
    rr(c,raka.handL[0]-52,raka.handL[1]-118,104,150,16);c.fillStyle='#111827';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();
    rr(c,raka.handL[0]-40,raka.handL[1]-104,80,112,10);c.fillStyle='#FEE2E2';c.fill();
    text(c,'16.52',raka.handL[0],raka.handL[1]-62,34,'#111827');
    text(c,'9%',raka.handL[0],raka.handL[1]-16,36,'#DC2626');
  }
  // nampan Bu Sari (kosong) di depan torso
  if(sari)drawTray(c,560,1034);
  // tali tas menyilang saat dipakai S1/S5 (+S2 masuk, S6 awal sebelum diletakkan)
  const bagWorn=t<13.83||(t>=32.552&&t<51.4);
  const bagDrop=seg(t,50.9,51.4);
  drawTable(c,t,st,sc);
  if(bagWorn){
    const bagX=lerp(Math.max(110,raka.x-270),120,bagDrop);
    if(bagDrop<1)line(c,raka.x+118,raka.headY+150,bagX+115,1105,26,'#92400E');
    drawBag(c,bagX,lerp(1080,1220,bagDrop),180,lerp(260,200,bagDrop)); // S5 x110-290 y1080-1340 utuh
  }else if(t>=13.83){ // kursi kiri S2-S4, lantai/kursi kiri S6-S7 statis
    drawBag(c,120,1220,180,200);
  }
  // helm: di tangan saat lepas (50.05-50.93), lalu meja x800-980 y1140-1320 statis
  if(t>=50.05&&t<50.93){
    const q=seg(t,50.47,50.93);
    const hx=lerp(695,800,q), hy2=lerp(560,1140,q);
    drawHelmet(c,hx,hy2,180,180);
  }else if(t>=50.93){
    drawHelmet(c,800,1140,180,180);
  }
  drawPhoneInsert(c,t,sc);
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
