// Klip Tes Smooth Jam Dua — Versi B (task 537). 1080x1920, 30fps, 300 frame.
// Satu scene kamar gelap jam 2. Aset ilustrasi detail bertekstur dari template
// task-528 (master + clean plate), dianimasikan transform/mask/opacity saja
// supaya tekstur tidak berenang. Semua gerak easing kubik + antisipasi +
// follow-through; dilarang glide linear.
export const W = 1080, H = 1920, FPS = 30, FRAMES = 300;
const clamp01 = v => Math.max(0, Math.min(1, v));
const ramp = (f, a, b) => clamp01((f - a) / (b - a));
const eio = v => { v = clamp01(v); return v < .5 ? 4*v*v*v : 1 - Math.pow(-2*v+2, 3)/2; }; // easeInOutCubic
const eo = v => 1 - Math.pow(1 - clamp01(v), 3);                                            // easeOutCubic
const ei2 = v => { v = clamp01(v); return v*v; };                                           // easeInQuad
const lerp = (a, b, u) => a + (b - a) * u;
// kurva kunci [frame, nilai] dengan easing kubik antar kunci
function keys(f, pts) {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [f0, v0] = pts[i-1], [f1, v1] = pts[i];
      return lerp(v0, v1, eio((f - f0) / (f1 - f0)));
    }
  }
  return pts[pts.length-1][1];
}

// --- jadwal gerak global Versi B (frame 0-based) ---
const headAng = f => keys(f, [[0,9.0],[45,9.0],[51,11.0],[84,-3.5],[90,-3.5],[215,-3.5],[222,-3.5],[228,-5.0],[255,2.5],[262,3.2],[270,2.5],[299,2.5]])
  + (f > 84 && f < 90 ? -0.7 * Math.pow(Math.sin(Math.PI * (f - 84) / 6), 2) : 0); // settle sin2
const headX   = f => keys(f, [[0,4],[51,7],[84,-9],[90,-8],[215,-8],[222,-8],[228,-12],[255,18],[299,18]]);
const headY   = f => keys(f, [[0,-3],[51,-5],[84,7],[215,7],[222,7],[228,4],[255,-6],[299,-6]]);
const foreK   = f => keys(f, [[0,0],[140,0],[165,.07],[200,.11],[258,.16],[299,.16]]);
const pupilK  = f => keys(f, [[0,1],[100,1],[130,.82],[149,.74],[200,.55],[225,.45],[255,.28],[258,.24],[266,.22],[299,.22]]);
// pupil dart kanan-atas f220-226 mendahului kepala (yaw mulai f228), terkunci tepi kanan sklera
const dartU = f => eio(ramp(f, 220, 226));
// yaw 3/4 kuat Loop2: profil geser scene (lokal+150), mata sisi pintu menyempit 90->52
const yawU = f => keys(f, [[0,0],[222,0],[228,-0.04],[255,1],[259,1.03],[266,1],[299,1]]);
const shiftX = x => { const pts=[[150,0],[210,4],[235,10],[255,38],[290,46],[325,50],[355,58],[375,62],[385,64],[415,54],[445,38],[475,24],[495,16],[525,8],[560,3],[610,0],[700,0]];
  if (x<=pts[0][0]) return pts[0][1];
  for (let i=1;i<pts.length;i++) if (x<=pts[i][0]) { const [x0,v0]=pts[i-1],[x1,v1]=pts[i];
    const t=(x-x0)/(x1-x0); return lerp(v0,v1,t*t*(3-2*t)); }
  return pts[pts.length-1][1]; };
const wx = (x,f) => x + Math.max(0,yawU(f)) * shiftX(x);
const envY = y => { const pts=[[560,.25],[640,.4],[760,.65],[820,1],[990,1],[1030,.45],[1120,.1],[1440,0]];
  if (y<=pts[0][0]) return pts[0][1];
  for (let i=1;i<pts.length;i++) if (y<=pts[i][0]) { const [y0,v0]=pts[i-1],[y1,v1]=pts[i];
    return lerp(v0,v1,(y-y0)/(y1-y0)); }
  return 0; };
// gambar aset kepala ter-warp amount (0=frontal,1=3/4 penuh) per pita baris x strip
function drawWarped(ctx, img, amount, alpha=1, dy=0, rg=null) {
  if (alpha <= 0.003) return;
  ctx.save(); ctx.globalAlpha = alpha;
  if (Math.abs(amount) < 0.01) { ctx.drawImage(img, 150, 560+dy); ctx.restore(); return; }
  const yA = rg ? rg[0] : 560, yB = rg ? rg[1] : 1440;
  const xA = rg ? Math.max(0, rg[2]-150) : 0, xB = rg ? Math.min(550, rg[3]-150) : 550;
  for (let by=yA; by<yB; by+=44) {
    const env = envY(by+22), a = amount*env;
    for (let sx=xA; sx<xB; sx+=5) {
      const gx = 150+sx;
      const dw = 5 + a*(shiftX(gx+5)-shiftX(gx)) + 0.5*Math.abs(a);
      ctx.drawImage(img, sx, by-560, 5, 44, gx + a*shiftX(gx), by+dy, dw, 44);
    }
  }
  ctx.restore();
}
function aperture(f) {
  let a = f < 36 ? 0.08 : lerp(0.08, 1, eio(ramp(f, 36, 45)));
  const blink = (c, depth, half) => { const d = Math.abs(f - c); if (d < half) a = Math.min(a, lerp(depth, 1, eio(d / half))); };
  blink(180.5, 0.08, 2.5);   // kedip penuh 5,95-6,07
  blink(276, 0.45, 5);       // setengah kedip lambat ~9,2
  return a;
}
function dipK(f) { // kedip lampu: turun 4 frame, pulih 7 frame, puncak di c
  let d = 0;
  for (const c of [20, 180, 259]) { // dip puncak f259, nyaris penuh saat dering berhenti f258
    if (f >= c - 4 && f < c) d = Math.max(d, eio(ramp(f, c - 4, c)));
    else if (f >= c && f < c + 7) d = Math.max(d, 1 - eio(ramp(f, c, c + 7)));
  }
  return d;
}
function breathDy(f) {
  const held = -4 * eo(ramp(f, 0, 12)) * (1 - eio(ramp(f, 51, 95)));       // napas tertahan hook
  const micro = Math.sin(f / 30 * Math.PI * 2 * 0.9) * 0.5;                // tetap hidup saat tertahan
  const short = Math.sin((f - 112) / 48 * Math.PI * 2) * 2.2 * eio(ramp(f, 112, 135)) * (1 - 0.45 * eio(ramp(f, 258, 275)));
  return held + micro * (1 - eio(ramp(f, 51, 95))) + short;
}
const tremorAmp = f => keys(f, [[0,0],[120,0],[150,.9],[210,1.25],[225,.95],[255,.85],[262,.95],[280,1.15],[299,1.25]]); // jitter diredam saat menoleh
const silOp = f => f < 186 ? 0.15 : f < 225 ? 0.15 + 0.35 * (f - 186) / 39 : 0.50;
// alpha layer pintu master agar kontras siluet terbaca sesuai opasitas naskah
const silAlpha = f => { const op = silOp(f); return op <= .15 ? op * .6 : .07 + (op - .15) * 2.23; }; // alpha maks 0,85

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// geometri terukur helper4 (scene): sklera L pusat(310,893)rx25ry30 pupil(321,903); R(432,884)rx34ry32 pupil(420,896)
const EYES = [
  { cx:310, cy:893, rx:25, ry:30, px:321, py:903, dartX:8,  dartY:-13, prx:13, pry:17,
    lash:[262,900,300,922,340,897] },
  { cx:432, cy:884, rx:34, ry:32, px:420, py:896, dartX:39, dartY:-14, prx:14, pry:18,
    lash:[394,898,432,922,470,896] },
];

function drawFace(ctx, f, A) {
  // bayangan takut dahi: soft-light feather + streak vertikal (bukan pita keras)
  const fk = foreK(f), fkN = fk / 0.16;
  if (fk > 0.005) {
    // hanya bentuk streak (mask = envelope), soft-light dgn guard fallback source-over tipis
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    const softOK = ctx.globalCompositeOperation === 'soft-light';
    const yTops = [812, 824, 848, 840, 820, 806, 800, 814, 836, 838, 834]; // hairline spec
    for (let i = 0; i < 11; i++) {
      const x0 = 306 + i * 16.4, x = wx(x0, f);
      const env = 0.45 + 0.55 * Math.sin(Math.PI * i / 10);
      const yBots = [848,852,856,856,854,852,852,854,856,852,848];
      const yTop = yTops[i], yBot = yBots[i]; // x339 pendek 848-856
      const aMul = env * (i === 2 ? 0.5 : 1);
      const dxTop = (x0 - 388) * 0.06;
      for (const [mode, col, aMax] of [
        [softOK ? 'soft-light' : 'source-over', '78,94,132', softOK ? 0.85 : 0.16],
        ...(softOK ? [['source-over', '86,98,122', 0.07]] : []), // fallback tanpa wash
      ]) {
        ctx.globalCompositeOperation = mode;
        const lg = ctx.createLinearGradient(0, yTop, 0, yBot);
        lg.addColorStop(0, `rgba(${col},0)`);
        lg.addColorStop(0.18, `rgba(${col},${aMax * fkN * aMul})`);
        lg.addColorStop(0.55, `rgba(${col},${aMax * 0.85 * fkN * aMul})`);
        lg.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(x + dxTop - 1.5, yTop);
        ctx.quadraticCurveTo(x - 3.5, (yTop + yBot) / 2, x - 1, yBot);
        ctx.lineTo(x + 1, yBot);
        ctx.quadraticCurveTo(x + 3.5, (yTop + yBot) / 2, x + dxTop + 1.5, yTop);
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }
  // --- pupil dart kanan-atas f220-226 (mendahului kepala), terkunci tepi kanan sklera ---
  const ap = aperture(f);
  const u = Math.max(0, yawU(f));
  const dart = dartU(f);
  const pupA = ramp(ap, 0.55, 0.85) * ramp(f, 216, 221) * (1 - ramp(u, 0.55, 0.9));
  if (pupA > 0.01) {
    for (const e of EYES) {
      const ecx = wx(e.cx, f);
      ctx.save();
      ctx.beginPath(); ctx.ellipse(ecx, e.cy, e.rx + 6, e.ry + 4, 0, 0, 7); ctx.clip();
      // tutup pupil lama: gradasi sklera terukur (bukan oval putih flat), feather radial
      const ox = wx(e.px, f);
      const g = ctx.createRadialGradient(ox, e.py, 4, ox, e.py, e.pry + 12);
      g.addColorStop(0, `rgba(202,184,174,${pupA})`);
      g.addColorStop(0.65, `rgba(196,178,168,${0.92 * pupA})`);
      g.addColorStop(1, 'rgba(196,178,168,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(ox, e.py, e.prx + 11, e.pry + 11, 0, 0, 7); ctx.fill();
      // pupil baru menuju tepi kanan-atas sklera
      const px = wx(e.px + e.dartX * dart, f), py = e.py + e.dartY * dart;
      const shrink = 0.82 + 0.18 * pupilK(f);
      ctx.fillStyle = `rgba(20,15,12,${pupA})`;
      ctx.beginPath(); ctx.ellipse(px, py, e.prx * shrink, e.pry * shrink, 0, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${0.9 * pupA})`;
      ctx.beginPath(); ctx.arc(px - e.prx * .32, py - e.pry * .38, 3.2, 0, 7); ctx.fill();
      ctx.restore();
    }
  }
  // --- kelopak: aset head-closed clone kulit ter-clip di atas kurva bulu mata ---
  // TANPA patch oval canvas; aperture naik = clip menyusut ke atas, mata asli terungkap
  if (ap < 0.99) {
    const lashOff = lerp(0, -54, clamp01((ap - 0.08) / 0.92));
    ctx.save();
    ctx.beginPath();
    for (const e of EYES) {
      const [x0, y0, cxq, cyq, x1, y1] = e.lash;
      ctx.moveTo(wx(x0, f) - 16, 812);
      ctx.lineTo(wx(x1, f) + 16, 812);
      ctx.lineTo(wx(x1, f), y1 + lashOff + 16);
      ctx.quadraticCurveTo(wx(cxq, f), cyq + lashOff + 16, wx(x0, f), y0 + lashOff + 16);
      ctx.closePath();
    }
    ctx.clip();
    drawWarped(ctx, A.headClosed, u, 1, 0, [800,944,230,520]);
    if (u > 0.01) drawWarped(ctx, A.headTurnClosed, u - 1, eio(ramp(u,0.5,0.95)), 0, [800,944,230,520]);
    ctx.restore();
    // garis bulu mata melengkung di batas kelopak
    for (const e of EYES) {
      const [x0, y0, cxq, cyq, x1, y1] = e.lash;
      ctx.strokeStyle = 'rgba(43,26,15,0.94)'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(wx(x0, f), y0 + lashOff);
      ctx.quadraticCurveTo(wx(cxq, f), cyq + lashOff, wx(x1, f), y1 + lashOff);
      ctx.stroke();
    }
  }
  // --- stagger alis f230 lalu mulut f234: bentuk lukisan tapered, bukan batang ---
  const uBrow = eio(ramp(f, 230, 250)), uMouth = eio(ramp(f, 234, 254));
  const poly = pts => {
    ctx.beginPath();
    ctx.moveTo(wx(pts[0][0], f), pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i], [px2, py2] = pts[i - 1];
      ctx.quadraticCurveTo(wx(px2, f), py2, wx((px2 + x) / 2, f), (py2 + y) / 2);
    }
    ctx.closePath();
  };
  if (uBrow > 0.01) {
    // hapus alis lama: elips radial kulit feather lebar (tanpa tepi kotak)
    for (const [bcx, bcy, brx, bry] of [[300,822,38,16],[428,818,42,15]]) {
      const cx2 = wx(bcx, f);
      const g = ctx.createRadialGradient(cx2, bcy, 4, cx2, bcy, brx);
      g.addColorStop(0, `rgba(196,132,84,${0.96*uBrow})`);
      g.addColorStop(0.62, `rgba(192,128,82,${0.88*uBrow})`);
      g.addColorStop(1, 'rgba(192,128,82,0)');
      ctx.save(); ctx.translate(cx2, bcy); ctx.scale(1, bry/brx); ctx.translate(-cx2, -bcy);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx2, bcy, brx, 0, 7); ctx.fill(); ctx.restore();
    }
    // alis baru tapered (koordinat helper3 +150,+560), ujung dalam naik stagger
    const brows = [
      { pts:[[252,836],[271,827],[291,818],[306,810],[314,807],[316,814],[308,822],[291,829],[271,836],[255,841]],
        dy:[-1,-2,-4,-6,-7,-6,-5,-4,-2,-1] },
      { pts:[[387,816],[400,808],[422,810],[447,816],[469,823],[470,827],[447,826],[420,822],[399,823],[388,822]],
        dy:[-6,-7,-5,-3,-1,-1,-2,-4,-6,-6] },
    ];
    for (const b of brows) {
      const cyB = b.pts.reduce((a,p)=>a+p[1],0)/b.pts.length;
      const pts = b.pts.map(([x, y], i) => [x, cyB + (y-cyB)*0.72 + b.dy[i] * uBrow]);
      ctx.save(); ctx.globalAlpha = uBrow;
      try { ctx.filter = 'blur(0.9px)'; } catch (e2) {}
      poly(pts); ctx.fillStyle = 'rgba(15,11,9,0.94)'; ctx.fill();
      try { ctx.filter = 'none'; } catch (e2) {}
      ctx.strokeStyle = 'rgba(64,40,24,0.37)'; ctx.lineWidth = 1;
      for (const off of [-2.2, 0, 2.2]) {
        ctx.beginPath();
        const mid = pts.slice(1, 6);
        ctx.moveTo(wx(mid[0][0], f), mid[0][1] + off);
        for (const [x, y] of mid.slice(1)) ctx.lineTo(wx(x, f), y + off);
        ctx.stroke();
      }
      ctx.restore();
    }
    // stempel ulang poni di atas ekor alis: anti menembus poni
    const fringe = [
      [[205,740],[278,740],[270,812],[260,860],[238,882],[212,842]],
      [[318,740],[364,740],[360,842],[346,872],[335,842],[323,798]],
      [[434,740],[495,740],[495,868],[479,858],[467,820],[451,790],[438,764]],
    ];
    for (const fr of fringe) {
      ctx.save(); poly(fr); ctx.clip();
      drawWarped(ctx, A.head, u, uBrow, 0, [726,902,190,530]);
      if (u > 0.01) drawWarped(ctx, A.headTurn, u - 1, eio(ramp(u,0.5,0.95)) * uBrow, 0, [726,902,190,530]);
      ctx.restore();
    }
  }
  if (uMouth > 0.01) {
    // hapus mulut lama: elips radial kulit feather
    {
      const mcx = wx(387, f);
      const g = ctx.createRadialGradient(mcx, 966, 3, mcx, 966, 36);
      g.addColorStop(0, `rgba(222,164,118,${0.97*uMouth})`);
      g.addColorStop(0.6, `rgba(218,160,114,${0.9*uMouth})`);
      g.addColorStop(1, 'rgba(218,160,114,0)');
      ctx.save(); ctx.translate(mcx, 966); ctx.scale(1, 0.5); ctx.translate(-mcx, -966);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mcx, 966, 36, 0, 7); ctx.fill(); ctx.restore();
    }
    // mulut D kecil gemetar (helper3), bukan persegi
    const cx = wx(387 + 2 * uMouth, f), cy = 966 - uMouth;
    const w = lerp(36, 30, uMouth), h = lerp(14, 13, uMouth);
    const phase = f * Math.PI * 2 * 11 / 30;
    const trem = ramp(f, 254, 262);
    const top = [], bot = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, x = cx - w / 2 + w * t;
      top.push([x, cy - h / 2 + 0.8 * Math.sin(Math.PI * t) + 0.7 * trem * Math.sin(phase + 9 * t) + 1.4 * Math.abs(t - .5)]);
      bot.push([x, cy + h / 2 - 1.2 * Math.sin(Math.PI * t) + 0.4 * trem * Math.sin(phase + 1.3 + 7 * t) + 1.0 * Math.abs(t - .5)]);
    }
    ctx.save(); ctx.globalAlpha = uMouth;
    ctx.beginPath();
    ctx.moveTo(top[0][0], top[0][1]);
    for (const [x, y] of top.slice(1)) ctx.lineTo(x, y);
    for (const [x, y] of bot.reverse()) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(140,62,44,1)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy + 1, w * .34, h * .3, 0, 0, 7);
    ctx.fillStyle = 'rgba(178,92,64,0.8)'; ctx.fill();
    ctx.strokeStyle = 'rgba(40,22,15,0.96)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
    for (const [x, y] of top.slice(1)) ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
  }
  // keringat: tumbuh ~4,5dtk (f135), tak ada sebelum itu (aset sudah dibersihkan)
  const sweat = (x0, y0, grow0, grow1, slide1, dist, dx) => {
    if (f < grow0 || f > slide1 + 12) return;
    const grow = eo(ramp(f, grow0, grow1));
    const uu = ei2(ramp(f, grow1, slide1));
    const shrink = 1 - 0.75 * eio(ramp(f, slide1 - 6, slide1));
    const x = wx(x0, f) + dx * Math.pow(uu, .75), y = y0 + dist * uu;
    const r = 10 * grow * shrink;
    if (uu > 0.02) {
      ctx.strokeStyle = `rgba(190,220,245,${0.28 * (1 - ramp(f, slide1, slide1 + 12))})`;
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(wx(x0, f), y0 + 4); ctx.quadraticCurveTo(wx(x0, f) + dx * .4, y0 + dist * uu * .55, x, y - r); ctx.stroke();
    }
    if (f <= slide1 && r > 0.5) {
      const g = ctx.createRadialGradient(x - r * .3, y - r * .4, 1, x, y, r * 1.5);
      g.addColorStop(0, `rgba(235,248,255,${0.95 * grow})`); g.addColorStop(.55, `rgba(170,210,240,${0.75 * grow})`); g.addColorStop(1, `rgba(140,190,230,${0.25 * grow})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.7);
      ctx.quadraticCurveTo(x + r, y - r * .2, x + r * .82, y + r * .55);
      ctx.quadraticCurveTo(x + r * .4, y + r * 1.15, x, y + r * 1.15);
      ctx.quadraticCurveTo(x - r * .4, y + r * 1.15, x - r * .82, y + r * .55);
      ctx.quadraticCurveTo(x - r, y - r * .2, x, y - r * 1.7);
      ctx.fill();
    }
  };
  sweat(486, 850, 135, 147, 174, 92, -12);   // keringat 1 selesai f174, sebelum siluet f186
  sweat(302, 928, 216, 228, 255, 75, 8);     // keringat 2 lepas ~f255
}

function drawPhone(ctx, f, t) {
  const ringing = f < 258;
  const vib = ringing ? Math.sin(t * Math.PI * 2 * 13) * 1.8 : 0;
  const pulse = ringing ? .5 + .5 * Math.sin(t * Math.PI * 2 * 2.2) : 0;
  const glow = ringing ? .30 + .16 * pulse : lerp(.30, .24, eio(ramp(f, 258, 261))); // turun ~20% saat dering berhenti, layar tetap redup
  const g = ctx.createRadialGradient(305, 1065, 10, 305, 1065, 240);
  g.addColorStop(0, `rgba(159,208,255,${glow})`); g.addColorStop(1, 'rgba(159,208,255,0)');
  ctx.fillStyle = g; ctx.fillRect(40, 800, 540, 540);
  ctx.save();
  ctx.translate(303 + vib, 1078); ctx.rotate(-0.27);
  const sg = ctx.createLinearGradient(0, -66, 0, 66);
  sg.addColorStop(0, ringing ? '#cfe8ff' : '#9fc4e8'); sg.addColorStop(1, ringing ? '#5f93c4' : '#4a719c');
  ctx.fillStyle = sg; rr(ctx, -46, -61, 92, 122, 13); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,44,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#16324f'; ctx.textAlign = 'center';
  ctx.font = 'bold 34px sans-serif'; ctx.fillText('Ibu', 0, -8);
  ctx.font = '17px sans-serif'; ctx.fillStyle = 'rgba(22,50,79,0.75)';
  ctx.fillText('02:00', 0, -38);
  ctx.fillStyle = '#35c759'; ctx.beginPath(); ctx.arc(-24, 38, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(24, 38, 15, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawFrame(ctx, t, A) {
  const f = t * FPS;
  const camU = eio(clamp01(t / 10));
  const zoom = 1 + 0.045 * camU, panX = -18 * camU;
  const ax = lerp(540, 470, camU), ay = lerp(960, 900, camU);
  ctx.fillStyle = '#17110d'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(ax + panX, ay); ctx.scale(zoom, zoom); ctx.translate(-ax, -ay);
  ctx.drawImage(A.bg, 0, 0, W, H);
  // siluet: fill oranye SEBELUM plate (luminance pintu +-48) + plate terang + rim tipis tepi figur
  const silK = eio(ramp(f, 186, 225));
  if (silK > 0.01) {
    const fg = ctx.createRadialGradient(890, 640, 40, 890, 640, 460);
    fg.addColorStop(0, `rgba(255,170,90,${0.14 * silK})`); fg.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = fg; ctx.fillRect(740, 160, 340, 1020);
  }
  ctx.globalAlpha = silAlpha(f);
  try { ctx.filter = `brightness(${1 + 0.12 * silK})`; } catch (e) {}
  ctx.drawImage(A.siluet, 760, 180);
  try { ctx.filter = 'none'; } catch (e) {}
  ctx.globalAlpha = 1;
  if (silK > 0.01) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,186,110,${0.07 * silK})`;
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.shadowColor = `rgba(255,170,90,${0.12 * silK})`; ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(855, 650);
    ctx.quadraticCurveTo(855, 500, 862, 430);
    ctx.quadraticCurveTo(880, 405, 905, 400);
    ctx.stroke(); ctx.restore();
  }
  // lampu oranye kiri + dip lembut ±8%
  const dip = dipK(f);
  const lg = ctx.createRadialGradient(20, 905, 10, 20, 905, 560);
  lg.addColorStop(0, `rgba(255,180,94,${0.20 * (1 - 0.55 * dip)})`); lg.addColorStop(1, 'rgba(255,180,94,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 320, 620, 1180);
  if (dip > 0.01) { ctx.fillStyle = `rgba(10,6,3,${0.075 * dip})`; ctx.fillRect(0, 0, 700, H); }
  // badan: napas + gemetar + mundur saat baca Ibu + flinch punchline
  const ta = tremorAmp(f);
  const trx = (Math.sin(t * Math.PI * 2 * 8.3) + .6 * Math.sin(t * Math.PI * 2 * 11.1)) * ta * .42;
  const try_ = (Math.sin(t * Math.PI * 2 * 9.2 + 1.3)) * ta * .34;
  const back = -12 * eo(ramp(f, 110, 132));
  const flinch = -3.5 * (eo(ramp(f, 258, 262)) - eo(ramp(f, 262, 274)));
  const bodyDy = breathDy(f) + flinch;
  const follow = 4 * eio(ramp(f, 235, 258)); // badan ikut menoleh tipis
  ctx.drawImage(A.body, 150 + back + follow + trx * .6, 560 + bodyDy + try_ * .6);
  ctx.save(); ctx.translate(follow * 0.5, 0); drawPhone(ctx, f, t); ctx.restore();
  // kepala: rotasi antisipasi/menoleh/settle + follow-through lag rambut
  const ang = headAng(f), lag = 0.35 * (headAng(Math.max(0, f - 4)) - ang);
  ctx.save();
  ctx.translate(430 + headX(f) + back + trx, 990 + headY(f) + bodyDy * .65 + try_);
  ctx.rotate((ang + lag) * Math.PI / 180);
  ctx.transform(1, 0, -0.02 * yawU(f), 1, 0, 0); // skew yaw tipis
  ctx.translate(-430, -990);
  // morph 3/4: frontal slice-warp menuju geometri turn + aset head-turn crossfade
  const u = Math.max(0, yawU(f));
  const aTurn = eio(ramp(u, 0.45, 0.92));
  drawWarped(ctx, A.head, u, 1 - aTurn);
  if (u > 0.01) drawWarped(ctx, A.headTurn, u - 1, aTurn);
  drawFace(ctx, f, A);
  ctx.restore();
  // debu di cahaya HP (ambient)
  ctx.fillStyle = 'rgba(200,225,255,0.5)';
  for (let i = 0; i < 42; i++) {
    const seed = i * 137.5;
    const x = 190 + ((seed * 7) % 330) + Math.sin(t * .35 + seed) * 14;
    const y = 760 + ((seed * 11) % 420) + Math.cos(t * .27 + seed * 2) * 11 - (t * 4 + seed) % 30;
    const a = .10 + .16 * (.5 + .5 * Math.sin(t * 1.7 + seed * 3));
    ctx.globalAlpha = a;
    ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3) * .8, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // vignette lembut
  const vg = ctx.createRadialGradient(540, 900, 520, 540, 960, 1250);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,3,2,0.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // caption satu baris persis, penuh frame 15, diam, tidak ikut zoom
  const cu = eo(ramp(f, 1.5, 15));
  if (cu > 0.01) {
    ctx.save();
    ctx.globalAlpha = cu;
    const yOff = 14 * (1 - cu);
    ctx.fillStyle = 'rgba(8,6,5,0.72)';
    rr(ctx, 60, 1495 + yOff, 860, 130, 34); ctx.fill();
    ctx.font = 'bold 52px sans-serif';
    const txt = 'Jam 2 pagi, ibuku menelepon.';
    const w = ctx.measureText(txt).width;
    if (w > 810) ctx.font = `bold ${Math.floor(52 * 810 / w)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.strokeText(txt, 490, 1562 + yOff);
    ctx.fillStyle = '#ffffff'; ctx.fillText(txt, 490, 1562 + yOff);
    ctx.restore();
  }
}
