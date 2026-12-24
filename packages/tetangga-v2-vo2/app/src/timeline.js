// timeline.js — Versi 2 "Garasi Kami, Gudang Dia" (dibangkitkan build.py dari durasi VO asli)
export const DURATION = 82.11;
export const ENDCARD_START = 78.91;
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
export const SCENES = [{"id": "garasi-pagi", "start": 0, "end": 10.92, "camera": {"x": -0.04, "y": 0.0, "zoom": 1.06}}, {"id": "flashback", "start": 10.92, "end": 37.177, "camera": {"x": 0.0, "y": 0.02, "zoom": 1.0}}, {"id": "jalan", "start": 37.177, "end": 48.0, "camera": {"x": 0.03, "y": 0.04, "zoom": 1.04}}, {"id": "pintu-sore", "start": 48.0, "end": 61.388, "camera": {"x": 0.0, "y": 0.0, "zoom": 1.02}}, {"id": "garasi-malam", "start": 61.388, "end": 78.91, "camera": {"x": 0.02, "y": 0.0, "zoom": 1.08}}, {"id": "endcard", "start": 78.91, "end": 82.11, "camera": {"x": 0.0, "y": 0.0, "zoom": 1.0}}];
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
export const COUNTER_STEPS = [{"at": 0.4, "value": 3}, {"at": 14.047, "value": 1}, {"at": 23.722, "value": 2}, {"at": 29.829, "value": 3}, {"at": 69.987, "value": 4}];
export function counterAt(t){ let value=0,lastAt=-Infinity;
  for(const s of COUNTER_STEPS) if(t>=s.at){value=s.value;lastAt=s.at;}
  const since=t-lastAt;
  const pop=since>=0&&since<0.45?Math.sin((since/0.45)*Math.PI):0;
  return {value,visible:t>=COUNTER_STEPS[0].at,spin:0,heart:false,pop}; }
const MARKS = {"sepeda": 13.947, "kulkas": 23.622, "tenda": 29.729, "tarif": 48.65, "kwitansi": 69.787};
export function marksAt(t,sceneId){
  const popAt=at=>clamp01((t-at)/0.45);
  if(sceneId==='garasi-pagi') return {sepeda:1,kulkas:1,tenda:1,tarif:0,kwitansi:0};
  if(sceneId==='flashback') return {sepeda:popAt(MARKS.sepeda),kulkas:popAt(MARKS.kulkas),tenda:popAt(MARKS.tenda),tarif:0,kwitansi:0};
  if(sceneId==='pintu-sore') return {sepeda:0,kulkas:0,tenda:0,tarif:popAt(MARKS.tarif),kwitansi:0};
  if(sceneId==='garasi-malam'||sceneId==='endcard') return {sepeda:1,kulkas:1,tenda:1,tarif:0,kwitansi:popAt(MARKS.kwitansi)};
  return {sepeda:0,kulkas:0,tenda:0,tarif:0,kwitansi:0};
}
export const DIALOGS = [{"speaker": "Narator", "start": 0.3, "end": 4.055, "text": "Garasi ini punya Bimo. Isinya? Punya tetangga."}, {"speaker": "Bimo", "start": 4.655, "end": 6.318, "text": "Motor gue parkir di mana lagi ini?"}, {"speaker": "Lala", "start": 6.868, "end": 10.32, "text": "Di jalan. Kayak kemarin. Dan kemarinnya lagi."}, {"speaker": "Narator", "start": 11.17, "end": 13.097, "text": "Awalnya, cuma titip sebentar."}, {"speaker": "Pak Dedi", "start": 13.747, "end": 16.906, "text": "Bimo, titip sepeda sebentar ya. Sebentar aja."}, {"speaker": "Bimo", "start": 17.456, "end": 19.556, "text": "Siap, Pak Dedi. Santai aja."}, {"speaker": "Narator", "start": 20.356, "end": 22.722, "text": "Tapi sebentarnya... naik kelas."}, {"speaker": "Pak Dedi", "start": 23.422, "end": 26.171, "text": "Titip kulkas bekas dulu ya, rumah lagi penuh."}, {"speaker": "Bimo", "start": 26.771, "end": 28.879, "text": "Iya, Pak... taruh aja di pojok."}, {"speaker": "Pak Dedi", "start": 29.529, "end": 32.843, "text": "Sekalian tenda hajatan. Buat acara minggu depan."}, {"speaker": "Lala", "start": 33.443, "end": 36.577, "text": "Minggu depan yang mana, Pak? Ini udah sebulan."}, {"speaker": "Narator", "start": 37.427, "end": 40.134, "text": "Garasi penuh. Motor Bimo yang ngalah."}, {"speaker": "Bimo", "start": 40.734, "end": 43.518, "text": "Gue yang punya garasi, gue yang parkir di jalan."}, {"speaker": "Lala", "start": 44.218, "end": 47.4, "text": "Udah. Mulai hari ini, garasi kita berbayar."}, {"speaker": "Narator", "start": 48.25, "end": 51.312, "text": "Sore itu, Lala pasang tarif di pintu garasi."}, {"speaker": "Lala", "start": 51.912, "end": 56.072, "text": "Titipan lewat tiga hari, bayar per hari. Berlaku buat semua."}, {"speaker": "Pak Dedi", "start": 56.722, "end": 59.192, "text": "Wah, kalau gitu saya bayar sekarang aja."}, {"speaker": "Bimo", "start": 59.742, "end": 60.738, "text": "Nah, gitu dong, Pak."}, {"speaker": "Pak Dedi", "start": 61.688, "end": 64.805, "text": "Tapi pinjam uangnya dulu ya, buat bayar tarifnya."}, {"speaker": "Lala", "start": 65.805, "end": 68.187, "text": "Jadi... bayar pakai uang pinjaman?"}, {"speaker": "Pak Dedi", "start": 69.087, "end": 72.72, "text": "Tenang. Kwitansinya saya titip di garasi sekalian."}, {"speaker": "Narator", "start": 73.57, "end": 78.21, "text": "Garasi kami, gudang dia. Sampai jumpa di bagian berikutnya."}];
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
const EXPRESSIONS={"Bimo": [[0, "datar"], [0.3, "datar"], [4.66, "kaget"], [6.87, "malu"], [13.75, "senang"], [17.46, "senang"], [23.42, "kaget"], [26.77, "malu"], [29.53, "datar"], [40.73, "datar"], [44.22, "kaget"], [51.91, "senang"], [56.72, "senang"], [59.74, "senang"], [61.69, "kaget"], [65.81, "datar"], [69.09, "malu"], [73.57, "malu"], [78.91, "malu"]], "Lala": [[0, "datar"], [0.3, "datar"], [4.66, "datar"], [6.87, "datar"], [29.53, "kaget"], [33.44, "datar"], [40.73, "senang"], [44.22, "percaya"], [51.91, "percaya"], [59.74, "senang"], [61.69, "kaget"], [65.81, "datar"], [69.09, "malu"], [73.57, "senang"], [78.91, "senang"]], "Pak Dedi": [[0, "senang"], [13.75, "senang"], [17.46, "senang"], [23.42, "percaya"], [26.77, "senang"], [29.53, "percaya"], [33.44, "malu"], [51.91, "kaget"], [56.72, "senang"], [61.69, "senang"], [65.81, "senang"], [69.09, "percaya"], [73.57, "senang"], [78.91, "senang"]]};
export function expressionAt(character,t){ const table=EXPRESSIONS[character];
  if(!table) return 'netral'; let cur=table[0][1];
  for(const [at,e] of table) if(t>=at) cur=e; return cur; }
const BREATH_PHASE={Bimo:0,Lala:2.1,'Pak Dedi':4.2};
const GESTURE_KEYS={"Bimo": [[0, -40, -40, 4, 2], [0.3, -40, -40, 4, 2], [4.66, -15, -85, -3, 5], [6.87, -12, -18, 7, 1], [13.75, -15, -45, -3, 3], [17.46, -20, -95, -4, 4], [23.42, -60, -60, 0, -2], [26.77, -15, -55, 6, 3], [29.53, -35, -35, 5, 1], [40.73, -70, -85, -2, 5], [44.22, -50, -50, 0, 0], [51.91, -35, -35, 2, 2], [56.72, -15, -30, 0, 3], [59.74, -18, -70, -3, 4], [61.69, -70, -70, 0, -3], [65.81, -12, -16, 6, 1], [69.09, -10, -14, 9, 0], [73.57, -10, -120, 5, 2], [78.91, -10, -150, 5, 2]], "Lala": [[0, -35, -35, -4, 1], [0.3, -35, -35, -4, 1], [4.66, -35, -35, 3, 1], [6.87, -12, -70, -5, 3], [29.53, -55, -55, 0, -2], [33.44, -35, -35, -6, 3], [40.73, -14, -20, 3, 2], [44.22, -15, -110, -4, 5], [51.91, -15, -85, -3, 5], [59.74, -14, -25, 2, 2], [61.69, -60, -60, 0, -2], [65.81, -35, -35, -7, 3], [69.09, -12, -14, 7, 1], [73.57, -14, -60, -3, 2], [78.91, -14, -70, -3, 2]], "Pak Dedi": [[0, -16, -16, 0, 1], [13.75, -55, -70, 0, 5], [17.46, -20, -20, 2, 2], [23.42, -70, -70, 0, 6], [26.77, -18, -18, 2, 2], [29.53, -15, -90, -3, 5], [33.44, -14, -30, 6, 1], [51.91, -45, -45, 0, -1], [56.72, -20, -75, -3, 5], [61.69, -55, -85, 3, 6], [65.81, -16, -16, 2, 2], [69.09, -15, -95, -3, 5], [73.57, -14, -25, 2, 2], [78.91, -14, -70, -3, 2]]};
export function gestureAt(character,t){ const keys=GESTURE_KEYS[character];
  const b=Math.sin((2*Math.PI*t)/3.4+(BREATH_PHASE[character]??0));
  if(!keys) return {armL:-10,armR:-10,headTilt:b*0.6,lean:b*0.5};
  const col=idx=>track(keys.map(k=>[k[0],k[idx]]),t);
  let armL=col(1),armR=col(2),headTilt=col(3)+b*0.7,lean=col(4)+b*0.6;
  // melambai di endcard
  if(t>=78.91){ const w=clamp01((t-78.91)/0.3)*(1-clamp01((t-(82.11-0.3))/0.3));
    armR+=Math.sin(2*Math.PI*1.6*t)*16*w; }
  return {armL,armR,headTilt,lean}; }
