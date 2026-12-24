// effects.js — Versi A "Orang Sok Tahu yang Menyebalkan" (hook aman referensi Sai)
// Latar warung prosedural + prop per beat + hujan + endcard + vignette.
// Koordinat penuh 1080x1920, gaya flat outline #263238 konsisten template task-381.
// Semua deterministik dari t: pseudo-random ber-seed tetap (hash), tanpa acak/jam dinding,
// jadi seek(t) selalu menghasilkan frame yang sama persis.
//
// Safe-area template: atas y<336 & bawah y>1498 zona UI (dekorasi saja),
// counter pill x115-547 y360-470, caption box x106-874 y1205-1450,
// wajah Raka ~(330,700), Nara ~(740,710), Pak ~(540,620).
// Detail penting diletakkan menghindari zona itu; papan menu x>=640, y>=360.

const W = 1080, H = 1920;
const OUT = '#263238';
const FONT = '"Arial Rounded MT Bold", Arial, Helvetica, sans-serif';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ramp = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
const easeOutBack = (v) => {
  v = clamp01(v);
  const c = 1.70158, u = v - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};
// Hash deterministik 0..1 dari bilangan bulat (seed tetap).
const hash = (n) => {
  let x = (n * 2654435761) >>> 0;
  x ^= x >> 13; x = (x * 1274126177) >>> 0; x ^= x >> 16;
  return (x >>> 0) / 4294967296;
};
// Campur dua warna hex [r,g,b] -> string rgb.
const mix = (c1, c2, k) =>
  `rgb(${Math.round(lerp(c1[0], c2[0], k))},${Math.round(lerp(c1[1], c2[1], k))},${Math.round(lerp(c1[2], c2[2], k))})`;

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function shape(ctx, fill, lw = 6) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) { ctx.strokeStyle = OUT; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function line(ctx, x1, y1, x2, y2, color, lw) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
}
function circle(ctx, x, y, r, fill, lw = 6) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); shape(ctx, fill, lw);
}
function ellipse(ctx, x, y, rx, ry, fill, lw = 0, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); shape(ctx, fill, lw);
}
function text(ctx, str, x, y, size, color, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

// ---------------------------------------------------------------------------
// drawWarung — background warung detail (fallback / lapisan bawah tekstur aset)
// opts: { fanOn, fanSpeed 0..1, rain 0..1, mood }
// Sudut kipas diintegralkan dari profil kecepatan cerita (penuh -> melambat
// 23.2-24.4 -> mati -> menyala lagi 26.2-27.4) supaya bilah tidak pernah
// berputar mundur saat fanSpeed turun. fanSpeed hanya mengatur motion-blur.
// ---------------------------------------------------------------------------
function fanAngleAt(t) {
  const seg = (x) => 1.2 * (x * x * x - 0.5 * x * x * x * x); // integral ease 0..x
  let integral;
  if (t <= 23.2) integral = t;
  else if (t <= 24.4) { const u = t - 23.2; integral = 23.2 + u - seg(u / 1.2); }
  else if (t <= 26.2) integral = 23.8;
  else if (t <= 27.4) integral = 23.8 + seg((t - 26.2) / 1.2);
  else integral = t - 3.0;
  return integral * 22; // rad
}

export function drawWarung(ctx, t, opts = {}) {
  const rain = clamp01(opts.rain ?? 0);
  const mood = opts.mood || 'ceria';
  const fanSpeed = clamp01(opts.fanSpeed ?? (opts.fanOn === false ? 0 : 1));

  ctx.save();

  // --- Dinding slate berpanel ---
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, mood === 'gerah' ? '#455A54' : '#3D4F59');
  wall.addColorStop(0.55, '#33424B');
  wall.addColorStop(1, '#26333B');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
  // panel vertikal + tekstur titik halus (seed tetap)
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 4;
  for (let x = 90; x < W; x += 90) line(ctx, x, 300, x, 1500, 'rgba(0,0,0,0.20)', 4);
  line(ctx, 0, 1180, W, 1180, 'rgba(0,0,0,0.28)', 6); // garis wainscot
  for (let i = 0; i < 140; i++) {
    const x = hash(i * 3 + 1) * W, y = 320 + hash(i * 3 + 2) * 1160;
    ctx.fillStyle = `rgba(255,255,255,${0.03 + hash(i * 3 + 3) * 0.04})`;
    ctx.fillRect(x, y, 5, 5);
  }
  // bata aksen kiri-bawah & kanan (di luar wajah/caption)
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 3;
  for (let r = 0; r < 5; r++) {
    const y = 1240 + r * 52;
    line(ctx, 0, y, 100, y, 'rgba(255,255,255,0.05)', 3);
    line(ctx, 980, y, W, y, 'rgba(255,255,255,0.05)', 3);
  }

  // --- Jendela lengkung tengah-belakang: langit cerah -> mendung saat hujan ---
  drawWindow(ctx, t, rain);

  // --- Awning bergaris atas (zona UI atas, dekorasi) ---
  drawAwning(ctx);

  // --- Papan menu kanan-atas (x>=640, y>=360: aman dari counter & wajah) ---
  drawMenuBoard(ctx);

  // --- Jam dinding kiri (jarum bergerak halus dari t) ---
  drawClock(ctx, t);

  // --- Rak toples kiri sempit + tanaman gantung kanan ---
  drawJarShelf(ctx, 38, 672, 128, 3, 11);   // kiri, di samping wajah Raka
  drawHangingPlant(ctx, t, 1006, 300);

  // --- Lampu gantung hangat berayun sangat halus ---
  drawLamp(ctx, t, 84, 0.0);
  drawLamp(ctx, t, 540, 2.1);   // tengah, kap di atas zona counter pill
  drawLamp(ctx, t, 1002, 4.0);

  // --- Kipas dinding kanan (berputar / melambat mati setelah 23.2) ---
  const fanAngle = (opts.fanOn === false && opts.fanSpeed === undefined)
    ? 0.6 : fanAngleAt(t);
  drawFan(ctx, 958, 726, 82, fanAngle, fanSpeed);

  // --- Counter kayu + rak toples di atasnya (kanan) ---
  drawCounter(ctx);
  drawJarShelf(ctx, 862, 884, 186, 4, 41); // di atas counter, samping Nara

  // --- Tanaman pot kiri-bawah (di luar caption x>=106) ---
  drawPlant(ctx, t, 66, 1478, 1.0);

  // --- Lantai papan perspektif + stool (zona bawah, dekorasi) ---
  drawFloor(ctx);
  drawStool(ctx, 216, 1546);
  drawStool(ctx, 540, 1572);
  drawStool(ctx, 864, 1546);

  ctx.restore();
}

function drawAwning(ctx) {
  const stripeW = 90, top = -10, bottom = 252;
  for (let i = 0; i < W / stripeW; i++) {
    ctx.fillStyle = i % 2 ? '#FFF3E0' : '#009688';
    ctx.fillRect(i * stripeW, top, stripeW, bottom - top);
    // bayangan lipatan
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    ctx.fillRect(i * stripeW + stripeW - 14, top, 14, bottom - top);
  }
  // tepi scallop
  for (let i = 0; i < W / stripeW; i++) {
    ctx.beginPath();
    ctx.arc(i * stripeW + stripeW / 2, bottom, stripeW / 2, 0, Math.PI);
    shape(ctx, i % 2 ? '#FFF3E0' : '#009688', 6);
  }
  line(ctx, 0, bottom, W, bottom, OUT, 7);
  // bayangan awning ke dinding
  const sh = ctx.createLinearGradient(0, bottom, 0, bottom + 130);
  sh.addColorStop(0, 'rgba(0,0,0,0.30)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh; ctx.fillRect(0, bottom, W, 130);
}

function drawWindow(ctx, t, rain) {
  const x = 336, y = 372, w = 408, h = 512, arch = 120;
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + arch);
    ctx.quadraticCurveTo(x, y, x + w / 2, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + arch);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  };
  ctx.save();
  path(); ctx.clip();
  // langit: cerah biru -> mendung abu saat rain naik
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, mix([79, 195, 247], [84, 110, 122], rain));
  sky.addColorStop(1, mix([179, 229, 252], [120, 144, 156], rain));
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  // matahari memudar saat mendung
  if (rain < 0.9) {
    ctx.globalAlpha = 1 - rain;
    circle(ctx, x + w - 84, y + 96, 40, '#FFD54F', 5);
    ctx.globalAlpha = 1;
  }
  // awan melayang pelan, menggelap saat hujan
  const cloudCol = mix([255, 255, 255], [96, 125, 139], rain);
  for (let i = 0; i < 3; i++) {
    const cx = x + ((hash(i + 7) * w + t * (6 + i * 3)) % (w + 160)) - 80;
    const cy = y + 70 + i * 62;
    ctx.fillStyle = cloudCol;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-36, 8, 24], [8, -14, 26]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // atap tetangga + bukit jauh
  ctx.fillStyle = mix([0, 150, 136], [55, 71, 79], rain * 0.7);
  ctx.beginPath();
  ctx.moveTo(x, y + h - 120);
  ctx.quadraticCurveTo(x + w * 0.3, y + h - 190, x + w * 0.55, y + h - 130);
  ctx.quadraticCurveTo(x + w * 0.8, y + h - 180, x + w, y + h - 120);
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mix([230, 81, 0], [93, 64, 55], rain * 0.6);
  for (const [rx, ry, rw] of [[x + 26, y + h - 128, 118], [x + w - 150, y + h - 118, 124]]) {
    ctx.beginPath();
    ctx.moveTo(rx, ry); ctx.lineTo(rx + rw / 2, ry - 44); ctx.lineTo(rx + rw, ry);
    ctx.closePath(); shape(ctx, ctx.fillStyle, 5);
  }
  // garis hujan di kaca saat hujan
  if (rain > 0.02) {
    ctx.strokeStyle = `rgba(225,245,254,${0.55 * rain})`; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const gx = x + 16 + hash(i * 5 + 2) * (w - 32);
      const gy = y + 30 + ((hash(i * 5 + 3) * h + t * (260 + hash(i) * 160)) % (h - 40));
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 5, gy + 30); ctx.stroke();
    }
  }
  ctx.restore();
  // kusen + palang
  path(); shape(ctx, null, 12);
  line(ctx, x + w / 2, y + 8, x + w / 2, y + h, OUT, 8);
  line(ctx, x + 4, y + h * 0.52, x + w - 4, y + h * 0.52, OUT, 8);
  rr(ctx, x - 16, y + h, w + 32, 26, 10); shape(ctx, '#6D4C41', 6); // ambang
}

function drawMenuBoard(ctx) {
  const x = 644, y = 364, w = 388, h = 196;
  rr(ctx, x, y, w, h, 18); shape(ctx, '#263238', 7);
  rr(ctx, x + 12, y + 12, w - 24, h - 24, 12);
  ctx.strokeStyle = '#FFC400'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, '— MENU —', x + w / 2, y + 38, 36, '#FFC400');
  const items = ['KOPI  5RB', 'TEH', 'ROTI BAKAR', 'MIE GORENG'];
  items.forEach((s, i) => {
    const iy = y + 82 + i * 30;
    text(ctx, s, x + 34, iy, 30, '#FFF8E1', 'left', 700);
    // titik-titik harga
    ctx.fillStyle = 'rgba(255,248,225,0.45)';
    for (let d = 0; d < 4; d++) ctx.fillRect(x + w - 92 + d * 16, iy + 8, 7, 4);
  });
  // paku gantung
  circle(ctx, x + 26, y + 4, 7, '#B0BEC5', 4);
  circle(ctx, x + w - 26, y + 4, 7, '#B0BEC5', 4);
}

function drawClock(ctx, t) {
  const x = 96, y = 556, r = 58;
  circle(ctx, x, y, r, '#FFF8E1', 8);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx, x + Math.sin(a) * (r - (big ? 16 : 11)), y - Math.cos(a) * (r - (big ? 16 : 11)),
      x + Math.sin(a) * (r - 6), y - Math.cos(a) * (r - 6), OUT, big ? 6 : 3);
  }
  // jam ~09:05 + waktu video berjalan (jarum menit terasa hidup, deterministik)
  const mins = 5 + t * 0.6, hrs = 9 + mins / 60;
  const ha = (hrs / 12) * Math.PI * 2, ma = (mins / 60) * Math.PI * 2;
  line(ctx, x, y, x + Math.sin(ha) * r * 0.52, y - Math.cos(ha) * r * 0.52, OUT, 9);
  line(ctx, x, y, x + Math.sin(ma) * r * 0.78, y - Math.cos(ma) * r * 0.78, '#E65100', 6);
  circle(ctx, x, y, 7, OUT, 0);
}

function drawJarShelf(ctx, x, y, w, count, seed) {
  const cols = ['#FF8A65', '#FFD54F', '#81C784', '#64B5F6', '#BA68C8', '#F06292'];
  const jw = Math.min(52, (w - (count - 1) * 8) / count), jh = 76;
  for (let i = 0; i < count; i++) {
    const jx = x + i * (jw + 8), jy = y - jh;
    rr(ctx, jx, jy, jw, jh, 12); shape(ctx, 'rgba(224,242,241,0.85)', 5); // kaca
    const fillH = jh * (0.45 + hash(seed + i) * 0.4);
    rr(ctx, jx + 5, jy + jh - fillH, jw - 10, fillH - 5, 8);
    shape(ctx, cols[(seed + i) % cols.length], 0);
    // isi permen: titik-titik
    for (let d = 0; d < 6; d++) {
      circle(ctx, jx + 10 + hash(seed * 9 + i * 13 + d) * (jw - 20),
        jy + jh - 12 - hash(seed * 7 + i * 17 + d) * (fillH - 22), 5,
        cols[(seed + i + d + 2) % cols.length], 0);
    }
    rr(ctx, jx - 2, jy - 14, jw + 4, 18, 7); shape(ctx, '#E65100', 5); // tutup
    line(ctx, jx + 9, jy + 12, jx + 9, jy + jh - 16, 'rgba(255,255,255,0.75)', 5); // kilau kaca
  }
  rr(ctx, x - 10, y, w + 20, 16, 6); shape(ctx, '#6D4C41', 6); // papan rak
}

function drawLamp(ctx, t, x, phase) {
  const sway = Math.sin(t * 0.9 + phase) * 0.035; // ayun sangat halus
  const topY = 236, len = x === 540 ? 92 : 150;
  ctx.save();
  ctx.translate(x, topY); ctx.rotate(sway);
  line(ctx, 0, 0, 0, len, OUT, 6);
  // glow hangat
  const glow = ctx.createRadialGradient(0, len + 46, 6, 0, len + 46, 190);
  glow.addColorStop(0, 'rgba(255,193,7,0.34)');
  glow.addColorStop(1, 'rgba(255,193,7,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, len + 46, 190, 0, Math.PI * 2); ctx.fill();
  // kap lampu
  ctx.beginPath();
  ctx.moveTo(-58, len + 52); ctx.lineTo(-26, len); ctx.lineTo(26, len); ctx.lineTo(58, len + 52);
  ctx.closePath(); shape(ctx, '#E65100', 6);
  circle(ctx, 0, len + 58, 19, '#FFE082', 5); // bohlam
  ctx.restore();
}

// Kipas hidup di atas aset background resmi (agar gag kipas mati 23.2 tidak
// hilang saat background-warung-1080x1920.png terpasang menggantikan fallback).
export function drawFanOverlay(ctx, t, fanSpeed = 1) {
  ctx.save();
  drawFan(ctx, 958, 726, 82, fanAngleAt(t), clamp01(fanSpeed));
  ctx.restore();
}

function drawFan(ctx, x, y, r, angle, speed) {
  // dudukan dinding
  line(ctx, x + r * 0.55, y - r * 0.7, x + r + 26, y - r - 26, OUT, 12);
  circle(ctx, x, y, r + 12, 'rgba(236,239,241,0.16)', 7); // sangkar luar
  // bilah (3) + bayangan blur saat kencang
  for (const [off, alpha] of [[-0.5, 0.25 * speed], [0, 1]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle + off * speed);
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.rotate((i / 3) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.quadraticCurveTo(r * 0.55, -r * 0.52, r * 0.92, -r * 0.18);
      ctx.quadraticCurveTo(r * 0.7, r * 0.3, 12, r * 0.2);
      ctx.closePath(); shape(ctx, '#90A4AE', 5);
      ctx.restore();
    }
    ctx.restore();
  }
  // jari-jari sangkar
  ctx.strokeStyle = 'rgba(38,50,56,0.55)'; ctx.lineWidth = 3;
  for (const rr2 of [r * 0.45, r * 0.75, r + 12]) {
    ctx.beginPath(); ctx.arc(x, y, rr2, 0, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    line(ctx, x, y, x + Math.cos(a) * (r + 12), y + Math.sin(a) * (r + 12),
      'rgba(38,50,56,0.4)', 3);
  }
  circle(ctx, x, y, 20, '#546E7A', 6);
  circle(ctx, x, y, 7, '#FFC400', 4);
}

function drawCounter(ctx) {
  // badan counter kayu (caption menimpa tengahnya, sisi tetap terbaca)
  ctx.fillStyle = '#795548'; ctx.fillRect(0, 1052, W, 448);
  for (let x = 0; x < W; x += 108) {
    ctx.fillStyle = (x / 108) % 2 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(x, 1052, 108, 448);
    line(ctx, x, 1052, x, 1500, 'rgba(38,50,56,0.5)', 4);
  }
  // serat kayu
  ctx.strokeStyle = 'rgba(62,39,35,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 22; i++) {
    const y = 1090 + hash(i * 3 + 5) * 380, x = hash(i * 3 + 6) * (W - 220);
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 90, y + (hash(i) - 0.5) * 16, x + 190, y); ctx.stroke();
  }
  // papan atas counter (permukaan meja)
  rr(ctx, -8, 1006, W + 16, 58, 14); shape(ctx, '#8D6E63', 7);
  line(ctx, 0, 1032, W, 1032, 'rgba(255,255,255,0.20)', 5);
  // strip kuning aksen di bawah papan
  ctx.fillStyle = '#FFC400'; ctx.fillRect(0, 1064, W, 12);
  line(ctx, 0, 1076, W, 1076, OUT, 4);
}

function drawPlant(ctx, t, x, baseY, s) {
  ctx.save(); ctx.translate(x, baseY); ctx.scale(s, s);
  const sway = Math.sin(t * 1.3) * 3;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    const len = 120 + hash(i + 3) * 60;
    const ex = Math.cos(a) * len + sway, ey = -118 + Math.sin(a) * len * 0.8;
    ctx.beginPath(); ctx.moveTo(0, -118);
    ctx.quadraticCurveTo(Math.cos(a) * len * 0.5, -118 + Math.sin(a) * len * 0.45, ex, ey);
    ctx.strokeStyle = i % 2 ? '#2E7D32' : '#43A047'; ctx.lineWidth = 15;
    ctx.lineCap = 'round'; ctx.stroke();
    ellipse(ctx, ex, ey, 26, 13, i % 2 ? '#43A047' : '#66BB6A', 4, a);
  }
  ctx.beginPath(); // pot
  ctx.moveTo(-52, -118); ctx.lineTo(52, -118); ctx.lineTo(38, 0); ctx.lineTo(-38, 0);
  ctx.closePath(); shape(ctx, '#BF360C', 6);
  rr(ctx, -58, -140, 116, 30, 10); shape(ctx, '#E65100', 6);
  ctx.restore();
}

function drawHangingPlant(ctx, t, x, topY) {
  const sway = Math.sin(t * 0.8 + 1.7) * 4;
  line(ctx, x, topY - 60, x + sway, topY + 26, OUT, 5);
  ctx.save(); ctx.translate(x + sway, topY + 26);
  for (let i = 0; i < 6; i++) {
    const dx = (i - 2.5) * 22, len = 90 + hash(i + 21) * 90;
    ctx.beginPath(); ctx.moveTo(dx * 0.4, 8);
    ctx.quadraticCurveTo(dx, len * 0.55, dx + Math.sin(t + i) * 4, len);
    ctx.strokeStyle = '#2E7D32'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
    for (let j = 1; j <= 3; j++) {
      ellipse(ctx, dx + (j % 2 ? 13 : -13), (len / 3.4) * j, 16, 9,
        j % 2 ? '#66BB6A' : '#43A047', 3, j % 2 ? 0.6 : -0.6);
    }
  }
  ctx.beginPath();
  ctx.moveTo(-46, -16); ctx.lineTo(46, -16); ctx.lineTo(32, 34); ctx.lineTo(-32, 34);
  ctx.closePath(); shape(ctx, '#00897B', 6);
  ctx.restore();
}

function drawFloor(ctx) {
  const top = 1500;
  const g = ctx.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, '#4E342E'); g.addColorStop(1, '#2A1B16');
  ctx.fillStyle = g; ctx.fillRect(0, top, W, H - top);
  // papan perspektif: garis menyebar dari titik hilang tengah
  for (let i = -6; i <= 6; i++) {
    line(ctx, 540 + i * 62, top, 540 + i * 190, H, 'rgba(0,0,0,0.45)', 6);
  }
  for (let i = 0; i < 5; i++) {
    const y = top + Math.pow(i / 4, 1.6) * (H - top);
    line(ctx, 0, y, W, y, 'rgba(0,0,0,0.4)', 5);
  }
  line(ctx, 0, top, W, top, OUT, 8);
}

function drawStool(ctx, x, y) {
  ellipse(ctx, x, y + 196, 96, 18, 'rgba(0,0,0,0.35)', 0);
  line(ctx, x - 62, y + 26, x - 80, y + 192, '#4E342E', 20);
  line(ctx, x + 62, y + 26, x + 80, y + 192, '#4E342E', 20);
  line(ctx, x - 74, y + 132, x + 74, y + 132, '#4E342E', 14);
  ellipse(ctx, x, y, 104, 34, '#A1887F', 7);
  ellipse(ctx, x, y - 8, 104, 34, '#BCAAA4', 7);
}

// ---------------------------------------------------------------------------
// drawProps — prop per beat mengikuti naskah (t menentukan, sceneId cadangan)
// ---------------------------------------------------------------------------
export function drawProps(ctx, t, sceneId) {
  if (sceneId === 'endcard' && t < 56) return;
  ctx.save();
  drawRouter(ctx, t);
  drawMoney(ctx, t);
  drawCoffeeSpill(ctx, t);          // noda + cipratan di bawah gelas
  // gelas Raka & Nara (terangkat denting 55.5-56)
  const toast = ease(ramp(t, 55.5, 55.85)) * (1 - 0.55 * ease(ramp(t, 57.5, 58.5)));
  const shake = t >= 10 && t < 15.7
    ? Math.sin(t * 34) * (2 + 7 * ramp(t, 10, 15.7)) : 0;
  const tip = t >= 15.7 && t < 17.4
    ? Math.sin(ramp(t, 15.7, 17.4) * Math.PI) * 0.5 : 0; // gelas miring lalu tegak lagi
  const rakaGlass = {
    x: lerp(330, 472, toast) + shake,
    y: lerp(1006, 902, toast) - (t >= 15.7 && t < 16.1 ? Math.sin(ramp(t, 15.7, 16.1) * Math.PI) * 16 : 0),
    tilt: tip + shake * 0.006,
  };
  const naraGlass = { x: lerp(745, 608, toast), y: lerp(1006, 902, toast), tilt: -tip * 0.2 };
  drawGlass(ctx, rakaGlass.x, rakaGlass.y, rakaGlass.tilt, '#4E2600');
  drawGlass(ctx, naraGlass.x, naraGlass.y, naraGlass.tilt, '#6D3B00');
  // uap kopi melengkung halus (berkurang sesaat setelah tumpah)
  const steamK = 1 - 0.6 * ease(ramp(t, 15.7, 16.2)) * (1 - ramp(t, 19, 24));
  drawSteam(ctx, t, rakaGlass.x, rakaGlass.y - 118, steamK);
  drawSteam(ctx, t + 2.4, naraGlass.x, naraGlass.y - 118, 0.9);
  // bintang denting saat gelas bertemu
  if (t >= 55.7 && t < 56.6) {
    const k = 1 - ramp(t, 55.7, 56.6);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.5;
      const d = 34 + ramp(t, 55.7, 56.6) * 58;
      drawSparkle(ctx, 540 + Math.cos(a) * d, 852 + Math.sin(a) * d * 0.8,
        12 + 12 * k, `rgba(255,196,0,${k})`);
    }
    drawSparkle(ctx, 540, 838, 26 * k + 6, `rgba(255,241,118,${k})`);
  }
  drawRoofDrip(ctx, t);             // tetes atap tepat di atas Raka
  ctx.restore();
}

function drawGlass(ctx, x, baseY, tilt, coffee) {
  ctx.save(); ctx.translate(x, baseY); ctx.rotate(tilt);
  ellipse(ctx, 0, 4, 56, 12, 'rgba(0,0,0,0.28)', 0); // bayangan di counter
  // badan gelas
  ctx.beginPath();
  ctx.moveTo(-44, -112); ctx.lineTo(44, -112); ctx.lineTo(34, 0); ctx.lineTo(-34, 0);
  ctx.closePath(); shape(ctx, 'rgba(224,242,241,0.55)', 6);
  // kopi di dalam
  ctx.beginPath();
  ctx.moveTo(-40, -88); ctx.lineTo(40, -88); ctx.lineTo(32, -4); ctx.lineTo(-32, -4);
  ctx.closePath(); shape(ctx, coffee, 0);
  ellipse(ctx, 0, -88, 40, 10, '#8D5524', 4);       // permukaan kopi
  ellipse(ctx, -12, -90, 15, 4, 'rgba(255,224,178,0.8)', 0);
  line(ctx, -30, -102, -24, -18, 'rgba(255,255,255,0.8)', 7); // kilau kaca
  // sendok (gag aduk 10-15.7 terlihat dari sendok miring)
  line(ctx, 16, -92, 52, -158, '#B0BEC5', 9);
  ellipse(ctx, 56, -164, 11, 15, '#CFD8DC', 4, 0.6);
  ctx.restore();
}

function drawSteam(ctx, t, x, y, k) {
  if (k <= 0.02) return;
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${0.55 * k})`;
  ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const ph = t * 1.7 + i * 2.2;
    const sx = x + (i ? 20 : -20);
    ctx.beginPath(); ctx.moveTo(sx, y);
    ctx.bezierCurveTo(
      sx + Math.sin(ph) * 22, y - 42,
      sx - Math.sin(ph + 1.2) * 24, y - 84,
      sx + Math.sin(ph + 2.4) * 16, y - 126);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCoffeeSpill(ctx, t) {
  if (t < 15.7) return;
  // noda membesar 15.7-16.4, dilap mengecil 16.7-19, sisa samar sesudahnya
  const grow = ease(ramp(t, 15.7, 16.4));
  const wipe = ease(ramp(t, 16.7, 19));
  const k = grow * (1 - 0.82 * wipe);
  if (k > 0.02) {
    ellipse(ctx, 392, 1018, 118 * k, 24 * k, 'rgba(62,32,4,0.85)', 0);
    ellipse(ctx, 330, 1008, 66 * k, 15 * k, 'rgba(78,38,0,0.9)', 0);
    ellipse(ctx, 470, 1030, 40 * k, 10 * k, 'rgba(62,32,4,0.7)', 0);
    // tetesan menetes dari tepi counter
    if (t < 19) {
      const dripY = 1036 + ((t * 130) % 90);
      ellipse(ctx, 448, dripY, 7, 11, 'rgba(62,32,4,0.85)', 0);
    }
  }
  // cipratan terbang sesaat saat tumpah 15.7-16.5
  if (t < 16.5) {
    const p = ramp(t, 15.7, 16.5);
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI * (0.15 + hash(i * 7 + 1) * 0.7);
      const v = 190 + hash(i * 7 + 2) * 240;
      const dx = Math.cos(a) * v * p, dy = Math.sin(a) * v * p + 420 * p * p;
      circle(ctx, 330 + dx, 940 + dy, 5 + hash(i * 7 + 3) * 7,
        `rgba(78,38,0,${1 - p * 0.6})`, 0);
    }
  }
}

function drawRouter(ctx, t) {
  const x = 44, y = 906, w = 148, h = 62;
  const unplugged = ease(ramp(t, 20.7, 21.1)) * (1 - ease(ramp(t, 25.9, 26.5)));
  // antena
  line(ctx, x + 26, y + 6, x + 6, y - 74, OUT, 10);
  line(ctx, x + w - 26, y + 6, x + w - 2, y - 80, OUT, 10);
  circle(ctx, x + 6, y - 76, 8, OUT, 0);
  circle(ctx, x + w - 2, y - 82, 8, OUT, 0);
  // badan router
  rr(ctx, x, y, w, h, 14); shape(ctx, '#ECEFF1', 6);
  rr(ctx, x, y, w, 20, 10); shape(ctx, '#B0BEC5', 0);
  // LED: hijau berkedip saat tersambung, merah/mati saat kabel tercabut
  const on = unplugged < 0.5;
  const blink = Math.sin(t * 6) > -0.2;
  circle(ctx, x + 28, y + 42, 8, on ? '#00C853' : '#B71C1C', 3);
  circle(ctx, x + 56, y + 42, 8, on && blink ? '#00C853' : '#78909C', 3);
  circle(ctx, x + 84, y + 42, 8, on ? '#FFC400' : '#78909C', 3);
  // gelombang Wi-Fi (hilang saat tercabut)
  if (on) {
    ctx.strokeStyle = 'rgba(0,150,136,0.9)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const r = 22 + i * 20, a = 0.55 + 0.45 * Math.sin(t * 3.2 - i * 0.9);
      ctx.globalAlpha = clamp01(a);
      ctx.beginPath(); ctx.arc(x + w / 2, y - 26, r, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    circle(ctx, x + w / 2, y - 26, 7, '#009688', 0);
  }
  // stopkontak dinding di bawah router
  const sx = 118, sy = 1068;
  rr(ctx, sx - 34, sy - 44, 68, 88, 12); shape(ctx, '#FFF8E1', 6);
  circle(ctx, sx - 13, sy - 12, 6, OUT, 0);
  circle(ctx, sx + 13, sy - 12, 6, OUT, 0);
  rr(ctx, sx - 16, sy + 12, 32, 18, 6); shape(ctx, '#FFE082', 4);
  // steker + kabel: tersambung <-> tercabut menggantung berayun 20.7-25.9
  const sway = Math.sin(t * 2.6) * 16 * unplugged;
  const plugX = lerp(sx, sx + 118 + sway, unplugged);
  const plugY = lerp(sy - 12, sy + 96, unplugged);
  ctx.beginPath();
  ctx.moveTo(x + w - 18, y + h - 8);
  ctx.bezierCurveTo(x + w + 44, y + h + 66,
    plugX + 66, plugY - 66 + unplugged * 40, plugX + 20, plugY - 6);
  ctx.strokeStyle = OUT; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
  ctx.save(); ctx.translate(plugX, plugY); ctx.rotate(unplugged * (0.9 + Math.sin(t * 2.6) * 0.14));
  if (unplugged < 0.98) { // kaki steker terlihat saat tercabut
    line(ctx, -13, -6, -13, -30, '#90A4AE', 7);
    line(ctx, 13, -6, 13, -30, '#90A4AE', 7);
  }
  rr(ctx, -24, -8, 48, 44, 10); shape(ctx, '#37474F', 5);
  circle(ctx, 0, 14, 7, '#FFC400', 3);
  ctx.restore();
  // kilat kecil saat dicabut / disambung lagi
  for (const t0 of [20.7, 26.5]) {
    if (t >= t0 && t < t0 + 0.45) {
      const k = 1 - ramp(t, t0, t0 + 0.45);
      drawSparkle(ctx, sx, sy - 30, 30 * k + 8, `rgba(255,235,59,${k})`);
    }
  }
}

function drawMoney(ctx, t) {
  if (t < 50.8) return;
  const pop = easeOutBack(ramp(t, 50.8, 51.25));
  ctx.save(); ctx.translate(540, 1108); ctx.scale(pop, pop);
  ellipse(ctx, 0, 34, 150, 16, 'rgba(0,0,0,0.28)', 0);
  const bills = [[-0.32, -58, 6], [0.05, 0, -4], [0.36, 58, 10]];
  for (const [rot, dx, dy] of bills) {
    ctx.save(); ctx.translate(dx, dy); ctx.rotate(rot);
    rr(ctx, -104, -46, 208, 92, 12); shape(ctx, '#66BB6A', 6);
    rr(ctx, -88, -32, 176, 64, 9);
    ctx.strokeStyle = '#2E7D32'; ctx.lineWidth = 4; ctx.stroke();
    circle(ctx, 0, 0, 27, '#A5D6A7', 4);
    text(ctx, 'Rp', 0, 2, 34, '#1B5E20');
    circle(ctx, -70, 0, 13, '#A5D6A7', 3);
    circle(ctx, 70, 0, 13, '#A5D6A7', 3);
    ctx.restore();
  }
  ctx.restore();
}

function drawRoofDrip(ctx, t) {
  // tetes dari atap tepat di atas kepala Raka (x330): deras 30.8, mereda 45-50.8
  const k = ease(ramp(t, 30.8, 31.4)) * (1 - 0.55 * ease(ramp(t, 45, 47)))
    * (1 - ease(ramp(t, 47, 50.8)));
  if (k <= 0.02) return;
  ctx.save(); ctx.globalAlpha = clamp01(k + 0.15);
  // noda lembap + retak kecil di plafon (muncul di bawah counter pill)
  ellipse(ctx, 330, 484, 52, 13, 'rgba(38,50,56,0.35)', 0);
  line(ctx, 292, 480, 322, 490, 'rgba(38,50,56,0.6)', 4);
  line(ctx, 322, 490, 356, 482, 'rgba(38,50,56,0.6)', 4);
  const streams = [[318, 0], [330, 0.37], [343, 0.71]];
  for (const [sx, off] of streams) {
    const period = 0.62;
    const ph = ((t / period + off) % 1 + 1) % 1;
    if (ph < 0.72) { // jatuh makin cepat ke kepala (y~552)
      const p = ph / 0.72;
      const y = lerp(492, 548, p * p);
      ellipse(ctx, sx, y, 6, 11 + p * 7, 'rgba(129,212,250,0.95)', 3);
    } else {         // cipratan di kepala
      const p = (ph - 0.72) / 0.28;
      ctx.strokeStyle = `rgba(129,212,250,${1 - p})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const a = Math.PI * (0.15 + i * 0.23);
        const d = 12 + p * 34;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * d * 0.55, 554 - Math.sin(a) * d * 0.4);
        ctx.lineTo(sx + Math.cos(a) * d, 554 - Math.sin(a) * d * 0.75);
        ctx.stroke();
      }
      ellipse(ctx, sx, 556, 16 + p * 22, 6, `rgba(129,212,250,${0.7 * (1 - p)})`, 0);
    }
  }
  ctx.restore();
}

function drawSparkle(ctx, x, y, r, color) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// drawRain — garis hujan miring + cipratan lantai, intensity 0..1
// ---------------------------------------------------------------------------
export function drawRain(ctx, t, intensity) {
  const k = clamp01(intensity ?? 0);
  if (k <= 0.01) return;
  ctx.save();
  const count = Math.round(150 * k);
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const speed = 1250 + hash(i * 11 + 1) * 650;
    const len = 44 + hash(i * 11 + 2) * 46;
    const x0 = hash(i * 11 + 3) * (W + 260) - 130;
    const y = ((hash(i * 11 + 4) * (H + 200) + t * speed) % (H + 200)) - 100;
    const x = x0 - y * 0.14; // miring konsisten arah angin
    ctx.strokeStyle = `rgba(179,229,252,${0.28 + hash(i * 11 + 5) * 0.4})`;
    ctx.lineWidth = 3 + hash(i * 11 + 6) * 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * 0.14, y + len); ctx.stroke();
  }
  // cipratan di counter & lantai
  const splashes = Math.round(34 * k);
  for (let i = 0; i < splashes; i++) {
    const onCounter = i % 3 === 0;
    const x = 30 + hash(i * 13 + 1) * (W - 60);
    const y = onCounter ? 1014 + hash(i * 13 + 2) * 34 : 1520 + hash(i * 13 + 2) * 330;
    const ph = ((t * (2.2 + hash(i * 13 + 3)) + hash(i * 13 + 4)) % 1 + 1) % 1;
    ctx.strokeStyle = `rgba(179,229,252,${0.75 * (1 - ph)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, y, 6 + ph * 26, 2.5 + ph * 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (ph < 0.4) circle(ctx, x, y - 8 - ph * 26, 4, 'rgba(179,229,252,0.9)', 0);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// drawEndcard — 56-59: panel tengah, 1 CTA pill kuning, semua di atas y1498
// ---------------------------------------------------------------------------
export function drawEndcard(ctx, t) {
  const local = t >= 56 ? t - 56 : Math.max(0, t);
  const pop = Math.min(1.02, easeOutBack(ramp(local, 0, 0.3))); // clamp overshoot: panel tidak masuk kolom tombol
  const cx = 540, cy = 848;
  ctx.save();
  // redupkan latar sedikit agar teks pop (karakter tetap terlihat di tepi)
  ctx.fillStyle = `rgba(16,24,28,${0.38 * ease(ramp(local, 0, 0.3))})`;
  ctx.fillRect(0, 0, W, H);
  ctx.translate(cx, cy); ctx.scale(pop, pop);
  // panel gelap membulat (lebar 700, pop maks 1.02: tepi kanan 540+357=897 < 902)
  rr(ctx, -350, -252, 700, 504, 44); shape(ctx, 'rgba(27,38,44,0.96)', 8);
  rr(ctx, -326, -228, 652, 456, 34);
  ctx.strokeStyle = 'rgba(255,196,0,0.65)'; ctx.lineWidth = 4; ctx.stroke();
  // hiasan bintang kecil
  drawSparkle(ctx, -292, -168, 24, '#FFC400');
  drawSparkle(ctx, 292, -168, 24, '#FFC400');
  drawSparkle(ctx, 0, -196, 17, '#FFF176');
  text(ctx, 'Pernah ketemu', 0, -118, 68, '#FFFFFF');
  text(ctx, 'orang kayak Raka?', 0, -30, 68, '#FFC400');
  // pill CTA satu-satunya (denyut halus, pop masuk)
  const pulse = 1 + Math.sin(Math.max(0, local - 0.3) * 4.2) * 0.025 * ramp(local, 0.3, 0.7);
  ctx.save(); ctx.translate(0, 118); ctx.scale(pulse, pulse);
  rr(ctx, -262, -58, 524, 116, 58); shape(ctx, '#FFC400', 7);
  text(ctx, 'KOMEN DI BAWAH', 0, 4, 54, '#212121');
  ctx.restore();
  // panah kecil ke bawah di bawah pill (masih jauh di atas y1498)
  const bob = Math.sin(local * 4.2) * 7;
  ctx.beginPath();
  ctx.moveTo(-30, 208 + bob); ctx.lineTo(30, 208 + bob); ctx.lineTo(0, 244 + bob);
  ctx.closePath(); shape(ctx, '#FFFFFF', 5);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// drawVignette — vignette + tint halus per mood
// ---------------------------------------------------------------------------
const MOOD_TINT = {
  ceria: 'rgba(255,183,77,0.05)',
  gerah: 'rgba(255,112,67,0.11)',
  hujan: 'rgba(84,110,122,0.14)',
  diam: 'rgba(38,50,56,0.20)',
  hangat: 'rgba(255,167,38,0.09)',
};
const _vignetteCache = {};
export function drawVignette(ctx, t, mood) {
  let c = _vignetteCache[mood];
  if (!c) {
    c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const tint = MOOD_TINT[mood] || MOOD_TINT.ceria;
    x.fillStyle = tint; x.fillRect(0, 0, W, H);
    const strength = mood === 'diam' ? 0.46 : mood === 'hujan' ? 0.4 : 0.32;
    const g = x.createRadialGradient(540, 900, 420, 540, 960, 1240);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.72, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(10,16,20,${strength})`);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    _vignetteCache[mood] = c;
  }
  ctx.drawImage(c, 0, 0);
}
