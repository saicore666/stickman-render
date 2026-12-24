class_name MistvaleEquip
extends RefCounted
## Equip v11.1: grade Common-Exotic, tier 1-4, set 2/4/6, fuse 5,
## Owned Effect 12% (30 terkuat), slot ekstra kalung/anting/mainan,
## loadout PUSH/FARM/BOSS (+BEBAS dari shop). Angka dari
## mistvale-v11.1.html (T3_LANGKA/T3_TIER/t3BuatBarang/SET_EQUIP).

const URUT := ["biasa", "bagus", "langka", "epik", "legendaris", "mitik", "eksotik"]
const GRADE := {
	"biasa": {"nama": "Common", "mult": 1.0, "harga": 1.0, "warna": Color("#f2f2f2"), "tingkat": 0},
	"bagus": {"nama": "Uncommon", "mult": 1.15, "harga": 1.5, "warna": Color("#7ee08a"), "tingkat": 1},
	"langka": {"nama": "Rare", "mult": 1.3, "harga": 2.5, "warna": Color("#64b5f6"), "tingkat": 2},
	"epik": {"nama": "Epic", "mult": 1.5, "harga": 5.0, "warna": Color("#ce7de8"), "tingkat": 3},
	"legendaris": {"nama": "Legendary", "mult": 1.78, "harga": 9.0, "warna": Color("#ffa726"), "tingkat": 4},
	"mitik": {"nama": "Mythic", "mult": 2.1, "harga": 16.0, "warna": Color("#ff5252"), "tingkat": 5},
	"eksotik": {"nama": "Exotic", "mult": 2.5, "harga": 28.0, "warna": Color("#ffd54f"), "tingkat": 6},
}
const TIER := {
	1: {"atk": 4, "def": 2, "poin": 2, "harga": 60, "hp": 5},
	2: {"atk": 9, "def": 4, "poin": 4, "harga": 140, "hp": 10},
	3: {"atk": 13, "def": 8, "poin": 7, "harga": 320, "hp": 15},
	4: {"atk": 18, "def": 11, "poin": 10, "harga": 600, "hp": 20},
}
const SETS := [
	{"kode": "fajar", "nama": "Fajar", "warna": Color("#ffb74d"),
		"bonus": [{"n": 2, "stat": {"atk": 8}}, {"n": 4, "stat": {"atk": 12, "spd": 6}},
			{"n": 6, "stat": {"atk": 20, "boss": 15}}]},
	{"kode": "danau", "nama": "Danau", "warna": Color("#4fc3f7"),
		"bonus": [{"n": 2, "stat": {"gold": 12}}, {"n": 4, "stat": {"gold": 18, "exp": 12}},
			{"n": 6, "stat": {"gold": 30, "drop": 1.5}}]},
	{"kode": "kabut", "nama": "Kabut", "warna": Color("#b39ddb"),
		"bonus": [{"n": 2, "stat": {"skill": 12}}, {"n": 4, "stat": {"skill": 12, "cd": 8}},
			{"n": 6, "stat": {"skill": 25, "cd": 10}}]},
	{"kode": "naga", "nama": "Naga", "warna": Color("#ff7043"),
		"bonus": [{"n": 2, "stat": {"hp": 12}}, {"n": 4, "stat": {"hp": 18, "regen": 20}},
			{"n": 6, "stat": {"boss": 25, "atk": 12}}]},
	{"kode": "bintang", "nama": "Bintang", "warna": Color("#ffd54f"),
		"bonus": [{"n": 2, "stat": {"krit": 4}}, {"n": 4, "stat": {"krit_dmg": 30}},
			{"n": 6, "stat": {"krit": 6, "krit_dmg": 50, "double": 6}}]},
]
const SLOT_EKSTRA := [
	{"kode": "kalung", "nama": "Kalung", "buka": 20,
		"varian": ["Kalung Sungai Mistvale", "Kalung Kunang", "Kalung Lumut", "Kalung Embun",
			"Kalung Batu Kali", "Kalung Cermin Danau", "Kalung Pinus", "Kalung Kabut Pagi"]},
	{"kode": "anting", "nama": "Anting", "buka": 30,
		"varian": ["Anting Kabut", "Anting Kunang", "Anting Tetes Sungai", "Anting Daun Pinus",
			"Anting Kristal Lumut", "Anting Fajar", "Anting Badai", "Anting Cermin"]},
	{"kode": "mainan", "nama": "Mainan", "buka": 40,
		"varian": ["Mainan Slime Kayu", "Boneka Kodok", "Gasing Pinus", "Layangan Mini",
			"Kincir Sungai", "Boneka Serigala", "Bola Kunang", "Perahu Kulit Kayu"]},
]
const NAMA := {
	"pedang": [["Pedang Ranting", "Pedang Kayu Kertawangi", "Parang Kebun", "Pedang Daun"],
		["Pedang Besi", "Pedang Sungai", "Pedang Penjaga Desa", "Pedang Besi Pinus"],
		["Pedang Kabut", "Pedang Lumut", "Pedang Reruntuhan", "Pedang Angin Lembah"],
		["Pedang Baja Mistvale", "Pedang Cermin Danau", "Pedang Embun Pagi", "Pedang Penjaga Kabut"]],
	"busur": [["Busur Pinus", "Busur Ranting", "Busur Kebun", "Busur Daun Muda"],
		["Busur Lentur Besi", "Busur Sungai Timur", "Busur Pemburu Desa", "Busur Kulit Pinus"],
		["Busur Kabut", "Busur Kunang", "Busur Reruntuhan", "Busur Angin Hutan"],
		["Busur Baja Mistvale", "Busur Cermin Danau", "Busur Fajar", "Busur Penjaga Kabut"]],
	"tongkat": [["Tongkat Kayu", "Tongkat Ranting", "Tongkat Daun", "Tongkat Kebun"],
		["Tongkat Berukir", "Tongkat Sungai", "Tongkat Pinus Tua", "Tongkat Besi Ringan"],
		["Tongkat Kabut", "Tongkat Lumut", "Tongkat Kunang", "Tongkat Reruntuhan"],
		["Tongkat Baja Mistvale", "Tongkat Cermin Danau", "Tongkat Embun", "Tongkat Penjaga Kabut"]],
	"armor": [["Baju Petualang", "Baju Kain Desa", "Jubah Kebun", "Baju Daun Anyam"],
		["Armor Kulit", "Armor Penjaga Desa", "Baju Sungai", "Armor Kulit Pinus"],
		["Baju Rantai", "Armor Lumut", "Armor Reruntuhan", "Jubah Kabut"],
		["Armor Lumut Mistvale", "Armor Cermin Danau", "Armor Embun Pagi", "Armor Penjaga Kabut"]],
	"aksesori": [["Cincin Kayu", "Cincin Ranting", "Cincin Daun", "Cincin Batu Kali"],
		["Cincin Besi", "Cincin Sungai Timur", "Cincin Pinus", "Cincin Kuningan"],
		["Cincin Kabut", "Cincin Kunang", "Cincin Reruntuhan", "Cincin Lumut"],
		["Cincin Mistvale", "Cincin Cermin Danau", "Cincin Embun", "Cincin Penjaga Kabut"]],
}
const TAS_MAKS := 60

var eko: MistvaleEkonomi
var _id := 0


func _init(ekonomi: MistvaleEkonomi) -> void:
	eko = ekonomi


func _id_baru() -> String:
	_id += 1
	return "it_%s%s" % [String.num_int64(_id, 36), String.num_int64(eko.rng.randi_range(0, 999999), 36)]


static func tingkat_barang(stage: int, rng: RandomNumberGenerator) -> int:
	if stage < 12:
		return 2 if rng.randf() < 0.35 else 1
	if stage < 28:
		return 3 if rng.randf() < 0.45 else 2
	if stage < 45:
		return 4 if rng.randf() < 0.3 else 3
	return 4 if rng.randf() < 0.62 else 3


## Drop biasa/boss (t3Kelangkaan). sulit=boss.
func kelangkaan_drop(sulit: bool, min_langka: bool = false) -> String:
	var r := eko.rng.randf()
	var k: String
	if sulit:
		k = "eksotik" if r < 0.012 else "mitik" if r < 0.042 else "legendaris" if r < 0.12 \
			else "epik" if r < 0.26 else "langka" if r < 0.52 else "bagus" if r < 0.80 else "biasa"
	else:
		k = "eksotik" if r < 0.002 else "mitik" if r < 0.008 else "legendaris" if r < 0.025 \
			else "epik" if r < 0.07 else "langka" if r < 0.18 else "bagus" if r < 0.42 else "biasa"
	if min_langka and (k == "biasa" or k == "bagus"):
		k = "langka"
	return k


func buat_barang(tier: int, opt: Dictionary = {}) -> Dictionary:
	tier = clampi(tier, 1, 4)
	var langka: String = opt.get("langka", kelangkaan_drop(opt.get("sulit", false), opt.get("min_langka", false)))
	var L: Dictionary = GRADE[langka]
	var T: Dictionary = TIER[tier]
	var jenis: String = opt.get("jenis", "")
	if jenis == "":
		var r := eko.rng.randf()
		jenis = "senjata" if r < 0.40 else "armor" if r < 0.583 else "aksesori"
	var job := "semua"
	if jenis == "senjata":
		var saya: String = eko.s.job
		if opt.has("job"):
			job = opt.job
		elif eko.rng.randf() < 0.70:
			job = saya
		else:
			var lain := ["pedang", "busur", "tongkat"].filter(func(j): return j != saya)
			job = lain[eko.rng.randi_range(0, 1)]
	var kolam: Array = NAMA[job if jenis == "senjata" else jenis][tier - 1]
	var akhiran: String = ["", "", "", " Agung", " Legenda", " Mitis", " Emas Kabut"][int(L.tingkat)]
	var b := {
		"id": _id_baru(), "jenis": jenis, "job": job, "tier": tier,
		"langka": langka, "set": opt.get("set", SETS[eko.rng.randi_range(0, SETS.size() - 1)].kode),
		"kunci": false, "atk": 0, "def": 0, "hp": 0, "mp": 0, "krit": 0,
		"spd_a": 0, "spd_j": 0, "exp_b": 0,
		"harga": int(roundf(T.harga * L.harga)),
		"nama": kolam[eko.rng.randi_range(0, kolam.size() - 1)] + akhiran,
	}
	if jenis == "senjata":
		b.atk = int(roundf(T.atk * L.mult))
		if int(L.tingkat) >= 2:
			b.krit = int(L.tingkat) - 1 + eko.rng.randi_range(0, 1)
	elif jenis == "armor":
		b.def = int(roundf(T.def * L.mult))
		b.hp = int(T.hp)
		if int(L.tingkat) >= 2:
			b.hp += 8 * int(L.tingkat) + eko.rng.randi_range(0, 20)
	else:
		var poin := int(roundf(T.poin * L.mult))
		var utama: String = ["atk", "def", "hp", "mp", "krit"][eko.rng.randi_range(0, 4)]
		_isi(b, utama, poin)
		if int(L.tingkat) >= 2:
			var lain := ["atk", "def", "hp", "mp"].filter(func(x): return x != utama)
			_isi(b, lain[eko.rng.randi_range(0, lain.size() - 1)], maxi(1, int(roundf(poin * 0.4))))
			if int(L.tingkat) >= 4:
				_isi(b, lain[eko.rng.randi_range(0, lain.size() - 1)], maxi(1, int(roundf(poin * 0.3))))
	# stat acak tambahan per tingkat
	var jml: int = [0, 1, 2, 3, 3, 4, 4][int(L.tingkat)]
	if int(L.tingkat) == 1 and eko.rng.randf() < 0.2:
		jml = 0
	var kolam_bonus: Array = (["krit", "spd_a", "exp_b", "mp"] if jenis == "senjata"
		else ["hp", "mp", "spd_j", "exp_b"] if jenis == "armor"
		else ["krit", "spd_a", "spd_j", "exp_b", "hp", "mp"]).duplicate()
	var kuat: float = [0.5, 0.5, 0.75, 1.0, 1.35, 1.7, 2.1][int(L.tingkat)]
	for i in jml:
		if kolam_bonus.is_empty():
			break
		var st: String = kolam_bonus.pop_at(eko.rng.randi_range(0, kolam_bonus.size() - 1))
		match st:
			"krit": b.krit += _acak(1, 2, kuat)
			"spd_a": b.spd_a += _acak(2, 5, kuat)
			"spd_j": b.spd_j += _acak(2, 4, kuat)
			"exp_b": b.exp_b += _acak(3, 8, kuat)
			"hp": b.hp += _acak(8, 18, kuat)
			"mp": b.mp += _acak(4, 10, kuat)
	return b


func _isi(b: Dictionary, stat: String, p: int) -> void:
	match stat:
		"hp": b.hp += p * 5
		"mp": b.mp += p * 3
		"krit": b.krit += maxi(1, int(roundf(p / 2.0)))
		_: b[stat] += maxi(1, int(ceilf(p / 2.0)))


func _acak(a: int, b: int, kuat: float) -> int:
	return maxi(1, int(roundf((a + eko.rng.randf() * (b - a)) * kuat)))


static func skor(b: Dictionary) -> float:
	if b.is_empty():
		return 0.0
	return b.get("atk", 0) * 12.0 + b.get("def", 0) * 10.0 + b.get("hp", 0)


static func harga_jual(b: Dictionary) -> int:
	return maxi(5, int(floorf(b.get("harga", 60) * 0.25)))


## Masuk tas; false bila penuh (pemanggil masukkan antrean hadiah).
func masuk_tas(b: Dictionary) -> bool:
	if eko.s.tas.size() >= TAS_MAKS:
		return false
	eko.s.tas.append(b)
	return true


func pakai(b: Dictionary) -> bool:
	var idx: int = eko.s.tas.find(b)
	if idx < 0 or not eko.s.pakai.has(b.get("jenis", "")):
		return false
	var keluar: Dictionary = eko.s.pakai[b.jenis]
	eko.s.tas.remove_at(idx)
	if not keluar.is_empty():
		eko.s.tas.insert(mini(idx, eko.s.tas.size()), keluar)
	eko.s.pakai[b.jenis] = b
	return true


func pakai_terbaik() -> Array:
	var diganti := []
	for jenis in ["senjata", "armor", "aksesori"]:
		var calon := {}
		for b in eko.s.tas:
			if b is Dictionary and b.get("jenis", "") == jenis and (calon.is_empty() or skor(b) > skor(calon)):
				calon = b
		if not calon.is_empty() and skor(calon) > skor(eko.s.pakai[jenis]):
			if pakai(calon):
				diganti.append(calon.nama)
	return diganti


## Owned Effect: 12% ATK/HP dari 30 equip terkuat yang dimiliki.
func bonus_milik() -> Dictionary:
	# Tas dari save WebView bisa berisi barang format lama tanpa
	# kunci atk/hp/def — pakai .get agar tidak crash.
	var daftar: Array = []
	for b in eko.s.tas:
		if b is Dictionary:
			daftar.append(b)
	for k in ["senjata", "armor", "aksesori"]:
		var terpasang: Variant = eko.s.pakai.get(k, {})
		if terpasang is Dictionary and not terpasang.is_empty():
			daftar.append(terpasang)
	daftar.sort_custom(func(a, b): return skor(b) > skor(a))
	var atk := 0.0
	var hp := 0.0
	for b in daftar.slice(0, 30):
		atk += float(b.get("atk", 0)) * 0.12
		hp += (float(b.get("hp", 0)) + float(b.get("def", 0)) * 4.0) * 0.12
	return {"atk": roundf(atk), "hp": roundf(hp), "jumlah": daftar.size()}


func hitung_set() -> Dictionary:
	var n := {}
	for st in SETS:
		n[st.kode] = 0
	for k in ["senjata", "armor", "aksesori"]:
		var b: Variant = eko.s.pakai.get(k, {})
		if b is Dictionary and not b.is_empty() and n.has(b.get("set", "")):
			n[b["set"]] += 1
	for slot in SLOT_EKSTRA:
		var m: Dictionary = eko.s.slot_ekstra.get(slot.kode, {})
		if not m.is_empty() and n.has(m.get("set", "")):
			n[m["set"]] += 1
	return n


func bonus_set() -> Dictionary:
	var a := {}
	var n := hitung_set()
	for st in SETS:
		for bonus in st.bonus:
			if n[st.kode] >= bonus.n:
				for k in bonus.stat:
					a[k] = a.get(k, 0.0) + bonus.stat[k]
	return a


func bonus_slot_ekstra(kode: String) -> float:
	var m: Dictionary = eko.s.slot_ekstra.get(kode, {})
	if m.is_empty():
		return 0.0
	match kode:
		"kalung": return 4 + m.tingkat * 4 + m.tier * 2  # damage skill %
		"anting": return 8 + m.tingkat * 8 + m.tier * 2  # damage kritikal %
		_: return 5 + m.tingkat * 5 + m.tier * 2  # mainan: damage boss %


## Fuse semua: 5 sama (jenis+tier+grade, tidak terkunci) -> grade naik,
## set terbanyak menang. Slot ekstra salinan 5 -> tingkat naik.
## Kembali {total, terbaik} (terbaik Dictionary barang atau {}).
func fuse_semua() -> Dictionary:
	var total := 0
	var terbaik := {}
	for putaran in 12:
		var kelompok := {}
		for b in eko.s.tas:
			if b.kunci or GRADE[b.langka].tingkat >= 6:
				continue
			var kunci := "%s|%d|%s" % [b.jenis, b.tier, b.langka]
			if not kelompok.has(kunci):
				kelompok[kunci] = []
			kelompok[kunci].append(b)
		var ada := false
		for kunci in kelompok:
			var g: Array = kelompok[kunci]
			while g.size() >= 5:
				var bahan: Array = g.slice(0, 5)
				g = g.slice(5)
				var contoh: Dictionary = bahan[0]
				var hitung := {}
				var set_terbanyak: String = contoh.set
				for b in bahan:
					eko.s.tas.erase(b)
					hitung[b.set] = hitung.get(b.set, 0) + 1
					if hitung[b.set] > hitung[set_terbanyak]:
						set_terbanyak = b.set
				var berikut: String = URUT[GRADE[contoh.langka].tingkat + 1]
				var baru := buat_barang(contoh.tier,
					{"jenis": contoh.jenis, "job": contoh.job, "langka": berikut, "set": set_terbanyak})
				eko.s.tas.append(baru)
				total += 1
				ada = true
				if terbaik.is_empty() or GRADE[baru.langka].tingkat > GRADE[terbaik.langka].tingkat:
					terbaik = baru
		if not ada:
			break
	for slot in SLOT_EKSTRA:
		var m: Dictionary = eko.s.slot_ekstra.get(slot.kode, {})
		while not m.is_empty() and m.salinan >= 5 and m.tingkat < 6:
			m.salinan -= 5
			m.tingkat += 1
			total += 1
	return {"total": total, "terbaik": terbaik}


# --- loadout ---

const LOADOUT := [
	{"kode": "push", "nama": "PUSH", "ket": "Stage tertinggi"},
	{"kode": "farm", "nama": "FARM", "ket": "Gold dan drop"},
	{"kode": "boss", "nama": "BOSS", "ket": "Boss dan dungeon"},
]


func daftar_loadout() -> Array:
	var d := LOADOUT.duplicate()
	if eko.s.shop.get("loadout_tambahan", 0):
		d.append({"kode": "bebas", "nama": "BEBAS", "ket": "Preset tambahan"})
	return d


func simpan_loadout(kode: String, skill_pasang: Array = [], teman_pasang: Array = []) -> void:
	var e := {}
	for j in ["senjata", "armor", "aksesori"]:
		var b: Dictionary = eko.s.pakai[j]
		e[j] = b.get("id", "")
		if not b.is_empty():
			b.kunci = true
	eko.s.loadout[kode] = {"equip": e, "skill": skill_pasang.duplicate(),
		"teman": teman_pasang.duplicate()}
	eko.s.loadout_aktif = kode


## Kembali {diganti: [nama], lewat: [slot], skill, teman} atau {} bila tak ada.
func terapkan_loadout(kode: String) -> Dictionary:
	var L: Dictionary = eko.s.loadout.get(kode, {})
	if L.is_empty():
		return {}
	var diganti := []
	var lewat := []
	for j in ["senjata", "armor", "aksesori"]:
		var id: String = L.equip.get(j, "")
		if id == "" or eko.s.pakai[j].get("id", "") == id:
			continue
		var idx := -1
		for i in eko.s.tas.size():
			if eko.s.tas[i].id == id:
				idx = i
				break
		if idx < 0:
			lewat.append("cincin" if j == "aksesori" else j)
			continue
		var b: Dictionary = eko.s.tas[idx]
		if pakai(b):
			diganti.append(b.nama)
	eko.s.loadout_aktif = kode
	return {"diganti": diganti, "lewat": lewat,
		"skill": L.get("skill", []), "teman": L.get("teman", [])}
