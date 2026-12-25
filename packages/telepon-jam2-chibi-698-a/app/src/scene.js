// TELEPON JAM 2 PAGI Part 1 — remake chibi flat terkunci task-674 (sha 6b967fc5)
// Karakter digambar vektor sesuai sheet: ~3 kepala, rambut belah samping,
// kaos tosca #22A99E, celana cokelat #8B5E3C, kulit #F0B48A, outline #4A3428.
// Semua gerak fungsi waktu global t (seam chunk GitHub aman, tanpa ghost/morph).
export const W=1080,H=1920;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ss=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const lerp=(a,b,v)=>a+(b-a)*v;
const OUT='#4a3428',SKIN='#f0b48a',HAIR='#211d1a',TOSCA='#22a99e',TOSCA_D='#17857c',
PANTS='#8b5e3c',PANTS_D='#71492b',BLUSH='#f49a8a',SWEAT='#9ad6e8';
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function ell(ctx,x,y,rx,ry){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2)}
function line(ctx,x1,y1,x2,y2,w,col){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}

// ---------- background flat warm ----------
function room(ctx,t,opt={}){
  const dark=opt.dark||0;
  // dinding krem hangat malam + lantai kayu
  ctx.fillStyle='#e9c69b';ctx.fillRect(0,0,W,1420);
  ctx.fillStyle='#f3e2c7';ctx.fillRect(0,0,W,180);
  ctx.fillStyle='#a9744a';ctx.fillRect(0,1420,W,500);
  ctx.strokeStyle='rgba(74,52,40,0.25)';ctx.lineWidth=4;
  for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(0,1500+i*95);ctx.lineTo(W,1500+i*95);ctx.stroke()}
  // jendela malam kiri + bulan
  rr(ctx,60,240,300,430,26);ctx.fillStyle='#2c3a5e';ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=10;ctx.stroke();
  ctx.fillStyle='#ffe9a8';ell(ctx,270,350,42,42);ctx.fill();
  ctx.fillStyle='#2c3a5e';ell(ctx,292,338,38,38);ctx.fill();
  ctx.fillStyle='#fff6d8';
  for(const [x,y] of [[120,320],[170,460],[300,540],[110,580],[240,440]]){ell(ctx,x,y,6,6);ctx.fill()}
  line(ctx,210,240,210,670,8,OUT);line(ctx,60,455,360,455,8,OUT);
  ctx.fillStyle='#b85c4a';rr(ctx,40,220,52,480,18);ctx.fill();rr(ctx,328,220,52,480,18);ctx.fill();
  // jam dinding 02:00
  ell(ctx,520,330,78,78);ctx.fillStyle='#fff8ea';ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=9;ctx.stroke();
  line(ctx,520,330,520,272,9,OUT);line(ctx,520,330,520,392,7,'#c0392b'); // jarum: jam 2 (menit di 12, jam lewat 2)
  line(ctx,520,330,556,352,9,OUT);
  ell(ctx,520,330,10,10);ctx.fillStyle=OUT;ctx.fill();
  // lampu gantung kanan atas, cahaya hangat berdenyut halus
  const glow=0.16+0.02*Math.sin(t*2.1);
  const g=ctx.createRadialGradient(880,300,40,880,300,620);
  g.addColorStop(0,`rgba(255,205,110,${glow+0.14})`);g.addColorStop(1,'rgba(255,205,110,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  line(ctx,880,0,880,190,7,OUT);
  ctx.beginPath();ctx.moveTo(806,300);ctx.lineTo(954,300);ctx.lineTo(914,190);ctx.lineTo(846,190);ctx.closePath();
  ctx.fillStyle='#e08a3c';ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=8;ctx.stroke();
  ell(ctx,880,322,26,34);ctx.fillStyle='#ffd98a';ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.stroke();
  // kasur kiri bawah
  rr(ctx,30,1180,470,240,34);ctx.fillStyle='#7fb3c8';ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=9;ctx.stroke();
  rr(ctx,30,1180,470,84,34);ctx.fillStyle='#a8cfe0';ctx.fill();
  rr(ctx,66,1096,220,110,30);ctx.fillStyle='#fff4e0';ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=8;ctx.stroke();
  // rak + mug
  line(ctx,430,700,640,700,12,'#8b5e3c');
  for(const [x,c] of [[470,'#c96f4a'],[540,'#22a99e'],[600,'#e0b34c']]){rr(ctx,x,652,44,48,8);ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.stroke()}
  if(dark>0){ctx.fillStyle=`rgba(20,12,26,${dark})`;ctx.fillRect(0,0,W,H)}
}
// pintu kanan; opt: shadowFeet 0..1, silhouette 0..1, handleShake, knockShake
function door(ctx,t,opt={}){
  const x=opt.x??700,y=opt.y??300,w=opt.w??320,h=opt.h??1140;
  const shake=opt.knock?Math.sin(t*70)*4*opt.knock:0;
  ctx.save();ctx.translate(shake,0);
  rr(ctx,x-22,y-22,w+44,h+22,20);ctx.fillStyle='#6e4a2f';ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=10;ctx.stroke();
  rr(ctx,x,y,w,h,12);ctx.fillStyle='#96683f';ctx.fill();ctx.stroke();
  rr(ctx,x+38,y+52,w-76,h*0.36,14);ctx.fillStyle='#a5764b';ctx.fill();ctx.strokeStyle='rgba(74,52,40,0.6)';ctx.lineWidth=7;ctx.stroke();
  rr(ctx,x+38,y+h*0.5,w-76,h*0.36,14);ctx.fill();ctx.stroke();
  // siluet perempuan: SATU aset tegas dipakai ulang konsisten di semua
  // kemunculan (perbaikan task698): rambut panjang berhelai, bahu miring,
  // lengan di sisi gaun, gaun trapesium sampai bawah, rim-light hangat.
  // Digambar utuh melintasi kedua panel pintu sebagai bayangan di pintu,
  // bukan lagi oval gelap terpotong panel atas.
  if(opt.silhouette>0){
    ctx.save();rr(ctx,x+14,y+14,w-28,h-28,12);ctx.clip();
    ctx.globalAlpha=0.94*opt.silhouette;
    const cx=x+w/2, top=y+h*0.045, fh=h*0.90; // tinggi figur
    const hw=w*0.30; // setengah lebar bahu/rambut
    const headCY=top+fh*0.115, headRX=hw*0.46, headRY=fh*0.082;
    const shY=top+fh*0.235, waistY=top+fh*0.52, hemY=top+fh*0.985;
    ctx.fillStyle='#2a1530';ctx.strokeStyle='rgba(255,205,150,0.85)';ctx.lineWidth=Math.max(3,w*0.012);ctx.lineJoin='round';
    // rambut panjang: massa bergelombang menjuntai dua sisi sampai pinggang
    ctx.beginPath();
    ctx.moveTo(cx-headRX*1.25,headCY-headRY*0.55);
    ctx.quadraticCurveTo(cx-headRX*1.15,top-fh*0.01,cx,top-fh*0.015);
    ctx.quadraticCurveTo(cx+headRX*1.15,top-fh*0.01,cx+headRX*1.25,headCY-headRY*0.55);
    ctx.quadraticCurveTo(cx+hw*1.02,shY+fh*0.06,cx+hw*0.88,waistY-fh*0.04);
    ctx.quadraticCurveTo(cx+hw*0.72,waistY+fh*0.03,cx+hw*0.60,waistY-fh*0.10);
    ctx.quadraticCurveTo(cx+hw*0.52,shY+fh*0.10,cx+headRX*0.72,shY-fh*0.015);
    ctx.lineTo(cx-headRX*0.72,shY-fh*0.015);
    ctx.quadraticCurveTo(cx-hw*0.52,shY+fh*0.10,cx-hw*0.60,waistY-fh*0.10);
    ctx.quadraticCurveTo(cx-hw*0.72,waistY+fh*0.03,cx-hw*0.88,waistY-fh*0.04);
    ctx.quadraticCurveTo(cx-hw*1.02,shY+fh*0.06,cx-headRX*1.25,headCY-headRY*0.55);
    ctx.closePath();ctx.fill();ctx.stroke();
    // kepala + leher (wajah bayangan plum terang, tanpa fitur wajah)
    ell(ctx,cx,headCY,headRX,headRY);ctx.fillStyle='#45264e';ctx.fill();ctx.fillStyle='#2a1530';
    ctx.fillStyle='#45264e';ctx.fillRect(cx-headRX*0.30,headCY+headRY*0.72,headRX*0.60,shY-headCY-headRY*0.55);ctx.fillStyle='#2a1530';
    // bahu + lengan menempel sisi gaun + gaun trapesium melebar ke bawah
    ctx.beginPath();
    ctx.moveTo(cx-headRX*0.72,shY-fh*0.02);
    ctx.quadraticCurveTo(cx-hw*1.12,shY+fh*0.01,cx-hw*1.06,shY+fh*0.09); // bahu kiri lebar
    ctx.quadraticCurveTo(cx-hw*0.92,waistY-fh*0.10,cx-hw*0.66,waistY); // pinggang menyempit
    ctx.quadraticCurveTo(cx-hw*0.92,waistY+fh*0.22,cx-hw*1.22,hemY); // gaun melebar
    ctx.quadraticCurveTo(cx,hemY+fh*0.022,cx+hw*1.22,hemY); // hem bergelombang
    ctx.quadraticCurveTo(cx+hw*0.92,waistY+fh*0.22,cx+hw*0.66,waistY);
    ctx.quadraticCurveTo(cx+hw*0.92,waistY-fh*0.10,cx+hw*1.06,shY+fh*0.09);
    ctx.quadraticCurveTo(cx+hw*1.12,shY+fh*0.01,cx+headRX*0.72,shY-fh*0.02); // bahu kanan
    ctx.quadraticCurveTo(cx,shY+fh*0.045,cx-headRX*0.72,shY-fh*0.02);
    ctx.closePath();ctx.fill();ctx.stroke();
    // garis lengan terpisah dari gaun, tangan di sisi pinggul
    ctx.strokeStyle='rgba(190,140,200,0.6)';ctx.lineWidth=Math.max(2.5,w*0.009);
    for(const sgn of [-1,1]){
      ctx.beginPath();
      ctx.moveTo(cx+sgn*hw*0.94,shY+fh*0.08);
      ctx.quadraticCurveTo(cx+sgn*hw*0.82,waistY-fh*0.08,cx+sgn*hw*0.78,waistY+fh*0.10);
      ctx.stroke();
    }
    // helai rambut + lipatan gaun (garis plum terang, tetap siluet)
    ctx.strokeStyle='rgba(190,140,200,0.55)';ctx.lineWidth=Math.max(2.5,w*0.009);
    for(const sgn of [-1,1])for(let i=0;i<3;i++){
      ctx.beginPath();
      ctx.moveTo(cx+sgn*headRX*(0.55+i*0.28),headCY-headRY*0.75);
      ctx.quadraticCurveTo(cx+sgn*hw*(0.78+i*0.07),shY+fh*0.14,cx+sgn*hw*(0.66+i*0.09),waistY-fh*0.07);
      ctx.stroke();
    }
    ctx.strokeStyle='rgba(190,140,200,0.35)';
    for(const fx of [-0.55,-0.2,0.2,0.55]){
      ctx.beginPath();ctx.moveTo(cx+fx*hw*0.7,waistY);
      ctx.quadraticCurveTo(cx+fx*hw*0.95,(waistY+hemY)/2,cx+fx*hw*1.15,hemY-fh*0.015);ctx.stroke();
    }
    // rim-light sisi kanan rambut/bahu/gaun
    ctx.strokeStyle='rgba(255,214,160,0.95)';ctx.lineWidth=Math.max(3.5,w*0.014);
    ctx.beginPath();
    ctx.moveTo(cx+headRX*1.18,headCY-headRY*0.4);
    ctx.quadraticCurveTo(cx+hw*1.0,shY+fh*0.05,cx+hw*0.9,waistY-fh*0.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx+hw*0.97,shY+fh*0.09);
    ctx.quadraticCurveTo(cx+hw*0.88,waistY,cx+hw*1.2,hemY-fh*0.01);
    ctx.stroke();
    ctx.restore();
  }
  // celah cahaya bawah pintu + bayangan kaki
  ctx.fillStyle='#ffe3a1';ctx.fillRect(x+8,y+h-16,w-16,12);
  if(opt.feet>0){
    ctx.save();ctx.globalAlpha=0.9*opt.feet;ctx.fillStyle='#1d1020';
    ell(ctx,x+w*0.36,y+h-10,w*0.19,20);ctx.fill();
    ell(ctx,x+w*0.66,y+h-10,w*0.19,20);ctx.fill();
    ctx.restore();
  }
  // gagang
  const hy=y+h*0.52+(opt.handle?Math.sin((t-78.4)*2*Math.PI/1.7)*12*opt.handle:0);
  ell(ctx,x+52,hy,30,30);ctx.fillStyle='#d9a441';ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=7;ctx.stroke();
  rr(ctx,x+52,hy-11,96,22,11);ctx.fillStyle='#e8b954';ctx.fill();ctx.stroke();
  ell(ctx,x+52,hy+64,13,20);ctx.fillStyle='#5a3d22';ctx.fill();
  ctx.restore();
}
// ---------- karakter chibi terkunci ----------
function blink(t){const c=t%3.7;return c<0.13?Math.sin(c/0.13*Math.PI):0}
function drawChar(ctx,cx,footY,h,t,opt={}){
  const expr=opt.expr||'takut',pose=opt.pose||'stand';
  const fear=opt.fear??0.6;
  const breath=Math.sin(t*2*Math.PI/3.4)*h*0.004;
  const trem=fear>0.55?Math.sin(t*2*Math.PI*7.3)*2.4*(fear-0.4):0;
  cx+=trem;
  const headH=0.34*h,hrx=0.195*h,hry=headH/2;
  const headCY=footY-h+hry+breath;
  const shoulderY=footY-h+headH+h*0.015+breath;
  const hipY=footY-0.335*h;
  const lw=0.006*h;
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  // bayangan tanah
  ell(ctx,cx,footY+8,0.20*h,0.022*h);ctx.fillStyle='rgba(74,52,40,0.35)';ctx.fill();
  // kaki celana cokelat ramping
  for(const s of [-1,1]){
    rr(ctx,cx+s*0.052*h-0.042*h,hipY-6,0.084*h,footY-hipY-0.02*h,0.03*h);
    ctx.fillStyle=s<0?PANTS:PANTS_D;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=lw;ctx.stroke();
    ell(ctx,cx+s*0.055*h,footY-0.012*h,0.062*h,0.02*h);ctx.fillStyle='#3e2f26';ctx.fill();ctx.stroke();
  }
  // lengan: lengan atas tosca + bawah kulit (pose phone/ear menekuk)
  const shL=[cx-0.125*h,shoulderY+0.03*h],shR=[cx+0.125*h,shoulderY+0.03*h];
  let handL,handR,elbL,elbR;
  if(pose==='phone'){elbL=[cx-0.17*h,hipY-0.10*h];elbR=[cx+0.17*h,hipY-0.10*h];handL=[cx-0.075*h,hipY-0.16*h];handR=[cx+0.075*h,hipY-0.16*h]}
  else if(pose==='ear'){elbL=[cx-0.18*h,hipY-0.08*h];handL=[cx-0.16*h,hipY+0.06*h];elbR=[cx+0.21*h,shoulderY+0.16*h];handR=[cx+hrx*0.92,headCY+0.02*h]}
  else if(pose==='reach'){elbL=[cx-0.18*h,hipY-0.08*h];handL=[cx-0.16*h,hipY+0.06*h];elbR=[cx+0.24*h,shoulderY+0.14*h];handR=[cx+0.34*h,shoulderY+0.10*h]}
  else{elbL=[cx-0.175*h,hipY-0.12*h];elbR=[cx+0.175*h,hipY-0.12*h];handL=[cx-0.185*h,hipY+0.05*h];handR=[cx+0.185*h,hipY+0.05*h]}
  for(const [sh,elb,hand] of [[shL,elbL,handL],[shR,elbR,handR]]){
    line(ctx,sh[0],sh[1],elb[0],elb[1],0.062*h,TOSCA_D);
    line(ctx,elb[0],elb[1],hand[0],hand[1],0.046*h,SKIN);
    ell(ctx,hand[0],hand[1],0.032*h,0.036*h);ctx.fillStyle=SKIN;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=lw*0.8;ctx.stroke();
  }
  // torso kaos tosca menyempit ke pinggang, hem di pinggul
  ctx.beginPath();
  ctx.moveTo(cx-0.138*h,shoulderY);ctx.quadraticCurveTo(cx,shoulderY-0.035*h,cx+0.138*h,shoulderY);
  ctx.quadraticCurveTo(cx+0.128*h,(shoulderY+hipY)/2,cx+0.122*h,hipY+0.02*h);
  ctx.lineTo(cx-0.122*h,hipY+0.02*h);
  ctx.quadraticCurveTo(cx-0.128*h,(shoulderY+hipY)/2,cx-0.138*h,shoulderY);ctx.closePath();
  ctx.fillStyle=TOSCA;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=lw;ctx.stroke();
  ctx.beginPath();ctx.arc(cx,shoulderY+0.005*h,0.055*h,0.15*Math.PI,0.85*Math.PI);ctx.strokeStyle=TOSCA_D;ctx.lineWidth=lw;ctx.stroke();
  line(ctx,cx-0.09*h,hipY-0.05*h,cx+0.09*h,hipY-0.05*h,lw*0.8,'rgba(23,133,124,0.7)');
  // HP dipegang DUA tangan berjari di depan perut/dada bawah (task698):
  // lengan bawah + telapak + jari digambar DI ATAS HP memegang kedua sisinya,
  // jadi HP terbaca dipegang, bukan menempel torso.
  if(pose==='phone'){
    const pw=0.155*h,ph=0.26*h,pcy=hipY-0.115*h;
    drawPhone(ctx,cx,pcy,pw,ph,t,opt.phoneLabel,opt.phoneSub);
    for(const sgn of [-1,1]){
      const elb=[cx+sgn*0.165*h,hipY-0.015*h],palm=[cx+sgn*(pw/2+0.012*h),pcy+ph*0.20];
      line(ctx,elb[0],elb[1],palm[0],palm[1],0.058*h,OUT);
      line(ctx,elb[0],elb[1],palm[0],palm[1],0.046*h,SKIN);
      ell(ctx,palm[0],palm[1],0.034*h,0.042*h);ctx.fillStyle=SKIN;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=lw*0.85;ctx.stroke();
      // tiga jari melingkungi sisi depan HP + ibu jari di sisi dalam
      for(let i=0;i<3;i++){
        const fy=pcy+ph*0.02+i*ph*0.17;
        ell(ctx,cx+sgn*(pw/2-0.008*h),fy,0.030*h,0.0165*h);
        ctx.fillStyle=SKIN;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=lw*0.75;ctx.stroke();
      }
      ell(ctx,cx+sgn*(pw/2-0.045*h),pcy+ph*0.34,0.016*h,0.034*h);
      ctx.fillStyle=SKIN;ctx.fill();ctx.stroke();
    }
  }
  // telinga + kepala
  for(const s of [-1,1]){ell(ctx,cx+s*hrx*0.98,headCY+0.05*hry,0.16*hrx,0.22*hry);ctx.fillStyle=SKIN;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=lw*0.85;ctx.stroke()}
  ell(ctx,cx,headCY,hrx,hry);ctx.fillStyle=SKIN;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=lw;ctx.stroke();
  // rambut belah samping, poni helai runcing (anti helm)
  ctx.beginPath();
  ctx.moveTo(cx-hrx*1.0,headCY-hry*0.18);
  ctx.quadraticCurveTo(cx-hrx*1.02,headCY-hry*1.12,cx-hrx*0.25,headCY-hry*1.06);
  ctx.quadraticCurveTo(cx+hrx*0.72,headCY-hry*1.10,cx+hrx*1.0,headCY-hry*0.30);
  const fringe=[[.86,-.34],[.62,-.52],[.44,-.30],[.20,-.56],[.02,-.34],[-.24,-.58],[-.44,-.36],[-.68,-.52],[-.86,-.30]];
  for(const [fx,fy] of fringe)ctx.lineTo(cx+fx*hrx,headCY+fy*hry);
  ctx.closePath();ctx.fillStyle=HAIR;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=lw*0.85;ctx.stroke();
  ctx.strokeStyle='rgba(120,100,84,0.8)';ctx.lineWidth=lw*0.6;
  for(const [x1,y1,x2,y2] of [[-.6,-.92,-.2,-.62],[-.1,-1.0,.35,-.68],[.3,-.96,.68,-.6]]){
    ctx.beginPath();ctx.moveTo(cx+x1*hrx,headCY+y1*hry);ctx.quadraticCurveTo(cx+(x1+x2)/2*hrx,headCY+(y1+y2)/2*hry-0.06*hry,cx+x2*hrx,headCY+y2*hry);ctx.stroke()}
  // wajah
  const bl=blink(t),look=opt.look||0;
  const eyeY=headCY+0.16*hry;
  for(const s of [-1,1]){
    const ex=cx+s*0.38*hrx+look*hrx*0.10;
    if(expr==='kaget'){
      ell(ctx,ex,eyeY,0.20*hrx,0.30*hry*(1-bl*0.9));ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=lw*0.8;ctx.stroke();
      ell(ctx,ex,eyeY,0.10*hrx,0.16*hry*(1-bl*0.9));ctx.fillStyle='#211d1a';ctx.fill();
    }else{
      const eh=(expr==='takut'?0.24:0.28)*hry*(1-bl*0.92);
      ell(ctx,ex,eyeY,0.145*hrx,Math.max(2,eh));ctx.fillStyle='#211d1a';ctx.fill();
      if(bl<0.5){ell(ctx,ex-0.04*hrx,eyeY-eh*0.35,0.045*hrx,0.07*hry);ctx.fillStyle='#fff';ctx.fill()}
    }
    // alis
    ctx.strokeStyle=OUT;ctx.lineWidth=lw*0.95;ctx.beginPath();
    if(expr==='takut'){ctx.moveTo(cx+s*0.16*hrx,eyeY-0.34*hry);ctx.lineTo(cx+s*0.58*hrx,eyeY-0.20*hry)}
    else if(expr==='kaget'){ctx.moveTo(cx+s*0.18*hrx,eyeY-0.46*hry);ctx.quadraticCurveTo(cx+s*0.38*hrx,eyeY-0.56*hry,cx+s*0.58*hrx,eyeY-0.44*hry)}
    else{ctx.moveTo(cx+s*0.18*hrx,eyeY-0.36*hry);ctx.quadraticCurveTo(cx+s*0.38*hrx,eyeY-0.44*hry,cx+s*0.58*hrx,eyeY-0.34*hry)}
    ctx.stroke();
    ell(ctx,cx+s*0.62*hrx,headCY+0.46*hry,0.20*hrx,0.11*hry);ctx.fillStyle='rgba(244,154,138,0.75)';ctx.fill();
  }
  // mulut: sinkron VO (opt.talk 0..1 berosilasi dari pemanggil)
  const my=headCY+0.62*hry,talk=opt.talk||0;
  ctx.strokeStyle=OUT;ctx.lineWidth=lw*0.95;
  if(expr==='kaget'||talk>0.55){
    ell(ctx,cx,my,0.11*hrx,(0.10+0.10*talk)*hry);ctx.fillStyle='#7a3b2e';ctx.fill();ctx.stroke();
  }else if(expr==='takut'){
    ctx.beginPath();const mw=0.30*hrx;
    for(let i=0;i<=6;i++){const px=cx-mw+2*mw*i/6,py=my+(i%2? -1:1)*0.045*hry*(1+talk);i?ctx.lineTo(px,py):ctx.moveTo(px,py)}
    ctx.stroke();
  }else{
    ctx.beginPath();ctx.arc(cx,my-0.10*hry,0.22*hrx,0.2*Math.PI,0.8*Math.PI);ctx.stroke();
  }
  // HP di telinga dipegang tangan berjari (task698), di atas rambut sisi
  if(pose==='ear'){
    drawPhone(ctx,handR[0]+0.015*h,headCY+0.01*h,0.085*h,0.17*h,t,null,null,-0.18);
    ell(ctx,handR[0]+0.045*h,headCY+0.045*h,0.030*h,0.040*h);
    ctx.fillStyle=SKIN;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=lw*0.85;ctx.stroke();
    for(let i=0;i<3;i++){
      ell(ctx,handR[0]+0.062*h,headCY-0.015*h+i*0.038*h,0.013*h,0.020*h);
      ctx.fillStyle=SKIN;ctx.fill();ctx.stroke();
    }
  }
  // keringat meluncur dari pelipis
  if(opt.sweat){
    for(const s of [-1,1]){
      const ph=((t*0.45)+(s>0?0.5:0))%1;
      const sx=cx+s*hrx*0.92,sy=headCY-hry*0.42+ph*hry*0.85;
      ctx.save();ctx.globalAlpha=1-ph*0.7;ctx.fillStyle=SWEAT;ctx.strokeStyle='#5aa7c4';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(sx,sy-0.035*h);ctx.quadraticCurveTo(sx+0.028*h,sy+0.02*h,sx,sy+0.045*h);
      ctx.quadraticCurveTo(sx-0.028*h,sy+0.02*h,sx,sy-0.035*h);ctx.fill();ctx.stroke();ctx.restore();
    }
  }
  ctx.restore();
}
function drawPhone(ctx,cx,cy,w,h,t,label,sub,rot=0){
  ctx.save();ctx.translate(cx,cy);ctx.rotate(rot);
  if(label&&t<24.4||label&&t>=69.4)ctx.translate(Math.sin(t*70)*3,Math.cos(t*63)*2); // getar dering
  rr(ctx,-w/2,-h/2,w,h,w*0.16);ctx.fillStyle='#2b211c';ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=7;ctx.stroke();
  rr(ctx,-w/2+12,-h/2+14,w-24,h-28,w*0.12);
  const g=ctx.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#dff3ee');g.addColorStop(1,'#a9d8cf');
  ctx.fillStyle=g;ctx.fill();
  if(label){
    ell(ctx,0,-h*0.26,w*0.20,w*0.20);ctx.fillStyle='#f0b48a';ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.stroke();
    ctx.beginPath();ctx.arc(0,-h*0.30,w*0.20,Math.PI,0);ctx.fillStyle='#3a2a24';ctx.fill();
    ctx.fillStyle='#263238';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=`800 ${Math.round(w*(label.length>6?0.15:0.21))}px sans-serif`;ctx.fillText(label,0,-h*0.02);
    ctx.font=`700 ${Math.round(w*0.17)}px sans-serif`;ctx.fillStyle='#546e7a';ctx.fillText(sub||'',0,h*0.13);
    ell(ctx,-w*0.22,h*0.34,w*0.13,w*0.13);ctx.fillStyle='#e05252';ctx.fill();
    ell(ctx,w*0.22,h*0.34,w*0.13,w*0.13);ctx.fillStyle='#35b558';ctx.fill();
    ctx.strokeStyle='#fff';ctx.lineWidth=6;
    ctx.beginPath();ctx.arc(-w*0.22,h*0.34,w*0.07,0.2*Math.PI,0.8*Math.PI);ctx.stroke();
    ctx.beginPath();ctx.arc(w*0.22,h*0.34,w*0.07,1.2*Math.PI,1.8*Math.PI);ctx.stroke();
  }else{
    ell(ctx,0,-h*0.18,w*0.16,w*0.16);ctx.fillStyle='rgba(255,255,255,0.75)';ctx.fill();
    ell(ctx,0,h*0.22,w*0.14,w*0.14);ctx.fillStyle='#35b558';ctx.fill();
  }
  ctx.restore();
}
function title(ctx,text,x,y,size,color='#fff'){
  ctx.save();ctx.font=`900 ${size}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.strokeStyle='#4a2c14';ctx.lineWidth=size*0.18;ctx.strokeText(text,x,y);
  ctx.fillStyle=color;ctx.fillText(text,x,y);ctx.restore();
}
// VO aktif untuk mulut (segmen narator saja; suara ibu = mulut diam)
const NARR=[[0.15,2.41],[3.2,7.43],[9.2,15.94],[17.6,22.34],[33.4,40.04],[69.4,74.93],[78.4,84.29]];
function talkAt(t){for(const [a,b] of NARR)if(t>=a&&t<b)return 0.35+0.4*Math.abs(Math.sin(t*9));return 0}

// scene: [mulai,selesai,jenis,zoomA,zoomB]
const SCENES=[
 [0,3.2,'insertHP',1.0,1.06],[3.2,9,'wide',1.0,1.05],[9,16,'closeup',1.0,1.09],
 [16,24.4,'phone',1.06,1.0],[24.4,33.4,'ear',1.0,1.06],[33.4,42.4,'doorFeet',1.0,1.07],
 [42.4,51.4,'doorSil',1.07,1.0],[51.4,60,'closeupTakut',1.0,1.10],[60,69.4,'knock',1.05,1.12],
 [69.4,78.4,'phone2',1.0,1.06],[78.4,86,'handle',1.0,1.12],[86,92,'silhouette',1.10,1.0],
];
export function drawScene(ctx,t){
  if(t>=92){drawEnd(ctx,t);return}
  const sc=SCENES.find(s=>t>=s[0]&&t<s[1])||SCENES[SCENES.length-1];
  const [a,b,kind,za,zb]=sc,u=ss((t-a)/(b-a)),zoom=lerp(za,zb,u);
  const fear=t<24.4?0.35:t<51.4?0.6:t<86?0.85:1;
  const expr=t<9?'kaget':(t>=51.4&&t<60?'kaget':'takut');
  ctx.save();
  ctx.translate(480,900);ctx.scale(zoom,zoom);ctx.translate(-480,-900);
  const dark=t>=86?lerp(0.12,0.55,ss((t-86)/6)):(t>=60?0.10:0.04);
  room(ctx,t,{dark:0});
  const talk=talkAt(t);
  if(kind==='insertHP'){
    door(ctx,t,{});
    drawChar(ctx,300,1330,980,t,{expr:'kaget',pose:'phone',fear:0.4,talk,sweat:true});
    // insert HP besar kanan: Ibu 02:00 sejak frame awal
    const pop=ss(t/0.35);
    ctx.save();ctx.translate(745,760);ctx.scale(0.7+0.3*pop,0.7+0.3*pop);ctx.translate(-745,-760);
    drawPhone(ctx,745,760,360,660,t,'Ibu','02:00');
    ctx.restore();
    title(ctx,'TELEPON JAM 2 PAGI',480,140,54,'#ffd93d');
  }else if(kind==='wide'){
    door(ctx,t,{});
    drawChar(ctx,430,1330,1120,t,{expr:'takut',pose:'phone',fear,talk,sweat:true,look:0.6});
  }else if(kind==='closeup'||kind==='closeupTakut'){
    door(ctx,t,{silhouette:kind==='closeupTakut'?0.5:0,feet:kind==='closeupTakut'?0.8:0});
    drawChar(ctx,420,1540,1480,t,{expr,fear,talk,sweat:true,look:0.8,pose:'stand'});
  }else if(kind==='phone'||kind==='phone2'){
    door(ctx,t,{feet:kind==='phone2'?0.7:0,silhouette:kind==='phone2'?0.45:0});
    drawChar(ctx,350,1330,1080,t,{expr:'takut',pose:'phone',fear,talk,sweat:true,look:0.3});
    if(kind==='phone')drawPhone(ctx,745,760,350,640,t,'Ibu','02:00');
    else drawPhone(ctx,745,760,350,640,t,'Panggilan','tunggu…');
  }else if(kind==='ear'){
    door(ctx,t,{feet:0.35*ss((t-30)/3)});
    drawChar(ctx,430,1330,1120,t,{expr:'takut',pose:'ear',fear,talk:0,sweat:true,look:0.7});
  }else if(kind==='doorFeet'){
    door(ctx,t,{feet:ss((t-35.4)/1.6)});
    drawChar(ctx,330,1330,1040,t,{expr:'takut',pose:'ear',fear,talk,sweat:true,look:1});
  }else if(kind==='doorSil'){
    door(ctx,t,{feet:1,silhouette:ss((t-44)/3)});
    drawChar(ctx,320,1330,1020,t,{expr:'takut',pose:'phone',fear,talk:0,sweat:true,look:1});
  }else if(kind==='knock'){
    let knock=0;for(const k of [61.4,62.55,63.85]){const d=t-k;if(d>=0&&d<0.35)knock=Math.max(knock,Math.exp(-d*9))}
    door(ctx,t,{feet:1,silhouette:0.85,knock});
    drawChar(ctx,320,1330,1040,t,{expr:'kaget',pose:'stand',fear:1,talk:0,sweat:true,look:1});
    if(knock>0.25){ctx.strokeStyle=`rgba(255,217,61,${knock})`;ctx.lineWidth=8;
      for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(860,760,90+i*55,-0.7,0.7);ctx.stroke()}}
  }else if(kind==='handle'){
    door(ctx,t,{x:430,y:180,w:560,h:1260,feet:1,silhouette:0.7,handle:ss((t-79)/1.5)});
    drawChar(ctx,235,1400,900,t,{expr:'takut',pose:'reach',fear:1,talk,sweat:true,look:1});
  }else if(kind==='silhouette'){
    door(ctx,t,{x:560,y:220,w:460,h:1220,feet:1,silhouette:1});
    drawChar(ctx,300,1360,1000,t,{expr:'kaget',pose:'stand',fear:1,talk:0,sweat:true,look:1});
  }
  if(dark>0){ctx.fillStyle=`rgba(18,10,24,${dark})`;ctx.fillRect(-200,-200,W+400,H+400)}
  ctx.restore();
  // vignette lembut
  const g=ctx.createRadialGradient(540,900,560,540,960,1220);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(30,16,8,0.34)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
function drawEnd(ctx,t){
  // blackout reveal 92-94,55 lalu endcard tahan sampai 97 (>=1,5 dtk penuh)
  ctx.fillStyle='#17101c';ctx.fillRect(0,0,W,H);
  room(ctx,t,{dark:0.45});
  door(ctx,t,{feet:1,silhouette:1});
  drawChar(ctx,390,1400,980,t,{expr:'kaget',pose:'phone',fear:1,talk:0,sweat:true,look:0.8});
  ctx.fillStyle='rgba(10,6,14,0.55)';ctx.fillRect(0,0,W,H);
  // 'yang di luar itu' selaras VO mulai 92,0; 'bukan ibu' DIMASK total
  // sampai VO mengucapkannya 93,6, baru fade-in 93,6-93,95 (task698,
  // sebelumnya terbaca 92,2 = bocor twist 1,4 dtk).
  const a1=ss((t-92.0)/0.4);
  ctx.save();ctx.globalAlpha=a1;
  title(ctx,'yang di luar itu',480,230,72,'#ffffff');
  ctx.restore();
  if(t>=93.6){
    ctx.save();ctx.globalAlpha=ss((t-93.6)/0.35);
    title(ctx,'bukan ibu',480,330,92,'#ff4d4d');
    ctx.restore();
  }
  if(t>=94.55){
    const a2=ss((t-94.55)/0.4);
    ctx.save();ctx.globalAlpha=a2;
    title(ctx,'TELEPON JAM 2 PAGI',480,1080,58,'#ffd93d');
    title(ctx,'Part 2?',480,1210,110,'#ffd93d');
    title(ctx,'komen kalau mau lanjutannya',480,1330,44,'#ffffff');
    ctx.restore();
  }
}
