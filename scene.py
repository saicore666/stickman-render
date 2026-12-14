#!/usr/bin/env python3
"""Contoh animasi stickman 3D prosedural (Blender headless, Cycles CPU).

Dua adegan ~10,5 dtk, 30 fps: halaman rumah mint, tetangga batik oranye
berkumis + aku garis biru, motor merah, pagar, pilar bata.
Env: RES=720x1280 (default), SAMPLES=16, FSTART/FEND untuk uji satu frame.
"""
import bpy, math, os
from mathutils import Vector

BASE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(BASE, "tex")
FPS = 30
END = 315  # 10,5 dtk
CUT = 160  # adegan 2 mulai

# ---------- reset ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- material ----------
def mat(name, color, rough=0.85):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    bsdf = nt.nodes.new("ShaderNodeBsdfDiffuse")
    bsdf.inputs["Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    nt.links.new(bsdf.outputs[0], nt.nodes["Material Output"].inputs[0])
    return m

def mat_tex(name, filename, repeat=(1, 1), alpha=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    bsdf = nt.nodes.new("ShaderNodeBsdfDiffuse")
    bsdf.inputs["Roughness"].default_value = 0.9
    nt.links.new(bsdf.outputs[0], nt.nodes["Material Output"].inputs[0])
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.join(TEX, filename))
    if repeat != (1, 1):
        coord = nt.nodes.new("ShaderNodeTexCoord")
        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.inputs["Scale"].default_value = (*repeat, 1)
        nt.links.new(coord.outputs["UV"], mapping.inputs["Vector"])
        nt.links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Color"])
    if alpha:
        transp = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(tex.outputs["Alpha"], mix.inputs[0])
        nt.links.new(transp.outputs[0], mix.inputs[1])
        nt.links.new(bsdf.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], nt.nodes["Material Output"].inputs[0])
    return m

WHITE = mat("putih", (0.98, 0.97, 0.95))
BLACK = mat("hitam", (0.05, 0.045, 0.04))
SKIN = mat("kulit", (0.96, 0.80, 0.66))
MINT = mat("mint", (0.62, 0.82, 0.72))
MINT_D = mat("mint_gelap", (0.45, 0.68, 0.58))
CREAM = mat("krim", (0.95, 0.90, 0.78))
BROWN = mat("cokelat", (0.42, 0.26, 0.15))
GLASS = mat("kaca", (0.16, 0.30, 0.48), rough=0.25)
GREEN = mat("hijau", (0.16, 0.45, 0.28))
LEAF = mat("daun", (0.22, 0.55, 0.30))
RED = mat("merah", (0.78, 0.10, 0.10), rough=0.45)
GREY = mat("abu", (0.55, 0.56, 0.58), rough=0.6)
TERRA = mat("terakota", (0.72, 0.38, 0.24))
ROOF = mat("atap", (0.55, 0.30, 0.22))

# ---------- helper objek ----------
def link(obj, parent=None):
    scene.collection.objects.link(obj)
    if parent:
        obj.parent = parent
    return obj

def box(name, loc, scale, material, parent=None, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object
    o.name = name
    o.dimensions = scale
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mod = o.modifiers.new("bev", 'BEVEL')
        mod.width = bevel
        mod.segments = 2
    o.data.materials.append(material)
    if parent:
        o.parent = parent
    return o

def sphere(name, loc, r, material, parent=None, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc,
                                         segments=32, ring_count=20)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.shade_smooth()
    o.data.materials.append(material)
    if parent:
        o.parent = parent
    return o

def cyl(name, loc, r, depth, material, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc,
                                        vertices=20)
    o = bpy.context.active_object
    o.name = name
    o.rotation_euler = rot
    bpy.ops.object.shade_smooth()
    o.data.materials.append(material)
    if parent:
        o.parent = parent
    return o

def empty(name, loc, parent=None):
    o = bpy.data.objects.new(name, None)
    o.location = loc
    link(o, parent)
    return o

def face_cap(name, head_r, material, parent):
    """Bidang wajah melengkung mengikuti permukaan kepala (menghadap -Y)."""
    n = 14
    verts, faces, uvs = [], [], []
    R = head_r * 1.012
    span = 0.78  # radian setengah lebar wajah
    for iy in range(n + 1):
        v = iy / n
        theta = (v - 0.5) * 2 * span * 0.92  # vertikal
        for ix in range(n + 1):
            u = ix / n
            phi = (u - 0.5) * 2 * span  # horizontal
            x = R * math.sin(phi) * math.cos(theta)
            y = -R * math.cos(phi) * math.cos(theta)
            z = R * math.sin(theta)
            verts.append((x, y, z))
            uvs.append((u, v))
    for iy in range(n):
        for ix in range(n):
            a = iy * (n + 1) + ix
            faces.append((a, a + 1, a + n + 2, a + n + 1))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    uv = mesh.uv_layers.new(name="UVMap")
    for loop in mesh.loops:
        uv.data[loop.index].uv = uvs[loop.vertex_index]
    mesh.materials.append(material)
    o = bpy.data.objects.new(name, mesh)
    link(o, parent)
    return o

# ---------- karakter ----------
def character(name, x, shirt_mat, face_mat, hair_style, laugh_mat=None):
    root = empty(name, (x, 0, 0))
    # kaki stick + sepatu
    for s in (-1, 1):
        cyl(f"{name}_kaki{s}", (0.11 * s, 0, 0.24), 0.035, 0.48, BLACK, root)
        sphere(f"{name}_sepatu{s}", (0.11 * s, -0.05, 0.045), 0.075, BLACK,
               root, scale=(1, 1.5, 0.55))
    # badan kecil
    body = cyl(f"{name}_badan", (0, 0, 0.72), 0.21, 0.52, shirt_mat, root)
    body.scale = (1.15, 0.82, 1)
    sphere(f"{name}_bahu", (0, 0, 0.97), 0.21, shirt_mat, root,
           scale=(1.15, 0.82, 0.6))
    # lengan stick berporos di bahu
    arms = {}
    for s, label in ((-1, "kiri"), (1, "kanan")):
        pivot = empty(f"{name}_lengan_{label}", (0.25 * s, 0, 0.92), root)
        cyl(f"{name}_lenganMesh_{label}", (0.05 * s, 0, -0.24), 0.032, 0.52,
            BLACK, pivot, rot=(0, math.radians(10 * s), 0))
        sphere(f"{name}_tangan_{label}", (0.10 * s, 0, -0.50), 0.055, SKIN, pivot)
        arms[label] = pivot
    # kepala besar
    head = empty(f"{name}_kepala", (0, 0, 1.42), root)
    HR = 0.46
    sphere(f"{name}_kepalaMesh", (0, 0, 0), HR, WHITE, head, scale=(1, 0.94, 1.02))
    # rambut hitam
    if hair_style == "belah":  # tetangga: membingkai sisi + atas
        sphere(f"{name}_rambut", (0, 0.10, 0.10), HR * 1.03, BLACK, head,
               scale=(1.02, 0.98, 1.0))
        # wajah putih menonjol di depan rambut
        sphere(f"{name}_wajahPutih", (0, -0.055, -0.045), HR * 0.99, WHITE,
               head, scale=(0.97, 0.94, 0.99))
    else:  # poni rata
        sphere(f"{name}_rambut", (0, 0.06, 0.17), HR * 1.02, BLACK, head,
               scale=(1.01, 0.97, 0.92))
        sphere(f"{name}_wajahPutih", (0, -0.05, -0.06), HR * 0.99, WHITE,
               head, scale=(0.97, 0.94, 0.99))
    face = face_cap(f"{name}_wajah", HR, face_mat, head)
    face.location = (0, -0.045, -0.03)
    laugh = None
    if laugh_mat:
        laugh = face_cap(f"{name}_wajahTawa", HR, laugh_mat, head)
        laugh.location = (0, -0.047, -0.03)
        laugh.hide_render = True
    return {"root": root, "head": head, "arms": arms, "face": face,
            "laugh": laugh}

batik = mat_tex("batik", "batik.png", repeat=(2, 1))
stripes = mat_tex("garis", "stripes.png", repeat=(2, 1))
tetangga = character("Tetangga", 0.85, batik,
                     mat_tex("wajahTetangga", "face_tetangga.png", alpha=True),
                     "belah",
                     mat_tex("wajahTawa", "face_laugh.png", alpha=True))
aku = character("Aku", -0.85, stripes,
                mat_tex("wajahAku", "face_aku.png", alpha=True), "poni")

# ---------- lingkungan ----------
ubin = mat_tex("ubin", "ubin.png", repeat=(10, 10))
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 4, 0))
ground = bpy.context.active_object
ground.name = "Halaman"
ground.data.materials.append(ubin)

# strip rumput + jalan di depan
box("Rumput", (0, -4.1, 0.02), (16, 1.0, 0.04), LEAF)
box("Jalan", (0, -5.9, 0.01), (16, 2.4, 0.02), mat("aspal", (0.32, 0.32, 0.34)))

# rumah mint
box("Dinding", (0, 3.6, 1.9), (9.5, 0.5, 3.8), MINT)
box("DindingSamping", (-4.6, 2.2, 1.9), (0.5, 3.2, 3.8), MINT_D)
box("Atap", (0, 3.3, 4.05), (10.3, 2.2, 0.28), ROOF, bevel=0.04)
box("LisAtap", (0, 2.35, 3.82), (10.3, 0.18, 0.22), CREAM)
box("Pintu", (0.4, 3.28, 1.05), (1.05, 0.14, 2.1), BROWN, bevel=0.02)
sphere("Gagang", (0.78, 3.16, 1.05), 0.045, GREY)
for wx in (-2.7, 2.9):
    box(f"Jendela{wx}", (wx, 3.30, 2.15), (1.5, 0.12, 1.5), CREAM)
    box(f"Kaca{wx}", (wx, 3.24, 2.15), (1.32, 0.06, 1.32), GLASS)
    for bx in (-0.44, 0, 0.44):
        cyl(f"Terali{wx}_{bx}", (wx + bx, 3.18, 2.15), 0.022, 1.32, BLACK)
    cyl(f"TeraliH{wx}", (wx, 3.18, 2.15), 0.022, 1.32, BLACK,
        rot=(0, math.radians(90), 0))

# pagar hijau kiri-kanan
for side in (-1, 1):
    for i in range(7):
        cyl(f"Pagar{side}_{i}", (side * (2.6 + i * 0.42), 1.55, 0.55),
            0.035, 1.1, GREEN)
    cyl(f"RelPagar{side}", (side * 3.86, 1.55, 0.95), 0.03, 2.9, GREEN,
        rot=(0, math.radians(90), 0))
    cyl(f"RelPagarB{side}", (side * 3.86, 1.55, 0.35), 0.03, 2.9, GREEN,
        rot=(0, math.radians(90), 0))

# pilar bata + lampu + papan nomor
bata = mat_tex("bata", "bata.png", repeat=(1.5, 3))
box("Pilar", (-2.45, 1.55, 0.85), (0.55, 0.55, 1.7), bata, bevel=0.02)
box("PilarAtas", (-2.45, 1.55, 1.78), (0.7, 0.7, 0.16), CREAM)
sphere("Lampu", (-2.45, 1.55, 2.02), 0.13, mat("lampu", (1.0, 0.92, 0.70)))
box("PapanNomor", (-2.45, 1.25, 1.25), (0.34, 0.04, 0.24), CREAM)

# pot tanaman
for px, pz in ((-1.9, 0), (2.1, 0), (-3.4, 0)):
    cyl(f"Pot{px}", (px, 2.6, 0.22), 0.26, 0.44, TERRA)
    sphere(f"Tanaman{px}", (px, 2.6, 0.68), 0.34, LEAF, scale=(1, 1, 0.85))
    sphere(f"TanamanB{px}", (px + 0.18, 2.5, 0.88), 0.22, GREEN)

# motor merah sederhana (kanan belakang)
motor = empty("Motor", (2.55, 1.15, 0))
motor.rotation_euler = (0, 0, math.radians(-18))
box("MotorBodi", (0, 0, 0.52), (0.42, 1.35, 0.5), RED, motor, bevel=0.09)
box("MotorDepan", (0, -0.72, 0.72), (0.4, 0.3, 0.85), RED, motor, bevel=0.08)
box("MotorJok", (0, 0.28, 0.86), (0.4, 0.85, 0.14), BLACK, motor, bevel=0.05)
box("MotorBoks", (0, 0.78, 1.02), (0.55, 0.55, 0.5), GREY, motor, bevel=0.04)
for wy in (-0.78, 0.72):
    cyl(f"Roda{wy}", (0, wy, 0.30), 0.30, 0.13, BLACK, motor,
        rot=(0, math.radians(90), 0))
    cyl(f"Velg{wy}", (0, wy, 0.30), 0.15, 0.145, GREY, motor,
        rot=(0, math.radians(90), 0))
cyl("Setang", (0, -0.78, 1.22), 0.03, 0.62, BLACK, motor,
    rot=(0, math.radians(90), 0))
sphere("LampuMotor", (0, -0.90, 1.02), 0.09, mat("lampuM", (1, 0.95, 0.8)),
       motor, scale=(1.2, 0.6, 1))

# pohon latar
cyl("Batang", (-4.3, 3.0, 1.4), 0.16, 2.8, BROWN)
sphere("Pohon", (-4.3, 3.0, 3.6), 1.25, LEAF, scale=(1, 0.9, 0.95))
sphere("PohonB", (-3.6, 2.8, 3.1), 0.8, GREEN)

# ---------- cahaya & dunia ----------
world = bpy.data.worlds.new("Dunia")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.62, 0.80, 0.95, 1)
bg.inputs[1].default_value = 0.55

sun_data = bpy.data.lights.new("Matahari", 'SUN')
sun_data.energy = 3.2
sun_data.color = (1.0, 0.92, 0.80)
sun_data.angle = math.radians(4)
sun = bpy.data.objects.new("Matahari", sun_data)
sun.rotation_euler = (math.radians(52), 0, math.radians(-35))
link(sun)

fill_data = bpy.data.lights.new("Isi", 'SUN')
fill_data.energy = 0.5
fill_data.color = (0.85, 0.90, 1.0)
fill = bpy.data.objects.new("Isi", fill_data)
fill.rotation_euler = (math.radians(70), 0, math.radians(140))
link(fill)

# ---------- kamera ----------
cam_data = bpy.data.cameras.new("Kamera")
cam_data.lens = 34
cam = bpy.data.objects.new("Kamera", cam_data)
link(cam)
scene.camera = cam
target = empty("TargetKamera", (0, 0, 1.05))
con = cam.constraints.new('TRACK_TO')
con.target = target
con.track_axis = 'TRACK_NEGATIVE_Z'
con.up_axis = 'UP_Y'

# ---------- animasi ----------
def key(obj, frame, loc=None, rot=None):
    if loc is not None:
        obj.location = loc
        obj.keyframe_insert("location", frame=frame)
    if rot is not None:
        obj.rotation_euler = rot
        obj.keyframe_insert("rotation_euler", frame=frame)

D = math.radians
# kamera adegan 1: dolly pelan masuk; adegan 2: close-up tetangga
key(cam, 1, loc=(0, -6.5, 1.72))
key(cam, CUT - 1, loc=(0, -5.3, 1.62))
key(cam, CUT, loc=(0.85, -2.55, 1.62))
key(cam, END, loc=(0.85, -2.15, 1.58))
key(target, 1, loc=(0, 0, 1.02))
key(target, CUT - 1, loc=(0, 0, 1.02))
key(target, CUT, loc=(0.85, 0, 1.38))
key(target, END, loc=(0.85, 0, 1.38))
def all_fcurves(action):
    curves = []
    for layer in action.layers:
        for strip in layer.strips:
            for bag in getattr(strip, "channelbags", []):
                curves.extend(bag.fcurves)
    return curves

for obj in (cam, target):
    for fc in all_fcurves(obj.animation_data.action):
        for kp in fc.keyframe_points:
            if kp.co.x in (CUT - 1, CUT):
                kp.interpolation = 'CONSTANT'

# tetangga melambai (lengan kanan) adegan 1
arm = tetangga["arms"]["kanan"]  # angkat lengan = rotasi sumbu Y
key(arm, 1, rot=(0, D(-8), 0))
key(arm, 25, rot=(0, D(-118), 0))
for i, f in enumerate(range(40, 130, 15)):
    key(arm, f, rot=(D(30 if i % 2 else -30), D(-118), 0))
key(arm, 145, rot=(0, D(-18), 0))
key(arm, CUT, rot=(0, D(-38), 0))
key(arm, 220, rot=(D(-18), D(-78), 0))     # gestur santai
key(arm, END, rot=(0, D(-48), 0))

# lengan kiri tetangga & kedua lengan aku: ayunan halus
for ch, phase in ((tetangga, 0), (aku, 2)):
    for label, s in (("kiri", 1), ("kanan", -1)):
        if ch is tetangga and label == "kanan":
            continue
        a = ch["arms"][label]
        for f in range(1, END + 1, 30):
            key(a, f, rot=(D(7 * math.sin(f / 30 * math.pi + phase)),
                           D(7 * s), 0))

# bobbing badan + anggukan kepala
for ch, phase in ((tetangga, 0.0), (aku, 1.6)):
    root, head = ch["root"], ch["head"]
    x = root.location.x
    for f in range(1, END + 1, 15):
        key(root, f, loc=(x, 0, 0.022 * abs(math.sin(f / 15 * math.pi + phase))))
    for f in range(1, CUT, 20):
        key(head, f, rot=(D(3 * math.sin(f / 20 * math.pi + phase)), 0,
                          D(4 * math.sin(f / 26 * math.pi + phase))))
# adegan 2: tetangga mengangguk tertawa
head = tetangga["head"]
for i, f in enumerate(range(CUT, END + 1, 12)):
    key(head, f, rot=(D(9 if i % 2 else -3), 0, D(5 if i % 2 else -5)))
key(aku["head"], END, rot=(0, 0, 0))

# ganti wajah tawa saat adegan 2 berjalan
for obj, before, after in ((tetangga["face"], False, True),
                           (tetangga["laugh"], True, False)):
    obj.hide_render = before
    obj.keyframe_insert("hide_render", frame=CUT + 18)
    obj.hide_render = after
    obj.keyframe_insert("hide_render", frame=CUT + 19)

# ---------- render ----------
res = os.environ.get("RES", "720x1280")
rw, rh = (int(v) for v in res.split("x"))
scene.render.engine = 'CYCLES'
scene.cycles.samples = int(os.environ.get("SAMPLES", "16"))
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.06
scene.cycles.use_denoising = os.environ.get('DENOISE','0') == '1'
scene.cycles.max_bounces = 2
scene.cycles.device = 'CPU'
scene.render.resolution_x = rw
scene.render.resolution_y = rh
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_start = int(os.environ.get("FSTART", "1"))
scene.frame_end = int(os.environ.get("FEND", str(END)))
scene.render.image_settings.file_format = 'PNG'
scene.frame_step = int(os.environ.get("STEP", "1"))
os.makedirs(os.path.join(BASE, "frames"), exist_ok=True)
scene.render.filepath = os.path.join(BASE, "frames", "f_")
scene.view_settings.view_transform = 'Standard'

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BASE, "stickman-3d.blend"))
print(f"RENDER {rw}x{rh} frame {scene.frame_start}-{scene.frame_end} "
      f"samples={scene.cycles.samples}")
bpy.ops.render.render(animation=True)
print("SELESAI RENDER")
