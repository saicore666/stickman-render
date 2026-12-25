import {SEGMENTS} from './data.js';
const KEY_Y=new Set(['ibu','ibu.','ibu,','dua','pagi','pagi.','hp-ku','pintu','pintu.','pintunya','nomorku','sendiri.','gagang','bayangan','kaki','sunyi.','menunggu.']);
const KEY_R=new Set(['jangan','dibuka!','bukan','tok','tok!']);
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
export function drawCaption(ctx,t){
  if(t>=92)return; // bisikan tampil sebagai endcard
  let seg=null;
  const BND=[9,16,24.4,33.4,42.4,51.4,60,69.4,78.4,86,92];
  for(const s of SEGMENTS){const cap=BND.find(b=>b>s.start)||92;if(t>=s.start&&t<=Math.min(s.start+s.dur+0.35,cap-0.03))seg=s}
  let words=null,active=-1;
  if(seg){
    words=seg.text.split(/\s+/);
    const u=Math.min(1,Math.max(0,(t-seg.start)/seg.dur));
    // karaoke proporsional panjang kata
    const weights=words.map(w=>w.length+2),tot=weights.reduce((a,b)=>a+b,0);
    let acc=0;active=words.length-1;
    for(let i=0;i<words.length;i++){acc+=weights[i]/tot;if(u<=acc){active=i;break}}
  }else if(t>=61.35&&t<64.7){
    const n=t<62.55?1:(t<63.85?2:3);
    words=Array(n).fill('TOK');active=n-1;
  }else return;
  ctx.save();
  ctx.font='800 56px sans-serif';
  // bungkus baris maks 880px
  const lines=[];let line=[],lw=0;
  words.forEach((w,i)=>{
    const ww=ctx.measureText(w).width+18;
    if(lw+ww>880&&line.length){lines.push(line);line=[];lw=0}
    line.push({w,i,ww});lw+=ww;
  });
  if(line.length)lines.push(line);
  const lh=72,boxH=lines.length*lh+44,boxY=1846-boxH;
  ctx.fillStyle='rgba(5,4,10,0.78)';rr(ctx,56,boxY,968,boxH,36);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.14)';ctx.lineWidth=2;ctx.stroke();
  ctx.textBaseline='middle';
  lines.forEach((ln,li)=>{
    const total=ln.reduce((a,o)=>a+o.ww,0)-18;
    let x=(1080-total)/2;const y=boxY+22+lh*li+lh/2;
    for(const o of ln){
      const low=o.w.toLowerCase();
      if(o.i>active){
        // MASK kata belum terucap (Loop1 M81): balok redup selebar kata,
        // teksnya TIDAK digambar sama sekali -> twist/reveal tidak bocor
        // sebelum kata itu benar-benar diucapkan (karaoke proporsional).
        const mw=ctx.measureText(o.w).width;
        ctx.shadowBlur=0;ctx.shadowOffsetY=0;
        ctx.fillStyle='rgba(245,239,226,0.16)';
        rr(ctx,x,y-17,mw,34,10);ctx.fill();
        x+=o.ww;continue;
      }
      let color=KEY_R.has(low)?'#ff3b30':(KEY_Y.has(low)||o.i===active?'#ffd23f':'#f5efe2');
      ctx.fillStyle=color;ctx.textAlign='left';
      ctx.shadowColor='rgba(0,0,0,0.8)';ctx.shadowBlur=6;ctx.shadowOffsetY=3;
      ctx.fillText(o.w,x,y);x+=o.ww;
    }
  });
  ctx.restore();
}
