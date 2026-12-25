// phone.js (H1 task-504 Loop2 Versi B) — overlay HP + bubble + grip + lengan POV.
// Port cek/buat_overlay_hp_b.py + perbaikan SPEC: masuk dalam-scene scene6/8 dari
// bawah clip caption naik smooth 0,80dtk ikut lengan (tanpa pop, H26), POV kecil,
// grip tersambung keluar tepi bawah-kanan, baterai/jam
// monotonik per scene, bubble wrap utuh clip layar. TIDAK gambar caption/tokoh/papan.
// Koordinat logis 1080x1920. Badan HP nominal x572-885 y285-1025 (tx572, skala-x
// 0,92: pupil mata kanan Bimo maks x570 di 42dtk bebas dari bezel, jempol maks x903).
// Grip di bezel BAWAH (jari pusat lokal y585/655/712) agar tak menimpa mata y712-794.
// Keluar OPAK turun dy1650 sampai tepi bawah, tanpa fade; overlay di-clip di luar
// kotak caption (y<1446 atau x>=900) jadi HP/lengan tak pernah menutup caption.
const LINES=[
[0.350,2.176,"raka","Jam empat, aku sudah sampai."],[2.456,3.673,"bimo","Aku juga sudah sampai."],
[3.953,5.694,"raka","Lah, terus kami nunggu siapa?"],[5.974,7.401,"raka","Janjinya di warung kopi,"],
[7.681,9.674,"raka","dekat pintu, sebelah papan menu."],[9.954,11.104,"bimo","Aku juga dekat pintu."],
[11.384,12.819,"bimo","Sebelah papan menu persis."],[13.099,14.699,"raka","Kopiku mulai dingin begini."],
[14.979,16.226,"bimo","Punyaku juga mulai dingin."],[16.506,18.401,"raka","Bateraiku tinggal delapan persen."],
[18.681,20.071,"bimo","Aku lima persen, hemat dulu."],[20.351,22.397,"bimo","Makanya jangan telepon, chat saja."],
[22.677,23.906,"raka","Kamu pesan apa tadi?"],[24.186,25.647,"bimo","Kopi susu, meja pojok."],
[25.927,27.125,"raka","Aku juga kopi susu."],[27.405,28.822,"raka","Meja pojok juga, aneh."],
[29.102,30.349,"bimo","Shareloc kita kok nempel?"],[30.629,32.171,"raka","GPS-nya error kali, ya?"],
[32.451,33.493,"bimo","Di sini ramai banget."],[33.773,35.041,"raka","Di sini juga ramai."],
[35.321,36.455,"sari","Kopi meja tiga!"],[36.735,37.918,"raka","Tadi ada sendok jatuh."],
[38.198,39.666,"bimo","Aku juga dengar barusan."],[39.946,41.651,"raka","Jangan-jangan kamu ngibul, ya?"],
[41.931,43.008,"bimo","Kamu yang ngibul, Rak."],[43.288,44.527,"raka","Ya sudah, aku pulang."],
[44.807,46.130,"bimo","Aku juga pulang sekarang."],[47.230,48.566,"bimo","Eh, ada yang ngetuk meja."],
[48.846,50.253,"raka","Aku yang ngetuk barusan."],[51.253,53.514,"sari","Lha, kalian cuma kepisah papan menu?"],
[53.794,55.650,"bimo","Tuh, aku bilang lima menit sampai."],[55.930,59.237,"raka","Sampainya iya, ketemunya tiga puluh satu menit."],
[59.517,61.447,"sari","Lain kali sebut nomor mejanya."],[61.727,63.425,"raka","Menunggu itu memang menyebalkan."],
[63.705,65.059,"bimo","Apalagi yang ditunggu dekat."],[65.789,66.823,"raka","Eh, Dito chat nih."],
[67.103,68.745,"bimo","Lima menit lagi sampai."],[69.025,70.435,"raka","Kita tunggu di meja mana?"]];
// satu nilai/scene (monotonik, tak naik saat ganti pemilik POV)
const CLOCK={2:"16:00",3:"16:11",4:"16:23",6:"16:30",7:"16:31",8:"16:31"};
const BATT={2:12,3:8,4:7,6:6,7:5,8:5};
const SKIN="#f2c49b",SKIN_LINE="#c27b4a",NAIL="#f8d5b2";
const SLEEVE={raka:["#f59e0b","#b45309"],bimo:["#14b8a6","#0f766e"]};
const clamp01=v=>Math.max(0,Math.min(1,v));
const easeOut=v=>1-(1-v)*(1-v);            // naik bertahap, melambat di akhir
const easeIn=v=>v*v;                       // turun keluar, makin cepat
const smooth=v=>v*v*(3-2*v);
const lerp=(a,b,p)=>a+(b-a)*p;

function sceneOf(t){
  if(t<12.967)return 2; if(t<22.533)return 3; if(t<32.300)return 4;
  if(t<46.667)return 6; if(t<50.250)return 7; return 8;
}
function ownerOf(t,scene){
  if(scene===8)return "raka"; // SPEC: scene8 sleeve oranye
  let o="raka"; for(const L of LINES) if(L[0]<=t&&(L[2]==="raka"||L[2]==="bimo"))o=L[2];
  return o;
}
// Transformasi posisi HP per interval (SPEC H1). null = panel tidak tampil.
export function __phoneState(t){
  let tx=572,ty=285,s=1,alpha=1,dy=0,exitDy=0,entryDy=0;
  if(t>=5.70&&t<32.30){                    // panel pertama scene2-4 kontinu
    if(t<6.28)dy=430*(1-easeOut(clamp01((t-5.70)/0.58)));       // rendah sejak f171, naik 5.70-6.28
    if(t>=7.30&&t<10.27){                  // POV kecil 7.30-10.27 (skala .80)
      const p=t<7.60?smooth(clamp01((t-7.30)/0.30)):t<9.97?1:1-smooth(clamp01((t-9.97)/0.30));
      tx=lerp(572,620,p); ty=lerp(285,742,p); s=lerp(1,0.80,p); // POV badan x620-870 y742-1334
    }
    if(t>=31.75){const p=clamp01((t-31.75)/0.55); dy=exitDy=1650*easeIn(p);} // keluar scene4: turun OPAK ke tepi bawah, tanpa fade
  }else if(t>=38.96&&t<50.25){             // scene6-7 kontinu (masuk mulai 38,96 di bawah clip caption)
    // Masuk dalam-scene (H26): dy720 literal masih pop 1 frame (top y1005 langsung
    // terlihat 441px, MAD 9,4). Jadi mulai dy1180 (top y1465, di bawah clip caption
    // y1446 = tak terlihat), naik smooth 0,80dtk, melewati dy~722 di t=39,30,
    // nominal 39,76 sebelum dialog Raka 39,946. Sliver pertama muncul bertahap.
    if(t<39.76)dy=entryDy=1180*(1-smooth(clamp01((t-38.96)/0.80)));
    if(t>=43.288&&t<47.230){               // hendak pulang: angkat halus, turun saat ketuk (port py)
      if(t<46.130)dy-=34*easeOut(clamp01((t-43.288)/1.4));
      else dy-=34*smooth(clamp01((t-46.130)/1.1));
    }
    if(t>=49.70){const p=clamp01((t-49.70)/0.55); dy=exitDy=1650*easeIn(p);} // keluar reveal: turun OPAK, habis sebelum cut 50.267
  }else if(t>=58.61&&t<71.00){             // scene8 (masuk mulai 58,61 di bawah clip caption)
    // Sama seperti scene6: dy1180 tak terlihat di bawah clip, naik smooth 0,80dtk,
    // dy~722 di t=58,95, nominal 59,41 (utuh sebelum dialog Bu Sari 59,517/59,567).
    if(t<59.41)dy=entryDy=1180*(1-smooth(clamp01((t-58.61)/0.80)));
    if(t>=70.60){const p=clamp01((t-70.60)/0.40); dy=exitDy=1650*easeIn(p);} // turun endcard OPAK ke tepi bawah, tanpa fade
  }else return null;
  if(alpha<=0)return null;
  dy+=3*Math.sin(t*2.2+0.7);               // bob halus ikut tangan (dy saja, rel x aman)
  const scene=sceneOf(t),owner=ownerOf(t,scene);
  const sx=0.92*s; // badan nominal 572-885; pupil Bimo x<=570 bebas, jempol <=903
  const body={x:tx,y:ty+dy,w:340*sx,h:740*s};
  // Forearm screen-space: mulai di belakang badan HP (tersembunyi), lewat gate
  // kanan (1045,1458) lalu keluar tepi bawah-kanan. Di y1446 tepi kiri lengan
  // selalu x>=920 dan caption x64-900 tak tertutup, di semua posisi HP.
  const S={x:Math.min(Math.max(tx+265*sx,830),870),y:Math.min(ty+dy+745*s,body.y+body.h-55*s)};
  // saat KELUAR gate lengan ikut turun sejauh exitDy (sleeve keluar pojok bawah-
  // kanan bareng HP, tak tertinggal melayang); saat MASUK dalam-scene gate ikut
  // turun 0,6*entryDy supaya sleeve+grip naik bareng HP dari bawah-kanan, bukan
  // stub sleeve muncul duluan di rel kanan (caption tetap aman: clip x>=900).
  const gateDy=exitDy+0.6*entryDy;
  const G={x:1010,y:1458+gateDy},E={x:1085,y:1980+gateDy};
  return {tx,ty:ty+dy,s,sx,alpha,dy,exitDy,entryDy,scene,owner,body,thumbMaxX:tx+360*sx,
          forearm:{S,G,E,skinW:84,sleeveW:112}};
}

function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);
  c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function txt(c,s,x,y,size,color,align="left",weight=400){
  c.font=`${weight} ${size}px Arial, sans-serif`;c.textAlign=align;c.textBaseline="middle";
  c.fillStyle=color;c.fillText(s,x,y)}
function seg(c,a,b,w,color){c.strokeStyle=color;c.lineWidth=w;c.lineCap="round";c.lineJoin="round";
  c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
const mix=(a,b,p)=>({x:lerp(a.x,b.x,p),y:lerp(a.y,b.y,p)});

function path(c,pts,w,color,cap="round"){c.strokeStyle=color;c.lineWidth=w;
  c.lineCap=cap;c.lineJoin="round";c.beginPath();c.moveTo(pts[0].x,pts[0].y);
  for(const p of pts.slice(1))c.lineTo(p.x,p.y);c.stroke()}
function drawForearm(c,st){
  const {S,G,E,skinW,sleeveW}=st.forearm,[sleeve,cuff]=SLEEVE[st.owner];
  const skinEnd=mix(S,G,0.45),cuffEnd=mix(S,G,0.53);
  // outline dulu, lalu isi: pergelangan kulit -> manset -> sleeve -> keluar bawah-kanan
  path(c,[S,G,E],sleeveW+7,"rgba(120,72,40,.35)");
  seg(c,S,skinEnd,skinW,SKIN);                      // pergelangan masuk ke sleeve
  path(c,[skinEnd,G,E],sleeveW,sleeve,"butt");
  path(c,[skinEnd,cuffEnd],sleeveW+3,cuff,"butt");  // manset lengan baju (pita, bukan bola)
}
function wrapBubble(c,text){
  for(const sz of [32,30,28]){
    c.font=`400 ${sz}px Arial, sans-serif`;
    const lines=[];let cur="";
    for(const w of text.split(" ")){
      const cand=cur?cur+" "+w:w;
      if(c.measureText(cand).width<=220||!cur)cur=cand; else{lines.push(cur);cur=w}
    }
    lines.push(cur);
    const widths=lines.map(l=>c.measureText(l).width);
    if(lines.length<=3||sz===28)return{sz,lines,widths};
  }
}
function bubbleBox(c,text){
  const {sz,lines,widths}=wrapBubble(c,text);
  return{sz,lines,w:Math.min(256,Math.max(...widths)+36),h:lines.length*40+28};
}
function drawBubble(c,x,y,who,text,right){
  const b=bubbleBox(c,text),x0=right?310-b.w:30;
  const fill=who==="raka"?"#fff3c7":who==="bimo"?"#ccfbf1":"#e0f2fe";
  rr(c,x0,y,b.w,b.h,24);c.fillStyle=fill;c.fill();
  c.strokeStyle="#94a3b8";c.lineWidth=2;c.stroke();
  const tx=right?x0+b.w-30:x0+30;                    // ekor kecil
  c.beginPath();c.moveTo(tx-10,y+b.h-2);c.lineTo(tx+12,y+b.h-2);c.lineTo(tx,y+b.h+14);
  c.closePath();c.fillStyle=fill;c.fill();
  b.lines.forEach((l,i)=>txt(c,l,x0+18,y+(b.h-(b.lines.length-1)*40)/2+i*40,b.sz,"#111827"));
  return b.h;
}
function drawScreen(c,t,st){
  const scene=st.scene,owner=st.owner;
  rr(c,14,20,312,700,30);c.fillStyle="#f8fafc";c.fill();
  c.save();rr(c,14,20,312,700,30);c.clip();          // clip keras isi ke layar
  txt(c,CLOCK[scene],35,52,30,"#111827","left",800);
  const batt=BATT[scene];
  rr(c,227,37,80,30,8);c.fillStyle=batt<=5?"#dc2626":"#f59e0b";c.fill();
  txt(c,batt+"%",267,53,24,"#ffffff","center",800);
  c.fillStyle="#111827";c.beginPath();c.arc(170,38,7,0,7);c.fill(); // kamera
  rr(c,14,83,312,68,16);c.fillStyle="#0f766e";c.fill();
  let hs=28;c.font=`800 ${hs}px Arial, sans-serif`;
  while(c.measureText("Raka • Bimo • Dito").width>296&&hs>20){hs-=2;c.font=`800 ${hs}px Arial, sans-serif`}
  txt(c,"Raka • Bimo • Dito",170,118,hs,"#ffffff","center",800);
  // isi chat (port py): 15.55 scene2, shareloc scene4, Dito scene8, typing
  let cur=-1;LINES.forEach((L,i)=>{if(L[0]<=t)cur=i});
  const dito=scene===8&&t>=65.789,shareloc=scene===4&&t>=29.102;
  const nxt=cur>=0&&cur+1<LINES.length?LINES[cur+1]:null;
  const typing=!!(nxt&&cur>=0&&LINES[cur][1]<=t&&t<nxt[0]&&(nxt[2]==="raka"||nxt[2]==="bimo")&&!dito);
  const items=[];
  if(scene===2&&cur>=0&&cur<=6){items.push({k:"label",h:28});
    items.push({k:"bubble",who:"bimo",text:"5 menit lagi sampai.",right:false})}
  if(shareloc)items.push({k:"shareloc",h:180});
  let msgs=[];
  if(dito){msgs=[["dito","Lima menit lagi sampai."]];
    if(cur>=0&&(LINES[cur][2]==="raka"||LINES[cur][2]==="bimo")&&LINES[cur][0]>=65.789)
      msgs.push([LINES[cur][2],LINES[cur][3]])}
  else if(cur>=0)msgs=LINES.slice(0,cur+1).filter(L=>L[2]==="raka"||L[2]==="bimo")
    .slice(-2).map(L=>[L[2],L[3]]);
  for(const [who,text] of msgs)items.push({k:"bubble",who,text,right:who===owner});
  if(typing)items.push({k:"typing",h:52});
  for(const it of items)if(it.k==="bubble")it.h=bubbleBox(c,it.text).h;
  const top=169,avail=645-top,total=items.reduce((a,i)=>a+i.h,0);
  const gap=items.length>1?Math.max(14,Math.min(30,(avail-total)/(items.length-1))):0;
  let y=top;
  for(const it of items){
    if(it.k==="label")txt(c,"15.55 Bimo:",30,y+14,24,"#334155","left",800);
    else if(it.k==="shareloc"){
      rr(c,30,y,280,180,20);c.fillStyle="#dcfce7";c.fill();
      c.strokeStyle="#86efac";c.lineWidth=3;c.stroke();
      c.save();rr(c,30,y,280,180,20);c.clip();c.strokeStyle="#86efac";c.lineWidth=8;
      for(let i=0;i<4;i++){c.beginPath();c.moveTo(30,y+36+i*40);c.lineTo(310,y+14+i*44);c.stroke()}
      c.restore();
      c.fillStyle="rgba(245,158,11,.85)";c.beginPath();c.arc(145,y+82,30,0,7);c.fill();
      c.fillStyle="rgba(20,184,166,.85)";c.beginPath();c.arc(195,y+96,30,0,7);c.fill();
      c.fillStyle="#dc2626";c.beginPath();c.arc(170,y+94,12,0,7);c.fill();
      txt(c,"shareloc nempel!",170,y+150,28,"#14532d","center",800);
    }
    else if(it.k==="typing"){
      rr(c,30,y,155,52,24);c.fillStyle="#e2e8f0";c.fill();
      txt(c,"mengetik…",51,y+27,26,"#475569");
    }
    else drawBubble(c,0,y,it.who,it.text,it.right);
    y+=it.h+gap;
  }
  rr(c,30,653,280,52,26);c.fillStyle="#ffffff";c.fill();
  c.strokeStyle="#cbd5e1";c.lineWidth=3;c.stroke();
  txt(c,"Ketik pesan…",51,680,26,"#94a3b8");
  c.restore();
}
export function drawPhoneOverlay(c,t){
  const st=__phoneState(t); if(!st)return;
  c.save();c.globalAlpha=st.alpha; // alpha selalu 1 (tanpa fade ghost)
  // Clip luar kotak caption x64-900 y1446-1728: HP/lengan tak pernah menutup
  // caption; rel kanan x>=900 (forearm POV) tetap boleh sampai tepi bawah.
  c.beginPath();c.rect(0,0,1080,1446);c.rect(900,1446,180,474);c.clip();
  // bayangan kontak (diclip rel kanan x<=910)
  c.save();c.beginPath();c.rect(0,0,910,1920);c.clip();
  c.shadowColor="rgba(0,0,0,.35)";c.shadowBlur=34;c.shadowOffsetX=16;c.shadowOffsetY=22;
  rr(c,st.body.x,st.body.y,st.body.w,st.body.h,42*s0(st));c.fillStyle="#111827";c.fill();
  c.restore();
  drawForearm(c,st);                                  // lengan di belakang HP, keluar bawah-kanan
  c.save();c.translate(st.tx,st.ty);c.scale(st.sx,st.s);
  // telapak di bawah HP (strip terlihat di bawah badan, tersambung jari/jempol)
  c.fillStyle=SKIN;c.strokeStyle=SKIN_LINE;c.lineWidth=3;
  c.beginPath();c.ellipse(200,716,105,54,0,0,7);c.fill();c.stroke();
  rr(c,0,0,340,740,42);c.fillStyle="#111827";c.fill();
  c.strokeStyle="#374151";c.lineWidth=4;c.stroke();
  drawScreen(c,t,st);
  for(const fy of [585,655,712]){                     // 3 jari bezel kiri BAWAH (turun 87-120px: tak menimpa mata)
    rr(c,-25,fy-28,48,56,24);c.fillStyle=SKIN;c.fill();
    c.strokeStyle=SKIN_LINE;c.lineWidth=3;c.stroke();
    c.fillStyle=NAIL;c.beginPath();c.ellipse(-1,fy,16,15,0,0,7);c.fill();
  }
  rr(c,317,600,43,132,21);c.fillStyle=SKIN;c.fill();  // jempol bezel kanan bawah, maks x903 nominal
  c.strokeStyle=SKIN_LINE;c.lineWidth=3;c.stroke();
  c.fillStyle=NAIL;c.beginPath();c.ellipse(338,640,15,25,0,0,7);c.fill();
  c.restore();c.restore();
}
function s0(st){return st.s}
