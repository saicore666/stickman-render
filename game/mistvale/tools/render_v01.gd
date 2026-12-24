extends SceneTree
## Render bukti v0.1: tombol x3 + monster menyerang hero.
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
	scene.state["namaPemain"] = "Foza"
	scene._buat_sistem()
	scene.popup.visible = false
	scene._tampilkan_tab("Upgrade")
	# Siklus kecepatan sampai x3 lewat tombol aslinya.
	while scene.kecepatan_level != 3:
		scene.tombol_x2.pressed.emit()
	scene.arena.size = Vector2(656, 652)
	scene.arena.monster_x = scene.arena._x_target_monster()
	scene.arena.hp_pemain = scene.arena.hp_pemain_maks * 0.72
	scene.arena._monster_menyerang()
	scene.set_process(false)
	scene.arena.set_process(false)
	await create_timer(0.9).timeout
	await RenderingServer.frame_post_draw
	print("KECEPATAN level=", scene.kecepatan_level, " teks=", scene.tombol_x2.text,
			" arena=", scene.arena.kecepatan_game)
	print("HP_PEMAIN=", scene.arena.hp_pemain, "/", scene.arena.hp_pemain_maks)
	var gambar := root.get_texture().get_image()
	var keluar := "/home/hatch/workspace/game-mmorpg/pratinjau-apk-v01.png"
	print("SIMPAN ", gambar.get_size(), " err=", gambar.save_png(keluar))
	if not lama.is_empty():
		Save.simpan(lama)
	quit(0)
