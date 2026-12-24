// timeline.js — Versi 2 "Garasi Kami, Gudang Dia" (dibangkitkan build.py dari durasi VO asli)
export const DURATION = 58.619;
export const ENDCARD_START = 55.419;
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = (a,b,u) => a+(b-a)*u;
const smooth = u => { u=clamp01(u); return u*u*(3-2*u); };
function track(keys,t){
  if(t<=keys[0][0]) return keys[0][1];
  for(let i=1;i<keys.length;i++){ if(t<=keys[i][0]){ const [t0,v0]=keys[i-1],[t1,v1]=keys[i];
    return lerp(v0,v1,smooth((t-t0)/(t1-t0))); } }
  return keys[keys.length-1][1];
}
export const SCENES = [{"id": "garasi-pagi", "start": 0, "end": 7.782, "camera": {"x": -0.04, "y": 0.0, "zoom": 1.06}}, {"id": "flashback", "start": 7.782, "end": 25.647, "camera": {"x": 0.0, "y": 0.02, "zoom": 1.0}}, {"id": "jalan", "start": 25.647, "end": 33.246, "camera": {"x": 0.03, "y": 0.04, "zoom": 1.04}}, {"id": "pintu-sore", "start": 33.246, "end": 42.858, "camera": {"x": 0.0, "y": 0.0, "zoom": 1.02}}, {"id": "garasi-malam", "start": 42.858, "end": 55.419, "camera": {"x": 0.02, "y": 0.0, "zoom": 1.08}}, {"id": "endcard", "start": 55.419, "end": 58.619, "camera": {"x": 0.0, "y": 0.0, "zoom": 1.0}}];
export function sceneAt(t){ const tt=Math.min(Math.max(t,0),DURATION-1e-6);
  return SCENES.find(s=>tt>=s.start&&tt<s.end)||SCENES[SCENES.length-1]; }
export function cameraAt(t){ const tt=Math.min(Math.max(t,0),DURATION);
  const i=SCENES.findIndex(s=>tt>=s.start&&tt<s.end);
  const scene=i===-1?SCENES[SCENES.length-1]:SCENES[i];
  const prev=i>0?SCENES[i-1]:scene;
  const u=smooth((tt-scene.start)/0.9);
  const push=0.03*clamp01((tt-scene.start)/Math.max(1,scene.end-scene.start));
  return {x:lerp(prev.camera.x,scene.camera.x,u),y:lerp(prev.camera.y,scene.camera.y,u),
    zoom:lerp(prev.camera.zoom+(i>0?0.03:0),scene.camera.zoom,u)+push,sceneId:scene.id}; }
export const COUNTER_STEPS = [{"at": 0.4, "value": 3}, {"at": 10.063, "value": 1}, {"at": 16.362, "value": 2}, {"at": 20.712, "value": 3}, {"at": 49.712, "value": 4}];
export function counterAt(t){ let value=0,lastAt=-Infinity;
  for(const s of COUNTER_STEPS) if(t>=s.at){value=s.value;lastAt=s.at;}
  const since=t-lastAt;
  const pop=since>=0&&since<0.45?Math.sin((since/0.45)*Math.PI):0;
  return {value,visible:t>=COUNTER_STEPS[0].at,spin:0,heart:false,pop}; }
const MARKS = {"sepeda": 9.963, "kulkas": 16.262, "tenda": 20.612, "tarif": 33.896, "kwitansi": 49.512};
export function marksAt(t,sceneId){
  const popAt=at=>clamp01((t-at)/0.45);
  if(sceneId==='garasi-pagi') return {sepeda:1,kulkas:1,tenda:1,tarif:0,kwitansi:0};
  if(sceneId==='flashback') return {sepeda:popAt(MARKS.sepeda),kulkas:popAt(MARKS.kulkas),tenda:popAt(MARKS.tenda),tarif:0,kwitansi:0};
  if(sceneId==='pintu-sore') return {sepeda:0,kulkas:0,tenda:0,tarif:popAt(MARKS.tarif),kwitansi:0};
  if(sceneId==='garasi-malam'||sceneId==='endcard') return {sepeda:1,kulkas:1,tenda:1,tarif:0,kwitansi:popAt(MARKS.kwitansi)};
  return {sepeda:0,kulkas:0,tenda:0,tarif:0,kwitansi:0};
}
export const DIALOGS = [{"speaker": "Narator", "start": 0.3, "end": 2.737, "text": "Garasi ini punya Bimo. Isinya? Punya tetangga."}, {"speaker": "Bimo", "start": 3.187, "end": 4.472, "text": "Motor gue parkir di mana lagi ini?"}, {"speaker": "Lala", "start": 4.922, "end": 7.332, "text": "Di jalan. Kayak kemarin. Dan kemarinnya lagi."}, {"speaker": "Narator", "start": 8.032, "end": 9.313, "text": "Awalnya, cuma titip sebentar."}, {"speaker": "Pak Dedi", "start": 9.763, "end": 11.816, "text": "Bimo, titip sepeda sebentar ya. Sebentar aja."}, {"speaker": "Bimo", "start": 12.266, "end": 13.579, "text": "Siap, Pak Dedi. Santai aja."}, {"speaker": "Narator", "start": 14.029, "end": 15.612, "text": "Tapi sebentarnya... naik kelas."}, {"speaker": "Pak Dedi", "start": 16.062, "end": 17.913, "text": "Titip kulkas bekas dulu ya, rumah lagi penuh."}, {"speaker": "Bimo", "start": 18.363, "end": 19.962, "text": "Iya, Pak... taruh aja di pojok."}, {"speaker": "Pak Dedi", "start": 20.412, "end": 22.612, "text": "Sekalian tenda hajatan. Buat acara minggu depan."}, {"speaker": "Lala", "start": 23.062, "end": 25.197, "text": "Minggu depan yang mana, Pak? Ini udah sebulan."}, {"speaker": "Narator", "start": 25.897, "end": 27.709, "text": "Garasi penuh. Motor Bimo yang ngalah."}, {"speaker": "Bimo", "start": 28.159, "end": 30.189, "text": "Gue yang punya garasi, gue yang parkir di jalan."}, {"speaker": "Lala", "start": 30.639, "end": 32.796, "text": "Udah. Mulai hari ini, garasi kita berbayar."}, {"speaker": "Narator", "start": 33.496, "end": 35.512, "text": "Sore itu, Lala pasang tarif di pintu garasi."}, {"speaker": "Lala", "start": 35.962, "end": 38.835, "text": "Titipan lewat tiga hari, bayar per hari. Berlaku buat semua."}, {"speaker": "Pak Dedi", "start": 39.285, "end": 40.889, "text": "Wah, kalau gitu saya bayar sekarang aja."}, {"speaker": "Bimo", "start": 41.339, "end": 42.258, "text": "Nah, gitu dong, Pak."}, {"speaker": "Pak Dedi", "start": 43.158, "end": 45.273, "text": "Tapi pinjam uangnya dulu ya, buat bayar tarifnya."}, {"speaker": "Lala", "start": 46.273, "end": 47.962, "text": "Jadi... bayar pakai uang pinjaman?"}, {"speaker": "Pak Dedi", "start": 48.812, "end": 51.184, "text": "Tenang. Kwitansinya saya titip di garasi sekalian."}, {"speaker": "Narator", "start": 51.934, "end": 54.969, "text": "Garasi kami, gudang dia. Sampai jumpa di bagian berikutnya."}];
export function speakerAt(t){ const d=DIALOGS.find(x=>t>=x.start&&t<x.end); return d?d.speaker:null; }
const VOWEL_OPENNESS={a:1.0,o:0.85,e:0.55,i:0.45,u:0.5};
const PAUSE_WEIGHT={',':0.7,'.':1.1,'…':1.4,'!':0.9,'?':0.9,':':1.0,'—':0.4,';':0.7};
function syllablesOf(word){ const g=word.toLowerCase().match(/[aiueo]+/g);
  if(!g) return [{openness:0.4}];
  return g.map(x=>({openness:VOWEL_OPENNESS[x[0]]??0.6})); }
function dialogSlots(text){ const slots=[];
  for(const raw of text.split(/\s+/)){ const word=raw.replace(/[^a-zA-ZÀ-ÿ'….,!?:;—-]/g,'');
    if(!word) continue;
    const bare=word.replace(/[….,!?:;—-]+$/g,'');
    for(const s of syllablesOf(bare)) slots.push({type:'syllable',weight:1,openness:s.openness});
    for(const ch of word.slice(bare.length)) if(PAUSE_WEIGHT[ch]) slots.push({type:'pause',weight:PAUSE_WEIGHT[ch]});
  }
  while(slots.length&&slots[slots.length-1].type==='pause') slots.pop();
  return slots; }
const SLOT_CACHE=new Map(DIALOGS.map(d=>[d,dialogSlots(d.text)]));
function mouthRaw(speaker,t){ const d=DIALOGS.find(x=>x.speaker===speaker&&t>=x.start&&t<x.end);
  if(!d) return 0;
  const slots=SLOT_CACHE.get(d);
  const total=slots.reduce((s,x)=>s+x.weight,0);
  if(!total) return 0;
  let pos=((t-d.start)/(d.end-d.start))*total, slot=null, slotPos=0;
  for(const s of slots){ if(pos<s.weight){slot=s;slotPos=pos/s.weight;break;} pos-=s.weight; }
  if(!slot||slot.type==='pause') return 0;
  const pulse=Math.pow(Math.sin(Math.PI*Math.pow(slotPos,0.9)),1.15);
  const edge=Math.min(smooth((t-d.start)/0.12),smooth((d.end-t)/0.12));
  return clamp01((0.1+0.9*pulse)*slot.openness*edge); }
export function mouthAt(speaker,t){ const w=[4,4,3,3,2,2,1,1]; let sum=0;
  for(let k=0;k<w.length;k++) sum+=w[k]*mouthRaw(speaker,t-k/60);
  return clamp01(sum/20); }
const EXPRESSIONS={"Bimo": [[0, "datar"], [0.3, "datar"], [3.19, "kaget"], [4.92, "malu"], [9.76, "senang"], [12.27, "senang"], [16.06, "kaget"], [18.36, "malu"], [20.41, "datar"], [28.16, "datar"], [30.64, "kaget"], [35.96, "senang"], [39.28, "senang"], [41.34, "senang"], [43.16, "kaget"], [46.27, "datar"], [48.81, "malu"], [51.93, "malu"], [55.419, "malu"]], "Lala": [[0, "datar"], [0.3, "datar"], [3.19, "datar"], [4.92, "datar"], [20.41, "kaget"], [23.06, "datar"], [28.16, "senang"], [30.64, "percaya"], [35.96, "percaya"], [41.34, "senang"], [43.16, "kaget"], [46.27, "datar"], [48.81, "malu"], [51.93, "senang"], [55.419, "senang"]], "Pak Dedi": [[0, "senang"], [9.76, "senang"], [12.27, "senang"], [16.06, "percaya"], [18.36, "senang"], [20.41, "percaya"], [23.06, "malu"], [35.96, "kaget"], [39.28, "senang"], [43.16, "senang"], [46.27, "senang"], [48.81, "percaya"], [51.93, "senang"], [55.419, "senang"]]};
export function expressionAt(character,t){ const table=EXPRESSIONS[character];
  if(!table) return 'netral'; let cur=table[0][1];
  for(const [at,e] of table) if(t>=at) cur=e; return cur; }
const BREATH_PHASE={Bimo:0,Lala:2.1,'Pak Dedi':4.2};
const GESTURE_KEYS={"Bimo": [[0, -40, -40, 4, 2], [0.3, -40, -40, 4, 2], [3.19, -15, -85, -3, 5], [4.92, -12, -18, 7, 1], [9.76, -15, -45, -3, 3], [12.27, -20, -95, -4, 4], [16.06, -60, -60, 0, -2], [18.36, -15, -55, 6, 3], [20.41, -35, -35, 5, 1], [28.16, -70, -85, -2, 5], [30.64, -50, -50, 0, 0], [35.96, -35, -35, 2, 2], [39.28, -15, -30, 0, 3], [41.34, -18, -70, -3, 4], [43.16, -70, -70, 0, -3], [46.27, -12, -16, 6, 1], [48.81, -10, -14, 9, 0], [51.93, -10, -120, 5, 2], [55.419, -10, -150, 5, 2]], "Lala": [[0, -35, -35, -4, 1], [0.3, -35, -35, -4, 1], [3.19, -35, -35, 3, 1], [4.92, -12, -70, -5, 3], [20.41, -55, -55, 0, -2], [23.06, -35, -35, -6, 3], [28.16, -14, -20, 3, 2], [30.64, -15, -110, -4, 5], [35.96, -15, -85, -3, 5], [41.34, -14, -25, 2, 2], [43.16, -60, -60, 0, -2], [46.27, -35, -35, -7, 3], [48.81, -12, -14, 7, 1], [51.93, -14, -60, -3, 2], [55.419, -14, -70, -3, 2]], "Pak Dedi": [[0, -16, -16, 0, 1], [9.76, -55, -70, 0, 5], [12.27, -20, -20, 2, 2], [16.06, -70, -70, 0, 6], [18.36, -18, -18, 2, 2], [20.41, -15, -90, -3, 5], [23.06, -14, -30, 6, 1], [35.96, -45, -45, 0, -1], [39.28, -20, -75, -3, 5], [43.16, -55, -85, 3, 6], [46.27, -16, -16, 2, 2], [48.81, -15, -95, -3, 5], [51.93, -14, -25, 2, 2], [55.419, -14, -70, -3, 2]]};
export function gestureAt(character,t){ const keys=GESTURE_KEYS[character];
  const b=Math.sin((2*Math.PI*t)/3.4+(BREATH_PHASE[character]??0));
  if(!keys) return {armL:-10,armR:-10,headTilt:b*0.6,lean:b*0.5};
  const col=idx=>track(keys.map(k=>[k[0],k[idx]]),t);
  let armL=col(1),armR=col(2),headTilt=col(3)+b*0.7,lean=col(4)+b*0.6;
  // melambai di endcard
  if(t>=55.419){ const w=clamp01((t-55.419)/0.3)*(1-clamp01((t-(58.619-0.3))/0.3));
    armR+=Math.sin(2*Math.PI*1.6*t)*16*w; }
  return {armL,armR,headTilt,lean}; }
