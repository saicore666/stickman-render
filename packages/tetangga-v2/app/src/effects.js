// effects.js — Versi 2 "Garasi Kami, Gudang Dia"
// Latar prosedural 1080x1920 flat outline #263238, deterministik dari t.
const W = 1080, H = 1920;
const OUT = '#263238';
const FONT = '"Arial Rounded MT Bold", Arial, Helvetica, sans-serif';
const clamp01 = v => Math.max(0, Math.min(1, v));
const lerp = (a,b,k)=>a+(b-a)*k;
const ramp = (t,a,b)=>clamp01((t-a)/(b-a));
const ease = v => { v=clamp01(v); return v*v*(3-2*v); };
const easeOutBack = v => { v=clamp01(v); const c=1.70158,u=v-1; return 1+(c+1)*u*u*u+c*u*u; };
const hash = n => { let x=(n*2654435761)>>>0; x^=x>>13; x=(x*1274126177)>>>0; x^=x>>16; return (x>>>0)/4294967296; };

function rr(ctx,x,y,w,h,r){ r=Math.min(r,w/2,h/2); ctx.beginPath(); ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function shape(ctx,fill,lw=6){ if(fill){ctx.fillStyle=fill;ctx.fill();} if(lw>0){ctx.strokeStyle=OUT;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();} }
function line(ctx,x1,y1,x2,y2,color,lw){ ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap='round';ctx.stroke(); }
function circle(ctx,x,y,r,fill,lw=6){ ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);shape(ctx,fill,lw); }
function ellipse(ctx,x,y,rx,ry,fill,lw=0,rot=0){ ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,Math.PI*2);shape(ctx,fill,lw); }
function text(ctx,str,x,y,size,color,align='center',weight=800){ ctx.font=`${weight} ${size}px ${FONT}`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(str,x,y); }
function grad(ctx,y0,y1,stops){ const g=ctx.createLinearGradient(0,y0,0,y1); for(const [o,c] of stops) g.addColorStop(o,c); return g; }

// ---------- props ----------
function drawSepeda(ctx,x,y,s=1,flip=1){
  ctx.save(); ctx.translate(x,y); ctx.scale(s*flip,s);
  circle(ctx,-95,0,52,null,10); circle(ctx,95,0,52,null,10);
  circle(ctx,-95,0,10,'#90A4AE',4); circle(ctx,95,0,10,'#90A4AE',4);
  line(ctx,-95,0,-15,-78,'#E53935',11); line(ctx,-15,-78,62,-72,'#E53935',11);
  line(ctx,62,-72,95,0,'#E53935',11); line(ctx,-15,-78,8,0,'#C62828',11);
  line(ctx,8,0,62,-72,'#C62828',9); line(ctx,-95,0,8,0,'#C62828',9);
  line(ctx,-38,-92,8,-92,OUT,12); // sadel
  line(ctx,62,-72,52,-105,'#37474F',9); line(ctx,30,-108,76,-100,'#37474F',9); // setang
  circle(ctx,8,0,16,'#FFC400',5);
  ctx.restore();
}
function drawKulkas(ctx,x,y,s=1){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  rr(ctx,-85,-340,170,340,18); shape(ctx,'#B0BEC5',7);
  rr(ctx,-85,-340,170,120,18); shape(ctx,'#CFD8DC',6);
  line(ctx,58,-300,58,-245,OUT,10); line(ctx,58,-195,58,-110,OUT,10);
  // stiker + catatan tempel
  rr(ctx,-62,-300,52,40,6); shape(ctx,'#FFF59D',4); text(ctx,'titip',-36,-279,22,'#5D4037');
  circle(ctx,-40,-160,17,'#EF5350',4); circle(ctx,18,-120,14,'#42A5F5',4);
  ctx.restore();
}
function drawTenda(ctx,x,y,s=1){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  // gulungan terpal + tiang bersandar
  for(let i=0;i<3;i++){ rr(ctx,-150,-58-i*52,300,54,26); shape(ctx,['#66BB6A','#43A047','#81C784'][i],6); }
  line(ctx,-120,-10,-70,-215,'#8D6E63',13); line(ctx,-70,-10,-15,-215,'#A1887F',13); line(ctx,-20,-10,42,-208,'#8D6E63',13);
  rr(ctx,58,-96,120,96,10); shape(ctx,'#FFECB3',5); text(ctx,'TENDA',118,-62,30,'#5D4037'); text(ctx,'HAJATAN',118,-28,26,'#5D4037');
  ctx.restore();
}
function drawKardus(ctx,x,y,w,h,label){
  rr(ctx,x-w/2,y-h,w,h,8); shape(ctx,'#D7A86E',6);
  line(ctx,x-w/2,y-h+22,x+w/2,y-h+22,'#A97B45',5); line(ctx,x,y-h,x,y,'#A97B45',4);
  if(label) text(ctx,label,x,y-h/2,26,'#5D4037');
}
function drawMotor(ctx,x,y,s=1,flip=1,color='#1E88E5'){
  ctx.save(); ctx.translate(x,y); ctx.scale(s*flip,s);
  circle(ctx,-105,0,50,'#37474F',8); circle(ctx,110,0,50,'#37474F',8);
  circle(ctx,-105,0,20,'#B0BEC5',5); circle(ctx,110,0,20,'#B0BEC5',5);
  ctx.beginPath(); ctx.moveTo(-105,0); ctx.quadraticCurveTo(-70,-95,5,-92);
  ctx.quadraticCurveTo(70,-90,110,0); ctx.lineTo(70,0); ctx.quadraticCurveTo(20,-45,-40,-42);
  ctx.quadraticCurveTo(-80,-40,-105,0); ctx.closePath(); shape(ctx,color,7);
  rr(ctx,-95,-118,120,30,15); shape(ctx,'#263238',6); // jok
  line(ctx,88,-80,118,-140,'#37474F',11); line(ctx,92,-142,140,-132,'#37474F',10); // setang
  circle(ctx,112,-112,17,'#FFF59D',5); // lampu
  rr(ctx,-30,-70,86,52,14); shape(ctx,'#ECEFF1',5); text(ctx,'B 1234',13,-43,26,'#263238');
  line(ctx,-20,0,-52,42,'#37474F',9); // standar
  ctx.restore();
}
function drawPohon(ctx,x,y,s=1,gelap=0){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  rr(ctx,-20,-260,40,260,14); shape(ctx,'#6D4C41',6);
  const hijau=gelap?'#1B5E20':'#43A047', hijau2=gelap?'#2E7D32':'#66BB6A';
  circle(ctx,0,-360,130,hijau,7); circle(ctx,-105,-290,92,hijau2,7); circle(ctx,105,-290,92,hijau,7); circle(ctx,0,-270,100,hijau2,6);
  ctx.restore();
}
function drawAwan(ctx,x,y,s,alpha=0.9){
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(s,s);
  ellipse(ctx,0,0,95,42,'#FFFFFF',0); ellipse(ctx,-62,12,62,32,'#FFFFFF',0); ellipse(ctx,62,12,66,34,'#FFFFFF',0);
  ctx.restore();
}
function drawMatahari(ctx,x,y,r,warna='#FFD54F'){
  ctx.save(); ctx.globalAlpha=0.35; circle(ctx,x,y,r*1.7,warna,0); ctx.restore();
  circle(ctx,x,y,r,warna,6);
}

// ---------- latar per scene ----------
// marks: {sepeda,kulkas,tenda,tarif,kwitansi} 0..1 kemunculan prop (pop)
function pop(ctx,x,y,k){ const s=Math.max(0.001,easeOutBack(k)); ctx.translate(x,y); ctx.scale(s,s); ctx.translate(-x,-y); }

export function drawBackground(ctx,t,sceneId,marks={}){
  const malam = sceneId==='garasi-malam' || sceneId==='endcard';
  const sore = sceneId==='pintu-sore';
  const flash = sceneId==='flashback';
  // langit
  ctx.fillStyle = malam ? grad(ctx,0,1500,[[0,'#141E30'],[1,'#243B55']])
    : sore ? grad(ctx,0,1500,[[0,'#FFB74D'],[0.55,'#FFCC80'],[1,'#FFE0B2']])
    : grad(ctx,0,1500,[[0,'#81D4FA'],[0.6,'#B3E5FC'],[1,'#E1F5FE']]);
  ctx.fillRect(0,0,W,H);
  if(malam){
    for(let i=0;i<70;i++){ const x=hash(i*3+1)*W, y=hash(i*3+2)*760+40, r=2+hash(i)*3;
      ctx.globalAlpha=0.5+0.5*Math.abs(Math.sin(t*1.5+i)); circle(ctx,x,y,r,'#FFF9C4',0); }
    ctx.globalAlpha=1; circle(ctx,905,215,58,'#FFF8E1',6); circle(ctx,880,198,48,'#243B55',0);
  } else {
    drawMatahari(ctx, sore?880:905, sore?430:225, sore?78:62, sore?'#FF8A65':'#FFD54F');
    drawAwan(ctx,240+Math.sin(t*0.14)*16,215,1); drawAwan(ctx,640+Math.cos(t*0.11)*20,330,0.75,0.8);
    // burung
    ctx.strokeStyle='rgba(38,50,56,0.7)'; ctx.lineWidth=5; ctx.lineCap='round';
    for(let i=0;i<3;i++){ const bx=180+i*130+Math.sin(t*0.5+i)*10, by=430+i*46+Math.sin(t*2+i*2)*6;
      ctx.beginPath(); ctx.moveTo(bx-24,by); ctx.quadraticCurveTo(bx-8,by-15,bx,by);
      ctx.quadraticCurveTo(bx+8,by-15,bx+24,by); ctx.stroke(); }
  }

  if(sceneId==='garasi-pagi' || sceneId==='garasi-malam' || sceneId==='endcard'){
    // dinding garasi terbuka: bingkai + rolling door tergulung di atas
    ctx.fillStyle = malam?'#37474F':'#FFE0B2'; ctx.fillRect(0,470,W,1010);
    ctx.fillStyle = malam?'#455A64':'#FFCC80'; ctx.fillRect(0,470,W,60);
    // interior garasi
    ctx.fillStyle = malam?'#263238':'#8D9CA8'; ctx.fillRect(70,560,940,880);
    ctx.fillStyle = malam?'#1C262B':'#78909C'; ctx.fillRect(70,560,940,880-0);
    // dinding belakang bata samar
    ctx.strokeStyle='rgba(255,255,255,0.13)'; ctx.lineWidth=4;
    for(let y=640;y<1440;y+=80){ ctx.beginPath();ctx.moveTo(70,y);ctx.lineTo(1010,y);ctx.stroke(); }
    for(let x=190;x<1010;x+=160){ ctx.beginPath();ctx.moveTo(x,560);ctx.lineTo(x,1440);ctx.stroke(); }
    // rolling door tergulung
    rr(ctx,50,500,980,86,26); shape(ctx,malam?'#546E7A':'#90A4AE',7);
    for(let x=110;x<1000;x+=72) line(ctx,x,508,x,578,'rgba(38,50,56,0.45)',6);
    // lampu gantung garasi
    line(ctx,540,586,540,660,OUT,6);
    ctx.save(); ctx.globalAlpha=malam?0.5:0.18; circle(ctx,540,700,120,'#FFF59D',0); ctx.restore();
    circle(ctx,540,688,30,'#FFF59D',6);
    // rak + perkakas kiri atas interior
    rr(ctx,105,700,250,18,8); shape(ctx,'#6D4C41',5);
    drawKardus(ctx,165,700,86,72); drawKardus(ctx,272,700,96,88,'BAN');
    // lantai
    ctx.fillStyle=malam?'#37474F':'#B0BEC5'; ctx.fillRect(0,1440,W,480);
    ctx.strokeStyle='rgba(38,50,56,0.35)';ctx.lineWidth=5;
    for(let x=-200;x<W+200;x+=210){ ctx.beginPath();ctx.moveTo(x,1920);ctx.lineTo(x+140,1440);ctx.stroke(); }
    ctx.beginPath();ctx.moveTo(0,1440);ctx.lineTo(W,1440);ctx.stroke();
    // titipan menumpuk: kulkas kanan, tenda tengah-belakang, sepeda kiri, kardus
    if(marks.kulkas>0){ ctx.save(); pop(ctx,905,1440,marks.kulkas); drawKulkas(ctx,905,1440,1.25); ctx.restore(); }
    if(marks.tenda>0){ ctx.save(); pop(ctx,545,1310,marks.tenda); drawTenda(ctx,545,1310,1.15); ctx.restore(); }
    if(marks.sepeda>0){ ctx.save(); pop(ctx,205,1285,marks.sepeda); drawSepeda(ctx,205,1285,0.95); ctx.restore(); }
    drawKardus(ctx,115,1440,130,120,'TITIP'); drawKardus(ctx,122,1320,110,100,'TITIP'); drawKardus(ctx,118,1220,92,84);
    if(marks.kwitansi>0){ ctx.save(); pop(ctx,928,965,marks.kwitansi);
      ctx.translate(928,965); ctx.scale(0.82,0.82); ctx.rotate(-0.1+Math.sin(t*2)*0.02);
      rr(ctx,-105,-140,210,280,10); shape(ctx,'#FFFFFF',6);
      text(ctx,'KWITANSI',0,-95,34,'#263238');
      for(let i=0;i<4;i++) line(ctx,-72,-48+i*38,72,-48+i*38,'#B0BEC5',7);
      text(ctx,'LUNAS?',0,92,36,'#E53935');
      ctx.restore(); }
  }
  else if(sceneId==='flashback'){
    // halaman rumah: rumah kiri, pagar, rumput
    ctx.fillStyle='#A5D6A7'; ctx.fillRect(0,1380,W,540);
    ctx.fillStyle='#81C784'; ctx.fillRect(0,1380,W,26);
    // rumah
    rr(ctx,60,640,560,760,10); shape(ctx,'#FFF3E0',7);
    ctx.beginPath(); ctx.moveTo(20,660); ctx.lineTo(340,440); ctx.lineTo(660,660); ctx.closePath(); shape(ctx,'#C62828',7);
    rr(ctx,120,760,170,190,10); shape(ctx,'#B3E5FC',6); line(ctx,205,760,205,950,OUT,5); line(ctx,120,855,290,855,OUT,5);
    rr(ctx,400,880,150,520,10); shape(ctx,'#6D4C41',6); circle(ctx,520,1150,11,'#FFC400',4);
    text(ctx,'RUMAH BIMO',340,700,34,'#5D4037');
    // garasi kecil kanan (pintu terbuka kosong -> terisi)
    rr(ctx,660,760,380,640,10); shape(ctx,'#FFE0B2',7);
    ctx.fillStyle='#78909C'; ctx.fillRect(700,840,300,560);
    rr(ctx,690,800,320,52,20); shape(ctx,'#90A4AE',6);
    text(ctx,'GARASI',850,782,32,'#5D4037');
    drawPohon(ctx,985,1400,0.95);
    // pagar depan
    for(let x=30;x<W;x+=86){ rr(ctx,x,1470,20,150,8); shape(ctx,'#EFEBE9',4); }
    line(ctx,0,1520,W,1520,'#D7CCC8',12);
    // titipan masuk garasi kanan
    if(marks.sepeda>0){ ctx.save(); pop(ctx,815,1300,marks.sepeda); drawSepeda(ctx,815,1300,0.78); ctx.restore(); }
    if(marks.kulkas>0){ ctx.save(); pop(ctx,950,1400,marks.kulkas); drawKulkas(ctx,950,1400,1.0); ctx.restore(); }
    if(marks.tenda>0){ ctx.save(); pop(ctx,850,1405,marks.tenda); drawTenda(ctx,850,1405,0.66); ctx.restore(); }
    // label flashback
    rr(ctx,330,352,420,76,38); shape(ctx,'rgba(38,50,56,0.88)',5);
    text(ctx,'— FLASHBACK —',540,392,38,'#FFC400');
    // tint sepia kenangan
    ctx.fillStyle='rgba(255,183,77,0.14)'; ctx.fillRect(0,0,W,H);
  }
  else if(sceneId==='jalan'){
    // rumah+garasi penuh di latar, jalan di depan
    rr(ctx,90,560,900,760,12); shape(ctx,'#FFF3E0',7);
    ctx.beginPath(); ctx.moveTo(50,590); ctx.lineTo(540,380); ctx.lineTo(1030,590); ctx.closePath(); shape(ctx,'#C62828',7);
    ctx.fillStyle='#78909C'; ctx.fillRect(600,700,340,620);
    rr(ctx,590,660,360,56,22); shape(ctx,'#90A4AE',6);
    text(ctx,'GARASI PENUH',770,640,32,'#5D4037');
    drawSepeda(ctx,700,1265,0.62); drawKulkas(ctx,878,1320,0.78);
    rr(ctx,170,720,190,210,10); shape(ctx,'#B3E5FC',6); line(ctx,265,720,265,930,OUT,5);
    rr(ctx,400,900,140,420,10); shape(ctx,'#6D4C41',6);
    drawPohon(ctx,120,1340,0.9);
    // trotoar + jalan
    ctx.fillStyle='#CFD8DC'; ctx.fillRect(0,1320,W,110);
    ctx.fillStyle='#455A64'; ctx.fillRect(0,1430,W,490);
    for(let x=20;x<W;x+=190){ rr(ctx,x,1650,110,22,11); shape(ctx,'#FFF59D',0); }
    // motor Bimo parkir di jalan
    drawMotor(ctx,295,1585,1.3,1);
    rr(ctx,120,1338,360,64,32); shape(ctx,'rgba(38,50,56,0.88)',5);
    text(ctx,'PARKIR DI JALAN',300,1371,32,'#FFFFFF');
  }
  else if(sceneId==='pintu-sore'){
    // fasad garasi sore, pintu rolling tertutup sebagian, papan tarif
    ctx.fillStyle='#FFCCBC'; ctx.fillRect(0,520,W,920);
    ctx.beginPath(); ctx.moveTo(0,560); ctx.lineTo(540,350); ctx.lineTo(W,560); ctx.closePath(); shape(ctx,'#8D3B2F',7);
    // pintu garasi
    rr(ctx,300,640,560,800,14); shape(ctx,'#90A4AE',8);
    for(let y=700;y<1440;y+=72) line(ctx,312,y,848,y,'rgba(38,50,56,0.5)',7);
    rr(ctx,520,1050,120,26,13); shape(ctx,'#37474F',5);
    text(ctx,'GARASI BIMO',580,612,36,'#5D4037');
    drawPohon(ctx,120,1440,1.0); drawPohon(ctx,975,1440,0.85);
    ctx.fillStyle='#A1887F'; ctx.fillRect(0,1440,W,480);
    ctx.strokeStyle='rgba(38,50,56,0.3)';ctx.lineWidth=5;
    for(let x=-160;x<W+160;x+=230){ ctx.beginPath();ctx.moveTo(x,1920);ctx.lineTo(x+150,1440);ctx.stroke(); }
    if(marks.tarif>0){ ctx.save(); pop(ctx,580,725,marks.tarif);
      ctx.translate(580,725); ctx.scale(0.84,0.84); ctx.rotate(-0.03);
      rr(ctx,-265,-190,530,380,22); shape(ctx,'#FFF8E1',8);
      rr(ctx,-265,-190,530,86,22); shape(ctx,'#E53935',6);
      text(ctx,'TARIF TITIPAN',0,-146,46,'#FFFFFF');
      text(ctx,'Lewat 3 hari:',0,-58,42,'#263238');
      text(ctx,'BAYAR PER HARI',0,8,52,'#C62828');
      text(ctx,'Berlaku buat semua!',0,82,38,'#263238');
      text(ctx,'— Lala —',0,142,34,'#78909C');
      ctx.restore(); }
  }
}

export function drawEndcard(ctx,t,start){
  const local=Math.max(0,t-start);
  const popS=Math.min(1.02,easeOutBack(ramp(local,0,0.3)));
  ctx.fillStyle=`rgba(10,16,28,${0.45*ease(ramp(local,0,0.3))})`; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.translate(540,800); ctx.scale(popS,popS);
  rr(ctx,-370,-270,740,540,44); shape(ctx,'rgba(27,38,44,0.97)',8);
  rr(ctx,-344,-244,688,488,34); ctx.strokeStyle='rgba(255,196,0,0.65)';ctx.lineWidth=4;ctx.stroke();
  text(ctx,'Garasi Kami,',0,-150,72,'#FFFFFF');
  text(ctx,'Gudang Dia',0,-66,72,'#FFC400');
  text(ctx,'Bagian berikutnya segera!',0,14,40,'#CFD8DC');
  const pulse=1+Math.sin(Math.max(0,local-0.3)*4.2)*0.025*ramp(local,0.3,0.7);
  ctx.save();ctx.translate(0,128);ctx.scale(pulse,pulse);
  rr(ctx,-280,-58,560,116,58); shape(ctx,'#FFC400',7);
  text(ctx,'KOMEN DI BAWAH',0,4,50,'#212121'); ctx.restore();
  const bob=Math.sin(local*4.2)*7;
  ctx.beginPath();ctx.moveTo(-30,222+bob);ctx.lineTo(30,222+bob);ctx.lineTo(0,258+bob);ctx.closePath();shape(ctx,'#FFFFFF',5);
  ctx.restore();
}

const MOOD_TINT={ceria:'rgba(255,183,77,0.05)',sore:'rgba(255,112,67,0.10)',malam:'rgba(38,50,56,0.12)',flash:'rgba(255,183,77,0.08)'};
const _vig={};
export function drawVignette(ctx,t,mood){
  let c=_vig[mood];
  if(!c){ c=document.createElement('canvas'); c.width=W;c.height=H;
    const x=c.getContext('2d');
    x.fillStyle=MOOD_TINT[mood]||MOOD_TINT.ceria; x.fillRect(0,0,W,H);
    const g=x.createRadialGradient(540,900,420,540,960,1240);
    g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(0.72,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(10,16,20,0.34)');
    x.fillStyle=g; x.fillRect(0,0,W,H); _vig[mood]=c; }
  ctx.drawImage(c,0,0);
}
