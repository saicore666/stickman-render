// timeline.js — Versi A (hook aman gaya referensi Sai)
// "Orang Sok Tahu yang Menyebalkan" — 1080x1920, 59 dtk, 30fps.
// Semua fungsi MURNI & deterministik dari t (detik): tanpa Date/random.
// Renderer memanggil seek(t) -> sceneAt/cameraAt/counterAt/speakerAt/
// mouthAt/expressionAt/gestureAt. Karakter TIDAK glide: yang bergerak
// halus hanya kamera (pan/zoom easeInOut antar scene) + napas/gestur kecil.
//
// Konvensi gesture (derajat):
//   armL/armR : rotasi bahu, 0 = lengan turun istirahat,
//               -90 = lurus ke depan (menunjuk), -150 = terangkat ke atas.
//   headTilt  : miring kepala, + ke kanan penonton, - ke kiri.
//   lean      : condong badan, + ke depan, - bersandar ke belakang.
// Konvensi kamera: x/y = geser pusat pandang (satuan dunia, 0 = tengah
// frame template), zoom 1 = framing template 1080x1920 penuh.

export const DURATION = 61;
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

// ---------------------------------------------------------------- helpers
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, u) => a + (b - a) * u;
// smoothstep: attack/release halus, tanpa sudut tajam.
const smooth = (u) => { u = clamp01(u); return u * u * (3 - 2 * u); };
const easeInOut = smooth;
// Amplop naik-turun halus di jendela [a,b] dengan tepi `edge` detik.
function envelope(t, a, b, edge = 0.25) {
  if (t <= a || t >= b) return 0;
  return Math.min(smooth((t - a) / edge), smooth((b - t) / edge));
}
// Interpolasi keyframe [[t, nilai], ...] dengan easeInOut antar kunci,
// tahan nilai di luar rentang. Deterministik, tanpa lompatan.
function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      return lerp(v0, v1, easeInOut((t - t0) / (t1 - t0)));
    }
  }
  return keys[keys.length - 1][1];
}

// ------------------------------------------------------------------ scenes
// Mengikuti naskah task-382 persis. Punchline tidak bocor: tidak ada
// scene/prop yang menyinggung pengakuan sebelum 47 dtk, counter 100
// baru muncul di scene counter100 (42 dtk).
export const SCENES = [
  { id: 'teras', start: 0, end: 6.4, camera: {x:0,y:0,zoom:1.05}, focus:'pak', mood:'ceria', props:[] },
  { id: 'jemuran', start: 6.4, end: 14.4, camera: {x:-0.06,y:0.02,zoom:1.08}, focus:'tangga', mood:'ceria', props:[] },
  { id: 'garasi', start: 14.4, end: 23.8, camera: {x:0.06,y:0.02,zoom:1.08}, focus:'bor', mood:'ceria', props:[] },
  { id: 'hujan', start: 23.8, end: 35.2, camera: {x:0,y:0.04,zoom:1.06}, focus:'payung', mood:'hujan', props:[] },
  { id: 'malam', start: 35.2, end: 57.6, camera: {x:0,y:0,zoom:1.05}, focus:'papan', mood:'malam', props:[] },
  { id: 'endcard', start: 57.6, end: 61, camera: {x:0,y:0,zoom:1.0}, focus:'cta', mood:'malam', props:[] },
];

export function sceneAt(t) {
  const tt = Math.min(Math.max(t, 0), DURATION - 1e-6);
  return SCENES.find((s) => tt >= s.start && tt < s.end) || SCENES[SCENES.length - 1];
}

// Kamera pindah mengikuti cerita: 0,9 dtk pertama tiap scene adalah
// transisi easeInOut dari framing scene sebelumnya, lalu push-in sangat
// pelan (+0,03 zoom) selama scene berjalan. Karakter tidak ikut bergeser.
const CAM_TRANSITION = 0.9;
export function cameraAt(t) {
  const tt = Math.min(Math.max(t, 0), DURATION);
  const i = SCENES.findIndex((s) => tt >= s.start && tt < s.end);
  const scene = i === -1 ? SCENES[SCENES.length - 1] : SCENES[i];
  const prev = i > 0 ? SCENES[i - 1] : scene;
  const u = easeInOut((tt - scene.start) / CAM_TRANSITION);
  const pushIn = 0.03 * clamp01((tt - scene.start) / Math.max(1, scene.end - scene.start));
  const prevZoom = prev.camera.zoom + (i > 0 ? 0.03 : 0); // push-in scene lalu
  return {
    x: lerp(prev.camera.x, scene.camera.x, u),
    y: lerp(prev.camera.y, scene.camera.y, u),
    zoom: lerp(prevZoom, scene.camera.zoom, u) + pushIn,
    sceneId: scene.id,
    focus: scene.focus,
  };
}

// ----------------------------------------------------------------- counter
// Langkah persis caption.json task-382. 100 hanya dari 42 dtk (spin
// 42-43,2), berubah ikon hati di 52,5 dtk, setelah pengakuan selesai dan mulai kalimat traktir.
export const COUNTER_STEPS = [
  { at: 0.8, value: 1 }, { at: 15.2, value: 2 }, { at: 24.6, value: 3 }, { at: 47.2, value: 4 },
];
export const COUNTER_TICKS = COUNTER_STEPS;
export function counterAt(t) {
  let value=0,lastAt=-Infinity;
  for(const tick of COUNTER_TICKS){ if(t>=tick.at){value=tick.value;lastAt=tick.at;} }
  const since=t-lastAt;
  const pop=since>=0&&since<0.45?Math.sin((since/0.45)*Math.PI):0;
  return {value,visible:t>=0.8,spin:0,spinAngle:0,heart:false,pop};
}

// dialog
// Tabel dialog naskah (bukan duplikasi caption.json — caption karaoke
// milik modul captions). Teks dipakai mouthAt untuk ritme suku kata.
export const DIALOGS = [
  { speaker: "Pak Dedi", start: 0.0, end: 2.8, text: "Mas Bimo, pinjam tangga ya. Cuma sehari!" },
  { speaker: "Bimo", start: 2.8, end: 5.0, text: "Boleh, Pak. Besok balik ya?" },
  { speaker: "Lala", start: 5.0, end: 6.4, text: "Sehari katanya…" },
  { speaker: "Lala", start: 6.4, end: 9.2, text: "Seminggu kemudian, tangganya masih di sana." },
  { speaker: "Bimo", start: 9.2, end: 12.0, text: "Pak, itu tangga saya buat jemur kerupuk?" },
  { speaker: "Pak Dedi", start: 12.0, end: 14.4, text: "Iya, Mas. Kerupuknya belum kering!" },
  { speaker: "Pak Dedi", start: 14.4, end: 17.0, text: "Sekalian pinjam bor ya, cuma sebentar." },
  { speaker: "Bimo", start: 17.0, end: 18.8, text: "Ya sudah, hati-hati ya, Pak." },
  { speaker: "Lala", start: 18.8, end: 21.4, text: "Bornya balik… mata bornya hilang!" },
  { speaker: "Pak Dedi", start: 21.4, end: 23.8, text: "Mata bornya lagi jalan-jalan, Mas." },
  { speaker: "Pak Dedi", start: 23.8, end: 26.4, text: "Hujan nih! Pinjam payungnya ya?" },
  { speaker: "Bimo", start: 26.4, end: 28.4, text: "Ambil aja, Pak. Hati-hati licin." },
  { speaker: "Lala", start: 28.4, end: 31.2, text: "Payungnya balik… pas musim kemarau." },
  { speaker: "Pak Dedi", start: 31.2, end: 33.8, text: "Nih, Mas. Udah nggak hujan lagi kan?" },
  { speaker: "Lala", start: 33.8, end: 35.2, text: "Ya iyalah, Pak!" },
  { speaker: "Bimo", start: 35.2, end: 38.0, text: "Oke. Mulai sekarang, semua saya catat." },
  { speaker: "Lala", start: 38.0, end: 40.6, text: "Tangga, bor, payung. Tulis yang gede!" },
  { speaker: "Pak Dedi", start: 40.6, end: 43.0, text: "Wah, rapi banget papannya, Mas." },
  { speaker: "Bimo", start: 43.0, end: 45.6, text: "Biar jelas, Pak. Nggak ada yang lupa." },
  { speaker: "Pak Dedi", start: 45.6, end: 48.8, text: "Kalau gitu… papan daftarnya saya pinjam ya?" },
  { speaker: "Pak Dedi", start: 48.8, end: 51.6, text: "Buat catat utang saya ke tetangga sebelah." },
  { speaker: "Lala", start: 51.6, end: 52.8, text: "HAH?!" },
  { speaker: "Bimo", start: 52.8, end: 55.2, text: "Pak… itu papan satu-satunya…" },
  { speaker: "Pak Dedi", start: 55.2, end: 57.6, text: "Cuma sehari kok, Mas. Janji!" },
];

export function speakerAt(t) {
  const d = DIALOGS.find((x) => t >= x.start && t < x.end);
  return d ? d.speaker : null;
}

// ------------------------------------------------------------------- mulut
// mouthAt(speaker, t) -> 0..1. Hanya terbuka saat speaker itu yang
// dialog. Ritme per suku kata: tiap kata dibagi menurut gugus vokal,
// amplitudo mengikuti keterbukaan vokal (a/o lebar, i/u/e sempit),
// jeda nyata di koma/titik/elipsis/tanda seru, attack/release smoothstep
// di tepi dialog supaya tidak kaku dan tidak "menganga" di jeda gag.

const VOWEL_OPENNESS = { a: 1.0, o: 0.85, e: 0.55, i: 0.45, u: 0.5 };
// Bobot jeda (dalam satuan suku kata) sesudah tanda baca.
const PAUSE_WEIGHT = { ',': 0.7, '.': 1.1, '…': 1.4, '!': 0.9, '?': 0.9, ':': 1.0, '—': 0.4, ';': 0.7 };

function syllablesOf(word) {
  const groups = word.toLowerCase().match(/[aiueo]+/g);
  if (!groups) return [{ openness: 0.4 }];
  // Diftong (ai/au/oi) satu suku kata; vokal berurutan lain tetap satu
  // denyut mulut — cukup untuk sinkron visual, bukan fonetik penuh.
  return groups.map((g) => ({ openness: VOWEL_OPENNESS[g[0]] ?? 0.6 }));
}

// Pecah dialog jadi slot berurutan: {type:'syllable',openness} | {type:'pause',weight}
function dialogSlots(text) {
  const slots = [];
  for (const raw of text.split(/\s+/)) {
    const word = raw.replace(/[^a-zA-ZÀ-ÿ'….,!?:;—-]/g, '');
    if (!word) continue;
    const bare = word.replace(/[….,!?:;—-]+$/g, '');
    for (const s of syllablesOf(bare)) slots.push({ type: 'syllable', weight: 1, openness: s.openness });
    const punct = word.slice(bare.length);
    for (const ch of punct) {
      if (PAUSE_WEIGHT[ch]) slots.push({ type: 'pause', weight: PAUSE_WEIGHT[ch] });
    }
  }
  // Jeda di ujung dialog tidak perlu: mulut menutup lewat release.
  while (slots.length && slots[slots.length - 1].type === 'pause') slots.pop();
  return slots;
}

// Cache slot per dialog (data statis, hasil tetap deterministik).
const SLOT_CACHE = new Map(DIALOGS.map((d) => [d, dialogSlots(d.text)]));

function mouthRaw(speaker, t) {
  const d = DIALOGS.find((x) => x.speaker === speaker && t >= x.start && t < x.end);
  if (!d) return 0; // termasuk jeda gag & diam 44-47: tertutup total.
  const slots = SLOT_CACHE.get(d);
  const totalWeight = slots.reduce((sum, s) => sum + s.weight, 0);
  if (!totalWeight) return 0;
  // Posisi dalam satuan bobot slot.
  let pos = ((t - d.start) / (d.end - d.start)) * totalWeight;
  let slot = null;
  let slotPos = 0;
  for (const s of slots) {
    if (pos < s.weight) { slot = s; slotPos = pos / s.weight; break; }
    pos -= s.weight;
  }
  if (!slot || slot.type === 'pause') return 0;
  // Denyut suku kata: buka lalu tutup halus, puncak sedikit sebelum
  // tengah (serangan vokal), tidak pernah nol persis di tengah kata.
  const pulse = Math.pow(Math.sin(Math.PI * Math.pow(slotPos, 0.9)), 1.15);
  // Attack/release di tepi dialog (0,12 dtk) anti-kaku.
  const edge = Math.min(smooth((t - d.start) / 0.12), smooth((d.end - t) / 0.12));
  return clamp01((0.1 + 0.9 * pulse) * slot.openness * edge);
}

// Lowpass kausal deterministik: rata-rata berbobot 8 sampel mundur
// (~100 ms, lag efektif ~33 ms) supaya mulut tidak bergetar kasar antar
// frame / menyentak di jeda tanda baca. Tetap 0 total di jeda gag & diam.
export function mouthAt(speaker, t) {
  const weights = [4, 4, 3, 3, 2, 2, 1, 1];
  let sum = 0;
  for (let k = 0; k < weights.length; k++) {
    sum += weights[k] * mouthRaw(speaker, t - k / 60);
  }
  return clamp01(sum / 20);
}

// --------------------------------------------------------------- ekspresi
// 'percaya' | 'kaget' | 'malu' | 'netral' | 'senang' | 'datar'
const EXPRESSIONS = {
  Bimo: [[0,'senang'],[9.2,'datar'],[12,'malu'],[18.8,'kaget'],[21.4,'datar'],[28.4,'kaget'],[35.2,'percaya'],[45.6,'kaget'],[52.8,'malu'],[61,'malu']],
  Lala: [[0,'datar'],[5,'datar'],[12,'senang'],[18.8,'kaget'],[28.4,'datar'],[33.8,'kaget'],[38,'percaya'],[48.8,'kaget'],[51.6,'kaget'],[61,'datar']],
  'Pak Dedi': [[0,'senang'],[9.2,'senang'],[18.8,'malu'],[23.8,'kaget'],[31.2,'senang'],[40.6,'senang'],[61,'senang']],
};

export function expressionAt(character, t) {
  const table = EXPRESSIONS[character];
  if (!table) return 'netral';
  let current = table[0][1];
  for (const [at, expr] of table) if (t >= at) current = expr;
  return current;
}

// ----------------------------------------------------------------- gestur
// Napas hidup: osilasi sangat kecil & beda fase per tokoh, supaya badan
// tidak pernah beku total (tapi juga tidak glide).
const BREATH_PHASE = { Bimo: 0, Lala: 2.1, 'Pak Dedi': 4.2 };
function breath(character, t) {
  const phase = BREATH_PHASE[character] ?? 0;
  return Math.sin((2 * Math.PI * t) / 3.4 + phase);
}

// Keyframe lengan/kepala/badan per tokoh: [t, armL, armR, headTilt, lean]
const GESTURE_KEYS = {
  "Bimo": [
    [0, -12, -20, 0, 2],
    [2.8, -15, -70, 0, 4],
    [6.4, -12, -15, 3, 1],
    [9.2, -12, -80, -3, 5],
    [14.4, -12, -15, 0, 2],
    [17, -15, -60, 0, 4],
    [18.8, -70, -70, 0, -2],
    [23.8, -12, -15, 0, 2],
    [26.4, -15, -65, 0, 4],
    [28.4, -40, -40, 0, 0],
    [35.2, -20, -85, -4, 6],
    [38, -25, -70, 4, 5],
    [43, -15, -60, 0, 4],
    [45.6, -70, -70, 0, -3],
    [52.8, -30, -45, 8, 1],
    [57.6, -10, -140, 6, 2],
    [61, -10, -140, 6, 2],
  ],
  "Lala": [
    [0, -12, -12, 0, 1],
    [5, -12, -30, -9, 2],
    [6.4, -12, -75, 3, 4],
    [12, -45, -45, 0, -2],
    [14.4, -12, -12, 0, 1],
    [18.8, -12, -85, 3, 5],
    [21.4, -14, -16, -4, 1],
    [28.4, -12, -75, -5, 3],
    [33.8, -50, -50, 0, -2],
    [38, -15, -85, 3, 5],
    [45.6, -12, -12, 0, 1],
    [48.8, -60, -60, 0, -3],
    [51.6, -85, -85, 0, -4],
    [55.2, -14, -30, -6, 1],
    [61, -14, -30, 0, 2],
  ],
  "Pak Dedi": [
    [0, -20, -85, -3, 6],
    [2.8, -15, -40, 0, 3],
    [6.4, -15, -20, 0, 2],
    [12, -30, -70, 5, 5],
    [14.4, -20, -85, -3, 6],
    [17, -40, -40, 0, 3],
    [21.4, -20, -55, 7, 3],
    [23.8, -70, -85, 0, 5],
    [26.4, -40, -70, 0, 4],
    [31.2, -15, -75, 0, 5],
    [35.2, -12, -15, 0, 1],
    [40.6, -20, -80, -4, 5],
    [45.6, -20, -90, -3, 7],
    [48.8, -25, -80, 4, 6],
    [51.6, -15, -30, 0, 2],
    [55.2, -20, -95, -3, 6],
    [57.6, -15, -60, 0, 3],
    [61, -15, -60, 0, 3],
  ],
};

export function gestureAt(character, t) {
  const keys = GESTURE_KEYS[character];
  const b = breath(character, t);
  if (!keys) return { armL: 0, armR: 0, headTilt: b * 0.6, lean: b * 0.5 };
  const col = (idx) => track(keys.map((k) => [k[0], k[idx]]), t);
  let armL = col(1);
  let armR = col(2);
  let headTilt = col(3) + b * 0.7;
  let lean = col(4) + b * 0.6;

  if (character === 'Bimo') { const wave = envelope(t, 57.6, 61, 0.25); if (wave>0) armR += Math.sin(2*Math.PI*1.6*t)*16*wave; }
  return { armL, armR, headTilt, lean };
}
