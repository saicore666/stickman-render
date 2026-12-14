# Render Animasi Stickman lewat GitHub Actions

Repo ini me-render video animasi stickman storytelling (vertikal 1080x1920,
30 fps) memakai komputer GitHub, jadi tidak perlu PC dan tidak membebani HP.
Hasilnya berupa file `stickman.mp4` yang bisa diunduh dari GitHub.

Isi paket:

- `render.py` — script render utama (cerita "tetangga ngutang", 11 adegan)
- `vo/line01.wav` … `vo/line11.wav` — suara narasi per adegan
- `assets/` — musik latar dan efek suara (pop, stamp, ding, whoosh)
- `audio_assets.py` — pembuat ulang musik/SFX bila perlu
- `.github/workflows/render.yml` — perintah render otomatis di GitHub

## Cara pakai dari HP

1. Buka [github.com](https://github.com), login, lalu buat repo baru:
   tombol **+** → **New repository** → beri nama, misalnya `stickman-render`
   → **Create repository**.
2. Upload **semua file** dari paket ini ke repo tersebut, termasuk folder
   `.github` (folder ini yang membuat tombol render muncul — jangan sampai
   tertinggal). Di halaman repo: **Add file → Upload files**, lalu pilih
   file-file-nya. Kalau upload folder tidak bisa dari HP, upload lewat
   aplikasi GitHub atau minta bantuan Muse.
3. Buka tab **Actions** di repo. Kalau muncul tombol untuk mengaktifkan
   workflow, tekan **I understand my workflows, enable them**.
4. Pilih workflow **Render Stickman** → tombol **Run workflow** →
   **Run workflow** lagi untuk konfirmasi.
5. Tunggu beberapa menit sampai tanda centang hijau muncul, lalu buka
   run tersebut dan unduh artifact **stickman-video** di bagian bawah.
   Di dalamnya ada `stickman.mp4` siap posting.

Render juga berjalan otomatis setiap ada push ke branch `main`.

## Mengganti cerita / suara

- Suara: ganti file `vo/line01.wav` … `vo/line11.wav` dengan rekaman/TTS
  barumu, satu file per adegan, nama file harus sama.
- Naskah dan adegan: ubah bagian daftar adegan (scene) di `render.py` —
  teks caption, bubble, dan kartu mengikuti naskah di sana. Jumlah adegan
  mengikuti jumlah file suara yang dirujuk script.
- Musik/SFX: ganti file di `assets/`, atau jalankan `python audio_assets.py`
  untuk membuat ulang versi bawaannya.

Catatan: paket ini **tidak** berisi API key Gemini. Suara yang disertakan
sudah jadi; kalau mau membuat suara baru dengan Gemini, buat di luar repo ini
lalu ganti file `vo/line*.wav`-nya. Jangan pernah menaruh API key/token di
dalam repo.

## Repo publik vs privat

- **Publik**: menit GitHub Actions gratis tanpa batas praktis untuk runner
  standar, tapi semua orang bisa melihat isi repo (script dan file suara).
- **Privat**: isi repo hanya untukmu, dengan jatah menit gratis bulanan
  (paket Free sekitar 2.000 menit/bulan). Satu render hanya beberapa menit,
  jadi jatah itu cukup untuk banyak video.

## Render lokal (opsional)

Butuh Python 3, ffmpeg, dan font DejaVu Sans Bold:

```bash
pip install -r requirements.txt
python render.py
# hasil: output/stickman.mp4
```
