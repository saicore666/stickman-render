# Mistvale Legends — Godot

Inti Godot dimulai 2026-12-21, sesudah v11.1 (WebView) terkirim.
Sai memilih mulai inti Godot sambil tes v11.1.

## Toolchain (terpasang di workspace, tanpa login)

- Godot **4.7.2 stable** Linux x86_64:
  `~/workspace/tools/godot/Godot_v4.7.2-stable_linux.x86_64`
- Export templates 4.7.2: `~/.local/share/godot/export_templates/4.7.2.stable/`
- JDK **17** (Temurin, toolchain lama): `~/workspace/tools/jdk17`
  (symlink ke `~/workspace/multilogin/toolchain/jdk`)
- Android SDK: `~/workspace/tools/android-sdk`
  (platform-tools adb 37.0.3, platform android-36 + android-34,
  build-tools 36.1.0 + 34.0.0, cmdline-tools dari toolchain lama).
  Catatan: `sdkmanager` gagal lewat proxy Java di VM ini, jadi paket
  SDK diunduh langsung via curl dari dl.google.com.
- Editor settings Godot sudah diarahkan ke JDK/SDK di atas
  (`~/.config/godot/editor_settings-4.7.tres`).

## Build APK

```bash
bash ~/workspace/game-mmorpg/godot-mistvale/build-apk.sh
```

Hasil: `~/workspace/game-mmorpg/apk-godot/MistvaleLegends-godot.apk`
(28 MB, arm64-v8a saja — HP Sai 64-bit; dua arsitektur = 53 MB).
Package `id.my.pes.arunika`, versionCode 10 / versionName 2.0, ditandatangani keystore
lama `../apk/arunika.keystore` (password dibaca dari `../apk/build.sh`,
tidak dicetak) agar bisa menimpa APK WebView. Terbukti 2026-12-21:
apksigner v2+v3 lolos, sertifikat SHA-256 sama persis dengan APK
WebView v11.1, minSdk 24, targetSdk 36.

Build 2.0 (2026-12-21): fitur idle terpasang (upgrade/equip/gacha/
shop/dungeon/tambang/quest/event/tower/trait/berkah/boss mingguan),
impor save `ARUNIKA1.` siap, sprite player per job di arena.
`bash tools/cek-semua.sh` wajib hijau sebelum ekspor.
Belum terbukti di HP Sai — belum lulus sebelum Sai memainkan.

## Isi inti saat ini

- UI idle Control (`main.gd`): bar atas (pojok kiri atas hanya info
  karakter, Gold/Gem, MENU isi idle), bar stage/gelombang, kotak
  arena kecil di atas (karakter kecil agak ke kiri, monster datang
  dari kanan dan baru diserang sesudah agak dekat, gelombang 1-10
  lalu stage naik, angka damage melayang), panel bawah 10 tab
  2 baris 5+5 (Upgrade/Equip/Skill/Job/Teman/Gacha/Dungeon/
  Tambang/Quest/Shop) dengan isi baris + tombol; upgrade 10 stat
  bisa dibeli pakai gold, gacha/shop/quest klaim dasar jalan,
  panel/popup tidak menjeda auto-attack. Pratinjau render
  720x1280: `pratinjau-ui.png`.
- Arena terpisah di `scripts/arena.gd`: latar berganti per stage,
  monster berganti per gelombang (gelombang 10 tampil sebagai boss),
  masuk dengan easing + squash-stretch, player bernapas/berkedip/
  berayun, proyektil melengkung berjejak, effect tebasan/api/air/
  petir 3 frame, partikel + cincin kena, flash/knockback/guncang
  kecil, angka damage/kritikal pop, animasi mati, bar HP lerp,
  awan/rumput/partikel ambient bergerak. API tambahan:
  `atur_job("pedang"|"busur"|"tongkat")`, `atur_hemat_daya(bool)`,
  `picu_efek(jenis, posisi)`. Uji: `tests/test_arena.gd`;
  pratinjau effect: `pratinjau-arena-efek.png` (render ulang lewat
  `tools/render_pratinjau_arena.gd`).
- Dungeon/Tambang/Quest terpasang (lihat bagian di bawah).
- Belum ada: isi fitur penuh equip/skill/job/teman di UI (modul
  sistemnya ada di `sistem/`, tabnya baru baris + popup penanda),
  aset GLB/ikon terpasang penuh di UI.
  Urutan tahap ada di `~/workspace/proactivity/rencana-godot-mistvale.md`.

## Dungeon, Tambang & Quest

Sesuai `docs/desain-dungeon-tambang-quest.md` (skala Permata Kabut
8/72, tanpa PvP/uang asli/iklan/energi):

- `sistem/quest.gd` (`MistvaleQuest`): reset harian tengah malam +
  Kunci Kabut 3/hari maks 9, 8 quest tetap + peti poin 20/40/60/80
  (ambang diskalakan bila quest terkunci), login 7 hari berputar,
  Roda Kabut (gratis 1x/hari lalu Tiket Putar, tabel v11.1),
  peti terbang maks 10/hari (Peti Emas 3%), pencapaian sekali klaim.
  Peristiwa gameplay lewat `Quest.catat(state, jenis, jumlah)` —
  sudah disambung dari bunuh/boss arena, upgrade, dan gacha di
  `main.gd`; titik merah tab Quest bila ada siap klaim.
- `sistem/dungeon.gd` (`MistvaleDungeon`): 6 dungeon (Arena,
  Kereta, Benteng + toko lencana, Raja Kurcaci, Legiun Job cincin
  pilihan, Ruang Roh anting), unlock bertahap, kesulitan naik
  sesudah lolos penuh, sweep kesulitan lolos, kunci baru terpotong
  saat hadiah pertama, hadiah sebagian tetap dibawa. Run memakai
  arena yang sama: tiap monster kalah = satu target, timer per
  target/total sesuai dungeon, tombol Keluar di tab Dungeon.
- `sistem/tambang.gd` (`MistvaleTambang`): buka sesudah 3-10,
  grid 7x5 deterministik seed+koordinat, beliung isi ulang
  1/10 menit maks 30 (termasuk offline), bom 3x3, bor 1 kolom,
  tukar bijih, shard rutin mulai 250m, peti besar 650m sekali,
  hadiah tiap 100m, Riset Kabut 12 node (satu jalan, selesai saat
  aplikasi ditutup, percepat permata, reset kembali 80% bijih).
- State satu save `ARUNIKA1.` (`idle.dungeon/tambang/harian/login/
  kunci/tiket/lencana/shard/embun`); equip hadiah masuk
  `idle.antrean`. Uji: `tests/test_dungeon_tambang_quest.gd`
  (62 cek headless, lulus 2026-12-21). Belum terbukti di HP Sai —
  jangan disebut lulus sebelum Sai memainkan di HP-nya.

## Aturan Sai yang tetap berlaku

Tanpa open world, tanpa PvP dulu, tanpa uang asli/iklan/energi,
menu tidak menjeda auto-attack, pojok kiri atas hanya info karakter,
kotak arena + karakter/monster kecil, monster mendekat dulu.

## Save lokal + kode ARUNIKA1

- `scripts/save_game.gd` (`MistvaleSave`): save lokal atomik ke
  `user://mistvale_save.json` (+ cadangan `mistvale_save_cadangan.json`
  sebelum impor menimpa), simpan otomatis tiap 8 detik, saat gelombang
  berganti, dan saat aplikasi dijeda/ditutup.
- Kode `ARUNIKA1.<base64url>.<checksum base36>` sama persis dengan
  WebView v11.1 (checksum satuan UTF-16 JS), jadi kode bisa pindah
  dua arah WebView <-> Godot. Panelnya di MENU -> "Save / Kode
  ARUNIKA1": Salin Kode Save, Tempel Kode Save (dua ketuk: lihat isi
  dulu, lalu timpa; kode rusak tidak menyentuh progress).
- Skema mengikuti save WebView (field datar + `idle`); field fitur
  WebView yang belum dipasang di Godot dipertahankan, tidak dibuang.
- Uji: `godot --headless --path . --script tests/test_save.gd`
  (21 cek, termasuk kode format WebView level 7). Lulus 2026-12-21.
  Belum terbukti di HP Sai.

## Event musiman + Menara Kabut

- `sistem/event_musiman.gd`: tema berganti per bulan dari tanggal HP,
  token dari bunuh monster + login harian, pass gratis 10 tingkat,
  toko event (peti/batu/kunci/permata/gelar). State `idle.event`,
  musim berganti token/poin mulai baru. Tanpa server/iklan/uang.
- `sistem/tower.gd`: Menara Kabut 100 lantai, boss tiap 10, hadiah
  sekali per lantai, sweep harian, menara job bergiliran hari (+15%).
  Terbuka sesudah Stage 1-10. State `idle.tower`.
- UI: tab Quest -> "Event: ..." dan "Menara Kabut (Tower)"; panel
  tidak menjeda auto-attack. Uji: `tests/test_event_tower.gd`
  (23 cek lulus 2026-12-21). Belum terbukti di HP Sai.

## Trait + Berkah + Boss Mingguan

- `sistem/trait_berkah_boss.gd` (`MistvaleTraitBerkahBoss`), pola dari
  `../info-fitur-kurang.md`, panel di MENU (tidak menjeda auto-attack):
  - **Sifat Kabut (trait)**: 5 baris bonus acak grade F..SSS
    (ATK/ATK Teman/Damage Skill/Damage Kritikal/Gold/HP, elemen
    Api/Air/Alam/Es/Kabut), terbuka bertahap stage 1/5/10/20/30.
    Reroll pakai Titik Sifat (dungeon Raja Kurcaci Kristal + Boss
    Mingguan; `beri_titik_sifat()` hook-nya), baris bisa dikunci
    (biaya reroll 1 + 2/kunci), sinergi elemen >=2 baris (x2 di 4,
    x3 di 5) + pola 4+1, 2 preset simpan gratis/muat 1 titik.
  - **Berkah Kabut**: pengganti blessing iklan. Energi Berkah dari
    klaim quest harian (+1/klaim, maks simpan 9); 1 energi = 1 jam
    Gold+/ATK+/cooldown skill-/kecepatan 2x, durasi menumpuk, level
    permanen naik tiap aktivasi cap 20 (kecepatan 2x tanpa level).
  - **Boss Mingguan**: solo bergiliran Ratu Kabut Nirmala / Raja
    Kurcaci Kristal / Nila Penjaga Danau / Raka Sang Penjaga, reset
    Senin waktu HP, 3 percobaan/hari, damage race 30 detik lawan
    rekor pribadi, hadiah 5 tingkat (25%-400% target) sekali klaim
    per minggu (gold/Batu Tempa/Permata/Air Mata/Titik Sifat).
- Bonus trait+berkah diterapkan ke arena lewat
  `arena.pengali_damage/gold/jeda_serang/kecepatan` (diatur
  `_terapkan_pengali()` di main.gd, disegarkan tiap 8 detik).
- Field save baru di `idle`: `sifat`, `titikSifat`, `berkah`,
  `bossMingguan` — selamat bolak-balik kode ARUNIKA1.
- Uji: `tests/test_trait_berkah_boss.gd` 48 cek lulus 2026-12-21.
  Belum terbukti di HP Sai.

## Tampilan ala LOS (2026-12-21)

Referensi dicari ulang + penerapan: `docs/referensi-ui-los.md`.
Overlay aktivitas di kotak arena (kiri Peti AFK/x2/Koleksi, kanan
atas pelacak Quest + Dungeon), bar skill bawah arena (AUTO paling
kiri + 4 slot skill terpasang bisa diketuk, cooldown 8 detik,
damage 2,2x ATK), timer boss bar di atas arena gelombang 10, bar
tab 5+5 pindah ke paling bawah. Uji `tests/test_ui_los.gd`.
Pratinjau: `../pratinjau-ui-los.png`. APK v2.8/code18.
Belum terbukti di HP Sai.
