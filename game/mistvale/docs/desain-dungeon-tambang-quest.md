# Desain Dungeon, Tambang & Quest — Mistvale Legends Godot

Disusun 2026-12-21 untuk proyek Godot di folder ini. Ini adaptasi
`../../desain-dungeon-tambang.md` + `../../desain-quest-harian.md` (versi
WebView) ke arsitektur Godot dan ke ekonomi v11.1 yang sudah terpasang.
Nama/angka orisinal Mistvale; pola idle mengikuti LOS. Tanpa open world,
tanpa PvP dulu, tanpa uang asli/iklan/energi.

## 0. Keputusan yang dikunci (jangan diubah diam-diam)

1. **Skala mata uang v11.1, bukan skala desain lama.** Gem = Permata Kabut,
   gacha 8/1x dan 72/10x. Angka desain lama (Arena 500 gem, quest ±300
   gem/hari) **tidak** dipakai mentah; semua hadiah permata di dokumen ini
   sudah diskalakan ulang (kira-kira ÷60). Ini menutup temuan blocker
   `../../bug-idle.md`.
2. **Satu state, satu save.** Semua progres tinggal di Dictionary state yang
   sama dengan `scripts/save_game.gd` (`idle.dungeon`, `idle.tambang`,
   `idle.harian`, `idle.login`, `idle.kunci`, `idle.tiket`, `idle.lencana`,
   `idle.shard`, `idle.embun`). Field tak dikenal tidak dibuang, jadi kode
   `ARUNIKA1.` dari WebView tetap terbaca dan sebaliknya.
3. **Arena yang sama.** Dungeon memakai kotak pertarungan kecil yang sudah
   ada (karakter kecil agak ke kiri, monster dari kanan, diserang sesudah
   agak dekat). Tidak ada scene 3D baru, tidak ada open world.
4. **Menu tidak menjeda auto-attack** (aturan Sai), termasuk panel
   Quest/Roulette/login. Satu-satunya jeda yang diizinkan: memilih stat
   cincin di Legiun Job, maks 10 detik lalu pilihan kiri otomatis.
5. **Kalah tidak menghukum.** Kunci baru terpotong saat hadiah pertama
   diambil; hadiah yang sudah didapat tidak hilang; tidak ada penalti
   gold/EXP.
6. **Ringan di HP Sai (Adreno 610, RAM ±4 GB).** Maks 6 musuh tampil,
   sprite/ikon yang sudah ada di `assets/`, tambang = grid Control 2D,
   roulette = animasi Control, peti terbang = 1 sprite. Target: tidak ada
   alokasi besar per frame di `_process`.

## 1. Arsitektur modul (Godot)

Pisahkan logika murni dari UI supaya bisa diuji headless seperti
`tests/test_save.gd`. UI di `main.gd` hanya memanggil modul dan menggambar
hasilnya; modul tidak menyentuh node.

| Berkas baru | Isi | Ketergantungan |
|---|---|---|
| `sistem/dungeon.gd` | Definisi 6 dungeon, kunci, kesulitan, sweep, hitung hadiah run | state, `ekonomi.gd` (fmt, nama_stage) |
| `sistem/tambang.gd` | Grid deterministik seed+koordinat, alat, kedalaman, riset | state |
| `sistem/quest.gd` | Reset harian bersama, 8 quest, peti poin, login 7 hari, roulette, peti terbang, pencapaian | state, dungeon (kunci), tambang (beliung) |
| `tests/test_dungeon_tambang_quest.gd` | Uji logika murni (lihat §7) | tiga modul di atas |

Aturan main modul:

- Semua fungsi menerima `state: Dictionary` (bentuk save WebView:
  `state.idle.*`) dan mengembalikan Dictionary hasil
  `{"ok": bool, "pesan": String, "hadiah": [...]}`. UI menampilkan `pesan`
  sebagai toast dan `hadiah` sebagai baris melayang.
- RNG disuntik (`RandomNumberGenerator` parameter) agar uji deterministik.
- Waktu disuntik sebagai unix detik + tanggal lokal `YYYY-MM-DD`, jangan
  panggil `Time` di dalam logika. UI yang mengambil waktu sistem.
- Peristiwa gameplay dilaporkan lewat satu pintu:
  `quest.catat(state, "bunuh", 1)` / `"boss"`, `"coba_boss"`, `"upgrade"`,
  `"gacha"`, `"dungeon"`, `"tambang"`, `"fuse"`. Arena dan tab lain tidak
  menulis progres quest langsung.
- Reset harian satu fungsi `quest.reset_harian(state, tanggal)` yang juga
  mengisi Kunci Kabut; dipanggil saat game dibuka dan saat tanggal berganti
  selagi main.

Node UI yang dibutuhkan (di panel bawah yang sudah ada, 10 tab 5+5):
tab Dungeon = daftar kartu; tab Tambang = grid 7×5 `GridContainer` +
tombol alat + sub-tab Riset; tab Quest = sub-tab Harian | Pencapaian +
panel login/roulette sebagai popup. Selama run dungeon, panel bawah
menampilkan skill terpasang + tombol Keluar besar, tab lain nonaktif.

## 2. Dungeon

### 2.1 Enam dungeon dan unlock

Unlock dari `idle.tertinggi` (stage linear; 1-10 = 10, 2-5 = 15, dst).
Kartu terkunci tetap tampil bergembok + teks syarat persis.

| # | Dungeon | Buka | Hadiah utama | Inti run |
|---|---|---|---|---|
| 1 | Arena Para Penjaga | 1-10 | Permata | 10 boss berurutan, timer 30 dtk/boss |
| 2 | Kereta Harta Kabut | 2-5 | Gold | Target tidak menyerang, timer 30 dtk, maks 3 kereta |
| 3 | Benteng Goblin | 2-10 | Lencana Desa | 5 gerbang, toko lencana |
| 4 | Raja Kurcaci Kristal | 3-5 | Pecahan Kristal | Boss bangkit ×1,5, timer total 60 dtk, skor |
| 5 | Legiun Job | 3-10 | Cincin pilihan | Job lain mendampingi, 3x pilih stat, slot cincin terbuka |
| 6 | Ruang Roh Kunang | 4-10 | Anting + permata | Gelombang 45 dtk, damage penonton 2% HP/dtk, slot anting terbuka |

### 2.2 Kunci Kabut

- Jatah 3/hari dari reset harian + maks 2 dari quest (quest dungeon +
  peti poin 40), simpan maks 9 (`idle.kunci`, sudah diclamp save).
- 1 run = 1 kunci, **terpotong saat hadiah pertama diambil**. Keluar/kalah
  sebelum itu kunci utuh. Sweep memotong langsung (hadiah pasti).
- Tukar lencana → 1 kunci maks 1x/hari (`idle.tukarKunciHari` = tanggal),
  harga 50 lencana. Shop tetap tunduk batas gabungan 2 kunci/hari dari
  shop (desain shop), di luar jatah+quest.
- Kunci penuh: hadiah kunci berubah +4 permata (mengikuti v11.1).

### 2.3 Kesulitan dan sweep

- Kesulitan `d` terbuka bila `d-1` lolos penuh (Raja: skor ≥5; Roh: target
  tercapai). Simpan per dungeon di `idle.dungeon.<id>`:
  `{"sulit": int, "lolos": [int], "rekor": float}`.
- Musuh ×`2.2^(d-1)` HP/ATK, hadiah utama ×`1.8^(d-1)`.
- Kartu menampilkan Kekuatan disarankan berwarna hijau/kuning/merah
  (≥100% / ≥70% / <70%); tetap boleh masuk walau merah.
- Sweep hanya kesulitan yang pernah lolos penuh: 100% hadiah dasar, tanpa
  drop equip acak, tanpa bonus manual. Tombol Sapu x1 dan x3 (bila kunci ≥3).
- Lolos penuh manual: +20% hadiah utama + peluang drop equip slot terbuka
  (grade satu tingkat di bawah tabel gacha pemain).
- HP penuh saat mulai, pulih 30% antar target berurutan. Run terputus
  (aplikasi ditutup): hadiah per target sudah tersimpan, run = keluar.

### 2.4 Hadiah per dungeon (skala permata v11.1)

- **Arena:** total lolos penuh kesulitan `d` = `8 + (d-1)*2` permata
  (d1 = tepat 1x gacha). Penjaga 1–9 masing-masing 7% (dibulatkan,
  sisa ke penjaga 10), penjaga 10 = sisanya ±37%. Gagal di tengah tetap
  membawa bagian yang sudah kalah. Kesulitan ≥5: penjaga 10 juga
  +1 Air Mata Kabut maks 1/hari (`idle.embun`, `idle.airMataArenaHari`).
- **Kereta:** gold sebanding damage; rampas penuh 1 kereta ≈ 25 menit
  `gold_menit` stage tertinggi, bonus rampas +50%, maks 3 kereta/run.
  Sweep = gold run manual terbaik kesulitan itu (`rekor`).
- **Benteng:** lencana lolos penuh `20 + (d-1)*10`, dibagi per gerbang
  (gerbang 5 dua kali lipat). Toko lencana: 30 = bahan fuse, 50 = kunci
  (1x/hari), 100 = 10 shard, 200 = equip Rare acak.
- **Raja:** skor `s` → shard `2s + s(s+1)/2` (s=5 → 25, s=10 → 75).
  Sweep memakai rekor, dihitung maks skor 10.
- **Legiun:** 1 cincin; grade per kesulitan (d1 Common/Uncommon …
  d5+ Legendary ke atas). Gagal sebelum boss: cincin tetap, grade turun
  satu. Sweep: grade sama, stat acak.
- **Roh:** target `30 + (d-1)*15` roh. Capai target = anting grade
  kesulitan + `2 + (d-1)` permata. Di bawah target: anting turun grade,
  tanpa permata. Damage penonton tidak membunuh langsung (berhenti di 1 HP).

## 3. Tambang Kabut

- Buka sesudah lolos 3-10. Sebelum itu tab bergembok "Lolos Stage 3-10".
- State sudah ada di save: `idle.tambang` = `dalam, seed, digali{},
  beliung, beliungT, bom, bor, bijih, peti650, hadiah100, riset{},
  risetJalan, alat`. Jangan ganti nama field (kompatibel WebView).
- Grid terlihat 7×5, menggulir mengikuti kedalaman. Isi kotak
  deterministik dari `seed + koordinat` (hash), tutup-buka tidak mengocok.
  `digali` hanya menyimpan koordinat dekat kedalaman aktif (buang baris
  >50 di atas terdalam) agar save tidak membengkak.
- Alat: Beliung 1 kotak, isi ulang +1/10 menit maks 30 (dihitung dari
  `beliungT` saat dibuka, termasuk saat aplikasi ditutup); Bom 3×3;
  Bor 1 kolom 5 kotak. Bom/bor dari quest/peti/tukar bijih (20/50),
  tidak dijual permata.
- Isi kotak per kedalaman (peluang): tanah/batu/bijih/kristal shard/
  permata kecil/peti mengikuti tabel desain WebView §3.3, dengan
  "gem kecil" menjadi 1–2 permata dan peti biasa 3–8 permata.
  Pengali bijih `1 + dalam/250`. Shard rutin mulai 250m. Peti besar
  sekali di 650m: 15 permata + 20 shard + 3 bom + 1 bor. Tiap 100m:
  +4 permata sekali (`hadiah100` = kelipatan terakhir yang dibayar).
- Riset Kabut: 12 node, 3 jalur (Gali/Tempur/Hasil) × 4 tingkat, tiap
  node 5 level; satu riset jalan (`risetJalan = {node, selesaiPada}`),
  tetap selesai saat aplikasi ditutup. Biaya bijih
  `50 * 3^(t-1) * level`, waktu `10 menit * 3^(t-1) * level`.
  Percepat opsional 1 permata/10 menit sisa. Reset 10 permata, bijih
  kembali 80%. Efek riset masuk Kekuatan sebagai baris "Riset".
- Tambang tidak memberi gold/EXP stage; shard → level job, bijih → riset.

## 4. Quest harian, login, roulette, peti terbang

### 4.1 Reset bersama

- Reset tengah malam tanggal lokal. `idle.harian.tanggal` menyimpan
  tanggal reset terakhir. Tanggal mundur: tidak reset, tidak ada hadiah
  ganda. Lompat maju >1 hari: reset sekali saja.
- Reset mengosongkan `progres/klaim/poin/petiPoin/gratisPutar/petiTerbang`
  dan mengisi kunci harian (lihat §2.2). UI menampilkan hitung mundur.

### 4.2 Delapan quest + peti poin

Quest tetap (bukan acak), target mengikuti stage tertinggi. Quest fitur
belum terbuka tampil bergembok dan tidak menghalangi poin penuh: poin
maks menyesuaikan jumlah quest terbuka, ambang peti diskalakan
proporsional.

| Quest | Target | Hadiah | Buka |
|---|---|---|---|
| Kalahkan monster | 100 + 10×bab (maks 500) | gold 15 menit | awal |
| Kalahkan boss stage | 3 | 2 permata | awal |
| Coba boss tertinggi | 1x masuk | gold 15 menit | awal |
| Upgrade stat | 10 level | gold 15 menit | awal |
| Gacha apa saja | 1 tarik | 1 Tiket Putar | gacha |
| Selesaikan dungeon | 1 run/sapu | 1 kunci (penuh → 4 permata) | 1-10 |
| Gali tambang | 10 beliung | 5 shard | 3-10 |
| Fuse/enhance | 1x | 3 Batu Tempa | equip |

- Tiap quest = 10 poin. Peti poin 20/40/60/80: gold 30 menit + 2 Batu
  Tempa / 4 permata + 1 kunci / 10 shard + 1 tiket / 8 permata +
  1 Air Mata Kabut.
- Hadiah offline tidak menghitung progres quest.
- Kartu quest: bar progres, hadiah, tombol Klaim menyala / Pergi ke tab
  terkait. Titik merah tab Quest bila ada yang siap klaim.

### 4.3 Login 7 hari

- Kalender berputar, maju hanya saat diklaim (bolong tidak memutus).
  State `idle.login = {hari, siklus, tanggal}`; klaim sekali per tanggal.
- Hadiah siklus 1: gold 30 menit / 4 permata / 2 tiket + 5 Batu Tempa /
  2 kunci / 15 shard / 8 permata / 1 Air Mata + 12 permata + peti equip
  Rare (70%)–Epic (30%). Siklus berikut ×1,5 maks ×4 untuk
  gold/permata/bahan; Air Mata dan peti tetap 1.
- Popup sesudah hadiah offline, tidak menumpuk; bisa dibuka lagi dari
  ikon kalender bila belum diklaim.

### 4.4 Roda Kabut (roulette)

- 1 putaran gratis/hari (`harian.gratisPutar`), sesudah itu 1 Tiket
  Putar (`idle.tiket`, maks 9; berlebih → 1 permata).
- 8 petak, hasil diundi dulu lalu animasi ±2,6 detik berhenti di petak
  itu; arena tetap bertarung. Tabel mengikuti v11.1 terpasang:
  gold kecil 25% (10 menit), gold besar 10% (50 menit), 5 permata 20%,
  15 permata 5%, 5 Batu Tempa 15%, 1 kunci 10%, 10 shard 10%,
  jackpot 5% (40 permata + 1 Air Mata). Peluang ditampilkan di panel "?".
- Statistik `idle.statistik.putaran/jackpot/peti` untuk rasa progres.

### 4.5 Peti terbang + pencapaian

- Peti melintas di kotak arena tiap 3–6 menit aktif, maks 10/hari
  (`harian.petiTerbang`), area ketuk ≥56px, tidak menembus tombol skill,
  tidak muncul di atas popup/boss timer/hemat daya. Peti Emas 3% tampil
  beda sebelum diketuk. Isi mengikuti v11.1: gold 40%, permata 25%,
  Batu Tempa 15%, tiket 10%, shard 7%, Peti Emas 3% (20 permata + equip).
- Pencapaian sekali klaim (`idle.pencapaian`): stage 2-10/3-10/5-10/
  8-10/10-10, Kekuatan bertingkat, equip Epic pertama, teman Legendary
  pertama, job Lv50/Lv100, promosi pertama. Hadiah permata bertingkat
  4–80 + gelar nameplate untuk yang besar. Tidak reset.

## 5. Keseimbangan ringkas (cek kewajaran)

- Permata harian pemain rajin: quest+peti ±14, login rata-rata ±3,5,
  roda gratis rata-rata ±6, peti terbang rata-rata ±3, Arena d1–d3
  ±8–12 → total ±35–40 permata/hari ≈ 4–5 tarikan gacha/hari, 10x tiap
  ±2 hari. Sehat, tidak banjir.
- Air Mata Kabut maks ±2/hari (peti poin 80 + jackpot/login/Arena
  sesekali); promosi job tetap perjalanan berminggu-minggu.
- Idle offline 8 jam tetap sumber gold/EXP terbesar; Kereta ±1 jam gold
  stage, quest gold ±15–30 menit — pelengkap, bukan pengganti.
- Kesulitan dungeon ×2,2 kekuatan vs ×1,8 hadiah: upgrade di antara
  kesulitan, sweep kesulitan lama sebagai jembatan.

## 6. Urutan pasang

1. `sistem/quest.gd`: reset harian + kunci + 8 quest + peti poin +
   titik merah. (Fondasi dungeon/tambang ikut reset yang sama.)
2. `sistem/dungeon.gd`: kartu + kunci + sweep + panel hasil, Arena saja.
3. Kereta + Benteng + toko lencana; lalu Raja + Legiun (cincin) +
   Roh (anting).
4. `sistem/tambang.gd`: grid, alat, kedalaman, shard/bijih, peti
   250/650m; lalu Riset.
5. Login 7 hari, Roda Kabut, peti terbang, pencapaian.
6. Sambungkan tab Dungeon/Tambang/Quest di `main.gd` (ganti baris
   penanda yang ada), ekspor APK, naikkan versionCode.

Tiap tahap bisa dimainkan sendiri; jangan tunggu semua selesai.

## 7. Daftar uji (headless + gerbang HP Sai)

Uji logika di `tests/test_dungeon_tambang_quest.gd`, pola sama dengan
`tests/test_save.gd`:

- [ ] Reset: maju 1 hari → quest/poin/roda gratis/peti reset, kunci +3
      (maks 9), login maju 1; tanggal mundur → tidak ada hadiah ganda;
      lompat 5 hari → reset sekali.
- [ ] Kunci: kalah sebelum hadiah pertama kunci utuh; sesudah hadiah
      kunci −1; sweep hanya kesulitan lolos penuh; tukar lencana 1x/hari.
- [ ] Arena d1 lolos penuh total tepat 8 permata; gagal di penjaga 5
      membawa bagian 1–4; Air Mata kesulitan ≥5 maks 1/hari.
- [ ] Kereta/Benteng/Raja/Legiun/Roh: hadiah sebagian, rumus shard Raja,
      cincin/anting turun grade saat gagal, slot terbuka sesudah run pertama.
- [ ] Tambang: isi kotak sama sesudah tutup-buka (seed sama), beliung
      isi ulang termasuk offline maks 30, bom 3×3, bor 1 kolom, peti
      650m sekali, hadiah 100m tidak dobel.
- [ ] Riset: satu jalan, selesai saat aplikasi ditutup, reset kembali
      80% bijih.
- [ ] Quest terkunci tidak menghalangi poin penuh; kunci penuh berubah
      permata; progres tidak dihitung dari hadiah offline.
- [ ] Roulette: 1.000 putaran simulasi mendekati tabel; gratis 1x/hari.
- [ ] Save lama + kode `ARUNIKA1.` lama terbaca; field baru ikut tersalin.
- [ ] Di HP Sai: run dungeon penuh tanpa hang/panas berlebih, grid
      tambang diketuk akurat, peti terbang kena jempol dan tidak
      menembus skill, teks tidak tumpang tindih, tombol Keluar terjangkau.
      Belum lulus sebelum Sai memainkan di HP-nya.

## Sumber

- `../../desain-dungeon-tambang.md`, `../../desain-quest-harian.md`
  (desain WebView; angka permata diskalakan ulang di dokumen ini).
- `../../mistvale-v11.1.html` (angka terpasang: gacha 8/72, roda,
  peti terbang, kunci penuh +4 permata).
- `scripts/save_game.gd` (skema state + kode `ARUNIKA1.`),
  `sistem/ekonomi.gd` (10 stat, `fmt`, `nama_stage`).
