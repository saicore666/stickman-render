import {SEGMENTS} from './data.js';
const KEY_Y=new Set(['ibu','ibu.','ibu,','ibuku','dua','pagi','pagi.','pagi,','jam','hp-ku','pintu','pintu.','pintunya','nomorku','sendiri.','gagang','bayangan','kaki','sunyi.','menunggu.','sebelah,','kamar','keluar']);
const KEY_R=new Set(['jangan','dibuka!','bukan','tok','tok!']);
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
// Caption putih stroke cokelat TANPA kotak hitam, nempel bawah safe-area
// x72-888 y1330-1570 (pusat x=480), kata belum terucap dimask (anti bocor twist).
export function drawCaption(ctx,t){
  if(t>=92)return;
  let seg=null;
  const BND=[9,16,24.4,33.4,42.4,51.4,60,69.4,78.4,86,92];
  for(const s of SEGMENTS){const cap=BND.find(b=>b>s.start)||92;if(t>=s.start&&t<=Math.min(s.start+s.dur+0.35,cap-0.03))seg=s}
  let words=null,active=-1;
  if(seg){
    words=seg.text.split(/\s+/);
    const u=Math.min(1,Math.max(0,(t-seg.start)/seg.dur));
    const weights=words.map(w=>w.length+2),tot=weights.reduce((a,b)=>a+b,0);
    let acc=0;active=words.length-1;
    for(let i=0;i<words.length;i++){acc+=weights[i]/tot;if(u<=acc){active=i;break}}
  }else if(t>=61.35&&t<64.7){
    const n=t<62.55?1:(t<63.85?2:3);
    words=Array(n).fill('TOK');active=n-1;
  }else return;
  ctx.save();
  ctx.font='800 52px sans-serif';
  const lines=[];let line=[],lw=0;
  words.forEach((w,i)=>{
    const ww=ctx.measureText(w).width+18;
    if(lw+ww>810&&line.length){lines.push(line);line=[];lw=0}
    line.push({w,i,ww});lw+=ww;
  });
  if(line.length)lines.push(line);
  const lh=66,boxH=lines.length*lh,baseY=1560; // nempel bawah safe-area
  ctx.textBaseline='middle';ctx.lineJoin='round';
  lines.forEach((ln,li)=>{
    const total=ln.reduce((a,o)=>a+o.ww,0)-18;
    let x=480-total/2;const y=baseY-boxH+lh*li+lh/2;
    for(const o of ln){
      const low=o.w.toLowerCase();
      if(o.i>active){
        const mw=ctx.measureText(o.w).width;
        ctx.fillStyle='rgba(74,52,40,0.28)';
        rr(ctx,x,y-16,mw,32,10);ctx.fill();
        x+=o.ww;continue;
      }
      const color=KEY_R.has(low)?'#ff4d4d':(KEY_Y.has(low)?'#ffd93d':'#ffffff');
      ctx.textAlign='left';
      ctx.strokeStyle='#4a2c14';ctx.lineWidth=11;
      ctx.strokeText(o.w,x,y);
      ctx.fillStyle=color;ctx.fillText(o.w,x,y);
      if(o.i===active){ctx.fillStyle='#ffd93d';rr(ctx,x,y+34,ctx.measureText(o.w).width,7,3);ctx.fill()}
      x+=o.ww;
    }
  });
  ctx.restore();
}
