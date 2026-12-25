import {captionAt,narratorSpeaking,ss} from './timeline.js';
const INK='#14161F',SKIN='#F2C49B',NAVY='#1E3A5F',CREAM='#F5E6CC',YEL='#FFD23F',RED='#FF3B30';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function fearAt(t){ // 0..1 bertahap, deterministik
  const pts=[[0,.25],[9,.35],[16,.55],[24,.7],[42,.85],[51,1],[69,.95],[78,1],[86,1],[95,1]];
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];if(t<=b[0])return a[1]+(b[1]-a[1])*ss((t-a[0])/(b[0]-a[0]));}
  return 1;
}
export function drawCharacter(c,t){
  const fear=fearAt(t);
  const tremble=(t>=86&&t<92)?0:fear*4;
  const dx=Math.sin(t*37)*tremble, dy=Math.cos(t*43)*tremble*0.6+Math.sin(t*1.8)*2; // napas
  const insK=Math.max(ss((t-16)/0.6)*(1-ss((t-23.6)/0.6)),ss((t-69)/0.6)*(1-ss((t-77.6)/0.6)));
  const cx=330-80*insK+dx, headY=905+dy;
  const phoneEar=(t>=24&&t<69)||t>=78;
  const lookDoor=(t>=33&&t<51)||t>=60;
  const lookDown=(t<24)||(t>=69&&t<78);
  c.save();c.lineJoin='round';
  // kaki menjuntai dari kasur
  c.fillStyle='#3A3F4A';rr(c,cx-135,1330+dy,105,150,25);c.fill();rr(c,cx+30,1330+dy,105,150,25);c.fill();
  c.fillStyle=SKIN;rr(c,cx-125,1465+dy,85,80,20);c.fill();rr(c,cx+40,1465+dy,85,80,20);c.fill();
  c.fillStyle='#D99A68';for(const fs of[-1,1]){c.beginPath();c.ellipse(cx+fs*82,1552+dy,58,24,0,0,7);c.fill();c.stroke();}
  c.strokeStyle=INK;c.lineWidth=6;c.stroke();
  // badan kaos navy
  c.fillStyle=NAVY;rr(c,cx-155,1065+dy,310,300,55);c.fill();c.strokeStyle=INK;c.lineWidth=7;c.stroke();
  c.fillStyle='#16294A';rr(c,cx-155,1285+dy,310,80,30);c.fill();
  // logo bulan
  if(phoneEar){c.fillStyle=YEL;c.beginPath();c.arc(cx-55,1165+dy,34,0,7);c.fill();
    c.fillStyle=NAVY;c.beginPath();c.arc(cx-38,1152+dy,30,0,7);c.fill();}
  // lengan
  c.strokeStyle=SKIN;c.lineWidth=52;c.lineCap='round';
  c.beginPath();c.moveTo(cx-140,1120+dy);c.lineTo(phoneEar?cx-95:cx-55,phoneEar?1300+dy:1245+dy);c.stroke();
  c.beginPath();c.moveTo(cx+140,1120+dy);
  if(phoneEar)c.lineTo(cx+185,985+dy);else c.lineTo(cx+55,1245+dy);
  c.stroke();
  // HP kecil
  c.save();
  if(insK>0.4&&!phoneEar){c.restore();}
  else if(phoneEar){c.translate(cx+198,930+dy);c.rotate(0.08);}
  else{const vib=(t<3||(t>=16&&t<24)||(t>=69&&t<78))?Math.sin(t*70)*3:0;c.translate(cx+vib,1235+dy);}
  c.fillStyle='#0E2233';rr(c,-48,-88,96,176,20);c.fill();c.strokeStyle=INK;c.lineWidth=6;c.stroke();
  c.fillStyle=phoneEar?'#7FB6D9':'#BFE3F5';rr(c,-38,-76,76,152,13);c.fill();
  if(!phoneEar){c.fillStyle=INK;c.font='bold 30px "DejaVu Sans",sans-serif';c.textAlign='center';
    c.fillText(t>=69?'Aku':'Ibu',0,-8);c.font='bold 24px "DejaVu Sans",sans-serif';c.fillText('02:00',0,30);}
  c.restore();
  // tangan
  c.fillStyle=SKIN;c.strokeStyle=INK;c.lineWidth=5;
  const hands=phoneEar?[[cx-95,1300+dy],[cx+185,985+dy]]:[[cx-55,1245+dy],[cx+55,1245+dy]];
  for(const [hx,hy] of hands){c.beginPath();c.arc(hx,hy,30,0,7);c.fill();c.stroke();}
  // kepala
  c.fillStyle=SKIN;c.beginPath();c.ellipse(cx,headY,185,165,0,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=7;c.stroke();
  // telinga
  for(const es of[-1,1]){c.beginPath();c.arc(cx+es*185,headY+15,34,0,7);c.fill();c.stroke();}
  // pipi
  c.fillStyle='rgba(240,140,120,.55)';c.beginPath();c.ellipse(cx-115,headY+72,38,20,0,0,7);c.ellipse(cx+115,headY+72,38,20,0,0,7);c.fill();
  // rambut runcing
  c.fillStyle=INK;c.beginPath();
  const spikes=[[-195,-35],[-215,-120],[-150,-95],[-165,-185],[-95,-125],[-80,-215],[-25,-140],[15,-225],[55,-140],[105,-210],[120,-125],[180,-180],[165,-95],[220,-115],[195,-30],[120,-62],[40,-48],[-50,-58],[-130,-62]];
  spikes.forEach(([x,y],i)=>i?c.lineTo(cx+x,headY+y):c.moveTo(cx+x,headY+y));
  c.closePath();c.fill();
  // alis khawatir
  c.strokeStyle=INK;c.lineWidth=10;c.lineCap='round';
  const brow=fear*22;
  c.beginPath();c.moveTo(cx-130,headY-58+brow*0.4);c.lineTo(cx-40,headY-80+brow);c.stroke();
  c.beginPath();c.moveTo(cx+130,headY-58+brow*0.4);c.lineTo(cx+40,headY-80+brow);c.stroke();
  // mata
  const blink=(t%3.7)>3.55&&!(t>=60&&t<69)&&!(t>=86&&t<95);
  const px=lookDoor?16:0, py=lookDown?13:0;
  for(const s of[-1,1]){
    const ex=cx+s*84,ey=headY+18;
    if(blink){c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.moveTo(ex-38,ey);c.lineTo(ex+38,ey);c.stroke();continue;}
    c.fillStyle='#fff';c.beginPath();c.ellipse(ex,ey,37,50+fear*10,0,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=6;c.stroke();
    c.fillStyle=INK;c.beginPath();c.ellipse(ex+px,ey+py,17,24,0,0,7);c.fill();
    c.fillStyle='#fff';c.beginPath();c.arc(ex+px-6,ey+py-9,6,0,7);c.fill();
  }
  // mulut: gerak hanya narator
  const speaking=narratorSpeaking(t);
  c.strokeStyle=INK;c.fillStyle='#7A2E2E';
  if(speaking){
    const open=10+Math.abs(Math.sin(t*16))*20;
    c.beginPath();c.ellipse(cx,headY+102,26,open,0,0,7);c.fill();c.lineWidth=5;c.stroke();
  }else if(t>=16&&t<24||t>=69&&t<78){
    c.beginPath();c.ellipse(cx,headY+102,24,30,0,0,7);c.fill();c.lineWidth=5;c.stroke(); // O kaget
  }else{ // zigzag takut
    c.lineWidth=8;c.lineCap='round';c.beginPath();
    for(let i=0;i<=6;i++){const x=cx-48+i*16,y=headY+102+(i%2?-9:9)*(0.5+fear*0.6);i?c.lineTo(x,y):c.moveTo(x,y);}
    c.stroke();
  }
  // keringat
  if(fear>0.45){
    c.fillStyle='#7FC4E8';
    for(let i=0;i<3;i++){
      const ph=((t*0.28)+i/3)%1, sx=cx+[-205,205,-175][i], sy=headY-120+ph*190;
      const s=17+ph*6;c.globalAlpha=0.95*(1-ph*0.4);
      c.beginPath();c.moveTo(sx,sy-s*1.7);c.quadraticCurveTo(sx+s,sy+s*0.4,sx,sy+s);
      c.quadraticCurveTo(sx-s,sy+s*0.4,sx,sy-s*1.7);c.fill();
    }
    c.globalAlpha=1;
  }
  // garis gemetar
  if(fear>0.8&&!(t>=86&&t<92)){
    c.strokeStyle=CREAM;c.lineWidth=6;c.globalAlpha=0.8;
    for(const s of[-1,1]){c.beginPath();
      for(let i=0;i<=4;i++){const x=cx+s*245+(i%2?s*16:0),y=headY-90+i*45;i?c.lineTo(x,y):c.moveTo(x,y);}
      c.stroke();}
    c.globalAlpha=1;
  }
  c.restore();
}
function drawAvatarIbu(c,x,y,r){
  c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();
  c.fillStyle='#7A5C9E';c.fillRect(x-r,y-r,r*2,r*2);
  c.fillStyle='#E8D9B8';c.beginPath();c.ellipse(x,y-r*0.05,r*0.92,r*0.98,0,0,7);c.fill();
  c.fillStyle=SKIN;c.beginPath();c.ellipse(x,y+r*0.08,r*0.62,r*0.68,0,0,7);c.fill();
  c.fillStyle=INK;c.beginPath();c.arc(x-r*0.26,y-r*0.05,r*0.09,0,7);c.arc(x+r*0.26,y-r*0.05,r*0.09,0,7);c.fill();
  c.strokeStyle='#B5534C';c.lineWidth=r*0.07;c.lineCap='round';
  c.beginPath();c.arc(x,y+r*0.22,r*0.3,0.25,Math.PI-0.25);c.stroke();
  c.fillStyle='rgba(240,140,120,.6)';c.beginPath();c.ellipse(x-r*0.42,y+r*0.25,r*0.16,r*0.1,0,0,7);c.ellipse(x+r*0.42,y+r*0.25,r*0.16,r*0.1,0,0,7);c.fill();
  c.restore();c.strokeStyle=CREAM;c.lineWidth=5;c.beginPath();c.arc(x,y,r,0,7);c.stroke();
}
export function drawPhoneInsert(c,t){
  let mode=null,k=0;
  if(t>=16&&t<24.2){mode='ibu';k=ss((t-16)/0.6)*(1-ss((t-23.6)/0.6));}
  else if(t>=69&&t<78.2){mode='sendiri';k=ss((t-69)/0.6)*(1-ss((t-77.6)/0.6));}
  if(!mode||k<=0)return;
  const w=600,h=1080,cx=615,cy=930;
  const scale=0.87+0.13*k, vib=(mode==='ibu'&&t<17.6)||(mode==='sendiri'&&t<70.2)?Math.sin(t*70)*3:0;
  c.save();c.translate(cx+vib,cy);c.rotate(-0.05*(1-k));c.scale(scale,scale);c.globalAlpha=Math.min(1,k*1.6);
  c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=45;c.shadowOffsetY=18;
  c.fillStyle='#10151C';rr(c,-w/2,-h/2,w,h,64);c.fill();
  c.shadowBlur=0;c.shadowOffsetY=0;
  c.fillStyle='#12303F';rr(c,-w/2+16,-h/2+16,w-32,h-32,52);c.fill();
  c.textAlign='center';c.fillStyle='#BFE3F5';
  c.font='bold 44px "DejaVu Sans",sans-serif';c.fillText('02:00',0,-h/2+92);
  if(mode==='ibu'){
    c.font='38px "DejaVu Sans",sans-serif';c.fillText('Telpon Seluler',0,-h/2+148);
    drawAvatarIbu(c,0,-190,118);
    c.fillStyle=CREAM;c.font='bold 118px "DejaVu Sans",sans-serif';c.fillText('Ibu',0,78);
    c.fillStyle='#BFE3F5';c.font='44px "DejaVu Sans",sans-serif';c.fillText('panggilan masuk…',0,148);
    for(const [x,col,sym,label] of [[-150,RED,'✕','Tolak'],[150,'#2ECC5E','✓','Jawab']]){
      c.fillStyle=col;c.beginPath();c.arc(x,330,72,0,7);c.fill();
      c.fillStyle='#fff';c.font='bold 76px "DejaVu Sans",sans-serif';c.fillText(sym,x,358);
      c.fillStyle=CREAM;c.font='bold 42px "DejaVu Sans",sans-serif';c.fillText(label,x,462);
    }
  }else{
    // kartu panggilan tunggu di atas panggilan aktif redup
    c.globalAlpha*=0.55;drawAvatarIbu(c,0,210,80);
    c.fillStyle=CREAM;c.font='bold 56px "DejaVu Sans",sans-serif';c.fillText('Ibu',0,368);
    const sec=46+Math.floor(t-69);
    c.fillStyle='#BFE3F5';c.font='40px "DejaVu Sans",sans-serif';
    c.fillText('panggilan aktif · 00:'+String(sec).padStart(2,'0'),0,428);
    c.globalAlpha=Math.min(1,k*1.6);
    c.fillStyle='#1B4256';rr(c,-w/2+42,-h/2+180,w-84,430,40);c.fill();
    c.strokeStyle=YEL;c.lineWidth=5;c.stroke();
    c.fillStyle=YEL;c.font='bold 42px "DejaVu Sans",sans-serif';c.fillText('PANGGILAN TUNGGU',0,-h/2+258);
    c.fillStyle=CREAM;c.font='bold 76px "DejaVu Sans",sans-serif';
    c.fillText('Nomorku',0,-h/2+352);c.fillText('Sendiri',0,-h/2+438);
    c.fillStyle='#BFE3F5';c.font='44px "DejaVu Sans",sans-serif';c.fillText('08•• •••• ••••',0,-h/2+512);
    c.fillStyle='#8FB8CC';c.font='36px "DejaVu Sans",sans-serif';c.fillText('sedang meneleponmu',0,-h/2+566);
  }
  c.restore();
}
export function drawCaption(c,t){
  const cap=captionAt(t);
  // tok kecil non-karaoke dekat pintu
  for(const st of [61.4,62.55,63.85]){
    if(t>=st&&t<st+0.7){c.save();c.globalAlpha=1-(t-st)/0.7;
      c.fillStyle=CREAM;c.font='bold 52px "DejaVu Sans",sans-serif';c.textAlign='center';
      c.shadowColor='#000';c.shadowBlur=10;c.fillText('tok.',855,820);c.restore();}
  }
  if(!cap)return;
  const {words,kw,color,active}=cap;
  c.save();c.textAlign='left';
  let size=72;c.font=`bold ${size}px "DejaVu Sans",sans-serif`;
  const widths=words.map(w=>c.measureText(w).width);
  const total=widths.reduce((a,b)=>a+b,0)+26*(words.length-1);
  if(total>740){size=Math.floor(72*740/total);c.font=`bold ${size}px "DejaVu Sans",sans-serif`;}
  const w2=words.map(w=>c.measureText(w).width);
  const tot2=w2.reduce((a,b)=>a+b,0)+36*(words.length-1)+14;
  const pillW=Math.min(820,tot2+90),pillX=(880-pillW)/2+35,pillY=1620;
  c.fillStyle='rgba(8,6,4,.88)';rr(c,pillX,pillY,pillW,150,42);c.fill();
  c.strokeStyle='rgba(245,230,204,.25)';c.lineWidth=3;c.stroke();
  let x=35+(880-tot2)/2;const y=pillY+98;
  words.forEach((w,i)=>{
    const isKw=kw.includes(i),isAct=i===active;
    c.fillStyle=isKw?color:(isAct?'#FFFFFF':'#CFC6B4');
    c.font=`bold ${isAct?size+5:size}px "DejaVu Sans",sans-serif`;
    c.shadowColor='#000';c.shadowBlur=6;
    c.fillText(w,x,y);
    if(isKw&&color===RED&&cap.seg.start===92){c.shadowBlur=0;c.fillStyle=RED;c.fillRect(x,y+16,w2[i],8);}
    x+=w2[i]+36+(isAct?14:0);
  });
  c.restore();
}
export function drawOverlays(c,t,bgPintu){
  // bayangan kaki celah bawah pintu
  const sh=ss((t-35.5)/2.5)*(1-ss((t-63.85)/2.2));
  if(sh>0&&t<69){
    c.save();c.globalAlpha=0.85*sh;c.fillStyle='#050505';
    const slide=(1-ss((t-35.5)/2.5))*120+ss((t-45.5)/1.2)*18;
    for(const fx of [790,905]){c.beginPath();c.ellipse(fx+slide,1414,66,20,0,0,7);c.fill();} c.globalAlpha=0.55*sh;c.fillRect(712,1398,300,30);
    c.restore();
  }
  // gagang pintu bergerak
  if(t>=77.8&&t<86.4){
    const ang=Math.sin((t-78.6)*4.2)*0.22*ss((t-78.6)/0.8)*(1-ss((t-84.8)/1.2));
    c.save();c.globalAlpha=ss((t-77.8)/0.8)*(1-ss((t-85.6)/0.8));c.translate(985,905);c.rotate(ang);
    c.fillStyle='#2A1D10';rr(c,-78,-13,86,26,13);c.fill();
    c.fillStyle=YEL;c.beginPath();c.arc(0,0,21,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke();
    c.restore();
  }
  // siluet: crossfade area pintu saja
  const rev=ss((t-86.2)/0.9);
  if(rev>0&&bgPintu){
    c.save();c.globalAlpha=rev;c.beginPath();c.rect(685,285,360,1145);c.clip();
    c.drawImage(bgPintu,0,0,1080,1920);c.restore();
  }
  // lampu berkedip 2x
  for(const st of [54.5,81.5]){
    const d=t-st;
    if(d>=0&&d<0.3){const a=(d<0.1?d/0.1:d<0.18?1:1-(d-0.18)/0.12)*0.55;
      c.fillStyle=`rgba(5,3,8,${a})`;c.fillRect(0,0,1080,1920);}
  }
  // glow lampu ambient denyut halus
  const glow=0.10+Math.sin(t*2.1)*0.015;
  const g=c.createRadialGradient(140,1010,40,140,1010,620);
  g.addColorStop(0,`rgba(255,180,94,${glow})`);g.addColorStop(1,'rgba(255,180,94,0)');
  c.fillStyle=g;c.fillRect(0,0,1080,1920);
  // vignette
  const v=c.createRadialGradient(540,900,500,540,960,1250);
  v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');
  c.fillStyle=v;c.fillRect(0,0,1080,1920);
  // judul hook
  if(t<4.2){
    c.save();c.globalAlpha=ss(t/0.4)*(1-ss((t-3.4)/0.8));c.textAlign='center';
    c.shadowColor='#000';c.shadowBlur=14;
    c.fillStyle=CREAM;c.font='bold 52px "DejaVu Sans",sans-serif';
    c.fillText('TELEPON JAM 2 PAGI',440,105);
    c.fillStyle=YEL;c.font='bold 40px "DejaVu Sans",sans-serif';c.fillText('— Part 1 —',440,162);
    c.restore();
  }
  // blackout + Part 2?
  const bl=ss((t-93.85)/0.5);
  if(bl>0){c.fillStyle=`rgba(0,0,0,${bl})`;c.fillRect(0,0,1080,1920);}
  if(t>=94.3){
    c.save();c.globalAlpha=ss((t-94.3)/0.35);c.textAlign='center';
    c.fillStyle=CREAM;c.font='bold 84px "DejaVu Sans",sans-serif';
    c.fillText('Part 2?',540,980);c.restore();
  }
}
