// timeline.js — Versi 3 "Yang Dipinjam Terakhir" (Tetangga yang Suka Minjam).
// Deterministik dari t. Counter naik tiap Bimo gagal menolak (charger/motor/dirinya).
export const DURATION = 64.625;
export const ENDCARD_AT = 61.425;
export const FPS = 30;
const clamp01=v=>Math.min(1,Math.max(0,v));
const lerp=(a,b,u)=>a+(b-a)*u;
const smooth=u=>{u=clamp01(u);return u*u*(3-2*u);};
export const SCENES = [
 {
  "id": "teras",
  "start": 0.0,
  "end": 17.044
 },
 {
  "id": "dapur",
  "start": 17.044,
  "end": 36.562
 },
 {
  "id": "halaman",
  "start": 36.562,
  "end": 48.185
 },
 {
  "id": "jalan",
  "start": 48.185,
  "end": 50.673
 },
 {
  "id": "teras-malam",
  "start": 50.673,
  "end": 61.425
 },
 {
  "id": "endcard",
  "start": 61.425,
  "end": 64.625
 }
];
export function sceneAt(t){
  const tt=Math.min(Math.max(t,0),DURATION-1e-6);
  return SCENES.find(s=>tt>=s.start&&tt<s.end)||SCENES[SCENES.length-1];
}
const CAM={teras:{x:-.06,y:.02,zoom:1.08},dapur:{x:.05,y:.04,zoom:1.1},halaman:{x:0,y:.02,zoom:1.05},
  jalan:{x:-.04,y:.06,zoom:1.1},'teras-malam':{x:.06,y:.02,zoom:1.12},endcard:{x:0,y:0,zoom:1.02}};
export function cameraAt(t){
  const sc=sceneAt(t),i=SCENES.indexOf(sc),prev=i>0?SCENES[i-1]:sc;
  const u=smooth((t-sc.start)/0.9);
  const a=CAM[prev.id],b=CAM[sc.id];
  const push=0.03*clamp01((t-sc.start)/Math.max(1,sc.end-sc.start));
  return {x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u),zoom:lerp(a.zoom,b.zoom,u)+push,sceneId:sc.id};
}
const COUNTER_STEPS=[{at:12.349,value:1},{at:36.192,value:2},{at:47.815,value:3}];
export function counterAt(t){
  let value=0,lastAt=-Infinity;
  for(const s of COUNTER_STEPS)if(t>=s.at){value=s.value;lastAt=s.at;}
  const since=t-lastAt;
  return {value,visible:true,spin:0,heart:false,
    pop:since>=0&&since<0.45?Math.sin((since/0.45)*Math.PI):0};
}
export const DIALOGS = [
 {
  "speaker": "Narator",
  "start": 0.25,
  "end": 3.384,
  "text": "Hari ini, Bimo bertekad bilang tidak. Satu kata saja."
 },
 {
  "speaker": "Bimo",
  "start": 3.664,
  "end": 5.913,
  "text": "Tidak. Titik. Gampang, kan?"
 },
 {
  "speaker": "Pak Dedi",
  "start": 6.193,
  "end": 9.474,
  "text": "Bim, pinjam charger sebentar, ya? Sebentar banget."
 },
 {
  "speaker": "Bimo",
  "start": 9.754,
  "end": 12.349,
  "text": "Eh... iya, Pak. Pakai saja dulu."
 },
 {
  "speaker": "Lala",
  "start": 12.949,
  "end": 14.714,
  "text": "Itu kata tidaknya ke mana?"
 },
 {
  "speaker": "Bimo",
  "start": 14.994,
  "end": 16.774,
  "text": "Lagi... pemanasan."
 },
 {
  "speaker": "Narator",
  "start": 17.224,
  "end": 20.012,
  "text": "Besoknya, Pak Dedi datang lagi. Tapi bukan ke Bimo."
 },
 {
  "speaker": "Pak Dedi",
  "start": 20.292,
  "end": 23.55,
  "text": "La, pinjam motor Bimo, boleh? Cuma ke ujung gang."
 },
 {
  "speaker": "Lala",
  "start": 23.83,
  "end": 26.062,
  "text": "Boleh. Jaminannya KTP, ya, Pak."
 },
 {
  "speaker": "Pak Dedi",
  "start": 26.342,
  "end": 27.92,
  "text": "KTP? Buat motor?"
 },
 {
  "speaker": "Lala",
  "start": 28.2,
  "end": 31.439,
  "text": "Buat kepastian. Motor kembali, KTP kembali."
 },
 {
  "speaker": "Bimo",
  "start": 31.719,
  "end": 33.5,
  "text": "La, itu motor aku..."
 },
 {
  "speaker": "Lala",
  "start": 33.78,
  "end": 36.192,
  "text": "Tenang. Kali ini ada jaminannya."
 },
 {
  "speaker": "Narator",
  "start": 36.742,
  "end": 39.897,
  "text": "Motor kembali tepat waktu. Pak Dedi pun belajar satu hal."
 },
 {
  "speaker": "Pak Dedi",
  "start": 40.177,
  "end": 43.723,
  "text": "La, sekalian pinjam Bimo-nya, ya? Buat bantu pindahan."
 },
 {
  "speaker": "Bimo",
  "start": 44.003,
  "end": 45.35,
  "text": "Aku? Dipinjam?"
 },
 {
  "speaker": "Lala",
  "start": 45.63,
  "end": 47.815,
  "text": "Boleh. Jaminannya tetap sama."
 },
 {
  "speaker": "Narator",
  "start": 48.365,
  "end": 50.403,
  "text": "Sore harinya, yang pulang cuma Bimo."
 },
 {
  "speaker": "Bimo",
  "start": 50.853,
  "end": 55.539,
  "text": "Motornya dititip di rumah Pak Dedi. Katanya, biar besok gampang pinjam lagi."
 },
 {
  "speaker": "Lala",
  "start": 55.819,
  "end": 60.795,
  "text": "Nggak apa-apa. KTP-nya masih sama aku. Besok, gantian aku yang datang."
 }
];
export function speakerAt(t){
  const d=DIALOGS.find(x=>t>=x.start&&t<x.end);
  return d?d.speaker:null;
}
const VOWEL_OPENNESS = { a: 1.0, o: 0.85, e: 0.55, i: 0.45, u: 0.5 };
// Bobot jeda (dalam satuan suku kata) sesudah tanda baca.
const PAUSE_WEIGHT = { ',': 0.7, '.': 1.1, '…': 1.4, '!': 0.9, '?': 0.9, ':': 1.0, '—': 0.4, ';': 0.7 };

function syllablesOf(word) {
  const groups = word.toLowerCase().match(/[aiueo]+/g);
  if (!groups) return [{ openness: 0.4 }];
  // Diftong (ai/au/oi) satu suku kata; vokal berurutan lain tetap satu
  // denyut mulut — cukup untuk sinkron visual, bukan fonetik penuh.
  return groups.map((g) => ({ openness: VOWEL_OPENNESS[g[0]] ?? 0.6 }));
}

// Pecah dialog jadi slot berurutan: {type:'syllable',openness} | {type:'pause',weight}
function dialogSlots(text) {
  const slots = [];
  for (const raw of text.split(/\s+/)) {
    const word = raw.replace(/[^a-zA-ZÀ-ÿ'….,!?:;—-]/g, '');
    if (!word) continue;
    const bare = word.replace(/[….,!?:;—-]+$/g, '');
    for (const s of syllablesOf(bare)) slots.push({ type: 'syllable', weight: 1, openness: s.openness });
    const punct = word.slice(bare.length);
    for (const ch of punct) {
      if (PAUSE_WEIGHT[ch]) slots.push({ type: 'pause', weight: PAUSE_WEIGHT[ch] });
    }
  }
  // Jeda di ujung dialog tidak perlu: mulut menutup lewat release.
  while (slots.length && slots[slots.length - 1].type === 'pause') slots.pop();
  return slots;
}

// Cache slot per dialog (data statis, hasil tetap deterministik).
const SLOT_CACHE = new Map(DIALOGS.map((d) => [d, dialogSlots(d.text)]));

function mouthRaw(speaker, t) {
  const d = DIALOGS.find((x) => x.speaker === speaker && t >= x.start && t < x.end);
  if (!d) return 0; // termasuk jeda gag & diam 44-47: tertutup total.
  const slots = SLOT_CACHE.get(d);
  const totalWeight = slots.reduce((sum, s) => sum + s.weight, 0);
  if (!totalWeight) return 0;
  // Posisi dalam satuan bobot slot.
  let pos = ((t - d.start) / (d.end - d.start)) * totalWeight;
  let slot = null;
  let slotPos = 0;
  for (const s of slots) {
    if (pos < s.weight) { slot = s; slotPos = pos / s.weight; break; }
    pos -= s.weight;
  }
  if (!slot || slot.type === 'pause') return 0;
  // Denyut suku kata: buka lalu tutup halus, puncak sedikit sebelum
  // tengah (serangan vokal), tidak pernah nol persis di tengah kata.
  const pulse = Math.pow(Math.sin(Math.PI * Math.pow(slotPos, 0.9)), 1.15);
  // Attack/release di tepi dialog (0,12 dtk) anti-kaku.
  const edge = Math.min(smooth((t - d.start) / 0.12), smooth((d.end - t) / 0.12));
  return clamp01((0.1 + 0.9 * pulse) * slot.openness * edge);
}

// Lowpass kausal deterministik: rata-rata berbobot 8 sampel mundur
// (~100 ms, lag efektif ~33 ms) supaya mulut tidak bergetar kasar antar
// frame / menyentak di jeda tanda baca. Tetap 0 total di jeda gag & diam.
export function mouthAt(speaker, t) {
  const weights = [4, 4, 3, 3, 2, 2, 1, 1];
  let sum = 0;
  for (let k = 0; k < weights.length; k++) {
    sum += weights[k] * mouthRaw(speaker, t - k / 60);
  }
  return clamp01(sum / 20);
}


const EXPR={
  Bimo:[[0,'percaya'],[9.754,'malu'],[12.949,'datar'],[31.719,'kaget'],
        [36.742,'datar'],[44.003,'kaget'],[48.365,'malu'],[61.425,'malu']],
  Lala:[[0,'datar'],[23.83,'percaya'],[36.742,'senang'],[55.819,'senang']],
  'Pak Dedi':[[0,'senang'],[26.342,'kaget'],[28.2,'datar'],[36.742,'senang']],
};
export function expressionAt(ch,t){
  const tb=EXPR[ch]; if(!tb)return 'netral';
  let cur=tb[0][1]; for(const[at,e]of tb)if(t>=at)cur=e; return cur;
}
const PHASE={Bimo:0,Lala:2.1,'Pak Dedi':4.2};
export function gestureAt(ch,t){
  const b=Math.sin(2*Math.PI*t/3.4+(PHASE[ch]??0));
  let armL=-12,armR=-12,headTilt=b*0.7,lean=1+b*0.6;
  const sp=speakerAt(t);
  if(sp===ch){ // pembicara aktif: tangan bergerak halus mengikuti bicara
    armR=-68+Math.sin(t*5.1+(PHASE[ch]??0))*11;
    armL=-24+Math.cos(t*4.3+(PHASE[ch]??0))*7;
    headTilt+=Math.sin(t*2.6)*2.2; lean=4.5;
  }
  const inLine=n=>t>=DIALOGS[n-1].start&&t<DIALOGS[n-1].end+0.3;
  if(ch==='Bimo'&&inLine(2)){armR=-145;lean=6;}                 // tekad bilang tidak
  if(ch==='Bimo'&&inLine(4)){armL=-52;armR=-52;headTilt=7;}     // menyerahkan charger, pasrah
  if(ch==='Pak Dedi'&&(inLine(3)||inLine(8)||inLine(15))){armL=-56;armR=-56;lean=7;} // memohon
  if(ch==='Lala'&&(inLine(9)||inLine(11)||inLine(17)||inLine(20))){armR=-98;lean=5;}  // angkat KTP
  if(ch==='Bimo'&&inLine(16)){armL=-95;armR=-95;lean=-2;}       // kaget dipinjam
  if(ch==='Bimo'&&sceneAt(t).id==='jalan'){armL=-58;armR=-58;lean=8;headTilt=6;} // panggul kardus
  if(ch==='Lala'&&t>=61.425){armR=-150+Math.sin(t*9)*14;}        // melambai endcard
  if(ch==='Bimo'&&t>=61.425){headTilt=9;armL=-10;armR=-16;}
  return {armL,armR,headTilt,lean};
}
const STAGE={
  teras:{bimo:{x:325,groundY:1410,scale:1,alpha:1},lala:{x:725,groundY:1375,scale:.94,alpha:1},pak:{x:905,groundY:1265,scale:.8,alpha:1}},
  dapur:{bimo:{x:315,groundY:1400,scale:.98,alpha:1},lala:{x:715,groundY:1405,scale:.96,alpha:1},pak:{x:540,groundY:1145,scale:.76,alpha:1}},
  halaman:{bimo:{x:300,groundY:1415,scale:1,alpha:1},lala:{x:625,groundY:1405,scale:.95,alpha:1},pak:{x:890,groundY:1340,scale:.88,alpha:1}},
  jalan:{bimo:{x:520,groundY:1460,scale:1.04,alpha:1},lala:{x:180,groundY:1400,scale:.95,alpha:0},pak:{x:895,groundY:1330,scale:.86,alpha:1}},
  'teras-malam':{bimo:{x:320,groundY:1410,scale:1,alpha:1},lala:{x:730,groundY:1385,scale:.96,alpha:1},pak:{x:905,groundY:1265,scale:.8,alpha:0}},
  endcard:{bimo:{x:320,groundY:1410,scale:1,alpha:1},lala:{x:730,groundY:1385,scale:.96,alpha:1},pak:{x:905,groundY:1265,scale:.8,alpha:0}},
};
export function stageAt(t){
  const sc=sceneAt(t),i=SCENES.indexOf(sc),prev=i>0?SCENES[i-1]:sc;
  const u=smooth((t-sc.start)/0.9),out={};
  for(const who of['bimo','lala','pak']){
    const a=STAGE[prev.id][who],b=STAGE[sc.id][who];
    out[who]={x:lerp(a.x,b.x,u),groundY:lerp(a.groundY,b.groundY,u),
      scale:lerp(a.scale,b.scale,u),alpha:lerp(a.alpha,b.alpha,u)};
  }
  return out;
}
export function propsAt(t){
  return {
    charger:t>=6.193&&t<17.224,
    ktp:t>=23.83,
  };
}
