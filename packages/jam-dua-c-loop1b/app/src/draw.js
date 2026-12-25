// Klip Tes Smooth Jam Dua — Versi C "Gemetar Dulu, Menoleh Belakangan"
// 1080x1920, 10 dtk, 30fps. Aset ilustrasi detail dari template task 528
// (clean plate + pose character sheet dipotong layer), dianimasikan berlapis:
// badan / kepala / rambut dengan lag follow-through, easing kubik di semua
// gerak utama, antisipasi, napas, gemetar terfilter, lampu dip, siluet samar.
const W = 1080, H = 1920;
const clamp01 = v => Math.max(0, Math.min(1, v));
const lerp = (a, b, u) => a + (b - a) * u;
const easeInOutCubic = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const easeOutCubic = u => 1 - Math.pow(1 - u, 3);
const easeInQuad = u => u * u;
// segmen waktu [a,b] -> 0..1 tereasing
const seg = (t, a, b, ease = easeInOutCubic) => ease(clamp01((t - a) / (b - a)));
// dering: pola 1,2 dtk bunyi / 0,8 jeda (kunci naskah C)
const ringOn = t => (t % 2.0) < 1.2;
const ringEnv = t => { const p = t % 2.0; return p < 1.2 ? Math.min(1, p / .06, (1.2 - p) / .08) : 0; };
// gemetar terfilter 7-11Hz, amplitudo tumbuh bertahap (badan gemetar duluan)
function trembleAmp(t) {
  if (t < 1.8) return 0;
  if (t < 5.2) return lerp(0, .95, seg(t, 1.8, 5.2));
  if (t < 7.6) return lerp(.95, 1.5, seg(t, 5.2, 7.6));
  return lerp(1.5, 1.95, seg(t, 7.6, 9.0));
}
const tremX = t => trembleAmp(t) * (Math.sin(t * 52.2) * .62 + Math.sin(t * 67.0 + 1.3) * .38);
const tremY = t => trembleAmp(t) * .7 * (Math.sin(t * 49.0 + .7) * .6 + Math.sin(t * 63.0) * .4);
// napas: siklus memendek saat takut, amplitudo mengecil
const breath = t => Math.sin(t * 3.93 - 1.2) * lerp(1, .45, seg(t, 3.5, 7.5)); // periode 1,6dtk tetap

// Transform karakter global per waktu (dipakai badan/kepala/rambut dgn lag beda)
function charTransform(t) {
  let x = 0, y = 0, rot = 0, sx = 1, sy = 1;
  // terbangun: badan sedikit terangkat pelan 0,8-2,2
  y -= 10 * seg(t, .8, 2.2);
  // antisipasi 1,8-2,5: mundur menjauhi HP (ke kanan) + tunduk, jeda ragu
  const ant = seg(t, 1.8, 2.5);
  x += 4.5 * ant; y += 5 * ant; rot += .010 * ant;
  // menoleh sangat pelan ke HP 2,5-4,2: geser kiri-bawah + miring, overshoot kecil lalu settle
  const turn = seg(t, 2.5, 4.2);
  x += -26 * turn; y += 8 * turn; rot += -.030 * turn;
  const settle = Math.pow(Math.sin(clamp01((t - 4.2) / .55) * Math.PI), 2) * (t >= 4.2 && t < 4.75 ? 1 : 0);
  rot += .006 * settle; x += 2.5 * settle;
  // bahu naik tertahan 5,2-7,6
  y -= 7 * seg(t, 5.2, 7.6);
  // micro-turn balik ke pintu 7,6-8,7 (total kecil), mengunci
  const micro = seg(t, 7.6, 8.7);
  x += 13 * micro; rot += .020 * micro; y -= 3 * micro;
  // napas + gemetar (ambient hidup terus)
  const br = breath(t);
  sy += .0062 * br; sx += .0035 * br; y += 2.2 * br;
  x += tremX(t); y += tremY(t);
  return { x, y, rot, sx, sy };
}

// rect tujuan pose (x,y,w,h) — karakter duduk di kasur, bbox naskah x175-640 y590-1400
export const POSE = {
  sleep: { x: 165, y: 530, w: 510, h: 860 },
  alert: { x: 150, y: 560, w: 560, h: 782 },
  scaredFull: { x: 162, y: 540, w: 505, h: 561 }, // kepala+leher+bahu+kaos utuh
};
const PIVOT = { x: 430, y: 1330 }; // pangkal duduk

function drawLayer(ctx, img, rect, tr, alpha) {
  if (!img || alpha <= .003) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(PIVOT.x + tr.x, PIVOT.y + tr.y);
  ctx.rotate(tr.rot);
  ctx.scale(tr.sx, tr.sy);
  ctx.translate(-PIVOT.x, -PIVOT.y);
  ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
}
// pose berlapis: badan lag 5 frame, kepala memimpin, rambut lag 4 frame + overshoot
function drawPose(ctx, assets, key, rect, t, alpha, headExtra = 0, headAlpha = null, extraX = 0) {
  const body = charTransform(Math.max(0, t - 5 / 30)); body.x += extraX;
  const head = charTransform(t); head.rot += headExtra; head.x += extraX;
  const hair = charTransform(Math.max(0, t - 4 / 30)); hair.x += extraX;
  hair.rot += headExtra * .6 + Math.sin(t * 9.1) * .0016 * (1 + trembleAmp(t));
  hair.y += Math.sin(t * 7.3 + 1) * .8;
  drawLayer(ctx, assets[key + '-body'], rect, body, alpha);
  drawLayer(ctx, assets[key + '-head'], rect, head, headAlpha === null ? alpha : headAlpha);
  // layer hair terpisah tidak digambar: batas feather-nya jadi seam horizontal rambut-dahi;
  // rambut utuh sudah ada di layer head.
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// HP di meja/kasur depan kiri: bergetar ikut pola dering, layar "Ibu" kecil
const PHONE = { x: 108, y: 1152, w: 140, h: 228 };
function drawPhone(ctx, t) {
  const on = ringEnv(t);
  const jx = on * (Math.sin(t * 47) * 1.3 + Math.sin(t * 61 + 2) * .6);
  const jy = on * Math.sin(t * 53 + 1) * 1.0;
  const rot = -.10 + on * Math.sin(t * 43) * .008;
  // cahaya biru dingin menyebar
  const glow = ctx.createRadialGradient(PHONE.x + 80, PHONE.y + 120, 10, PHONE.x + 80, PHONE.y + 120, 430);
  glow.addColorStop(0, `rgba(159,208,255,${.42 + .24 * on})`);
  glow.addColorStop(.45, `rgba(110,165,235,${.13 + .08 * on})`);
  glow.addColorStop(1, 'rgba(80,130,220,0)');
  ctx.fillStyle = glow; ctx.fillRect(PHONE.x - 360, PHONE.y - 330, 880, 900);
  // meja kayu kecil + bayangan kontak (HP tidak melayang)
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  ctx.beginPath(); ctx.ellipse(PHONE.x + 78, PHONE.y + PHONE.h + 16, 118, 20, 0, 0, Math.PI * 2); ctx.fill();
  const wood = ctx.createLinearGradient(0, PHONE.y + PHONE.h - 6, 0, PHONE.y + PHONE.h + 64);
  wood.addColorStop(0, '#5a3d26'); wood.addColorStop(.25, '#43301f'); wood.addColorStop(1, '#241708');
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(PHONE.x - 42, PHONE.y + PHONE.h + 2); ctx.lineTo(PHONE.x + PHONE.w + 46, PHONE.y + PHONE.h - 8);
  ctx.lineTo(PHONE.x + PHONE.w + 30, PHONE.y + PHONE.h + 58); ctx.lineTo(PHONE.x - 26, PHONE.y + PHONE.h + 66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c1c0e'; // badan nakas + laci
  ctx.fillRect(PHONE.x - 34, PHONE.y + PHONE.h + 52, PHONE.w + 76, 58);
  ctx.strokeStyle = 'rgba(255,190,120,.28)'; ctx.lineWidth = 2;
  ctx.strokeRect(PHONE.x - 22, PHONE.y + PHONE.h + 62, PHONE.w + 52, 38);
  ctx.fillStyle = '#c9973f'; ctx.beginPath(); ctx.arc(PHONE.x + PHONE.w/2 + 4, PHONE.y + PHONE.h + 81, 6, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#1d1208';
  ctx.fillRect(PHONE.x - 26, PHONE.y + PHONE.h + 110, 16, 34);
  ctx.fillRect(PHONE.x + PHONE.w + 16, PHONE.y + PHONE.h + 110, 16, 34);
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  ctx.beginPath(); ctx.ellipse(PHONE.x + 74, PHONE.y + PHONE.h + 106, 132, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,120,.20)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(PHONE.x - 42, PHONE.y + PHONE.h + 2); ctx.lineTo(PHONE.x + PHONE.w + 46, PHONE.y + PHONE.h - 8); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(PHONE.x + PHONE.w / 2 + jx, PHONE.y + PHONE.h / 2 + jy);
  ctx.rotate(rot); ctx.transform(1, .045, -.07, 1, 0, 0); // perspektif miring, bukan flat frontal
  // bayangan + bodi
  ctx.fillStyle = 'rgba(0,0,0,.55)'; roundRect(ctx, -PHONE.w / 2 + 7, -PHONE.h / 2 + 12, PHONE.w, PHONE.h, 24); ctx.fill();
  ctx.fillStyle = '#0b0e14'; roundRect(ctx, -PHONE.w / 2 + 10, -PHONE.h / 2 + 5, PHONE.w, PHONE.h, 24); ctx.fill(); // tebal sisi bodi
  const bodyG = ctx.createLinearGradient(-80, -126, 80, 126);
  bodyG.addColorStop(0, '#3a4152'); bodyG.addColorStop(.5, '#14181f'); bodyG.addColorStop(1, '#262c38');
  ctx.fillStyle = bodyG; roundRect(ctx, -PHONE.w / 2, -PHONE.h / 2, PHONE.w, PHONE.h, 24); ctx.fill();
  ctx.strokeStyle = 'rgba(190,215,245,.5)'; ctx.lineWidth = 2; ctx.stroke();
  // layar
  const scr = ctx.createLinearGradient(0, -112, 0, 112);
  scr.addColorStop(0, '#b9dcf7'); scr.addColorStop(.55, '#7db1e2'); scr.addColorStop(1, '#4d7cb0');
  ctx.fillStyle = scr; roundRect(ctx, -PHONE.w / 2 + 9, -PHONE.h / 2 + 11, PHONE.w - 18, PHONE.h - 22, 17); ctx.fill();
  // avatar lingkaran + nama Ibu (satu-satunya teks selain caption/jam)
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.beginPath(); ctx.arc(0, -52, 33, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5a44';
  ctx.beginPath(); ctx.arc(0, -60, 15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -28, 21, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#10233c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 46px CaptionBold, sans-serif';
  ctx.fillText('Ibu', 0, 22);
  // titik dering berdenyut (tanpa tombol/UI lain)
  ctx.fillStyle = `rgba(255,255,255,${.45 + .5 * on})`;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(i * 22, 72, 5.5, 0, Math.PI * 2); ctx.fill(); }
  // kilau kaca diagonal
  ctx.save(); roundRect(ctx, -PHONE.w / 2 + 9, -PHONE.h / 2 + 11, PHONE.w - 18, PHONE.h - 22, 17); ctx.clip();
  const shine = ctx.createLinearGradient(-80, -126, 60, 40);
  shine.addColorStop(0, 'rgba(255,255,255,.34)'); shine.addColorStop(.5, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine; ctx.fillRect(-80, -126, 160, 252); ctx.restore();
  ctx.restore();
}

function drawSweat(ctx, t) {
  const tr = charTransform(t);
  // tetes utama: tumbuh 5,2-5,6 di pelipis, meluncur easeIn 5,6-6,8 ke rahang, jatuh <7,2
  const drops = [
    { x0: 548, y0: 820, x1: 560, y1: 908, grow: [5.2, 5.6], slide: [5.6, 6.8], fall: [6.8, 7.25], r: 11 },
    { x0: 300, y0: 828, x1: 288, y1: 905, grow: [6.5, 7.0], slide: [7.0, 8.6], fall: [9.3, 9.7], r: 7.5 },
  ];
  for (const d of drops) {
    if (t < d.grow[0] || t > d.fall[1]) continue;
    const g = seg(t, d.grow[0], d.grow[1], easeOutCubic);
    const s = seg(t, d.slide[0], d.slide[1], easeInQuad);
    const f = clamp01((t - d.fall[0]) / (d.fall[1] - d.fall[0]));
    let x = lerp(d.x0, d.x1, s) + tr.x;
    let y = lerp(d.y0, d.y1, s) + f * f * 52 + tr.y;
    const alpha = g * (1 - f) * .92;
    // jalur basah samar
    if (s > .05 && f === 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(190,225,255,.20)'; ctx.lineWidth = d.r * .8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(d.x0, d.y0 + 4); ctx.quadraticCurveTo((d.x0 + x) / 2, (d.y0 + y) / 2, x, y - 6); ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
    const stretch = 1 + s * .55 + f * .8;
    ctx.scale(1, stretch);
    const grad = ctx.createRadialGradient(-d.r * .3, -d.r * .4, 1, 0, 0, d.r * 1.25);
    grad.addColorStop(0, 'rgba(235,248,255,.98)'); grad.addColorStop(.6, 'rgba(165,212,250,.85)'); grad.addColorStop(1, 'rgba(110,170,230,.55)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -d.r * 1.55);
    ctx.bezierCurveTo(d.r * .95, -d.r * .25, d.r * .85, d.r * .75, 0, d.r);
    ctx.bezierCurveTo(-d.r * .85, d.r * .75, -d.r * .95, -d.r * .25, 0, -d.r * 1.55);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath(); ctx.ellipse(-d.r * .32, -d.r * .1, d.r * .22, d.r * .38, -.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawCaption(ctx, t) {
  const u = seg(t, .15, .45, easeOutCubic); // penuh 0,45 dtk, diam utuh sesudahnya
  if (u <= 0) return;
  const yOff = (1 - u) * 14;
  ctx.save(); ctx.globalAlpha = u;
  ctx.fillStyle = 'rgba(8,6,5,.72)';
  roundRect(ctx, 60, 1495 + yOff, 860, 130, 65); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,180,.16)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '700 52px CaptionBold, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.lineJoin = 'round';
  const txt = 'Jam 2 pagi, ibuku menelepon.';
  ctx.strokeText(txt, 490, 1562 + yOff);
  ctx.fillStyle = '#ffffff'; ctx.fillText(txt, 490, 1562 + yOff);
  ctx.restore();
}

export function drawFrame(ctx, t, assets) {
  ctx.fillStyle = '#171008'; ctx.fillRect(0, 0, W, H);
  // kamera: zoom 1,000->1,040 ease-in-out 10dtk, anchor (470,900), pan gambar -12px
  const zoom = lerp(1, 1.04, seg(t, 0, 10));
  const panX = -12 * seg(t, 0, 10);
  ctx.save();
  ctx.translate(470 + panX, 900); ctx.scale(zoom, zoom); ctx.translate(-470, -900);

  // latar kamar detail (clean plate, siluet sudah dibersihkan)
  ctx.drawImage(assets.bg, 0, 0, W, H);

  // siluet sangat samar di pintu tertutup: nol <8,3, maks 0,25, geser kiri 8-12px
  if (t >= 8.3) {
    const fade = seg(t, 8.3, 9.14) * .40; // alpha akhir 0,40 (syarat 0,35-0,45)
    let sx = 0;
    if (t < 8.6) sx = 2 * seg(t, 8.4, 8.6);                 // antisipasi 2px berlawanan
    else sx = 2 - 12 * seg(t, 8.6, 9.5) + .8 * seg(t, 9.5, 10); // geser + settle
    ctx.save();
    const halo = ctx.createRadialGradient(862 + sx, 700, 30, 862 + sx, 700, 330);
    halo.addColorStop(0, `rgba(255,205,150,${fade * .32})`); // glow kekuningan diturunkan, bentuk siluet yang bicara
    halo.addColorStop(1, 'rgba(255,186,110,0)');
    ctx.fillStyle = halo; ctx.fillRect(520, 330, 560, 800);
    ctx.globalAlpha = fade;
    ctx.drawImage(assets.siluet, sx, 0, W, H);
    ctx.restore();
  }

  // bayangan kontak karakter di kasur (ikut napas/gemetar halus)
  const tr = charTransform(t);
  ctx.save();
  ctx.fillStyle = 'rgba(5,3,2,.42)';
  ctx.beginPath(); ctx.ellipse(430 + tr.x * .6, 1392 + tr.y * .3, 265, 52, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // pose: ngantuk -> (menoleh 2,5-4,2) waspada -> kepala takut frontal (6,8-8,3)
  const toAlert = seg(t, 3.38, 3.58); // morph opak lebih singkat 0,20dtk // morph pendek 0,35dtk di tengah gerak menoleh // crossfade pose di tengah gerak menoleh 2,5-4,2
  const toScared = seg(t, 7.60, 7.86);
  const smear = Math.sin(toAlert * Math.PI) * 9; // smear arah menoleh menutup ghosting morph
  // MORPH OPAK (anti-ghosting): pose bawah selalu alpha 1, pose atas ramp di atasnya;
  // komposit tak pernah semi-transparan tembus latar, badan/kaki tetap opak.
  // CUT OPAK di tengah morph (bukan crossfade): satu pose alpha 1 tiap frame,
  // tak ada badan/kaki semi-transparan tembus latar; dip cahaya menutup cut-nya.
  if (toAlert < .5) drawPose(ctx, assets, 'sleep', POSE.sleep, t, 1, -.012 * (1 - seg(t, 1.2, 2.5)), null, smear);
  else drawPose(ctx, assets, 'alert', POSE.alert, t, 1, 0, 1, -smear);
  if (toScared >= .5) {
    // pose takut UTUH (kepala+leher+bahu+kaos) ramp di atas badan waspada yang tetap opak;
    // bahu/kaosnya menutup torso atas sehingga menyatu, lengan/kaki waspada lanjut di bawahnya.
    const head = charTransform(Math.max(0, t - 3 / 30));
    drawLayer(ctx, assets['scared-full'], POSE.scaredFull, head, 1);
  }

  // setengah kedip tertahan ±9,2 pada kepala takut
  const blink = Math.exp(-Math.pow((t - 9.25) / .09, 2));
  if (blink > .04 && toScared > .5) {
    ctx.save(); ctx.globalAlpha = blink * .55 * toScared;
    ctx.fillStyle = '#e2a878';
    for (const ex of [322, 474]) { ctx.beginPath(); ctx.ellipse(ex, 876, 46, 34, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  // bayangan takut biru-abu di dahi, bertahap 4,2-7,6
  const fear = seg(t, 4.2, 7.6);
  if (fear > .02) {
    ctx.save();
    const fx = lerp(430, 432, toScared) + tr.x, fy = 762 + tr.y;
    const g = ctx.createLinearGradient(0, fy - 78, 0, fy + 42);
    g.addColorStop(0, `rgba(93,100,116,${.16 * fear})`);
    g.addColorStop(1, 'rgba(93,100,116,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(fx, fy, 128, 82, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(70,76,92,${.16 * fear})`; ctx.lineWidth = 2;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath(); ctx.moveTo(fx + i * 26, fy - 62 + Math.abs(i) * 7); ctx.lineTo(fx + i * 26, fy + 6); ctx.stroke();
    }
    ctx.restore();
  }

  const morphDip = Math.exp(-Math.pow((t - 3.48) / .11, 2)) * .38
    + Math.exp(-Math.pow((t - 7.73) / .11, 2)) * .30;
  if (morphDip > .01) { ctx.save(); ctx.fillStyle = `rgba(6,4,8,${morphDip})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  drawSweat(ctx, t);
  drawPhone(ctx, t);

  // cahaya HP dingin kena bawah wajah/dada, berdenyut ikut dering
  const on = ringEnv(t);
  ctx.save();
  const face = ctx.createRadialGradient(300, 1090, 20, 300, 1090, 360);
  face.addColorStop(0, `rgba(159,208,255,${.045 + .04 * on})`); // diturunkan: tak ada pita putih di dagu
  face.addColorStop(1, 'rgba(159,208,255,0)');
  ctx.fillStyle = face; ctx.fillRect(0, 600, 760, 820);
  ctx.restore();

  // debu samar di cahaya HP/lampu, drift pelan
  ctx.save();
  for (let i = 0; i < 42; i++) {
    const seed = i * 137.51;
    const px = 60 + (seed % 620) + Math.sin(t * .35 + i * 1.7) * 14;
    const py = 620 + ((seed * 1.37) % 760) + Math.cos(t * .27 + i * 2.3) * 18 - (t * 4 + i * 7) % 60;
    const a = .05 + .07 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.9));
    ctx.fillStyle = `rgba(255,232,196,${a})`;
    ctx.beginPath(); ctx.arc(px, py, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // lampu oranye kiri: flicker ambient ±3%, satu dip 16% pada 7,0-7,4
  let lamp = .016 * Math.sin(t * 5.1) + .009 * Math.sin(t * 11.7 + 2);
  const dip = seg(t, 7.0, 7.16) * (1 - seg(t, 7.16, 7.45));
  lamp -= .135 * dip; // efektif ~16% di pusat setelah overlay
  if (lamp < 0) {
    ctx.save();
    const g = ctx.createRadialGradient(60, 900, 40, 60, 900, 980);
    g.addColorStop(0, `rgba(10,5,2,${-lamp * 1.15})`);
    g.addColorStop(1, 'rgba(10,5,2,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  } else if (lamp > .004) {
    ctx.save();
    const g = ctx.createRadialGradient(60, 900, 40, 60, 900, 900);
    g.addColorStop(0, `rgba(255,180,94,${lamp})`); g.addColorStop(1, 'rgba(255,180,94,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  ctx.restore(); // kamera

  // grade gelap + vignette (caption di atasnya, tak ikut zoom)
  const vg = ctx.createRadialGradient(540, 880, 420, 540, 960, 1250);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,2,1,.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // grain halus deterministik per frame (tekstur, bukan flat)
  ctx.save();
  let s = Math.floor(t * 30) * 7919 + 13;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = rnd() > .5 ? 'rgba(255,240,220,.028)' : 'rgba(0,0,0,.05)';
    ctx.fillRect(rnd() * W, rnd() * H, 2.2, 2.2);
  }
  ctx.restore();

  drawCaption(ctx, t);
}
