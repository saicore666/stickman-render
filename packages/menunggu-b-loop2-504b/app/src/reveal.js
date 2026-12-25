// reveal.js (H3) — Loop2 M64 Versi B task-504, f1508-1628 (50.267-54.300).
// Port+perbaiki cek/buat_reveal_ext478.py. Tanpa caption/HP (H4 yang gambar).
// Perbaikan vs task-478: torso PROFIL sempit ~150 (bukan 220 frontal),
// Bu Sari samping kiri cx195 badan+celemek utuh (bukan bertumpuk di kepala
// Raka cx335), anti-spoiler close-up + whip (wide utuh baru sesudah dialog
// Bu Sari 51.253), intip kepala melewati tepi papan >=17px tanpa menutup
// teks, berbalik kaki melangkah mengelilingi depan papan profil->frontal.
const clamp = v => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
const lerp = (a, b, u) => a + (b - a) * u;

const DARK = "#232323", SKIN = "#f2c49b", SKIN2 = "#e8b08a";
const ORANGE = "#f59e0b", ORANGE_D = "#d97706";
const TEAL = "#14b8a6", TEAL_D = "#0d9488";
const RED = "#dc2626", RED_D = "#991b1b";
const PURPLE = "#8b5cf6", APRON = "#16a34a", GREY = "#6b7280", PANTS = "#334155";
const WOOD = "#5a3719", KREM = "#fff6dc";
const MENU = [["Kopi Susu", "12rb"], ["Kopi Hitam", "10rb"], ["Teh", "8rb"],
              ["Indomie", "15rb"], ["Gorengan", "2rb"]];

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function ell(c, x, y, rx, ry, fill) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill();
}
function circ(c, x, y, r, fill) { ell(c, x, y, r, r, fill); }
function line(c, x1, y1, x2, y2, col, w) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round";
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function txt(c, s, x, y, size, col) {
  c.font = `800 ${size}px Arial, sans-serif`; c.textAlign = "center";
  c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y);
}
function outline(c, w = 6) { c.strokeStyle = DARK; c.lineWidth = w; c.stroke(); }

// ---------- latar (port python, jam 16:31) ----------
function drawBG(c) {
  // H3c: pita latar dilebarkan x-600..1680 supaya crop close-up
  // (visibleLeft -46..-65) tak menyisakan strip putih/hitam di tepi kiri.
  c.fillStyle = "#ffe8be"; c.fillRect(-600, -400, 2280, 2720);
  c.fillStyle = "#006969"; c.fillRect(-600, 1080, 2280, 370);
  c.fillStyle = "#005555";
  for (let x = -540; x < 1680; x += 90) c.fillRect(x, 1080, 5, 370);
  c.fillStyle = WOOD; c.fillRect(-600, 1072, 2280, 16);
  c.fillStyle = "#78481e"; c.fillRect(-600, 1450, 2280, 470);
  c.fillStyle = "#643a18";
  for (let i = 0; i < 6; i++) c.fillRect(-600, 1450 + i * 80, 2280, 5);
  // jendela kiri-kanan
  for (const wx of [28, 852]) {
    c.fillStyle = "#bae6fd"; rr(c, wx, 330, 122, 430, 14); c.fill();
    c.strokeStyle = WOOD; c.lineWidth = 8; rr(c, wx, 330, 122, 430, 14); c.stroke();
    line(c, wx + 61, 330, wx + 61, 760, WOOD, 6);
    line(c, wx, 545, wx + 122, 545, WOOD, 6);
  }
  // rak toples kanan atas
  c.fillStyle = WOOD; c.fillRect(700, 300, 205, 18);
  [[716, RED], [782, ORANGE], [848, TEAL]].forEach(([jx, col]) => {
    c.fillStyle = KREM; rr(c, jx, 222, 46, 78, 10); c.fill(); outline(c, 4);
    c.fillStyle = col; c.fillRect(jx + 3, 258, 40, 38);
    c.fillStyle = WOOD; c.fillRect(jx + 6, 210, 34, 14);
  });
  // lampu gantung
  for (const x of [200, 550, 880]) {
    line(c, x, 0, x, 105, DARK, 6);
    c.fillStyle = DARK; c.beginPath();
    c.moveTo(x - 66, 175); c.lineTo(x + 66, 175); c.lineTo(x + 33, 102); c.lineTo(x - 33, 102);
    c.closePath(); c.fill();
    ell(c, x, 189, 20, 19, "#ffdc78");
  }
  c.fillStyle = "#141414"; rr(c, 340, 222, 420, 78, 18); c.fill();
  c.strokeStyle = ORANGE; c.lineWidth = 6; rr(c, 340, 222, 420, 78, 18); c.stroke();
  txt(c, "WARUNG KOPI", 550, 262, 42, "#ffc83c");
  // jam dinding 16:31 kiri atas + label kecil
  circ(c, 112, 180, 60, "#ffffff");
  c.strokeStyle = DARK; c.lineWidth = 7; c.beginPath(); c.arc(112, 180, 60, 0, 7); c.stroke();
  for (let a = 0; a < 360; a += 30) {
    const r = a * Math.PI / 180;
    line(c, 112 + Math.sin(r) * 46, 180 - Math.cos(r) * 46,
            112 + Math.sin(r) * 54, 180 - Math.cos(r) * 54, DARK, 4);
  }
  const ha = (4 + 31 / 60) / 12 * Math.PI * 2, ma = 31 / 60 * Math.PI * 2;
  line(c, 112, 180, 112 + Math.sin(ha) * 32, 180 - Math.cos(ha) * 32, DARK, 8);
  line(c, 112, 180, 112 + Math.sin(ma) * 46, 180 - Math.cos(ma) * 46, RED, 5);
  circ(c, 112, 180, 6, DARK);
  c.fillStyle = "rgba(17,24,39,.92)"; rr(c, 58, 252, 108, 44, 22); c.fill();
  txt(c, "16:31", 112, 275, 30, "#fde68a");
}

// ---------- papan MENU 1x, x455-645 y400-1180 ----------
function drawPapan(c) {
  c.fillStyle = WOOD;
  for (const x of [477, 573]) { rr(c, x, 1170, 30, 120, 8); c.fill(); outline(c, 4); }
  rr(c, 477, 1238, 146, 18, 6); c.fill(); outline(c, 3);
  c.fillStyle = WOOD; rr(c, 455, 400, 190, 780, 14); c.fill(); outline(c, 6);
  c.fillStyle = "#125336"; rr(c, 467, 412, 166, 756, 9); c.fill();
  txt(c, "MENU", 550, 452, 40, KREM);
  line(c, 479, 492, 621, 492, KREM, 4);
  MENU.forEach(([nama, harga], i) => {
    txt(c, nama, 550, 545 + i * 118, 23, KREM);          // teks x~488-612
    txt(c, harga, 550, 583 + i * 118, 23, "#ffdc78");
  });
  c.strokeStyle = KREM; c.lineWidth = 5;
  c.beginPath(); c.arc(550, 1136, 33, 0, Math.PI); c.stroke();
  line(c, 517, 1136, 583, 1136, KREM, 5);
  c.beginPath(); c.arc(590, 1136, 13, -Math.PI / 2, Math.PI / 2); c.stroke();
}

// ---------- Bu Sari: melangkah masuk kiri, samping cx195 ----------
function buSariGeom(t) {
  const walk = seg(t, 50.267, 51.10);                    // langkah masuk
  const settle = seg(t, 53.85, 54.30);                   // H3c: ke komposisi base
  const cx = lerp(lerp(10, 195, walk), 300, settle);
  const scale = lerp(1, 0.82, settle);
  return { walk, settle, cx, scale, feetY: 1406,
           bbox: [cx - 90 * scale, 1412 - 1034 * scale, cx + 90 * scale, 1420] };
}
function drawBuSari(c, t) {
  const { walk, settle, cx, scale } = buSariGeom(t);
  // H3c: fase langkah LINEAR terhadap waktu (bukan walk ter-ease) supaya
  // ayun kaki terbaca sepanjang masuk 50.27-51.10, bukan stride sesaat
  // lalu glide kaki rapat. Amplitudo memudar hanya di 0.15dtk terakhir.
  const walkLin = clamp((t - 50.267) / 0.833);
  const settleLin = clamp((t - 53.85) / 0.45);
  const inAmp = walkLin > 0 && walkLin < 1
    ? Math.min(1, walkLin * 5, (1 - walkLin) * 6 + 0.15) : 0;
  const setAmp = settleLin > 0 && settleLin < 1
    ? Math.min(1, settleLin * 5, (1 - settleLin) * 6 + 0.15) : 0;
  const walking = inAmp > 0.02 || setAmp > 0.02;
  const stepPh = inAmp > 0.02 ? walkLin * Math.PI * 6
                              : settleLin * Math.PI * 4;
  const amp = Math.max(inAmp, setAmp);
  const bob = Math.sin(t * 2 * Math.PI / 2.9 + 1.1) * 4
            - (walking ? Math.abs(Math.sin(stepPh)) * 8 * amp : 0);
  const nod = Math.sin(t * 2 * Math.PI / 1.3) * 3;
  // H3c: badan turun +150 & kaki diperpanjang sampai ground tokoh 1412
  // (dulu sepatu y1118 melayang 304px di atas ground Raka/Bimo).
  const top = 450 + bob + nod;                          // kepala y450-620
  c.save();                                             // skala settle dr kaki
  c.translate(cx, 1412); c.scale(scale, scale); c.translate(-cx, -1412);
  // bayangan kontak + kaki melangkah terlihat (sepatu y~1406, lantai sama)
  ell(c, cx, 1424, 118, 22, "rgba(0,0,0,.28)");
  const hipY = 1055 + bob;
  for (const sgn of [-1, 1]) {
    const swing = walking ? Math.sin(stepPh + (sgn > 0 ? Math.PI : 0)) * amp : 0;
    const fx = cx + sgn * 38 + swing * 52;
    const fy = 1406 - (walking ? Math.max(0, Math.cos(stepPh + (sgn > 0 ? Math.PI : 0))) * 48 * amp : 0);
    line(c, cx + sgn * 34, hipY, fx, fy - 14, PANTS, 44);
    c.fillStyle = DARK; rr(c, fx - 38, fy - 20, 82, 27, 11); c.fill();
  }
  // badan ungu x105-285 + celemek hijau utuh x125-265
  c.fillStyle = PURPLE; rr(c, cx - 90, top + 170, 180, 445, 44); c.fill(); outline(c, 6);
  c.fillStyle = APRON; c.beginPath();
  c.moveTo(cx - 58, top + 252); c.lineTo(cx + 58, top + 252);
  c.lineTo(cx + 70, top + 615); c.lineTo(cx - 70, top + 615);
  c.closePath(); c.fill(); outline(c, 5);
  line(c, cx - 40, top + 198, cx - 52, top + 262, APRON, 16);
  line(c, cx + 40, top + 198, cx + 52, top + 262, APRON, 16);
  // lengan kanan gestur bicara (tangan di atas bahu, tak tertutup Raka)
  const sway = Math.sin(t * 2 * Math.PI / 1.3 - 0.5);
  const talk = t >= 51.253 && t < 53.514;
  const hx = cx + 90 + sway * 12, hy = top + 98 - Math.abs(sway) * 22 - (talk ? 12 : 0);
  line(c, cx + 80, top + 235, hx - 12, hy, PURPLE, 40);
  circ(c, hx, hy, 24, SKIN2); c.strokeStyle = DARK; c.lineWidth = 4;
  c.beginPath(); c.arc(hx, hy, 24, 0, 7); c.stroke();
  line(c, hx + 8, hy - 4, hx + 34, hy - 10, SKIN2, 13);
  // lengan kiri pinggang / ayun saat jalan
  const lx = cx - 96 + (walking ? Math.sin(stepPh) * 22 : 0);
  line(c, cx - 80, top + 235, lx, top + 372, PURPLE, 38);
  circ(c, lx, top + 386, 22, SKIN2); c.strokeStyle = DARK; c.lineWidth = 4;
  c.beginPath(); c.arc(lx, top + 386, 22, 0, 7); c.stroke();
  // kepala + sanggul + kacamata, wajah 100%
  ell(c, cx, top + 85, 64, 85, SKIN2); outline(c, 6);
  c.fillStyle = GREY; c.beginPath(); c.ellipse(cx, top + 28, 68, 52, 0, Math.PI, 0); c.fill(); outline(c, 5);
  circ(c, cx, top - 42, 30, GREY); c.strokeStyle = DARK; c.lineWidth = 5;
  c.beginPath(); c.arc(cx, top - 42, 30, 0, 7); c.stroke();
  const blink = (t % 3.4) < 0.14;
  for (const ex of [-28, 28]) {
    c.strokeStyle = DARK; c.lineWidth = 5;
    c.beginPath(); c.arc(cx + ex, top + 88, 26, 0, 7); c.stroke();
    if (blink) line(c, cx + ex - 14, top + 88, cx + ex + 14, top + 88, DARK, 6);
    else circ(c, cx + ex + 3, top + 90, 8, DARK);
    c.beginPath(); c.arc(cx + ex, top + 62, 19, Math.PI * 1.15, Math.PI * 1.85);
    c.lineWidth = 5; c.stroke();
  }
  line(c, cx - 3, top + 88, cx + 3, top + 88, DARK, 5);
  ell(c, cx - 40, top + 122, 15, 11, "rgba(255,150,150,.75)");
  ell(c, cx + 40, top + 122, 15, 11, "rgba(255,150,150,.75)");
  if (talk) {                                           // mulut 51.253-53.514
    const om = 7 + Math.abs(Math.sin(t * 2 * Math.PI * 3.1)) * 17;
    ell(c, cx, top + 140, 19, om, "#782828"); outline(c, 4);
  } else {
    c.strokeStyle = DARK; c.lineWidth = 6; c.beginPath();
    c.arc(cx, top + 132, 28, Math.PI * 0.18, Math.PI * 0.82); c.stroke();
  }
  c.restore();
}

// ---------- Raka (side -1) / Bimo (side +1) profil -> frontal ----------
function tokohGeom(t, side) {
  const intipIn = side < 0 ? seg(t, 52.80, 53.05) : seg(t, 52.88, 53.12);
  const intip = intipIn * (1 - seg(t, 53.30, 53.58));
  const kaget = seg(t, 53.30, 53.60);
  const turnRaw = seg(t, 53.55, 54.15);                 // berbalik melangkah
  const steps = 4;                                      // root hanya bareng langkah
  const turn = (Math.floor(turnRaw * steps) +
    seg(turnRaw * steps % 1, 0, 1)) / steps * (turnRaw >= 1 ? 1 : 1);
  const turnStep = turnRaw >= 1 ? 1 : Math.min(1, turn);
  // arah wajah f: -1 profil kiri, 0 frontal, +1 profil kanan
  let f;
  if (side < 0) {                                       // Raka menoleh ke Bu Sari
    const menoleh = seg(t, 50.35, 50.95);
    f = lerp(-0.15, -1, menoleh);
  } else f = 1;
  f = lerp(f, -side * 0.92, intip);                     // H3c intip: profil penuh ke papan (1 mata, hidung ke papan)
  f = lerp(f, 0, Math.max(kaget * 0.45, turnStep));     // kaget 3/4 -> frontal
  // H3c: root benar-benar melangkah mengelilingi DEPAN papan lalu ke
  // posisi akhir dekat base scene8 (dulu Raka 335->368 putar di tempat):
  // Raka 335 -> 430 (depan papan) -> 260; Bimo 775 -> 650 -> 500.
  const cxBase = side < 0 ? 335 : 775;
  const cxFront = side < 0 ? 430 : 650;
  const cxEnd = side < 0 ? 260 : 500;
  const cxWalk = turnStep < 0.45 ? lerp(cxBase, cxFront, turnStep / 0.45)
                                 : lerp(cxFront, cxEnd, (turnStep - 0.45) / 0.55);
  const cx = cxWalk - side * 12 * intip;
  const scale = lerp(1, 0.84, turnStep);                // mengecil ke skala base
  const leanShift = side < 0 ? 60 : 70;                 // condong intip: lewati tepi >=17px, hidung tak tutup teks
  const headCx = cx + side * 10 * (1 - turnStep) - side * leanShift * intip;
  const headRx = lerp(78, 102, turnStep);
  return { intip, kaget, turn: turnStep, turnRaw, f, cx, scale, headCx, headRx,
           headLeft: headCx - headRx, headRight: headCx + headRx };
}
function drawTokoh(c, t, side) {
  const G = tokohGeom(t, side);
  const { intip, kaget, turn, f, cx, headCx, headRx } = G;
  const ph = side < 0 ? 0 : 1.9;
  const bob = Math.sin(t * 2 * Math.PI / 2.8 + ph) * 5;
  const stepping = G.turnRaw > 0.001 && G.turnRaw < 0.999;
  const stepPh = G.turnRaw * Math.PI * 4;               // 2 siklus langkah
  const stepBob = stepping ? Math.abs(Math.sin(stepPh)) * 12 : 0;
  const groundY = 1412 + 18 * turn;
  c.save();                                             // H3c skala settle
  c.translate(cx, groundY); c.scale(G.scale, G.scale); c.translate(-cx, -groundY);
  const topY = 792 + bob - kaget * 12 - stepBob;        // bahu
  const hipY = 1218 + bob * 0.4 - stepBob * 0.5 + 14 * turn;
  const bodyCol = side < 0 ? ORANGE : TEAL;
  const bodyDk = side < 0 ? ORANGE_D : TEAL_D;
  const torsoW = lerp(150, 214, turn);                  // profil sempit -> frontal
  const topCx = cx - side * 58 * intip * (1 - turn);    // bahu condong ke papan
  const headCy = 680 + bob - kaget * 14 - stepBob;      // kepala y~546-798
  ell(c, cx, groundY + 16, 150, 24, "rgba(0,0,0,.22)");
  // kaki: profil stance / langkah bergantian mengelilingi depan papan
  for (const sgn of [-1, 1]) {
    const swing = stepping ? Math.sin(stepPh + (sgn > 0 ? Math.PI : 0)) : 0;
    const lift = stepping ? Math.max(0, Math.cos(stepPh + (sgn > 0 ? Math.PI : 0))) * 42 : 0;
    const footProfile = cx + (sgn === side ? side * 54 : -side * 36);
    const footFrontal = cx + sgn * 62;
    const fx = lerp(footProfile, footFrontal, turn) + swing * 40 * (1 - Math.abs(swing) * 0.2);
    const fy = groundY - lift;
    line(c, cx + sgn * lerp(26, 48, turn), hipY, fx, fy - 16, PANTS, 50);
    c.fillStyle = DARK; rr(c, fx - 44, fy - 24, 96, 28, 12); c.fill();
  }
  // lengan: sisi dada turun->naik kaget; sisi papan menunjuk saat intip
  const armSwing = stepping ? Math.sin(stepPh) * 30 : 0;
  const shX = topCx + side * (torsoW / 2 - 14), shY = topY + 52;
  const handX = lerp(shX + side * 24, cx + side * 118, turn) + side * kaget * 42 - armSwing * side;
  const handY = lerp(shY + 252, shY + 238, turn) - kaget * (1 - turn * 0.88) * 318 + Math.sin(t * 2 * Math.PI / 2.8 + ph) * 4;
  const pShX = topCx - side * (torsoW / 2 - 16), pShY = topY + 62;
  const pHandX = lerp(pShX - side * (10 + intip * 8), cx - side * 118, turn) - side * kaget * 30 + armSwing * side;
  const pHandY = lerp(pShY + 232 - intip * 120, pShY + 228, turn) - kaget * (1 - turn * 0.88) * 280;
  // lengan sisi papan DI BELAKANG torso: hold tersembunyi, intip tangan
  // menjulur ke tepi papan, frontal jadi lengan kedua
  c.strokeStyle = bodyDk; c.lineWidth = 44; c.beginPath();
  c.moveTo(pShX, pShY); c.quadraticCurveTo(pShX - side * 36, (pShY + pHandY) / 2, pHandX, pHandY); c.stroke();
  circ(c, pHandX, pHandY, 25, SKIN); c.strokeStyle = DARK; c.lineWidth = 4;
  c.beginPath(); c.arc(pHandX, pHandY, 25, 0, 7); c.stroke();
  if (side < 0 && turn < 0.85) {                        // hood bump menonjol di punggung
    c.globalAlpha = 1 - turn / 0.85;
    ell(c, topCx + torsoW / 2 - 6, topY + 78, 34, 52, ORANGE_D); outline(c, 5);
    c.globalAlpha = 1;
  }
  // torso: punggung sisi papan lurus, dada sisi hadap melengkung (profil)
  const backX = topCx - side * torsoW / 2, chestX = topCx + side * torsoW / 2;
  c.fillStyle = bodyCol; c.beginPath();
  c.moveTo(backX, topY + 30);
  c.quadraticCurveTo(backX, topY - 14, topCx, topY - 16);
  c.quadraticCurveTo(chestX, topY - 10, chestX, topY + 60);
  c.lineTo(lerp(chestX, cx + side * torsoW * 0.46, 0.6), hipY + 26);
  c.quadraticCurveTo(cx, hipY + 52, lerp(backX, cx - side * torsoW * 0.46, 0.6), hipY + 26);
  c.closePath(); c.fill(); outline(c, 7);
  if (turn < 0.7) {                                     // seam punggung profil
    c.globalAlpha = 1 - turn / 0.7;
    line(c, topCx - side * 26, topY + 36, cx - side * 26, hipY + 8, bodyDk, 9);
    c.globalAlpha = 1;
  }
  if (side < 0 && turn < 0.85) {                        // hood-U di punggung (sisi papan)
    c.globalAlpha = 1 - turn / 0.85;
    c.strokeStyle = ORANGE_D; c.lineWidth = 13; c.beginPath();
    c.arc(topCx + torsoW / 2 - 30, topY + 78, 30, -Math.PI * 0.55, Math.PI * 0.65); c.stroke();
    c.globalAlpha = 1;
  }
  if (side < 0 && turn > 0.4) {                         // frontal: kantong + tali hoodie
    c.globalAlpha = (turn - 0.4) / 0.6;
    c.fillStyle = ORANGE_D; rr(c, cx - 62, hipY - 128, 124, 84, 18); c.fill();
    line(c, cx - 30, topY + 30, cx - 18, topY + 112, "#ffffff", 8);
    line(c, cx + 30, topY + 30, cx + 18, topY + 112, "#ffffff", 8);
    c.globalAlpha = 1;
  }
  // lengan dada digambar sesudah torso (di bawah)
  c.strokeStyle = bodyCol; c.lineWidth = 48; c.lineCap = "round"; c.beginPath();
  c.moveTo(shX, shY); c.quadraticCurveTo(shX + side * 44, (shY + handY) / 2, handX, handY); c.stroke();
  circ(c, handX, handY, 27, SKIN); c.strokeStyle = DARK; c.lineWidth = 4;
  c.beginPath(); c.arc(handX, handY, 27, 0, 7); c.stroke();
  if (kaget > 0.4 && turn < 0.6) for (const da of [-0.7, -0.25, 0.25, 0.7])
    line(c, handX, handY - 18, handX + Math.sin(da) * 34, handY - 18 - Math.cos(da) * 36, SKIN, 11);
  // leher + kepala profil sempit
  c.fillStyle = SKIN; c.fillRect(headCx - 23, headCy + 78, 46, 66);
  ell(c, headCx, headCy, headRx, 112, SKIN); outline(c, 7);
  const fSign = f >= 0 ? 1 : -1, fAbs = Math.abs(f);
  if (fAbs > 0.25) {                                    // telinga sisi punggung
    ell(c, headCx - fSign * (headRx - 14), headCy + 6, 15, 24, SKIN); outline(c, 4);
  }
  if (fAbs > 0.12) {                                    // hidung profil
    const nx = headCx + fSign * (headRx - 14), tip = headCx + fSign * (headRx + 26 * fAbs);
    c.fillStyle = SKIN; c.beginPath();
    c.moveTo(nx, headCy - 6); c.lineTo(tip, headCy + 16); c.lineTo(nx, headCy + 38);
    c.closePath(); c.fill(); outline(c, 4);
  }
  if (side < 0) {                                       // rambut lancip Raka: cap padat + spike
    const hw = headRx + 4, hx0 = headCx + f * 8;
    c.fillStyle = "#171717";
    c.beginPath(); c.ellipse(hx0, headCy - 50, hw, 64, 0, Math.PI, 0); c.fill();
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const bx = hx0 - hw + i * (2 * hw / 6);
      c.moveTo(bx, headCy - 82);
      c.lineTo(bx + hw / 6, headCy - 82 - (i % 2 ? 62 : 44));
      c.lineTo(bx + 2 * hw / 6, headCy - 82);
    }
    c.fill();
  } else {                                              // topi merah Bimo
    c.fillStyle = RED; c.beginPath();
    c.ellipse(headCx, headCy - 74, headRx + 6, 64, 0, Math.PI, 0); c.fill(); outline(c, 6);
    c.fillStyle = RED_D; c.fillRect(headCx - headRx - 6, headCy - 84, (headRx + 6) * 2, 26);
    line(c, headCx - headRx - 6, headCy - 58, headCx + headRx + 6, headCy - 58, DARK, 4);
    // strap belakang sisi papan (hold: kiri) + gesper
    if (turn < 0.7) {
      c.globalAlpha = 1 - turn / 0.7;
      c.fillStyle = "#7f1d1d";
      rr(c, headCx - headRx - 2, headCy - 82, 34, 22, 6); c.fill();
      c.strokeStyle = "#fbbf24"; c.lineWidth = 5;
      rr(c, headCx - headRx + 4, headCy - 78, 20, 14, 4); c.stroke();
      c.globalAlpha = 1;
    }
    // lidah topi: hold ke kanan, intip memendek ke papan, frontal ke kanan
    let b = f;                                          // arah+panjang lidah
    if (turn > 0.05) b = lerp(b, 1, turn);
    const bLen = 14 + 40 * Math.abs(b), bSign = b >= 0 ? 1 : -1;
    c.fillStyle = RED_D;
    const bx = headCx + bSign * (headRx - 20);
    rr(c, Math.min(bx, bx + bSign * bLen), headCy - 88, bLen, 26, 12); c.fill(); outline(c, 4);
    circ(c, headCx, headCy - 136, 15, RED_D);
  }
  // mata: 1 profil -> 2 frontal (mata jauh membesar kontinu, bukan pop)
  const blink = ((t + ph * 1.37) % 3.1) < 0.15 && kaget < 0.5;
  const eyeY = headCy - 8, eyeCtr = headCx + f * 34;
  const spread = 38 * (0.25 + 0.75 * (1 - fAbs));
  const look = -side * intip * 9;                       // melirik papan saat intip
  for (const sgn of [-1, 1]) {
    const isFar = sgn !== fSign && fAbs > 0.1;
    const ex = eyeCtr + sgn * spread;
    const ew = (24 + kaget * 8) * (isFar ? Math.max(0.12, 1 - fAbs) : 1);
    if (ew < 4) continue;
    const eh = 23 + kaget * 13 * (1 - turn * 0.5);
    if (blink) { line(c, ex - ew, eyeY, ex + ew, eyeY, DARK, 7); continue; }
    ell(c, ex, eyeY, ew, eh, "#ffffff"); outline(c, 4);
    if (ew > 10) circ(c, ex + look, eyeY + 2, 9, DARK);
    c.strokeStyle = DARK; c.lineWidth = 7; c.beginPath();  // alis naik kaget
    c.arc(ex, eyeY - 34 - kaget * 22, ew + 4, Math.PI * 1.18, Math.PI * 1.82); c.stroke();
  }
  ell(c, headCx + f * 52, headCy + 44, 22, 14, "rgba(255,150,150,.7)");
  // mulut: diam -> O kaget; Bimo bicara mulai 53.794; Raka lega frontal
  const mx = headCx + f * 34, my = headCy + 66;
  if (side > 0 && t >= 53.794) {
    const mh = 9 + Math.abs(Math.sin((t - 53.794) * 2 * Math.PI * 3.1 + 1.2)) * 15;
    ell(c, mx, my, 20, mh, "#782828"); outline(c, 4);
  } else if (kaget > 0.08 && turn < 0.75) {
    ell(c, mx, my, 9 + kaget * 19, 7 + kaget * 24, "#782828"); outline(c, 4);
  } else if (turn >= 0.75) {
    c.strokeStyle = "#7c2d12"; c.lineWidth = 9; c.beginPath();
    c.arc(mx, my - 16, 36, Math.PI * 0.18, Math.PI * 0.82); c.stroke();
  } else line(c, mx - 19, my, mx + 19, my - 4, DARK, 6);
  c.restore();
}

// ---------- kamera anti-spoiler + whip ----------
function camera(t) {
  // H3c anti-spoiler kontinu per frame (dulu diam z1.56 s.d. f1536 lalu
  // lompat z1.25 f1537 MAD 83.7, wide terbaca sebelum dialog 51.253):
  // pullback pelan mulai 50.95, lalu whip ease-IN 51.20-51.34 (lambat di
  // awal) sehingga f1537/51.233 visibleRight <700 (kepala Bimo x707 belum
  // masuk crop), Bimo baru masuk sesudah dialog, settle wide 51.34.
  if (t < 50.95) {                                      // close-up, Bimo di luar crop
    const z = lerp(1.48, 1.56, seg(t, 50.267, 50.95));
    return { z, fx: 300, fy: 845, whip: 0 };
  }
  if (t < 51.20) {                                      // pullback pelan pra-whip
    const u = seg(t, 50.95, 51.20);
    return { z: lerp(1.56, 1.52, u), fx: lerp(300, 305, u),
             fy: lerp(845, 875, u), whip: 0 };
  }
  if (t < 51.34) {                                      // whip ease-IN, settle 51.34
    // kurva ease-IN per titik frame: langkah visibleRight per frame
    // diratakan (~+95px/frame) supaya MAD whip tak menumpuk di akhir.
    const raw = clamp((t - 51.20) / 0.14);
    const pts = [[0, 0], [0.24, 0.09], [0.48, 0.35], [0.71, 0.58], [0.95, 0.81], [1, 1]];
    let u = 1;
    for (let i = 1; i < pts.length; i++) if (raw <= pts[i][0]) {
      u = lerp(pts[i - 1][1], pts[i][1], (raw - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
      break;
    }
    return { z: lerp(1.52, 1, u), fx: lerp(305, 540, u),
             fy: lerp(875, 960, u), whip: u };
  }
  return { z: 1, fx: 540, fy: 960, whip: 1 };
}
function drawWorld(c, t) {
  drawBG(c);
  drawBuSari(c, t);
  drawPapan(c);
  drawTokoh(c, t, -1);                                  // Raka profil kiri
  drawTokoh(c, t, +1);                                  // Bimo profil kanan
}
export function drawReveal(c, t) {
  const cam = camera(t);
  // H3c: hormati alpha layer komposisi (dulu ditimpa 1 -> blend keluar
  // f1617-1628 tak pernah memudar, hard-cut pindah ke f1628).
  const baseA = c.globalAlpha;
  c.save();                                             // fill dasar frame penuh
  c.fillStyle = "#ffe8be"; c.fillRect(0, 0, 1080, 1920);
  c.restore();
  const sm = Math.sin(Math.PI * cam.whip);              // smear memudar di settle
  const passes = (cam.whip > 0 && cam.whip < 1)
    ? [{ dx: 0, a: 1 },
       { dx: -70 * (1 - cam.whip) * sm, a: 0.16 * sm },
       { dx: 70 * (1 - cam.whip) * sm, a: 0.16 * sm },
       { dx: -35 * (1 - cam.whip) * sm, a: 0.22 * sm },
       { dx: 35 * (1 - cam.whip) * sm, a: 0.22 * sm }]
    : [{ dx: 0, a: 1 }];
  for (const p of passes) {
    c.save();
    c.globalAlpha = baseA * p.a;
    c.translate(540 + p.dx, 960); c.scale(cam.z, cam.z); c.translate(-cam.fx, -cam.fy);
    drawWorld(c, t);
    c.restore();
  }
}
// geometri terukur untuk cek H6/trio (koordinat dunia 1080x1920)
export function revealGeom(t) {
  const cam = camera(t), raka = tokohGeom(t, -1), bimo = tokohGeom(t, +1);
  const sari = buSariGeom(t);
  return {
    t, cam,
    visibleRight: cam.fx + 540 / cam.z, visibleLeft: cam.fx - 540 / cam.z,
    papan: [455, 400, 645, 1180],
    rakaHead: [raka.headLeft, raka.headRight], rakaCx: raka.cx, rakaF: raka.f,
    bimoHead: [bimo.headLeft, bimo.headRight], bimoCx: bimo.cx, bimoF: bimo.f,
    buSariCx: sari.cx, buSariBbox: sari.bbox, buSariFeetY: sari.feetY,
    rakaScale: raka.scale, bimoScale: bimo.scale,
  };
}
