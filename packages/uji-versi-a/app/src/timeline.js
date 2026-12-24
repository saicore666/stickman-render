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

export const DURATION = 59;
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
  { id: 'hook',            start: 0,    end: 3,    camera: { x: -0.10, y: 0.02, zoom: 1.12 }, focus: 'raka',  mood: 'sigap-lucu',
    props: ['menu', 'kursi', 'gelas-kopi', 'counter'] },
  { id: 'setup',           start: 3,    end: 10,   camera: { x: 0,     y: 0,    zoom: 1.00 }, focus: 'semua', mood: 'ceria-warung',
    props: ['meja', 'gelas-kopi', 'papan-menu', 'lampu-gantung', 'counter'] },
  { id: 'kopi',            start: 10,   end: 19,   camera: { x: -0.16, y: -0.04, zoom: 1.18 }, focus: 'gelas', mood: 'pizzicato-tegang-lucu', // tumpah 15.7
    props: ['gelas-kopi', 'sendok', 'tumpahan-kopi', 'lap', 'counter'] },
  { id: 'wifi',            start: 19,   end: 28,   camera: { x: 0.10,  y: 0.08, zoom: 1.10 }, focus: 'kabel', mood: 'percaya-diri-lalu-gerah', // kipas mati 23.2
    props: ['nampan-pesanan', 'router', 'kabel', 'steker', 'kipas', 'counter'] },
  { id: 'hujan',           start: 28,   end: 38,   camera: { x: -0.06, y: 0.10, zoom: 1.06 }, focus: 'raka',  mood: 'optimis-lalu-basah',
    props: ['jendela', 'langit', 'hujan', 'tetes-atap', 'counter'] },
  { id: 'koreksi-narator', start: 38,   end: 42,   camera: { x: -0.14, y: 0.02, zoom: 1.22 }, focus: 'raka',  mood: 'meta-tegang-komedik',
    props: ['counter'] },
  { id: 'counter100',      start: 42,   end: 44,   camera: { x: -0.20, y: 0.14, zoom: 1.28 }, focus: 'counter', mood: 'ding-besar-musik-mati',
    props: ['counter'] },
  { id: 'diam',            start: 44,   end: 47,   camera: { x: 0,     y: 0.02, zoom: 1.08 }, focus: 'semua', mood: 'diam-canggung',
    props: ['counter', 'tetes-hujan'] },
  { id: 'punchline',       start: 47,   end: 50.8, camera: { x: 0.16,  y: 0.02, zoom: 1.20 }, focus: 'nara',  mood: 'hangat-pelan',
    props: ['counter', 'hujan-mereda'] },
  { id: 'traktir',         start: 50.8, end: 56,   camera: { x: 0,     y: 0,    zoom: 1.05 }, focus: 'semua', mood: 'lega-hangat',
    props: ['counter-hati', 'uang', 'gelas-angkat'] },
  { id: 'endcard',         start: 56,   end: 59,   camera: { x: 0,     y: 0,    zoom: 1.00 }, focus: 'cta',   mood: 'outro-cta',
    props: ['endcard', 'pill-cta', 'counter-hati'] },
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
  { at: 0.4, value: 3 },
  { at: 15.7, value: 12 },
  { at: 23.2, value: 37 },
  { at: 30.8, value: 78 },
  { at: 42.0, value: 100 },
];

// Detak montase (prosa naskah): selama tiap gag counter berdetak beberapa
// kali saat Raka mengomentari hal sepele, bukan meloncat sekali di akhir gag.
// Nilai akhir tiap gag tetap persis COUNTER_STEPS fondasi.
export const COUNTER_TICKS = [
  { at: 0.4, value: 3 },
  { at: 10.5, value: 5 }, { at: 12.0, value: 7 }, { at: 13.5, value: 9 },
  { at: 14.8, value: 11 }, { at: 15.7, value: 12 },
  { at: 20.7, value: 18 }, { at: 21.5, value: 24 }, { at: 22.3, value: 31 },
  { at: 23.2, value: 37 },
  { at: 28.3, value: 47 }, { at: 29.2, value: 57 }, { at: 30.0, value: 68 },
  { at: 30.8, value: 78 },
];

export function counterAt(t) {
  let value = 0;
  let lastAt = -Infinity;
  for (const tick of COUNTER_TICKS) {
    if (t >= tick.at) { value = tick.value; lastAt = tick.at; }
  }
  if (t >= 42) lastAt = 42;
  if (t >= 43.2) lastAt = 43.2; // pop pendaratan 100
  // Spin 42-43,2: angka berputar naik 78 -> 100 (easeOut, mendarat 100 di
  // 43,2 lalu ditahan), spin = progres 0..1, spinAngle untuk rotasi pill.
  // Mendarat cepat supaya caption "Counter sok tahu: 100!" tidak mendahului pill lama.
  let spin = 0;
  if (t >= 42 && t < 43.2) {
    spin = clamp01((t - 42) / 1.2);
    const eased = 1 - Math.pow(1 - spin, 3);
    value = Math.round(lerp(78, 100, eased));
  } else if (t >= 43.2) {
    spin = 1;
    value = 100;
  }
  // Pop kecil di tempat tiap angka naik (bukan melayang ke zona UI).
  const sincePop = t - lastAt;
  const pop = sincePop >= 0 && sincePop < 0.45
    ? Math.sin((sincePop / 0.45) * Math.PI) : 0;
  return {
    value,
    visible: t >= COUNTER_STEPS[0].at,
    spin,
    spinAngle: spin * 720,
    heart: t >= 52.5,
    pop,
  };
}

// ------------------------------------------------------------------ dialog
// Tabel dialog naskah (bukan duplikasi caption.json — caption karaoke
// milik modul captions). Teks dipakai mouthAt untuk ritme suku kata.
export const DIALOGS = [
  { speaker: 'Narator', start: 0.0,  end: 3.0,  text: 'Baru duduk lima detik, dia sudah mengoreksi tiga hal.' },
  { speaker: 'Narator', start: 3.0,  end: 5.8,  text: 'Ini Raka, pelanggan paling percaya diri sewarung.' },
  { speaker: 'Raka',    start: 5.8,  end: 8.3,  text: 'Tenang, semua urusan serahkan ke saya.' },
  { speaker: 'Nara',    start: 8.3,  end: 10.0, text: 'Baru juga duduk…' },
  { speaker: 'Raka',    start: 10.0, end: 14.0, text: 'Kopi enak diaduk berlawanan arah jarum jam. Percaya deh.' },
  { speaker: 'Nara',    start: 14.0, end: 15.7, text: 'Terus kenapa gelasmu goyang?' },
  // 15,7-16,7 jeda gag: kopi tumpah, mulut semua tertutup.
  { speaker: 'Raka',    start: 16.7, end: 19.0, text: 'Nah, itu… bagian dari tekniknya.' },
  { speaker: 'Pak',     start: 19.0, end: 20.7, text: 'Wi-Fi-nya lagi lemot, Nak.' },
  { speaker: 'Raka',    start: 20.7, end: 23.2, text: 'Gampang, routernya di-restart. Cabut kabelnya, beres.' },
  // 23,2-24,2 jeda gag: kipas mati.
  { speaker: 'Nara',    start: 24.2, end: 25.9, text: 'Yang mati kipasnya, Ka.' },
  { speaker: 'Raka',    start: 25.9, end: 28.0, text: 'Iya… biar sinyalnya nggak kedinginan.' },
  { speaker: 'Raka',    start: 28.0, end: 30.8, text: 'Santai, langit cerah gini nggak bakal hujan.' },
  // 30,8-32,0 jeda gag: guntur + hujan deras.
  { speaker: 'Nara',    start: 32.0, end: 33.3, text: 'Cerah banget ya?' },
  { speaker: 'Raka',    start: 33.3, end: 35.5, text: 'Itu… hujan lokal. Sangat lokal.' },
  // 35,5-38,0 jeda tertawa: hujan berlanjut, tanpa VO.
  { speaker: 'Narator', start: 38.0, end: 39.3, text: 'Raka pun terdiam—' },
  { speaker: 'Raka',    start: 39.3, end: 42.0, text: 'Koreksi! Saya nggak terdiam, lagi mikir!' },
  // 42-44 counter visual saja; 44-45,5 diam canggung (mulut tertutup total).
  { speaker: 'Pak',     start: 45.5, end: 46.5, text: 'Seratus.' },
  // 46,5-47,0 Raka menarik napas.
  { speaker: 'Nara',    start: 47.0, end: 50.8, text: 'Kadang yang paling berani itu bilang: aku tidak tahu.' },
  { speaker: 'Raka',    start: 50.8, end: 54.2, text: 'Oke, aku nggak tahu. Maaf, kopi kalian aku traktir.' },
  { speaker: 'Pak',     start: 54.2, end: 55.5, text: 'Nah, gitu dong.' },
  // 55,5-56 denting gelas; 56-59 endcard tanpa VO.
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
  Raka: [
    [0, 'percaya'], [15.7, 'kaget'], [16.7, 'percaya'], // tumpah -> sok santai
    [23.2, 'kaget'], [24.2, 'percaya'],                  // kipas mati
    [30.8, 'kaget'], [33.3, 'percaya'],                  // hujan -> tetap yakin
    [38, 'datar'], [39.3, 'percaya'],                    // koreksi narator
    [42, 'kaget'], [44, 'malu'],                         // counter 100 -> diam malu
    [50.8, 'malu'], [52.5, 'senang'],                    // mengaku -> tulus
    [56, 'malu'], [59, 'malu'],                          // endcard melambai malu
  ],
  Nara: [
    [0, 'datar'], [8.3, 'datar'], [14, 'datar'],
    [15.7, 'senang'], [16.7, 'datar'],                   // menahan senyum
    [23.2, 'kaget'], [24.2, 'datar'],
    [30.8, 'datar'], [44, 'datar'],                      // menatap Raka, diam
    [47, 'senang'], [55.5, 'senang'], [59, 'senang'],    // punchline lembut
  ],
  Pak: [
    [0, 'netral'], [19, 'senang'], [23.2, 'kaget'], [25.9, 'netral'],
    [30.8, 'kaget'], [33.3, 'netral'], [42, 'kaget'], [44, 'datar'],
    [45.5, 'datar'], [47, 'senang'], [54.2, 'senang'], [59, 'senang'],
  ],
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
const BREATH_PHASE = { Raka: 0, Nara: 2.1, Pak: 4.2 };
function breath(character, t) {
  const phase = BREATH_PHASE[character] ?? 0;
  return Math.sin((2 * Math.PI * t) / 3.4 + phase);
}

// Keyframe lengan/kepala/badan per tokoh: [t, armL, armR, headTilt, lean]
const GESTURE_KEYS = {
  Raka: [
    [0, -10, -62, 0, 4],        // hook: menunjuk menu
    [0.85, -10, -62, 0, 4],
    [1.15, -10, -18, 3, 5],     // bergeser menunjuk kursi
    [1.85, -10, -18, 3, 5],
    [2.15, -10, -84, -3, 6],    // menunjuk gelas
    [2.75, -10, -84, -3, 6],
    [3.0, -38, -38, 0, 2],      // setup: lipat tangan, dagu naik
    [5.8, -38, -38, -4, 2],
    [6.4, -15, -55, -4, 5],     // menunjuk diri "serahkan ke saya"
    [8.3, -12, -20, 0, 3],
    [10, -25, -70, 4, 8],       // mulai mengaduk (osilasi ditambah di bawah)
    [14, -25, -70, 4, 8],
    [15.7, -95, -95, 0, -3],    // kaget: tangan naik, kopi tumpah
    [16.7, -30, -45, 5, 6],     // mengelap tumpahan sok santai
    [19, -12, -15, 0, 2],
    [20.7, -20, -80, -3, 6],    // berdiri, cabut kabel percaya diri
    [23.2, -20, -80, 0, 4],     // masih memegang kabel
    [25.9, -15, -75, 6, 4],     // senyum dipaksakan, kabel masih di tangan
    [28, -12, -88, -5, 5],      // menunjuk keluar "nggak bakal hujan"
    [30.8, -70, -70, 0, -2],    // guntur: kaget
    [33.3, -15, -30, 7, 3],     // basah, tetap berusaha yakin
    [38, -8, -10, 8, 1],        // terdiam menatap tetesan
    [39.3, -10, -148, -6, 6],   // telunjuk naik: "Koreksi!"
    [44, -10, -148, -6, 6],     // tertahan saat counter spin ke 100
    [45.5, -8, -35, 6, 1],      // telunjuk perlahan turun (44-45,5)
    [47, -6, -12, 9, 0],        // menunduk dengar punchline
    [50.8, -20, -50, 5, 5],     // mengaku + menunjuk pesanan traktir
    [54.2, -12, -20, 2, 3],
    [56, -10, -152, 6, 2],      // endcard melambai (osilasi di bawah)
    [59, -10, -152, 6, 2],
  ],
  Nara: [
    [0, -12, -12, 0, 1],
    [8.3, -12, -12, -9, 1],     // melirik kamera "Baru juga duduk…"
    [9.7, -12, -12, -9, 1],
    [10, -12, -14, 0, 1],
    [14, -12, -78, 3, 4],       // menunjuk gelas goyang
    [15.4, -12, -78, 3, 4],
    [15.7, -45, -45, 0, -2],    // kaget kecil saat tumpah
    [16.7, -14, -16, -4, 1],    // menahan senyum
    [23.2, -40, -40, 0, -2],    // kipas mati
    [24.2, -12, -30, 4, 2],     // "Yang mati kipasnya, Ka."
    [28, -12, -12, 0, 1],
    [32, -14, -25, -7, 1],      // "Cerah banget ya?" datar ke Raka
    [38, -12, -12, 3, 1],
    [44, -10, -10, 5, 1],       // menatap Raka dalam diam
    [47, -18, -35, -3, 4],      // punchline lembut, condong sedikit
    [50.8, -14, -18, 0, 2],
    [55.5, -20, -72, -3, 3],    // angkat gelas, denting
    [56, -14, -30, 0, 2],
    [59, -14, -30, 0, 2],
  ],
  Pak: [
    [0, -15, -15, 0, 1],
    [19, -55, -55, 0, 4],       // membawa pesanan (nampan dua tangan)
    [20.7, -50, -50, 2, 3],
    [23.2, -45, -45, 0, 0],     // kipas mati, kaget
    [25.9, -20, -72, 6, 7],     // diam-diam menyambung kabel kipas
    [27.4, -20, -72, 6, 7],
    [28.3, -15, -20, 0, 2],     // lengan turun perlahan (bukan snap reset pose)
    [30.8, -40, -40, 0, -1],    // guntur
    [33.3, -15, -15, 2, 1],
    [42, -35, -35, 0, 2],       // lihat counter spin
    [44, -12, -12, 4, 1],       // menatap Raka dalam diam
    [45.5, -12, -40, -4, 3],    // "Seratus." sambil lihat counter
    [47, -14, -16, 0, 2],
    [54.2, -30, -60, -3, 5],    // "Nah, gitu dong." hangat
    [56, -14, -25, 0, 2],
    [59, -14, -25, 0, 2],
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

  if (character === 'Raka') {
    // Mengaduk terlalu semangat 10-14: lingkaran kecil cepat di lengan
    // kanan + badan ikut bergoyang; gelas goyang adalah akibat visualnya.
    const stir = envelope(t, 10, 14, 0.3);
    if (stir > 0) {
      armR += Math.sin(2 * Math.PI * 2.2 * t) * 13 * stir;
      armL += Math.cos(2 * Math.PI * 2.2 * t) * 4 * stir;
      lean += Math.sin(2 * Math.PI * 2.2 * t) * 2.2 * stir;
      headTilt += Math.cos(2 * Math.PI * 2.2 * t) * 1.6 * stir;
    }
    // Mengelap tumpahan 16,7-19: usapan bolak-balik pelan sok santai.
    const wipe = envelope(t, 16.7, 19, 0.3);
    if (wipe > 0) armR += Math.sin(2 * Math.PI * 0.9 * t) * 10 * wipe;
    // Melambai endcard 56-59: ayunan pergelangan/lengan kanan.
    const wave = envelope(t, 56, 59, 0.25);
    if (wave > 0) {
      armR += Math.sin(2 * Math.PI * 1.6 * t) * 16 * wave;
      headTilt += Math.sin(2 * Math.PI * 0.8 * t) * 2 * wave;
    }
  }
  if (character === 'Pak') {
    // Nampan pesanan 19-20,7 bergoyang sangat kecil (hidup, bukan glide).
    const tray = envelope(t, 19, 20.7, 0.25);
    if (tray > 0) {
      const sway = Math.sin(2 * Math.PI * 1.1 * t) * 2.5 * tray;
      armL += sway; armR -= sway;
    }
  }
  return { armL, armR, headTilt, lean };
}
