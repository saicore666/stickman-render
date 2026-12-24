extends SceneTree
## Render menu Dungeon + Tambang neo brutalism 720x1600 state
## mirip contoh Sai (Foza Lv.19, gold 12.480 tampil 12.5K,
## gem 356, EXP 62%; Dungeon 4 terbuka + Legiun terkunci,
## Kunci Kabut x3; Tambang Kedalaman 250m, Pecahan 128/200,
## Beliung x12 Bom x5) buat banding kiri contoh kanan hasil.
## xvfb-run godot --path . --resolution 720x1600 \
##   --script tools/render_dungeon_tambang_neo.gd

const Save := preload("res://scripts/save_game.gd")
const TambangSys := preload("res://sistem/tambang.gd")


func _init() -> void:
	_jalan.call_deferred()


func _jalan() -> void:
	var lama := Save.muat()
	var scene = load("res://main.tscn").instantiate()
	root.add_child(scene)
	for i in 20:
		await process_frame
	scene.state = Save.state_baru()
	scene.state["lv"] = 19
	scene.state["xp"] = int(0.625 * round(90.0 * pow(1.25, 18)))
	scene.state["namaPemain"] = "Foza"
	scene.state["class"] = "pedang"
	scene.state["idle"]["stage"] = 30
	scene.state["idle"]["tertinggi"] = 30
	scene.state["idle"]["kunci"] = 3
	scene.state["idle"]["lencana"] = 45
	scene.state["idle"]["shard"] = 128
	# Empat dungeon pertama lolos d1 biar Sapu nyala persis contoh,
	# Legiun (buka 31) + Roh (buka 41) masih terkunci.
	scene.state["idle"]["dungeon"] = {
		"arena": {"terbuka": 2, "lolos": {"1": 1}, "rekor": {}},
		"kereta": {"terbuka": 2, "lolos": {"1": 1}, "rekor": {}},
		"benteng": {"terbuka": 2, "lolos": {"1": 1}, "rekor": {}},
		"raja": {"terbuka": 2, "lolos": {"1": 1}, "rekor": {}},
	}
	scene.gold = 12480
	scene.gem = 356
	# Arena dulu: _ke_state menaikkan tertinggi ikut arena.stage,
	# save VM lama bisa bocor bikin Legiun/Roh ikut terbuka.
	scene.arena.stage = 30
	scene._buat_sistem()
	scene.state["idle"]["tertinggi"] = 30
	scene.arena.gelombang = 1
	scene._terapkan_stat_arena()
	scene._segarkan_bar()
	scene.set_process(false)
	scene.arena.set_process(false)
	if scene.popup:
		scene.popup.visible = false
	scene._tampilkan_tab("Dungeon")
	await create_timer(0.9).timeout
	await RenderingServer.frame_post_draw
	var gambar := root.get_texture().get_image()
	print("SIMPAN Dungeon ", gambar.get_size(), " err=",
			gambar.save_png("/home/hatch/workspace/game-mmorpg/pratinjau-dungeon-neo.png"))
	# Tambang: stage lebih jauh, kedalaman 250m, sebagian kotak
	# sudah digali biar kristal/peti kelihatan persis contoh.
	scene.state["idle"]["stage"] = 51
	scene.state["idle"]["tertinggi"] = 51
	scene.arena.stage = 51
	var t := TambangSys.tambang(scene.state)
	t["dalam"] = 250
	t["beliung"] = 12
	t["bom"] = 5
	t["bor"] = 3
	t["bijih"] = 86
	var digali := {}
	for y in range(248, 253):
		for x in 7:
			var isi := TambangSys.isi_kotak(scene.state, x, y)
			if isi in ["kristal", "permata", "peti", "bijih"]:
				digali["%d,%d" % [x, y]] = true
	t["digali"] = digali
	scene._segarkan_bar()
	scene._tampilkan_tab("Tambang")
	await create_timer(0.9).timeout
	await RenderingServer.frame_post_draw
	gambar = root.get_texture().get_image()
	print("SIMPAN Tambang ", gambar.get_size(), " err=",
			gambar.save_png("/home/hatch/workspace/game-mmorpg/pratinjau-tambang-neo.png"))
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
