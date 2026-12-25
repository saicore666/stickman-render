// komposisi.js (H4) — komposisi frameAll Versi B Loop2 task-504. Lihat ../../SPEC.md.
// Segmen: POV f228-298, reveal f1508-1628 (transisi masuk f1508-1515, keluar
// f1617-1628), selain itu scene.frame + phone overlay. Caption sekali paling
// atas pada segmen POV/reveal (pov/reveal/phone tidak menggambar caption),
// dan di cabang biasa caption digambar ulang di atas phone (H4c/B6).
import * as scene from './scene.js';
import { drawPhoneOverlay } from './phone.js';
import { drawPOV } from './pov.js';
import { drawReveal } from './reveal.js';

const FPS = 30;
const POV_A = 228, POV_B = 298;          // inklusif, 7.600-9.933 (f299 base)
const REV_A = 1508, REV_B = 1628;        // inklusif, 50.267-54.267 (f1629 base)
const IN_A = 1508, IN_B = 1515;          // transisi masuk reveal (8 frame)
const OUT_A = 1617, OUT_B = 1628;        // transisi keluar reveal

const clamp01 = v => Math.min(1, Math.max(0, v));
// smoothstep: turunan 0 di kedua ujung -> seam tak menyentak.
const ease = p => { p = clamp01(p); return p * p * (3 - 2 * p); };

// Gambar fn(c,t) diskala s terhadap pusat (cx,cy) dengan alpha a.
// clipCaption: potong di y<1446 (koordinat fn) supaya caption fn tidak ikut
// ter-blend — caption final digambar sekali sesudahnya (H3b: teks caption
// base beku yang ter-zoom bocor di bawah/samping kotak final).
function layer(c, t, s, a, fn, cx = 540, cy = 960, clipCaption = false) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha = a;
  if (s !== 1) { c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); }
  if (clipCaption) { c.beginPath(); c.rect(0, 0, 1080, 1446); c.clip(); }
  fn(c, t);
  c.restore();
}

// scene.frame ikut menggambar captionnya sendiri; caption itu akan tertimpa
// caption final (kotak cuma rgba .88 -> teks dobel/ghost) atau tertutup
// phone yang masuk/keluar. Tutup persis geometri kotak caption scene.js
// (rr 64,1446,836,282,r34) dengan warna dasar opak sebelum caption final
// digambar sekali di atasnya.
function captionBacking(c) {
  c.save();
  c.fillStyle = '#0a0a12';
  c.beginPath();
  c.roundRect(64, 1446, 836, 282, 34);
  c.fill();
  c.restore();
}

// Blend keluar reveal (H4c/A14): drawReveal MENIMPA globalAlpha (=1 di
// reveal.js), jadi alpha layer biasa tidak pernah terlihat — reveal opak
// sampai f1627 lalu hard-cut f1628 (MAD 57,9, audit H3b). Render reveal ke
// offscreen dulu, baru tempel dengan alpha+transformasi nyata: mengecil
// 1->0,80 dan bergeser -130px ke cluster tokoh base scene8 (Raka185/
// Bimo430/Sari300 vs reveal 368/712/195) sambil alpha (1-p)^1,35, jadi
// ghost dobel posisi-jauh cepat menipis dan tokoh reveal mendekati ukuran/
// posisi base. p=0 (f1617) identitas alpha 1 = reveal utuh kontinu dari
// f1616; p=1 (f1628) alpha 0 = base utuh, f1629 base penuh, tanpa hard-cut.
let offCache = null;
function revealBlendOut(c, t, p) {
  const a = Math.pow(1 - p, 1.35);
  if (a <= 0) return;
  const s = 1 - 0.20 * p, dx = -130 * p, dy = 8 * p;
  const W = c.canvas && c.canvas.width, H = c.canvas && c.canvas.height;
  if (!W || !H) { drawReveal(c, t); return; }  // fallback: tanpa offscreen
  if (!offCache || offCache.width !== W || offCache.height !== H)
    offCache = new c.canvas.constructor(W, H);
  const oc = offCache.getContext('2d');
  oc.save();
  oc.clearRect(0, 0, W, H);
  oc.scale(W / 1080, H / 1920);   // koordinat logis sama seperti ctx utama
  drawReveal(oc, t);
  // Feather tepi layer: layer yang mengecil menyisakan tepi persegi inset
  // yang keras di atas base; lunakkan 150*p px di tiap sisi (p=0 tanpa
  // feather, f1617 reveal tetap utuh persis f1616).
  const fw = 150 * p;
  if (fw > 1) {
    oc.globalAlpha = 1;
    oc.globalCompositeOperation = 'destination-out';
    const grad = (x0, y0, x1, y1) => {
      const g = oc.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      return g;
    };
    oc.fillStyle = grad(0, 0, fw, 0); oc.fillRect(0, 0, fw, 1920);
    oc.fillStyle = grad(1080, 0, 1080 - fw, 0); oc.fillRect(1080 - fw, 0, fw, 1920);
    oc.fillStyle = grad(0, 0, 0, fw); oc.fillRect(0, 0, 1080, fw);
    oc.fillStyle = grad(0, 1920, 0, 1920 - fw); oc.fillRect(0, 1920 - fw, 1080, fw);
    oc.globalCompositeOperation = 'source-over';
  }
  oc.restore();
  c.save();
  c.globalAlpha = a;
  c.translate(540 + dx, 960 + dy); c.scale(s, s); c.translate(-540, -960);
  c.drawImage(offCache, 0, 0, 1080, 1920);
  c.restore();
}

export function frameAll(c, t) {
  const f = Math.round(t * FPS);
  c.save();
  c.clearRect(0, 0, 1080, 1920);

  if (f >= POV_A && f <= POV_B) {
    drawPOV(c, t);
    drawPhoneOverlay(c, t);   // HP kecil bawah-kanan, lengan tak menutup caption
    scene.drawCaption(c, t);  // sekali, paling atas
  } else if (f >= REV_A && f <= REV_B) {
    if (f <= IN_B) {
      // Masuk anti-spoiler (catatan H5+H8): JANGAN blend base frame(t)
      // jeda — itu komposisi spoiler utuh Raka-papan-Bimo-BuSari, alpha
      // samar pun membocorkan. Pakai base BEKU t=50.20 (scene7 Raka
      // tunggal, belum jeda, tanpa papan/Bimo) di-zoom 1.0->1.5 berpusat
      // Raka (330,770; H4e mengikuti cx330 H5c) sambil alpha (1-p)^1,35 -> 0
      // selama 8 frame di atas
      // reveal close-up (ghost menipis lebih cepat). Base beku di-clip
      // y<1446: caption lamanya ("Aku yang ngetuk barusan.") tidak ikut
      // ter-zoom bocor di bawah kotak (H3b). Tanpa captionBacking di sini:
      // kotak caption kosong jeda tetap persis seperti frame reveal biasa.
      // f1508 p=0 = base pra-jeda utuh (kontinu dari f1507), f1515 p=1 =
      // reveal utuh; wide reveal sendiri baru settle 51.30 (H3), jadi
      // f1508-1537 wide utuh tak terbaca. HP sudah turun keluar sebelum
      // 50.253 (H1), tak ada phone overlay di segmen ini.
      const p = ease((f - IN_A) / (IN_B - IN_A));
      drawReveal(c, t);
      layer(c, 50.20, 1 + 0.18 * p, Math.pow(1 - p, 2.1), scene.frame, 330, 770, true); // H4f: zoom SPEC 1.18 + alpha cepat, ghost blend masuk dilunakkan
    } else if (f >= OUT_A) {
      // Keluar: base scene8 di bawah; reveal offscreen mengecil+bergeser
      // ke cluster base sambil alpha turun (lihat revealBlendOut).
      const p = ease((f - OUT_A) / (OUT_B - OUT_A));
      scene.frame(c, t);
      revealBlendOut(c, t, p);
      captionBacking(c);
    } else {
      drawReveal(c, t);
    }
    scene.drawCaption(c, t);  // sekali, paling atas sesudah blend
  } else {
    scene.frame(c, t);        // sudah termasuk caption
    drawPhoneOverlay(c, t);
    // B6: HP yang masuk/keluar (mis. 58.95, 39.30, f175) badannya turun
    // menutup kotak caption. Gambar ulang kotak opak persis geometri +
    // caption sekali di ATAS phone supaya teks selalu terbaca utuh tanpa
    // dobel/ghost (caption lama di scene.frame tertutup backing). Hanya
    // saat ada dialog aktif: kotak caption kosong (jeda antar-dialog)
    // TIDAK diubah sama sekali, dan endcard (tanpa caption) tak ditimpa.
    if (scene.lineAt(t) && t < scene.TL.endcard) {
      captionBacking(c);
      scene.drawCaption(c, t);
    }
  }

  c.restore();
}
