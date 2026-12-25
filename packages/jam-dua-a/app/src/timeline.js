// timeline.js — Modul timeline/easing murni Klip Tes Smooth Jam Dua, Versi A.
// Tanpa dependensi, tanpa menggambar, tanpa render. Semua angka mengikuti
// naskah task-529 (tabel beat + rekonsiliasi mengikat).
//
// Konvensi tanda:
// - headRotDeg positif = menoleh ke HP (kiri-bawah frame), negatif = ke pintu.
// - pupilDx/headDx/bodyDx dalam px; dx negatif = ke kiri (arah HP).
// - t dalam detik, 0..10 (30 fps, 300 frame). Di luar rentang di-clamp.

// ---------- Easing dasar ----------
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const easeInQuad = (p) => { p = clamp01(p); return p * p; };
export const easeOutCubic = (p) => { p = clamp01(p); return 1 - Math.pow(1 - p, 3); };
export const easeInOutCubic = (p) => {
  p = clamp01(p);
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
};
export const smoothstep = (p) => { p = clamp01(p); return p * p * (3 - 2 * p); };

/** ramp(t, t0, t1, ease): 0 sebelum t0, 1 sesudah t1, easing di antaranya. */
export const ramp = (t, t0, t1, ease = easeInOutCubic) =>
  ease(clamp01((t - t0) / (t1 - t0)));

/**
 * Track keyframe: [[waktu, nilai], ...] diinterpolasi easeInOutCubic per
 * segmen (turunan nol di tiap key = tidak ada pop kecepatan).
 */
function track(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      return lerp(v0, v1, easeInOutCubic((t - t0) / (t1 - t0)));
    }
  }
  return keys[keys.length - 1][1];
}

// ---------- Kepala (fungsi sendiri supaya lag rambut/baju bisa sampling t-dt) ----------
function headRotAt(t) {
  // Antisipasi 1.70–1.90: 3° berlawanan arah HP (ke pintu), ease in-out.
  // Menoleh HP 1.90–3.00: easeInOutCubic dari -3 ke +28 (kesan ±28° dari netral).
  // Settle overshoot <=1°: bump halus 2.85–3.35, puncak +0.8° di ~3.10.
  // Miring mendengar 6.0–6.8: +2°, kembali 7.0–7.6.
  // Menoleh pintu sebagian 8.10–9.10: easeInOutCubic 1000 ms ke -2°
  // (sebagian saja; pupil dart yang menatap penuh ke pintu),
  // settle overshoot -0.7° di dalam 8.85–9.10 (selesai tepat 9.10).
  // Freeze hidup 9.10–10: mikro-ayun 0.15° sangat pelan (bukan freeze mati).
  let rot = track(t, [
    [0, 0], [1.70, 0], [1.90, -3], [3.00, 28], [6.00, 28],
    [6.80, 30], [7.60, 28], [8.10, 28], [9.10, -2], [10, -2],
  ]);
  if (t > 2.85 && t < 3.35) rot += 0.8 * Math.sin(Math.PI * smoothstep((t - 2.85) / 0.5));
  if (t > 8.85 && t < 9.10) rot -= 0.7 * Math.sin(Math.PI * smoothstep((t - 8.85) / 0.25));
  if (t > 9.10) rot += 0.15 * Math.sin((t - 9.10) * Math.PI * 0.9);
  return rot;
}

// ---------- Kedip ----------
// Jadwal tak metronomis. Profil: tutup 2-3f (0.083s), tertutup 3-4f (0.117s),
// buka 3-4f (0.117s). Menghindari puncak pupil mengecil (~4.5-5.0) dan
// keringat lepas meluncur (4.65-5.60). Setengah kedip di 6.45 dan ~9.4.
const BLINKS = [
  { start: 2.30, depth: 1.0 },   // sesudah mata terbuka, saat menoleh
  { start: 3.80, depth: 0.85 },  // sesudah baca "Ibu", sebelum takut puncak
  { start: 6.45, depth: 0.55 },  // setengah kedip jeda tegang
  { start: 7.12, depth: 0.9 },   // sebelum siluet, bukan saat dart pupil
  { start: 9.05, depth: 0.55 },  // setengah kedip ±9.4, membuka lagi di 9.5
];
function blinkFactor(t) {
  let f = 0;
  for (const b of BLINKS) {
    const dt = t - b.start;
    let v = 0;
    if (dt >= 0 && dt < 0.083) v = smoothstep(dt / 0.083);
    else if (dt >= 0.083 && dt < 0.200) v = 1;
    else if (dt >= 0.200 && dt < 0.317) v = 1 - smoothstep((dt - 0.200) / 0.117);
    f = Math.max(f, v * b.depth);
  }
  return f;
}

// ---------- Napas ----------
// Siklus ±3 dtk amplitudo 3-6px di awal -> siklus 1.4-1.8 dtk amplitudo
// 1.5-3px saat takut. Fase diintegralkan numerik supaya perubahan frekuensi
// dan napas tertahan (1.0-1.2 & 7.8-8.1) tidak bikin lompatan fase.
function breathAt(t) {
  const freq = (x) => lerp(1 / 3.0, 1 / 1.6, ramp(x, 3.0, 4.0));
  const hold = (x) => {
    const h1 = smoothstep((x - 0.95) / 0.1) * (1 - smoothstep((x - 1.15) / 0.1));
    const h2 = smoothstep((x - 7.75) / 0.1) * (1 - smoothstep((x - 8.05) / 0.1));
    return 1 - 0.92 * Math.max(h1, h2); // tertahan, bukan berhenti total
  };
  let phase = 0;
  const step = 0.005;
  for (let x = 0; x < t; x += step) phase += freq(x) * hold(x) * Math.min(step, t - x);
  const amp = track(t, [[0, 4.5], [3.0, 4.5], [4.0, 2.2], [8.5, 2.2], [10, 1.8]]);
  return { breathPx: amp * Math.sin(2 * Math.PI * phase - Math.PI / 2), breathAmp: amp, breathPhase: phase };
}

// ---------- Lampu ----------
// Dip 12% di 7.35 (turun 5f, pulih >=10f), dip 8% di 8.65 (turun 4f, pulih 10f),
// plus kedip lembut ambient kecil. Maks <=8%/frame terpenuhi jauh.
function lampDipAt(t) {
  const dip = (center, depth, down, up) => {
    if (t < center - down || t > center + up) return 0;
    return t < center
      ? depth * smoothstep((t - (center - down)) / down)
      : depth * (1 - smoothstep((t - center) / up));
  };
  const ambient = 0.012 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.7 + 1.3))
                + 0.008 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 1.9));
  return dip(7.35, 0.12, 5 / 30, 12 / 30) + dip(8.65, 0.08, 4 / 30, 11 / 30) + ambient;
}

// ---------- State lengkap per waktu ----------
export function stateAt(tRaw) {
  const t = Math.min(10, Math.max(0, tRaw));

  // Caption: fade + naik 14px mulai 0.05, penuh tepat 0.40, diam sampai akhir.
  const capP = ramp(t, 0.05, 0.40, smoothstep); // smoothstep: easeOutCubic pop 0.23/frame
  const captionAlpha = capP;
  const captionDy = 14 * (1 - capP);

  // Mata: bergetar kelopak mulai 0.5, terbuka ease-out 1.10-1.80 (jelas 1.2-1.8),
  // melebar takut 3.20-4.00 (stagger sesudah alis), lalu kedip terjadwal.
  const flutter = t > 0.4 && t < 1.10
    ? 0.07 * ramp(t, 0.4, 0.75) * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 6))
    : 0;
  const eyeBase = Math.max(flutter, ramp(t, 1.10, 1.80, easeOutCubic));
  const eyeWide = track(t, [[0, 1], [3.20, 1], [4.00, 1.15], [7.60, 1.12], [8.60, 1.18], [10, 1.18]]);
  const blink = blinkFactor(t);
  const eyeOpen = eyeBase * eyeWide * (1 - blink);

  // Pupil: mengecil ke 0.65 di 4.0-4.9, jadi titik 0.30 di 8.1-9.0.
  const pupilScale = track(t, [
    [0, 1], [3.90, 1], [4.90, 0.65], [6.00, 0.65], [7.00, 0.62],
    [8.10, 0.60], [9.00, 0.30], [10, 0.30],
  ]);
  // Pupil dx/dy (px): lirik HP 1.55, lirik pintu kecil 6.2-7.0, dart pintu 7.65.
  let pupilDx = track(t, [
    [0, 0], [1.55, 0], [1.78, -14], [3.00, -10], [6.20, -10],
    [6.55, 6], [7.00, -8], [7.65, -8], [7.90, 14], [10, 14],
  ]);
  let pupilDy = track(t, [
    [0, 0], [1.55, 0], [1.78, 8], [3.00, 10], [6.20, 10],
    [6.55, 2], [7.00, 9], [7.65, 9], [7.90, -2], [10, -2],
  ]);
  if (t > 9.10) { // mikro-gerak pupil saat freeze hidup
    pupilDx += 0.4 * Math.sin((t - 9.10) * 2 * Math.PI * 0.8);
    pupilDy += 0.3 * Math.sin((t - 9.10) * 2 * Math.PI * 0.63 + 1);
  }

  // Ekspresi stagger: alis duluan 3.00, mata 3.20, mulut telat ~4 frame (3.13).
  const browRaise = track(t, [[0, 0], [3.00, 0], [3.80, 0.75], [8.10, 0.78], [8.90, 1], [10, 1]]);
  const mouthOpen = track(t, [[0, 0], [3.13, 0], [4.00, 0.45], [5.50, 0.60], [8.30, 0.62], [9.10, 0.80], [10, 0.80]]);
  const mouthTrap = ramp(t, 8.30, 9.10); // mulut trapesium kecil di akhir
  // Bayangan dahi: fade mulai 4.2 (>=15 frame), penuh 8.5.
  const foreheadShadow = track(t, [[0, 0], [4.20, 0], [5.20, 0.55], [7.80, 0.70], [8.50, 1], [10, 1]]);

  // Kepala + badan.
  const headRotDeg = headRotAt(t);
  const headDx = -headRotDeg * 0.8; // HP kiri, pintu kanan
  const headDy = track(t, [[0, 0], [1.90, 0], [3.00, 16], [8.10, 16], [9.10, 6], [10, 6]]);
  const bodyLean = track(t, [ // derajat, positif condong ke HP
    [0, 0], [1.80, 0], [2.60, 4.5], [4.00, 4.5], [4.60, -2], [8.10, -2], [9.10, -3.5], [10, -3.5],
  ]);
  const bodyDx = track(t, [[0, 0], [4.00, 0], [4.60, 12], [10, 12]]); // mundur 12px ease-out-ish 600ms
  const breath = breathAt(t);
  const bodyDy = track(t, [[0, 0], [1.80, 0], [2.60, -22], [4.00, -22], [4.60, -16], [10, -16]])
    + breath.breathPx;

  // Follow-through: rambut lag 4 frame, baju lag 5.5 frame, dari headRot(t-dt).
  // Faktor skala menjaga overshoot <=3°; bump reda 350-500ms sesudah menoleh.
  const hairLagDeg = (headRotAt(t - 4 / 30) - headRotDeg) * 0.25
    + (t > 3.0 && t < 3.5 ? 1.1 * Math.sin((t - 3.0) / 0.5 * Math.PI * 2) * (1 - (t - 3.0) / 0.5) : 0)
    + (t > 9.1 && t < 9.55 ? -0.9 * Math.sin((t - 9.1) / 0.45 * Math.PI * 2) * (1 - (t - 9.1) / 0.45) : 0);
  const shirtLagDeg = (headRotAt(t - 5.5 / 30) - headRotDeg) * 0.18;
  const shirtLag = shirtLagDeg * 1.6; // px di kerah/kaos

  // Gemetar: amplitudo per beat, offset deterministik 7-11 Hz terfilter.
  const trembleAmp = track(t, [
    [0, 0], [3.90, 0], [4.30, 0.8], [5.40, 1.0], [6.50, 1.1],
    [7.90, 1.2], [8.50, 1.8], [10, 1.8],
  ]);
  const trembleX = trembleAmp * (0.7 * Math.sin(t * 2 * Math.PI * 7.3)
    + 0.3 * Math.sin(t * 2 * Math.PI * 10.7 + 1.7));
  const trembleY = trembleAmp * (0.65 * Math.sin(t * 2 * Math.PI * 8.9 + 0.6)
    + 0.35 * Math.sin(t * 2 * Math.PI * 10.1 + 2.4));

  // Keringat utama: muncul 4.55, meluncur 4.65-5.60 easeInQuad 80px,
  // stretch 1->1.35, hilang 5.60-5.75.
  const sweatMainProgress = ramp(t, 4.65, 5.60, easeInQuad);
  const sweatMain = {
    alpha: ramp(t, 4.55, 4.65) * (1 - ramp(t, 5.60, 5.75)),
    progress: sweatMainProgress,
    stretch: 1 + 0.35 * sweatMainProgress,
    distancePx: 80 * sweatMainProgress,
  };
  // Bead kecil: muncul 8.15, bergeser 8.25-8.85 easeOut 23px, berhenti samar.
  const sweatBeadProgress = ramp(t, 8.25, 8.85, easeOutCubic);
  const sweatBead = {
    alpha: ramp(t, 8.15, 8.25) * lerp(0.85, 0.45, ramp(t, 8.85, 9.20)),
    progress: sweatBeadProgress,
    stretch: 1 + 0.10 * sweatBeadProgress,
    distancePx: 23 * sweatBeadProgress,
  };

  // Siluet: 0 sebelum 7.5, naik smoothstep >=24 frame ke maks 0.35 di 8.3, tahan.
  // (smoothstep, bukan easeInOutCubic: di 8.0 hasilnya 0.24, sesuai checklist <=±0.25)
  const silhouetteAlpha = 0.35 * ramp(t, 7.50, 8.30, smoothstep);

  // Lampu + HP.
  const lampDip = lampDipAt(t);
  const ringLevel = ramp(t, 0.10, 0.30) * lerp(1, 0.35, ramp(t, 7.0, 8.5));
  // Layar sudah menyala sebagian di frame 0 (base 0.3), naik ease-out 400ms.
  const phoneGlow = (0.3 + 0.7 * ramp(t, 0, 0.40, easeOutCubic))
    * lerp(1, 0.78, ramp(t, 7.0, 8.5))
    * (0.88 + 0.12 * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 1.4)));
  const phoneLift = ramp(t, 2.20, 3.00);        // HP diambil dua tangan
  const phoneVibrate = (1 - phoneLift) * ramp(t, 0.10, 0.30)
    * Math.sin(t * 2 * Math.PI * 11) * 1.2;     // getar halus di kasur
  const gripTighten = ramp(t, 4.50, 5.50);

  // Kamera: zoom 1.000->1.045 ease-in-out 10 dtk, panX 0->-14 ease-in-out 2.0-10.0.
  const camera = {
    zoom: 1 + 0.045 * easeInOutCubic(t / 10),
    panX: -14 * ramp(t, 2.0, 10.0),
    panY: 0,
  };

  return {
    t, frame: Math.round(t * 30),
    captionAlpha, captionDy,
    eyeOpen, blink, pupilScale, pupilDx, pupilDy,
    browRaise, mouthOpen, mouthTrap, foreheadShadow,
    headRotDeg, headDx, headDy,
    bodyLean, bodyDx, bodyDy,
    breathPx: breath.breathPx, breathAmp: breath.breathAmp, breathPhase: breath.breathPhase,
    hairLagDeg, shirtLag, shirtLagDeg,
    trembleAmp, trembleX, trembleY,
    sweatMain, sweatBead,
    silhouetteAlpha,
    lampDip, lampLevel: 1 - lampDip,
    phoneGlow, phoneLift, phoneVibrate, gripTighten, ringLevel,
    camera,
    dustSeed: 20261225, dustPhase: t,
  };
}

export default stateAt;
