extends SceneTree
## Uji arena/effect tanpa membuka jendela:
## godot --headless --path . --script tests/test_arena.gd

const Arena := preload("res://scripts/arena.gd")

var gagal := 0


func cek(nama: String, syarat: bool) -> void:
	print(("LULUS " if syarat else "GAGAL ") + nama)
	if not syarat:
		gagal += 1


func _init() -> void:
	var arena = Arena.new()
	arena.size = Vector2(656, 330)
	root.add_child(arena)
	arena._ready()

	cek("monster mulai di kanan", arena.monster_x > arena.size.x)
	var x_awal: float = arena.monster_x
	for i in 30:
		arena._process(1.0 / 60.0)
	cek("monster mendekat halus", arena.monster_x < x_awal)
	cek("belum diserang saat jauh", arena.monster_hp == arena.monster_hp_maks)

	# Lompat ke jarak serang: proyektil harus terbang dulu, lalu kena.
	arena.monster_x = arena._x_target_monster()
	arena._serang_timer = 0.0
	arena._process(1.0 / 60.0)
	cek("proyektil dibuat", arena._proyektil.size() == 1)
	cek("damage belum instan", arena.monster_hp == arena.monster_hp_maks)
	for i in 30:
		arena._process(1.0 / 60.0)
	cek("proyektil mengenai monster", arena.monster_hp < arena.monster_hp_maks)
	cek("effect kena tampil", arena._efek_kena.size() > 0 or arena._partikel.size() > 0)
	cek("angka damage tampil", arena._angka.size() > 0)

	# Kematian: hadiah sekali, gelombang naik, monster baru dari kanan.
	var hadiah_total := [0]
	arena.hadiah.connect(func(dapat: int): hadiah_total[0] += dapat)
	arena.monster_hp = 1.0
	arena._kena_monster({"dmg": 99.0, "jenis": "api", "kritikal": true, "skill": true})
	for i in 40:
		arena._process(1.0 / 60.0)
	cek("hadiah kematian", hadiah_total[0] > 0)
	cek("gelombang naik", arena.gelombang == 2)
	cek("monster baru dari kanan", arena.monster_x > arena.size.x * 0.8)
	cek("HP monster baru penuh", arena.monster_hp == arena.monster_hp_maks)

	# Monster menyerang balik saat dekat + regen + kalah reset wave.
	arena.atur_hemat_daya(false)
	arena.gelombang = 3
	arena._gelombang_terlihat = 3
	arena._stage_terlihat = arena.stage
	arena.monster_x = arena._x_target_monster()
	arena.monster_hp = 100000.0
	arena.monster_hp_maks = 100000.0
	arena._mati_timer = -1.0
	arena.hp_pemain_maks = 1000.0
	arena.hp_pemain = 1000.0
	arena.regen_per_detik = 0.0
	arena._serang_monster_timer = 0.0
	arena._process(1.0 / 60.0)
	cek("monster menyerang pemain", arena.hp_pemain < 1000.0)
	var hp_sesudah_kena: float = arena.hp_pemain
	arena.regen_per_detik = 60.0
	arena._serang_monster_timer = 99.0
	arena._process(1.0 / 60.0)
	cek("pemulihan HP jalan", arena.hp_pemain > hp_sesudah_kena)
	var kalah := [0]
	arena.pemain_kalah.connect(func(): kalah[0] += 1)
	arena.hp_pemain = 1.0
	arena.regen_per_detik = 0.0
	arena._monster_menyerang()
	cek("HP habis balik wave 1 + pulih", arena.gelombang == 1
			and arena.hp_pemain == arena.hp_pemain_maks and kalah[0] == 1)

	arena.atur_hemat_daya(true)
	cek("hemat daya membersihkan partikel", arena._partikel.is_empty())
	arena.atur_job("tongkat")
	cek("job senjata berganti", arena.job == "tongkat")

	print("SELESAI gagal=", gagal)
	quit(1 if gagal > 0 else 0)
