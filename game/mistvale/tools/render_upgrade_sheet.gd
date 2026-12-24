extends SceneTree
## Render menu Upgrade model card sheet (3 keadaan tombol harga).
## xvfb-run godot --path . --resolution 720x1600 --script tools/render_upgrade_sheet.gd

const Save := preload("res://scripts/save_game.gd")


func _init() -> void:
	_jalan.call_deferred()


func _simpan(nama: String) -> void:
	await create_timer(0.7).timeout
	await RenderingServer.frame_post_draw
	var gambar := root.get_texture().get_image()
	var err := gambar.save_png(
			"/home/hatch/workspace/game-mmorpg/" + nama)
	print("SIMPAN ", nama, " ", gambar.get_size(), " err=", err)


func _jalan() -> void:
	var lama := Save.muat()
	var scene = load("res://main.tscn").instantiate()
	root.add_child(scene)
	for i in 20:
		await process_frame
	# State persis contoh: Lv.19 Foza, gold 12.480, gem 356, Stage 1-1,
	# stat utama Lv.19 (badge sheet), stat lain masih terkunci.
	scene.state = Save.state_baru()
	scene.state["lv"] = 19
	scene.state["xp"] = int(0.625 * round(90.0 * pow(1.25, 18)))
	scene.state["namaPemain"] = "Foza"
	scene.state["class"] = "pedang"
	scene.state["idle"]["skillPasang"] = []
	scene.state["idle"]["atkLv"] = 19
	scene.state["idle"]["hpLv"] = 19
	scene.state["idle"]["kritLv"] = 19
	scene.gold = 12480
	scene.gem = 356
	scene._buat_sistem()
	scene.arena.stage = 1
	scene.arena.gelombang = 1
	scene.arena.monster_hp_maks = 320.0
	scene.arena.monster_hp = 320.0
	scene.arena._hp_tampil = 320.0
	scene._terapkan_stat_arena()
	scene.arena.monster_x = scene.arena._x_target_monster()
	scene._segarkan_bar()
	scene._tampilkan_tab("Upgrade")
	scene.set_process(false)
	scene.arena.set_process(false)
	if scene.popup:
		scene.popup.visible = false
	await _simpan("pratinjau-upgrade-sheet.png")
	# Scroll ke bawah: card terkunci abu-abu gembok "Buka Stage x-x".
	scene.gulir_isi.scroll_vertical = 100000
	await _simpan("pratinjau-upgrade-sheet-bawah.png")
	# Gold tidak cukup: tombol harga abu-abu persis sheet.
	scene.gold = 10
	scene._segarkan_bar()
	scene._tampilkan_tab("Equip")
	await process_frame
	scene._tampilkan_tab("Upgrade")
	scene.gulir_isi.scroll_vertical = 0
	await _simpan("pratinjau-upgrade-sheet-gold-kurang.png")
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
