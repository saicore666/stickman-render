extends SceneTree
## Uji: full screen (stretch expand, tanpa bar hitam di HP layar panjang)
## + scroll sentuh isi menu (geser di atas tombol menggeser, tidak membeli).
## godot --headless --path . --script tests/test_scroll_fullscreen.gd

var gagal := 0


func cek(nama: String, syarat: bool) -> void:
	print(("LULUS " if syarat else "GAGAL ") + nama)
	if not syarat:
		gagal += 1


func _init() -> void:
	_jalan.call_deferred()


func _sentuh(pos: Vector2, tekan: bool) -> void:
	var ev := InputEventScreenTouch.new()
	ev.index = 0
	ev.position = pos
	ev.pressed = tekan
	Input.parse_input_event(ev)


func _geser(pos: Vector2, relatif: Vector2) -> void:
	var ev := InputEventScreenDrag.new()
	ev.index = 0
	ev.position = pos
	ev.relative = relatif
	Input.parse_input_event(ev)


func _jalan() -> void:
	cek("stretch expand (full screen, bukan keep/bar hitam)",
			str(ProjectSettings.get_setting("display/window/stretch/aspect")) == "expand")
	cek("orientasi portrait",
			int(ProjectSettings.get_setting("display/window/handheld/orientation")) == 1)

	root.size = Vector2i(720, 1600) # HP layar panjang (20:9)
	await process_frame
	var scene: Control = load("res://main.tscn").instantiate()
	root.add_child(scene)
	for i in 10:
		await process_frame
	var gulir: ScrollContainer = scene.gulir_isi
	cek("panel isi ada", gulir != null)
	cek("scroll_deadzone terpasang", int(gulir.get("scroll_deadzone")) == 14)
	cek("isi lebih tinggi dari panel (memang perlu scroll)",
			gulir.get_v_scroll_bar().max_value > gulir.size.y)

	# Geser jari ke atas mulai dari tengah panel (di atas tombol upgrade).
	var rect := gulir.get_global_rect()
	var mulai := Vector2(rect.get_center().x, rect.position.y + rect.size.y * 0.7)
	var gold_awal: int = scene.gold
	gulir.scroll_vertical = 0
	_sentuh(mulai, true)
	await process_frame
	var pos := mulai
	for i in 12:
		pos += Vector2(0, -28)
		_geser(pos, Vector2(0, -28))
		await process_frame
	_sentuh(pos, false)
	for i in 5:
		await process_frame
	cek("geser sentuh menggeser isi menu", gulir.scroll_vertical > 40)
	cek("geser tidak ikut membeli upgrade", scene.gold >= gold_awal)

	# Popup menu panjang juga bisa di-scroll.
	scene._popup_menu()
	for i in 6:
		await process_frame
	cek("popup terlihat", scene.popup.visible)
	cek("popup punya scroll", scene.gulir_popup != null)
	scene.popup.visible = false

	print("SELESAI gagal=", gagal)
	quit(1 if gagal > 0 else 0)
