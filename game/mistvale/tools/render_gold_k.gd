extends SceneTree
## Render layar utama neo brutalism persis contoh Sai buat dibandingkan.
## xvfb-run godot --path . --resolution 720x1600 --script tools/render_neo_persis.gd

const Save := preload("res://scripts/save_game.gd")


func _init() -> void:
	_jalan.call_deferred()


func _jalan() -> void:
	var lama := Save.muat()
	var scene = load("res://main.tscn").instantiate()
	root.add_child(scene)
	for i in 20:
		await process_frame
	# State persis contoh: Lv.19 Foza, gold 12.480, gem 356, Stage 1-1.
	scene.state = Save.state_baru()
	scene.state["lv"] = 19
	scene.state["xp"] = int(0.625 * round(90.0 * pow(1.25, 18)))
	scene.state["namaPemain"] = "Foza"
	scene.state["class"] = "pedang"
	scene.state["idle"]["skillPasang"] = []
	scene.state["idle"]["atkLv"] = 40
	scene.state["idle"]["hpLv"] = 45
	scene.state["idle"]["kritLv"] = 35
	scene.gold = 12480
	scene.gem = 356
	scene._buat_sistem()
	scene.arena.stage = 1
	scene.arena.gelombang = 1
	scene.arena.monster_hp_maks = 320.0
	scene.arena.monster_hp = 320.0
	scene.arena._hp_tampil = 320.0
	scene.arena.hp_pemain_maks = 1240.0
	scene.arena.hp_pemain = 1240.0
	scene._terapkan_stat_arena()
	scene.arena.hp_pemain_maks = 1240.0
	scene.arena.hp_pemain = 1240.0
	scene.arena.monster_x = scene.arena._x_target_monster()
	scene._segarkan_bar()
	scene._tampilkan_tab("Upgrade")
	scene.set_process(false)
	scene.arena.set_process(false)
	scene.arena._fase_serang = 0.72
	scene.arena._tambah_angka(scene.arena._pos_monster() + Vector2(-128, -62), "-128", Color.WHITE, 40)
	scene.arena.queue_redraw()
	if scene.popup:
		scene.popup.visible = false
	await create_timer(0.8).timeout
	await RenderingServer.frame_post_draw
	var gambar := root.get_texture().get_image()
	var err := gambar.save_png(
			"/home/hatch/workspace/game-mmorpg/pratinjau-gold-k.png")
	print("LABEL_GOLD=", scene.label_gold.text)
	print("SIMPAN gold-k ", gambar.get_size(), " err=", err)
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
