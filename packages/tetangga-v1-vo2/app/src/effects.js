// effects.js — Tetangga V1 "Pinjam Sehari, Baliknya Setahun"
// Latar prosedural per scene + prop pinjaman + hujan + endcard. Deterministik.
const W=1080,H=1920,OUT='#263238';
const FONT='"Arial Rounded MT Bold", Arial, Helvetica, sans-serif';
const clamp01=v=>Math.max(0,Math.min(1,v));
const lerp=(a,b,k)=>a+(b-a)*k;
const ramp=(t,a,b)=>clamp01((t-a)/(b-a));
const ease=v=>{v=clamp01(v);return v*v*(3-2*v);};
const easeOutBack=v=>{v=clamp01(v);const c=1.70158,u=v-1;return 1+(c+1)*u*u*u+c*u*u;};
const hash=n=>{let x=(n*2654435761)>>>0;x^=x>>13;x=(x*1274126177)>>>0;x^=x>>16;return (x>>>0)/4294967296;};
function rr(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function shape(ctx,fill,lw=6){if(fill){ctx.fillStyle=fill;ctx.fill();}if(lw>0){ctx.strokeStyle=OUT;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.stroke();}}
function line(ctx,x1,y1,x2,y2,color,lw){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap='round';ctx.stroke();}
function circle(ctx,x,y,r,fill,lw=6){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);shape(ctx,fill,lw);}
function ellipse(ctx,x,y,rx,ry,fill,lw=0,rot=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,Math.PI*2);shape(ctx,fill,lw);}
function text(ctx,str,x,y,size,color,align='center',weight=800){ctx.font=`${weight} ${size}px ${FONT}`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(str,x,y);}

function sky(ctx,top,bot){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
function sun(ctx,x,y,t){circle(ctx,x,y,62,'#FFD54F',6);for(let i=0;i<8;i++){const a=i/8*Math.PI*2+t*0.15;line(ctx,x+Math.cos(a)*78,y+Math.sin(a)*78,x+Math.cos(a)*104,y+Math.sin(a)*104,'#FFB300',9);}}
function cloud(ctx,x,y,s,fill='#FFFFFF'){ellipse(ctx,x,y,90*s,42*s,fill,5);ellipse(ctx,x-60*s,y+14*s,58*s,32*s,fill,5);ellipse(ctx,x+62*s,y+14*s,62*s,34*s,fill,5);}
function house(ctx,wall,roof,night=false){
  // rumah Bimo latar: atap, dinding, pintu tengah-atas, jendela
  ctx.beginPath();ctx.moveTo(40,560);ctx.lineTo(540,300);ctx.lineTo(1040,560);ctx.closePath();shape(ctx,roof,8);
  rr(ctx,110,540,860,820,18);shape(ctx,wall,8);
  for(let y=620;y<1340;y+=90)line(ctx,120,y,960,y,'rgba(0,0,0,0.08)',4);
  // pintu
  rr(ctx,450,760,180,600,14);shape(ctx,night?'#5D4037':'#795548',7);
  rr(ctx,478,800,124,220,10);shape(ctx,night?'#FFE082':'#B3E5FC',5);
  circle(ctx,600,1080,13,'#FFC400',4);
  // jendela kiri kanan
  for(const x of [190,760]){rr(ctx,x,700,150,190,12);shape(ctx,night?'#FFE082':'#B3E5FC',6);line(ctx,x+75,700,x+75,890,OUT,5);line(ctx,x,795,x+150,795,OUT,5);
    rr(ctx,x-12,890,174,34,8);shape(ctx,'#8D6E63',5);
    for(let i=0;i<4;i++)circle(ctx,x+24+i*36,884,15,i%2?'#EF5350':'#FFCA28',4);}
  // nomor rumah
  rr(ctx,672,760,86,54,10);shape(ctx,'#FFF8E1',5);text(ctx,'12',715,789,34,OUT);
}
function ground(ctx,color='#7CB342',path='#D7CCC8'){
  ctx.fillStyle=color;ctx.fillRect(0,1360,W,H-1360);
  ctx.beginPath();ctx.moveTo(430,1360);ctx.lineTo(650,1360);ctx.lineTo(800,H);ctx.lineTo(280,H);ctx.closePath();shape(ctx,path,0);
  for(let i=0;i<50;i++){const x=hash(i*3+1)*W,y=1380+hash(i*3+2)*500;line(ctx,x,y,x+6,y-26,'rgba(46,125,50,0.55)',5);}
}
function fence(ctx,y=1280){for(let x=20;x<W;x+=86){rr(ctx,x,y,54,190,10);shape(ctx,'#A1887F',5);}line(ctx,0,y+52,W,y+52,'#8D6E63',16);line(ctx,0,y+132,W,y+132,'#8D6E63',16);}
function plant(ctx,t,x,baseY,s=1){rr(ctx,x-42*s,baseY-70*s,84*s,76*s,10);shape(ctx,'#C65D3B',6);
  for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*0.34+Math.sin(t*1.6+i)*0.05;
    line(ctx,x,baseY-66*s,x+Math.cos(a)*105*s,baseY-66*s+Math.sin(a)*105*s,'#2E7D32',11*s);
    ellipse(ctx,x+Math.cos(a)*112*s,baseY-66*s+Math.sin(a)*112*s,26*s,14*s,'#43A047',4,a);}}
function lampGlow(ctx,x,y,t){const g=ctx.createRadialGradient(x,y,10,x,y,300);g.addColorStop(0,'rgba(255,213,79,0.55)');g.addColorStop(1,'rgba(255,213,79,0)');ctx.fillStyle=g;ctx.fillRect(x-300,y-300,600,600);
  line(ctx,x,y-150,x,y-44,OUT,7);ctx.beginPath();ctx.moveTo(x-58,y);ctx.lineTo(x+58,y);ctx.lineTo(x+34,y-52);ctx.lineTo(x-34,y-52);ctx.closePath();shape(ctx,'#37474F',6);
  circle(ctx,x,y+16,24,'#FFE082',5);}

export function drawBackground(ctx,t,sceneId){
  ctx.save();
  if(sceneId==='jemuran'){
    sky(ctx,'#81D4FA','#E1F5FE');sun(ctx,920,300,t);cloud(ctx,240+Math.sin(t*0.2)*16,330,1);cloud(ctx,640,250,0.7);
    house(ctx,'#FFE0B2','#C65D3B');ground(ctx);fence(ctx,1330);
    // tali jemuran + baju
    line(ctx,40,620,1040,560,OUT,6);
    const cols=['#EF5350','#42A5F5','#FFCA28','#66BB6A','#AB47BC'];
    for(let i=0;i<5;i++){const x=120+i*190,y=612-i*11+Math.sin(t*2+i)*5;
      rr(ctx,x,y,120,150,12);shape(ctx,cols[i],6);line(ctx,x,y+36,x+120,y+36,'rgba(255,255,255,0.65)',9);}
    plant(ctx,t,80,1500,1);plant(ctx,t,1000,1500,1);
  } else if(sceneId==='garasi'){
    sky(ctx,'#455A64','#263238');
    rr(ctx,60,330,960,1080,20);shape(ctx,'#546E7A',8);
    for(let y=400;y<1400;y+=86)line(ctx,70,y,1010,y,'rgba(0,0,0,0.18)',6); // rolling door
    // rak perkakas kiri
    rr(ctx,84,560,240,560,14);shape(ctx,'#37474F',7);
    for(let r=0;r<3;r++){const y=700+r*170;line(ctx,94,y,314,y,'#90A4AE',12);
      for(let i=0;i<3;i++){rr(ctx,112+i*70,y-92,52,92,8);shape(ctx,['#FFCA28','#EF5350','#42A5F5'][(r+i)%3],5);}}
    text(ctx,'GARASI',820,470,54,'#FFE082');
    // ban + kardus kanan
    circle(ctx,900,1240,96,'#263238',8);circle(ctx,900,1240,44,'#B0BEC5',6);
    rr(ctx,760,960,210,170,10);shape(ctx,'#BCAAA4',6);line(ctx,760,1045,970,1045,OUT,5);
    ground(ctx,'#78909C','#90A4AE');lampGlow(ctx,540,470,t);
  } else if(sceneId==='hujan'){
    sky(ctx,'#37474F','#546E7A');cloud(ctx,260,320,1.2,'#78909C');cloud(ctx,760,270,1,'#607D8B');
    house(ctx,'#BCAAA4','#5D4037');ground(ctx,'#558B2F','#A1887F');fence(ctx,1330);
    // genangan
    for(let i=0;i<6;i++)ellipse(ctx,130+hash(i*7)*820,1480+hash(i*7+2)*330,90,18,'rgba(129,212,250,0.55)',0);
    plant(ctx,t,80,1500,1);plant(ctx,t,1000,1500,1);
  } else if(sceneId==='malam'||sceneId==='endcard'){
    sky(ctx,'#102027','#263238');
    for(let i=0;i<70;i++){const x=hash(i*5+1)*W,y=hash(i*5+2)*620;circle(ctx,x,y,2+hash(i)*3,'rgba(255,255,255,0.85)',0);}
    circle(ctx,905,330,54,'#FFF9C4',5);circle(ctx,882,316,46,'#102027',0); // bulan sabit
    house(ctx,'#8D6E63','#4E342E',true);ground(ctx,'#33691E','#6D4C41');fence(ctx,1330);
    lampGlow(ctx,540,600,t);plant(ctx,t,80,1500,1);plant(ctx,t,1000,1500,1);
  } else { // teras siang
    sky(ctx,'#81D4FA','#E1F5FE');sun(ctx,150,300,t);cloud(ctx,700+Math.sin(t*0.2)*16,300,1);cloud(ctx,360,240,0.7);
    house(ctx,'#FFE0B2','#C65D3B');ground(ctx);fence(ctx,1330);
    plant(ctx,t,80,1500,1.1);plant(ctx,t,1000,1500,1.1);
    // sepeda kecil kanan bawah
    circle(ctx,880,1560,52,'rgba(0,0,0,0)',7);circle(ctx,1010,1560,52,'rgba(0,0,0,0)',7);
    line(ctx,880,1560,945,1470,'#EF5350',10);line(ctx,945,1470,1010,1560,'#EF5350',10);line(ctx,945,1470,925,1560,'#EF5350',10);
  }
  ctx.restore();
}

// ---------- props pinjaman ----------
function ladder(ctx,x,y,s=1,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);
  line(ctx,-52,0,-30,-430,'#8D6E63',22);line(ctx,52,0,30,-430,'#8D6E63',22);
  for(let i=0;i<6;i++){const yy=-56-i*66,k=1-i*0.045;line(ctx,-50*k,yy,50*k,yy,'#BCAAA4',17);}
  ctx.restore();}
function kerupukTray(ctx,x,y,t){ellipse(ctx,x,y,150,34,'#D7CCC8',6);
  for(let i=0;i<9;i++){const kx=x-104+(i%5)*52,ky=y-24-Math.floor(i/5)*30+Math.sin(t*2+i)*2;
    circle(ctx,kx,ky,27,i%2?'#FFF3E0':'#FFE0B2',5);circle(ctx,kx,ky,11,'rgba(198,93,59,0.35)',0);}}
function drill(ctx,x,y,rot=0,withBit=true){ctx.save();ctx.translate(x,y);ctx.rotate(rot);
  rr(ctx,-96,-42,168,84,20);shape(ctx,'#FB8C00',7);
  rr(ctx,58,-26,64,52,10);shape(ctx,'#37474F',6);
  if(withBit)line(ctx,122,0,196,0,'#B0BEC5',13); else {text(ctx,'?',160,-2,52,'#E53935');}
  rr(ctx,-64,34,52,104,14);shape(ctx,'#37474F',6);rr(ctx,-70,128,88,34,10);shape(ctx,'#263238',5);
  circle(ctx,-40,0,17,'#FFE082',4);ctx.restore();}
function umbrella(ctx,x,y,t,open=1){ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*1.8)*0.05);
  line(ctx,0,0,0,250,OUT,13);
  ctx.beginPath();ctx.moveTo(0,250);ctx.arc(28,250,28,Math.PI,0,true);ctx.strokeStyle=OUT;ctx.lineWidth=13;ctx.stroke();
  const r=210*open;
  ctx.beginPath();ctx.moveTo(-r,10);
  for(let i=0;i<5;i++){const x0=-r+i*(2*r/5);ctx.quadraticCurveTo(x0+r/5,-64,x0+2*r/5,10);}
  ctx.quadraticCurveTo(0,-300*open,-r,10);ctx.closePath();shape(ctx,'#E53935',7);
  for(let i=-2;i<=2;i++)line(ctx,0,-238*open,i*r/2.4,4,'rgba(255,255,255,0.55)',7);
  line(ctx,0,-238*open,0,-286*open,OUT,11);ctx.restore();}
function papan(ctx,x,y,t,pop=1){ctx.save();ctx.translate(x,y);ctx.scale(pop,pop);
  line(ctx,-120,190,-120,430,'#5D4037',24);line(ctx,120,190,120,430,'#5D4037',24);
  rr(ctx,-215,-230,430,430,22);shape(ctx,'#FFF8E1',9);
  rr(ctx,-215,-230,430,86,22);shape(ctx,'#FFC400',7);
  text(ctx,'DAFTAR PINJAMAN',0,-186,40,OUT);
  const rows=[['1. Tangga','seminggu'],['2. Bor','mata hilang'],['3. Payung','kemarau']];
  rows.forEach((r,i)=>{const yy=-92+i*96;
    rr(ctx,-188,yy-36,376,72,14);shape(ctx,i%2?'#FFECB3':'#FFFFFF',4);
    text(ctx,r[0],-168,yy,38,OUT,'left');text(ctx,r[1],168,yy,30,'#C62828','right');});
  ctx.restore();}
function sparkle(ctx,x,y,r,color){ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.moveTo(0,-r);ctx.quadraticCurveTo(r*0.18,-r*0.18,r,0);ctx.quadraticCurveTo(r*0.18,r*0.18,0,r);ctx.quadraticCurveTo(-r*0.18,r*0.18,-r,0);ctx.quadraticCurveTo(-r*0.18,-r*0.18,0,-r);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.restore();}

export function drawProps(ctx,t,sceneId){
  ctx.save();
  if(sceneId==='teras'){ ladder(ctx,880,1420,0.92,0.06); }
  if(sceneId==='jemuran'){ ladder(ctx,540,1400,1.05,0); kerupukTray(ctx,540,922,t);
    if(t>=13.747&&t<16.797)sparkle(ctx,700,860,30,'rgba(255,196,0,0.9)'); }
  if(sceneId==='garasi'){
    if(t<21.306)drill(ctx,540,1040,-0.12,true);
    else {drill(ctx,540,1040,-0.12,false);
      if(t<24.552)text(ctx,'MATA BOR HILANG!',540,850,52,'#FF5252');}
  }
  if(sceneId==='hujan'){
    const dry=t>=32.399;
    umbrella(ctx,540,dry?1080:960,t,dry?0.55:1);
    if(dry){sun(ctx,150,300,t);text(ctx,'KEMARAU',540,560,58,'#FFB300');}
  }
  if(sceneId==='malam'||sceneId==='endcard'){
    const pop=easeOutBack(ramp(t,39.952,40.675));
    papan(ctx,540,1010,t,Math.max(0.01,pop));
    if(t>=52.089&&t<55.945){const k=1-ramp(t,52.089,55.945);
      for(let i=0;i<6;i++){const a=i/6*Math.PI*2;sparkle(ctx,540+Math.cos(a)*270,830+Math.sin(a)*220,22+16*k,`rgba(255,196,0,${0.4+0.6*k})`);}}
  }
  ctx.restore();
}

export function drawRain(ctx,t,intensity){
  const k=clamp01(intensity??0);if(k<=0.01)return;ctx.save();
  const count=Math.round(150*k);ctx.lineCap='round';
  for(let i=0;i<count;i++){const speed=1250+hash(i*11+1)*650,len=44+hash(i*11+2)*46;
    const x0=hash(i*11+3)*(W+260)-130;
    const y=((hash(i*11+4)*(H+200)+t*speed)%(H+200))-100,x=x0-y*0.14;
    ctx.strokeStyle=`rgba(179,229,252,${0.28+hash(i*11+5)*0.4})`;ctx.lineWidth=3+hash(i*11+6)*3;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-len*0.14,y+len);ctx.stroke();}
  ctx.restore();
}

export function drawEndcard(ctx,t){
  const local=Math.max(0,t-64.932),pop=Math.min(1.02,easeOutBack(ramp(local,0,0.3)));
  ctx.save();ctx.fillStyle=`rgba(16,24,28,${0.42*ease(ramp(local,0,0.3))})`;ctx.fillRect(0,0,W,H);
  ctx.translate(540,848);ctx.scale(pop,pop);
  rr(ctx,-360,-260,720,520,44);shape(ctx,'rgba(27,38,44,0.96)',8);
  rr(ctx,-336,-236,672,472,34);ctx.strokeStyle='rgba(255,196,0,0.65)';ctx.lineWidth=4;ctx.stroke();
  sparkle(ctx,-300,-176,24,'#FFC400');sparkle(ctx,300,-176,24,'#FFC400');
  text(ctx,'Besok dia',0,-128,70,'#FFFFFF');
  text(ctx,'pinjam apa lagi?',0,-40,70,'#FFC400');
  const pulse=1+Math.sin(Math.max(0,local-0.3)*4.2)*0.025*ramp(local,0.3,0.7);
  ctx.save();ctx.translate(0,110);ctx.scale(pulse,pulse);
  rr(ctx,-262,-58,524,116,58);shape(ctx,'#FFC400',7);
  text(ctx,'KOMEN DI BAWAH',0,4,54,'#212121');ctx.restore();
  const bob=Math.sin(local*4.2)*7;
  ctx.beginPath();ctx.moveTo(-30,200+bob);ctx.lineTo(30,200+bob);ctx.lineTo(0,236+bob);ctx.closePath();shape(ctx,'#FFFFFF',5);
  ctx.restore();
}

const MOOD_TINT={ceria:'rgba(255,183,77,0.05)',hujan:'rgba(84,110,122,0.14)',malam:'rgba(38,50,56,0.16)'};
const _cache={};
export function drawVignette(ctx,t,mood){
  let c=_cache[mood];
  if(!c){c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    x.fillStyle=MOOD_TINT[mood]||MOOD_TINT.ceria;x.fillRect(0,0,W,H);
    const g=x.createRadialGradient(540,900,420,540,960,1240);
    g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(0.72,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,16,20,0.34)');
    x.fillStyle=g;x.fillRect(0,0,W,H);_cache[mood]=c;}
  ctx.drawImage(c,0,0);
}
