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
const headX   = f => keys(f, [[0,4],[51,7],[84,-9],[90,-8],[215,-8],[222,-8],[228,-12],[255,12],[299,12]]);
const headY   = f => keys(f, [[0,-3],[51,-5],[84,7],[215,7],[222,7],[228,4],[255,-6],[299,-6]]);
const pupilK  = f => keys(f, [[0,1],[100,1],[130,.82],[149,.74],[200,.55],[225,.45],[255,.28],[258,.24],[266,.22],[299,.22]]);
const gazeX   = f => keys(f, [[0,0],[39,0],[45,-6],[186,-6],[200,4],[220,6],[226,10],[299,10]]); // pupil dart duluan f220-226 (mendahului kepala), terkunci pintu, di dalam putih mata
const gazeY   = f => keys(f, [[0,0],[45,5],[200,2],[220,0],[226,-4],[299,-4]]);
const foreK   = f => keys(f, [[0,0],[140,0],[165,.07],[200,.11],[258,.16],[299,.16]]); // bayangan dahi feather, opasitas turun (audit539)
// yaw palsu slice-warp: fitur bergeser kanan di dalam outline = pose 3/4 sheet528
const yawU = f => keys(f, [[0,0],[222,0],[228,-0.06],[255,1],[259,1.04],[266,1],[299,1]]);
const shiftX = x => { const pts=[[230,0],[300,29],[380,24],[460,15],[540,3],[626,-6]];
  if (x<=pts[0][0]) return pts[0][1];
  for (let i=1;i<pts.length;i++) if (x<=pts[i][0]) { const [x0,v0]=pts[i-1],[x1,v1]=pts[i];
    const t=(x-x0)/(x1-x0); return lerp(v0,v1,t*t*(3-2*t)); } // smoothstep spasial
  return pts[pts.length-1][1]; };
const wx = (x,f) => x + yawU(f) * shiftX(x);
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
const EYES = [{ x: 312, y: 888, px: 318, py: 904 }, { x: 434, y: 880, px: 428, py: 896 }];

function drawFace(ctx, f) {
  const u = yawU(f);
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
  // pupil mengecil + dart ke pintu; tak digambar saat kelopak tertutup (anti pupil hantu)
  const ap = aperture(f);
  const pk = pupilK(f), gx = gazeX(f), gy = gazeY(f);
  const pupA = ramp(ap, 0.55, 0.85);
  if (pupA > 0.01) {
    for (let ei = 0; ei < EYES.length; ei++) {
      const e = EYES[ei], ex = wx(e.x, f), px = wx(e.px, f);
      const wrx = 24 * (1 - (ei ? 0.22 : 0.08) * Math.max(0, u)); // mata sisi pintu menyempit
      ctx.fillStyle = `rgba(243,234,222,${0.92 * pupA})`;
      ctx.beginPath(); ctx.ellipse(ex, e.y, wrx, 29, 0, 0, 7); ctx.fill(); // pusat mata ter-warp
      const r = 5.5 + 13.5 * pk;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(ex, e.y, wrx, 29, 0, 0, 7); ctx.clip(); // pupil tak tumpah keluar putih
      ctx.fillStyle = `rgba(20,16,12,${pupA})`;
      ctx.beginPath(); ctx.ellipse(px + gx, e.py + gy, r * .92, r * 1.08, 0, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${0.9 * pupA})`;
      ctx.beginPath(); ctx.arc(px + gx - r * .35, e.py + gy - r * .4, Math.max(1.6, r * .22), 0, 7); ctx.fill();
      ctx.restore();
    }
  }
  // kelopak sewarna kulit sebatas mata + garis bulu mata melengkung menyatu
  if (ap < 0.99) {
    const lashOff = lerp(27, -44, clamp01((ap - 0.08) / 0.92)); // aperture sudah eio, jangan dobel
    for (let ei = 0; ei < EYES.length; ei++) {
      const e = EYES[ei], ex = wx(e.x, f);
      const cols = ei ? ['rgb(190,122,74)','rgb(210,146,96)','rgb(222,162,112)']
                      : ['rgb(198,132,84)','rgb(218,156,106)','rgb(230,174,128)'];
      // isi kelopak berhenti di kurva bulu mata (bukan elips penuh/blob), mata terungkap bertahap
      const lidClip = () => {
        ctx.beginPath();
        ctx.moveTo(ex - 56, e.y - 56); ctx.lineTo(ex + 56, e.y - 56);
        ctx.lineTo(wx(e.x + 39, f), e.y + lashOff - 5);
        ctx.quadraticCurveTo(ex, e.y + lashOff + 17, wx(e.x - 39, f), e.y + lashOff - 5);
        ctx.closePath(); ctx.clip();
      };
      for (const [sc, al] of [[1.045, 0.30], [1.02, 0.35], [1.0, 1.0]]) {
        const g = ctx.createLinearGradient(0, e.y - 50, 0, e.y + 32);
        g.addColorStop(0, cols[0]); g.addColorStop(0.55, cols[1]); g.addColorStop(1, cols[2]);
        ctx.save(); lidClip(); ctx.globalAlpha = al; ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(ex, e.y - 2, 49 * sc, 47 * sc, 0, 0, 7); ctx.fill();
        ctx.restore();
      }
      // speckle tekstur seed tetap, hanya di atas garis bulu mata
      ctx.save(); lidClip();
      ctx.beginPath(); ctx.ellipse(ex, e.y - 2, 47, 45, 0, 0, 7); ctx.clip();
      for (let i = 0; i < 110; i++) {
        const sx = ex + ((i * 37 + ei * 19) % 84) - 42, sy = e.y - 42 + ((i * 53 + ei * 7) % 76);
        ctx.fillStyle = i % 2 ? 'rgba(120,72,40,0.10)' : 'rgba(255,220,180,0.10)';
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.restore();
      // garis bulu mata
      ctx.strokeStyle = 'rgba(43,26,15,0.92)'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(wx(e.x - 39, f), e.y + lashOff - 11);
      ctx.quadraticCurveTo(ex, e.y + lashOff + 11, wx(e.x + 39, f), e.y + lashOff - 11);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(125,76,42,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex - 32, e.y + lashOff - 25);
      ctx.quadraticCurveTo(ex, e.y + lashOff - 12, ex + 32, e.y + lashOff - 25);
      ctx.stroke();
    }
  }
  // stagger alis (f230) lalu mulut (f234), sesudah pupil+ kepala
  const uBrow = eio(ramp(f, 230, 250)), uMouth = eio(ramp(f, 234, 254));
  if (uBrow > 0.01) {
    const brows = [
      { cx: 308, cy: 820, rx: 48, x0: 272, y0: 824, x1: 344, y1: 814, dy0: -2, dy1: -6 },
      { cx: 440, cy: 822, rx: 52, x0: 402, y0: 818, x1: 476, y1: 828, dy0: -6, dy1: -2 },
    ];
    for (const b of brows) {
      const cx = wx(b.cx, f);
      const g = ctx.createRadialGradient(cx, b.cy, 2, cx, b.cy, b.rx);
      g.addColorStop(0, `rgba(202,136,86,${0.55 * uBrow})`);
      g.addColorStop(0.7, `rgba(198,132,84,${0.30 * uBrow})`);
      g.addColorStop(1, 'rgba(206,140,90,0)');
      ctx.save(); ctx.translate(cx, b.cy); ctx.scale(1, 15 / b.rx); ctx.translate(-cx, -b.cy);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, b.cy, b.rx, 0, 7); ctx.fill(); ctx.restore();
      ctx.strokeStyle = `rgba(35,22,14,${0.92 * uBrow})`; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(wx(b.x0, f) + 4 * uBrow, b.y0 + b.dy0 * uBrow);
      ctx.quadraticCurveTo(wx((b.x0 + b.x1) / 2, f) + 5 * uBrow, (b.y0 + b.y1) / 2 - 6 + (b.dy0 + b.dy1) / 2 * uBrow,
                           wx(b.x1, f) + 4 * uBrow, b.y1 + b.dy1 * uBrow);
      ctx.stroke();
    }
  }
  if (uMouth > 0.01) {
    const cx = wx(372, f), cy = 960;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 32);
    g.addColorStop(0, `rgba(228,172,126,${0.60 * uMouth})`);
    g.addColorStop(0.7, `rgba(222,164,118,${0.32 * uMouth})`);
    g.addColorStop(1, 'rgba(224,166,120,0)');
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 16 / 32); ctx.translate(-cx, -cy);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 32, 0, 7); ctx.fill(); ctx.restore();
    const mw = lerp(42, 34, uMouth), mx = cx + 2 * uMouth, my = cy - 2 * uMouth;
    ctx.save(); ctx.globalAlpha = uMouth;
    ctx.fillStyle = '#7a3b2e'; ctx.strokeStyle = 'rgba(43,26,15,0.9)'; ctx.lineWidth = 3;
    rr(ctx, mx - mw / 2, my - 5, mw, 11, 5); ctx.fill(); ctx.stroke();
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
  // slice-warp strip-stretch: fitur geser kanan di outline (pose 3/4), tanpa celah barcode
  const u = yawU(f);
  if (Math.abs(u) < 0.01) {
    ctx.drawImage(A.head, 150, 560);
  } else {
    for (let sx = 0; sx < 550; sx += 4) {
      const gx = 150 + sx;
      const dw = 4 + u * (shiftX(gx + 4) - shiftX(gx)) + 0.6 * Math.abs(u);
      ctx.drawImage(A.head, sx, 0, 4, 880, gx + u * shiftX(gx), 560, dw, 880);
    }
  }
  drawFace(ctx, f);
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
