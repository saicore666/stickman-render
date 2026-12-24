class_name MistvaleShop
extends RefCounted
## Shop gold + Permata Kabut v11.1 (desain-shop.md): harga gold dari
## stage tertinggi LULUS, stok harian, kunci/tiket shop maks 2/hari
## gabungan, convert gold->Permata maks 8/hari naik 10%, penawaran
## harian diskon 20/30/40%, refresh 3x (pertama gratis, lalu 2 Permata).
## Terbuka sesudah Stage 1-5 (tertinggi>=6). Tanpa uang asli.

const BARANG := [
	{"kode": "peti_equip_biasa", "sub": "peti", "nama": "Peti Equip Biasa", "kali": 1.5, "stok": 3,
		"ket": "1 equip grade drop boss, dijamin Uncommon"},
	{"kode": "peti_equip_kabut", "sub": "peti", "nama": "Peti Equip Kabut", "gem": 20, "stok": 2,
		"ket": "3 equip gacha, 1 dijamin Rare+"},
	{"kode": "peti_skill_kabut", "sub": "peti", "nama": "Peti Skill Kabut", "gem": 20, "stok": 2,
		"ket": "3 skill gacha, 1 dijamin Rare+"},
	{"kode": "peti_pet_kabut", "sub": "peti", "nama": "Peti Pet Kabut", "gem": 20, "stok": 2,
		"ket": "3 companion, 1 dijamin Rare+"},
	{"kode": "peti_bahan", "sub": "bahan", "nama": "Peti Bahan", "kali": 1.0, "stok": 3,
		"ket": "Batu Tempa 3–6, 30% bonus 2 Pecahan Kristal"},
	{"kode": "batu_gem", "sub": "bahan", "nama": "Batu Tempa ×10", "gem": 4, "stok": 3,
		"ket": "Tempa dan selaraskan set"},
	{"kode": "shard_gem", "sub": "bahan", "nama": "Pecahan Kristal ×10", "gem": 6, "stok": 3,
		"ket": "Level job"},
	{"kode": "beliung", "sub": "bahan", "nama": "Beliung ×5", "kali": 0.5, "stok": 2,
		"ket": "5 beliung Tambang Kabut · terbuka sesudah Stage 3-10"},
	{"kode": "kunci_gold", "sub": "bahan", "nama": "Kunci Kabut", "kali": 6.0, "stok": 1, "kunci": 1,
		"ket": "1 Kunci Kabut dungeon · shop maks 2 kunci/hari gabungan"},
	{"kode": "kunci_gem", "sub": "bahan", "nama": "Kunci Kabut (Permata)", "gem": 4, "stok": 2, "kunci": 1,
		"ket": "1 Kunci Kabut · shop maks 2 kunci/hari gabungan"},
	{"kode": "tiket_gold", "sub": "bahan", "nama": "Tiket Putar", "kali": 4.0, "stok": 1, "tiket": 1,
		"ket": "1 Tiket Putar Roda Kabut · shop maks 2 tiket/hari gabungan"},
	{"kode": "tiket_gem", "sub": "bahan", "nama": "Tiket Putar (Permata)", "gem": 3, "stok": 2, "tiket": 1,
		"ket": "1 Tiket Putar · shop maks 2 tiket/hari gabungan"},
	{"kode": "loadout_tambahan", "sub": "bahan", "nama": "Slot Loadout Tambahan", "gem": 24, "stok": 1,
		"ket": "Preset keempat BEBAS, permanen, sekali beli"},
]
const PAKET := [
	{"kode": "paket_penjelajah", "nama": "Paket Penjelajah", "kali": 3.0, "gem": 4,
		"kunci": 1, "tiket": 1, "ket": "Kunci Kabut 1 + Tiket Putar 1 + Batu Tempa 5"},
	{"kode": "paket_penambang", "nama": "Paket Penambang", "kali": 2.0, "gem": 3,
		"ket": "Beliung ×10 + Pecahan Kristal 5"},
	{"kode": "paket_teman", "nama": "Paket Teman", "kali": 4.0, "gem": 6,
		"ket": "1 companion dijamin Uncommon + Batu Tempa 5"},
]

var eko: MistvaleEkonomi
var equip: MistvaleEquip
var gacha: MistvaleGacha
## Diisi sistem skill/teman: Callable(langka)->String. Bila kosong,
## hasil peti skill/pet dikembalikan sebagai daftar grade di hasil beli.
var tarik_skill: Callable
var tarik_teman: Callable


func _init(ekonomi: MistvaleEkonomi, equip_sistem: MistvaleEquip, gacha_sistem: MistvaleGacha) -> void:
	eko = ekonomi
	equip = equip_sistem
	gacha = gacha_sistem


func terbuka() -> bool:
	return int(eko.s.tertinggi) >= 6


func stage_lulus() -> int:
	return maxi(1, int(eko.s.tertinggi) - 1)


func gold_stage() -> float:
	return 300.0 * pow(1.14, stage_lulus() - 1)


static func bulat_rapi(n: float) -> float:
	if n < 100.0:
		return roundf(n)
	var p := pow(10.0, floorf(log(n) / log(10.0)) - 1.0)
	return roundf(n / p) * p


static func tanggal_kini() -> String:
	var t := Time.get_date_dict_from_system()
	return "%04d-%02d-%02d" % [t.year, t.month, t.day]


func _shop_baru() -> Dictionary:
	return {"tanggal": "", "stok": {}, "kunci_hari_ini": 0, "tiket_hari_ini": 0,
		"refresh_hari_ini": 0, "tukar_hari_ini": 0, "penawaran": [], "diskon": {},
		"loadout_tambahan": 0}


## Reset harian; tanggal mundur tidak mengembalikan jatah.
func segarkan_hari(tanggal: String = "") -> Dictionary:
	if tanggal == "":
		tanggal = tanggal_kini()
	if eko.s.shop.is_empty() or not eko.s.shop.has("tanggal") \
			or not eko.s.shop.has("penawaran"):
		# Save lama (WebView) format shop-nya beda: mulai segar,
		# jangan error-kan tab Shop jadi kosong.
		var tambahan_lama: int = int(eko.s.shop.get("loadout_tambahan", 0))
		eko.s.shop = _shop_baru()
		eko.s.shop.loadout_tambahan = tambahan_lama
	var sh: Dictionary = eko.s.shop
	# Format shop WebView (camelCase/tanpa kunci Godot) tidak boleh crash:
	# lengkapi kunci yang hilang dengan default.
	for kunci in _shop_baru():
		if not sh.has(kunci):
			sh[kunci] = _shop_baru()[kunci]
	if not (sh.stok is Dictionary):
		sh.stok = {}
	if not (sh.diskon is Dictionary):
		sh.diskon = {}
	if not (sh.penawaran is Array):
		sh.penawaran = []
	if sh.tanggal != tanggal and tanggal > str(sh.tanggal):
		var tambahan: int = sh.get("loadout_tambahan", 0)
		eko.s.shop = _shop_baru()
		sh = eko.s.shop
		sh.tanggal = tanggal
		sh.loadout_tambahan = tambahan
		_buat_penawaran()
	if sh.penawaran.is_empty():
		_buat_penawaran()
	return sh


static func _hash_teks(t: String) -> int:
	var h := 2166136261
	for i in t.length():
		h = (h ^ t.unicode_at(i)) & 0xFFFFFFFF
		h = int(h * 16777619) & 0xFFFFFFFF
	return h


func _buat_penawaran() -> void:
	var sh: Dictionary = eko.s.shop
	var calon := BARANG.filter(func(x): return x.kode != "loadout_tambahan")
	var benih := _hash_teks("%s|%d|%d" % [sh.tanggal, int((stage_lulus() - 1) / 10), sh.refresh_hari_ini])
	var pilih := []
	for i in 2:
		if calon.is_empty():
			break
		benih = int(benih * 1664525 + 1013904223) & 0xFFFFFFFF
		pilih.append(calon.pop_at(benih % calon.size()).kode)
	sh.penawaran = pilih
	sh.diskon = {}
	for kode in pilih:
		sh.diskon[kode] = [20, 30, 40][_hash_teks(kode + sh.tanggal + str(sh.refresh_hari_ini)) % 3]


func paket_hari_ini(tanggal: String = "") -> Dictionary:
	if tanggal == "":
		tanggal = tanggal_kini()
	return PAKET[_hash_teks(tanggal) % PAKET.size()]


func harga(x: Dictionary, diskon: int = 0) -> Dictionary:
	var h := {"gold": bulat_rapi(gold_stage() * x.kali) if x.has("kali") else 0.0,
		"gem": int(x.get("gem", 0))}
	if diskon > 0:
		if h.gold > 0:
			h.gold = bulat_rapi(h.gold * (1.0 - diskon / 100.0))
		if h.gem > 0:
			h.gem = maxi(1, int(roundf(h.gem * (1.0 - diskon / 100.0))))
	return h


func _tak_bisa(x: Dictionary) -> String:
	match x.kode:
		"peti_equip_biasa":
			if eko.s.tas.size() >= MistvaleEquip.TAS_MAKS:
				return "Tas penuh — gabung/jual/klaim antrean dulu di tab Equip"
		"peti_equip_kabut":
			if eko.s.tas.size() + 3 > MistvaleEquip.TAS_MAKS:
				return "Tas hampir penuh — butuh 3 slot kosong untuk peti ini"
		"beliung":
			if int(eko.s.tertinggi) < 31:
				return "Lolos Stage 3-10 dulu"
			if int(eko.s.beliung) >= int(eko.s.beliung_maks):
				return "Beliung penuh"
		"kunci_gold", "kunci_gem", "paket_penjelajah":
			if int(eko.s.kunci) >= 9:
				return "Kunci penuh 9/9"
			if x.kode == "paket_penjelajah" and int(eko.s.tiket) >= 9:
				return "Tiket penuh 9/9"
		"tiket_gold", "tiket_gem":
			if int(eko.s.tiket) >= 9:
				return "Tiket penuh 9/9"
		"paket_penambang":
			if int(eko.s.beliung) >= int(eko.s.beliung_maks):
				return "Beliung penuh"
		"loadout_tambahan":
			if eko.s.shop.get("loadout_tambahan", 0):
				return "Sudah dimiliki"
	return ""


## Beli barang/paket. Kembali {ok, alasan, hasil:String, grade_skill:[], grade_teman:[]}.
func beli(x: Dictionary, diskon: int = 0) -> Dictionary:
	var sh := segarkan_hari()
	if not terbuka():
		return {"ok": false, "alasan": "Shop terkunci — lolos Stage 1-5 dulu", "hasil": ""}
	var stok: int = x.get("stok", 1)
	var sudah: int = sh.stok.get(x.kode, 0)
	var h := harga(x, diskon)
	var alasan := ""
	if sudah >= stok:
		alasan = "Stok hari ini habis"
	elif _tak_bisa(x) != "":
		alasan = _tak_bisa(x)
	elif x.get("kunci", 0) and sh.kunci_hari_ini + x.kunci > 2:
		alasan = "Kunci shop hari ini sudah 2/2"
	elif x.get("tiket", 0) and sh.tiket_hari_ini + x.tiket > 2:
		alasan = "Tiket shop hari ini sudah 2/2"
	elif float(eko.s.gold) < h.gold:
		alasan = "Kurang %s gold" % MistvaleEkonomi.fmt(h.gold - float(eko.s.gold))
	elif int(eko.s.permata) < h.gem:
		alasan = "Kurang %d Permata" % (h.gem - int(eko.s.permata))
	if alasan != "":
		return {"ok": false, "alasan": alasan, "hasil": ""}
	eko.s.gold = float(eko.s.gold) - h.gold
	eko.s.permata = int(eko.s.permata) - h.gem
	sh.stok[x.kode] = sudah + 1
	if x.get("kunci", 0):
		sh.kunci_hari_ini += x.kunci
	if x.get("tiket", 0):
		sh.tiket_hari_ini += x.tiket
	var r := _beri(x)
	r.ok = true
	r.alasan = ""
	return r


func _beri(x: Dictionary) -> Dictionary:
	var r := {"hasil": "", "grade_skill": [], "grade_teman": []}
	match x.kode:
		"peti_equip_biasa":
			var k := equip.kelangkaan_drop(true)
			if k == "biasa":
				k = "bagus"
			var b := equip.buat_barang(
				MistvaleEquip.tingkat_barang(int(eko.s.stage), eko.rng), {"langka": k})
			var masuk := equip.masuk_tas(b)
			if not masuk:
				if not (eko.s.get("antrean") is Array):
					eko.s["antrean"] = []
				(eko.s["antrean"] as Array).append(b)
			r.hasil = "%s %s%s" % [MistvaleEquip.GRADE[b.langka].nama, b.nama,
				"" if masuk else " (antrean hadiah)"]
		"peti_equip_kabut":
			r.hasil = gacha.peti_tiga(func(k): return gacha.teks_equip_gacha(k))
		"peti_skill_kabut":
			if tarik_skill.is_valid():
				r.hasil = gacha.peti_tiga(tarik_skill)
			else:
				r.hasil = gacha.peti_tiga(func(k):
					r.grade_skill.append(k)
					return MistvaleEquip.GRADE[k].nama + " skill")
		"peti_pet_kabut":
			if tarik_teman.is_valid():
				r.hasil = gacha.peti_tiga(tarik_teman)
			else:
				r.hasil = gacha.peti_tiga(func(k):
					r.grade_teman.append(k)
					return MistvaleEquip.GRADE[k].nama + " companion")
		"peti_bahan":
			var batu := 3 + eko.rng.randi_range(0, 3)
			eko.s.batu_tempa = int(eko.s.batu_tempa) + batu
			var bonus := eko.rng.randf() < 0.3
			if bonus:
				eko.s.shard = int(eko.s.shard) + 2
			r.hasil = "+%d Batu Tempa%s" % [batu, " · +2 Pecahan Kristal" if bonus else ""]
		"batu_gem":
			eko.s.batu_tempa = int(eko.s.batu_tempa) + 10
			r.hasil = "+10 Batu Tempa"
		"shard_gem":
			eko.s.shard = int(eko.s.shard) + 10
			r.hasil = "+10 Pecahan Kristal"
		"beliung":
			eko.s.beliung = mini(int(eko.s.beliung_maks), int(eko.s.beliung) + 5)
			r.hasil = "Beliung %d/%d" % [eko.s.beliung, eko.s.beliung_maks]
		"kunci_gold", "kunci_gem":
			eko.s.kunci = mini(9, int(eko.s.kunci) + 1)
			r.hasil = "+1 Kunci Kabut"
		"tiket_gold", "tiket_gem":
			eko.s.tiket = mini(9, int(eko.s.tiket) + 1)
			r.hasil = "+1 Tiket Putar"
		"loadout_tambahan":
			eko.s.shop.loadout_tambahan = 1
			r.hasil = "Preset BEBAS terbuka di tab Equip"
		"paket_penjelajah":
			eko.s.kunci = mini(9, int(eko.s.kunci) + 1)
			eko.s.tiket = mini(9, int(eko.s.tiket) + 1)
			eko.s.batu_tempa = int(eko.s.batu_tempa) + 5
			r.hasil = "+1 Kunci · +1 Tiket · +5 Batu Tempa"
		"paket_penambang":
			eko.s.beliung = mini(int(eko.s.beliung_maks), int(eko.s.beliung) + 10)
			eko.s.shard = int(eko.s.shard) + 5
			r.hasil = "Beliung %d/%d · +5 Pecahan Kristal" % [eko.s.beliung, eko.s.beliung_maks]
		"paket_teman":
			var k := gacha.roll()
			if k == "biasa":
				k = "bagus"
			eko.s.batu_tempa = int(eko.s.batu_tempa) + 5
			if tarik_teman.is_valid():
				r.hasil = tarik_teman.call(k) + " · +5 Batu Tempa"
			else:
				r.grade_teman.append(k)
				r.hasil = "%s companion · +5 Batu Tempa" % MistvaleEquip.GRADE[k].nama
	return r


## Refresh penawaran: 3x/hari, pertama gratis, berikutnya 2 Permata.
func refresh_penawaran() -> String:
	var sh := segarkan_hari()
	if sh.refresh_hari_ini >= 3:
		return "Refresh hari ini habis (3/3)"
	if sh.refresh_hari_ini > 0:
		if int(eko.s.permata) < 2:
			return "Kurang %d Permata" % (2 - int(eko.s.permata))
		eko.s.permata = int(eko.s.permata) - 2
	sh.refresh_hari_ini += 1
	_buat_penawaran()
	return ""


# --- convert gold -> Permata (maks 8/hari, harga naik 10% tiap kali) ---

func harga_tukar_ke(i: int) -> float:
	return bulat_rapi(2.0 * gold_stage() * pow(1.1, i))


func harga_tukar_total(n: int) -> float:
	var sh := segarkan_hari()
	var total := 0.0
	for i in n:
		total += harga_tukar_ke(sh.tukar_hari_ini + i)
	return total


func sisa_tukar() -> int:
	return maxi(0, 8 - int(segarkan_hari().tukar_hari_ini))


## Tukar n Permata. Kembali "" sukses / alasan gagal.
func tukar_gold(n: int) -> String:
	var sh := segarkan_hari()
	if not terbuka():
		return "Shop terkunci — lolos Stage 1-5 dulu"
	if n <= 0 or n > sisa_tukar():
		return "Maks tukar hari ini %d Permata" % sisa_tukar()
	var total := harga_tukar_total(n)
	if float(eko.s.gold) < total:
		return "Kurang %s gold" % MistvaleEkonomi.fmt(total - float(eko.s.gold))
	eko.s.gold = float(eko.s.gold) - total
	eko.s.permata = int(eko.s.permata) + n
	sh.tukar_hari_ini += n
	return ""
