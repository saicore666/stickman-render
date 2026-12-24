extends SceneTree
## Uji save lokal + kode ARUNIKA1. Jalankan:
## godot --headless --path . --script tests/test_save.gd

const Save := preload("res://scripts/save_game.gd")
# Kode uji level 7 format WebView (checksum spxsbl sama dengan kode
# yang dikirim ke Sai 2026-12-21; base64-nya dibangun ulang persis
# dengan algoritma buatKodeSave karena salinan di catatan rusak).
const KODE_LAMA := "ARUNIKA1.eyJ4Ijo1MTIsInkiOjEwNzIsImx2Ijo3LCJocCI6MjI4LCJtcCI6NzYsImdvbGQiOjIwMDAsInBvdFIiOjEwLCJwb3RCIjo2LCJiYXR1VGVtcGEiOjEyLCJoZXJiYVRhcyI6NSwiYXRrQm9udXMiOjksImRlZkJvbnVzIjo0LCJzZW5qYXRhIjoiUGVkYW5nIEJlc2kiLCJhcm1vciI6IkFybW9yIEt1bGl0IiwicSI6NiwicVN0YWdlIjoiYW1iaWwiLCJxQm9zcyI6MX0.spxsbl"

var gagal := 0


func cek(nama: String, syarat: bool) -> void:
	print(("LULUS " if syarat else "GAGAL ") + nama)
	if not syarat:
		gagal += 1


func _init() -> void:
	# 1. Kode lama WebView terbaca.
	var lama: Dictionary = Save.baca_kode(KODE_LAMA)
	cek("kode lama ok", lama.get("ok") == true)
	if lama.get("ok"):
		var s: Dictionary = lama["state"]
		cek("kode lama lv 7", int(s["lv"]) == 7)
		cek("kode lama gold 2000", int(s["gold"]) == 2000)
		cek("kode lama senjata", str(s["senjata"]) == "Pedang Besi")
		cek("kode lama idle ada", (s["idle"] as Dictionary).has("stage"))

	# 2. Bolak-balik buat -> baca, field tak dikenal dipertahankan.
	var state := Save.state_baru()
	state["lv"] = 19
	state["gold"] = 63800
	state["namaPemain"] = "Foza"
	state["class"] = "busur"
	state["idle"]["stage"] = 12
	state["idle"]["tertinggi"] = 15
	state["idle"]["permata"] = 87
	state["idle"]["shop"] = {"stok": {"petiEquip": 2}}
	state["tas"] = [{"nama": "Busur Danau", "atk": 65}]
	var kode := Save.buat_kode(state)
	cek("kode berawalan ARUNIKA1.", kode.begins_with("ARUNIKA1."))
	var balik: Dictionary = Save.baca_kode(kode)
	cek("bolak-balik ok", balik.get("ok") == true)
	if balik.get("ok"):
		var b: Dictionary = balik["state"]
		cek("bolak-balik gold", int(b["gold"]) == 63800)
		cek("bolak-balik stage", int(b["idle"]["stage"]) == 12)
		cek("bolak-balik shop utuh", int(b["idle"]["shop"]["stok"]["petiEquip"]) == 2)
		cek("bolak-balik tas utuh", (b["tas"] as Array).size() == 1)

	# 3. Kode rusak ditolak.
	var rusak := kode.substr(0, kode.length() - 2) + "zz"
	cek("checksum rusak ditolak", Save.baca_kode(rusak).get("ok") == false)
	cek("kode ngawur ditolak", Save.baca_kode("halo").get("ok") == false)
	cek("kode kosong ditolak", Save.baca_kode("").get("ok") == false)

	# 4. Save lokal: simpan -> muat -> cadangan.
	cek("simpan lokal", Save.simpan(state))
	var dimuat := Save.muat()
	cek("muat lokal gold", int(dimuat.get("gold", 0)) == 63800)
	cek("muat lokal nama", str(dimuat.get("namaPemain", "")) == "Foza")
	Save.cadangkan()
	state["gold"] = 1
	Save.simpan(state)
	cek("cadangan gold lama", int(Save.muat_cadangan().get("gold", 0)) == 63800)

	# 5. Pembersihan nilai rusak.
	var kotor := Save.bersihkan({"lv": 9999, "gold": -5, "class": "hacker",
		"idle": {"stage": 50, "tertinggi": 10}})
	cek("lv dijepit 100", int(kotor["lv"]) == 100)
	cek("gold tidak negatif", int(kotor["gold"]) == 0)
	cek("job tak dikenal jadi pedang", str(kotor["class"]) == "pedang")
	cek("stage tidak lewat tertinggi", int(kotor["idle"]["stage"]) == 10)

	# 6. Deep-clean isi idle rusak (audit perapian): nilai
	# non-Dictionary/non-angka tidak boleh crash menu.
	var kotor2 := Save.bersihkan({"idle": {
		"jobLv": "rusak", "jobPromo": {"pedang": "x", "busur": 99},
		"skill": {"api": "rusak", "petir": 3,
			"badai": {"salinan": "2", "tingkat": 99}},
		"teman": {"slime": [1, 2]},
		"slotEkstra": {"cincin": {"tingkat": "x", "salinan": 7},
			"kalung": "rusak"},
		"skillPasang": ["api", 42, "api", ""],
		"shop": {"stok": {"peti": {"x": 1}}, "penawaran": ["a", 5],
			"kunci_hari_ini": "x"}}})
	var idle2: Dictionary = kotor2["idle"]
	cek("jobLv rusak jadi default",
			int(idle2["jobLv"]["pedang"]) == 1)
	cek("jobPromo dijepit 5", int(idle2["jobPromo"]["busur"]) == 5)
	cek("skill rusak dibuang", not idle2["skill"].has("api"))
	cek("skill angka jadi salinan",
			int(idle2["skill"]["petir"]["salinan"]) == 3)
	cek("skill tingkat dijepit 6",
			int(idle2["skill"]["badai"]["tingkat"]) == 6)
	cek("teman rusak dibuang", idle2["teman"].is_empty())
	cek("slotEkstra rusak dibuang",
			not idle2["slotEkstra"].has("kalung"))
	cek("skillPasang cuma string unik",
			idle2["skillPasang"] == ["api"])
	cek("stok shop rusak jadi 0",
			int(idle2["shop"]["stok"]["peti"]) == 0)
	cek("penawaran shop cuma string",
			idle2["shop"]["penawaran"] == ["a"])

	print("SELESAI gagal=", gagal)
	quit(1 if gagal > 0 else 0)
