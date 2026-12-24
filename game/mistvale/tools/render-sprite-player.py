# Render sprite player/job transparan untuk arena Godot dari aset Blender.
# Sumber: petualang-rig.blend (Pedang), job-busur.blend, job-tongkat.blend
# di ../../aset-blender/ -- rig sama, klip Jalan (frame 1-25) dan
# Serang (strip NLA mulai frame 30, aksi 1-20).
#
# Pakai (dari folder aset-blender):
#   blender -b petualang-rig.blend --python ../godot-mistvale/tools/render-sprite-player.py -- pedang
#   blender -b job-busur.blend     --python ../godot-mistvale/tools/render-sprite-player.py -- busur
#   blender -b job-tongkat.blend   --python ../godot-mistvale/tools/render-sprite-player.py -- tongkat
# Lalu kecilkan+kuantisasi hasil 512px jadi 384px:
#   python3 ../godot-mistvale/tools/rapikan-sprite-player.py
#
# Kamera orto kiri-depan: karakter agak menghadap kanan (ke monster di
# arena), senjata semua job terbaca mengarah kanan. Alas pratinjau
# disembunyikan, film transparan, shading halus sesuai aset-halus.md.
import bpy
import os
import sys
from mathutils import Vector

ARGS = sys.argv[sys.argv.index("--") + 1:]
JOB = ARGS[0]
assert JOB in ("pedang", "busur", "tongkat"), JOB
# Argumen opsional kedua: awalan label saja, mis. "jalan" atau "serang"
FILTER = ARGS[1] if len(ARGS) > 1 else ""
OUT = os.path.expanduser(
    "~/workspace/game-mmorpg/godot-mistvale/assets/player")
os.makedirs(OUT, exist_ok=True)

# (label, frame scene) -- Serang: scene = 29 + frame aksi
SERANG = {
    "pedang": [6, 8, 10, 14],    # angkat, ayun, hentak, tindak lanjut
    "busur": [5, 9, 11, 14],     # bidik, tarik penuh, lepas, tindak lanjut
    "tongkat": [6, 9, 12, 15],   # angkat, daya penuh, lempar, pancaran
}
FRAMES = [("diam", 1)]
FRAMES += [("jalan-%d" % i, f) for i, f in enumerate([1, 7, 13, 19], 1)]
FRAMES += [("serang-%d" % i, 29 + f) for i, f in enumerate(SERANG[JOB], 1)]

scene = bpy.context.scene
# Strip NLA bawaan blend extrapolation=HOLD: strip Serang (mulai frame 30)
# menahan pose netralnya dan menimpa klip Jalan di frame 1-25, jadi
# sprite jalan jadi identik diam. Matikan ekstrapolasi saat render saja
# (blend sumber tidak disimpan ulang).
arm = bpy.data.objects.get("RigPetualang")
if arm and arm.animation_data:
    for track in arm.animation_data.nla_tracks:
        for strip in track.strips:
            strip.extrapolation = "NOTHING"
for o in bpy.data.objects:
    if o.name.startswith("Alas"):
        o.hide_render = True
    if o.type == "MESH":
        for p in o.data.polygons:
            p.use_smooth = True
        if not any(m.type == "WEIGHTED_NORMAL" for m in o.modifiers):
            m = o.modifiers.new("Halus", "WEIGHTED_NORMAL")
            m.weight = 50
            m.keep_sharp = True
        for slot in o.material_slots:
            mat = slot.material
            if mat and mat.use_nodes:
                for n in mat.node_tree.nodes:
                    if n.type == "BSDF_PRINCIPLED":
                        n.inputs["Roughness"].default_value = 0.55
                        if "Specular IOR Level" in n.inputs:
                            n.inputs["Specular IOR Level"].default_value = 0.35

cam = scene.camera
target = Vector((0.12, 0, 1.42))
cam.location = target + Vector((-3.4, -5.2, 1.25)) * 2.2
cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.type = "ORTHO"
cam.data.ortho_scale = 3.85

scene.render.film_transparent = True
scene.render.engine = "CYCLES"
scene.cycles.samples = 16
scene.cycles.use_denoising = True
scene.cycles.device = "CPU"
scene.render.resolution_x = 512
scene.render.resolution_y = 512
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "Medium Contrast"

for label, frame in FRAMES:
    if FILTER and not label.startswith(FILTER):
        continue
    scene.frame_set(frame)
    path = os.path.join(OUT, "player-%s-%s.png" % (JOB, label))
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("RENDERED", path, "frame", frame)
print("DONE", JOB, len(FRAMES), "sprite")
