// Menunggu Adalah Hal yang Menyebalkan — Versi A. Canvas 1080x1920, deterministik per t.
export const TOTAL=76.278, FPS=30;
const SC=[[1,0,5.005],[2,5.005,9.449],[3,9.449,14.733],[4,14.733,18.785],[5,18.785,26.669],[6,26.669,31.045],[7,31.045,41.536],[8,41.536,45.976],[9,45.976,50.421],[10,50.421,51.621],[11,51.621,54.215],[12,54.215,60.347],[13,60.347,65.07],[14,65.07,70.03],[15,70.03,73.278],[16,73.278,76.278]];
// line: speaker,start,end,chunks[[kata...],...] kata berawalan ! = punchline dimask sampai diucapkan
const LINES=[
["Raka",0.45,4.555,[["Bimo","bilang","lima","menit"],["Ini","sudah","menit","ke-47"]]],
["Raka",5.455,8.999,[["Empat","puluh","tujuh"],["menit","sebelumnya,"],["aku","masih","santai"]]],
["Raka",9.899,13.262,[["Kopi","satu,","Bu"],["Temanku","sebentar"],["lagi","sampai"]]],
["BuSari",13.612,14.533,[["Duduk","dulu,","Mas"]]],
["Raka",15.183,18.035,[["Baru","dua","belas","menit,"],["uap","kopiku","sudah","pamit"]]],
["Raka",19.235,26.319,[["Baterai","delapan"],["belas","persen,"],["chatnya","tetap","sama"],["Kamu","di","mana?"],["Sebentarnya","versi"],["planet","mana?"]]],
["Raka",27.569,28.266,[["Nah,","itu","dia!"]]],
["Raka",28.616,30.695,[["Bukan.","Cuma"],["topinya","yang","mirip"]]],
["Raka",31.495,38.084,[["Rasanya","setahun","lewat"],["Ubanku","nambah","satu"],["Detiknya","makin"],["pelan...","pelan..."]]],
["Raka",38.434,40.066,[["Bu,","aku","nunggu"],["dari","muda"]]],
["BuSari",40.416,41.186,[["Sabar,","Nak..."]]],
["Raka",41.986,45.726,[["Kalau","dia","datang,"],["aku","bakal","bilang:"],["hargai","waktu","orang!"]]],
["Raka",46.426,50.171,[["Bu,","saya"],["bayar","dulu"],["Orangnya","nyasar"],["ke","tahun","depan"]]],
["Bimo",52.071,53.565,[["Eh,","Rak"],["Udah","lama","nunggu?"]]],
["Raka",54.665,55.722,[["Katanya","lima","menit!"]]],
["Bimo",56.072,60.247,[["Di","jalan","lima","menit"],["Sisanya..."],["!perutku","!mules"],["HP-ku","mati"]]],
["BuSari",60.797,64.82,[["Lah,","itu","temanmu?"],["Dia","datang","!duluan,"],["langsung","ke","!toilet"]]],
["Raka",65.52,69.78,[["Jadi","yang","kutunggu"],["bukan","Bimo"],["Perutnya","belum"],["selesai","!rapat"]]],
["Bimo",70.88,72.728,[["Rak...","!lima","!menit"],["!lagi,","ya?"]]],
];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,p)=>a+(b-a)*p;
const ease=p=>{p=clamp(p);return p*p*(3-2*p)};
const ramp=(t,a,b)=>ease((t-a)/(b-a));
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function circ(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function ell(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()}
function line(c,x1,y1,x2,y2,col,w){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function txt(c,s,x,y,size,col,align='center',weight=800){c.fillStyle=col;c.font=`${weight} ${size}px "DejaVu Sans",sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
function sceneAt(t){for(const s of SC)if(t<s[2])return s;return SC[15]}
function speakerAt(t){for(const L of LINES)if(t>=L[1]&&t<L[2])return L;return null}
function mouthAt(t,who){const L=speakerAt(t);if(!L||L[0]!==who)return 0;const p=(t-L[1])/(L[2]-L[1]);return clamp(Math.abs(Math.sin(t*16.5+Math.sin(t*7)*2))*1.15-0.12)*clamp(p*14)*clamp((1-p)*14)}

// state per scene: clockMenit(dari16.00), batt, steam, coffee, expr, posisi
function stateAt(t){
 const [id,a,b]=sceneAt(t),p=clamp((t-a)/(b-a));
 const S={id,p,clock:47,batt:3,steam:0,coffee:1,coffee2:0,gorengan:0,uang:0,sepia:0,hook:null,
  raka:{x:340,y:0,expr:'kesal',pose:'duduk',arm:'meja',old:0,look:0},
  bimo:{x:1250,y:0,expr:'nyengir',pose:'diri',arm:'turun',look:0},
  sari:{x:880,y:0,expr:'ramah',pose:'diri',arm:'turun',old:0,look:0,show:0},
  tamu:{x:1250,show:0},toiletOpen:0,phone:0,freeze:0,zoom:1,tas:0};
 if(id===1){S.phone=1;S.raka.arm='hp';S.raka.look=1}
 if(id===2){const q=ramp(t,a,a+1.1);S.clock=lerp(47,0,q);S.batt=Math.round(lerp(3,42,q));S.coffee=0;S.hook='47 MENIT SEBELUMNYA';S.raka.expr='santai';S.raka.x=lerp(180,340,ramp(t,a+0.8,b-0.6));S.raka.pose=p<0.75?'diri':'duduk'}
 if(id===3){S.clock=lerp(0,3,p);S.batt=38;S.coffee=0;S.steam=0;S.raka.expr='santai';S.sari.show=1;S.sari.x=lerp(760,700,p);S.sari.arm='nampan';if(p>0.8)S.sari.arm='turun'}
 if(id===4){S.clock=lerp(5,12,p);S.batt=Math.round(lerp(35,29,p));S.steam=1-p;S.raka.expr=p<0.4?'santai':'kesal';S.raka.arm=p>0.45&&p<0.7?'seruput':'meja';S.raka.look=p>0.7?1:0}
 if(id===5){S.clock=18;S.batt=18;S.phone=1;S.raka.expr='kesal';S.raka.arm='hp';S.raka.look=1;S.raka.sit=1;S.raka.chairX=340}
 if(id===6){S.clock=24;S.batt=12;
  // task484: tamu topi JALAN masuk pintu kanan (walk cycle), idle gestur, jalan keluar lagi
  S.tamu.show=1;S.tamu.walk=Math.max(ramp(t,a,a+0.15)*(1-ramp(t,27.8,27.95)),ramp(t,30.0,30.15));S.tamu.walkT0=a;S.tamu.dir=t<30.0?-1:1;
  S.tamu.x=t<30.0?lerp(1045,930,ramp(t,a,27.95)):lerp(930,1205,ramp(t,30.0,b));
  // Raka: DUDUK beneran (sit=1, geometri sama scene12/13) -> bangkit bertahap -> 2 langkah
  // menyambut sambil lambai -> kecewa gestur -> jalan balik -> duduk lagi lemas (slump)
  S.raka.chairX=340;
  S.raka.sit=1-ramp(t,26.85,27.55)+ramp(t,29.5,30.2);
  S.raka.x=t<27.55?340:t<28.9?lerp(340,385,ramp(t,27.55,28.35)):lerp(385,340,ramp(t,28.9,29.5));
  S.raka.walk=Math.max(ramp(t,27.55,27.7)*(1-ramp(t,28.2,28.35)),ramp(t,28.9,29.05)*(1-ramp(t,29.35,29.5)));S.raka.walkAmp=26;
  S.raka.walkT0=t<28.9?27.55:28.9;S.raka.dir=t<28.9?1:-1;
  S.raka.pose=S.raka.sit>0.5?'duduk':'diri';
  S.raka.expr=t<26.9?'kesal':t<28.616?'lega':'lemas';
  S.raka.arm=t<27.55?'meja':t<28.616?'lambai':t<28.9?'jelas':t<29.5?'jalan':'meja';
  S.raka.slump=ramp(t,30.0,30.9);S.raka.look=t>=26.9&&t<29.5?1:0;
  // Bu Sari: melangkah dari kasir ke tengah, gestur per frasa, kembali ke x700 (nyambung scene7)
  S.sari.show=1;S.sari.walk=Math.max(ramp(t,a+0.18,a+0.33)*(1-ramp(t,27.95,28.1)),ramp(t,29.9,30.05)*(1-ramp(t,30.65,30.8)));S.sari.walkAmp=22;S.sari.walkT0=t<29.9?a:29.9;S.sari.dir=t<29.9?-1:1;
  S.sari.x=t<29.9?lerp(820,665,ramp(t,a+0.18,28.1)):lerp(665,700,ramp(t,29.9,30.8));
  S.sari.arm=((t>=a+0.18&&t<28.1)||(t>=29.9&&t<30.8))?'jalan':t<29.8?'jelas':'turun';
  S.sari.look=t<28.4?1:t<29.8?-1:0}
 if(id===7){S.clock=lerp(31,38,p);S.batt=p<0.7?8:7;S.sepia=ramp(t,a,a+0.8)*(1-ramp(t,b-0.5,b));S.raka.old=ramp(t,a+2.2,a+5.5);S.sari.show=1;S.sari.x=700;S.sari.old=S.raka.old;S.raka.expr='lemas';S.raka.arm='meja';S.raka.sit=1;S.raka.chairX=340;S.raka.slump=1-ramp(t,a,a+1.2)}
 if(id===8){S.clock=43;S.batt=5;S.raka.pose='diri';S.raka.x=400;S.raka.expr='marah';S.raka.arm='tunjuk';S.zoom=1+0.05*p}
 if(id===9){S.clock=47;S.batt=3;S.raka.pose='diri';S.raka.x=lerp(400,640,ramp(t,a,a+1.6));S.raka.expr='lemas';S.raka.arm='tas';S.tas=1;S.sari.show=1;S.sari.x=880;S.sari.look=p>0.55?-1:0}
 if(id===10){S.clock=47;S.batt=3;S.raka.pose='diri';S.raka.x=640;S.raka.expr='kaget';S.raka.arm='tas';S.tas=1;S.raka.look=-1;S.sari.show=1;S.sari.x=880;S.sari.look=-1;S.toiletOpen=ramp(t,a+0.85,b)}
 if(id===11){S.clock=47;S.batt=3;S.toiletOpen=1;const q=ramp(t,a,52.95);S.bimo.x=lerp(185,345,q);S.bimo.walk=q<1?1:0;S.bimo.walkAmp=20;S.bimo.walkT0=a;S.bimo.clipR=lerp(268,560,ramp(t,a,52.3));S.bimo.scale=lerp(0.84,1,q);S.bimo.front=26*q;S.bimo.expr='nyengir';S.bimo.grin=1;S.bimo.arm=t<52.95?'jalan':(t<53.7?'gosok':'jelas');S.raka.pose='diri';S.raka.x=640+Math.sin(t*2.2)*3;S.raka.expr='kaget';S.raka.look=-1;S.raka.arm=t>53.2?'jelas':'tas';S.tas=1;S.sari.show=1;S.sari.x=lerp(880,905,ramp(t,a,a+0.45));S.sari.arm=t<52.05?'turun':'jelas'}
 if(id===12){S.clock=48;S.batt=3;S.toiletOpen=p<0.25?1-p*4:0;const q=ramp(t,a,55.0);S.bimo.x=t<55.6?lerp(345,520,q):lerp(520,680,ramp(t,55.6,56.2));S.bimo.walk=Math.max(ramp(t,a,a+0.15)*(1-ramp(t,54.85,55.0)),ramp(t,55.6,55.75)*(1-ramp(t,56.05,56.2)));S.bimo.walkAmp=30;S.bimo.walkT0=a;S.bimo.front=20;S.bimo.sit=ramp(t,56.2,56.9);S.bimo.pose=S.bimo.sit>0.5?'duduk':'diri';S.bimo.expr='nyengir';S.bimo.grin=1;S.bimo.arm=(t<55.0||(t>=55.6&&t<56.2))?'jalan':t<57.6?'jelas':t<58.55?'angkatBahu':t<59.65?'perut2':'hpMati';const qr=ramp(t,54.45,55.5);S.raka.x=lerp(640,340,qr);S.raka.walk=0.85*ramp(t,54.45,54.6)*(1-ramp(t,55.35,55.5));S.raka.walkAmp=28;S.raka.walkT0=54.45;S.raka.dir=-1;S.raka.sit=ramp(t,55.6,56.3);S.raka.pose=S.raka.sit>0.5?'duduk':'diri';S.raka.expr=t<55.75?'marah':'kesal';S.raka.arm=t<55.75?'tunjukJam':'meja';S.raka.chairX=340;S.bimo.chairX=680;S.raka.chairFront=0;S.raka.front=-55*ramp(t,a,54.6)*(1-ramp(t,55.6,56.3));S.raka.look=t<56.4?1:0;S.sari.show=1;S.sari.x=925;S.sari.arm=t<56?'jelas':t<58.55?'turun':t<59.65?'jelas':'turun';S.sari.look=-1}
 if(id===13){S.clock=48;S.batt=3;S.bimo.x=680;S.bimo.pose='duduk';S.bimo.sit=1;S.bimo.front=lerp(18,0,ramp(t,64.55,65.07));S.bimo.expr='nyengir';S.bimo.grin=t<64.82?1:0;S.bimo.arm=t<62.2?'geser':t<63.4?'jelas':t<64.6?'perut2':'turun';S.raka.x=340;S.raka.pose='duduk';S.raka.sit=1;S.raka.expr=t<63?'kaget':'kesal';S.raka.arm=t<61.6?'meja':t<64.6?'jelas':'meja';S.raka.look=1;S.sari.show=1;S.sari.x=925;S.sari.arm=t<62.4?'nampan':t<64.6?'jelas':'turun';S.sari.look=-1;S.gorengan=ramp(t,a+0.8,a+1.6);S.uang=ramp(t,a+2,a+2.8)}
 if(id===14){S.clock=49;S.batt=3;S.bimo.x=680;S.bimo.pose='duduk';S.bimo.sit=1;S.bimo.expr='nyengir';S.raka.x=340;S.raka.pose='duduk';S.raka.sit=1;S.raka.expr=p<0.35?'kaget':'tawa';S.raka.arm='gorengan';S.sari.show=p<0.5?1:0;S.sari.x=925;S.coffee2=ramp(t,a+0.6,a+1.4);S.gorengan=1;S.uang=1}
 if(id===15){S.clock=49;S.batt=3;S.bimo.x=lerp(680,600,ramp(t,a+0.8,a+1.8));S.bimo.pose=p>0.3?'diri':'duduk';S.bimo.expr='nyengir';S.bimo.arm='perut';S.raka.x=340;S.raka.pose='duduk';S.raka.sit=1;S.raka.expr=p<0.45?'tawa':'trauma';S.raka.look=p>0.45?0:1;S.coffee2=1;S.gorengan=1;S.uang=1;S.freeze=p>0.78?1:0}
 if(id===16){S.clock=49;S.batt=3;S.bimo.x=600;S.bimo.pose='diri';S.bimo.expr='nyengir';S.raka.x=340;S.raka.pose='duduk';S.raka.sit=1;S.raka.expr='trauma';S.coffee2=1;S.gorengan=1;S.uang=1}
 if(id===1)S.hook='KATANYA 5 MENIT. SUDAH 47!';
 return S;
}
function clockStr(m){const mm=Math.round(m);return '16.'+String(mm).padStart(2,'0')}

function drawBG(c,t,S){
 // dinding
 const g=c.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#0F766E');g.addColorStop(0.42,'#14919B');g.addColorStop(0.43,'#FFF3D6');g.addColorStop(0.78,'#FFE3B3');g.addColorStop(0.79,'#925A30');g.addColorStop(1,'#5C3A1E');
 c.fillStyle=g;c.fillRect(0,0,1080,1920);
 // papan menu kiri atas
 rr(c,64,330,300,150,18);c.fillStyle='#1F2937';c.fill();c.strokeStyle='#F59E0B';c.lineWidth=6;c.stroke();
 txt(c,'WARUNG KOPI',214,368,34,'#FFD500');txt(c,'kopi · gorengan',214,412,28,'#FFF3D6', 'center',600);txt(c,'es teh · indomie',214,448,28,'#FFF3D6','center',600);
 // rak gelas kanan atas
 rr(c,716,330,300,16,8);c.fillStyle='#7C4A21';c.fill();
 for(let i=0;i<5;i++){rr(c,736+i*56,282,38,48,6);c.fillStyle=['#FCA5A5','#93C5FD','#FDE68A','#86EFAC','#FBCFE8'][i];c.fill()}
 // lampu gantung
 for(const x of[200,540,880]){line(c,x,0,x,120,'#374151',6);ell(c,x,150,58,34,'#F59E0B');circ(c,x,168,20,'#FEF3C7')}
 // jam dinding tengah x440-640 y315-515
 circ(c,540,415,104,'#FFF7E0');c.strokeStyle='#1F2937';c.lineWidth=12;c.beginPath();c.arc(540,415,100,0,7);c.stroke();
 for(let i=0;i<12;i++){const a=i*Math.PI/6;line(c,540+Math.sin(a)*82,415-Math.cos(a)*82,540+Math.sin(a)*92,415-Math.cos(a)*92,'#1F2937',5)}
 const mins=S.clock,ha=((4+mins/60)%12)*Math.PI/6,ma=(mins%60)*Math.PI/30,sa=(t%60)*Math.PI/30;
 line(c,540,415,540+Math.sin(ha)*48,415-Math.cos(ha)*48,'#1F2937',13);
 line(c,540,415,540+Math.sin(ma)*74,415-Math.cos(ma)*74,'#DC2626',9);
 line(c,540,415,540+Math.sin(sa)*80,415-Math.cos(sa)*80,'#9CA3AF',3);
 circ(c,540,415,10,'#1F2937');
 rr(c,466,452,148,46,12);c.fillStyle='#1F2937';c.fill();txt(c,clockStr(mins),540,476,36,'#FFD500');
 // pintu toilet belakang kiri (tanpa label sebelum scene 11)
 rr(c,70,540,190,610,14);c.fillStyle='#5C3A1E';c.fill();
 const open=S.toiletOpen;
 if(open>0){rr(c,84,554,162,582,10);c.fillStyle='#111827';c.fill()}
 c.save();c.translate(84,554);c.transform(1-open*0.82,0,0,1,0,open*26);
 rr(c,0,0,162,582,10);c.fillStyle='#B27442';c.fill();c.strokeStyle='#7C4A21';c.lineWidth=6;c.stroke();
 rr(c,22,36,118,210,10);c.stroke();rr(c,22,286,118,210,10);c.stroke();circ(c,138,300,11,'#F59E0B');c.restore();
 if(S.id>=11){rr(c,96,566,138,44,10);c.fillStyle='#0F766E';c.fill();txt(c,'TOILET',165,589,28,'#fff')}
 // sandal clue
 ell(c,140,1186,34,14,'#2563EB');ell(c,196,1186,34,14,'#2563EB');line(c,140,1186,140,1172,'#1D4ED8',6);line(c,196,1186,196,1172,'#1D4ED8',6);
 // pintu depan kanan + kasir bawah
 rr(c,806,540,210,510,14);c.fillStyle='#FEF3C7';c.fill();c.strokeStyle='#7C4A21';c.lineWidth=8;c.stroke();
 rr(c,830,566,162,300,10);c.fillStyle='#BAE6FD';c.fill();
 rr(c,856,890,110,48,10);c.fillStyle='#16A34A';c.fill();txt(c,'BUKA',911,915,32,'#fff');
 circ(c,986,960,10,'#F59E0B');
 // counter kasir
 rr(c,776,1180,240,220,14);c.fillStyle='#7C4A21';c.fill();rr(c,776,1180,240,34,14);c.fillStyle='#925A30';c.fill();
 rr(c,916,1086,92,96,10);c.fillStyle='#374151';c.fill();rr(c,928,1098,68,40,6);c.fillStyle='#86EFAC';c.fill();txt(c,'Rp',962,1119,26,'#14532D');
 // jendela tengah belakang
 rr(c,330,560,420,300,16);c.fillStyle='rgba(186,230,253,0.55)';c.fill();c.strokeStyle='rgba(124,74,33,0.8)';c.lineWidth=8;c.stroke();
 line(c,540,560,540,860,'rgba(124,74,33,0.8)',8);line(c,330,710,750,710,'rgba(124,74,33,0.8)',8);
 // tanaman
 ell(c,320,1160,44,30,'#B45309');for(let i=0;i<6;i++){const a=-0.4-i*0.42;line(c,320,1146,320+Math.sin(a)*70,1146-Math.cos(a)*86,'#16A34A',9)}
 // kursi kosong kanan
 rr(c,640,1120,180,26,12);c.fillStyle='#7C4A21';c.fill();rr(c,656,1146,24,150,8);c.fill();rr(c,780,1146,24,150,8);c.fill();
}
function steam(c,x,y,t,amt){if(amt<=0.03)return;c.strokeStyle=`rgba(255,255,255,${0.75*amt})`;c.lineWidth=9;c.lineCap='round';
 for(let i=-1;i<=1;i++){c.beginPath();for(let k=0;k<=10;k++){const yy=y-k*13,xx=x+i*24+Math.sin(t*3+k*0.9+i)*12;k?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke()}}
function coffeeCup(c,x,y,t,amt,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);
 ell(c,0,34,64,14,'#E5E7EB');rr(c,-46,-24,92,58,12);c.fillStyle='#fff';c.fill();c.strokeStyle='#D1D5DB';c.lineWidth=4;c.stroke();
 ell(c,0,-22,42,11,'#4A2C14');c.beginPath();c.arc(52,4,20,-1.2,1.2);c.strokeStyle='#fff';c.lineWidth=10;c.stroke();c.restore();steam(c,x,y-44,t,amt)}
function props(c,t,S){
 rr(c,120,1286,760,44,16);c.fillStyle='#925A30';c.fill();rr(c,120,1286,760,14,7);c.fillStyle='#B27442';c.fill();
 rr(c,170,1330,34,150,8);c.fillStyle='#7C4A21';c.fill();rr(c,796,1330,34,150,8);c.fillStyle='#7C4A21';c.fill();
 if(S.coffee)coffeeCup(c,320,1252,t,S.steam);
 if(S.coffee2>0)coffeeCup(c,470,1252,S.freeze?72.6:t,S.coffee2);
 if(S.gorengan>0){const p=S.gorengan;ell(c,590,1276,86,22,'#E5E7EB');
   for(const[dx,dy,col]of[[-40,-8,'#D97706'],[0,-16,'#F59E0B'],[42,-8,'#B45309'],[-18,2,'#FBBF24'],[24,2,'#D97706']])ell(c,590+dx*p,1276+dy,30,20,col)}
 if(S.uang>0){c.save();c.translate(700,1296);c.rotate(-0.12);rr(c,-62,-26,124,52,8);c.fillStyle='#86EFAC';c.fill();c.strokeStyle='#16A34A';c.lineWidth=4;c.stroke();txt(c,'Rp',0,2,30,'#14532D');c.restore()}
 // HP di meja (jam=baterai sama dinding)
 if(!S.phone){c.save();c.translate(430,1308);c.rotate(-0.2);rr(c,-42,-24,84,48,10);c.fillStyle='#111827';c.fill();txt(c,clockStr(S.clock),0,-6,24,'#fff');txt(c,S.batt+'%',0,15,20,S.batt<=5?'#F87171':'#86EFAC');c.restore()}
}
function phoneInset(c,t,S){
 if(!S.phone)return;const x=430,y=960,w=310,h=420;
 rr(c,x,y,w,h,36);c.fillStyle='#111827';c.fill();rr(c,x+14,y+14,w-28,h-28,26);c.fillStyle='#E7F6EC';c.fill();
 txt(c,clockStr(S.clock),x+w/2,y+62,64,'#111827');
 rr(c,x+96,y+104,118,34,10);c.fillStyle='#fff';c.fill();rr(c,x+102,y+110,106*S.batt/100,22,7);c.fillStyle=S.batt<=5?'#DC2626':'#16A34A';c.fill();
 txt(c,S.batt+'%',x+w/2,y+122,26,'#111827');
 // chat Bimo
 rr(c,x+34,y+168,196,86,18);c.fillStyle='#fff';c.fill();txt(c,'5 menit lagi',x+132,y+196,27,'#111827','center',700);txt(c,'sampai',x+132,y+230,27,'#111827','center',700);
 txt(c,'15.55',x+252,y+244,24,'#6B7280','center',600);
 if(S.id===5&&t>22.2){rr(c,x+92,y+276,196,62,18);c.fillStyle='#BBF7D0';c.fill();txt(c,'Kamu di mana?',x+190,y+300,26,'#14532D','center',700);txt(c,'✓',x+262,y+326,26,'#6B7280')}
}
function face(c,x,y,r,who,expr,mouth,look,old,t,grin=0){
 // kepala
 circ(c,x,y,r,who==='bimo'?'#C68642':who==='sari'?'#E8B88A':'#F2C49B');
 ell(c,x-r*0.62,y+r*0.32,r*0.2,r*0.13,'rgba(244,114,182,0.45)');ell(c,x+r*0.62,y+r*0.32,r*0.2,r*0.13,'rgba(244,114,182,0.45)');
 if(who==='raka'){ // rambut jabrik
   c.fillStyle=old>0.5?'#9CA3AF':'#141414';c.beginPath();c.arc(x,y-r*0.18,r*1.02,Math.PI*1.02,Math.PI*1.98);
   for(let i=0;i<7;i++){const a=Math.PI*(1.05+i*0.15);c.lineTo(x+Math.cos(a)*r*1.22,y-r*0.18+Math.sin(a)*r*1.25)}c.closePath();c.fill();
   c.fillStyle=old>0.5?'#9CA3AF':'#141414';for(let i=0;i<6;i++){const hx=x-r*0.85+i*r*0.34;c.beginPath();c.moveTo(hx,y-r*0.78);c.lineTo(hx+r*0.17,y-r*1.38);c.lineTo(hx+r*0.34,y-r*0.78);c.closePath();c.fill()}
   if(old>0.05&&old<=0.5){line(c,x+r*0.3,y-r*1.05,x+r*0.42,y-r*1.35,'#E5E7EB',7)} // uban pop
   if(old>0.4){c.fillStyle='#D1D5DB';c.beginPath();c.arc(x,y+r*0.55,r*0.72,0.15*Math.PI,0.85*Math.PI);c.quadraticCurveTo(x,y+r*1.5,x-r*0.68,y+r*0.72);c.fill()}
 }
 if(who==='bimo'){ // topi merah terbalik
   c.fillStyle='#141414';c.beginPath();c.arc(x,y-r*0.3,r*0.98,Math.PI,2*Math.PI);c.fill();
   c.fillStyle='#DC2626';c.beginPath();c.arc(x,y-r*0.42,r*0.92,Math.PI,2*Math.PI);c.fill();
   ell(c,x-r*0.95,y-r*0.42,r*0.55,r*0.16,'#B91C1C');circ(c,x,y-r*1.32,r*0.14,'#991B1B');
 }
 if(who==='sari'){circ(c,x,y-r*1.05,r*0.42,old>0.4?'#E5E7EB':'#9CA3AF');
   c.fillStyle=old>0.4?'#E5E7EB':'#6B7280';c.beginPath();c.arc(x,y-r*0.35,r*1.0,Math.PI*1.05,Math.PI*1.95);c.quadraticCurveTo(x,y-r*1.25,x-r,y-r*0.35);c.fill();
   c.strokeStyle='#374151';c.lineWidth=6;c.beginPath();c.arc(x-r*0.38,y+r*0.02,r*0.34,0,7);c.stroke();c.beginPath();c.arc(x+r*0.38,y+r*0.02,r*0.34,0,7);c.stroke();line(c,x-r*0.04,y,x+r*0.04,y,'#374151',6);
 }
 const blink=(t%3.7)>3.58&&expr!=='trauma'&&(expr!=='kaget'||t>=51.621);
 const ex=r*0.38,ey=y+r*0.02,lx=look*r*0.12;
 for(const s of[-1,1]){
   if(blink||expr==='tawa'){c.strokeStyle='#1F2937';c.lineWidth=8;c.lineCap='round';c.beginPath();c.arc(x+s*ex,y+r*0.08,r*0.17,Math.PI*1.15,Math.PI*1.85);c.stroke()}
   else{ell(c,x+s*ex+lx,ey,r*0.16,r*(expr==='kaget'||expr==='trauma'?0.24:0.2),'#fff');circ(c,x+s*ex+lx,ey+2,r*0.085,'#1F2937');circ(c,x+s*ex+lx+4,ey-4,r*0.03,'#fff')}
   // alis
   const by=ey-r*0.42,tilt=expr==='marah'||expr==='kesal'?s*16:expr==='kaget'?-8:0;
   line(c,x+s*ex-r*0.2,by-tilt,x+s*ex+r*0.2,by+tilt,who==='sari'?'#6B7280':'#141414',9);
 }
 // hidung + mulut
 line(c,x+lx,y+r*0.18,x-4+lx,y+r*0.34,'rgba(0,0,0,0.25)',6);
 const my=y+r*0.58;
 if(grin){const o=0.10+mouth*0.20;c.fillStyle='#7F1D1D';c.beginPath();c.moveTo(x-r*0.42,my-r*0.16);c.quadraticCurveTo(x,my+r*(0.10+o),x+r*0.42,my-r*0.16);c.quadraticCurveTo(x,my+r*0.02,x-r*0.42,my-r*0.16);c.fill();rr(c,x-r*0.30,my-r*0.14,r*0.60,r*0.13,6);c.fillStyle='#fff';c.fill();line(c,x-r*0.42,my-r*0.16,x-r*0.50,my-r*0.26,'#7F1D1D',7);line(c,x+r*0.42,my-r*0.16,x+r*0.50,my-r*0.26,'#7F1D1D',7)}
 else if(mouth>0.08){ell(c,x,my,r*0.19,r*(0.06+mouth*0.17),'#7F1D1D');ell(c,x,my+r*0.08,r*0.15,r*0.07,'#F87171')}
 else if(expr==='tawa'||expr==='nyengir'||expr==='lega'){c.fillStyle='#7F1D1D';c.beginPath();c.arc(x,my-r*0.1,r*0.34,0.1*Math.PI,0.9*Math.PI);c.closePath();c.fill();rr(c,x-r*0.3,my-r*0.08,r*0.6,r*0.14,6);c.fillStyle='#fff';c.fill()}
 else if(expr==='kesal'||expr==='marah'||expr==='lemas'){c.strokeStyle='#7F1D1D';c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(x,my+r*0.34,r*0.3,Math.PI*1.2,Math.PI*1.8);c.stroke()}
 else if(expr==='kaget'||expr==='trauma'){ell(c,x,my,r*0.16,r*0.22,'#7F1D1D')}
 else{c.strokeStyle='#7F1D1D';c.lineWidth=8;c.lineCap='round';c.beginPath();c.arc(x,my-r*0.12,r*0.28,0.15*Math.PI,0.85*Math.PI);c.stroke()}
 if(expr==='kesal'||expr==='marah'){ // urat kesal
   c.strokeStyle='#DC2626';c.lineWidth=7;const vx=x+r*0.78,vy=y-r*0.55;
   line(c,vx-16,vy,vx+16,vy,'#DC2626',7);line(c,vx,vy-16,vx,vy+16,'#DC2626',7)}
 if(expr==='lemas'||expr==='trauma'){ell(c,x+r*0.92,y-r*0.1,10,16,'#60A5FA')} // keringat
}
function character(c,t,S,who){
 const st=S[who];if(who==='sari'&&!st.show)return;
 if(st.clipR){c.save();c.beginPath();c.rect(40,480,st.clipR-40,1020);c.clip()}
 const walk=st.walk||0,ph=(t-(st.walkT0||0))*9+(who==='raka'?0.6:0),wAmp=st.walkAmp||30,wDir=st.dir||1;
 const bob=S.freeze?0:Math.sin(t*2.1+(who==='bimo'?2:who==='sari'?4:0))*4+(Math.abs(Math.sin(ph))-0.5)*11*walk;
 const duduk=st.pose==='duduk',hasSit=S.id>=11||st.sit!==undefined,sit=st.sit||0,sc=st.scale||1,slump=st.slump||0;
 const x=st.x+Math.sin(t*1.7+(who==='bimo'?2:who==='sari'?4:0))*3*(1-clamp(walk)),r=(who==='sari'?118:138)*sc;
 // task484: tokoh dengan sit eksplisit (scene6/12/13) pakai geometri duduk yang sama;
 // scene lama tanpa sit tidak berubah. Slump = badan merosot lemas sesudah duduk lagi.
 const faceY=(hasSit?lerp(680,762,sit):(duduk?720:680))+(st.front||0)+bob+slump*20;
 const shoulderY=faceY+r*0.95,hipY=(hasSit?lerp(1180,1132,sit):(duduk?1240:1180))+(st.front||0)+slump*8;
 const skin=who==='bimo'?'#C68642':who==='sari'?'#E8B88A':'#F2C49B';
 const cloth=who==='raka'?(st.old>0.5?'#D97706':'#F59E0B'):who==='bimo'?'#14B8A6':'#9333EA';
 const pants=who==='raka'?'#1E2952':who==='bimo'?'#FEF3C7':'#374151';
 // kaki: walk cycle ayun berlawanan + lutut; duduk paha horizontal betis vertikal sepatu menapak
 const floorY=1424+(st.front||0);
 // bangku tetap ada sepanjang scene di chairX (tidak pop-in saat transisi duduk/berdiri)
 if(st.chairX){const bx=st.chairX,by=1148+(st.chairFront!==undefined?st.chairFront:(st.front||0));rr(c,bx-138,by,276,30,12);c.fillStyle='#7C4A21';c.fill();rr(c,bx-118,by+30,26,1424+(st.chairFront!==undefined?st.chairFront:(st.front||0))-by-36,8);c.fill();rr(c,bx+92,by+30,26,1424+(st.chairFront!==undefined?st.chairFront:(st.front||0))-by-36,8);c.fill()}
 if(sit>0.02){if(!st.chairX){rr(c,x-138,hipY+16,276,30,12);c.fillStyle='#7C4A21';c.fill();rr(c,x-118,hipY+46,26,floorY-hipY-52,8);c.fill();rr(c,x+92,hipY+46,26,floorY-hipY-52,8);c.fill()}
   for(const sd of[-1,1]){const kx=lerp(x+sd*52,x+sd*104,sit),ky=lerp(floorY-120,hipY+34,sit),ax=lerp(x+sd*54,x+sd*100,sit);
     line(c,x+sd*52,hipY,kx,ky,pants,54);line(c,kx,ky,ax,floorY-14,'rgba(0,0,0,0.30)',54);line(c,kx,ky,ax,floorY-14,pants,44);ell(c,ax+sd*10,floorY,48,18,'#1F2937')}}
 else if(walk>0){for(const sd of[-1,1]){const sw=Math.sin(ph+(sd>0?Math.PI:0))*walk,fx=x+lerp(sd*58,sd*48,clamp(walk))+sw*wAmp*wDir,fy=floorY-Math.max(0,Math.cos(ph+(sd>0?Math.PI:0)))*26*walk,kx=(x+sd*46+fx)/2+wDir*14*clamp(walk),ky=(hipY+fy)/2;
     line(c,x+sd*46,hipY,kx,ky,pants,52);line(c,kx,ky,fx,fy-12,pants,44);ell(c,fx+wDir*12*clamp(walk),fy,48,18,'#1F2937')}}
 else if(duduk){line(c,x-60,hipY,x-70,1400,pants,52);line(c,x+60,hipY,x+70,1400,pants,52);ell(c,x-76,1412,44,18,'#1F2937');ell(c,x+76,1412,44,18,'#1F2937')}
 else{line(c,x-46,hipY,x-52,1410,pants,50);line(c,x+46,hipY,x+52,1410,pants,50);ell(c,x-58,1422,46,18,'#1F2937');ell(c,x+58,1422,46,18,'#1F2937')}
 // badan
 rr(c,x-118,shoulderY-30,236,hipY-shoulderY+lerp(90,26,sit),64);c.fillStyle=cloth;c.fill();
 c.strokeStyle='rgba(0,0,0,0.18)';c.lineWidth=6;c.stroke();
 if(who==='raka'){rr(c,x-58,shoulderY+90,116,86,20);c.fillStyle='rgba(0,0,0,0.14)';c.fill();line(c,x-30,shoulderY+6,x-22,shoulderY+66,'#fff',9);line(c,x+30,shoulderY+6,x+22,shoulderY+66,'#fff',9)}
 if(who==='sari'){rr(c,x-84,shoulderY+40,168,hipY-shoulderY+40,30);c.fillStyle='#16A34A';c.fill();line(c,x-84,shoulderY+40,x+84,shoulderY+40,'#14532D',10)}
 if(who==='bimo'){ell(c,x,shoulderY+120,52,40,'rgba(255,255,255,0.35)')}
 if(sit>0.02)for(const sd of[-1,1]){const kx=lerp(x+sd*52,x+sd*112,sit),ky=lerp(floorY-120,hipY+40,sit);line(c,x+sd*48,hipY+6,kx,ky,'rgba(0,0,0,0.30)',64);line(c,x+sd*48,hipY+6,kx,ky,pants,54);ell(c,kx,ky,30,26,pants)}
 // lengan per pose
 const arm=st.arm;let L=[x-150,hipY-40],R=[x+150,hipY-40];
 if(arm==='meja'){const tap=Math.sin(t*5.6+(who==='bimo'?1.4:0));L=[x-120,1266+Math.max(0,tap)*7];R=[x+130,1266+Math.max(0,-tap)*7]} // ketuk meja bergantian (idle, bukan beku)
 if(arm==='turun'){const sw=Math.sin(t*2.3+(who==='sari'?2:0))*9;L=[x-150+sw,hipY-40];R=[x+150-sw,hipY-40]}
 if(arm==='hp'){L=[x-56,1060];R=[x+56,1060]}
 if(arm==='seruput'){L=[x-120,1266];R=[x+36,faceY+r*0.75]}
 if(arm==='tunjuk'){L=[x-140,hipY-30];R=[x+250,shoulderY+30]}
 if(arm==='tunjukJam'){L=[x-140,hipY-30];R=[x+120,shoulderY-190]}
 if(arm==='lambai'){L=[x-140,hipY-30];R=[x+148+Math.sin(t*10)*12,shoulderY-185+Math.cos(t*10)*18]}
 if(arm==='nampan'){L=[x-190,shoulderY+110];R=[x+140,hipY-40]}
 if(arm==='gosok'){L=[x-40,shoulderY+150+Math.sin(t*14)*14];R=[x+40,shoulderY+150-Math.sin(t*14)*14]}
 if(arm==='shrug'){L=[x-210,shoulderY+40];R=[x+210,shoulderY+40]}
 if(arm==='geser'){L=[x-140,hipY-30];R=[x-150,1270]}
 if(arm==='gorengan'){L=[x-120,1266];R=[x+70,faceY+r*0.8]}
 if(arm==='perut'){L=[x-140,hipY-30];R=[x+40,hipY-90]}
 if(arm==='jalan'){const sw=Math.sin(ph)*walk*wDir;L=[x-150-sw*(wAmp+8),hipY-36-Math.abs(Math.cos(ph))*12];R=[x+150+sw*(wAmp+8),hipY-36-Math.abs(Math.sin(ph))*12]}
 if(arm==='jelas'){const g=Math.sin(t*5.2+(who==='bimo'?1:who==='sari'?2.4:0));L=[x-158,shoulderY+150+g*34];R=[x+158,shoulderY+150-g*34]}
 if(arm==='angkatBahu'){const g=Math.sin(t*4.4)*14;L=[x-172,shoulderY+168+g];R=[x+172,shoulderY+168-g]}
 if(arm==='perut2'){const g=Math.sin(t*6)*8;L=[x-46,hipY-66+g];R=[x+46,hipY-66-g]}
 if(arm==='hpMati'){const g=Math.sin(t*5)*12;L=[x-150,hipY-30];R=[x+168,shoulderY+176+g]}
 if(arm==='geser'&&t>=60){L=[x-140,hipY-30];R=[x-118+Math.sin(t*3.4)*20,1246]}
 if(arm==='tas'){L=[x-140,hipY-30];R=[x+130,hipY-90]}
 line(c,x-104,shoulderY+36,L[0],L[1],'rgba(0,0,0,0.28)',60);line(c,x+104,shoulderY+36,R[0],R[1],'rgba(0,0,0,0.28)',60);line(c,x-104,shoulderY+36,L[0],L[1],cloth,48);line(c,x+104,shoulderY+36,R[0],R[1],cloth,48);
 circ(c,L[0],L[1],27,skin);circ(c,R[0],R[1],27,skin);
 if(arm==='nampan'){ell(c,L[0],L[1]-18,104,20,'#9CA3AF');ell(c,L[0]-34,L[1]-44,32,20,'#F59E0B');ell(c,L[0]+8,L[1]-50,32,20,'#D97706');ell(c,L[0]+48,L[1]-44,32,20,'#B45309')}
 if(arm==='hp'){c.save();c.translate(x,1036);c.rotate(-0.06);rr(c,-46,-78,92,156,18);c.fillStyle='#111827';c.fill();rr(c,-36,-66,72,132,12);c.fillStyle='#E7F6EC';c.fill();txt(c,clockStr(S.clock),0,-30,30,'#111827');txt(c,S.batt+'%',0,8,26,S.batt<=5?'#DC2626':'#16A34A');txt(c,'15.55',0,44,22,'#6B7280');c.restore()}
 if(arm==='seruput')coffeeCup(c,R[0],R[1],t,S.steam,0.9);
 if(arm==='gorengan')ell(c,R[0],R[1],30,20,'#F59E0B');
 if(who==='raka'&&S.tas){line(c,x-100,shoulderY+20,x+110,hipY-40,'#374151',16);rr(c,x+64,hipY-96,104,120,18);c.fillStyle='#4B5563';c.fill()}
 face(c,x,faceY,r,who,st.expr,mouthAt(t,who==='sari'?'BuSari':who==='bimo'?'Bimo':'Raka'),st.look||0,st.old||0,S.freeze?2.0:t,st.grin||0);
 if(st.clipR)c.restore();
}
function tamu(c,t,S){if(!S.tamu.show)return;const x=S.tamu.x,walk=S.tamu.walk||0,ph=(t-(S.tamu.walkT0||0))*9;
 const bob=Math.sin(t*2.0)*3+(Math.abs(Math.sin(ph))-0.5)*11*walk; // idle sway + bob langkah
 // kaki: walk cycle ayun berlawanan + lutut + sepatu menapak; diam = idle geser berat
 for(const sd of[-1,1]){const sw=Math.sin(ph+(sd>0?Math.PI:0))*walk;
   const fx=x+sd*44+sw*30*(S.tamu.dir||1)+Math.sin(t*1.6)*3*(1-walk),fy=1422-Math.max(0,Math.cos(ph+(sd>0?Math.PI:0)))*24*walk;
   const kx=(x+sd*42+fx)/2+12*(S.tamu.dir||1)*clamp(walk),ky=(1180+fy)/2;
   line(c,x+sd*42,1180,kx,ky,'#374151',48);line(c,kx,ky,fx,fy-12,'#374151',42);ell(c,fx+10*(S.tamu.dir||1)*clamp(walk),fy,46,17,'#1F2937')}
 rr(c,x-104,830+bob,208,380,56);c.fillStyle='#7C4A21';c.fill();
 // lengan ayun berlawanan kaki saat jalan; idle gestur kecil per frasa saat diam
 const asw=Math.sin(ph)*walk*(S.tamu.dir||1),idle=Math.sin(t*3.1)*10*(1-walk);
 line(c,x-92,880+bob,x-150-asw*34,1120-Math.abs(Math.cos(ph))*10*walk+idle,'#7C4A21',48);
 line(c,x+92,880+bob,x+150+asw*34,1100-Math.abs(Math.sin(ph))*10*walk-idle,'#7C4A21',48);
 circ(c,x-150-asw*34,1126-Math.abs(Math.cos(ph))*10*walk+idle,25,'#8D5524');
 circ(c,x+150+asw*34,1106-Math.abs(Math.sin(ph))*10*walk-idle,25,'#8D5524');
 ell(c,x+168,1146,58,44,'#374151'); // helm
 circ(c,x,700+bob,124,'#8D5524');
 c.fillStyle='#141414';c.beginPath();c.arc(x,668+bob,122,Math.PI,2*Math.PI);c.fill();
 c.fillStyle='#DC2626';c.beginPath();c.arc(x,646+bob,116,Math.PI,2*Math.PI);c.fill();ell(c,x+128,646+bob,66,18,'#B91C1C');
 if((t%3.9)>3.78){line(c,x-58,706+bob,x-30,706+bob,'#1F2937',8);line(c,x+30,706+bob,x+58,706+bob,'#1F2937',8)} // kedip
 else{circ(c,x-44,706+bob,11,'#1F2937');circ(c,x+44,706+bob,11,'#1F2937')}
 c.strokeStyle='#7F1D1D';c.lineWidth=8;c.beginPath();c.arc(x,756+bob,34,0.15*Math.PI,0.85*Math.PI);c.stroke();
}
function caption(c,t){
 const L=speakerAt(t);if(!L)return;
 const words=[];L[3].forEach(ch=>ch.forEach(w=>words.push(w)));
 const totalChars=words.reduce((s,w)=>s+w.replace('!','').length+1,0);
 let acc=0;const timed=words.map(w=>{const len=w.replace('!','').length+1;const s=L[1]+(L[2]-L[1])*acc/totalChars;acc+=len;const e=L[1]+(L[2]-L[1])*acc/totalChars;return{w,s,e}});
 // chunk aktif
 let idx=0;const chunks=L[3].map(ch=>{const part=timed.slice(idx,idx+ch.length);idx+=ch.length;return part});
 const chunk=chunks.find(ch=>t<ch[ch.length-1].e+0.25)||chunks[chunks.length-1];
 const label=chunk.map(o=>o.w.replace('!','')).join(' ');
 c.font='800 64px "DejaVu Sans",sans-serif';
 const widths=chunk.map(o=>c.measureText(o.w.replace('!','')).width);
 const space=c.measureText(' ').width*1.7,tw=widths.reduce((s,w)=>s+w,0)+space*(chunk.length-1);
 rr(c,64,1450,952,270,28);c.fillStyle='rgba(0,0,0,0.82)';c.fill();
 let x=540-tw/2;
 chunk.forEach((o,i)=>{const w=o.w.replace('!',''),mask=o.w.startsWith('!')&&t<o.s;
   if(!mask){const active=t>=o.s&&t<o.e,done=t>=o.e;
     c.font=`800 ${active?70:64}px "DejaVu Sans",sans-serif`;c.textAlign='left';c.textBaseline='middle';
     c.lineWidth=10;c.strokeStyle='#000';c.strokeText(w,x,1585);
     c.fillStyle=active?'#FFD500':done?'#FFFFFF':'rgba(255,255,255,0.55)';c.fillText(w,x,1585)}
   x+=widths[i]+space});
}
function hookText(c,t,S){
 if(!S.hook)return;const pop=1+0.06*Math.sin(Math.min(1,S.p*6)*Math.PI);
 c.save();c.translate(540,195);c.scale(pop,pop);
 rr(c,-470,-105,940,210,30);c.fillStyle='#DC2626';c.fill();c.strokeStyle='#fff';c.lineWidth=8;c.stroke();
 const parts=S.hook.split('. ');
 if(parts.length>1){txt(c,parts[0]+'.',0,-42,72,'#fff');txt(c,parts[1],0,44,80,'#FFD500')}
 else txt(c,S.hook,0,0,76,'#FFD500');
 c.restore();
}
function endcard(c,t,S){
 if(S.id!==16)return;const p=ramp(t,73.278,74.0);
 c.fillStyle=`rgba(17,24,39,${0.55*p})`;c.fillRect(0,0,1080,1920);
 rr(c,74,120,932,330,36);c.fillStyle='#FFF7E0';c.fill();c.strokeStyle='#F59E0B';c.lineWidth=8;c.stroke();
 txt(c,"Pernah nunggu '5 menit'",540,215,60,'#1F2937');
 txt(c,'...jadinya berapa lama?',540,300,60,'#DC2626');
 txt(c,'MENUNGGU ITU MENYEBALKAN!',540,392,40,'#0F766E');
 rr(c,130,1388,820,164,40);c.fillStyle='#DC2626';c.fill();c.strokeStyle='#fff';c.lineWidth=7;c.stroke();
 txt(c,'Ceritain di komentar!',540,1470,56,'#fff');
}
export function drawFrame(c,t){
 const S=stateAt(t);
 c.save();
 if(S.zoom!==1){c.translate(540,960);c.scale(S.zoom,S.zoom);c.translate(-540,-960)}
 drawBG(c,t,S);
 character(c,t,S,'sari');
 tamu(c,t,S);
 character(c,t,S,'raka');
 character(c,t,S,'bimo');
 props(c,t,S);
 phoneInset(c,t,S);
 c.restore();
 if(S.sepia>0){c.fillStyle=`rgba(180,120,40,${0.32*S.sepia})`;c.fillRect(0,0,1080,1920);
   const vg=c.createRadialGradient(540,900,420,540,900,1150);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(60,35,10,${0.55*S.sepia})`);c.fillStyle=vg;c.fillRect(0,0,1080,1920)}
 if(S.id===2&&S.p<0.22){c.fillStyle=`rgba(255,255,255,${0.5*(1-S.p/0.22)})`;c.fillRect(0,0,1080,1920)} // rewind flash
 hookText(c,t,S);
 endcard(c,t,S);
 if(S.id<16)caption(c,t);
 // zona UI bawah kosong gelap
 c.fillStyle='#17100B';c.fillRect(0,1720,1080,200);
}
