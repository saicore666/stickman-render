extends SceneTree
## Uji: tab/baris menu punya ikon aset + setting HD (MSAA 4x, filter
## anisotropik, ikon sumber 256 bukan 128).
## godot --headless --path . --script tests/test_ikon_hd.gd

var gagal := 0


func cek(nama: String, syarat: bool) -> void:
	print(("LULUS " if syarat else "GAGAL ") + nama)
	if not syarat:
		gagal += 1


func _init() -> void:
	_jalan.call_deferred()


func _jalan() -> void:
	cek("MSAA 2D 4x", int(ProjectSettings.get_setting(
			"rendering/anti_aliasing/quality/msaa_2d")) == 2)
	cek("filter tekstur anisotropik", int(ProjectSettings.get_setting(
			"rendering/textures/canvas_textures/default_texture_filter")) == 4)
	var ikon_tab: Texture2D = load(
			"res://assets/ikon/shop/peti-03-peti-emas.png")
	cek("ikon sumber HD 256px", ikon_tab != null and ikon_tab.get_width() >= 256)
	var ikon_baru: Texture2D = load("res://assets/ikon-hd/atk.png")
	cek("ikon fitur HD baru 512px", ikon_baru != null and ikon_baru.get_width() >= 512)
	var ui_glossy: Texture2D = load("res://assets/ui/tombol.png")
	cek("tekstur UI glossy ada", ui_glossy != null and ui_glossy.get_width() >= 512)
	var monster: Texture2D = load("res://assets/monster/monster-slime-daun.png")
	cek("monster sumber HD 512px", monster != null and monster.get_width() >= 512)

	root.size = Vector2i(720, 1600)
	await process_frame
	var scene: Control = load("res://main.tscn").instantiate()
	root.add_child(scene)
	for i in 10:
		await process_frame
	var tab_berikon := 0
	for nama in scene.tombol_tab:
		var tombol: Button = scene.tombol_tab[nama]
		var ada := tombol.icon != null
		for anak in tombol.get_children():
			if anak is TextureRect and anak.texture != null:
				ada = true
		if ada:
			tab_berikon += 1
	cek("10 tab semua berikon (%d)" % tab_berikon, tab_berikon == 10)
	# Baris Upgrade: panel -> HBox -> kotak ikon (PanelContainer+TextureRect).
	var baris_berikon := 0
	var total_baris := 0
	for panel in scene.kotak_isi.get_children():
		if panel is HSeparator:
			continue
		total_baris += 1
		var hbox: Node = panel if panel is HBoxContainer else panel.get_child(0)
		if hbox.get_child_count() > 0 and hbox.get_child(0) is PanelContainer:
			var gambar: Node = hbox.get_child(0).get_child(0)
			if gambar is TextureRect and gambar.texture != null:
				baris_berikon += 1
	cek("baris menu berikon (%d/%d)" % [baris_berikon, total_baris],
			total_baris > 0 and baris_berikon == total_baris)
	scene._popup_menu()
	for i in 6:
		await process_frame
	var popup_berikon := 0
	var tumpuk: Array = scene.popup_isi.get_children()
	while not tumpuk.is_empty():
		var anak: Node = tumpuk.pop_back()
		tumpuk.append_array(anak.get_children())
		if anak is Button:
			var ada := anak.icon != null
			for cucu in anak.get_children():
				if cucu is TextureRect and cucu.texture != null:
					ada = true
			if ada:
				popup_berikon += 1
	cek("tombol popup menu berikon (%d)" % popup_berikon, popup_berikon >= 8)
	print("SELESAI gagal=", gagal)
	quit(1 if gagal > 0 else 0)
