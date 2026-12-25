// TELEPON JAM 2 PAGI Part 1 — scene renderer deterministik dari t (detik)
// Koordinat panggung 1080x1920. Aset: kamar.jpg, pose1-4.png, insert-hp.png, font.ttf
import { SEG, CAP, EV, DUR } from './data.js';
export { DUR };
const clamp01=v=>Math.max(0,Math.min(1,v));
const ramp=(t,a,b)=>clamp01((t-a)/(b-a));
const ease=v=>{v=clamp01(v);return v*v*(3-2*v);};
const lerp=(a,b,u)=>a+(b-a)*u;
function track(keys,t){ if(t<=keys[0][0])return keys[0][1];
  for(let i=1;i<keys.length;i++){ if(t<=keys[i][0]){const[a,va]=keys[i-1],[b,vb]=keys[i];
    return lerp(va,vb,ease((t-a)/(b-a)));}} return keys[keys.length-1][1]; }
const seg=id=>SEG.find(s=>s.id===id);
const S=id=>seg(id).start, E=id=>seg(id).start+seg(id).dur;

// kamera [t, zoom, panX, panY] dibangun dari onset segmen nyata
function camKeys(){
  const k=[[0,1.0,0,0],[S('02'),1.03,-15,10],[S('03'),1.03,-15,10],
   [S('04a'),1.04,-20,10],[S('05'),1.04,-20,10],[S('06a'),1.04,-20,15],
   [S('07'),1.05,-22,15],[S('08'),1.06,-25,15],[E('08'),1.08,-30,20]];
  return k;
}
export function cameraAt(t){
  if(t>=S('09a')&&t<S('10a')){const u=ease(ramp(t,S('09a'),E('09c')));
    return {s:lerp(1.0,1.08,u),x:lerp(0,-20,u),y:lerp(0,30,u)};}
  if(t>=S('10a')){const u=ease(ramp(t,S('10a'),S('11')));
    const s=t<S('12')?lerp(1.08,1.03,u):lerp(1.03,1.05,ease(ramp(t,S('12'),E('12'))));
    return {s,x:-20-(t>=S('12')?5*ease(ramp(t,S('12'),E('12'))):0),y:15};}
  const k=camKeys();
  return {s:track(k.map(a=>[a[0],a[1]]),t),x:track(k.map(a=>[a[0],a[2]]),t),
          y:track(k.map(a=>[a[0],a[3]]),t)};
}
export function poseAt(t){
  if(t<S('03'))return 1;
  if(t<S('06a'))return 4;
  if(t<S('07'))return 1;
  if(t<S('09a'))return 2;
  if(t<S('10a'))return 2;      // angkat telepon, HP overlay di telinga
  if(t<S('11'))return 3;
  return 2;
}
export function trembleAt(t){ // amplitudo px
  if(t<S('02'))return 1.2; if(t<S('07'))return 2;
  if(t<S('09a'))return 3; if(t<S('10a'))return 1.2; return 3;
}
export function shadowFeetAt(t){ // opacity bayangan kaki celah
  const a=S('05')+seg('05').dur*0.45;
  if(t<a)return 0; if(t>=S('10b'))return 0.58*(1-ramp(t,S('10b'),E('10b')));
  return 0.58*ease(ramp(t,a,a+2.5));
}
export function handleAt(t){ // derajat putar gagang, sekali
  const a=S('08')+seg('08').dur*0.45;
  if(t<a)return 0; if(t<a+1.1)return -16*ease(ramp(t,a,a+1.1));
  if(t<a+2.2)return -16; if(t<a+3.2)return -16*(1-ease(ramp(t,a+2.2,a+3.2)));
  return 0;
}
export function doorOpenAt(t){ // 0 tertutup .. 1 terbuka
  const a=EV.doorStart; return ease(ramp(t,a,a+4.5));
}
export function silhouetteAt(t){ return t>=EV.siluet ? 1 : 0; }
export function headTiltAt(t){ // derajat miring kepala siluet, sekali
  const a=EV.tilt; return 7*ease(ramp(t,a,a+0.8));
}
export function insertAt(t){ // {alpha,w,x,y} insert HP screen-space
  if(t>=0.4&&t<3.4){ const a=t<2.9?ramp(t,0.4,0.7):1-ramp(t,2.9,3.4);
    return {alpha:a,w:460,x:46,y:400};}
  const a0=S('05')+seg('05').dur*0.55;
  if(t>=a0&&t<a0+2.6){const a=Math.min(ramp(t,a0,a0+0.3),1-ramp(t,a0+2.3,a0+2.6));
    return {alpha:0.94*a,w:380,x:70,y:600};}
  return null;
}
export function captionAt(t){
  for(const c of CAP){ if(t>=c.start&&t<c.end) return c; } return null;
}
export function darkAt(t){
  let d=0.12;
  if(t<0.4)d=0.92*(1-ramp(t,0,0.4))+0.12*ramp(t,0,0.4);
  d+=0.16*ease(ramp(t,S('09a'),E('09c')))*(t<S('10a')?1:0.4);
  if(t>=EV.endcard)d=0.55;
  return Math.min(d,0.92);
}
export { SEG, CAP, EV, S, E, clamp01, ramp, ease, lerp };
