extends SceneTree
## Tim cek FUNGSI: tekan beneran semua tombol tiap tab + popup + overlay,
## bukan cuma render. Tombol yang ditekan tapi tidak mengubah apa pun
## (state/gold/gem/tab/popup/mode) dilaporkan sebagai MATI.
## State dibuat kaya + stage tinggi supaya hampir semua tombol terbuka.
## godot --headless --path . --script tests/test_fungsi_semua_tombol.gd

const Save := preload("res://scripts/save_game.gd")

var main
var ditekan := 0
var mati: Array = []
var nonaktif: Array = []
var per_tab := {}


func _init() -> void:
	_jalan.call_deferred()


func _sidik() -> String:
	# Sidik jari keadaan yang terlihat pemain. "terakhir" dibuang karena
	# berubah tiap simpan walau tombolnya tidak melakukan apa-apa.
	var s: Dictionary = main.state.duplicate(true)
	(s["idle"] as Dictionary).erase("terakhir")
	s.erase("terakhirDisimpan")
	var teks_popup := ""
	if main.popup.visible:
		for anak in main.popup_isi.get_children():
			if anak is Label:
				teks_popup += (anak as Label).text + "|"
			elif anak is Button:
				teks_popup += "[" + (anak as Button).text + "]"
			elif anak is TextEdit:
				teks_popup += "<" + (anak as TextEdit).text + ">"
	return "%s|%d|%d|%s|%s|%s|%s|%s|%s|%s|%s|%s|%s|%s|%s|%s" % [
		JSON.stringify(s), main.gold, main.gem, main.tab_aktif,
		str(main.get("equip_filter")), str(main.get("equip_terpilih_id")),
		str(main.get("teman_terpilih_id")), str(main.get("skill_terpilih_id")),
		str(main.get("gacha_jenis")),
		str(main.popup.visible), teks_popup, str(main.hemat_daya),
		str(main.kecepatan_x2), str(main.auto_skill) + str(main.jeda_game),
		str(main.run_dungeon) + str(main.alat_tambang),
		str(main.karakter_terbuka) + str(main.state.get("class", ""))]


func _tekan(t: Button, konteks: String) -> void:
	if t == null or not is_instance_valid(t):
		return
	var judul := ""
	var induk := t.get_parent()
	if induk:
		for saudara in induk.get_children():
			if saudara is Label:
				judul = (saudara as Label).text.replace("\n", " ").substr(0, 60)
	var label := konteks + " :: " + judul + " [" + t.text.replace("\n", " ") + "]"
	if t.disabled:
		nonaktif.append(label)
		return
	if t.has_meta("equip_filter") and str(t.get_meta("equip_filter")) \
			== str(main.get("equip_filter")):
		nonaktif.append(label + " (filter sudah aktif)")
		return
	if t.has_meta("gacha_jenis") and str(t.get_meta("gacha_jenis")) \
			== str(main.get("gacha_jenis")):
		nonaktif.append(label + " (chip gacha sudah aktif)")
		return
	if t.has_meta("teman_pilih") and str(t.get_meta("teman_pilih")) \
			== str(main.get("teman_terpilih_id")):
		nonaktif.append(label + " (teman sudah terpilih)")
		return
	var sebelum := _sidik()
	t.pressed.emit()
	ditekan += 1
	per_tab[konteks] = int(per_tab.get(konteks, 0)) + 1
	if _sidik() == sebelum:
		# Salin kode yang sama dua kali memang tanpa perubahan
		# terlihat; buktikan fungsinya dari isi clipboard.
		if t.text == "Salin Kode Save" and DisplayServer.clipboard_get() \
				.begins_with("ARUNIKA1"):
			pass
		elif t.text == "Pakai Terbaik":
			# Sudah memakai yang terkuat = memang tanpa perubahan;
			# fungsinya dibuktikan test_ui_los (item lebih kuat
			# di tas benar-benar terpasang).
			pass
		else:
			mati.append(label)
	# Popup hasil aksi dijelajahi pemanggil, lalu ditutup di sana.


## Tekan semua tombol di popup yang sedang terbuka (Event/Tower/Tukar
## Bijih/Toko Lencana/dll), termasuk popup hasil di dalamnya.
func _jelajahi_popup(konteks: String, kedalaman := 0,
		tanda_induk := "") -> void:
	if not main.popup.visible or kedalaman > 2:
		main.popup.visible = false
		return
	# Popup yang membuka dirinya lagi persis sama (mis. Salin Kode
	# Save) tidak dijelajahi ulang: menekan lagi memang tanpa efek
	# terlihat, itu bukan tombol mati.
	var tanda := ""
	for t in _tombol_di(main.popup_isi):
		tanda += (t as Button).text + "|"
	if tanda == tanda_induk:
		main.popup.visible = false
		return
	var jumlah := _tombol_di(main.popup_isi).size()
	for j in jumlah:
		if not main.popup.visible:
			break
		var daftar := _tombol_di(main.popup_isi)
		# X kepala popup sheet ditekan terakhir (dia menutup popup,
		# kalau duluan isi popup lain tidak sempat dijelajahi).
		daftar.sort_custom(func(a, b):
			return int(a.has_meta("tutup_popup_x")) < int(b.has_meta("tutup_popup_x")))
		if j >= daftar.size():
			break
		var t: Button = daftar[j]
		var teks_awal := t.text.replace("\n", " ")
		_tekan(t, konteks)
		if main.popup.visible and teks_awal != "Tutup":
			# Popup berganti isi (hasil/anak): jelajahi isinya juga,
			# tapi jangan tekan Tutup berulang-ulang tanpa akhir.
			var isi_baru := _tombol_di(main.popup_isi)
			if isi_baru.size() > 1:
				_jelajahi_popup(konteks + ">" + teks_awal, kedalaman + 1, tanda)
	main.popup.visible = false


func _tombol_di(akar: Node) -> Array:
	var hasil := []
	for anak in akar.get_children():
		if anak is Button:
			hasil.append(anak)
		hasil.append_array(_tombol_di(anak))
	return hasil


func _siapkan_state() -> void:
	main.state = Save.state_baru()
	var idle: Dictionary = main.state["idle"]
	main.state["namaPemain"] = "Foza"
	main.state["lv"] = 30
	idle["stage"] = 50
	idle["tertinggi"] = 50
	idle["permata"] = 5000
	idle["kunci"] = 9
	idle["tiket"] = 9
	idle["lencana"] = 50
	idle["shard"] = 500
	idle["embun"] = 10
	idle["titikSifat"] = 50
	idle["skill"] = {"petir": {"tingkat": 2, "salinan": 1},
			"danau": {"tingkat": 1, "salinan": 0},
			"daun": {"tingkat": 0, "salinan": 0}}
	idle["skillPasang"] = ["petir", "danau"]
	idle["teman"] = {"slimeDaun": {"tingkat": 2, "salinan": 1},
			"nagaKecil": {"tingkat": 3, "salinan": 0}}
	idle["temanPasang"] = ["slimeDaun"]
	idle["temanAktif"] = "slimeDaun"
	var harian: Dictionary = idle["harian"]
	harian["tanggal"] = main._tanggal()
	harian["progres"] = {"bunuh": 999, "boss": 99, "coba_boss": 99,
			"upgrade": 99, "gacha": 99, "dungeon": 99, "tambang": 99,
			"fuse": 99}
	harian["poin"] = 80
	idle["antrean"] = [{"jenis": "equip", "slot": "senjata", "grade": "langka"}]
	var t: Dictionary = idle["tambang"]
	t["beliung"] = 30
	t["bom"] = 5
	t["bor"] = 5
	t["bijih"] = 500
	# Quest: progres penuh supaya tombol Klaim beneran bisa diklaim.
	main.gold = 100000000
	main.gem = 5000
	main.arena.stage = 50
	main.arena.gelombang = 3
	main._sinkron_ke_eko()
	# Tas: 5 barang sama (fuse) + barang beda slot (pakai/pakai terbaik).
	for i in 5:
		main.equip_sys.masuk_tas(main.equip_sys.buat_barang(50,
				{"jenis": "senjata", "langka": "biasa"}))
	for slot in ["armor", "aksesori"]:
		main.equip_sys.masuk_tas(main.equip_sys.buat_barang(50,
				{"jenis": slot, "langka": "epik"}))
	main._sinkron_dari_eko()
	main._terapkan_stat_arena()
	main._segarkan_bar()
	main._segarkan_bar_skill(true)


func _jalan() -> void:
	var lama := Save.muat()
	var adegan: PackedScene = load("res://main.tscn")
	main = adegan.instantiate()
	root.add_child(main)
	await process_frame
	await process_frame
	# Matikan proses latar: arena/main tidak boleh mengubah gold/state
	# sendiri, kalau tidak semua tombol kelihatan "hidup".
	main.set_process(false)
	main.arena.set_process(false)
	main.popup.visible = false
	_siapkan_state()

	# --- Bar atas + mode + overlay arena ---
	_tekan(main.tombol_karakter, "BarAtas")
	# Layar KARAKTER: tekan semua tombol slot equip + ganti job.
	var jumlah_karakter := _tombol_di(main.isi_karakter).size()
	for j in jumlah_karakter:
		main._popup_info_karakter()
		var daftar_k := _tombol_di(main.isi_karakter)
		if j >= daftar_k.size():
			break
		_tekan(daftar_k[j], "LayarKarakter")
	main._tampilkan_tab("Upgrade")
	for t in _tombol_di(main):
		if (t as Button).text == "MENU":
			_tekan(t, "BarAtas")
			main.popup.visible = false
			break
	main._munculkan_peti_terbang()
	if main.peti_tombol:
		_tekan(main.peti_tombol, "PetiTerbang")
		_jelajahi_popup("PetiTerbang popup")
	main._popup_mode()
	_tekan(main.tombol_push, "Mode")
	main._popup_mode()
	_tekan(main.tombol_farm, "Mode")
	main._popup_mode()
	_tekan(main.tombol_push, "Mode")
	main._popup_menu()
	_tekan(main.tombol_hemat, "Mode")
	main._popup_menu()
	_tekan(main.tombol_hemat, "Mode")
	main.popup.visible = false
	_tekan(main.tombol_x2, "Overlay")
	_tekan(main.tombol_x2, "Overlay")
	_tekan(main.tombol_jeda, "Overlay")
	_tekan(main.tombol_jeda, "Overlay")
	_tekan(main.tombol_auto, "Overlay")
	_tekan(main.tombol_auto, "Overlay")
	# Slot skill terpasang (monster didekatkan dulu).
	main.arena.size = Vector2(656, 470)
	main.arena.monster_x = main.arena._x_target_monster()
	main.arena.monster_hp = 100000.0
	main.arena.monster_hp_maks = 100000.0
	main.arena._mati_timer = -1.0
	main._skill_cooldown.clear()
	main._segarkan_bar_skill(true)
	for idx_skill in main._tombol_skill.size():
		var pasangan: Array = main._tombol_skill[idx_skill]
		var t: Button = pasangan[0]
		if str(pasangan[1]) != "":
			# Skill mengubah arena, bukan state: cek proyektil manual.
			var awal: int = main.arena._proyektil.size()
			t.pressed.emit()
			ditekan += 1
			if main.arena._proyektil.size() == awal and not t.disabled:
				mati.append("Overlay :: slot skill " + str(pasangan[1]))
			main._skill_cooldown.clear()
			main._segarkan_bar_skill(true)
	# Overlay Peti AFK / Koleksi / Dungeon: cari dari arena.
	for t in _tombol_di(main.arena):
		if (t as Button).text.begins_with("Peti AFK"):
			_tekan(t, "Overlay")
			_jelajahi_popup("Overlay popup")
		elif (t as Button).text.begins_with("Koleksi"):
			_tekan(t, "Overlay")
		elif (t as Button).text.begins_with("Dungeon"):
			_tekan(t, "Overlay")

	# --- Semua tab: tekan tiap tombol baris satu-satu, render ulang
	# tab tiap kali karena aksi membangun ulang isi panel. ---
	for nama_tab in main.TAB_NAMA:
		main._tampilkan_tab(nama_tab)
		await process_frame
		# Footer panel (card Pakai/Fuse Equip) di luar scroll juga
		# ikut ditekan, bukan cuma isi scroll.
		var jumlah := _tombol_di(main.kotak_isi).size() \
				+ _tombol_di(main.kaki_panel).size()
		for i in jumlah:
			# State diisi ulang tiap tekan supaya stok/gold/gem tidak
			# habis di tengah jalan dan tombol berikutnya ikut mati.
			var emas: int = main.gold
			var permata: int = main.gem
			main._tampilkan_tab(nama_tab)
			var daftar := _tombol_di(main.kotak_isi) \
					+ _tombol_di(main.kaki_panel)
			if i >= daftar.size():
				break
			main.gold = maxi(emas, 100000000)
			main.gem = maxi(permata, 5000)
			if nama_tab == "Equip":
				main.equip_filter = "Semua"
				main.equip_terpilih_id = ""
			_tekan(daftar[i], "Tab " + nama_tab)
			_jelajahi_popup("Tab " + nama_tab + " popup")
			# Run dungeon yang kebuka ditutup lagi biar tab lain bersih.
			if not main.run_dungeon.is_empty():
				main._keluar_dungeon()
		# Tombol tab itu sendiri, ditekan dari tab lain.
		main._tampilkan_tab("Upgrade" if nama_tab != "Upgrade" else "Equip")
		_tekan(main.tombol_tab[nama_tab], "TombolTab")

	# --- Popup MENU dan semua isinya ---
	main._popup_menu()
	await process_frame
	var menu_tombol := _tombol_di(main.popup_isi)
	for i in menu_tombol.size():
		main._popup_menu()
		var daftar2 := _tombol_di(main.popup_isi)
		if i >= daftar2.size():
			break
		var t2: Button = daftar2[i]
		_tekan(t2, "PopupMenu")
		# Kalau membuka popup lain, tekan tombol-tombol di dalamnya juga.
		if main.popup.visible:
			var dalam := _tombol_di(main.popup_isi)
			for j in dalam.size():
				var daftar3 := _tombol_di(main.popup_isi)
				if j >= daftar3.size() or not main.popup.visible:
					break
				_tekan(daftar3[j], "PopupMenu>" + t2.text.replace("\n", " "))
		main.popup.visible = false

	# --- Popup khusus: buka ulang per tombol supaya semua isi ketekan
	# (sekali tekan biasanya mengganti popup jadi popup hasil). ---
	var pembuka_popup := {
		"PetiAFK": main._popup_peti_afk,
		"Event": main._popup_event,
		"Tower": main._popup_tower,
		"Sifat": main._popup_sifat,
		"Berkah": main._popup_berkah,
		"BossMingguan": main._popup_boss_mingguan,
		"Save": main._popup_save,
		"TukarBijih": main._popup_tukar_bijih,
		"TokoLencana": main._popup_toko_lencana,
	}
	for nama_popup in pembuka_popup:
		var pembuka: Callable = pembuka_popup[nama_popup]
		pembuka.call()
		var jumlah_popup := _tombol_di(main.popup_isi).size()
		main.popup.visible = false
		for j in jumlah_popup:
			# Isi ulang bahan supaya tombol tidak mati karena habis.
			main.gold = maxi(main.gold, 100000000)
			main.gem = maxi(main.gem, 5000)
			main.state["idle"]["titikSifat"] = 50
			main.state["idle"]["lencana"] = 50
			if not (main.state["idle"].get("berkah") is Dictionary):
				main.state["idle"]["berkah"] = {}
			main.state["idle"]["berkah"]["energi"] = 9
			pembuka.call()
			var daftar_popup := _tombol_di(main.popup_isi)
			if j >= daftar_popup.size():
				main.popup.visible = false
				break
			_tekan(daftar_popup[j], "Popup " + nama_popup)
			_jelajahi_popup("Popup " + nama_popup + " hasil")

	print("=== HASIL CEK FUNGSI ===")
	print("Tombol ditekan: ", ditekan)
	for kunci in per_tab:
		print("  ", kunci, ": ", per_tab[kunci])
	print("Tombol nonaktif (disabled, wajar bila terkunci/sudah klaim): ",
			nonaktif.size())
	for n in nonaktif:
		print("  NONAKTIF ", n)
	print("Tombol MATI (ditekan, tidak ada efek): ", mati.size())
	for m in mati:
		print("  MATI ", m)
	print("SELESAI gagal=", mati.size())
	if not lama.is_empty():
		Save.simpan(lama)
	quit(1 if mati.size() > 0 else 0)
