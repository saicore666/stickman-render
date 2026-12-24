// characters.js — Karakter 2D chibi Versi A "Orang Sok Tahu Menyebalkan".
//
// Kontrak gambar:
//   drawCharacter(ctx, who, opts)
//   - ctx lokal canvas 2D; karakter digambar dalam kotak kira-kira 560x900,
//     origin (0,0) di tengah bawah kaki, y ke bawah (jadi badan di y negatif).
//   - who: 'raka' | 'nara' | 'pak'
//   - opts: { t, expression, mouth, blink, armL, armR, headTilt, lean,
//             wet, spill, scale }
//       t         detik (deterministik; semua gerak hidup diturunkan dari t)
//       expression 'percaya' | 'kaget' | 'malu' | 'netral' | 'datar' | 'senang'
//                  (alias Inggris confident/surprised/shy/neutral/deadpan ok)
//       mouth     0..1 bukaan mulut (sinkron VO; bentuk berubah mulus)
//       blink     0..1 kelopak turun (pakai blinkAt(who,t) kalau mau otomatis)
//       armL/armR radian rotasi bahu, konvensi sama dengan timeline.js:
//                  0 = lengan turun istirahat, -1.57 = lurus ke depan
//                  (menunjuk/mengaduk/nampan), -2.62 = terangkat ke atas
//                  (telunjuk/melambai). Di layar depan, lengan ke depan
//                  digambar ter-foreshorten + siku menekuk menyeberang badan
//                  pada angkatan menengah (lipat tangan/nampan terbaca).
//                  armL = sisi kiri layar, armR = sisi kanan layar.
//       headTilt  radian miring kepala (+ ke kanan penonton);
//       lean      radian condong ke depan (+ condong, - bersandar)
//       wet       0..1 basah hujan (baju menggelap + tetesan)
//       spill     0..1 noda kopi di kemeja Raka
//       scale     skala keseluruhan (default 1)
//   - TIDAK ada translasi posisi karakter di modul ini: yang bergerak hanya
//     napas (dada/bahu/kepala naik-turun beberapa px), micro-sway kepala,
//     rambut/jepit/tali hoodie ikut gerak kecil — hidup, bukan glide.
//
// Warna/karakter mengikuti template-spec task-381 persis (outline #263238,
// Raka kemeja kuning #FFC400, Nara hoodie teal #009688, Pak peci + apron krem).
// Tanpa aset eksternal, tanpa random: seek(t) selalu menghasilkan frame sama.

export const PHASE = { raka: 0, nara: 2.1, pak: 4.2 };

// Pusat wajah lokal (sebelum scale/napas) — buat integrator menaruh karakter
// tepat di layout: Raka ~(330,700), Nara ~(740,710), Pak ~(540,620).
export const HEAD_CENTER = {
  raka: { x: 0, y: -672, r: 148 },
  nara: { x: 0, y: -618, r: 138 },
  pak: { x: 0, y: -580, r: 124 },
};

const OUTLINE = '#263238';

const CFG = {
  raka: {
    headR: 148, headY: -672, torsoTop: -528, torsoBot: -258,
    halfTop: 116, halfBot: 130, legSpread: 60,
    skin: '#F2C49B', skinShade: '#DEA878', hair: '#2B2118', hairShade: '#1B130C',
    top: '#1E88E5', topShade: '#1565C0', pants: '#1A237E', pantsShade: '#121858',
    shoe: '#FFFFFF', shoeSole: '#E65100', longSleeve: false,
  },
  nara: {
    headR: 138, headY: -618, torsoTop: -486, torsoBot: -238,
    halfTop: 110, halfBot: 124, legSpread: 54,
    skin: '#E8B48C', skinShade: '#D29A6E', hair: '#1A1A2E', hairShade: '#10101E',
    top: '#EC407A', topShade: '#C2185B', pants: '#EFEBE9', pantsShade: '#D7CCC8',
    shoe: '#FFFFFF', shoeSole: '#009688', longSleeve: true,
  },
  pak: {
    headR: 124, headY: -580, torsoTop: -462, torsoBot: -232,
    halfTop: 136, halfBot: 150, legSpread: 66,
    skin: '#C68642', skinShade: '#A96F33', hair: '#ECEFF1', hairShade: '#B0BEC5',
    top: '#43A047', topShade: '#2E7D32', pants: '#263238', pantsShade: '#171F24',
    shoe: '#4E342E', shoeSole: '#263238', longSleeve: false,
  },
};

const EXPR_ALIAS = {
  percaya: 'percaya', confident: 'percaya', senyum: 'percaya', happy: 'senang',
  kaget: 'kaget', surprised: 'kaget', shock: 'kaget',
  malu: 'malu', shy: 'malu', embarrassed: 'malu',
  netral: 'netral', neutral: 'netral',
  datar: 'datar', deadpan: 'datar', flat: 'datar',
  senang: 'senang',
  sedih: 'malu', sad: 'malu',
};

const clamp01 = (v) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));
const lerp = (a, b, k) => a + (b - a) * k;

// Hash deterministik 0..1 dari bilangan bulat (tanpa random).
function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// Kedip deterministik: satu kedip 0.12 dtk tiap siklus ~3.4 dtk, posisi
// kedip di dalam siklus digeser hash per siklus (interval efektif 2.8–4 dtk),
// fase beda per karakter. Hasil 0..1, puncak 1 di tengah kedip.
export function blinkAt(who, t) {
  const phase = PHASE[who] ?? 0;
  const seed = who === 'nara' ? 17 : who === 'pak' ? 41 : 3;
  const cycleLen = 3.4;
  const local = t + phase * 1.37;
  const cycle = Math.floor(local / cycleLen);
  const inCycle = local - cycle * cycleLen;
  const start = 0.35 + hash01(cycle * 7 + seed) * 2.3; // 0.35..2.65
  const dur = 0.12;
  const p = (inCycle - start) / dur;
  if (p < 0 || p > 1) return 0;
  return Math.sin(p * Math.PI);
}

// ---------- helper path ----------
function pathEllipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}

function fillStroke(ctx, fill, lineWidth = 7) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function capsule(ctx, x1, y1, x2, y2, width, color) {
  // Lengan/kaki kartun: garis tebal outline dulu, lalu warna di dalamnya.
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = width + 13; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

function roundedRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

// ---------- bagian tubuh ----------
function drawLegs(ctx, who, c) {
  const hipY = c.torsoBot + 16;
  for (const side of [-1, 1]) {
    const hipX = side * c.legSpread;
    const kneeX = side * (c.legSpread + 8);
    const ankleX = side * (c.legSpread + 14);
    // shading 2-tone: kaki kiri (layar) lebih gelap
    const col = side < 0 ? c.pantsShade : c.pants;
    capsule(ctx, hipX, hipY, kneeX, -138, 52, col);
    capsule(ctx, kneeX, -138, ankleX, -46, 46, col);
    // sepatu: kotak membulat menjorok ke luar + sol
    const shoeW = who === 'pak' ? 104 : 96;
    const sx = ankleX + side * 16 - shoeW / 2;
    roundedRectPath(ctx, sx, -44, shoeW, 38, 17);
    fillStroke(ctx, c.shoe, 7);
    ctx.beginPath();
    ctx.moveTo(sx + 6, -14); ctx.lineTo(sx + shoeW - 6, -14);
    ctx.strokeStyle = c.shoeSole; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
    if (who !== 'pak') { // tali sepatu
      ctx.beginPath();
      ctx.moveTo(ankleX - 16, -34); ctx.lineTo(ankleX + 14, -34);
      ctx.moveTo(ankleX - 16, -25); ctx.lineTo(ankleX + 14, -25);
      ctx.strokeStyle = '#B0BEC5'; ctx.lineWidth = 5; ctx.stroke();
    }
  }
}

function torsoPath(ctx, c, lift, widen) {
  const top = c.torsoTop + lift;
  const ht = c.halfTop + widen;
  const hb = c.halfBot + widen * 0.4;
  ctx.beginPath();
  ctx.moveTo(-ht + 26, top);
  ctx.quadraticCurveTo(0, top - 22, ht - 26, top); // bahu melengkung
  ctx.quadraticCurveTo(ht + 14, top + 60, hb, c.torsoBot - 34);
  ctx.quadraticCurveTo(hb, c.torsoBot + 8, hb - 34, c.torsoBot + 10);
  ctx.lineTo(-hb + 34, c.torsoBot + 10);
  ctx.quadraticCurveTo(-hb, c.torsoBot + 8, -hb, c.torsoBot - 34);
  ctx.quadraticCurveTo(-ht - 14, top + 60, -ht + 26, top);
  ctx.closePath();
}

function drawTorso(ctx, who, c, o, breath) {
  const lift = breath * 4;          // dada naik saat menarik napas
  const widen = breath * 2.5;
  const top = c.torsoTop + lift;

  torsoPath(ctx, c, lift, widen);
  fillStroke(ctx, c.top, 8);
  // shading flat 2-tone: sisi kiri lebih gelap (clip ke bentuk torso)
  ctx.save();
  torsoPath(ctx, c, lift, widen);
  ctx.clip();
  ctx.fillStyle = c.topShade;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(-c.halfBot - 30, top - 30, c.halfBot + 6, c.torsoBot - top + 60);
  ctx.globalAlpha = 1;
  if (o.wet > 0) { // baju basah menggelap
    ctx.fillStyle = '#37474F';
    ctx.globalAlpha = o.wet * 0.28;
    ctx.fillRect(-c.halfBot - 30, top - 30, (c.halfBot + 30) * 2, c.torsoBot - top + 60);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  if (who === 'raka') {
    // kerah oranye V + kancing + saku dada
    ctx.beginPath();
    ctx.moveTo(-52, top - 4); ctx.lineTo(0, top + 58); ctx.lineTo(52, top - 4);
    ctx.lineTo(30, top - 12); ctx.lineTo(0, top + 26); ctx.lineTo(-30, top - 12);
    ctx.closePath();
    fillStroke(ctx, '#E65100', 6);
    ctx.fillStyle = '#263238';
    for (let i = 0; i < 3; i++) {
      pathEllipse(ctx, 0, top + 92 + i * 52, 7, 7);
      ctx.fill();
    }
    roundedRectPath(ctx, 52, top + 96, 52, 44, 8);
    fillStroke(ctx, c.topShade, 5);
    // noda kopi tumpah di kemeja (spill 0..1)
    if (o.spill > 0) {
      ctx.save();
      ctx.globalAlpha = o.spill;
      ctx.fillStyle = '#4E342E';
      const cx = -38, cy = top + 150, s = 0.55 + o.spill * 0.45;
      ctx.beginPath();
      ctx.moveTo(cx - 44 * s, cy - 26 * s);
      ctx.bezierCurveTo(cx - 58 * s, cy + 22 * s, cx - 18 * s, cy + 58 * s, cx + 8 * s, cy + 52 * s);
      ctx.bezierCurveTo(cx + 46 * s, cy + 44 * s, cx + 52 * s, cy - 8 * s, cx + 26 * s, cy - 34 * s);
      ctx.bezierCurveTo(cx + 2 * s, cy - 52 * s, cx - 30 * s, cy - 48 * s, cx - 44 * s, cy - 26 * s);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6D4C41'; // cipratan kecil
      for (const [dx, dy, r] of [[-66, 30, 9], [58, 40, 7], [30, -58, 6], [-52, -44, 5]]) {
        pathEllipse(ctx, cx + dx * s, cy + dy * s, r * s, r * s);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (who === 'nara') {
    // ritsleting tengah, tali hoodie putih (ikut gerak napas, beda fase),
    // kantong kanguru
    ctx.beginPath();
    ctx.moveTo(0, top + 6); ctx.lineTo(0, c.torsoBot + 4);
    ctx.strokeStyle = c.topShade; ctx.lineWidth = 8; ctx.stroke();
    const sway = Math.sin(o.t * 1.9 + PHASE.nara - 0.7) * 5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 30, top + 26);
      ctx.quadraticCurveTo(side * 38 + sway, top + 78, side * 32 + sway * 1.6, top + 122);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
      pathEllipse(ctx, side * 32 + sway * 1.6, top + 128, 9, 12);
      fillStroke(ctx, '#FFFFFF', 4);
    }
    ctx.beginPath(); // kantong kanguru
    ctx.moveTo(-72, c.torsoBot - 78);
    ctx.lineTo(72, c.torsoBot - 78);
    ctx.lineTo(56, c.torsoBot + 2);
    ctx.lineTo(-56, c.torsoBot + 2);
    ctx.closePath();
    fillStroke(ctx, c.topShade, 6);
  } else {
    // Pak: apron krem di atas kaos cokelat + tali leher + kantong
    ctx.beginPath();
    ctx.moveTo(-58, top + 2); ctx.lineTo(58, top + 2);
    ctx.lineTo(96, c.torsoBot + 6); ctx.lineTo(-96, c.torsoBot + 6);
    ctx.closePath();
    fillStroke(ctx, '#FFF3E0', 7);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-58, top + 2); ctx.lineTo(58, top + 2);
    ctx.lineTo(96, c.torsoBot + 6); ctx.lineTo(-96, c.torsoBot + 6);
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#D9CFBE'; ctx.globalAlpha = 0.9;
    ctx.fillRect(-110, top - 10, 96, c.torsoBot - top + 30);
    if (o.wet > 0) {
      ctx.fillStyle = '#37474F'; ctx.globalAlpha = o.wet * 0.22;
      ctx.fillRect(-110, top - 10, 220, c.torsoBot - top + 30);
    }
    ctx.restore();
    ctx.beginPath(); // tali apron ke leher
    ctx.moveTo(-52, top + 8); ctx.quadraticCurveTo(-30, top - 34, 0, top - 36);
    ctx.quadraticCurveTo(30, top - 34, 52, top + 8);
    ctx.strokeStyle = '#D9CFBE'; ctx.lineWidth = 12; ctx.stroke();
    roundedRectPath(ctx, -44, c.torsoBot - 92, 88, 62, 10); // kantong apron
    fillStroke(ctx, '#FFF3E0', 6);
    ctx.beginPath();
    ctx.moveTo(-44, c.torsoBot - 66); ctx.lineTo(44, c.torsoBot - 66);
    ctx.strokeStyle = '#D9CFBE'; ctx.lineWidth = 6; ctx.stroke();
  }
  return lift;
}

// Interpolasi halus (smoothstep) antar titik kontrol [x, y] terurut.
function track(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    if (x <= points[i][0]) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const u = (x - x0) / (x1 - x0);
      return lerp(y0, y1, u * u * (3 - 2 * u));
    }
  }
  return points[points.length - 1][1];
}

function drawArm(ctx, who, c, side, arm, expr, shoulderY) {
  // side -1 = kiri layar, +1 = kanan layar.
  // Konvensi timeline: arm 0 turun, -1.57 ke depan, -2.62 ke atas.
  // raise = -arm. Sudut layar lengan atas (dari vertikal ke bawah) dan
  // tekukan siku dipetakan dari raise supaya pose timeline terbaca di
  // tampang depan dan tangan tetap di dalam kotak 560:
  //   raise ~0.66 lipat tangan, ~0.96 nampan, ~1.22 mengaduk,
  //   ~1.47 menunjuk, ~1.66 kaget, ~2.62 telunjuk/melambai.
  let raise = -arm;
  if (expr === 'kaget') raise += 0.3; // tangan ikut terangkat saat kaget
  raise = Math.max(-0.3, Math.min(2.9, raise));
  const sx = side * (c.halfTop - 14);
  const sy = shoulderY;
  // Lengan ke depan ter-foreshorten (paling pendek di raise ~1.35).
  const foreShort = 1 - 0.34 * Math.exp(-(((raise - 1.35) / 0.6) ** 2));
  const upperLen = (who === 'pak' ? 120 : 132) * (0.85 + 0.15 * foreShort);
  const foreLen = (who === 'pak' ? 108 : 118) * foreShort;
  const theta = track(
    [[0, 0.22], [0.66, 0.48], [1.22, 0.64], [1.57, 0.7], [1.9, 1.3], [2.3, 1.95], [2.62, 2.3], [2.9, 2.52]],
    raise,
  );
  const a = side * theta;
  const ex = sx + Math.sin(a) * upperLen;
  const ey = sy + Math.cos(a) * upperLen;
  // Siku: menyeberang badan di angkatan menengah (lipat/nampan), lurus
  // saat menunjuk, menekuk ke atas saat melambai; kaget tangan naik di
  // samping kepala, malu tangan merapat.
  let bend = track(
    [[0, -0.16], [0.66, -1.55], [1.0, -1.3], [1.35, -0.3], [1.57, 0], [2.0, 0.3], [2.62, 0.55]],
    raise,
  );
  if (expr === 'kaget') bend += 1.35;
  if (expr === 'malu') bend -= 0.45;
  const fa = a + side * bend;
  const hx = ex + Math.sin(fa) * foreLen;
  const hy = ey + Math.cos(fa) * foreLen;

  capsule(ctx, sx, sy, ex, ey, 50, side < 0 ? c.topShade : c.top);
  if (!c.longSleeve) { // manset lengan pendek
    const mx = sx + Math.sin(a) * upperLen * 0.82;
    const my = sy + Math.cos(a) * upperLen * 0.82;
    capsule(ctx, mx, my, ex, ey, 54, who === 'raka' ? '#E65100' : c.topShade);
  }
  capsule(ctx, ex, ey, hx, hy, 40,
    c.longSleeve ? (side < 0 ? c.topShade : c.top) : c.skin);
  // tangan: lingkaran + ibu jari + garis jari kecil
  const thumbX = hx - side * 24, thumbY = hy - 8;
  pathEllipse(ctx, thumbX, thumbY, 14, 17, side * 0.5);
  fillStroke(ctx, c.skin, 6);
  pathEllipse(ctx, hx, hy, 31, 33);
  fillStroke(ctx, c.skin, 6);
  ctx.beginPath();
  ctx.moveTo(hx - 14, hy + 12); ctx.quadraticCurveTo(hx, hy + 20, hx + 14, hy + 12);
  ctx.strokeStyle = c.skinShade; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
}

// ---------- kepala & wajah ----------
// Semua koordinat lokal: origin di pusat wajah, x kanan, y bawah.
function drawHairBack(ctx, who, c, sway) {
  if (who === 'nara') {
    // bob panjang sampai bahu, di belakang wajah/badan
    const r = c.headR;
    ctx.beginPath();
    ctx.moveTo(-r - 16, 128);
    ctx.bezierCurveTo(-r - 30, 20, -r - 24, -r + 6, -r + 38, -r - 26);
    ctx.bezierCurveTo(-40, -r - 52, 40, -r - 52, r - 38, -r - 26);
    ctx.bezierCurveTo(r + 24, -r + 6, r + 30, 20, r + 16, 128);
    ctx.quadraticCurveTo(r * 0.45, 104 + sway * 2, 0, 122);
    ctx.quadraticCurveTo(-r * 0.45, 104 - sway * 2, -r - 16, 128);
    ctx.closePath();
    fillStroke(ctx, c.hair, 8);
    ctx.save(); ctx.clip();
    ctx.fillStyle = c.hairShade; ctx.globalAlpha = 0.8;
    ctx.fillRect(-r - 40, -r - 60, r - 6, 260);
    ctx.restore();
  } else if (who === 'pak') {
    // rambut abu di sisi kepala
    for (const side of [-1, 1]) {
      pathEllipse(ctx, side * (c.headR - 6), -6, 30, 58, side * 0.12);
      fillStroke(ctx, c.hair, 6);
    }
  }
}

function drawHairFront(ctx, who, c, o, sway) {
  const r = c.headR;
  if (who === 'raka') {
    // sisir samping: jambul menyapu ke kanan, belahan di kiri
    ctx.beginPath();
    ctx.moveTo(-r + 2, -6);
    ctx.bezierCurveTo(-r - 4, -r + 18, -r + 52, -r - 22, -18, -r - 26);
    ctx.bezierCurveTo(58, -r - 30, r - 6, -r + 30, r - 2, -34);
    ctx.bezierCurveTo(r - 44, -74, 66, -58 + sway, 22, -70);
    ctx.bezierCurveTo(-30, -84, -78, -62, -104, -86);
    ctx.bezierCurveTo(-126, -64, -r + 8, -34, -r + 2, -6);
    ctx.closePath();
    fillStroke(ctx, c.hair, 7);
    ctx.beginPath(); // garis belahan + kilau rambut
    ctx.moveTo(-86, -r + 26);
    ctx.quadraticCurveTo(-40, -r - 2, 30, -r + 8);
    ctx.strokeStyle = '#4E3B28'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
    // jambul kecil yang ikut gerak (lag dari kepala)
    ctx.beginPath();
    ctx.moveTo(96, -r + 34);
    ctx.quadraticCurveTo(126 + sway * 2, -r + 6, 138 + sway * 2, -r + 44);
    ctx.quadraticCurveTo(118, -r + 52, 96, -r + 34);
    ctx.closePath();
    fillStroke(ctx, c.hair, 6);
  } else if (who === 'nara') {
    // poni rata + kunci rambut samping membingkai pipi
    ctx.beginPath();
    ctx.moveTo(-r + 4, -28);
    ctx.bezierCurveTo(-r, -r + 10, -60, -r - 30, 0, -r - 30);
    ctx.bezierCurveTo(60, -r - 30, r, -r + 10, r - 4, -28);
    ctx.bezierCurveTo(r - 40, -58, 60, -50 + sway, 0, -54);
    ctx.bezierCurveTo(-60, -50 - sway, -r + 40, -58, -r + 4, -28);
    ctx.closePath();
    fillStroke(ctx, c.hair, 7);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * (r - 8), -44);
      ctx.bezierCurveTo(side * (r + 8), 30, side * (r - 2), 96, side * (r - 30), 122);
      ctx.bezierCurveTo(side * (r - 52), 80, side * (r - 48), 0, side * (r - 40), -40);
      ctx.closePath();
      fillStroke(ctx, c.hair, 6);
    }
    // jepit teal (ikut gerak kecil, beda fase)
    ctx.save();
    ctx.translate(84, -86);
    ctx.rotate(0.5 + Math.sin(o.t * 2.3 + PHASE.nara - 0.9) * 0.05);
    roundedRectPath(ctx, -30, -11, 60, 22, 11);
    fillStroke(ctx, '#009688', 5);
    pathEllipse(ctx, 14, 0, 7, 7);
    ctx.fillStyle = '#FFC400'; ctx.fill();
    ctx.restore();
  } else {
    // peci hitam trapesium + garis bawah
    ctx.beginPath();
    ctx.moveTo(-102, -62);
    ctx.lineTo(-88, -148);
    ctx.quadraticCurveTo(0, -166, 88, -148);
    ctx.lineTo(102, -62);
    ctx.quadraticCurveTo(0, -44, -102, -62);
    ctx.closePath();
    fillStroke(ctx, '#212121', 7);
    ctx.beginPath();
    ctx.moveTo(-96, -78); ctx.quadraticCurveTo(0, -60, 96, -78);
    ctx.strokeStyle = '#424242'; ctx.lineWidth = 7; ctx.stroke();
  }
  if (o.wet > 0) { // rambut basah menggelap + tetesan jatuh dari ujung rambut
    ctx.save();
    ctx.globalAlpha = o.wet * 0.35;
    ctx.fillStyle = '#263238';
    pathEllipse(ctx, 0, -r + 34, r - 6, 62);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#81D4FA';
    for (let i = 0; i < 5; i++) {
      const dx = -r + 30 + i * ((r * 2 - 60) / 4);
      const fall = ((o.t * 0.9 + hash01(i * 13 + (who === 'nara' ? 5 : 1))) % 1) * 90;
      ctx.globalAlpha = o.wet * (1 - fall / 110);
      pathEllipse(ctx, dx, -30 + fall, 5, 9);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function drawEyes(ctx, who, c, expr, blink) {
  const r = c.headR;
  const eyeX = r * 0.37, eyeY = 8;
  for (const side of [-1, 1]) {
    const x = side * eyeX;
    if (expr === 'kaget') {
      // mata bulat putih, pupil kecil; kedip tetap menutup kelopak
      const open = 1 - blink;
      pathEllipse(ctx, x, eyeY, 27, Math.max(3, 30 * open));
      fillStroke(ctx, '#FFFFFF', 6);
      if (open > 0.25) {
        pathEllipse(ctx, x, eyeY + 2, 10, 12 * open);
        ctx.fillStyle = '#263238'; ctx.fill();
        pathEllipse(ctx, x - 3, eyeY - 3, 3.5, 3.5);
        ctx.fillStyle = '#FFFFFF'; ctx.fill();
      }
    } else {
      // mata hitam tinggi; malu lihat bawah, datar kelopak setengah
      const lid = expr === 'datar' ? 0.45 : expr === 'malu' ? 0.3 : 0;
      const open = Math.max(0.04, (1 - blink) * (1 - lid));
      const lookDown = expr === 'malu' ? 9 : 0;
      pathEllipse(ctx, x, eyeY + lookDown * 0.4, 17, Math.max(2.5, 25 * open));
      ctx.fillStyle = '#263238'; ctx.fill();
      if (open > 0.3) {
        pathEllipse(ctx, x - 5, eyeY - 8 + lookDown * 0.4, 5.5, 7);
        ctx.fillStyle = '#FFFFFF'; ctx.fill();
      }
      if (blink > 0.55 || expr === 'datar') { // garis kelopak
        ctx.beginPath();
        ctx.moveTo(x - 19, eyeY - 4 + lookDown * 0.4);
        ctx.quadraticCurveTo(x, eyeY + 4 + lookDown * 0.4, x + 19, eyeY - 4 + lookDown * 0.4);
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
      }
    }
    // alis per ekspresi (Pak: putih tebal)
    const browY = eyeY - r * 0.34;
    let innerDy = 0, outerDy = 0, browLift = 0;
    if (expr === 'percaya') { innerDy = 4; outerDy = -3; }
    if (expr === 'senang') { innerDy = -6; outerDy = -2; browLift = -4; }
    if (expr === 'kaget') { browLift = -16; innerDy = -4; outerDy = -4; }
    if (expr === 'malu') { innerDy = -13; outerDy = 7; } // miring memelas
    if (expr === 'datar') { innerDy = 6; outerDy = 6; }
    ctx.beginPath();
    ctx.moveTo(x - side * 26, browY + browLift + innerDy);
    ctx.quadraticCurveTo(x, browY + browLift - 7, x + side * 27, browY + browLift + outerDy);
    ctx.strokeStyle = who === 'pak' ? '#ECEFF1' : '#2B2118';
    ctx.lineWidth = who === 'pak' ? 13 : 10;
    ctx.lineCap = 'round';
    ctx.stroke();
    if (who === 'pak') { // outline tipis alis putih biar terbaca di kulit
      ctx.strokeStyle = 'rgba(38,50,56,0.35)'; ctx.lineWidth = 3; ctx.stroke();
    }
  }
}

function drawMouth(ctx, who, c, expr, mouth) {
  const y = c.headR * 0.52 + (who === 'pak' ? 14 : 0); // di bawah kumis
  const open = clamp01(mouth);
  ctx.lineCap = 'round';
  if (expr === 'kaget') {
    // mulut O: membesar mulus mengikuti bukaan VO
    const rx = 17 + open * 15, ry = 21 + open * 24;
    pathEllipse(ctx, 0, y + 4, rx, ry);
    fillStroke(ctx, '#7B2D26', 6);
    if (open > 0.25) {
      pathEllipse(ctx, 0, y + 4 + ry * 0.45, rx * 0.62, ry * 0.34);
      ctx.fillStyle = '#EF9A9A'; ctx.fill(); // lidah
    }
    return;
  }
  if (expr === 'malu' && open < 0.3) {
    // mulut gelombang malu, memudar saat mulai bicara
    ctx.save();
    ctx.globalAlpha = 1 - open / 0.3;
    ctx.beginPath();
    const w = 34, amp = 7;
    ctx.moveTo(-w, y);
    for (let i = 1; i <= 4; i++) {
      const px = -w + (i * w) / 2;
      ctx.quadraticCurveTo(px - w / 4, y + (i % 2 ? -amp : amp), px, y);
    }
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
    if (open <= 0.02) return;
  }
  const smileW = expr === 'percaya' ? 52 : expr === 'senang' ? 48 : expr === 'datar' ? 30 : 40;
  const curve = expr === 'percaya' ? 26 : expr === 'senang' ? 24 : expr === 'datar' ? 3 : expr === 'malu' ? 8 : 17;
  if (open < 0.07) {
    // tertutup: garis senyum (percaya sedikit asimetris/sombong)
    ctx.beginPath();
    const liftR = expr === 'percaya' ? -7 : 0;
    ctx.moveTo(-smileW, y - 4);
    ctx.quadraticCurveTo(0, y + curve, smileW, y - 4 + liftR);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 7; ctx.stroke();
    return;
  }
  // terbuka: bentuk senyum terisi, tinggi mengikuti mouth secara mulus;
  // gigi di atas, lidah di bawah — siap sinkron VO halus.
  const w = smileW * (0.82 + open * 0.3);
  const h = 8 + open * (expr === 'percaya' ? 54 : 44);
  ctx.beginPath();
  ctx.moveTo(-w, y - 6);
  ctx.quadraticCurveTo(0, y + curve * 0.55, w, y - 6);
  ctx.bezierCurveTo(w * 0.72, y + h, -w * 0.72, y + h, -w, y - 6);
  ctx.closePath();
  fillStroke(ctx, '#7B2D26', 6);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#FFFFFF'; // gigi atas
  ctx.fillRect(-w, y - 12, w * 2, 10 + open * 9);
  pathEllipse(ctx, 0, y + h - 2, w * 0.55, h * 0.42); // lidah
  ctx.fillStyle = '#EF9A9A'; ctx.fill();
  ctx.restore();
}

function drawHead(ctx, who, c, o, expr, breath) {
  const r = c.headR;
  const sway = Math.sin(o.t * 0.85 + (PHASE[who] ?? 0)) * 0.018; // micro-sway
  const bob = breath * 3.5;
  ctx.save();
  ctx.translate(0, c.headY + bob);
  ctx.rotate(o.headTilt + sway);

  drawHairBack(ctx, who, c, Math.sin(o.t * 1.7 + (PHASE[who] ?? 0) - 0.8) * 3);

  // telinga
  for (const side of [-1, 1]) {
    pathEllipse(ctx, side * (r - 4), 22, 24, 30);
    fillStroke(ctx, side < 0 ? c.skinShade : c.skin, 6);
  }
  // wajah: elips besar, shading kiri gelap
  pathEllipse(ctx, 0, 0, r, r * 0.94);
  fillStroke(ctx, c.skin, 8);
  ctx.save();
  pathEllipse(ctx, 0, 0, r, r * 0.94);
  ctx.clip();
  ctx.fillStyle = c.skinShade;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(-r - 4, -r, r * 0.72, r * 2);
  ctx.globalAlpha = 1;
  if (o.wet > 0) { // kilau basah di pipi/dahi
    ctx.fillStyle = '#B3E5FC';
    ctx.globalAlpha = o.wet * 0.35;
    pathEllipse(ctx, r * 0.42, -r * 0.3, 34, 52, 0.4); ctx.fill();
    pathEllipse(ctx, -r * 0.5, r * 0.34, 26, 40, -0.3); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // blush (malu paling kuat)
  const blushA = expr === 'malu' ? 0.85 : expr === 'senang' ? 0.55 : expr === 'percaya' ? 0.32 : 0.45;
  ctx.save();
  ctx.globalAlpha = blushA;
  ctx.fillStyle = '#FFAB91';
  for (const side of [-1, 1]) {
    pathEllipse(ctx, side * r * 0.58, r * 0.34, 27, 16, side * -0.15);
    ctx.fill();
  }
  ctx.restore();
  if (expr === 'malu') { // tetes keringat malu di pelipis
    ctx.fillStyle = '#81D4FA';
    const dy = Math.sin(o.t * 2.2 + (PHASE[who] ?? 0)) * 3;
    pathEllipse(ctx, r * 0.82, -r * 0.34 + dy, 9, 14);
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.5; ctx.stroke();
  }

  drawEyes(ctx, who, c, expr, o.blink);

  // hidung segitiga kecil
  ctx.beginPath();
  ctx.moveTo(2, r * 0.2);
  ctx.lineTo(13, r * 0.33);
  ctx.lineTo(-7, r * 0.35);
  ctx.closePath();
  ctx.fillStyle = c.skinShade; ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.stroke();

  drawMouth(ctx, who, c, expr, o.mouth);

  if (who === 'pak') {
    // kumis putih di atas mulut, ikut bergerak sedikit saat bicara
    const my = r * 0.36 - o.mouth * 3;
    for (const side of [-1, 1]) {
      pathEllipse(ctx, side * 30, my, 36, 15, side * 0.28);
      fillStroke(ctx, '#FFFFFF', 5);
    }
  }

  drawHairFront(ctx, who, c, o, Math.sin(o.t * 1.9 + (PHASE[who] ?? 0) - 0.8) * 3);
  ctx.restore();
}

// ---------- API utama ----------
export function drawCharacter(ctx, who, opts = {}) {
  const c = CFG[who] ?? CFG.raka;
  const o = {
    t: Number.isFinite(opts.t) ? opts.t : 0,
    mouth: clamp01(opts.mouth ?? 0),
    blink: clamp01(opts.blink ?? 0),
    armL: Number.isFinite(opts.armL) ? opts.armL : 0,
    armR: Number.isFinite(opts.armR) ? opts.armR : 0,
    headTilt: Number.isFinite(opts.headTilt) ? opts.headTilt : 0,
    lean: Number.isFinite(opts.lean) ? opts.lean : 0,
    wet: clamp01(opts.wet ?? 0),
    spill: clamp01(opts.spill ?? 0),
    scale: Number.isFinite(opts.scale) && opts.scale > 0 ? opts.scale : 1,
  };
  const expr = EXPR_ALIAS[opts.expression] ?? 'netral';
  // Napas: siklus ~3.6 dtk, fase beda per karakter, amplitudo beberapa px.
  const breath = Math.sin((o.t * Math.PI * 2) / 3.6 + (PHASE[who] ?? 0));

  ctx.save();
  ctx.scale(o.scale, o.scale);
  // bayangan tanah lembut (tetap di kaki, tidak ikut lean)
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#000000';
  pathEllipse(ctx, 0, -6, c.halfBot + 34, 20);
  ctx.fill();
  ctx.restore();

  // Lean = condong ke depan (konvensi timeline): di tampang depan dibaca
  // sebagai badan sedikit memendek/menunduk dari titik kaki + tilt sangat
  // kecil, bukan miring samping penuh.
  ctx.translate(0, o.lean * 10);
  ctx.scale(1 + o.lean * 0.05, 1 - o.lean * 0.14);
  ctx.rotate(o.lean * 0.3);

  // leher (di belakang torso/kepala)
  roundedRectPath(ctx, -34, c.headY + c.headR * 0.62, 68, c.torsoTop - c.headY - c.headR * 0.62 + 46, 16);
  fillStroke(ctx, c.skinShade, 6);

  if (who === 'nara') { // hood di belakang bahu
    pathEllipse(ctx, 0, c.torsoTop + 6 + breath * 4, 104, 52);
    fillStroke(ctx, c.topShade, 7);
  }

  drawLegs(ctx, who, c);
  const lift = drawTorso(ctx, who, c, o, breath);
  drawHead(ctx, who, c, o, expr, breath);
  // lengan paling depan supaya menunjuk/melipat terbaca; bahu ikut napas
  const shoulderY = c.torsoTop + 44 + lift;
  drawArm(ctx, who, c, -1, o.armL, expr, shoulderY);
  drawArm(ctx, who, c, 1, o.armR, expr, shoulderY);

  ctx.restore();
}
