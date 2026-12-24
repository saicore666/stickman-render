#!/usr/bin/env python3
"""Render paket swarm UDIN PECUT di GitHub Actions.

Dipanggil render.py bila packages/AKTIF ada. Swarm tetap koordinator;
file ini hanya mesin render: 6 chunk paralel di runner GitHub,
gabung + audio jadi output/stickman.mp4 (artifact workflow lama)
dan output/<job>-final.mp4 + <job>-kirim.mp4.
"""
import base64
import glob
import json
import os
import subprocess
import sys
import time

BASE = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE)
job = open("packages/AKTIF").read().strip()
pkg = os.path.join("packages", job)
cfg = json.load(open(os.path.join(pkg, "job.json")))
frames, fps = int(cfg["frames"]), int(cfg.get("fps", 30))
print(f"swarm-render job={job} frames={frames} fps={fps}", flush=True)

# decode aset biner + audio (di-base64-kan saat push, mungkin terpotong)
for f in glob.glob(os.path.join(pkg, "app", "assets", "*.b64")):
    open(f[:-4], "wb").write(base64.b64decode(open(f, "rb").read()))
parts = sorted(glob.glob(os.path.join(pkg, "audio.mp3.b64.part*")))
if parts:
    data = b"".join(open(p, "rb").read() for p in parts)
else:
    data = open(os.path.join(pkg, "audio.mp3.b64"), "rb").read()
open("audio.mp3", "wb").write(base64.b64decode(data))

app = os.path.join(pkg, "app")
subprocess.run(["npm", "install", "--no-audit", "--no-fund",
                "--loglevel=error"], cwd=app, check=True)

os.makedirs("output", exist_ok=True)
chunks = 6
per = (frames + chunks - 1) // chunks
procs = []
t0 = time.time()
for i in range(chunks):
    start, end = i * per, min(frames, (i + 1) * per)
    if start >= end:
        continue
    node = subprocess.Popen(["node", "render-node.mjs", str(start), str(end)],
                            cwd=app, stdout=subprocess.PIPE)
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba",
         "-s", "540x960", "-r", str(fps), "-i", "-",
         "-vf", "scale=1080:1920:flags=lanczos",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
         "-pix_fmt", "yuv420p", os.path.join(BASE, f"chunk-{i}.mp4")],
        stdin=node.stdout)
    node.stdout.close()
    procs.append((i, node, ff))
    print(f"chunk {i}: frame {start}-{end}", flush=True)
for i, node, ff in procs:
    ff.wait()
    node.wait()
    if ff.returncode or node.returncode:
        sys.exit(f"chunk {i} gagal node={node.returncode} ffmpeg={ff.returncode}")
print(f"render chunk selesai {time.time()-t0:.1f} detik", flush=True)

with open("concat.txt", "w") as fh:
    for i, _n, _f in procs:
        fh.write(f"file 'chunk-{i}.mp4'\n")
final = os.path.join("output", f"{job}-final.mp4")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
                "-i", "concat.txt", "-i", "audio.mp3",
                "-c:v", "libx264", "-preset", "medium", "-crf", "23",
                "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
                "-shortest", "-movflags", "+faststart", final], check=True)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", final,
                "-c:v", "libx264", "-preset", "medium", "-crf", "26",
                "-pix_fmt", "yuv420p", "-c:a", "copy",
                "-movflags", "+faststart",
                os.path.join("output", f"{job}-kirim.mp4")], check=True)
# Nama yang diharapkan workflow lama untuk artifact + branch hasil-render.
subprocess.run(["cp", final, os.path.join("output", "stickman.mp4")], check=True)
subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                "format=duration,size", "-show_entries",
                "stream=codec_name,width,height", final], check=True)
print(f"SELESAI {final} total {time.time()-t0:.1f} detik", flush=True)
