extends SceneTree
## Tim cek tampilan: render 10 tab + 8 popup ukuran HP 720x1600,
## ukur Control yang keluar tepi layar. Screenshot ke /tmp/cek-menu/.
## xvfb-run godot --path . --resolution 720x1600 --script tools/render_cek_semua_menu.gd

const TAB := ["Upgrade", "Equip", "Skill", "Job", "Teman",
		"Gacha", "Dungeon", "Tambang", "Quest", "Shop"]
const POPUP := ["_popup_menu", "_popup_info_karakter", "_popup_event",
		"_popup_tower", "_popup_sifat", "_popup_berkah",
		"_popup_boss_mingguan", "_popup_save"]

var scene: Control


func _init() -> void:
	_jalan.call_deferred()


func _tunggu(detik: float) -> void:
	await create_timer(detik).timeout
	await RenderingServer.frame_post_draw


func _cek_keluar(nama: String) -> void:
	var keluar: Array[String] = []
	_kumpulkan(scene, keluar)
	print("CEK ", nama, " keluar_tepi=", keluar.size(), " ", keluar)


func _kumpulkan(node: Node, keluar: Array[String]) -> void:
	if node is Control:
		var c := node as Control
		if c.is_visible_in_tree():
			var r := c.get_global_rect()
			# Isi ScrollContainer memang boleh lebih tinggi dari panelnya;
			# yang dicek tepi kiri/kanan layar saja (kelas bug Sai).
			if r.position.x < -2.0 or r.end.x > 722.0:
				var teks := ""
				if c is Button:
					teks = (c as Button).text.replace("\n", " ")
				elif c is Label:
					teks = (c as Label).text.replace("\n", " ")
				keluar.append("%s[%s] x=%.0f..%.0f" % [c.get_class(),
						teks.substr(0, 40), r.position.x, r.end.x])
	for anak in node.get_children():
		_kumpulkan(anak, keluar)


func _simpan(nama: String) -> void:
	_cek_keluar(nama)
	var gambar := root.get_texture().get_image()
	var err := gambar.save_png("/tmp/cek-menu/" + nama + ".png")
	print("SIMPAN ", nama, " ", gambar.get_size(), " err=", err)


func _jalan() -> void:
	DirAccess.make_dir_recursive_absolute("/tmp/cek-menu")
	scene = load("res://main.tscn").instantiate()
	root.add_child(scene)
	for i in 20:
		await process_frame
	# Bekukan arena + autosave biar semua screenshot konsisten.
	scene.set_process(false)
	scene.arena.set_process(false)
	scene.arena.monster_x = scene.arena._x_target_monster()
	scene.arena.queue_redraw()
	if scene.popup:
		scene.popup.visible = false
	for nama in TAB:
		scene._tampilkan_tab(nama)
		await _tunggu(0.5)
		_simpan("tab-" + nama.to_lower())
	scene._tampilkan_tab("Upgrade")
	for fn in POPUP:
		scene.call(fn)
		await _tunggu(0.5)
		_simpan("popup-" + fn.trim_prefix("_popup_"))
		if scene.popup:
			scene.popup.visible = false
		# Info Karakter sekarang layar penuh, bukan popup.
		scene._tampilkan_tab("Upgrade")
		await _tunggu(0.1)
	print("CEK-TAMPILAN SELESAI")
	quit(0)
