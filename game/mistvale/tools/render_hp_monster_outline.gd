extends SceneTree
## Bukti fix audit presisi: HP monster di tepi kanan arena tidak
## kepotong (clamp) + garis nama 1 line + outline teks ditipiskan.
## xvfb-run godot --path . --resolution 720x1600 \
##   --script tools/render_hp_monster_outline.gd

const Save := preload("res://scripts/save_game.gd")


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
	scene.gold = 12480
	scene.gem = 356
	scene._buat_sistem()
	# Stage 2 gelombang 1 = Kepiting Danau (nama panjang audit).
	scene.arena.stage = 2
	scene.arena.gelombang = 1
	scene._terapkan_stat_arena()
	scene.arena.monster_hp_maks = 800.0
	scene.arena.monster_hp = 80.0
	scene.arena._hp_tampil = 80.0
	scene.arena.hp_pemain_maks = 1240.0
	scene.arena.hp_pemain = 1240.0
	# Paksa monster nempel tepi kanan: tanpa clamp bar/nama/angka
	# "80 / 800" keluar frame persis temuan audit.
	scene.arena.monster_x = scene.arena.size.x - 30.0
	scene._segarkan_bar()
	scene._tampilkan_tab("Upgrade")
	scene.set_process(false)
	scene.arena.set_process(false)
	scene.arena.queue_redraw()
	if scene.popup:
		scene.popup.visible = false
	await create_timer(0.8).timeout
	await RenderingServer.frame_post_draw
	var gambar := root.get_texture().get_image()
	var err := gambar.save_png(
			"/home/hatch/workspace/game-mmorpg/pratinjau-hp-monster-clamp.png")
	print("SIMPAN hp-monster-clamp ", gambar.get_size(), " err=", err,
			" arena=", scene.arena.size, " monster_x=", scene.arena.monster_x)
	# Layar Karakter: judul KARAKTER outline 8 + badge job 6.
	scene._popup_info_karakter()
	await create_timer(0.8).timeout
	await RenderingServer.frame_post_draw
	gambar = root.get_texture().get_image()
	err = gambar.save_png(
			"/home/hatch/workspace/game-mmorpg/pratinjau-outline-karakter.png")
	print("SIMPAN outline-karakter ", gambar.get_size(), " err=", err)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
