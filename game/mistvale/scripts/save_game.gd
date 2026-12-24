class_name MistvaleSave
extends RefCounted
## Save lokal + kode ARUNIKA1 untuk Mistvale Legends (Godot).
##
## Format kode sama persis dengan versi WebView (v11.1):
##   ARUNIKA1.<base64url(JSON UTF-8)>.<checksum base36>
##   checksum: cek = (cek * 31 + charCodeAt(i)) >>> 0  (satuan UTF-16 JS)
## Jadi kode dari WebView bisa ditempel di sini, dan kode dari sini
## bisa ditempel balik di WebView.
##
## Skema state mengikuti save WebView: field datar lama (lv, xp, gold,
## "class", namaPemain, senjata, armor, tas, pakai, ...) + field "idle"
## (stage, tertinggi, atkLv, permata, skill, teman, dungeon, shop, ...).
## Field yang belum dikenal Godot TIDAK dibuang, supaya progres fitur
## WebView yang belum dipasang di Godot tidak hilang saat impor->simpan.

const JALUR := "user://mistvale_save.json"
const JALUR_CADANGAN := "user://mistvale_save_cadangan.json"
const JALUR_SEMENTARA := "user://mistvale_save.tmp.json"
const AWALAN := "ARUNIKA1"


# ---------------------------------------------------------------- state baru

static func idle_baru() -> Dictionary:
	# Cermin idleBaru() di mistvale-v11.1.html.
	return {
		"stage": 1, "tertinggi": 1, "atkLv": 0, "hpLv": 0, "kritLv": 0,
		"permata": 0, "regenLv": 0, "spdLv": 0, "kritDmgLv": 0,
		"doubleLv": 0, "tripleLv": 0, "greaterLv": 0, "normalLv": 0,
		"totalBunuh": 0, "totalBoss": 0, "kecepatan": 1, "autoSkill": true,
		"terakhir": 0, "skill": {}, "skillPasang": [], "slotEkstra": {},
		"shard": 0, "embun": 0,
		"jobLv": {"pedang": 1, "busur": 1, "tongkat": 1},
		"jobPromo": {"pedang": 0, "busur": 0, "tongkat": 0},
		"mastery": {}, "masteryPromo": {},
		"teman": {}, "temanAktif": "", "temanPasang": [], "relic": {},
		"gachaTarik": 0, "kunci": 3, "lencana": 0, "tiket": 0,
		"dungeon": {}, "tukarKunciHari": "", "airMataArenaHari": "",
		"tambang": {"dalam": 0, "seed": 0, "digali": {}, "beliung": 30,
			"beliungT": 0, "bom": 1, "bor": 0, "bijih": 0, "peti650": false,
			"hadiah100": 0, "riset": {}, "risetJalan": null, "alat": "beliung"},
		"harian": {"tanggal": "", "progres": {}, "klaim": {}, "poin": 0,
			"petiPoin": {}, "gratisPutar": false, "petiTerbang": 0},
		"login": {"hari": 1, "siklus": 1, "tanggal": ""},
		"pencapaian": {},
		"statistik": {"putaran": 0, "jackpot": 0, "peti": 0},
		"modeFarm": false, "stageFarm": 1, "fokusFarm": "gold",
		"checkpoint": 0, "bestiari": {}, "petiT": 0,
		"cepatHari": "", "cepatPakai": 0, "cepatBonus": 0, "antrean": [],
		"loadout": {}, "loadoutAktif": "", "loadoutAuto": true,
		"shop": {},
		# Fitur Godot (trait/berkah/boss mingguan); WebView mempertahankan
		# field tak dikenal, jadi kode tetap bisa pindah dua arah.
		"sifat": {}, "titikSifat": 0, "berkah": {}, "bossMingguan": {},
	}


static func state_baru() -> Dictionary:
	return {
		"lv": 1, "xp": 0, "gold": 50, "class": "pedang",
		"jobDipilih": false, "namaPemain": "", "gelar": "",
		"senjata": "Pedang Kayu", "armor": "Pakaian Petualang",
		"potR": 3, "potB": 2, "batuTempa": 0, "totalKill": 0, "q": 0,
		"idle": idle_baru(),
	}


# ------------------------------------------------------------- pembersihan

static func _angka(v: Variant, bawaan: float) -> float:
	if v is int or v is float:
		return float(v) if is_finite(float(v)) else bawaan
	if v is String and (v as String).is_valid_float():
		return float(v)
	return bawaan


static func _bulat(v: Variant, bawaan: int, lo: int, hi: int) -> int:
	return clampi(int(round(_angka(v, float(bawaan)))), lo, hi)


static func _teks_bersih(v: Variant, maks: int, bawaan: String) -> String:
	var s := str(v) if v is String else bawaan
	for c in ["<", ">", "&", "\"", "'"]:
		s = s.replace(c, "")
	s = s.substr(0, maks)
	return s if s != "" else bawaan


static func bersihkan_idle(x: Variant) -> Dictionary:
	var a := idle_baru()
	if x is Dictionary:
		# Field tak dikenal dipertahankan (fitur WebView belum semua di Godot).
		for k in x:
			a[k] = x[k]
	a["tertinggi"] = _bulat(a.get("tertinggi"), 1, 1, 999)
	a["stage"] = _bulat(a.get("stage"), 1, 1, int(a["tertinggi"]))
	a["atkLv"] = _bulat(a.get("atkLv"), 0, 0, 500)
	a["hpLv"] = _bulat(a.get("hpLv"), 0, 0, 500)
	a["kritLv"] = _bulat(a.get("kritLv"), 0, 0, 200)
	for k in ["regenLv", "spdLv", "kritDmgLv", "doubleLv", "tripleLv",
			"greaterLv", "normalLv"]:
		a[k] = _bulat(a.get(k), 0, 0, 300)
	a["permata"] = _bulat(a.get("permata"), 0, 0, 999999)
	a["totalBunuh"] = _bulat(a.get("totalBunuh"), 0, 0, 99999999)
	a["totalBoss"] = _bulat(a.get("totalBoss"), 0, 0, 999999)
	a["kecepatan"] = 2 if int(_angka(a.get("kecepatan"), 1)) == 2 else 1
	a["autoSkill"] = a.get("autoSkill") != false
	var terakhir := _angka(a.get("terakhir"), 0)
	a["terakhir"] = int(terakhir) if terakhir > 0 else 0
	a["shard"] = _bulat(a.get("shard"), 0, 0, 999999)
	a["embun"] = _bulat(a.get("embun"), 0, 0, 99999)
	a["kunci"] = _bulat(a.get("kunci"), 3, 0, 9)
	a["tiket"] = _bulat(a.get("tiket"), 0, 0, 9)
	a["gachaTarik"] = _bulat(a.get("gachaTarik"), 0, 0, 999999)
	a["titikSifat"] = _bulat(a.get("titikSifat"), 0, 0, 99999)
	for k in ["skill", "slotEkstra", "mastery", "masteryPromo", "teman",
			"relic", "dungeon", "tambang", "harian", "login", "pencapaian",
			"statistik", "bestiari", "loadout", "shop", "sifat", "berkah",
			"bossMingguan"]:
		if not (a.get(k) is Dictionary):
			a[k] = idle_baru()[k]
	for k in ["skillPasang", "temanPasang", "antrean"]:
		if not (a.get(k) is Array):
			a[k] = []
	# Deep-clean save lama/WebView (audit perapian): wadah luar benar
	# saja tidak cukup — nilai di dalam bisa non-Dictionary/non-angka
	# dan crash menu Skill/Job/Equip/Shop saat dibaca typed.
	a["lencana"] = _bulat(a.get("lencana"), 0, 0, 999999)
	a["gachaSejakEpik"] = _bulat(a.get("gachaSejakEpik"), 0, 0, 999999)
	for k in ["jobLv", "jobPromo"]:
		if not (a.get(k) is Dictionary):
			a[k] = idle_baru()[k]
		var bersih_job := {}
		for job in ["pedang", "busur", "tongkat"]:
			bersih_job[job] = _bulat((a[k] as Dictionary).get(job),
					1 if k == "jobLv" else 0,
					1 if k == "jobLv" else 0,
					200 if k == "jobLv" else 5)
		a[k] = bersih_job
	for k in ["skill", "teman"]:
		var bersih_koleksi := {}
		for id in a[k]:
			var m: Variant = (a[k] as Dictionary)[id]
			if m is Dictionary:
				var salinan := (m as Dictionary).duplicate()
				salinan["salinan"] = _bulat(m.get("salinan"), 0, 0, 9999)
				salinan["tingkat"] = _bulat(m.get("tingkat"), 0, 0, 6)
				bersih_koleksi[str(id)] = salinan
			elif m is int or m is float:
				bersih_koleksi[str(id)] = {
					"salinan": _bulat(m, 0, 0, 9999), "tingkat": 0}
		a[k] = bersih_koleksi
	var bersih_ekstra := {}
	for slot in a["slotEkstra"]:
		var m2: Variant = (a["slotEkstra"] as Dictionary)[slot]
		if m2 is Dictionary:
			var salinan2 := (m2 as Dictionary).duplicate()
			salinan2["tingkat"] = _bulat(m2.get("tingkat"), 0, 0, 6)
			salinan2["salinan"] = _bulat(m2.get("salinan"), 0, 0, 9999)
			salinan2["tier"] = _bulat(m2.get("tier"), 1, 1, 4)
			bersih_ekstra[str(slot)] = salinan2
	a["slotEkstra"] = bersih_ekstra
	for k in ["skillPasang", "temanPasang"]:
		var bersih_pasang := []
		for id in a[k]:
			if id is String and id != "" and not bersih_pasang.has(id):
				bersih_pasang.append(id)
		a[k] = bersih_pasang
	var shop: Dictionary = a["shop"]
	if shop.get("stok") is Dictionary:
		var bersih_stok := {}
		for kode in shop["stok"]:
			bersih_stok[str(kode)] = _bulat(
					(shop["stok"] as Dictionary)[kode], 0, 0, 999)
		shop["stok"] = bersih_stok
	elif shop.has("stok"):
		shop["stok"] = {}
	if shop.get("penawaran") is Array:
		shop["penawaran"] = (shop["penawaran"] as Array).filter(
				func(x): return x is String)
	elif shop.has("penawaran"):
		shop["penawaran"] = []
	for k in shop.keys():
		if k.ends_with("_hari_ini") or k in ["loadout_tambahan",
				"tukar_hari_ini", "refresh_hari_ini"]:
			shop[k] = _bulat(shop[k], 0, 0, 999)
	a["shop"] = shop
	return a


static func bersihkan(s: Variant) -> Dictionary:
	var a := state_baru()
	if s is Dictionary:
		for k in s:
			a[k] = s[k]
	a["lv"] = _bulat(a.get("lv"), 1, 1, 100)
	a["xp"] = maxi(0, _bulat(a.get("xp"), 0, 0, 999999999))
	for k in ["gold", "potR", "potB", "herba", "cangkang", "kantung",
			"pecahan", "inti", "batuTempa", "herbaTas", "atkBonus",
			"defBonus", "qKill", "qBoss", "totalKill", "dungeonTerbaik"]:
		if a.has(k):
			a[k] = maxi(0, _bulat(a.get(k), 0, 0, 999999999))
	if not (a.get("class") in ["pedang", "busur", "tongkat"]):
		a["class"] = "pedang"
	a["jobDipilih"] = a.get("jobDipilih") == true
	a["q"] = _bulat(a.get("q"), 0, 0, 15)
	a["gelar"] = _teks_bersih(a.get("gelar"), 40, "")
	var nama := str(a.get("namaPemain")) if a.get("namaPemain") is String else ""
	var nama_bersih := ""
	for c in nama:
		if c.is_valid_identifier() or c == " " or c.is_valid_int():
			nama_bersih += c
	a["namaPemain"] = nama_bersih.strip_edges().substr(0, 14)
	a["senjata"] = _teks_bersih(a.get("senjata"), 40, "Pedang Kayu")
	a["armor"] = _teks_bersih(a.get("armor"), 40, "Pakaian Petualang")
	a["idle"] = bersihkan_idle(a.get("idle"))
	return a


static func ringkasan(s: Dictionary) -> String:
	var a := bersihkan(s)
	var idle: Dictionary = a["idle"]
	var nama := str(a["namaPemain"]) if str(a["namaPemain"]) != "" else "Tanpa nama"
	return "%s · Level %d · %d gold · Idle Stage %d · %s" % [
		nama, int(a["lv"]), int(a["gold"]), int(idle["stage"]), str(a["senjata"])]


# -------------------------------------------------------------- save lokal

## Tulis atomik: tulis ke berkas sementara lalu ganti nama, supaya
## aplikasi mati di tengah tulis tidak merusak save utama.
static func simpan(state: Dictionary) -> bool:
	var bersih := bersihkan(state)
	bersih["terakhirDisimpan"] = Time.get_datetime_string_from_system(true)
	var f := FileAccess.open(JALUR_SEMENTARA, FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(JSON.stringify(bersih))
	f.close()
	var dir := DirAccess.open("user://")
	if dir == null:
		return false
	if dir.file_exists(JALUR.get_file()):
		dir.remove(JALUR.get_file())
	return dir.rename(JALUR_SEMENTARA.get_file(), JALUR.get_file()) == OK


static func _baca_berkas(jalur: String) -> Dictionary:
	if not FileAccess.file_exists(jalur):
		return {}
	var teks := FileAccess.get_file_as_string(jalur)
	if teks == "":
		return {}
	var hasil: Variant = JSON.parse_string(teks)
	return hasil if hasil is Dictionary else {}


## {} bila belum ada save / rusak (coba cadangan dulu). Pemanggil
## memakai state_baru() untuk karakter baru.
static func muat() -> Dictionary:
	var a := _baca_berkas(JALUR)
	if a.is_empty():
		# Aplikasi bisa mati sesudah save utama dihapus tapi sebelum
		# rename berkas sementara selesai — berkas sementara itu save
		# terbaru yang utuh, baca dulu sebelum cadangan lama.
		a = _baca_berkas(JALUR_SEMENTARA)
	if a.is_empty():
		a = _baca_berkas(JALUR_CADANGAN)
	if a.is_empty():
		return {}
	return bersihkan(a)


static func ada_save() -> bool:
	return not muat().is_empty()


## Simpan save sekarang sebagai cadangan sebelum ditimpa impor/reset.
static func cadangkan() -> void:
	var lama := _baca_berkas(JALUR)
	if lama.is_empty():
		return
	var f := FileAccess.open(JALUR_CADANGAN, FileAccess.WRITE)
	if f != null:
		f.store_string(JSON.stringify(lama))
		f.close()


static func muat_cadangan() -> Dictionary:
	var a := _baca_berkas(JALUR_CADANGAN)
	return bersihkan(a) if not a.is_empty() else {}


# ------------------------------------------------------------- kode ARUNIKA1

static func _checksum(json: String) -> int:
	# Sama dengan JS: cek = (cek*31 + charCodeAt(i)) >>> 0.
	# charCodeAt memakai satuan UTF-16, jadi karakter di atas U+FFFF
	# dipecah jadi pasangan surrogate.
	var cek := 0
	for i in json.length():
		var cp := json.unicode_at(i)
		if cp > 0xFFFF:
			cp -= 0x10000
			cek = int((cek * 31 + (0xD800 + (cp >> 10))) & 0xFFFFFFFF)
			cek = int((cek * 31 + (0xDC00 + (cp & 0x3FF))) & 0xFFFFFFFF)
		else:
			cek = int((cek * 31 + cp) & 0xFFFFFFFF)
	return cek


static func _ke_base36(n: int) -> String:
	if n == 0:
		return "0"
	var digit := "0123456789abcdefghijklmnopqrstuvwxyz"
	var hasil := ""
	var sisa := n
	while sisa > 0:
		hasil = digit[sisa % 36] + hasil
		sisa /= 36
	return hasil


static func buat_kode(state: Dictionary) -> String:
	var json := JSON.stringify(bersihkan(state))
	var b64 := Marshalls.raw_to_base64(json.to_utf8_buffer())
	b64 = b64.replace("+", "-").replace("/", "_").rstrip("=")
	return "%s.%s.%s" % [AWALAN, b64, _ke_base36(_checksum(json))]


## Hasil: {"ok": true, "state": {...}} atau {"ok": false, "error": "..."}.
## Kode rusak tidak menyentuh save yang sedang berjalan.
static func baca_kode(kode: String) -> Dictionary:
	var bagian := kode.strip_edges().split(".")
	if bagian.size() != 3 or bagian[0] != AWALAN:
		return {"ok": false, "error": "Kode save tidak dikenali"}
	var b64 := bagian[1].replace("-", "+").replace("_", "/")
	while b64.length() % 4 != 0:
		b64 += "="
	var bytes := Marshalls.base64_to_raw(b64)
	if bytes.is_empty():
		return {"ok": false, "error": "Kode save rusak atau terpotong"}
	var json := bytes.get_string_from_utf8()
	if _ke_base36(_checksum(json)) != bagian[2]:
		return {"ok": false, "error": "Kode save rusak atau terpotong"}
	var hasil: Variant = JSON.parse_string(json)
	if not (hasil is Dictionary):
		return {"ok": false, "error": "Kode save rusak atau terpotong"}
	return {"ok": true, "state": bersihkan(hasil)}
