// Klip Tes Smooth Jam Dua — Versi A. Puppet lukisan master template:
// layer bg bersih + siluet fade + patch karakter/kepala bertekstur asli,
// overlay wajah/keringat/caption. Semua koordinat ruang 1080x1920.
import { createCanvas } from '@napi-rs/canvas';
import { stateAt } from './timeline.js';
import { COORDS } from './coords.js';

const W = 1080, H = 1920;
const clamp01 = v => Math.max(0, Math.min(1, v));

// debu deterministik
const DUST = Array.from({ length: 42 }, (_, i) => {
  const r = n => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
  return { x: 120 + r(1) * 620, y: 620 + r(2) * 760, s: 1 + r(3) * 2.6, p: r(4) * 6.28, v: 4 + r(5) * 9 };
});

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function ellipse(ctx, cx, cy, rx, ry) { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); }

// ---- Kelopak A6 (helper1d): sprite offscreen per mata, dibuat sekali ----
// Gradasi samakan kulit tetangga + detail high-pass crop antara-mata
// kepala-patch (188,292)-(232,336) + alpha falloff anisotropik lebar,
// pengganti gradient flat tepi keras yang terbaca stiker.
const lidSprites = new Map();
function lidSprite(eye, kepala, outerDir) {
  const key = eye.cx;
  if (lidSprites.has(key)) return lidSprites.get(key);
  const w = Math.round(eye.rx * 2 * 1.30), h = Math.round(eye.ry * 2 * 1.30);
  // tekstur: crop antara-mata, mata kanan mirror horizontal
  const src = createCanvas(w, h), sctx = src.getContext('2d');
  if (kepala) {
    if (outerDir > 0) { sctx.translate(w, 0); sctx.scale(-1, 1); }
    sctx.drawImage(kepala, 188, 292, 44, 44, 0, 0, w, h);
  }
  const sd = sctx.getImageData(0, 0, w, h).data;
  let gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) gray[i] = 0.299 * sd[i * 4] + 0.587 * sd[i * 4 + 1] + 0.114 * sd[i * 4 + 2];
  // blur ~Gaussian radius 6: box blur radius 6 x3 (separable, tepi clamp)
  const boxBlur = (a) => {
    const r = 6, tmp = new Float32Array(w * h), out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0; for (let k = -r; k <= r; k++) s += a[y * w + Math.max(0, Math.min(w - 1, x + k))];
      tmp[y * w + x] = s / (2 * r + 1);
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0; for (let k = -r; k <= r; k++) s += tmp[Math.max(0, Math.min(h - 1, y + k)) * w + x];
      out[y * w + x] = s / (2 * r + 1);
    }
    return out;
  };
  const blur = boxBlur(boxBlur(boxBlur(gray)));
  const top = [198, 130, 86], mid = [228, 158, 108], bot = [245, 194, 150];
  const lerp3 = (a, b, f) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * f);
  const cv = createCanvas(w, h), cctx = cv.getContext('2d');
  const img = cctx.createImageData(w, h), px = img.data;
  for (let y = 0; y < h; y++) {
    const fy = y / (h - 1);
    const base = fy < 0.5 ? lerp3(top, mid, fy * 2) : lerp3(mid, bot, (fy - 0.5) * 2);
    for (let x = 0; x < w; x++) {
      const fx = x / (w - 1);
      const of = outerDir < 0 ? 1 - fx : fx; // 0 sisi hidung, 1 sisi pelipis
      const hm = 1.02 - 0.50 * of ** 3;
      const detail = kepala ? (gray[y * w + x] - blur[y * w + x]) * 2.0 : 0;
      const dx = (fx - 0.5) * 2, dy = (fy - 0.5) * 2;
      const rn = Math.sqrt((dx * 0.92) ** 2 + (dy * 1.05) ** 2);
      let a = clamp01((1.02 - rn) / 0.38); a = a * a * (3 - 2 * a);
      const i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) px[i + c] = Math.max(0, Math.min(255, base[c] * hm + detail));
      px[i + 3] = 255 * 0.99 * a;
    }
  }
  cctx.putImageData(img, 0, 0);
  // lipatan kelopak samar + garis bawah mata (terbakar di sprite;
  // garis bulu mata digambar dinamis mengikuti tepi lidH)
  cctx.strokeStyle = 'rgba(110,64,36,0.22)'; cctx.lineWidth = 3; cctx.lineCap = 'round';
  cctx.beginPath();
  cctx.ellipse(w / 2, h * 0.54, w * 0.30, h * 0.20, 0, Math.PI * (25 / 180), Math.PI * (155 / 180));
  cctx.stroke();
  cctx.strokeStyle = 'rgba(130,84,52,0.27)';
  cctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const f = i / 40, x = w * 0.24 + f * w * 0.52, y = h * 0.66 + Math.sin(f * Math.PI) * eye.ry * 0.16;
    i ? cctx.lineTo(x, y) : cctx.moveTo(x, y);
  }
  cctx.stroke();
  const sprite = { cv, w, h };
  lidSprites.set(key, sprite);
  return sprite;
}

function drawEye(ctx, eye, st, kepala, outerDir) {
  const open = clamp01(st.eyeOpen);
  // pupil mengecil: lukis ulang putih mata lembut + pupil titik
  if (st.pupilScale < 0.97 && open > 0.25) {
    ctx.save();
    ctx.shadowColor = 'rgba(190,130,84,0.9)'; ctx.shadowBlur = 10;
    ctx.fillStyle = 'rgba(206,148,102,0.96)';
    ellipse(ctx, eye.cx, eye.cy, eye.rx * 1.04, eye.ry * 1.04); ctx.fill();
    ctx.restore();
    ctx.save();
    ellipse(ctx, eye.cx, eye.cy, eye.rx * 0.90, eye.ry * 0.92); ctx.clip();
    const g = ctx.createLinearGradient(eye.cx, eye.cy - eye.ry, eye.cx, eye.cy + eye.ry);
    g.addColorStop(0, 'rgba(182,160,132,1)'); g.addColorStop(0.35, 'rgba(210,196,172,1)');
    g.addColorStop(1, 'rgba(172,148,118,1)');
    ctx.fillStyle = g; ctx.fillRect(eye.cx - eye.rx * 1.2, eye.cy - eye.ry * 1.2, eye.rx * 2.4, eye.ry * 2.4);
    const pr = Math.max(4.5, eye.pupilR * (0.35 + 0.65 * st.pupilScale));
    // pupilCx/Cy = posisi lukisan master (menatap HP = pupilDx -10, Dy +10)
    const px = Math.max(eye.cx - eye.rx * 0.35, Math.min(eye.cx + eye.rx * 0.35,
      eye.pupilCx + (st.pupilDx || 0) + 10));
    const py = Math.max(eye.cy - eye.ry * 0.30, Math.min(eye.cy + eye.ry * 0.38,
      eye.pupilCy + (st.pupilDy || 0) - 10));
    const pg = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
    pg.addColorStop(0, '#3a2c22'); pg.addColorStop(1, '#0b0806');
    ctx.fillStyle = pg; ellipse(ctx, px, py, pr * 0.92, pr * 1.08); ctx.fill();
    ctx.fillStyle = 'rgba(96,64,40,0.35)';
    ellipse(ctx, px, py, pr * 1.35, pr * 1.5); ctx.fill();
    ctx.fillStyle = 'rgba(255,252,244,0.95)';
    ellipse(ctx, px - pr * 0.32, py - pr * 0.38, Math.max(1.6, pr * 0.22), Math.max(1.6, pr * 0.22)); ctx.fill();
    // bayangan kelopak atas
    const sg = ctx.createLinearGradient(0, eye.cy - eye.ry, 0, eye.cy - eye.ry * 0.25);
    sg.addColorStop(0, 'rgba(80,52,34,0.55)'); sg.addColorStop(1, 'rgba(90,60,40,0)');
    ctx.fillStyle = sg; ctx.fillRect(eye.cx - eye.rx, eye.cy - eye.ry, eye.rx * 2, eye.ry * 0.8);
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(26,18,14,0.85)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(eye.cx, eye.cy, eye.rx * 0.90, eye.ry * 0.92, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke(); ctx.restore();
  }
  // kelopak A6: sprite kulit bertekstur, di-clip tepi lidH (sprite tidak
  // di-scale Y). Alpha falloff sprite yang meleburkan tepi ke kulit asli,
  // jadi TIDAK di-clip ellipse mata lagi (itu yang bikin stiker).
  if (open < 0.985) {
    const sp = lidSprite(eye, kepala, outerDir);
    const lidH = (1 - open) * eye.ry * 1.55 + Math.max(0, 0.15 - open) / 0.15 * eye.ry * 0.65;
    const top = eye.cy - eye.ry * 1.1;
    // tepi kelopak: saat tertutup penuh garis bulu mata di cy+0,05ry
    // (=0,52h sprite A6); saat buka sebagian mengikuti lidH dari atas.
    const lidBase = Math.min(top + lidH, eye.cy + eye.ry * 0.05);
    // sag kurva penuh saat tertutup, menyusut saat hampir terbuka supaya
    // mata yang sudah terbuka tidak ketutup sisa kelopak di tengah.
    const sag = eye.ry * 0.28 * Math.max(0.25, Math.min(1, (1 - open) * 2.2));
    const edgeY = x => {
      const f = clamp01((x - (eye.cx - eye.rx * 0.92)) / (eye.rx * 1.84));
      return lidBase + Math.sin(f * Math.PI) * sag;
    };
    // clip sprite ikut lidH PENUH (tanpa cap): saat tertutup sprite harus
    // menutup sampai bawah mata, cap hanya untuk garis bulu mata. Kalau
    // clip ikut di-cap, pupil lukisan master nongol di bawah garis.
    const clipBase = top + lidH;
    const clipY = x => {
      const f = clamp01((x - (eye.cx - eye.rx * 0.92)) / (eye.rx * 1.84));
      return clipBase + Math.sin(f * Math.PI) * sag;
    };
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(eye.cx - sp.w / 2, eye.cy - sp.h / 2);
    ctx.lineTo(eye.cx + sp.w / 2, eye.cy - sp.h / 2);
    ctx.lineTo(eye.cx + sp.w / 2, clipY(eye.cx + sp.w / 2));
    for (let i = 24; i >= 0; i--) {
      const x = eye.cx - sp.w / 2 + (i / 24) * sp.w;
      ctx.lineTo(x, clipY(x));
    }
    ctx.closePath(); ctx.clip();
    ctx.drawImage(sp.cv, eye.cx - sp.w / 2, eye.cy - sp.h / 2);
    ctx.restore();
    // garis bulu mata kurva sagging persis di tepi lidH
    ctx.save();
    ctx.strokeStyle = 'rgba(24,16,12,0.92)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const f = i / 40, x = eye.cx - eye.rx * 0.92 + f * eye.rx * 1.84;
      i ? ctx.lineTo(x, edgeY(x)) : ctx.moveTo(x, edgeY(x));
    }
    ctx.stroke();
    ctx.restore();
  }
}

function drawSweat(ctx, x, y, scale, stretch, alpha) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(scale, scale * stretch);
  const g = ctx.createLinearGradient(-8, -16, 8, 16);
  g.addColorStop(0, 'rgba(210,236,255,0.95)'); g.addColorStop(0.5, 'rgba(150,200,240,0.75)');
  g.addColorStop(1, 'rgba(110,165,220,0.65)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -17);
  ctx.bezierCurveTo(7, -4, 10, 3, 10, 8);
  ctx.bezierCurveTo(10, 15, 5, 19, 0, 19);
  ctx.bezierCurveTo(-5, 19, -10, 15, -10, 8);
  ctx.bezierCurveTo(-10, 3, -7, -4, 0, -17);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ellipse(ctx, -3.4, 6, 2.2, 4.2); ctx.fill();
  ctx.restore();
}

export function drawFrame(ctx, t, assets) {
  const st = stateAt(t);
  const C = COORDS;
  ctx.save();
  ctx.fillStyle = '#17110d'; ctx.fillRect(0, 0, W, H);

  // ---- kamera push-in pelan + pan (caption tidak ikut) ----
  const zoom = st.camera.zoom, panX = st.camera.panX;
  ctx.translate(540 + panX, 930); ctx.scale(zoom, zoom); ctx.translate(-540, -930);

  // ---- latar kamar bersih (siluet belum ada) ----
  ctx.drawImage(assets.bg, 0, 0, W, H);

  // lampu kiri: denyut hangat / dip
  const lamp = C.lamp;
  const flick = 0.05 + 0.05 * Math.sin(t * 2.1) * Math.sin(t * 0.7 + 1.3);
  let lg = ctx.createRadialGradient(lamp.cx, lamp.cy, 10, lamp.cx, lamp.cy, 560);
  lg.addColorStop(0, `rgba(255,176,92,${0.16 + flick - (st.lampDip || 0) * 0.55})`);
  lg.addColorStop(1, 'rgba(255,150,70,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);

  // ---- siluet sangat samar di pintu tertutup (mulai 7.5) ----
  if (st.silhouetteAlpha > 0.002 && assets.silhouette) {
    ctx.save(); ctx.globalAlpha = clamp01(st.silhouetteAlpha / 0.35) * (C.silhouetteLayerAlpha ?? 0.35);
    ctx.drawImage(assets.silhouette, 0, 0, W, H); ctx.restore();
  }

  // ---- karakter: badan bernapas/gemetar/mundur, kepala menoleh ----
  const tremX = st.trembleX || 0, tremY = st.trembleY || 0;
  // Pose master = sudah duduk tegak menatap HP (beat 3.0). Semua offset
  // timeline diukur relatif pose itu: awal merosot/menoleh menjauh,
  // beat HP kembali ke pose master, akhir menoleh sebagian ke pintu.
  const bodyDy = (st.bodyDy || 0) + 22 + tremY * 0.5;
  const bodyDx = (st.bodyDx || 0) + tremX * 0.5;
  const kb = C.karakter; // bbox asal patch
  ctx.save();
  ctx.translate(kb.x + kb.w / 2 + bodyDx, kb.y + kb.h + bodyDy);
  ctx.rotate((((st.bodyLean || 0) - 4.5) * 0.35 + (st.shirtLagDeg || 0) * 0.3) * Math.PI / 180);
  ctx.translate(-(kb.x + kb.w / 2), -(kb.y + kb.h));
  ctx.drawImage(assets.karakter, kb.x, kb.y, kb.w, kb.h);
  ctx.restore();

  // kepala: headRotDeg +28 = pose master (ke HP), 0 = awal, -2 = pintu.
  const doorTurn = Math.max(0, -(st.headRotDeg || 0));
  const headRot = (((28 - (st.headRotDeg || 0)) * 0.16 + doorTurn * 1.1 + (st.hairLagDeg || 0) * 0.35) * Math.PI) / 180;
  const headDx = (st.headDx || 0) + 22.4 + doorTurn * 7 + bodyDx + tremX;
  const headDy = (st.headDy || 0) - 16 + bodyDy + tremY;
  const hb = C.kepala, piv = C.pivotLeher;
  ctx.save();
  ctx.translate(piv.x + headDx, piv.y + headDy); ctx.rotate(headRot); ctx.scale(1.015, 1.015);
  ctx.translate(-piv.x, -piv.y);
  ctx.drawImage(assets.kepala, hb.x, hb.y, hb.w, hb.h);

  // bayangan takut dahi bertahap
  if (st.foreheadShadow > 0.01) {
    const f = C.dahi;
    ctx.save(); ctx.globalAlpha = st.foreheadShadow * 0.32;
    const fg = ctx.createLinearGradient(0, f.y, 0, f.y + f.h);
    fg.addColorStop(0, 'rgba(72,84,110,0.38)'); fg.addColorStop(0.7, 'rgba(84,96,122,0.30)');
    fg.addColorStop(1, 'rgba(84,96,122,0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.ellipse(f.x + f.w / 2, f.y + f.h / 2, f.w / 2, f.h / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(52,62,88,0.05)'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const x = f.x + f.w * (0.16 + i * 0.115);
      ctx.beginPath(); ctx.moveTo(x, f.y + f.h * 0.12); ctx.lineTo(x + 3, f.y + f.h * 0.72); ctx.stroke();
    }
    ctx.restore();
  }

  if (st.browRaise > 0.02) {
    ctx.save(); ctx.globalAlpha = 0.75 * st.browRaise; ctx.strokeStyle = '#241812';
    ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (const eye of [C.mataKiri, C.mataKanan]) {
      const by = eye.cy - eye.ry - 16 - st.browRaise * 10;
      ctx.beginPath();
      ctx.moveTo(eye.cx - eye.rx * 0.85, by + 7);
      ctx.quadraticCurveTo(eye.cx, by - 9, eye.cx + eye.rx * 0.85, by + 4);
      ctx.stroke();
    }
    ctx.restore();
  }
  drawEye(ctx, C.mataKiri, st, assets.kepala, -1);
  drawEye(ctx, C.mataKanan, st, assets.kepala, 1);

  // mulut membuka kecil (stagger sesudah alis/mata)
  if (st.mouthOpen > 0.02) {
    const m = C.mulut;
    ctx.save(); ctx.globalAlpha = clamp01(st.mouthOpen * 1.4);
    const mw = m.w * (0.55 + 0.45 * st.mouthOpen), mh = m.h * st.mouthOpen;
    const mg = ctx.createLinearGradient(0, m.cy - mh / 2, 0, m.cy + mh / 2);
    mg.addColorStop(0, '#5e241d'); mg.addColorStop(0.75, '#7c3226'); mg.addColorStop(1, '#a35a48');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(m.cx - mw / 2, m.cy - mh * 0.32);
    ctx.quadraticCurveTo(m.cx, m.cy - mh * 0.55, m.cx + mw / 2, m.cy - mh * 0.32);
    ctx.quadraticCurveTo(m.cx + mw * 0.34, m.cy + mh * 0.52, m.cx, m.cy + mh * 0.55);
    ctx.quadraticCurveTo(m.cx - mw * 0.34, m.cy + mh * 0.52, m.cx - mw / 2, m.cy - mh * 0.32);
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,32,24,0.65)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }

  // keringat utama meluncur pelipis->rahang + bead kecil
  const sw = C.keringat;
  if (st.sweatMain && st.sweatMain.alpha > 0.01) {
    const p = st.sweatMain.progress;
    const x = sw.x0 + (sw.x1 - sw.x0) * p + Math.sin(p * 5.2) * 3;
    const y = sw.y0 + (sw.y1 - sw.y0) * p;
    ctx.save(); ctx.globalAlpha = st.sweatMain.alpha * 0.35;
    ctx.strokeStyle = 'rgba(190,225,255,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sw.x0, sw.y0); ctx.quadraticCurveTo(x - 4, (sw.y0 + y) / 2, x, y - 14); ctx.stroke();
    ctx.restore();
    drawSweat(ctx, x, y, 1.05, st.sweatMain.stretch || 1, st.sweatMain.alpha);
  }
  if (st.sweatBead && st.sweatBead.alpha > 0.01) {
    const p = st.sweatBead.progress;
    drawSweat(ctx, sw.bx0 + (sw.bx1 - sw.bx0) * p, sw.by0 + (sw.by1 - sw.by0) * p,
      0.48, 1.05, st.sweatBead.alpha);
  }
  ctx.restore(); // kepala

  if (st.lampDip > 0.005) { // dip meredupkan ruangan+karakter, bukan strobo
    ctx.fillStyle = `rgba(8,6,10,${st.lampDip * 0.85})`; ctx.fillRect(0, 0, W, H);
  }
  // ---- HP: cahaya dingin berdenyut + layar "Ibu" terbaca kecil ----
  const phone = C.hp;
  const glow = clamp01(st.phoneGlow ?? 1);
  const pg2 = ctx.createRadialGradient(phone.cx, phone.cy, 8, phone.cx, phone.cy, 430);
  pg2.addColorStop(0, `rgba(150,205,255,${0.34 * glow})`);
  pg2.addColorStop(0.45, `rgba(110,170,245,${0.15 * glow})`);
  pg2.addColorStop(1, 'rgba(90,140,230,0)');
  ctx.fillStyle = pg2; ctx.fillRect(0, 0, W, H);

  const screenA = clamp01(((st.phoneLift ?? 0) - 0.25) / 0.75); // layar terbaca saat HP diangkat
  if (screenA > 0.01) {
    ctx.save(); ctx.globalAlpha = screenA;
    ctx.translate(phone.cx + tremX + (st.phoneVibrate || 0) + bodyDx, phone.cy + tremY + bodyDy); ctx.rotate((phone.rotDeg * Math.PI) / 180);
    const swd = phone.w, shd = phone.h;
    const sg2 = ctx.createLinearGradient(0, -shd / 2, 0, shd / 2);
    sg2.addColorStop(0, '#274b73'); sg2.addColorStop(0.5, '#16283f'); sg2.addColorStop(1, '#0d1a2c');
    ctx.fillStyle = '#10151d'; rr(ctx, -swd / 2 - 7, -shd / 2 - 7, swd + 14, shd + 14, 16); ctx.fill();
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = sg2; rr(ctx, -swd / 2, -shd / 2, swd, shd, 12); ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(190,225,255,0.35)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(220,238,255,0.95)';
    ctx.font = '700 21px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Ibu', 0, -shd * 0.20);
    ctx.fillStyle = 'rgba(200,230,255,0.10)';
    ctx.beginPath(); ctx.moveTo(-swd / 2, shd * 0.1); ctx.lineTo(-swd * 0.05, -shd / 2);
    ctx.lineTo(swd * 0.28, -shd / 2); ctx.lineTo(-swd / 2, shd * 0.42); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#37c978'; ellipse(ctx, -swd * 0.24, shd * 0.27, 7, 7); ctx.fill();
    ctx.fillStyle = '#e04b4b'; ellipse(ctx, swd * 0.24, shd * 0.27, 7, 7); ctx.fill();
    ctx.restore();
  }

  // debu melayang di cahaya HP
  ctx.save();
  for (const d of DUST) {
    const x = d.x + Math.sin(t * 0.35 + d.p) * 14;
    const y = d.y + ((t * d.v + d.p * 40) % 120) - 60;
    const wrap = ((t * d.v + d.p * 40) % 120) / 120;
    const a = (0.05 + 0.10 * glow * (0.5 + 0.5 * Math.sin(t * 0.9 + d.p * 3))) * Math.sin(Math.PI * wrap);
    ctx.fillStyle = `rgba(210,230,255,${a})`;
    ellipse(ctx, x, y, d.s, d.s); ctx.fill();
  }
  ctx.restore();

  // grade gelap + vignette (jaga tekstur, jangan flat)
  const vg = ctx.createRadialGradient(500, 880, 380, 540, 960, 1180);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,4,8,0.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // aset sudah di-gain terang saat prep (master mean 40 < target 45-75);
  // jangan tambah overlay gelap di sini.
  ctx.restore(); // kamera

  // ---- caption satu baris, pill safe-area, tidak ikut zoom ----
  if (st.captionAlpha > 0.01) {
    ctx.save(); ctx.globalAlpha = clamp01(st.captionAlpha);
    const dy = st.captionDy || 0;
    ctx.fillStyle = 'rgba(5,5,8,0.62)';
    rr(ctx, 60, 1495 + dy, 860, 130, 34); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 2; ctx.stroke();
    let size = 52;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const teks = 'Jam 2 pagi, ibuku menelepon.';
    do { ctx.font = `700 ${size}px sans-serif`; size -= 2; }
    while (ctx.measureText(teks).width > 800 && size > 36);
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round';
    ctx.strokeText(teks, 490, 1562 + dy);
    ctx.fillStyle = '#ffffff'; ctx.fillText(teks, 490, 1562 + dy);
    ctx.restore();
  }
}
