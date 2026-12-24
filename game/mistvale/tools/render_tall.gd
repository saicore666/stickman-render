extends SceneTree
func _init() -> void:
	_jalan.call_deferred()
func _jalan() -> void:
	var scene: Control = load("res://main.tscn").instantiate()
	root.add_child(scene)
	for i in 20:
		await process_frame
	scene.arena.monster_x = scene.arena._x_target_monster()
	scene.arena.queue_redraw()
	await RenderingServer.frame_post_draw
	var gambar := root.get_texture().get_image()
	print("ukuran ", gambar.get_size(), " err=", gambar.save_png("/tmp/pratinjau-tall.png"))
	quit(0)
