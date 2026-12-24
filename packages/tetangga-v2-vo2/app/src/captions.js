// captions.js — Versi A "Orang Sok Tahu yang Menyebalkan" (task 389, pembantu 3)
// Karaoke caption + counter sok tahu untuk canvas 1080x1920, deterministik seek(t).
// Data caption persis fondasi task-382/caption.json (27 caption, 59 dtk).
// Tidak ada spoiler: punchline "aku tidak tahu" baru tampil 49,4 dtk,
// counter tidak tampil sebelum 0,4 dtk.

export const CAPTION_BOX = { left: 106, top: 1205, width: 768, height: 245 };

const FONT_FAMILY = 'system-ui, "Segoe UI", Roboto, sans-serif';
const BASE_FONT_SIZE = 60;
const HIGHLIGHT_COLOR = '#FFC400';
const OUTLINE_COLOR = '#263238';
// Jadwal perubahan nilai counter (dari caption.json fondasi) — hanya untuk
// timing pop; nilai yang ditampilkan selalu dari counter.value timeline.
const COUNTER_SCHEDULE = [0.4, 14.047, 23.722, 29.829, 69.987];

export const CAPTIONS = [
 {
  "id": 1,
  "start": 0.3,
  "end": 2.136,
  "speaker": "Narator",
  "text": "Garasi ini punya Bimo.",
  "highlight": [
   "garasi"
  ]
 },
 {
  "id": 2,
  "start": 2.136,
  "end": 4.055,
  "speaker": "Narator",
  "text": "Isinya? Punya tetangga.",
  "highlight": [
   "tetangga"
  ]
 },
 {
  "id": 3,
  "start": 4.655,
  "end": 5.612,
  "speaker": "Bimo",
  "text": "Motor gue parkir di",
  "highlight": []
 },
 {
  "id": 4,
  "start": 5.612,
  "end": 6.318,
  "speaker": "Bimo",
  "text": "mana lagi ini?",
  "highlight": []
 },
 {
  "id": 5,
  "start": 6.868,
  "end": 8.751,
  "speaker": "Lala",
  "text": "Di jalan. Kayak kemarin.",
  "highlight": [
   "jalan"
  ]
 },
 {
  "id": 6,
  "start": 8.751,
  "end": 10.32,
  "speaker": "Lala",
  "text": "Dan kemarinnya lagi.",
  "highlight": []
 },
 {
  "id": 7,
  "start": 11.17,
  "end": 13.097,
  "speaker": "Narator",
  "text": "Awalnya, cuma titip sebentar.",
  "highlight": [
   "sebentar"
  ]
 },
 {
  "id": 8,
  "start": 13.747,
  "end": 15.685,
  "speaker": "Pak Dedi",
  "text": "Bimo, titip sepeda sebentar",
  "highlight": [
   "sepeda",
   "sebentar"
  ]
 },
 {
  "id": 9,
  "start": 15.685,
  "end": 16.906,
  "speaker": "Pak Dedi",
  "text": "ya. Sebentar aja.",
  "highlight": [
   "sebentar"
  ]
 },
 {
  "id": 10,
  "start": 17.456,
  "end": 19.556,
  "speaker": "Bimo",
  "text": "Siap, Pak Dedi. Santai aja.",
  "highlight": []
 },
 {
  "id": 11,
  "start": 20.356,
  "end": 22.722,
  "speaker": "Narator",
  "text": "Tapi sebentarnya... naik kelas.",
  "highlight": []
 },
 {
  "id": 12,
  "start": 23.422,
  "end": 24.859,
  "speaker": "Pak Dedi",
  "text": "Titip kulkas bekas dulu",
  "highlight": [
   "kulkas"
  ]
 },
 {
  "id": 13,
  "start": 24.859,
  "end": 26.171,
  "speaker": "Pak Dedi",
  "text": "ya, rumah lagi penuh.",
  "highlight": []
 },
 {
  "id": 14,
  "start": 26.771,
  "end": 28.879,
  "speaker": "Bimo",
  "text": "Iya, Pak... taruh aja di pojok.",
  "highlight": []
 },
 {
  "id": 15,
  "start": 29.529,
  "end": 31.503,
  "speaker": "Pak Dedi",
  "text": "Sekalian tenda hajatan. Buat",
  "highlight": [
   "tenda"
  ]
 },
 {
  "id": 16,
  "start": 31.503,
  "end": 32.843,
  "speaker": "Pak Dedi",
  "text": "acara minggu depan.",
  "highlight": []
 },
 {
  "id": 17,
  "start": 33.443,
  "end": 35.045,
  "speaker": "Lala",
  "text": "Minggu depan yang mana,",
  "highlight": []
 },
 {
  "id": 18,
  "start": 35.045,
  "end": 36.577,
  "speaker": "Lala",
  "text": "Pak? Ini udah sebulan.",
  "highlight": [
   "sebulan"
  ]
 },
 {
  "id": 19,
  "start": 37.427,
  "end": 40.134,
  "speaker": "Narator",
  "text": "Garasi penuh. Motor Bimo yang ngalah.",
  "highlight": [
   "garasi"
  ]
 },
 {
  "id": 20,
  "start": 40.734,
  "end": 42.274,
  "speaker": "Bimo",
  "text": "Gue yang punya garasi, gue",
  "highlight": [
   "garasi"
  ]
 },
 {
  "id": 21,
  "start": 42.274,
  "end": 43.518,
  "speaker": "Bimo",
  "text": "yang parkir di jalan.",
  "highlight": [
   "jalan"
  ]
 },
 {
  "id": 22,
  "start": 44.218,
  "end": 45.809,
  "speaker": "Lala",
  "text": "Udah. Mulai hari ini,",
  "highlight": []
 },
 {
  "id": 23,
  "start": 45.809,
  "end": 47.4,
  "speaker": "Lala",
  "text": "garasi kita berbayar.",
  "highlight": [
   "garasi",
   "berbayar"
  ]
 },
 {
  "id": 24,
  "start": 48.25,
  "end": 49.745,
  "speaker": "Narator",
  "text": "Sore itu, Lala pasang",
  "highlight": []
 },
 {
  "id": 25,
  "start": 49.745,
  "end": 51.312,
  "speaker": "Narator",
  "text": "tarif di pintu garasi.",
  "highlight": [
   "tarif",
   "garasi"
  ]
 },
 {
  "id": 26,
  "start": 51.912,
  "end": 54.027,
  "speaker": "Lala",
  "text": "Titipan lewat tiga hari, bayar",
  "highlight": []
 },
 {
  "id": 27,
  "start": 54.027,
  "end": 56.072,
  "speaker": "Lala",
  "text": "per hari. Berlaku buat semua.",
  "highlight": [
   "semua"
  ]
 },
 {
  "id": 28,
  "start": 56.722,
  "end": 57.989,
  "speaker": "Pak Dedi",
  "text": "Wah, kalau gitu saya",
  "highlight": []
 },
 {
  "id": 29,
  "start": 57.989,
  "end": 59.192,
  "speaker": "Pak Dedi",
  "text": "bayar sekarang aja.",
  "highlight": [
   "sekarang"
  ]
 },
 {
  "id": 30,
  "start": 59.742,
  "end": 60.738,
  "speaker": "Bimo",
  "text": "Nah, gitu dong, Pak.",
  "highlight": []
 },
 {
  "id": 31,
  "start": 61.688,
  "end": 63.247,
  "speaker": "Pak Dedi",
  "text": "Tapi pinjam uangnya dulu",
  "highlight": [
   "pinjam"
  ]
 },
 {
  "id": 32,
  "start": 63.247,
  "end": 64.805,
  "speaker": "Pak Dedi",
  "text": "ya, buat bayar tarifnya.",
  "highlight": []
 },
 {
  "id": 33,
  "start": 65.805,
  "end": 68.187,
  "speaker": "Lala",
  "text": "Jadi... bayar pakai uang pinjaman?",
  "highlight": []
 },
 {
  "id": 34,
  "start": 69.087,
  "end": 71.311,
  "speaker": "Pak Dedi",
  "text": "Tenang. Kwitansinya saya titip",
  "highlight": [
   "kwitansinya"
  ]
 },
 {
  "id": 35,
  "start": 71.311,
  "end": 72.72,
  "speaker": "Pak Dedi",
  "text": "di garasi sekalian.",
  "highlight": [
   "garasi"
  ]
 },
 {
  "id": 36,
  "start": 73.57,
  "end": 76.05,
  "speaker": "Narator",
  "text": "Garasi kami, gudang dia. Sampai",
  "highlight": [
   "garasi",
   "gudang"
  ]
 },
 {
  "id": 37,
  "start": 76.05,
  "end": 78.21,
  "speaker": "Narator",
  "text": "jumpa di bagian berikutnya.",
  "highlight": []
 }
];

// Caption aktif pada waktu t (start <= t < end), atau null di celah gag/diam.
export function captionAt(t) {
  for (const caption of CAPTIONS) {
    if (t >= caption.start && t < caption.end) return caption;
  }
  return null;
}

function normalizeWord(word) {
  return word.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, '');
}

function isHighlight(caption, word) {
  const norm = normalizeWord(word);
  return (caption.highlight || []).some((h) => normalizeWord(h) === norm);
}

// Bobot durasi kata: proporsional panjang kata, plus jeda ekstra sesudah
// tanda baca (jeda itu menempel di akhir kata tersebut, jadi interval kata
// tetap berurutan rapat tanpa celah). Kata terakhir tidak dapat jeda ekstra.
function wordWeight(word, isLast) {
  const letters = word.replace(/[^\p{L}\p{N}]/gu, '').length;
  let weight = Math.max(2, letters);
  if (!isLast) {
    if (/(…|\.\.\.)$/.test(word)) weight += 3;
    else if (/[.?!]$/.test(word)) weight += 2.5;
    else if (/—$/.test(word)) weight += 2;
    else if (/[,;:]$/.test(word)) weight += 1.5;
  }
  return weight;
}

// Timing tiap kata di dalam interval caption; total pas [start, end],
// berurutan rapat (end kata = start kata berikutnya), kata terakhir
// berakhir tepat di caption.end.
export function wordTimings(caption) {
  const words = caption.text.split(/\s+/).filter(Boolean);
  const weights = words.map((w, i) => wordWeight(w, i === words.length - 1));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const duration = caption.end - caption.start;
  let cursor = caption.start;
  return words.map((text, i) => {
    const start = cursor;
    const end =
      i === words.length - 1
        ? caption.end
        : start + (duration * weights[i]) / totalWeight;
    cursor = end;
    return { text, start, end, highlight: isHighlight(caption, text) };
  });
}

// Keadaan karaoke pada t: null bila tidak ada caption aktif (celah gag/diam).
export function karaokeAt(t) {
  const caption = captionAt(t);
  if (!caption) return null;
  const words = wordTimings(caption).map((w) => ({
    ...w,
    state: t >= w.end ? 'done' : t >= w.start ? 'active' : 'todo',
  }));
  return {
    caption,
    words,
    progress: (t - caption.start) / (caption.end - caption.start),
  };
}

function clamp01(v) {
  return Math.min(1, Math.max(0, v));
}

function easeOutCubic(v) {
  return 1 - Math.pow(1 - v, 3);
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

// Bungkus kata karaoke jadi baris-baris <= maxWidth memakai measureText asli.
// Mulai font 60; caption terpanjang yang tidak muat 2 baris di 60px dikecilkan
// bertahap (langkah 2px, lantai 36px) supaya janji "maks 2 baris" selalu pegang
// tanpa pernah membuang kata.
function layoutCaption(ctx, words) {
  const maxWidth = CAPTION_BOX.width - 48;
  for (let fontSize = BASE_FONT_SIZE; fontSize >= 36; fontSize -= 2) {
    ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
    const spaceWidth = ctx.measureText(' ').width;
    const measured = words.map((w) => ({ ...w, width: ctx.measureText(w.text).width }));
    const lines = [];
    let line = [];
    let lineWidth = 0;
    for (const word of measured) {
      const added = line.length === 0 ? word.width : lineWidth + spaceWidth + word.width;
      if (line.length > 0 && added > maxWidth) {
        lines.push({ words: line, width: lineWidth });
        line = [word];
        lineWidth = word.width;
      } else {
        line.push(word);
        lineWidth = added;
      }
    }
    if (line.length > 0) lines.push({ words: line, width: lineWidth });
    if (lines.length <= 2 || fontSize === 36) {
      return { fontSize, spaceWidth, lines };
    }
  }
  return null; // tidak tercapai: loop selalu return di fontSize 36
}

// Gambar caption karaoke di koordinat penuh canvas 1080x1920.
// Return caption yang digambar, atau null bila celah gag/diam (tidak gambar apa-apa).
export function drawCaptions(ctx, t) {
  const karaoke = karaokeAt(t);
  if (!karaoke) return null;
  const { caption, words } = karaoke;

  const { fontSize, spaceWidth, lines } = layoutCaption(ctx, words);
  const lineHeight = fontSize * 1.2; // 72 pada font 60
  const padX = 24;
  const padY = 26;
  const textWidth = Math.max(...lines.map((l) => l.width));
  const pillWidth = Math.min(CAPTION_BOX.width, textWidth + padX * 2);
  const pillHeight = lines.length * lineHeight + padY * 2;
  const boxCx = CAPTION_BOX.left + CAPTION_BOX.width / 2;
  const boxCy = CAPTION_BOX.top + CAPTION_BOX.height / 2;
  const pillX = boxCx - pillWidth / 2;
  const pillY = boxCy - pillHeight / 2;

  // Pop masuk 0,12 dtk: scale 0,92 -> 1 dari tengah box, halus (easeOutCubic).
  const popP = clamp01((t - caption.start) / 0.12);
  const popScale = 0.92 + 0.08 * easeOutCubic(popP);

  ctx.save();
  ctx.translate(boxCx, boxCy);
  ctx.scale(popScale, popScale);
  ctx.translate(-boxCx, -boxCy);

  // Pill latar gelap semi-transparan, hanya setinggi teks.
  roundRectPath(ctx, pillX, pillY, pillWidth, pillHeight, 36);
  ctx.fillStyle = 'rgba(18, 24, 28, 0.78)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.stroke();

  ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  lines.forEach((line, lineIndex) => {
    const cy = pillY + padY + lineHeight * (lineIndex + 0.5);
    let x = boxCx - line.width / 2; // rata tengah per baris
    for (const word of line.words) {
      const wordCx = x + word.width / 2;
      if (word.state === 'active') {
        // Kata aktif: pill kuning + teks hitam + pop scale maks 1,08 halus
        // (envelope sinus: 1 di awal kata, 1,08 di tengah, kembali 1 di akhir).
        const wordP = clamp01((t - word.start) / Math.max(0.001, word.end - word.start));
        const scale = 1 + 0.08 * Math.sin(Math.PI * wordP);
        ctx.save();
        ctx.translate(wordCx, cy);
        ctx.scale(scale, scale);
        roundRectPath(
          ctx,
          -word.width / 2 - 12,
          -lineHeight / 2 + 4,
          word.width + 24,
          lineHeight - 8,
          20,
        );
        ctx.fillStyle = HIGHLIGHT_COLOR;
        ctx.fill();
        ctx.fillStyle = '#111111';
        ctx.fillText(word.text, -word.width / 2, 2);
        ctx.restore();
      } else {
        // Selesai: warna penuh. Belum tampil redup: putih 55%, highlight
        // kuning 72% agar kontrasnya tidak jatuh terlalu rendah.
        const base = word.highlight ? '255, 196, 0' : '255, 255, 255';
        const alpha = word.state === 'done' ? 1 : word.highlight ? 0.72 : 0.55;
        ctx.lineWidth = Math.max(6, fontSize * 0.14);
        ctx.strokeStyle = OUTLINE_COLOR;
        ctx.globalAlpha = alpha;
        ctx.strokeText(word.text, x, cy + 2);
        ctx.fillStyle = `rgba(${base}, ${alpha})`;
        ctx.fillText(word.text, x, cy + 2);
        ctx.globalAlpha = 1;
      }
      x += word.width + spaceWidth;
    }
  });

  ctx.restore();
  return caption;
}

function drawHeart(ctx, cx, cy, size) {
  const s = size / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.85);
  ctx.bezierCurveTo(cx - s * 1.25, cy + s * 0.05, cx - s * 0.95, cy - s * 0.95, cx, cy - s * 0.3);
  ctx.bezierCurveTo(cx + s * 0.95, cy - s * 0.95, cx + s * 1.25, cy + s * 0.05, cx, cy + s * 0.85);
  ctx.closePath();
  ctx.fillStyle = '#E53935';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#263238';
  ctx.stroke();
}

// Counter sok tahu kiri-atas. counter={value,spin,heart} dari timeline;
// nilai ditampilkan apa adanya dari counter.value (termasuk saat spin 42-43,2
// berputar 78->100, timeline yang menghitung). Tidak tampil sebelum 0,4 dtk.
// Return true bila digambar, false bila belum waktunya / counter kosong.
export function drawCounter(ctx, t, counter) {
  if (t < COUNTER_SCHEDULE[0] || !counter) return false;
  if (!counter.heart && !Number.isFinite(counter.value)) return false;

  const x = 115;
  const y = 360;
  const w = 600;
  const h = 110;
  const cx = x + w / 2;
  const cy = y + h / 2;

  // Pop scale saat nilai baru berubah menurut jadwal counter.
  let lastChange = COUNTER_SCHEDULE[0];
  for (const at of COUNTER_SCHEDULE) {
    if (at <= t) lastChange = at;
  }
  const sinceChange = t - lastChange;
  const popScale =
    sinceChange < 0.4 ? 1 + 0.16 * Math.sin(Math.PI * (sinceChange / 0.4)) : 1;
  // Saat spin, pill bergoyang kecil; angkanya tetap dari counter.value.
  const wobble = (counter.spin > 0 && counter.spin < 1) ? Math.sin(t * 22) * 0.035 : 0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(wobble);
  ctx.scale(popScale, popScale);
  ctx.translate(-cx, -cy);

  roundRectPath(ctx, x, y, w, h, 55);
  ctx.fillStyle = HIGHLIGHT_COLOR;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#111111';
  ctx.textAlign = 'left';
  ctx.font = `800 34px ${FONT_FAMILY}`;
  ctx.fillText('TITIPAN DI GARASI', x + 34, cy + 2);

  if (counter.heart) {
    drawHeart(ctx, x + w - 82, cy, 62);
  } else {
    ctx.textAlign = 'right';
    ctx.font = `800 64px ${FONT_FAMILY}`;
    ctx.fillText(String(Math.round(counter.value)), x + w - 38, cy + 4);
  }

  ctx.restore();
  return true;
}
