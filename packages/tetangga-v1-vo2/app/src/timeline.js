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

export const DURATION = 68.2;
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
  { id: 'teras', start: 0, end: 7.696, camera: {x:0,y:0,zoom:1.05}, focus:'pak', mood:'ceria', props:[] },
  { id: 'jemuran', start: 7.696, end: 16.797, camera: {x:-0.06,y:0.02,zoom:1.08}, focus:'tangga', mood:'ceria', props:[] },
  { id: 'garasi', start: 16.797, end: 27.315, camera: {x:0.06,y:0.02,zoom:1.08}, focus:'bor', mood:'ceria', props:[] },
  { id: 'hujan', start: 27.315, end: 39.952, camera: {x:0,y:0.04,zoom:1.06}, focus:'payung', mood:'hujan', props:[] },
  { id: 'malam', start: 39.952, end: 64.932, camera: {x:0,y:0,zoom:1.05}, focus:'papan', mood:'malam', props:[] },
  { id: 'endcard', start: 64.932, end: 68.2, camera: {x:0,y:0,zoom:1.0}, focus:'cta', mood:'malam', props:[] },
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
  { at: 1.096, value: 1 }, { at: 17.531, value: 2 }, { at: 28.022, value: 3 }, { at: 54.017, value: 4 },
];
export const COUNTER_TICKS = COUNTER_STEPS;
export function counterAt(t) {
  let value=0,lastAt=-Infinity;
  for(const tick of COUNTER_TICKS){ if(t>=tick.at){value=tick.value;lastAt=tick.at;} }
  const since=t-lastAt;
  const pop=since>=0&&since<0.45?Math.sin((since/0.45)*Math.PI):0;
  return {value,visible:t>=1.096,spin:0,spinAngle:0,heart:false,pop};
}

// dialog
// Tabel dialog naskah (bukan duplikasi caption.json — caption karaoke
// milik modul captions). Teks dipakai mouthAt untuk ritme suku kata.
export const DIALOGS = [
  { speaker: "Pak Dedi", start: 0.25, end: 2.691, text: "Mas Bimo, pinjam tangga ya. Cuma sehari!" },
  { speaker: "Bimo", start: 3.211, end: 5.1, text: "Boleh, Pak. Besok balik ya?" },
  { speaker: "Lala", start: 5.78, end: 6.916, text: "Sehari katanya…" },
  { speaker: "Lala", start: 7.696, end: 10.498, text: "Seminggu kemudian, tangganya masih di sana." },
  { speaker: "Bimo", start: 10.978, end: 13.197, text: "Pak, itu tangga saya buat jemur kerupuk?" },
  { speaker: "Pak Dedi", start: 13.747, end: 16.047, text: "Iya, Mas. Kerupuknya belum kering!" },
  { speaker: "Pak Dedi", start: 16.797, end: 18.714, text: "Sekalian pinjam bor ya, cuma sebentar." },
  { speaker: "Bimo", start: 19.184, end: 20.586, text: "Ya sudah, hati-hati ya, Pak." },
  { speaker: "Lala", start: 21.306, end: 23.972, text: "Bornya balik… mata bornya hilang!" },
  { speaker: "Pak Dedi", start: 24.552, end: 26.515, text: "Mata bornya lagi jalan-jalan, Mas." },
  { speaker: "Pak Dedi", start: 27.315, end: 29.114, text: "Hujan nih! Pinjam payungnya ya?" },
  { speaker: "Bimo", start: 29.614, end: 31.699, text: "Ambil aja, Pak. Hati-hati licin." },
  { speaker: "Lala", start: 32.399, end: 35.075, text: "Payungnya balik… pas musim kemarau." },
  { speaker: "Pak Dedi", start: 35.675, end: 37.65, text: "Nih, Mas. Udah nggak hujan lagi kan?" },
  { speaker: "Lala", start: 38.31, end: 39.172, text: "Ya iyalah, Pak!" },
  { speaker: "Bimo", start: 39.952, end: 42.807, text: "Oke. Mulai sekarang, semua saya catat." },
  { speaker: "Lala", start: 43.327, end: 45.898, text: "Tangga, bor, payung. Tulis yang gede!" },
  { speaker: "Pak Dedi", start: 46.468, end: 47.972, text: "Wah, rapi banget papannya, Mas." },
  { speaker: "Bimo", start: 48.462, end: 51.289, text: "Biar jelas, Pak. Nggak ada yang lupa." },
  { speaker: "Pak Dedi", start: 52.089, end: 55.325, text: "Kalau gitu… papan daftarnya saya pinjam ya?" },
  { speaker: "Pak Dedi", start: 55.945, end: 58.113, text: "Buat catat utang saya ke tetangga sebelah." },
  { speaker: "Lala", start: 58.853, end: 59.354, text: "HAH?!" },
  { speaker: "Bimo", start: 60.034, end: 62.448, text: "Pak… itu papan satu-satunya…" },
  { speaker: "Pak Dedi", start: 63.208, end: 64.932, text: "Cuma sehari kok, Mas. Janji!" },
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
  Bimo: [[0,'senang'],[10.978,'datar'],[13.747,'malu'],[21.306,'kaget'],[24.552,'datar'],[32.399,'kaget'],[39.952,'percaya'],[52.089,'kaget'],[60.034,'malu'],[68.2,'malu']],
  Lala: [[0,'datar'],[5.78,'datar'],[13.747,'senang'],[21.306,'kaget'],[32.399,'datar'],[38.31,'kaget'],[43.327,'percaya'],[55.945,'kaget'],[58.853,'kaget'],[68.2,'datar']],
  'Pak Dedi': [[0,'senang'],[10.978,'senang'],[21.306,'malu'],[27.315,'kaget'],[35.675,'senang'],[46.468,'senang'],[68.2,'senang']],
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
    [3.211, -15, -70, 0, 4],
    [7.696, -12, -15, 3, 1],
    [10.978, -12, -80, -3, 5],
    [16.797, -12, -15, 0, 2],
    [19.184, -15, -60, 0, 4],
    [21.306, -70, -70, 0, -2],
    [27.315, -12, -15, 0, 2],
    [29.614, -15, -65, 0, 4],
    [32.399, -40, -40, 0, 0],
    [39.952, -20, -85, -4, 6],
    [43.327, -25, -70, 4, 5],
    [48.462, -15, -60, 0, 4],
    [52.089, -70, -70, 0, -3],
    [60.034, -30, -45, 8, 1],
    [64.932, -10, -140, 6, 2],
    [68.2, -10, -140, 6, 2],
  ],
  "Lala": [
    [0, -12, -12, 0, 1],
    [5.78, -12, -30, -9, 2],
    [7.696, -12, -75, 3, 4],
    [13.747, -45, -45, 0, -2],
    [16.797, -12, -12, 0, 1],
    [21.306, -12, -85, 3, 5],
    [24.552, -14, -16, -4, 1],
    [32.399, -12, -75, -5, 3],
    [38.31, -50, -50, 0, -2],
    [43.327, -15, -85, 3, 5],
    [52.089, -12, -12, 0, 1],
    [55.945, -60, -60, 0, -3],
    [58.853, -85, -85, 0, -4],
    [63.208, -14, -30, -6, 1],
    [68.2, -14, -30, 0, 2],
  ],
  "Pak Dedi": [
    [0, -20, -85, -3, 6],
    [3.211, -15, -40, 0, 3],
    [7.696, -15, -20, 0, 2],
    [13.747, -30, -70, 5, 5],
    [16.797, -20, -85, -3, 6],
    [19.184, -40, -40, 0, 3],
    [24.552, -20, -55, 7, 3],
    [27.315, -70, -85, 0, 5],
    [29.614, -40, -70, 0, 4],
    [35.675, -15, -75, 0, 5],
    [39.952, -12, -15, 0, 1],
    [46.468, -20, -80, -4, 5],
    [52.089, -20, -90, -3, 7],
    [55.945, -25, -80, 4, 6],
    [58.853, -15, -30, 0, 2],
    [63.208, -20, -95, -3, 6],
    [64.932, -15, -60, 0, 3],
    [68.2, -15, -60, 0, 3],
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

  if (character === 'Bimo') { const wave = envelope(t, 64.932, 68.2, 0.25); if (wave>0) armR += Math.sin(2*Math.PI*1.6*t)*16*wave; }
  return { armL, armR, headTilt, lean };
}
