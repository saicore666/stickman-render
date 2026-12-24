# Referensi Tampilan Legend of Slime (LOS) → Mistvale Godot

Dicari ulang 2026-12-21 atas permintaan Sai: "Cari referensi tampilan
agar seperti los". Pola UI saja yang diambil; aset, nama, teks, dan
angka Mistvale tetap orisinal.

## Pola tampilan LOS (dari sumber)

1. **Layar portrait dua separuh**: separuh atas kotak pertarungan +
   tombol aktivitas, separuh bawah panel peningkatan stat (upgrade
   pakai gold). Bukan arena layar penuh.
2. **Tombol aktivitas melayang di tepi kotak pertarungan**: peti
   hadiah offline/kembali di kiri atas, ikon koleksi (buku) di kanan
   atas, tombol x2 kecepatan, peti terbang sesekali melintas.
3. **Skill terpasang tampil di layar utama** dan bisa diketuk untuk
   dipakai; tombol **Auto** di sisi paling kiri panel skill untuk
   skill otomatis. Slot skill sampai 6, terbuka bertahap.
4. **Quest selalu terlihat di kanan atas** layar utama.
5. **Boss**: timer bar berjalan di atas layar saat lawan boss; kalah
   → upgrade lalu coba lagi.
6. **Menu bawah** membuka equip/skill/companion/dungeon/gacha/
   tambang/quest; titik merah menandai yang siap diambil.
7. Upgrade stat: ketuk tombol biaya gold, tahan = upgrade berkali.
8. Angka besar pakai huruf (28.7A, 1.38B); hemat daya/screensaver
   sesudah dibiarkan lama.

## Penerapan di Mistvale Godot (main.gd + scripts/arena.gd)

- Kotak arena di atas tetap (ukuran kecil sesuai koreksi Sai, bukan
  separuh layar penuh), panel isi di bawahnya, **bar tab 5+5 pindah
  ke paling bawah** seperti menu bawah LOS.
- Overlay aktivitas di dalam kotak arena:
  - kiri: Peti AFK, tombol **x2** kecepatan, Koleksi (tab Equip);
  - kanan atas: pelacak Quest (poin + titik merah siap klaim) dan
    jalan pintas Dungeon;
  - bawah arena: bar skill — tombol **AUTO** paling kiri + slot
    skill terpasang (maks 4 sesuai slot Mistvale) yang bisa diketuk,
    ada cooldown per slot; AUTO menyalakan skill sendiri saat monster
    sudah dekat.
- **Timer boss** tampil sebagai bar di atas kotak arena saat
  gelombang 10.
- Skill manual/AUTO benar-benar menyerang: proyektil elemen sesuai
  skill, damage 2,2x ATK (`arena.serang_skill_manual`), bukan
  pajangan. x2 benar-benar mempercepat arena
  (`arena.kecepatan_game`), terpisah dari berkah kecepatan.
- Titik merah tab Upgrade/Quest/Shop tetap; pojok kiri atas tetap
  hanya info karakter; menu tidak menjeda auto-attack; tanpa PvP/
  uang asli/iklan/energi.

## Sumber

- https://pandahelp.vip/legend-of-slime-idle-rpg/industry-review-why-legend-of-slime-idle-rpg-can-stand-out/amp/
  (atas kotak pertarungan + tombol aktivitas, bawah panel stat,
  screensaver)
- https://www.levelwinner.com/legend-of-slime-idle-rpg-beginners-guide-tips-tricks-strategies-to-get-stronger/
  (skill terpasang tampil di layar utama, tombol auto paling kiri
  panel skill, quest selalu di kanan atas)
- https://m-s-y.com/en/app/review/legend-of-slime-idle-rpg/
  (timer bar boss di atas layar, tahan upgrade, 6 slot skill,
  5 companion, angka huruf)
- Detail fitur lain: `../../referensi-los.md`
