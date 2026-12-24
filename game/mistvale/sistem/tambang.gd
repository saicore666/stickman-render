class_name MistvaleTambang
extends RefCounted
## Tambang Kabut sesuai docs/desain-dungeon-tambang-quest.md §3.
## Grid 7x5 deterministik seed+koordinat, beliung isi ulang termasuk
## offline, bom 3x3, bor 1 kolom, Riset Kabut 12 node.
## State mengikuti save WebView: idle.tambang {dalam, seed, digali{},
## beliung, beliungT, bom, bor, bijih, peti650, hadiah100, riset{},
## risetJalan, alat}. Waktu unix detik disuntik pemanggil.

const Quest := preload("res://sistem/quest.gd")

const BUKA_STAGE := 31 # tertinggi=31 berarti lolos 3-10
const LEBAR := 7
const TINGGI := 5
const BELIUNG_MAKS := 30
const BELIUNG_ISI_DETIK := 600 # +1 / 10 menit
const HARGA_BOM := 20 # bijih
const HARGA_BOR := 50

const RISET := [
	{"kode": "gali1", "jalur": "Gali", "tingkat": 1, "nama": "Beliung Tajam",
		"efek": "Bijih +10%"},
	{"kode": "gali2", "jalur": "Gali", "tingkat": 2, "nama": "Tas Bijih Besar",
		"efek": "Bijih +10%"},
	{"kode": "gali3", "jalur": "Gali", "tingkat": 3, "nama": "Mata Kristal",
		"efek": "Shard tambang +20%"},
	{"kode": "gali4", "jalur": "Gali", "tingkat": 4, "nama": "Bor Kabut",
		"efek": "Beliung maks +5"},
	{"kode": "tempur1", "jalur": "Tempur", "tingkat": 1, "nama": "Otot Penambang",
		"efek": "ATK +3%"},
	{"kode": "tempur2", "jalur": "Tempur", "tingkat": 2, "nama": "Kulit Batu",
		"efek": "HP +3%"},
	{"kode": "tempur3", "jalur": "Tempur", "tingkat": 3, "nama": "Ayunan Berat",
		"efek": "ATK +3%"},
	{"kode": "tempur4", "jalur": "Tempur", "tingkat": 4, "nama": "Jantung Gunung",
		"efek": "HP +5%, ATK +5%"},
	{"kode": "hasil1", "jalur": "Hasil", "tingkat": 1, "nama": "Saringan Emas",
		"efek": "Gold +5%"},
	{"kode": "hasil2", "jalur": "Hasil", "tingkat": 2, "nama": "Peta Harta",
		"efek": "Gold +5%"},
	{"kode": "hasil3", "jalur": "Hasil", "tingkat": 3, "nama": "Cermin Danau",
		"efek": "Permata dungeon +5%"},
	{"kode": "hasil4", "jalur": "Hasil", "tingkat": 4, "nama": "Mahkota Kabut",
		"efek": "Semua hasil +5%"},
]
const RISET_LEVEL_MAKS := 5


static func terbuka(state: Dictionary) -> bool:
	return int(Quest.idle(state)["tertinggi"]) >= BUKA_STAGE


static func tambang(state: Dictionary) -> Dictionary:
	var a := Quest.idle(state)
	if not (a.get("tambang") is Dictionary):
		a["tambang"] = {}
	var t: Dictionary = a["tambang"]
	var bawaan := {"dalam": 0, "seed": 0, "digali": {}, "beliung": BELIUNG_MAKS,
		"beliungT": 0, "bom": 1, "bor": 0, "bijih": 0, "peti650": false,
		"hadiah100": 0, "riset": {}, "risetJalan": null, "alat": "beliung"}
	for k in bawaan:
		if not t.has(k):
			t[k] = bawaan[k]
	if int(t["seed"]) == 0:
		# Seed sekali dari nama+stage agar tiap pemain beda, lalu menetap.
		t["seed"] = absi(hash(str(state.get("namaPemain", "Foza")) + ":tambang")) % 100000000 + 1
	if not (t["digali"] is Dictionary):
		t["digali"] = {}
	if not (t["riset"] is Dictionary):
		t["riset"] = {}
	return t


static func beliung_maks(state: Dictionary) -> int:
	var t := tambang(state)
	var bonus := 5 if int((t["riset"] as Dictionary).get("gali4", 0)) > 0 else 0
	return BELIUNG_MAKS + bonus


## Isi ulang beliung dari waktu yang lewat (termasuk aplikasi ditutup).
static func segarkan_beliung(state: Dictionary, unix: int) -> int:
	var t := tambang(state)
	var maks := beliung_maks(state)
	var kini := clampi(int(t["beliung"]), 0, maks)
	var sejak := int(t["beliungT"])
	if sejak <= 0 or unix <= sejak:
		t["beliung"] = kini
		if sejak <= 0:
			t["beliungT"] = unix
		return kini
	if kini >= maks:
		t["beliung"] = maks
		t["beliungT"] = unix
		return maks
	var tambah := int((unix - sejak) / BELIUNG_ISI_DETIK)
	if tambah > 0:
		kini = mini(maks, kini + tambah)
		t["beliung"] = kini
		# Sisa waktu tidak hangus kecuali sudah penuh.
		t["beliungT"] = unix if kini >= maks else sejak + tambah * BELIUNG_ISI_DETIK
	return kini


static func _acak_koordinat(seed: int, x: int, y: int) -> int:
	# Hash deterministik seed+koordinat (tutup-buka tidak mengocok ulang).
	var h := seed ^ (x * 374761393) ^ (y * 668265263)
	h = (h ^ (h >> 13)) * 1274126177
	h = h ^ (h >> 16)
	return absi(h)


## Isi kotak: tanah/batu/bijih/kristal/permata/peti.
static func isi_kotak(state: Dictionary, x: int, y: int) -> String:
	var t := tambang(state)
	var r := _acak_koordinat(int(t["seed"]), x, y) % 1000
	var kristal := 50 if y >= 250 else 10
	if r < 30:
		return "peti"
	if r < 70:
		return "permata"
	if r < 70 + kristal:
		return "kristal"
	if r < 70 + kristal + 180:
		return "bijih"
	if r < 70 + kristal + 180 + 250:
		return "batu"
	return "tanah"


static func sudah_digali(state: Dictionary, x: int, y: int) -> bool:
	return bool((tambang(state)["digali"] as Dictionary).get("%d,%d" % [x, y], false))


static func _gali_satu(state: Dictionary, x: int, y: int, baris: Array) -> bool:
	var t := tambang(state)
	var kunci := "%d,%d" % [x, y]
	if bool((t["digali"] as Dictionary).get(kunci, false)):
		return false
	t["digali"][kunci] = true
	t["dalam"] = maxi(int(t["dalam"]), y)
	var isi := isi_kotak(state, x, y)
	var acak := _acak_koordinat(int(t["seed"]), x + 1000, y)
	match isi:
		"bijih":
			var n := int(round((2 + acak % 4) * (1.0 + y / 250.0)))
			t["bijih"] = int(t["bijih"]) + n
			baris.append("+%d Bijih" % n)
		"kristal":
			baris += Quest.beri(state, [{"jenis": "shard",
				"jumlah": 1 + acak % 3}])
		"permata":
			baris += Quest.beri(state, [{"jenis": "permata",
				"jumlah": 1 + acak % 2}])
		"peti":
			baris += Quest.beri(state, [{"jenis": "permata",
				"jumlah": 3 + acak % 6}])
			if acak % 3 == 0:
				t["bom"] = int(t["bom"]) + 1
				baris.append("+1 Bom")
		"batu":
			if acak % 4 == 0:
				t["bijih"] = int(t["bijih"]) + 1
				baris.append("+1 Bijih")
		_:
			pass
	return true


static func _cek_kedalaman(state: Dictionary, baris: Array) -> void:
	var t := tambang(state)
	var dalam := int(t["dalam"])
	# Hadiah tiap 100m, sekali per kelipatan.
	var kelipatan := int(dalam / 100) * 100
	if kelipatan > int(t["hadiah100"]):
		var kali := int((kelipatan - int(t["hadiah100"])) / 100)
		t["hadiah100"] = kelipatan
		baris += Quest.beri(state, [{"jenis": "permata", "jumlah": 4 * kali}])
		baris.append("Kedalaman %dm tercapai!" % kelipatan)
	# Peti besar sekali di 650m.
	if dalam >= 650 and not bool(t["peti650"]):
		t["peti650"] = true
		t["bom"] = int(t["bom"]) + 3
		t["bor"] = int(t["bor"]) + 1
		baris += Quest.beri(state, [
			{"jenis": "permata", "jumlah": 15},
			{"jenis": "shard", "jumlah": 20}])
		baris.append("Peti besar 650m: +3 Bom, +1 Bor")
	# Buang catatan galian jauh di atas agar save tidak membengkak.
	var batas := dalam - 50
	if batas > 0:
		var digali: Dictionary = t["digali"]
		for k in digali.keys():
			var y := int(str(k).split(",")[1])
			if y < batas:
				digali.erase(k)


## Gali dengan alat: beliung 1 kotak, bom 3x3, bor 1 kolom 5 kotak.
## y = kedalaman baris teratas grid yang terlihat + baris.
static func gali(state: Dictionary, x: int, y: int, alat: String,
		unix: int) -> Dictionary:
	if not terbuka(state):
		return Quest.hasil(false, "Tambang terbuka sesudah lolos Stage 3-10.")
	var t := tambang(state)
	segarkan_beliung(state, unix)
	if x < 0 or x >= LEBAR or y < 0:
		return Quest.hasil(false, "Kotak di luar grid tambang.")
	var kotak: Array = []
	match alat:
		"beliung":
			if int(t["beliung"]) < 1:
				return Quest.hasil(false,
					"Beliung habis — isi lagi 1 tiap 10 menit.")
			if sudah_digali(state, x, y):
				return Quest.hasil(false, "Kotak itu sudah digali.")
			t["beliung"] = int(t["beliung"]) - 1
			if int(t["beliungT"]) <= 0:
				t["beliungT"] = unix
			kotak = [[x, y]]
		"bom":
			if int(t["bom"]) < 1:
				return Quest.hasil(false, "Bom habis — tukar 20 bijih.")
			var ada_baru := false
			for dy0 in range(-1, 2):
				for dx0 in range(-1, 2):
					var xx0 := x + dx0
					var yy0 := y + dy0
					if xx0 >= 0 and xx0 < LEBAR and yy0 >= 0 \
							and not sudah_digali(state, xx0, yy0):
						ada_baru = true
			if not ada_baru:
				return Quest.hasil(false, "Area itu sudah bersih, bom tidak terpakai.")
			t["bom"] = int(t["bom"]) - 1
			for dy in range(-1, 2):
				for dx in range(-1, 2):
					var xx := x + dx
					var yy := y + dy
					if xx >= 0 and xx < LEBAR and yy >= 0:
						kotak.append([xx, yy])
		"bor":
			if int(t["bor"]) < 1:
				return Quest.hasil(false, "Bor habis — tukar 50 bijih.")
			var ada_baru_bor := false
			for dy0 in TINGGI:
				if not sudah_digali(state, x, y + dy0):
					ada_baru_bor = true
			if not ada_baru_bor:
				return Quest.hasil(false, "Kolom itu sudah bersih, bor tidak terpakai.")
			t["bor"] = int(t["bor"]) - 1
			for dy in TINGGI:
				kotak.append([x, y + dy])
		_:
			return Quest.hasil(false, "Alat tambang tidak dikenal.")
	t["alat"] = alat
	var baris: Array = []
	var tergali := 0
	for k in kotak:
		if _gali_satu(state, int(k[0]), int(k[1]), baris):
			tergali += 1
	_cek_kedalaman(state, baris)
	Quest.catat(state, "tambang", 1)
	if baris.is_empty():
		baris.append("Tanah kosong.")
	return Quest.hasil(true, "Menggali %d kotak (kedalaman %dm)." % [
		tergali, int(t["dalam"])], baris)


static func tukar_bijih(state: Dictionary, alat: String) -> Dictionary:
	var t := tambang(state)
	var harga := HARGA_BOM if alat == "bom" else HARGA_BOR if alat == "bor" else 0
	if harga == 0:
		return Quest.hasil(false, "Alat tidak dikenal.")
	if int(t["bijih"]) < harga:
		return Quest.hasil(false, "Bijih kurang (%d/%d)." % [int(t["bijih"]), harga])
	t["bijih"] = int(t["bijih"]) - harga
	t[alat] = int(t[alat]) + 1
	return Quest.hasil(true, "Dapat 1 %s." % alat.capitalize())


# ------------------------------------------------------------------- riset

static func riset_dari(kode: String) -> Dictionary:
	for r in RISET:
		if r["kode"] == kode:
			return r
	return {}


static func level_riset(state: Dictionary, kode: String) -> int:
	return int((tambang(state)["riset"] as Dictionary).get(kode, 0))


static func biaya_riset(kode: String, level: int) -> int:
	var r := riset_dari(kode)
	if r.is_empty():
		return 0
	return int(50 * pow(3, int(r["tingkat"]) - 1) * level)


static func waktu_riset(kode: String, level: int) -> int:
	var r := riset_dari(kode)
	if r.is_empty():
		return 0
	return int(600 * pow(3, int(r["tingkat"]) - 1) * level)


## Selesaikan riset yang waktunya sudah lewat (termasuk saat ditutup).
static func segarkan_riset(state: Dictionary, unix: int) -> Dictionary:
	var t := tambang(state)
	var jalan: Variant = t.get("risetJalan")
	if not (jalan is Dictionary) or jalan.is_empty():
		return Quest.hasil(false, "Tidak ada riset berjalan.")
	if unix < int(jalan.get("selesaiPada", 0)):
		return Quest.hasil(false, "Riset masih berjalan.")
	var kode := str(jalan.get("node", ""))
	t["riset"][kode] = mini(RISET_LEVEL_MAKS, level_riset(state, kode) + 1)
	t["risetJalan"] = null
	var r := riset_dari(kode)
	return Quest.hasil(true, "Riset selesai: %s Lv%d (%s)." % [
		r.get("nama", kode), level_riset(state, kode), r.get("efek", "")])


static func mulai_riset(state: Dictionary, kode: String, unix: int) -> Dictionary:
	segarkan_riset(state, unix)
	var t := tambang(state)
	var r := riset_dari(kode)
	if r.is_empty():
		return Quest.hasil(false, "Node riset tidak dikenal.")
	if t.get("risetJalan") is Dictionary and not (t["risetJalan"] as Dictionary).is_empty():
		return Quest.hasil(false, "Satu riset saja yang jalan.")
	var level := level_riset(state, kode) + 1
	if level > RISET_LEVEL_MAKS:
		return Quest.hasil(false, "Riset %s sudah MAKS." % r["nama"])
	# Tingkat di atasnya butuh tingkat sebelumnya jalur sama Lv1.
	if int(r["tingkat"]) > 1:
		var sebelum := str(r["jalur"]).to_lower() + str(int(r["tingkat"]) - 1)
		if level_riset(state, sebelum) < 1:
			return Quest.hasil(false, "Riset tingkat sebelumnya dulu.")
	var biaya := biaya_riset(kode, level)
	if int(t["bijih"]) < biaya:
		return Quest.hasil(false, "Bijih kurang (%d/%d)." % [int(t["bijih"]), biaya])
	t["bijih"] = int(t["bijih"]) - biaya
	t["risetJalan"] = {"node": kode, "level": level, "biaya": biaya,
		"selesaiPada": unix + waktu_riset(kode, level)}
	return Quest.hasil(true, "Riset %s Lv%d dimulai." % [r["nama"], level])


static func percepat_riset(state: Dictionary, unix: int) -> Dictionary:
	var t := tambang(state)
	var jalan: Variant = t.get("risetJalan")
	if not (jalan is Dictionary) or jalan.is_empty():
		return Quest.hasil(false, "Tidak ada riset berjalan.")
	var sisa := maxi(0, int(jalan.get("selesaiPada", 0)) - unix)
	var biaya := int(ceil(sisa / 600.0)) # 1 permata / 10 menit sisa
	var a := Quest.idle(state)
	if int(a["permata"]) < biaya:
		return Quest.hasil(false, "Permata kurang (%d/%d)." % [int(a["permata"]), biaya])
	a["permata"] = int(a["permata"]) - biaya
	jalan["selesaiPada"] = unix
	var keluar := segarkan_riset(state, unix)
	keluar["pesan"] = "Dipercepat %d permata. " % biaya + str(keluar["pesan"])
	return keluar


static func reset_riset(state: Dictionary) -> Dictionary:
	var t := tambang(state)
	if (t["riset"] as Dictionary).is_empty() and t["risetJalan"] == null:
		return Quest.hasil(false, "Belum ada riset, tidak perlu reset.")
	var a := Quest.idle(state)
	if int(a["permata"]) < 10:
		return Quest.hasil(false, "Reset riset butuh 10 Permata Kabut.")
	var kembali := 0
	for kode in t["riset"]:
		for lv in range(1, int(t["riset"][kode]) + 1):
			kembali += biaya_riset(str(kode), lv)
	a["permata"] = int(a["permata"]) - 10
	t["bijih"] = int(t["bijih"]) + int(round(kembali * 0.8))
	t["riset"] = {}
	t["risetJalan"] = null
	return Quest.hasil(true, "Riset direset. Bijih kembali %d (80%%)." % [
		int(round(kembali * 0.8))])


## Ringkasan bonus riset untuk Kekuatan/UI.
static func bonus_riset(state: Dictionary) -> Dictionary:
	var bijih := 0.0
	var atk := 0.0
	var hp := 0.0
	var gold := 0.0
	for r in RISET:
		var lv := level_riset(state, str(r["kode"]))
		if lv <= 0:
			continue
		match str(r["kode"]):
			"gali1", "gali2": bijih += 10.0 * lv
			"tempur1", "tempur3": atk += 3.0 * lv
			"tempur2": hp += 3.0 * lv
			"tempur4": hp += 5.0 * lv; atk += 5.0 * lv
			"hasil1", "hasil2": gold += 5.0 * lv
			"hasil4": gold += 5.0 * lv; atk += 5.0 * lv
	return {"bijih_persen": bijih, "atk_persen": atk, "hp_persen": hp,
		"gold_persen": gold}
