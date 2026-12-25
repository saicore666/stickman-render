// H2 pov.js — POV Raka f228-298 (7.600-9.967), Loop2 M64 Versi B task-504.
// Tanpa caption/HP (digambar main.js + phone.js sesudah modul ini).
// Geometri logis 1080x1920: papan MENU 1x x44-524 y330-1110 (5 item+harga),
// pintu x760-1010 y300-980, jam 16:00, Raka cx735 kepala y330-600 (di atas
// zona HP kecil y742+), torso y600-1150 tersambung leher/bahu.
// Menoleh profil ke pintu: masuk 7.68-8.25, tahan s.d. 9.25, kembali 9.25-9.80.
// Mulut sinkron line Raka 7.681-9.674. Warna ikut scene.js task-478.
const DARK = "#232323", SKIN = "#f2c49b", ORANGE = "#f59e0b", ORANGE_D = "#d97706";
const WOOD = "#5a3719", GREEN = "#125336", KREM = "#fff6dc";
const MENU = [["Kopi Susu", "12rb"], ["Kopi Hitam", "10rb"], ["Teh", "8rb"],
              ["Indomie", "15rb"], ["Gorengan", "2rb"]];
const cl = v => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const env = (t, a, b, c, d) => seg(t, a, b) * (1 - seg(t, c, d));
const pulse = (t, c, w) => Math.exp(-((t - c) / w) * ((t - c) / w));
const lerp = (a, b, k) => a + (b - a) * k;
function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function ell(c, x, y, rx, ry, fill) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill();
}
function txt(c, s, x, y, size, color, align = "center", weight = 800) {
  c.font = `${weight} ${size}px Arial, sans-serif`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillStyle = color;
  c.fillText(s, x, y);
}
function limb(c, pts, wOut, wIn, color) { // lengan: outline gelap + isi, sambung bahu-tangan
  c.lineCap = "round"; c.lineJoin = "round";
  for (const [w, col] of [[wOut, "rgba(31,41,55,.9)"], [wIn, color]]) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); c.stroke();
  }
}

function drawBG(c, t) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, "#ffe8be"); g.addColorStop(0.55, "#f2c98d"); g.addColorStop(1, "#b5651d");
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = "#0f766e"; c.fillRect(0, 1080, 1080, 360);           // wainscot teal
  c.fillStyle = "#115e59";
  for (let x = 0; x < 1080; x += 90) c.fillRect(x, 1080, 8, 360);
  c.fillStyle = WOOD; c.fillRect(0, 1072, 1080, 16);
  c.fillStyle = "#7c4a21"; c.fillRect(0, 1440, 1080, 480);           // lantai
  c.strokeStyle = "rgba(90,55,25,.8)"; c.lineWidth = 4;
  for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, 1440 + i * 80); c.lineTo(1080, 1440 + i * 80); c.stroke(); }
  // lampu gantung (ayun halus)
  for (const lx of [300, 790]) {
    const sway = Math.sin(t * 1.4 + lx) * 7;
    c.strokeStyle = "#374151"; c.lineWidth = 6;
    c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx + sway, 105); c.stroke();
    c.fillStyle = "#111827"; c.beginPath();
    c.moveTo(lx + sway - 66, 185); c.lineTo(lx + sway + 66, 185);
    c.lineTo(lx + sway + 32, 105); c.lineTo(lx + sway - 32, 105); c.closePath(); c.fill();
    ell(c, lx + sway, 198, 24, 20, "#fde68a");
    const rg = c.createRadialGradient(lx + sway, 198, 10, lx + sway, 198, 170);
    rg.addColorStop(0, "rgba(253,224,71,.32)"); rg.addColorStop(1, "rgba(253,224,71,0)");
    c.fillStyle = rg; c.fillRect(lx - 180, 20, 360, 360);
  }
  // papan nama warung 1x (bukan menu), di atas papan/head
  c.fillStyle = "#111827"; rr(c, 330, 208, 420, 80, 18); c.fill();
  c.strokeStyle = ORANGE; c.lineWidth = 6; rr(c, 330, 208, 420, 80, 18); c.stroke();
  txt(c, "WARUNG KOPI", 540, 250, 50, "#fbbf24");
  // jam dinding 16:00 kiri-atas (analog + angka, monotonik scene 2)
  ell(c, 128, 150, 66, 66, "#fff7ed");
  c.strokeStyle = "#111827"; c.lineWidth = 9;
  c.beginPath(); c.arc(128, 150, 66, 0, 7); c.stroke();
  const ha = ((4 / 12) - 0.25) * Math.PI * 2, ma = -Math.PI / 2;     // 16:00
  c.lineCap = "round"; c.lineWidth = 9;
  c.beginPath(); c.moveTo(128, 150); c.lineTo(128 + Math.cos(ha) * 36, 150 + Math.sin(ha) * 36); c.stroke();
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(128, 150); c.lineTo(128 + Math.cos(ma) * 52, 150 + Math.sin(ma) * 52); c.stroke();
  ell(c, 128, 150, 8, 8, "#dc2626");
  c.fillStyle = "rgba(17,24,39,.92)"; rr(c, 62, 228, 132, 50, 25); c.fill();
  txt(c, "16:00", 128, 254, 36, "#fde68a");
}

function drawDoor(c) { // pintu kanan latar x760-1010 y300-980, label di kanan kepala Raka
  const dg = c.createLinearGradient(760, 300, 760, 980);
  dg.addColorStop(0, "#fff7cc"); dg.addColorStop(1, "#f59e0b");
  c.fillStyle = dg; rr(c, 760, 300, 250, 680, 16); c.fill();
  c.strokeStyle = "#5b3a1e"; c.lineWidth = 14; rr(c, 760, 300, 250, 680, 16); c.stroke();
  c.lineWidth = 8; rr(c, 784, 330, 202, 300, 12); c.stroke();        // kaca atas
  rr(c, 784, 662, 202, 288, 12); c.stroke();                          // panel bawah
  c.fillStyle = "rgba(255,255,255,.45)";                             // kilau kaca
  c.beginPath(); c.moveTo(820, 630); c.lineTo(905, 330); c.lineTo(955, 330); c.lineTo(870, 630); c.closePath(); c.fill();
  c.fillStyle = "#14532d"; rr(c, 872, 356, 112, 54, 10); c.fill();   // label terbaca x872-984
  txt(c, "BUKA", 928, 384, 36, KREM);
  txt(c, "PINTU", 928, 452, 30, "#7c2d12");
  ell(c, 968, 700, 15, 15, "#5b3a1e");                               // gagang
  c.strokeStyle = "#5b3a1e"; c.lineWidth = 9; c.lineCap = "round";
  c.beginPath(); c.moveTo(968, 700); c.lineTo(968, 762); c.stroke();
}

function drawPapan(c) { // SATU instance, port buat_pov_papan_b.py: x44-524 y330-1110
  c.fillStyle = "rgba(0,0,0,.22)"; ell(c, 284, 1252, 250, 30, "rgba(0,0,0,.22)");
  for (const x of [90, 448]) {                                       // kaki inset
    c.fillStyle = WOOD; rr(c, x, 1096, 30, 140, 8); c.fill();
    c.strokeStyle = DARK; c.lineWidth = 4; rr(c, x, 1096, 30, 140, 8); c.stroke();
  }
  c.fillStyle = WOOD; c.fillRect(90, 1170, 388, 18);
  c.strokeStyle = DARK; c.lineWidth = 3; c.strokeRect(90, 1170, 388, 18);
  c.fillStyle = WOOD; rr(c, 44, 330, 480, 780, 16); c.fill();        // rangka
  c.strokeStyle = DARK; c.lineWidth = 6; rr(c, 44, 330, 480, 780, 16); c.stroke();
  c.fillStyle = GREEN; rr(c, 58, 344, 452, 752, 10); c.fill();       // muka hijau
  for (const [x, y] of [[78, 364], [490, 364], [78, 1076], [490, 1076]]) {
    ell(c, x, y, 7, 7, "#bea06e");
    c.strokeStyle = DARK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 7, 0, 7); c.stroke();
  }
  txt(c, "MENU", 284, 388, 75, KREM);                                // judul tepat 1x
  c.strokeStyle = KREM; c.lineWidth = 4;
  c.beginPath(); c.moveTo(74, 442); c.lineTo(494, 442); c.stroke();
  MENU.forEach(([nama, harga], i) => {                               // 5 item+harga utuh
    const y = 545 + i * 108;
    txt(c, nama, 74, y, 44, KREM, "left");
    txt(c, harga, 494, y, 44, KREM, "right");
  });
  // doodle cangkir kapur (non-teks) ruang bawah
  c.strokeStyle = KREM; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.arc(284, 1058, 35, 0, Math.PI); c.stroke();
  c.beginPath(); c.moveTo(249, 1058); c.lineTo(319, 1058); c.stroke();
  c.beginPath(); c.arc(334, 1044, 15, -Math.PI / 2, Math.PI / 2); c.stroke();
  for (const sx of [272, 296]) { c.beginPath(); c.arc(sx, 1022, 8, Math.PI, 0); c.stroke(); }
}

// Siluet kepala morph frontal -> profil kanan (17 titik searah jarum jam dari atas).
const HEAD_F = [[0,-135],[42,-128],[78,-102],[98,-58],[107,-12],[108,28],[98,74],[72,112],
  [36,131],[0,136],[-36,131],[-72,112],[-98,74],[-108,28],[-107,-12],[-98,-58],[-78,-102]];
const HEAD_P = [[-16,-135],[30,-130],[68,-106],[88,-64],[94,-30],[128,4],[99,26],[107,46],
  [95,66],[101,94],[66,124],[18,136],[-34,130],[-76,98],[-102,38],[-106,-28],[-88,-92]];

function drawRaka(c, t) {
  const k = env(t, 7.68, 8.25, 9.25, 9.80);                          // menoleh ke pintu
  const bob = Math.sin(t * 2.244) * 5;                               // napas bahu
  const nod = (t >= 7.681 && t <= 9.674) ? Math.abs(Math.sin(t * 2.2)) * 4 : 0;
  const cx = 735, hy = 465 + bob * 0.6 + nod;                        // kepala y330-600
  const shY = 632 + bob;                                             // garis bahu
  // torso hoodie y600-1150 (sebagian di belakang HP kecil nanti, bahu/leher jelas)
  c.fillStyle = ORANGE; c.beginPath();
  c.moveTo(cx - 132, 1150); c.quadraticCurveTo(cx - 146, 820, cx - 122, shY + 34);
  c.quadraticCurveTo(cx - 70, shY - 6, cx - 40, shY + 2);            // bahu kiri -> kerah
  c.quadraticCurveTo(cx, shY + 30, cx + 40, shY + 2);                // kerah V dangkal
  c.quadraticCurveTo(cx + 70, shY - 6, cx + 122, shY + 34);
  c.quadraticCurveTo(cx + 146, 820, cx + 132, 1150); c.closePath(); c.fill();
  c.strokeStyle = "rgba(31,41,55,.85)"; c.lineWidth = 7; c.stroke();
  c.fillStyle = ORANGE_D; rr(c, cx - 72, 972, 144, 112, 22); c.fill(); // kantong
  c.strokeStyle = "rgba(31,41,55,.6)"; c.lineWidth = 5; rr(c, cx - 72, 972, 144, 112, 22); c.stroke();
  c.strokeStyle = "#fff"; c.lineWidth = 9; c.lineCap = "round";      // tali hoodie (di atas HP)
  c.beginPath(); c.moveTo(cx - 30, shY + 26); c.lineTo(cx - 20, shY + 104); c.stroke();
  c.beginPath(); c.moveTo(cx + 30, shY + 26); c.lineTo(cx + 20, shY + 104); c.stroke();
  // lengan kiri tersambung bahu -> tangan PENUH di belakang HP kecil
  // (zona HP x598-870 y742-1334): target tangan x700 (>=660), bbox tangan
  // x670-730 y998-1058, jadi tak ada benjolan jari di kiri HP dan tak terbaca
  // tangan ketiga bareng lengan tunjuk + forearm POV. Kurva lengan masuk ke
  // belakang HP dari tepi atasnya: pusat kurva di y742 x~637, tepi kiri
  // lengan (r31) x~606 > tepi kiri HP 598, makin ke bawah makin ke kanan.
  limb(c, [[cx - 112, shY + 52], [cx - 83, 848], [700, 1028]], 62, 50, "#ea8a06");
  ell(c, 700, 1028, 30, 30, SKIN);
  c.strokeStyle = "rgba(124,45,18,.7)"; c.lineWidth = 5;
  c.beginPath(); c.arc(700, 1028, 30, 0, 7); c.stroke();
  // lengan kanan: istirahat tangan PENUH di belakang HP kecil (zona x620-870
  // y742-1334): target (730,1040), bbox tangan x700-760 y1010-1070, jauh dari
  // tepi HP jadi tak mengintip sbg lingkaran kulit/tangan ketiga bareng grip
  // POV. Kurva masuk belakang HP lewat tepi atas: di y742 pusat kurva x~828,
  // tepi kanan lengan (r31) x~859 < 870. Pulse menunjuk pintu ditajamkan
  // seg(pt,.25,.75): diam penuh s.d. ~8.15 & dari ~9.15, 8.4-8.9 pt>=.89
  // tangan (930,700)+telunjuk jelas memanjang ke pintu kanan, bukan berhenti
  // sbg benjolan di tepi HP. Bahu tetap titik awal lengan (tersambung).
  const pt = seg(pulse(t, 8.65, 0.42), 0.25, 0.75);
  const hx = lerp(730, 930, pt), hyy = lerp(1040, 700, pt);
  limb(c, [[cx + 112, shY + 52], [lerp(800, 900, pt), lerp(830, 800, pt)], [hx, hyy]], 62, 50, "#ea8a06");
  if (pt > 0.05) {                                                   // jari telunjuk ke pintu
    c.lineCap = "round";
    c.strokeStyle = "rgba(31,41,55,.9)"; c.lineWidth = 24;
    c.beginPath(); c.moveTo(hx + 14, hyy - 10); c.lineTo(hx + 14 + 58 * pt, hyy - 26 * pt); c.stroke();
    c.strokeStyle = SKIN; c.lineWidth = 16;
    c.beginPath(); c.moveTo(hx + 14, hyy - 10); c.lineTo(hx + 14 + 58 * pt, hyy - 26 * pt); c.stroke();
  }
  ell(c, hx, hyy, 30, 30, SKIN);
  c.strokeStyle = "rgba(124,45,18,.7)"; c.lineWidth = 5;
  c.beginPath(); c.arc(hx, hyy, 30, 0, 7); c.stroke();
  // leher lebar tersambung kepala-torso + bayangan bawah dagu
  c.fillStyle = SKIN; c.fillRect(cx - 46 + k * 14, hy + 92, 92, 104);
  c.fillStyle = "rgba(194,120,70,.45)"; c.fillRect(cx - 46 + k * 14, hy + 92, 92, 30);
  c.strokeStyle = "rgba(124,45,18,.55)"; c.lineWidth = 5;
  c.beginPath(); c.moveTo(cx - 46 + k * 14, hy + 100); c.lineTo(cx - 46 + k * 14, hy + 168); c.stroke();
  c.beginPath(); c.moveTo(cx + 46 + k * 14, hy + 100); c.lineTo(cx + 46 + k * 14, hy + 168); c.stroke();
  // kepala morph frontal->profil
  const hcx = cx + k * 16;
  const pts = HEAD_F.map((p, i) => [hcx + lerp(p[0], HEAD_P[i][0], k), hy + lerp(p[1], HEAD_P[i][1], k)]);
  c.fillStyle = SKIN; c.beginPath();
  c.moveTo((pts[16][0] + pts[0][0]) / 2, (pts[16][1] + pts[0][1]) / 2);
  for (let i = 0; i < 17; i++) {
    const p = pts[i], q = pts[(i + 1) % 17];
    c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  }
  c.closePath(); c.fill();
  c.strokeStyle = "rgba(31,41,55,.85)"; c.lineWidth = 6; c.stroke();
  // telinga: frontal dua sisi -> profil satu di belakang (kiri), beroutline
  const ear = (ex, s) => {
    ell(c, ex, hy + 14, 19 * s, 30 * s, SKIN);
    c.strokeStyle = "rgba(124,45,18,.75)"; c.lineWidth = 5;
    c.beginPath(); c.ellipse(ex, hy + 14, 19 * s, 30 * s, 0, 0, 7); c.stroke();
    c.beginPath(); c.ellipse(ex, hy + 14, 8 * s, 15 * s, 0, 0, 7); c.stroke();
  };
  ear(hcx + lerp(-106, -40, k), 1 - k * 0.15);
  if (k < 0.6) ear(hcx + 106, 1 - k);
  // rambut: cap padat + spike lebar ikut arah toleh (sapu belakang saat profil)
  c.fillStyle = "#171717"; c.beginPath();
  const spikes = [];
  for (let i = 0; i <= 7; i++) {
    const fx = -122 + i * 35, px = -116 + i * 30;
    spikes.push([hcx + lerp(fx, px, k), hy - 104 + Math.abs(i - 3.5) * 10]);
    if (i < 7) spikes.push([hcx + lerp(fx + 18, px + 15, k), hy - lerp(i % 2 ? 138 : 126, i % 2 ? 138 : 128, k)]);
  }
  c.moveTo(spikes[0][0], spikes[0][1]);
  for (const p of spikes.slice(1)) c.lineTo(p[0], p[1]);
  c.quadraticCurveTo(hcx + lerp(66, 34, k), hy - 78, hcx + lerp(6, -8, k), hy - 72);
  c.quadraticCurveTo(hcx - 72, hy - 84, spikes[0][0], spikes[0][1]);
  c.closePath(); c.fill();
  // wajah: mata jauh memudar/menyusut, mata dekat + pupil ikut pintu
  const blink = ((t + 1.6) % 3.1) < 0.14;
  const eyeY = hy - 14, look = 4 + k * 10;
  const drawEye = (ex, s, alpha) => {
    c.save(); c.globalAlpha = alpha;
    if (blink) {
      c.strokeStyle = "#1f2937"; c.lineWidth = 8; c.lineCap = "round";
      c.beginPath(); c.arc(ex, eyeY - 4, 24 * s, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
    } else {
      ell(c, ex, eyeY, 25 * s, 29 * s, "#fff");
      ell(c, ex + look * s, eyeY + 2, 12 * s, 12 * s, "#111827");
      ell(c, ex + look * s + 4, eyeY - 4, 4, 4, "#fff");
    }
    c.restore();
  };
  drawEye(hcx + lerp(-48, 18, k), 1 - k * 0.55, 1 - seg(k, 0.45, 0.85)); // mata jauh hilang profil
  drawEye(hcx + lerp(48, 64, k), 1, 1);                                  // mata dekat
  c.strokeStyle = "#1f2937"; c.lineWidth = 10; c.lineCap = "round";     // alis ikut
  c.save(); c.globalAlpha = 1 - seg(k, 0.45, 0.85);
  c.beginPath(); c.moveTo(hcx + lerp(-82, -6, k), eyeY - 52); c.lineTo(hcx + lerp(-22, 34, k), eyeY - 44); c.stroke();
  c.restore();
  c.beginPath(); c.moveTo(hcx + lerp(22, 38, k), eyeY - 52); c.lineTo(hcx + lerp(82, 92, k), eyeY - 46); c.stroke();
  if (k < 0.7) {                                                         // hidung frontal memudar
    c.save(); c.globalAlpha = 1 - seg(k, 0.3, 0.7);
    c.strokeStyle = "#c47b4a"; c.lineWidth = 7;
    c.beginPath(); c.moveTo(hcx + 4, hy + 2); c.quadraticCurveTo(hcx + 16, hy + 30, hcx, hy + 42); c.stroke();
    c.restore();
  } else ell(c, hcx + 104, hy + 16, 5, 4, "rgba(124,45,18,.8)");        // lubang hidung profil
  ell(c, hcx + lerp(82, 52, k), hy + 52, 26, 15, "rgba(244,114,182,.35)"); // pipi
  if (k < 0.5) ell(c, hcx - 82, hy + 52, 26, 15, "rgba(244,114,182,.35)");
  // mulut sinkron line 7.681-9.674 (amp sama scene.js), geser ke profil
  const mx = hcx + lerp(0, 58, k), my = hy + 72, mw = lerp(34, 20, k);
  const amp = (t >= 7.681 && t <= 9.674) ? 0.45 + 0.55 * Math.abs(Math.sin(t * 11)) : 0;
  if (amp > 0) {
    ell(c, mx, my, mw, 6 + amp * 19, "#7f1d1d");
    ell(c, mx, my + (6 + amp * 19) * 0.35, mw * 0.62, (6 + amp * 19) * 0.4, "#f87171");
  } else {
    c.strokeStyle = "#7c2d12"; c.lineWidth = 9; c.lineCap = "round";
    c.beginPath(); c.moveTo(mx - mw, my); c.quadraticCurveTo(mx, my + 14, mx + mw, my); c.stroke();
  }
}

function drawMeja(c, t) { // meja + cangkir kanan (di kanan HP kecil), uap hidup
  c.fillStyle = "#8b5a2b"; rr(c, 556, 1240, 470, 54, 16); c.fill();
  c.strokeStyle = DARK; c.lineWidth = 5; rr(c, 556, 1240, 470, 54, 16); c.stroke();
  c.fillStyle = WOOD; c.fillRect(596, 1294, 32, 92); c.fillRect(950, 1294, 32, 92);
  c.fillStyle = "#fff"; rr(c, 912, 1168, 88, 72, 14); c.fill();
  c.strokeStyle = "#cbd5e1"; c.lineWidth = 5; rr(c, 912, 1168, 88, 72, 14); c.stroke();
  ell(c, 956, 1168, 44, 13, "#4a2c14");
  c.strokeStyle = "#e5e7eb"; c.lineWidth = 11;
  c.beginPath(); c.arc(1006, 1204, 24, -1.1, 1.1); c.stroke();
  c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 7; c.lineCap = "round";
  for (let i = 0; i < 2; i++) {
    c.beginPath();
    for (let j = 0; j < 5; j++) {
      const x = 938 + i * 36 + Math.sin(t * 2.2 + i * 1.7 + j * 0.9) * 9, y = 1144 - j * 17;
      j ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  }
}

export function drawPOV(c, t) {
  drawBG(c, t);
  drawDoor(c);
  drawPapan(c);
  drawRaka(c, t);
  drawMeja(c, t);
}
