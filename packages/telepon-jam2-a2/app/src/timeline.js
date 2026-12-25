// Caption karaoke: frasa 3-5 kata, timing proporsional durasi VO terukur (vo/timing.json)
export const SEGMENTS = [
 {start:0.15,dur:1.84,kind:'narator',phrases:[["Jam dua pagi,",[0,1,2],'#FFD23F'],["ibuku menelepon.",[],null]]},
 {start:3.2,dur:3.9,kind:'narator',phrases:[["Padahal ibu tidur",[],null],["di kamar sebelah,",[1,2],'#FFD23F'],["pintunya tertutup rapat.",[],null]]},
 {start:9.2,dur:5.47,kind:'narator',phrases:[["Aku menahan napas,",[],null],["mendengarkan.",[],null],["Sunyi.",[],null],["Tidak ada langkah,",[],null],["tidak ada suara.",[],null]]},
 {start:17.6,dur:4.59,kind:'narator',phrases:[["Layar HP-ku bergetar.",[],null],["Namanya jelas: Ibu.",[2],'#FFD23F'],["Jam dua pagi.",[0,1,2],'#FFD23F']]},
 {start:24.4,dur:5.65,kind:'telepon',phrases:[["Nak, dengarkan ibu",[],null],["baik-baik.",[],null],["Apa pun yang",[],null],["kamu dengar,",[],null],["jangan keluar kamar.",[0,1],'#FF3B30']]},
 {start:33.4,dur:6.34,kind:'narator',phrases:[["Baru saja aku",[],null],["mau bertanya,",[],null],["bayangan kaki berhenti",[],null],["di celah bawah pintu.",[2,3],'#FFD23F'],["Diam. Menunggu.",[],null]]},
 {start:42.4,dur:5.85,kind:'luar',phrases:[["Nak, ini ibu.",[],null],["Kenapa pintunya dikunci?",[],null],["Buka pintunya,",[0,1],'#FF3B30'],["ibu kedinginan di luar.",[],null]]},
 {start:51.4,dur:7.03,kind:'telepon',phrases:[["Jangan dibuka!",[0,1],'#FF3B30'],["Menjauh dari pintu itu,",[],null],["sekarang juga!",[],null],["Jangan dengarkan dia!",[],null]]},
 {start:69.4,dur:5.64,kind:'narator',phrases:[["HP-ku bergetar lagi.",[],null],["Ada panggilan tunggu,",[],null],["dan nomornya...",[],null],["nomorku sendiri.",[0,1],'#FFD23F']]},
 {start:78.4,dur:5.37,kind:'narator',phrases:[["Lalu gagang pintu",[],null],["bergerak pelan,",[0],'#FF3B30'],["naik turun,",[],null],["seperti ada yang",[],null],["mencoba dari luar.",[],null]]},
 {start:92.0,dur:2.01,kind:'bisik',phrases:[["Yang di luar itu...",[],null],["bukan ibu.",[0,1],'#FF3B30']]},
];
export function captionAt(t){
  for(const s of SEGMENTS){
    if(t<s.start||t>s.start+s.dur+0.35) continue;
    const total=s.phrases.reduce((a,p)=>a+p[0].split(' ').length,0);
    let acc=s.start;
    for(const [text,kw,color] of s.phrases){
      const words=text.split(' '); const pd=s.dur*words.length/total;
      const last=s.phrases[s.phrases.length-1][0]===text;
      if(t<=acc+pd+(last?0.35:0)){
        const wi=Math.min(words.length-1,Math.max(0,Math.floor((t-acc)/pd*words.length)));
        return {words,kw,color,active:wi,seg:s};
      }
      acc+=pd;
    }
  }
  return null;
}
export function narratorSpeaking(t){
  return SEGMENTS.some(s=>s.kind==='narator'&&t>=s.start&&t<=s.start+s.dur);
}
// kamera keyframe [t,scale,panX,panY] smoothstep antar-keyframe
const CAM=[[0,1.07,-25,15],[3,1.02,0,0],[9,1.0,0,0],[16,1.03,10,0],[24,1.05,-10,10],[33,1.045,20,25],[42,1.05,25,0],[51,1.04,10,5],[51.45,1.075,0,10],[60,1.05,15,20],[69,1.03,0,0],[78,1.06,25,10],[86,1.05,25,0],[92,1.05,10,0],[95,1.05,10,0]];
const ss=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
export function cameraAt(t){
  for(let i=0;i<CAM.length-1;i++){
    const a=CAM[i],b=CAM[i+1];
    if(t>=a[0]&&t<=b[0]){const k=ss((t-a[0])/(b[0]-a[0]||1));
      return {scale:a[1]+(b[1]-a[1])*k,x:a[2]+(b[2]-a[2])*k,y:a[3]+(b[3]-a[3])*k};}
  }
  const l=CAM[CAM.length-1];return{scale:l[1],x:l[2],y:l[3]};
}
export {ss};
