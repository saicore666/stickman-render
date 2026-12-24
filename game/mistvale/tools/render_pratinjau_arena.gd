extends SceneTree
## Render pratinjau arena + effect serangan (720x1280):
## xvfb-run godot --path . --resolution 720x1280 --script tools/render_pratinjau_arena.gd


func _init() -> void:
	_jalan.call_deferred()


func _jalan() -> void:
	var scene: Control = load("res://main.tscn").instantiate()
	root.add_child(scene)
	for i in 8:
		await process_frame
	var arena = scene.arena
	arena.stage = 4
	arena.gelombang = 6
	arena._stage_terlihat = arena.stage
	arena._gelombang_terlihat = arena.gelombang
	arena.monster_hp_maks = 100.0
	arena.monster_hp = 62.0
	arena._hp_tampil = 78.0
	arena.monster_x = arena._x_target_monster()
	arena._hitungan_serangan = 3 # serangan berikutnya skill elemen
	arena._mulai_serangan()
	for i in 9:
		arena._process(1.0 / 60.0)
	arena.picu_efek("petir", arena._pos_monster() + Vector2(26, -34))
	arena._tambah_angka(arena._pos_monster() + Vector2(0, -92),
			"KRIT 28", Color(1.0, 0.78, 0.18), 31)
	arena.queue_redraw()
	await RenderingServer.frame_post_draw
	var gambar := root.get_texture().get_image()
	var err := gambar.save_png("res://pratinjau-arena-efek.png")
	print("pratinjau arena: ", gambar.get_size(), " err=", err)
	quit(0 if err == OK else 1)
