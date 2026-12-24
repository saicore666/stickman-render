import { TL } from './timeline.js';
const INK='#141414';
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function circle(c,x,y,r,fill,stroke=true){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=8;c.strokeStyle=INK;c.stroke();}}
function text(c,s,x,y,size,color='#fff',align='center',weight=900){c.font=`${weight} ${size}px Arial, sans-serif`;c.textAlign=align;c.textBaseline='middle';c.lineWidth=Math.max(4,size/9);c.strokeStyle=INK;c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y);}
export function sceneAt(t){return TL.scenes.find(s=>t>=s.start&&t<s.end)||TL.scenes[TL.scenes.length-1];}
function lineAt(t){return TL.lines.find(l=>t>=l.start&&t<l.end);}
const STATE={
1:{time:'16.52',bat:'9%',steam:0,expr:{Raka:'kesal'}},
2:{time:'16.00',bat:'24%',steam:3,expr:{Raka:'lega'},label:'MUNDUR — 16.00'},
3:{time:'16.24',bat:'18%',steam:1,expr:{Raka:'bosan',BuSari:'ramah'}},
4:{time:'16.41',bat:'12%',steam:0.3,expr:{Raka:'bosan'}},
5:{time:'16.52',bat:'9%',steam:0,expr:{Raka:'kesal'},label:'SEKARANG — 16.52'},
6:{time:'16.55',bat:'8%',steam:0,expr:{Raka:'bengong',Bimo:'santai'}},
7:{time:'16.55',bat:'⚡ dicas',steam:3,expr:{Raka:'lega',Bimo:'santai'}},
};
function drawClock(c,x,y,r,time){
  circle(c,x,y,r,'#FFF8E1');const [h,m]=time.split('.').map(Number);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(x+Math.sin(a)*(r-14),y-Math.cos(a)*(r-14));c.lineTo(x+Math.sin(a)*(r-28),y-Math.cos(a)*(r-28));c.lineWidth=6;c.strokeStyle=INK;c.stroke();}
  const ha=((h%12)+m/60)*Math.PI/6, ma=m*Math.PI/30;
  c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(ha)*r*0.5,y-Math.cos(ha)*r*0.5);c.lineWidth=13;c.stroke();
  c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(ma)*r*0.78,y-Math.cos(ma)*r*0.78);c.lineWidth=9;c.stroke();
  c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(ma+2.2)*r*0.85,y-Math.cos(ma+2.2)*r*0.85);c.lineWidth=4;c.strokeStyle='#D62828';c.stroke();
  circle(c,x,y,10,'#D62828',false);
}
function drawBG(c,t,st,sc){
  c.fillStyle='#0F766E';c.fillRect(0,0,1080,760);
  c.fillStyle='#FFF3D6';c.fillRect(0,760,1080,690);
  c.fillStyle='#A66A3F';c.fillRect(0,1450,1080,470);
  // wall planks / tiles
  c.strokeStyle='rgba(20,20,20,.12)';c.lineWidth=3;
  for(let x=0;x<1080;x+=90){c.beginPath();c.moveTo(x,760);c.lineTo(x,1450);c.stroke();}
  // sign
  rr(c,70,330,300,150,18);c.fillStyle='#7C2D12';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();
  text(c,'WARUNG',220,385,54,'#FFD500');text(c,'KOPI',220,445,54,'#fff');
  drawClock(c,540,430,105,st.time);
  // shelf + cups left
  c.fillStyle='#784828';c.fillRect(60,540,260,18);
  [100,170,240].forEach((x,i)=>{rr(c,x,485,52,55,8);c.fillStyle=['#fff','#FCA5A5','#93C5FD'][i];c.fill();c.lineWidth=5;c.strokeStyle=INK;c.stroke();});
  // menu board
  rr(c,640,330,190,190,14);c.fillStyle='#1F2937';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();
  text(c,'MENU',735,370,34,'#FFD500');text(c,'Kopi 8rb',735,425,30,'#fff');text(c,'Teh 5rb',735,475,30,'#fff');
  // door right, lit
  const doorOpen=(sc.id===6&&t-sc.start<2.2);
  rr(c,880,330,170,820,10);c.fillStyle=doorOpen?'#FDE68A':'#92400E';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
  rr(c,905,370,120,300,8);c.fillStyle=doorOpen?'#FFF7CC':'#B45309';c.fill();c.stroke();
  circle(c,1015,760,14,'#FFD500');
  text(c,'BUKA',965,300,36,'#FFD500');
  // silhouette passerby scene4
  if(sc.id===4){const p=(t-sc.start)/ (sc.end-sc.start); if(p>0.55&&p<0.9){const x=880+ (p-0.55)/0.35*170;c.fillStyle='rgba(20,20,20,.55)';c.beginPath();c.arc(x,650,55,0,7);c.fill();rr(c,x-55,705,110,300,40);c.fill();}}
  // hanging lamp
  c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.moveTo(540,0);c.lineTo(540,120);c.stroke();
  c.beginPath();c.moveTo(460,210);c.lineTo(620,210);c.lineTo(565,120);c.lineTo(515,120);c.closePath();c.fillStyle='#F59E0B';c.fill();c.stroke();
  circle(c,540,225,26,'#FFF3B0',false);
}
function drawCharacter(c,who,cx,groundY,scale,expr,mouth,t,opts={}){
  const bob=Math.sin(t*2+(who==='Bimo'?2:who==='BuSari'?4:0))*4;
  const skin=who==='Raka'?'#F2C49B':who==='Bimo'?'#C68642':'#F2C49B';
  const shirt=who==='Raka'?'#F59E0B':who==='Bimo'?'#14B8A6':'#9333EA';
  c.save();c.translate(cx,groundY+bob);c.scale(scale,scale);
  // body
  rr(c,-150,-430,300,430,70);c.fillStyle=shirt;c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
  if(who==='Raka'){rr(c,-85,-190,170,120,24);c.fillStyle='#D97706';c.fill();c.stroke();}
  if(who==='BuSari'){rr(c,-105,-360,210,360,40);c.fillStyle='#16A34A';c.fill();c.stroke();rr(c,-60,-190,120,110,16);c.fillStyle='#15803D';c.fill();c.stroke();}
  // arms
  const armSwing=opts.arm??Math.sin(t*2.2)*0.12;
  c.lineCap='round';c.strokeStyle=shirt;c.lineWidth=62;
  c.beginPath();c.moveTo(-135,-360);c.lineTo(-205,-150+Math.sin(t*2)*10);c.stroke();
  c.beginPath();c.moveTo(135,-360);c.lineTo(205,-170-armSwing*180);c.stroke();
  c.strokeStyle=INK;c.lineWidth=4;
  circle(c,-205,-140,34,skin);circle(c,205,-170-armSwing*180,34,skin);
  if(opts.bag){rr(c,-300,-170,130,170,18);c.fillStyle='#374151';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();text(c,'TAS',-235,-85,34,'#FFD500');}
  if(opts.helmet){circle(c,250,-120,78,'#2563EB');c.fillStyle='#111827';rr(c,190,-150,125,52,24);c.fill();text(c,'HELM',250,-55,26,'#fff');}
  // head center y -580 (face zone when groundY~1280 scale1 => 700)
  const hy=-585;
  circle(c,0,hy,155,skin);
  circle(c,-155,hy+10,30,skin);circle(c,155,hy+10,30,skin);
  // hair / accessories
  if(who==='Raka'){c.fillStyle='#111827';c.beginPath();for(let i=0;i<7;i++){const x=-140+i*46;c.moveTo(x,hy-105);c.lineTo(x+24,hy-205-(i%2)*28);c.lineTo(x+48,hy-100);}c.closePath();c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();}
  if(who==='Bimo'){c.fillStyle='#DC2626';c.beginPath();c.arc(0,hy-55,158,Math.PI,0);c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();rr(c,-235,hy-95,110,38,18);c.fill();c.stroke();circle(c,0,hy-205,24,'#991B1B');}
  if(who==='BuSari'){circle(c,0,hy-175,62,'#9CA3AF');c.fillStyle='#4B5563';c.beginPath();c.arc(0,hy-45,158,Math.PI*1.02,Math.PI*1.98);c.lineTo(120,hy-105);c.quadraticCurveTo(0,hy-165,-120,hy-105);c.closePath();c.fill();}
  // blush
  c.fillStyle='rgba(252,165,165,.75)';c.beginPath();c.ellipse(-95,hy+48,34,18,0,0,7);c.fill();c.beginPath();c.ellipse(95,hy+48,34,18,0,0,7);c.fill();
  // eyes blink
  const blink=(t*0.9+(who==='Bimo'?0.4:0))%3.4<0.12;
  const eyeY=hy-5;
  if(expr==='kaget'||expr==='bengong'){circle(c,-58,eyeY,27,'#fff');circle(c,58,eyeY,27,'#fff');circle(c,-58,eyeY,11,INK,false);circle(c,58,eyeY,11,INK,false);}
  else if(blink||expr==='malu'){c.lineWidth=9;c.strokeStyle=INK;c.beginPath();c.moveTo(-88,eyeY);c.lineTo(-28,eyeY);c.moveTo(28,eyeY);c.lineTo(88,eyeY);c.stroke();}
  else{c.fillStyle=INK;c.beginPath();c.ellipse(-58,eyeY,15,24,0,0,7);c.fill();c.beginPath();c.ellipse(58,eyeY,15,24,0,0,7);c.fill();circle(c,-52,eyeY-8,5,'#fff',false);circle(c,64,eyeY-8,5,'#fff',false);}
  // brows
  c.lineWidth=11;c.strokeStyle=INK;c.lineCap='round';c.beginPath();
  if(expr==='kesal'){c.moveTo(-95,eyeY-62);c.lineTo(-25,eyeY-38);c.moveTo(95,eyeY-62);c.lineTo(25,eyeY-38);}
  else if(expr==='kaget'||expr==='bengong'){c.moveTo(-92,eyeY-70);c.quadraticCurveTo(-58,eyeY-88,-24,eyeY-70);c.moveTo(24,eyeY-70);c.quadraticCurveTo(58,eyeY-88,92,eyeY-70);}
  else if(expr==='malu'||expr==='bosan'){c.moveTo(-92,eyeY-48);c.lineTo(-24,eyeY-55);c.moveTo(24,eyeY-55);c.lineTo(92,eyeY-48);}
  else{c.moveTo(-92,eyeY-58);c.quadraticCurveTo(-58,eyeY-72,-24,eyeY-58);c.moveTo(24,eyeY-58);c.quadraticCurveTo(58,eyeY-72,92,eyeY-58);}
  c.stroke();
  if(who==='BuSari'){c.lineWidth=7;c.beginPath();c.arc(-58,eyeY,48,0,7);c.stroke();c.beginPath();c.arc(58,eyeY,48,0,7);c.stroke();c.beginPath();c.moveTo(-10,eyeY);c.lineTo(10,eyeY);c.stroke();}
  // nose
  c.lineWidth=6;c.beginPath();c.moveTo(4,hy+22);c.quadraticCurveTo(16,hy+42,2,hy+52);c.stroke();
  // mouth
  const my=hy+92;
  if(mouth>0.08){c.beginPath();c.ellipse(0,my,34,10+mouth*26,0,0,7);c.fillStyle='#7F1D1D';c.fill();c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.fillStyle='#FCA5A5';c.beginPath();c.ellipse(0,my+16+mouth*16,24,10,0,0,7);c.fill();}
  else{c.lineWidth=10;c.strokeStyle=INK;c.beginPath();
    if(expr==='kesal'||expr==='bosan'){c.moveTo(-42,my+16);c.quadraticCurveTo(0,my-12,42,my+16);}
    else if(expr==='kaget'||expr==='bengong'){c.arc(0,my,22,0,7);}
    else if(expr==='malu'){c.moveTo(-34,my+8);c.quadraticCurveTo(0,my-4,34,my+8);}
    else{c.moveTo(-48,my-8);c.quadraticCurveTo(0,my+34,48,my-8);}
    c.stroke();}
  c.restore();
}
function drawTable(c,t,st,sc){
  rr(c,90,1180,900,95,18);c.fillStyle='#784828';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
  c.fillStyle='#5B3418';c.fillRect(150,1275,55,175);c.fillRect(875,1275,55,175);
  // coffee cup left-center
  const cupX=340;
  if(st.steam>0){c.strokeStyle=`rgba(255,255,255,${Math.min(.9,.25+st.steam*.25)})`;c.lineWidth=6+st.steam*2;c.lineCap='round';
    for(let i=0;i<Math.ceil(st.steam);i++){const x=cupX-42+i*42,ph=Math.sin(t*3+i*2)*10;c.beginPath();c.moveTo(x,1085);c.bezierCurveTo(x-22+ph,1045,x+24-ph,1015,x+ph,985);c.stroke();}}
  rr(c,cupX-78,1095,156,92,20);c.fillStyle='#fff';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();
  c.beginPath();c.arc(cupX+92,1140,36,-1.2,1.2);c.lineWidth=13;c.stroke();
  c.fillStyle='#3B2314';c.beginPath();c.ellipse(cupX,1102,68,16,0,0,7);c.fill();
  text(c,st.steam>0?'KOPI':'DINGIN',cupX,1150,28,st.steam>0?'#92400E':'#2563EB');
  if(sc.id>=7){const x2=740;if(sc.id===7){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=9;for(let i=0;i<2;i++){const x=x2-25+i*50;c.beginPath();c.moveTo(x,1085);c.bezierCurveTo(x-18,1025,x+18,985,x,935);c.stroke();}}
    rr(c,x2-70,1095,140,92,20);c.fillStyle='#FEF3C7';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();c.fillStyle='#3B2314';c.beginPath();c.ellipse(x2,1102,60,15,0,0,7);c.fill();}
  // phone on table
  rr(c,448,1065,140,150,18);c.fillStyle='#111827';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();
  rr(c,460,1080,116,120,10);c.fillStyle='#E0F2FE';c.fill();
  text(c,st.time,518,1125,38,'#111827');text(c,'🔋 '+st.bat,518,1172,24,'#DC2626');
}
function drawPhoneInsert(c,t,sc){
  if(sc.id!==2&&sc.id!==5)return;
  const x=610,y=680,w=410,h=430;
  rr(c,x,y,w,h,34);c.fillStyle='#111827';c.fill();c.lineWidth=9;c.strokeStyle=INK;c.stroke();
  rr(c,x+18,y+18,w-36,h-36,24);c.fillStyle='#DCFCE7';c.fill();
  text(c,'Bimo',x+w/2,y+62,40,'#14532D');
  rr(c,x+42,y+105,w-110,210,24);c.fillStyle='#fff';c.fill();c.lineWidth=5;c.strokeStyle='#9CA3AF';c.stroke();
  if(sc.id===2){
    text(c,'…jam empat,',x+w/2-20,y+175,44,'#111827');
    text(c,'warung biasa,',x+w/2-20,y+235,44,'#111827');
    text(c,'jangan telat',x+w/2-20,y+295,44,'#111827');
    rr(c,x+42,y+88,300,58,18);c.fillStyle='#FDE68A';c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke();
    text(c,'🔔 notif lain',x+192,y+118,32,'#92400E');
  }else{
    const reveal=t>=42.802;
    if(reveal){rr(c,x+42,y+105,w-110,86,18);c.fillStyle='#FFD500';c.fill();}
    text(c,reveal?'BESOK':'••••••',x+w/2-20,y+150,58,reveal?'#B91C1C':'#6B7280');
    text(c,'jam empat,',x+w/2-20,y+222,44,'#111827');
    text(c,'warung biasa,',x+w/2-20,y+282,44,'#111827');
    text(c,'jangan telat.',x+w/2-20,y+342,40,'#111827');
  }
}
function drawCaption(c,t){
  const cap=TL.captions.find(x=>t>=x.start&&t<x.end);if(!cap)return;
  rr(c,64,1450,952,270,34);c.fillStyle='rgba(10,10,14,.88)';c.fill();c.lineWidth=6;c.strokeStyle='rgba(255,255,255,.35)';c.stroke();
  const label={Raka:'RAKA',Bimo:'BIMO',BuSari:'BU SARI'}[cap.speaker];
  text(c,label,130,1505,34,'#93C5FD','left');
  const words=cap.text.split(' ');
  c.font='900 68px Arial, sans-serif';
  const widths=words.map(w=>c.measureText(w).width);const total=widths.reduce((a,b)=>a+b,0)+28*(words.length-1);
  let x=540-total/2;const y=1615;
  const prog=(t-cap.start)/(cap.end-cap.start);const active=Math.min(words.length-1,Math.floor(prog*words.length));
  words.forEach((w,i)=>{
    const hot=/besok|kemarin|sehari|empat|menit/i.test(w);
    text(c,w,x+widths[i]/2,y,68,(i===active||hot)?'#FFD500':'#fff');
    x+=widths[i]+28;
  });
}
export function drawFrame(c,t){
  const sc=sceneAt(t);const st={...STATE[sc.id]};
  if(sc.id===5&&t>=44.8)st.bat='8%';
  const ln=lineAt(t);
  const mouthFor=who=>(ln&&ln.speaker===who)?(0.08+0.55*Math.abs(Math.sin(t*16))):0;
  if(t>=TL.endcard_start){
    drawBG(c,t,STATE[7],{id:7,start:0,end:99});
    drawCharacter(c,'Raka',320,1290,0.95,'lega',0,t);
    drawCharacter(c,'Bimo',760,1290,0.95,'santai',0,t);
    drawTable(c,t,STATE[7],{id:7});
    rr(c,64,90,952,430,36);c.fillStyle='rgba(20,20,20,.92)';c.fill();c.lineWidth=8;c.strokeStyle='#FFD500';c.stroke();
    text(c,'AKHIRNYA DATANG JUGA!',540,185,62,'#FFD500');
    text(c,'Menunggu memang menyebalkan—',540,300,48,'#fff');
    text(c,'apalagi kalau salah hari.',540,365,48,'#fff');
    rr(c,120,1388,840,190,30);c.fillStyle='#D62828';c.fill();c.lineWidth=8;c.strokeStyle=INK;c.stroke();
    text(c,'Paling lama kamu nunggu',540,1455,50,'#fff');
    text(c,'berapa menit?',540,1525,56,'#FFD500');
    c.fillStyle='#111827';c.fillRect(0,1720,1080,200);
    return;
  }
  // rewind effect scene2 start
  drawBG(c,t,st,sc);
  if(sc.id===1){
    drawCharacter(c,'Raka',430,1330,1.08,'kesal',mouthFor('Raka'),t,{bag:true,arm:0.4});
  }else if(sc.id===2){
    drawCharacter(c,'Raka',340,1290,0.98,'lega',mouthFor('Raka'),t);
  }else if(sc.id===3){
    drawCharacter(c,'Raka',340,1290,0.98,'bosan',mouthFor('Raka'),t);
    drawCharacter(c,'BuSari',780,1290,0.92,'ramah',mouthFor('BuSari'),t);
  }else if(sc.id===4){
    const look=Math.sin(t*1.4)>0.6?0.7:0;
    drawCharacter(c,'Raka',340,1290,0.98,'bosan',mouthFor('Raka'),t,{arm:look});
  }else if(sc.id===5){
    const expr=t<42.802?'kesal':(t<46?'kaget':'malu');
    drawCharacter(c,'Raka',320,1310,1.0,expr,mouthFor('Raka'),t,{bag:true,arm:0.5});
  }else if(sc.id===6){
    drawCharacter(c,'Raka',300,1290,0.95,'bengong',mouthFor('Raka'),t);
    const p=Math.min(1,Math.max(0,(t-sc.start)/1.6));const bx=940-(940-740)*(p*p*(3-2*p));
    drawCharacter(c,'Bimo',bx,1290,0.95,'santai',mouthFor('Bimo'),t,{helmet:true});
  }else if(sc.id===7){
    drawCharacter(c,'Raka',320,1290,0.95,t>=66.589?'lega':'bosan',mouthFor('Raka'),t,{arm:t>=66.589?0.8:0});
    drawCharacter(c,'Bimo',760,1290,0.95,'santai',mouthFor('Bimo'),t);
  }
  drawTable(c,t,st,sc);
  drawPhoneInsert(c,t,sc);
  if(sc.id===2&&t-sc.start<0.7){c.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<8;i++)c.fillRect(0,140+i*210,1080,26);}
  // hook / label
  if(sc.id===1&&t<5.6){
    rr(c,64,90,952,230,30);c.fillStyle='rgba(20,20,20,.92)';c.fill();c.lineWidth=8;c.strokeStyle='#FFD500';c.stroke();
    text(c,'52 MENIT NUNGGU,',540,165,72,'#FFD500');
    text(c,'KOPI SAMPAI DINGIN!',540,255,72,'#fff');
  }else if(st.label){
    rr(c,290,105,500,92,46);c.fillStyle=sc.id===2?'#2563EB':'#D62828';c.fill();c.lineWidth=7;c.strokeStyle=INK;c.stroke();
    text(c,st.label,540,152,48,'#fff');
  }
  drawCaption(c,t);
  c.fillStyle='#111827';c.fillRect(0,1720,1080,200);
}
