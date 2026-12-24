// effects.js — Versi 3 "Yang Dipinjam Terakhir": latar scene pindah
// teras -> dapur -> halaman -> jalan pindahan -> teras malam -> endcard.
const OUT='#263238';
const clamp01=v=>Math.max(0,Math.min(1,v));
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function fs(ctx,fill,lw=6){if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=OUT;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.stroke();}
function cloud(ctx,x,y,s){ctx.fillStyle='rgba(255,255,255,.92)';for(const[dx,dy,r]of[[0,0,46],[52,8,36],[-52,10,34],[18,-22,38]]){ctx.beginPath();ctx.arc(x+dx*s,y+dy*s,r*s,0,7);ctx.fill();}}
function plant(ctx,x,y,s=1){ctx.fillStyle='#8D6E63';rr(ctx,x-34*s,y-44*s,68*s,48*s,8*s);fs(ctx,'#A1887F',5);
  ctx.strokeStyle='#2E7D32';ctx.lineWidth=7*s;ctx.lineCap='round';
  for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(x,y-40*s);ctx.quadraticCurveTo(x+i*26*s,y-110*s,x+i*40*s,y-150*s+Math.abs(i)*16*s);ctx.stroke();
    ctx.fillStyle=i%2?'#43A047':'#66BB6A';ctx.beginPath();ctx.ellipse(x+i*40*s,y-152*s+Math.abs(i)*16*s,20*s,11*s,i*.6,0,7);ctx.fill();}}
function window_(ctx,x,y,w,h,night=false){rr(ctx,x,y,w,h,14);fs(ctx,night?'#1A237E':'#B3E5FC',8);
  ctx.strokeStyle=OUT;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x+w/2,y);ctx.lineTo(x+w/2,y+h);ctx.moveTo(x,y+h/2);ctx.lineTo(x+w,y+h/2);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(x+18,y+h-16);ctx.lineTo(x+w*.45,y+16);ctx.lineTo(x+w*.68,y+16);ctx.lineTo(x+44,y+h-16);ctx.fill();
  if(night){ctx.fillStyle='#FFF9C4';for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(x+30+((i*67)%(w-60)),y+34+((i*43)%(h-70)),4,0,7);ctx.fill();}}}
function lamp(ctx,x,y,t){ctx.strokeStyle=OUT;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x,y-90);ctx.lineTo(x,y);ctx.stroke();
  const g=ctx.createRadialGradient(x,y+34,8,x,y+34,240);g.addColorStop(0,'rgba(255,213,79,.55)');g.addColorStop(1,'rgba(255,213,79,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y+34,240,0,7);ctx.fill();
  ctx.beginPath();ctx.moveTo(x-52,y+26);ctx.lineTo(x+52,y+26);ctx.lineTo(x+26,y-24);ctx.lineTo(x-26,y-24);ctx.closePath();fs(ctx,'#FFCA28',6);
  ctx.fillStyle='#FFF59D';ctx.beginPath();ctx.arc(x,y+38,20+Math.sin(t*7)*1.5,0,7);ctx.fill();}

export function drawBackground(ctx,t,sceneId){
  const W=1080,H=1920;
  if(sceneId==='dapur'){
    ctx.fillStyle='#FFF3E0';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(141,110,99,.28)';ctx.lineWidth=3;
    for(let x=0;x<=W;x+=90){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,1420);ctx.stroke();}
    for(let y=0;y<=1420;y+=90){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    window_(ctx,640,240,330,380);
    // lemari atas
    for(let i=0;i<3;i++){rr(ctx,70+i*185,250,165,250,12);fs(ctx,'#FFAB91',7);ctx.fillStyle=OUT;ctx.beginPath();ctx.arc(70+i*185+140,380,9,0,7);ctx.fill();}
    // meja dapur + kompor + panci
    rr(ctx,40,1150,1000,60,10);fs(ctx,'#8D6E63',7);
    rr(ctx,40,1210,1000,300,8);fs(ctx,'#BCAAA4',6);
    rr(ctx,720,1088,240,64,10);fs(ctx,'#37474F',6);
    ctx.fillStyle='#263238';ctx.beginPath();ctx.arc(790,1120,30,0,7);ctx.arc(890,1120,30,0,7);ctx.fill();
    rr(ctx,752,1000,150,92,16);fs(ctx,'#90A4AE',6);rr(ctx,742,978,170,30,14);fs(ctx,'#607D8B',6);
    const steam=Math.sin(t*3)*8;ctx.strokeStyle='rgba(120,144,156,.7)';ctx.lineWidth=7;ctx.lineCap='round';
    for(const dx of[-34,0,34]){ctx.beginPath();ctx.moveTo(827+dx,960);ctx.quadraticCurveTo(827+dx+steam,905,827+dx-steam,855);ctx.stroke();}
    // kulkas + gelas
    rr(ctx,80,700,210,450,18);fs(ctx,'#B0BEC5',7);ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(80,850);ctx.lineTo(290,850);ctx.stroke();
    ctx.fillStyle='#E53935';ctx.beginPath();ctx.arc(140,780,17,0,7);ctx.fill();ctx.fillStyle='#FDD835';ctx.beginPath();ctx.arc(205,800,15,0,7);ctx.fill();
    ctx.fillStyle='#D7CCC8';ctx.fillRect(0,1510,W,410);
    ctx.strokeStyle='rgba(93,64,55,.35)';for(let x=0;x<W;x+=180){ctx.beginPath();ctx.moveTo(x,1510);ctx.lineTo(x-70,H);ctx.stroke();}
    return;
  }
  if(sceneId==='halaman'||sceneId==='jalan'){
    const sky=ctx.createLinearGradient(0,0,0,1250);sky.addColorStop(0,'#4FC3F7');sky.addColorStop(1,'#E1F5FE');
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#FFD54F';ctx.beginPath();ctx.arc(920,250,82,0,7);ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=6;ctx.stroke();
    cloud(ctx,240+Math.sin(t*.13)*22,270,1.05);cloud(ctx,700+Math.sin(t*.1+2)*18,420,.8);
    // rumah tetangga
    for(const[hx,c,roof]of[[30,'#FFE0B2','#C62828'],[640,'#C8E6C9','#2E7D32']]){
      rr(ctx,hx,720,410,520,8);fs(ctx,c,7);
      ctx.beginPath();ctx.moveTo(hx-36,730);ctx.lineTo(hx+205,540);ctx.lineTo(hx+446,730);ctx.closePath();fs(ctx,roof,8);
      window_(ctx,hx+52,810,120,150);rr(ctx,hx+238,880,118,360,10);fs(ctx,'#6D4C41',7);}
    if(sceneId==='halaman'){
      ctx.fillStyle='#66BB6A';ctx.fillRect(0,1240,W,680);
      ctx.fillStyle='#81C784';for(let i=0;i<26;i++){const gx=(i*173)%W,gy=1300+((i*97)%520);ctx.fillRect(gx,gy,7,30);}
      // pagar
      ctx.fillStyle='#EFEBE9';for(let x=18;x<W;x+=92){rr(ctx,x,1130,44,240,8);fs(ctx,'#FAFAFA',5);}
      ctx.fillStyle='#D7CCC8';ctx.fillRect(0,1196,W,26);ctx.fillRect(0,1296,W,26);
      plant(ctx,120,1560,1.15);plant(ctx,965,1580,1.0);
    }else{
      ctx.fillStyle='#9E9E9E';ctx.fillRect(0,1240,W,680);
      ctx.fillStyle='#757575';ctx.fillRect(0,1240,W,44);
      ctx.fillStyle='#FFF59D';for(let x=-40;x<W;x+=230){const off=(t*260)%230;rr(ctx,x-off+230,1560,130,26,12);ctx.fill();}
      ctx.fillStyle='#66BB6A';ctx.fillRect(0,1820,W,100);
      // tumpukan kardus pindahan di tepi
      drawBox(ctx,120,1470,210,170);drawBox(ctx,170,1310,170,160);drawBox(ctx,880,1490,190,160);
    }
    return;
  }
  // teras / teras-malam / endcard
  const night=sceneId==='teras-malam'||sceneId==='endcard';
  ctx.fillStyle=night?'#283593':'#FFE082';ctx.fillRect(0,0,W,H);
  ctx.fillStyle=night?'#1A237E':'#FFECB3';ctx.fillRect(0,0,W,560);
  if(night){ctx.fillStyle='#FFF9C4';for(let i=0;i<46;i++){const sx=(i*211)%W,sy=(i*137)%520;ctx.globalAlpha=.5+((i*37)%50)/100;ctx.beginPath();ctx.arc(sx,sy,3.4,0,7);ctx.fill();}ctx.globalAlpha=1;
    ctx.fillStyle='#FFF59D';ctx.beginPath();ctx.arc(905,235,64,0,7);ctx.fill();ctx.fillStyle='#1A237E';ctx.beginPath();ctx.arc(872,215,56,0,7);ctx.fill();}
  else{ctx.fillStyle='#FFD54F';ctx.beginPath();ctx.arc(915,240,76,0,7);ctx.fill();cloud(ctx,230,250,.95);}
  // dinding rumah + atap teras
  rr(ctx,60,520,960,1010,10);fs(ctx,night?'#5D4037':'#FFCCBC',8);
  ctx.beginPath();ctx.moveTo(10,560);ctx.lineTo(540,340);ctx.lineTo(1070,560);ctx.lineTo(1070,640);ctx.lineTo(10,640);ctx.closePath();fs(ctx,night?'#4E342E':'#C62828',8);
  window_(ctx,110,730,280,340,night);window_(ctx,690,730,280,340,night);
  rr(ctx,445,760,190,770,14);fs(ctx,night?'#3E2723':'#6D4C41',8);
  ctx.fillStyle='#FFCA28';ctx.beginPath();ctx.arc(600,1160,14,0,7);ctx.fill();
  if(night)lamp(ctx,540,690,t);else lamp(ctx,540,690,t);
  // lantai teras
  ctx.fillStyle=night?'#4E342E':'#BCAAA4';ctx.fillRect(0,1530,W,390);
  ctx.strokeStyle='rgba(38,50,56,.35)';ctx.lineWidth=4;for(let x=0;x<W;x+=180){ctx.beginPath();ctx.moveTo(x,1530);ctx.lineTo(x-80,H);ctx.stroke();}
  ctx.beginPath();ctx.moveTo(0,1530);ctx.lineTo(W,1530);ctx.stroke();
  plant(ctx,115,1600,1.2);plant(ctx,970,1620,1.05);
  // keset
  rr(ctx,400,1640,280,64,16);fs(ctx,night?'#6A1B9A':'#26A69A',6);
}
function drawBox(ctx,x,y,w,h){rr(ctx,x,y,w,h,8);fs(ctx,'#D7A86E',7);
  ctx.strokeStyle='rgba(93,64,55,.65)';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x+w/2,y);ctx.lineTo(x+w/2,y+h);ctx.moveTo(x,y+34);ctx.lineTo(x+w,y+34);ctx.stroke();
  ctx.fillStyle='#5D4037';ctx.font='800 30px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText('PINDAH',x+w/2,y+h/2+40);}
function drawMotor(ctx,x,y,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.strokeStyle=OUT;ctx.lineWidth=13;ctx.lineCap='round';
  for(const wx of[-118,118]){ctx.fillStyle='#263238';ctx.beginPath();ctx.arc(wx,0,58,0,7);ctx.fill();
    ctx.fillStyle='#ECEFF1';ctx.beginPath();ctx.arc(wx,0,26,0,7);ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=6;ctx.stroke();}
  ctx.strokeStyle='#C62828';ctx.lineWidth=26;ctx.beginPath();ctx.moveTo(-118,0);ctx.quadraticCurveTo(-40,-108,60,-96);ctx.quadraticCurveTo(118,-88,118,0);ctx.stroke();
  ctx.strokeStyle=OUT;ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(96,-92);ctx.lineTo(138,-168);ctx.stroke();
  ctx.beginPath();ctx.moveTo(112,-168);ctx.lineTo(168,-150);ctx.stroke();
  rr(ctx,-128,-138,150,34,16);fs(ctx,'#263238',6);
  ctx.fillStyle='#FFF59D';ctx.beginPath();ctx.arc(146,-128,24,0,7);ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=6;ctx.stroke();
  rr(ctx,-58,-78,96,66,14);fs(ctx,'#EF5350',6);
  ctx.restore();}
function drawKTP(ctx,x,y,rot=0,s=1){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);
  rr(ctx,-105,-66,210,132,16);fs(ctx,'#E3F2FD',7);
  ctx.fillStyle='#1565C0';ctx.fillRect(-105,-66,210,40);
  ctx.fillStyle='#fff';ctx.font='800 27px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText('KTP',0,-36);
  ctx.fillStyle='#90CAF9';ctx.beginPath();ctx.arc(-58,16,27,0,7);ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=4;ctx.stroke();
  ctx.fillStyle='#546E7A';for(let i=0;i<3;i++)ctx.fillRect(-16,-2+i*24,92-i*18,11);
  ctx.restore();}
function drawCharger(ctx,x,y,t){ctx.strokeStyle=OUT;ctx.lineWidth=8;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+90,y+70+Math.sin(t*4)*8,x+36,y+150);ctx.stroke();
  rr(ctx,x-42,y-58,84,66,14);fs(ctx,'#FAFAFA',7);
  ctx.fillStyle=OUT;ctx.fillRect(x-24,y-92,13,36);ctx.fillRect(x+11,y-92,13,36);
  ctx.fillStyle='#FFCA28';ctx.beginPath();ctx.moveTo(x+6,y-44);ctx.lineTo(x-20,y-8);ctx.lineTo(x-2,y-8);ctx.lineTo(x-10,y+2);ctx.lineTo(x+22,y-32);ctx.lineTo(x+3,y-32);ctx.closePath();ctx.fill();}

// Prop per scene, digambar sesudah karakter (koordinat dunia 1080x1920).
export function drawProps(ctx,t,sceneId,extra={}){
  if(sceneId==='teras'&&extra.charger)drawCharger(ctx,690,1010,t);
  if(sceneId==='dapur'&&extra.ktp)drawKTP(ctx,835,990,-.12,.95);
  if(sceneId==='halaman'){drawMotor(ctx,300,1505,.92);if(extra.ktp)drawKTP(ctx,760,1010,-.14,1);}
  if(sceneId==='jalan'){drawBox(ctx,470,1030,250,205);} // kardus dipanggul Bimo (di depan badan)
  if(sceneId==='teras-malam'&&extra.ktp)drawKTP(ctx,795,985,.12,1.12);
}
export function drawVignette(ctx,t,sceneId){
  const g=ctx.createRadialGradient(540,900,520,540,960,1250);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,sceneId==='teras-malam'||sceneId==='endcard'?'rgba(8,10,40,.42)':'rgba(38,50,56,.20)');
  ctx.fillStyle=g;ctx.fillRect(0,0,1080,1920);
}
export function drawEndcard(ctx,t,start){
  const p=clamp01((t-start)/.55),e=1-Math.pow(1-p,3);
  ctx.save();ctx.globalAlpha=e;ctx.translate(540,760);ctx.scale(.9+.1*e,.9+.1*e);ctx.translate(-540,-760);
  rr(ctx,90,470,900,580,44);fs(ctx,'rgba(18,24,28,.88)',7);
  ctx.textAlign='center';ctx.fillStyle='#FFCA28';ctx.font='800 44px system-ui,sans-serif';
  ctx.fillText('TETANGGA YANG SUKA MINJAM',540,585);
  ctx.fillStyle='#fff';ctx.font='900 96px system-ui,sans-serif';
  ctx.fillText('YANG DIPINJAM',540,715);ctx.fillText('TERAKHIR',540,825);
  ctx.fillStyle='#80CBC4';ctx.font='800 52px system-ui,sans-serif';
  ctx.fillText('Bersambung...',540,945);
  ctx.restore();
}
