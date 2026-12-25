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
const headAng = f => keys(f, [[0,9.0],[45,9.0],[51,11.0],[84,-3.5],[90,-3.5],[215,-3.5],[225,-0.5],[255,7.0],[262,7.4],[270,7.0],[299,7.0]])
  + (f > 84 && f < 90 ? -0.7 * Math.pow(Math.sin(Math.PI * (f - 84) / 6), 2) : 0); // settle sin2
const headX   = f => keys(f, [[0,4],[51,7],[84,-9],[90,-8],[215,-8],[225,-4],[255,15],[299,15]]);
const headY   = f => keys(f, [[0,-3],[51,-5],[84,7],[215,7],[225,4],[255,-3],[299,-3]]);
const pupilK  = f => keys(f, [[0,1],[100,1],[130,.82],[149,.74],[200,.55],[225,.45],[255,.28],[258,.24],[266,.22],[299,.22]]);
const gazeX   = f => keys(f, [[0,0],[39,0],[45,-6],[186,-6],[200,4],[225,9],[299,9]]);
const gazeY   = f => keys(f, [[0,0],[45,5],[200,2],[225,-2],[299,-2]]);
const foreK   = f => keys(f, [[0,0],[140,0],[165,.14],[200,.24],[258,.34],[299,.34]]); // bayangan dahi
function aperture(f) {
  let a = f < 36 ? 0.08 : lerp(0.08, 1, eio(ramp(f, 36, 45)));
  const blink = (c, depth, half) => { const d = Math.abs(f - c); if (d < half) a = Math.min(a, lerp(depth, 1, eio(d / half))); };
  blink(180.5, 0.08, 2.5);   // kedip penuh 5,95-6,07
  blink(276, 0.45, 5);       // setengah kedip lambat ~9,2
  return a;
}
function dipK(f) { // kedip lampu: turun 4 frame, pulih 7 frame, puncak di c
  let d = 0;
  for (const c of [20, 180, 262]) {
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
const tremorAmp = f => keys(f, [[0,0],[120,0],[150,.9],[225,1.5],[255,1.9],[262,1.7],[299,1.3]]);
const silOp = f => f < 186 ? 0.15 : f < 225 ? 0.15 + 0.35 * (f - 186) / 39 : 0.50;
// alpha layer pintu master agar kontras siluet terbaca sesuai opasitas naskah
const silAlpha = f => { const op = silOp(f); return op <= .15 ? op * .6 : .07 + (op - .15) * 2.05; };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const EYES = [{ x: 312, y: 888, px: 318, py: 904 }, { x: 434, y: 880, px: 428, py: 896 }];

function drawFace(ctx, f) {
  // samarkan keringat bawaan master sebelum keringat animasi tumbuh
  const patchA = 0.92; // keringat bawaan master disamarkan terus; keringat animasi digambar di atasnya
  if (patchA > 0.01) {
    for (const [x, y, r] of [[464, 908, 17], [462, 948, 15], [306, 948, 12]]) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, `rgba(238,176,128,${patchA})`); g.addColorStop(1, 'rgba(238,176,128,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  // bayangan takut biru-abu di dahi, garis vertikal halus
  const fk = foreK(f);
  if (fk > 0.01) {
    ctx.save();
    ctx.beginPath(); ctx.ellipse(385, 822, 118, 46, 0, 0, 7); ctx.clip();
    const g = ctx.createLinearGradient(0, 776, 0, 868);
    g.addColorStop(0, `rgba(93,100,116,${fk})`); g.addColorStop(1, 'rgba(93,100,116,0)');
    ctx.fillStyle = g; ctx.fillRect(260, 770, 260, 105);
    ctx.strokeStyle = `rgba(70,76,92,${fk * .8})`; ctx.lineWidth = 2;
    for (let x = 285; x < 495; x += 13) { ctx.beginPath(); ctx.moveTo(x, 782); ctx.lineTo(x - 4, 862); ctx.stroke(); }
    ctx.restore();
  }
  // pupil mengecil jadi titik + arah pandang
  const pk = pupilK(f), gx = gazeX(f), gy = gazeY(f);
  for (const e of EYES) {
    ctx.fillStyle = 'rgba(243,234,222,0.92)';
    ctx.beginPath(); ctx.ellipse(e.px, e.py, 24, 29, 0, 0, 7); ctx.fill();
    const r = 5.5 + 13.5 * pk;
    ctx.fillStyle = '#14100c';
    ctx.beginPath(); ctx.ellipse(e.px + gx, e.py + gy, r * .92, r * 1.08, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(e.px + gx - r * .35, e.py + gy - r * .4, Math.max(1.6, r * .22), 0, 7); ctx.fill();
  }
  // kelopak (mata terpejam hook + kedip)
  const ap = aperture(f);
  if (ap < 0.99) {
    for (const e of EYES) {
      const cover = (1 - ap) * 84;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(e.x, e.y, 52, 50, 0, 0, 7); ctx.clip();
      const g = ctx.createRadialGradient(e.x, e.y - 6, 6, e.x, e.y, 54);
      g.addColorStop(0, 'rgba(222,164,110,0.98)'); g.addColorStop(.72, 'rgba(216,156,102,0.94)'); g.addColorStop(1, 'rgba(216,156,102,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(e.x - 54, e.y - 52); ctx.lineTo(e.x + 54, e.y - 52);
      ctx.lineTo(e.x + 54, e.y - 46 + cover);
      ctx.quadraticCurveTo(e.x, e.y - 46 + cover + 22, e.x - 54, e.y - 46 + cover);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(46,28,16,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(e.x - 40, e.y - 46 + cover + 2);
      ctx.quadraticCurveTo(e.x, e.y - 46 + cover + 24, e.x + 40, e.y - 46 + cover + 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  // keringat meluncur menempel kulit (easeInQuad, jejak basah)
  const sweat = (x0, y0, grow0, grow1, slide1, dist, dx) => {
    if (f < grow0 || f > slide1 + 16) return;
    const grow = eo(ramp(f, grow0, grow1));
    const u = ei2(ramp(f, grow1, slide1));
    const shrink = 1 - 0.75 * eio(ramp(f, slide1 - 6, slide1));
    const x = x0 + dx * Math.pow(u, .75), y = y0 + dist * u;
    const r = (3 + 7 * grow) * shrink;
    if (u > 0.02) { // jejak
      ctx.strokeStyle = `rgba(190,220,245,${0.35 * (1 - ramp(f, slide1, slide1 + 16))})`;
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0 + 4); ctx.quadraticCurveTo(x0 + dx * .4, y0 + dist * u * .55, x, y - r); ctx.stroke();
    }
    if (f <= slide1) {
      const g = ctx.createRadialGradient(x - r * .3, y - r * .4, 1, x, y, r * 1.5);
      g.addColorStop(0, 'rgba(235,248,255,0.95)'); g.addColorStop(.55, 'rgba(170,210,240,0.75)'); g.addColorStop(1, 'rgba(140,190,230,0.25)');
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
  sweat(492, 848, 135, 147, 174, 92, -12);   // keringat 1 selesai f174, sebelum siluet f186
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
  ctx.globalAlpha = silAlpha(f);
  ctx.drawImage(A.siluet, 760, 180);
  ctx.globalAlpha = 1;
  // lampu oranye kiri + dip lembut ±8%
  const dip = dipK(f);
  const lg = ctx.createRadialGradient(20, 905, 10, 20, 905, 560);
  lg.addColorStop(0, `rgba(255,180,94,${0.20 * (1 - 0.55 * dip)})`); lg.addColorStop(1, 'rgba(255,180,94,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 320, 620, 1180);
  if (dip > 0.01) { ctx.fillStyle = `rgba(10,6,3,${0.075 * dip})`; ctx.fillRect(0, 0, 700, H); }
  // badan: napas + gemetar + mundur saat baca Ibu + flinch punchline
  const ta = tremorAmp(f);
  const trx = (Math.sin(t * Math.PI * 2 * 8.3) + .6 * Math.sin(t * Math.PI * 2 * 11.1)) * ta * .55;
  const try_ = (Math.sin(t * Math.PI * 2 * 9.2 + 1.3)) * ta * .45;
  const back = -12 * eo(ramp(f, 110, 132));
  const flinch = -3.5 * (eo(ramp(f, 258, 262)) - eo(ramp(f, 262, 274)));
  const bodyDy = breathDy(f) + flinch;
  ctx.drawImage(A.body, 150 + back + trx * .6, 560 + bodyDy + try_ * .6);
  drawPhone(ctx, f, t);
  // kepala: rotasi antisipasi/menoleh/settle + follow-through lag rambut
  const ang = headAng(f), lag = 0.35 * (headAng(Math.max(0, f - 4)) - ang);
  ctx.save();
  ctx.translate(430 + headX(f) + back + trx, 990 + headY(f) + bodyDy * .65 + try_);
  ctx.rotate((ang + lag) * Math.PI / 180);
  ctx.translate(-430, -990);
  ctx.drawImage(A.head, 150, 560);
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
