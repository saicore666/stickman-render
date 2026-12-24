#!/usr/bin/env python3
"""Dispatcher render: paket swarm aktif -> swarm_render.py, selain itu pipeline stickman lama di bawah."""
import os, subprocess, sys
if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), "packages", "AKTIF")):
    sys.exit(subprocess.run([sys.executable, "swarm_render.py"]).returncode)
"""Pipeline Blender 3D stickman di GitHub Actions.

Menggantikan sementara pipeline 2D: unduh Blender 5.3.1, render scene.py
(1080x1920, tiap 2 frame), interpolasi ke 30 fps, overlay balon kata +
kartu utang + caption satu kata, gabung VO + musik/SFX, output/stickman.mp4.
Workflow repo sudah menyiapkan vo/*.wav (decode) dan assets/*.wav
(audio_assets.py) sebelum skrip ini jalan.
"""
import base64, os, subprocess, sys, tarfile, urllib.request

BASE = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE)
W, H, FPS = 1080, 1920, 30
BLENDER_URLS = [
    "https://mirrors.ocf.berkeley.edu/blender/release/Blender5.3/blender-5.3.1-linux-x64.tar.xz",
    "https://download.blender.org/release/Blender5.3/blender-5.3.1-linux-x64.tar.xz",
]

def run(cmd, **kw):
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True, **kw)

# 1. decode tekstur
for f in os.listdir("tex"):
    if f.endswith(".b64"):
        data = base64.b64decode(open(os.path.join("tex", f), "rb").read())
        open(os.path.join("tex", f[:-4]), "wb").write(data)
print("tekstur siap:", sorted(os.listdir("tex")), flush=True)

# 2. unduh + ekstrak Blender
blender = None
for url in BLENDER_URLS:
    try:
        print("unduh", url, flush=True)
        urllib.request.urlretrieve(url, "blender.tar.xz")
        break
    except Exception as e:
        print("gagal:", e, flush=True)
else:
    sys.exit("tidak bisa mengunduh Blender")
with tarfile.open("blender.tar.xz") as tf:
    tf.extractall(".")
for root, dirs, files in os.walk("."):
    if "blender" in files and root.count(os.sep) <= 1:
        blender = os.path.join(root, "blender")
        break
assert blender, "binary blender tidak ditemukan"
os.chmod(blender, 0o755)
run([blender, "--version"])

# 3. render frame 3D
env = dict(os.environ, RES="1080x1920", SAMPLES="16", STEP="2", DENOISE="1")
run([blender, "--background", "--factory-startup", "--python", "scene.py"],
    env=env)
frames = sorted(f for f in os.listdir("frames") if f.endswith(".png"))
print(f"{len(frames)} frame ter-render", flush=True)
assert len(frames) > 100, "frame render kurang"

# 4. interpolasi 15 -> 30 fps + denoise temporal ringan
os.makedirs("interp", exist_ok=True)
run(["ffmpeg", "-y", "-framerate", "15", "-pattern_type", "glob",
     "-i", "frames/f_*.png",
     "-vf", "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir,"
            "hqdn3d=2:1.5:4:3",
     "interp/f_%04d.png"])

# 5. overlay PIL
from PIL import Image, ImageDraw, ImageFont
BOLD = next(p for p in [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
] if os.path.exists(p))
INK = (25, 22, 20)
LINES = [
    (0.25, 5.08, "Tetanggaku ngutang lima ratus ribu, dan sampai sekarang belum dibayar sepeser pun."),
    (5.55, 10.09, "Dia malah bilang, santai aja, uang segitu doang kok ditagih terus."),
]

def word_at(t):
    for start, end, text in LINES:
        if start <= t <= end:
            words = text.split()
            weights = [len(w) + 2 for w in words]
            acc = start
            for w, wt in zip(words, weights):
                dur = (end - start) * wt / sum(weights)
                if acc <= t < acc + dur:
                    return w.strip(",.")
                acc += dur
    return None

def centered(d, cx, y, text, font, fill, stroke=0):
    box = d.textbbox((0, 0), text, font=font, stroke_width=stroke)
    d.text((cx - (box[2] - box[0]) / 2, y), text, font=font, fill=fill,
           stroke_width=stroke, stroke_fill=INK)

def debt_card(d, t):
    if t < 0.55:
        return
    s = 0.7 + 0.3 * min(1.0, (t - 0.55) / 0.18)
    cw, ch = 645 * s, 315 * s
    x0, y0 = (W - cw) / 2, 138
    d.rounded_rectangle([x0, y0, x0 + cw, y0 + ch], radius=39,
                        fill=(255, 252, 244), outline=INK, width=9)
    centered(d, W / 2, y0 + 33 * s, "UTANG KE GUE",
             ImageFont.truetype(BOLD, int(51 * s)), INK)
    centered(d, W / 2, y0 + 99 * s, "Rp 500.000",
             ImageFont.truetype(BOLD, int(66 * s)), (198, 40, 40))
    centered(d, W / 2, y0 + 198 * s, "Dibayar: Rp 0  •  BELUM",
             ImageFont.truetype(BOLD, int(45 * s)), INK)

def bubble(d, t):
    if t < 5.85:
        return
    s = 0.7 + 0.3 * min(1.0, (t - 5.85) / 0.18)
    cw, ch = 840 * s, 294 * s
    x0, y0 = (W - cw) / 2, 126
    d.polygon([(W / 2 + 90, y0 + ch - 9), (W / 2 + 225, y0 + ch - 9),
               (W / 2 + 138, y0 + ch + 96 * s)],
              fill=(255, 255, 255), outline=INK)
    d.rounded_rectangle([x0, y0, x0 + cw, y0 + ch], radius=51,
                        fill=(255, 255, 255), outline=INK, width=9)
    f = ImageFont.truetype(BOLD, int(69 * s))
    centered(d, W / 2, y0 + 45 * s, '"Yang punya utang', f, INK)
    parts = [("aja ", INK), ("SANTAI...", (198, 40, 40)), ('"', INK)]
    widths = [d.textbbox((0, 0), p, font=f)[2] for p, _ in parts]
    x = (W - sum(widths)) / 2
    for (p, col), wdt in zip(parts, widths):
        d.text((x, y0 + 147 * s), p, font=f, fill=col)
        x += wdt

os.makedirs("final_frames", exist_ok=True)
files = sorted(f for f in os.listdir("interp") if f.endswith(".png"))
cap_font = ImageFont.truetype(BOLD, 87)
for i, name in enumerate(files):
    t = i / FPS
    im = Image.open(os.path.join("interp", name)).convert("RGB")
    d = ImageDraw.Draw(im)
    if t < 5.33:
        debt_card(d, t)
    else:
        bubble(d, t)
    w = word_at(t)
    if w:
        centered(d, W / 2, H - 267, w, cap_font, (255, 255, 255), stroke=13)
    im.save(os.path.join("final_frames", f"f_{i:04d}.png"))
print(f"overlay {len(files)} frame selesai", flush=True)

# 6. gabung video + audio
os.makedirs("output", exist_ok=True)
run(["ffmpeg", "-y",
     "-framerate", "30", "-i", "final_frames/f_%04d.png",
     "-i", "vo/line01.wav", "-i", "vo/line02.wav",
     "-i", "assets/music.wav", "-i", "assets/pop.wav",
     "-i", "assets/whoosh.wav", "-i", "assets/ding.wav",
     "-filter_complex",
     "[1:a]adelay=250|250[vo1];"
     "[2:a]adelay=5550|5550[vo2];"
     "[3:a]atrim=0:10.5,volume=0.16,afade=t=out:st=9.8:d=0.7[mus];"
     "[4:a]adelay=550|550,volume=0.7[pop];"
     "[5:a]adelay=5330|5330,volume=0.6[who];"
     "[6:a]adelay=5850|5850,volume=0.5[ding];"
     "[vo1][vo2][mus][pop][who][ding]amix=inputs=6:duration=longest:"
     "dropout_transition=0,alimiter=limit=0.95[a]",
     "-map", "0:v", "-map", "[a]",
     "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19",
     "-preset", "medium", "-r", "30",
     "-c:a", "aac", "-b:a", "160k", "-t", "10.5",
     "-movflags", "+faststart", "output/stickman.mp4"])
print("output/stickman.mp4 jadi",
      os.path.getsize("output/stickman.mp4"), "byte", flush=True)
