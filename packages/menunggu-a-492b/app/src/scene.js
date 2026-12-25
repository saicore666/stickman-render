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
// keyframe gestur per frasa task-492: [tPemicu,tPenuh,Ldx,Ldy,Rdx,Rdy,lean]
// dx relatif pusat badan, dy relatif shoulderY; tahan pose lalu transisi ease.
function keysAt(t,keys){let prev=keys[0];
 for(let i=1;i<keys.length;i++){const k=keys[i];
  if(t<k[0])return prev.slice(2);
  if(t<k[1]){const q=ease((t-k[0])/(k[1]-k[0]));return prev.slice(2).map((v,j)=>lerp(v,k[2+j],q))}
  prev=k}
 return prev.slice(2)}
const RAKA7=[[31.045,31.045,-120,415,130,415,0],[31.495,31.845,-180,210,180,195,-14],[32.207,32.557,-215,140,190,149,10],[32.920,33.270,-165,285,85,315,14],[33.454,33.804,-120,415,105,-190,-6],[34.077,34.427,-155,320,175,105,8],[34.700,34.950,-150,300,185,80,10],[35.146,35.496,-175,350,185,195,-12],[35.947,36.297,-185,195,175,350,10],[36.481,36.881,-180,235,190,215,-16],[37.283,37.683,-150,345,160,335,4],[38.084,38.434,-120,400,135,395,0],[38.434,38.784,-145,345,187,184,18],[39.413,39.713,-70,215,80,235,10],[40.066,40.416,-120,415,150,355,5],[40.801,41.036,-120,415,130,415,0]];
const SARI7=[[31.045,31.045,-150,348,150,348,0],[31.100,31.500,-60,288,60,288,0],[31.500,31.800,-60,288,200,158,-6],[32.207,32.507,-60,288,185,68,-6],[33.100,33.450,-60,288,185,88,-4],[33.450,33.750,-145,208,70,-232,4],[34.077,34.377,-105,303,70,-232,4],[35.150,35.450,-80,238,0,188,0],[35.600,35.720,-80,238,0,224,0],[35.840,35.960,-80,238,0,188,0],[36.000,36.120,-80,238,0,224,0],[36.240,36.360,-80,238,0,188,0],[36.480,36.850,-105,303,110,-192,6],[37.300,38.080,-60,288,60,288,0],[38.430,38.730,-105,303,100,-32,-6],[39.410,39.660,-105,303,145,208,0],[40.070,40.370,-180,188,-60,228,-8],[40.550,40.680,-200,188,-104,228,-10],[40.800,40.900,-180,188,-60,228,-8],[40.900,41.000,-200,188,-104,228,-10],[41.030,41.100,-180,188,-60,228,-8]];
const RAKA8=[[41.536,41.536,-165,150,185,95,6],[41.956,42.050,-175,165,285,-15,14],[42.300,42.420,-200,55,190,105,-4],[42.600,42.720,-180,160,275,45,16],[42.980,43.100,-205,40,95,120,-8],[43.380,43.500,-185,170,280,-55,18],[43.800,43.920,-195,70,175,150,-2],[44.330,44.450,-175,165,290,-5,15],[44.800,44.920,-210,50,200,85,-12],[45.200,45.320,-190,175,295,-70,22],[45.500,45.576,-160,200,190,110,6],[45.576,45.976,-140,339,130,279,0]];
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
  raka:{x:340,y:0,expr:'kesal',pose:'duduk',arm:'meja',old:0,look:0,walk:0,dir:1,gest:0,rise:1},
  bimo:{x:1250,y:0,expr:'nyengir',pose:'diri',arm:'turun',look:0,walk:0,dir:1,gest:0,rise:1},
  sari:{x:880,y:0,expr:'ramah',pose:'diri',arm:'turun',old:0,look:0,show:0,walk:0,dir:-1,gest:0,rise:1},
  tamu:{x:1250,show:0},toiletOpen:0,phone:0,freeze:0,zoom:1,tas:0};
 if(id===1){S.phone=1;S.raka.arm='hp';S.raka.look=1}
 if(id===2){const q=ramp(t,a,a+1.1);S.clock=lerp(47,0,q);S.batt=Math.round(lerp(3,42,q));S.coffee=0;S.hook='47 MENIT SEBELUMNYA';S.raka.expr='santai';S.raka.x=lerp(180,340,ramp(t,a+0.8,b-0.6));S.raka.pose=p<0.75?'diri':'duduk'}
 if(id===3){S.clock=lerp(0,3,p);S.batt=38;S.coffee=0;S.steam=0;S.raka.expr='santai';S.raka.gest=ramp(t,a,a+0.4)*(1-ramp(t,b-0.4,b));S.sari.show=1;const wp=clamp((t-a+0.35)/2.95);S.sari.x=lerp(1360,700,ease(wp));S.sari.walk=Math.sin(Math.PI*wp);S.sari.dir=-1;S.sari.gest=ramp(t,a+2.6,a+3.05);S.sari.look=t<a+3.4?-1:0;S.sari.arm='nampan'}
 if(id===4){S.clock=lerp(5,12,p);S.batt=Math.round(lerp(35,29,p));S.steam=1-p;S.raka.expr=p<0.4?'santai':'kesal';S.raka.arm=p>0.45&&p<0.7?'seruput':'meja';S.raka.look=p>0.7?1:0}
 if(id===5){S.clock=18;S.batt=18;S.phone=1;S.raka.expr='kesal';S.raka.arm='hp';S.raka.look=1}
 if(id===6){S.clock=24;S.batt=12;S.tamu.show=1;S.tamu.x=lerp(1010,860,ramp(t,a,a+0.9));S.raka.x=lerp(340,430,ramp(t,a+0.4,a+1.1));S.raka.pose=p<0.55?'diri':'duduk';S.raka.expr=p<0.45?'lega':'lemas';S.raka.arm=p<0.45?'lambai':'meja';S.sari.show=1;S.sari.x=700;S.sari.look=(t>a+2.2&&t<a+3.2)?-1:0}
 if(id===7){S.clock=lerp(31,38,p);S.batt=p<0.7?8:7;S.sepia=ramp(t,a,a+0.8)*(1-ramp(t,b-0.5,b));S.raka.old=ramp(t,a+2.2,a+5.5);S.sari.show=1;S.sari.x=700+Math.sin(t*0.55)*16;S.sari.old=S.raka.old;S.sari.arm='gesturSari7';S.sari.poseArm=keysAt(t,SARI7);S.sari.lean=S.sari.poseArm[4];S.sari.gest=2*ramp(t,a,a+0.4)*(1-ramp(t,b-0.5,b));S.sari.expr=t<31.5?'ramah':t<33.45?'lemas':t<35.15?'ramah':t<38.08?'lemas':t<38.43?'ramah':t<39.5?'lemas':t<40.0?'tawa':'ramah';S.sari.look=((t>=34.2&&t<35.15)||(t>=37.3&&t<38.08))?0:-1;S.raka.expr='lemas';S.raka.arm='gestur7';S.raka.poseArm=keysAt(t,RAKA7);S.raka.lean=S.raka.poseArm[4];S.raka.look=(t>=38.434&&t<40.416)?1:0;S.raka.gest=2*ramp(t,a,a+0.4)*(1-ramp(t,b-0.5,b));S.raka.settle=ramp(t,b-0.5,b);S.raka.settleTo='meja';S.sari.settle=ramp(t,b-0.5,b);S.sari.settleTo='turun'}
 if(id===8){S.clock=43;S.batt=5;S.raka.pose='diri';S.raka.rise=ramp(t,a,a+0.42);const wp=clamp((t-a)/0.42);S.raka.x=lerp(340,400,ease(wp));S.raka.walk=Math.sin(Math.PI*wp)*0.8;S.raka.dir=1;S.raka.expr='marah';S.raka.arm='tunjuk7';S.raka.poseArm=keysAt(t,RAKA8);S.raka.lean=S.raka.poseArm[4];S.raka.look=1;S.raka.gest=2*ramp(t,a+0.42,a+0.85)*(1-ramp(t,b-0.4,b));S.raka.settle=ramp(t,b-0.4,b);S.raka.settleTo='tas';S.zoom=1+0.05*p;S.tas=1}
 if(id===9){S.clock=47;S.batt=3;S.raka.pose='diri';const wp=clamp((t-a-0.05)/1.95);S.raka.x=lerp(400,640,ease(wp));S.raka.walk=Math.sin(Math.PI*wp);S.raka.dir=1;S.raka.expr='lemas';S.raka.arm=wp>=1?'bayar':'tas';S.raka.bayarP=ramp(t,a+2.0,a+2.35);S.raka.gest=2*ramp(t,a+2.0,a+2.45)*(1-ramp(t,b-0.45,b));S.raka.settle=ramp(t,b-0.45,b);S.raka.settleTo='tas';S.tas=1;S.sari.show=1;const swp=clamp((t-a)/0.75);S.sari.x=lerp(965,880,ease(swp));S.sari.walk=Math.sin(Math.PI*swp)*0.85;S.sari.dir=-1;S.sari.arm='gesturSari';S.sari.gest=ramp(t,a+0.75,a+1.15)*(1-ramp(t,b-0.45,b));S.sari.settle=ramp(t,b-0.45,b);S.sari.settleTo='turun';S.sari.look=p>0.4?-1:0}
 if(id===10){S.clock=47;S.batt=3;S.raka.pose='diri';S.raka.x=640;S.raka.expr='kaget';S.raka.arm='tas';S.tas=1;S.raka.look=-1;S.sari.show=1;S.sari.x=880;S.sari.look=-1;S.toiletOpen=ramp(t,a+0.85,b)}
 if(id===11){S.clock=47;S.batt=3;S.toiletOpen=1;S.bimo.x=lerp(170,330,ramp(t,a,a+1.3));S.bimo.arm='gosok';S.raka.pose='diri';S.raka.x=640;S.raka.expr='kaget';S.raka.look=-1;S.tas=1;S.sari.show=1;S.sari.x=880}
 if(id===12){S.clock=48;S.batt=3;S.toiletOpen=p<0.25?1-p*4:0;S.bimo.x=lerp(330,720,ramp(t,a,a+1.5));S.bimo.pose=p>0.35?'duduk':'diri';S.bimo.expr='malu';S.bimo.arm=p>0.6?'shrug':'turun';S.raka.x=lerp(640,340,ramp(t,a,a+1.5));S.raka.pose=p>0.35?'duduk':'diri';S.raka.expr=p<0.3?'marah':'kesal';S.raka.arm=p<0.3?'tunjukJam':'meja';S.sari.show=p<0.3?1:0;S.sari.x=880}
 if(id===13){S.clock=48;S.batt=3;S.bimo.x=720;S.bimo.pose='duduk';S.bimo.expr='malu';S.bimo.arm='geser';S.raka.x=340;S.raka.pose='duduk';S.raka.expr='kaget';S.sari.show=1;S.sari.x=880;S.sari.arm='nampan';S.gorengan=ramp(t,a+0.8,a+1.6);S.uang=ramp(t,a+2,a+2.8)}
 if(id===14){S.clock=49;S.batt=3;S.bimo.x=720;S.bimo.pose='duduk';S.bimo.expr='nyengir';S.raka.x=340;S.raka.pose='duduk';S.raka.expr=p<0.35?'kaget':'tawa';S.raka.arm='gorengan';S.sari.show=p<0.5?1:0;S.sari.x=880;S.coffee2=ramp(t,a+0.6,a+1.4);S.gorengan=1;S.uang=1}
 if(id===15){S.clock=49;S.batt=3;S.bimo.x=lerp(720,600,ramp(t,a+0.8,a+1.8));S.bimo.pose=p>0.3?'diri':'duduk';S.bimo.expr='nyengir';S.bimo.arm='perut';S.raka.x=340;S.raka.pose='duduk';S.raka.expr=p<0.45?'tawa':'trauma';S.raka.look=p>0.45?0:1;S.coffee2=1;S.gorengan=1;S.uang=1;S.freeze=p>0.78?1:0}
 if(id===16){S.clock=49;S.batt=3;S.bimo.x=600;S.bimo.pose='diri';S.bimo.expr='nyengir';S.raka.x=340;S.raka.pose='duduk';S.raka.expr='trauma';S.coffee2=1;S.gorengan=1;S.uang=1}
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
function face(c,x,y,r,who,expr,mouth,look,old,t){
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
 const blinkOff=who==='bimo'?1.1:who==='sari'?2.0:0;const fastBlink=(t>=9.449&&t<14.733)||(t>=31.045&&t<50.421);const blink=(fastBlink?((t+blinkOff)%2.9)>2.77:(t%3.7)>3.58)&&expr!=='kaget'&&expr!=='trauma';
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
 if(mouth>0.08){ell(c,x,my,r*0.19,r*(0.06+mouth*0.17),'#7F1D1D');ell(c,x,my+r*0.08,r*0.15,r*0.07,'#F87171')}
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
 const off=who==='bimo'?2:who==='sari'?4:0;
 const wAmp=S.freeze?0:(st.walk||0),ph=t*7.6+off,dir=st.dir||1,gest=st.gest||0;
 const bob=S.freeze?0:Math.sin(t*2.1+off)*(4+gest*2)-Math.abs(Math.sin(ph))*13*wAmp;
 const duduk=st.pose==='duduk',rise=duduk?0:(st.rise===undefined?1:st.rise);
 const sway=S.freeze?0:Math.sin(t*1.6+off)*(gest*3.5+Math.min(1,wAmp)*2);
 const x=st.x+sway,xu=x+(st.lean||0),faceY=lerp(720,680,rise)+bob,r=who==='sari'?118:138;
 const shoulderY=faceY+r*0.95,hipY=lerp(1240,1180,rise);
 const skin=who==='bimo'?'#C68642':who==='sari'?'#E8B88A':'#F2C49B';
 const cloth=who==='raka'?(st.old>0.5?'#D97706':'#F59E0B'):who==='bimo'?'#14B8A6':'#9333EA';
 const pants=who==='raka'?'#1E2952':who==='bimo'?'#FEF3C7':'#374151';
 // kaki
 if(duduk){const tap=Math.max(0,Math.sin(t*5.1+off))*10*clamp(gest/2),tap2=Math.max(0,-Math.sin(t*5.1+off))*10*clamp(gest/2);
   line(c,x-60,hipY,x-70,1400-tap,pants,52);line(c,x+60,hipY,x+70,1400-tap2,pants,52);ell(c,x-76,1412-tap,44,18,'#1F2937');ell(c,x+76,1412-tap2,44,18,'#1F2937')}
 else{const sw=Math.sin(ph)*44*wAmp,liL=Math.max(0,Math.cos(ph))*34*wAmp,liR=Math.max(0,-Math.cos(ph))*34*wAmp;
   const fL=[x+lerp(-70,-52,rise)+sw*dir,lerp(1400,1410,rise)-liL],fR=[x+lerp(70,52,rise)-sw*dir,lerp(1400,1410,rise)-liR];
   const kL=[(x-46+fL[0])/2+dir*(8+liL*0.5),(hipY+fL[1])/2],kR=[(x+46+fR[0])/2+dir*(8+liR*0.5),(hipY+fR[1])/2];
   line(c,x-46,hipY,kL[0],kL[1],pants,50);line(c,kL[0],kL[1],fL[0],fL[1],pants,46);
   line(c,x+46,hipY,kR[0],kR[1],pants,50);line(c,kR[0],kR[1],fR[0],fR[1],pants,46);
   ell(c,fL[0]-6*dir,lerp(1412,1422,rise)-liL,46,18,'#1F2937');ell(c,fR[0]+6*dir,lerp(1412,1422,rise)-liR,46,18,'#1F2937')}
 // badan
 rr(c,xu-118,shoulderY-30,236,hipY-shoulderY+90,64);c.fillStyle=cloth;c.fill();
 c.strokeStyle='rgba(0,0,0,0.18)';c.lineWidth=6;c.stroke();
 if(who==='raka'){rr(c,xu-58,shoulderY+90,116,86,20);c.fillStyle='rgba(0,0,0,0.14)';c.fill();line(c,xu-30,shoulderY+6,xu-22,shoulderY+66,'#fff',9);line(c,xu+30,shoulderY+6,xu+22,shoulderY+66,'#fff',9)}
 if(who==='sari'){rr(c,xu-84,shoulderY+40,168,hipY-shoulderY+40,30);c.fillStyle='#16A34A';c.fill();line(c,xu-84,shoulderY+40,xu+84,shoulderY+40,'#14532D',10)}
 if(who==='bimo'){ell(c,xu,shoulderY+120,52,40,'rgba(255,255,255,0.35)')}
 // lengan per pose
 const arm=st.arm;let L=[x-150,hipY-40],R=[x+150,hipY-40];
 if(arm==='meja'){L=[x-120,1266];R=[x+130,1266]}
 if(arm==='hp'){L=[x-56,1060];R=[x+56,1060]}
 if(arm==='seruput'){L=[x-120,1266];R=[x+36,faceY+r*0.75]}
 if(arm==='tunjuk'){L=[x-140,hipY-30];R=[x+250,shoulderY+30]}
 if(arm==='tunjukJam'){L=[x-140,hipY-30];R=[x+120,shoulderY-190]}
 if(arm==='lambai'){L=[x-140,hipY-30];R=[x+190,shoulderY-170+Math.sin(t*10)*22]}
 if(arm==='nampan'){L=[x-190,shoulderY+110];R=[x+140,hipY-40]}
 if(arm==='gosok'){L=[x-40,shoulderY+150+Math.sin(t*14)*14];R=[x+40,shoulderY+150-Math.sin(t*14)*14]}
 if(arm==='shrug'){L=[x-210,shoulderY+40];R=[x+210,shoulderY+40]}
 if(arm==='geser'){L=[x-140,hipY-30];R=[x-150,1270]}
 if(arm==='gorengan'){L=[x-120,1266];R=[x+70,faceY+r*0.8]}
 if(arm==='perut'){L=[x-140,hipY-30];R=[x+40,hipY-90]}
 if(arm==='tas'){L=[x-140,hipY-30];R=[x+130,hipY-90]}
 if(arm==='gestur'){const pu=Math.max(0,Math.sin(t*3.4+off));L=[x-120,1266-Math.max(0,Math.sin(t*5.3))*14];R=[x+165+Math.sin(t*2.2)*30,1190-pu*185]}
 if(arm==='gesturSari'){L=[x-150+Math.cos(t*3.1+off)*46,1110+Math.sin(t*3.1+off)*38];R=[x+150-Math.cos(t*2.7+off)*42,1126-Math.sin(t*2.7+off)*34]}
 if(arm==='bayar'){const pu=0.5+0.5*Math.sin(t*4.6),bp=st.bayarP===undefined?1:st.bayarP;L=[x-140,hipY-30+Math.sin(t*2.4)*12*bp];R=[lerp(x+130,x+150+pu*34,bp),lerp(hipY-90,hipY-150-pu*34,bp)]}
 if(arm==='tunjuk'){const jab=0.5+0.5*Math.sin((t-42.41)*6.4);R=[x+238+jab*40,shoulderY+26-jab*30];L=[x-140-Math.sin(t*3.2)*20,hipY-30+Math.cos(t*3.2)*26];
   if(rise<1){R=[lerp(x+130,R[0],rise),lerp(1266,R[1],rise)];L=[lerp(x-120,L[0],rise),lerp(1266,L[1],rise)]}}
 if(st.poseArm){L=[xu+st.poseArm[0],shoulderY+st.poseArm[1]];R=[xu+st.poseArm[2],shoulderY+st.poseArm[3]];
   if(rise<1){R=[lerp(x+130,R[0],rise),lerp(1266,R[1],rise)];L=[lerp(x-120,L[0],rise),lerp(1266,L[1],rise)]}}
 // ayun lengan lawan kaki saat jalan (tangan penahan nampan/tas tetap stabil)
 if(wAmp>0.02&&!st.poseArm){const asw=Math.sin(ph)*56*wAmp;
   if(arm==='nampan'){R=[R[0]+asw*dir,R[1]+Math.abs(Math.cos(ph))*10*wAmp];L=[L[0],L[1]-Math.abs(Math.sin(ph))*6*wAmp]}
   else if(arm==='tas'){L=[L[0]-asw*dir,L[1]+Math.abs(Math.cos(ph))*10*wAmp]}
   else if(!['hp','seruput','gorengan','tunjuk','lambai','gosok','shrug'].includes(arm)){L=[L[0]-asw*dir,L[1]];R=[R[0]+asw*dir,R[1]]}}
 // idle/gestur halus supaya tak ada pose beku
 if(!S.freeze&&gest>0&&!st.poseArm&&!['hp','seruput','gosok','lambai'].includes(arm)){
   const ga=gest*9*clamp((0.3-wAmp)/0.3);
   if(arm!=='nampan')L=[L[0]+Math.sin(t*2.3+off)*ga,L[1]+Math.cos(t*2.9+off)*ga*0.8];
   R=[R[0]-Math.sin(t*2.1+off+1)*ga,R[1]+Math.sin(t*3.1+off)*ga*0.8]}
 if(st.settle>0){const tg=st.settleTo==='tas'?[[xu-140,hipY-30],[xu+130,hipY-90]]:st.settleTo==='meja'?[[xu-120,1266],[xu+130,1266]]:[[xu-150,hipY-40],[xu+150,hipY-40]];
   L=[lerp(L[0],tg[0][0],st.settle),lerp(L[1],tg[0][1],st.settle)];R=[lerp(R[0],tg[1][0],st.settle),lerp(R[1],tg[1][1],st.settle)]}
 line(c,xu-104,shoulderY+36,L[0],L[1],'rgba(0,0,0,0.28)',60);line(c,xu+104,shoulderY+36,R[0],R[1],'rgba(0,0,0,0.28)',60);line(c,xu-104,shoulderY+36,L[0],L[1],cloth,48);line(c,xu+104,shoulderY+36,R[0],R[1],cloth,48);
 circ(c,L[0],L[1],27,skin);circ(c,R[0],R[1],27,skin);
 if(arm==='nampan'){ell(c,L[0],L[1]-18,104,20,'#9CA3AF');ell(c,L[0]-34,L[1]-44,32,20,'#F59E0B');ell(c,L[0]+8,L[1]-50,32,20,'#D97706');ell(c,L[0]+48,L[1]-44,32,20,'#B45309')}
 if(arm==='hp'){c.save();c.translate(x,1036);c.rotate(-0.06);rr(c,-46,-78,92,156,18);c.fillStyle='#111827';c.fill();rr(c,-36,-66,72,132,12);c.fillStyle='#E7F6EC';c.fill();txt(c,clockStr(S.clock),0,-30,30,'#111827');txt(c,S.batt+'%',0,8,26,S.batt<=5?'#DC2626':'#16A34A');txt(c,'15.55',0,44,22,'#6B7280');c.restore()}
 if(arm==='seruput')coffeeCup(c,R[0],R[1],t,S.steam,0.9);
 if(arm==='gorengan')ell(c,R[0],R[1],30,20,'#F59E0B');
 if(who==='raka'&&S.tas){line(c,xu-100,shoulderY+20,xu+110,hipY-40,'#374151',16);rr(c,xu+64,hipY-96,104,120,18);c.fillStyle='#4B5563';c.fill()}
 face(c,xu+dir*9*wAmp,faceY,r,who,st.expr,mouthAt(t,who==='sari'?'BuSari':who==='bimo'?'Bimo':'Raka'),st.look||0,st.old||0,S.freeze?2.0:t);
}
function tamu(c,t,S){if(!S.tamu.show)return;const x=S.tamu.x,bob=Math.sin(t*6)*3;
 line(c,x-40,1180,x-46,1410,'#374151',46);line(c,x+40,1180,x+46,1410,'#374151',46);
 rr(c,x-104,830+bob,208,380,56);c.fillStyle='#7C4A21';c.fill();
 line(c,x-92,880+bob,x-150,1120,'#7C4A21',48);line(c,x+92,880+bob,x+150,1100,'#7C4A21',48);
 circ(c,x-150,1126,25,'#8D5524');circ(c,x+150,1106,25,'#8D5524');
 ell(c,x+168,1146,58,44,'#374151'); // helm
 circ(c,x,700+bob,124,'#8D5524');
 c.fillStyle='#141414';c.beginPath();c.arc(x,668+bob,122,Math.PI,2*Math.PI);c.fill();
 c.fillStyle='#DC2626';c.beginPath();c.arc(x,646+bob,116,Math.PI,2*Math.PI);c.fill();ell(c,x+128,646+bob,66,18,'#B91C1C');
 circ(c,x-44,706+bob,11,'#1F2937');circ(c,x+44,706+bob,11,'#1F2937');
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
 character(c,t,S,'bimo');
 character(c,t,S,'raka');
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
