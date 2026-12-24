class_name MistvaleEvent
extends RefCounted
## Event musiman lokal Mistvale (tanpa server, tanpa PvP/uang/iklan).
## Tema berganti per bulan dari tanggal HP; token event + pass gratis
## satu jalur + toko event, semua dari bermain. State di idle.event
## (field tak dikenal dipertahankan save_game.gd, jadi aman di ARUNIKA1).

const TEMA := [
	{"nama": "Kabut Salju", "token": "Kepingan Salju", "gelar": "Penjaga Salju"},
	{"nama": "Festival Lentera", "token": "Lentera Kecil", "gelar": "Pembawa Lentera"},
	{"nama": "Bunga Angin", "token": "Kelopak Angin", "gelar": "Penari Kelopak"},
	{"nama": "Hujan Danau", "token": "Tetes Danau", "gelar": "Sahabat Danau"},
	{"nama": "Panen Hijau", "token": "Daun Panen", "gelar": "Penjaga Ladang"},
	{"nama": "Malam Kunang", "token": "Cahaya Kunang", "gelar": "Penjaga Kunang"},
	{"nama": "Fajar Panjang", "token": "Sinar Fajar", "gelar": "Penyambut Fajar"},
	{"nama": "Bintang Jatuh", "token": "Serpih Bintang", "gelar": "Pemburu Bintang"},
	{"nama": "Panen Emas", "token": "Biji Emas", "gelar": "Tuan Panen"},
	{"nama": "Kabut Ungu", "token": "Bola Kabut", "gelar": "Penjelajah Kabut"},
	{"nama": "Rimba Dingin", "token": "Ranting Rimba", "gelar": "Penjaga Rimba"},
	{"nama": "Salju Lentera", "token": "Lentera Salju", "gelar": "Bintang Lentera"},
]

## Pass gratis 10 tingkat; poin dari bunuh monster + login harian event.
const PASS_POIN_PER_TINGKAT := 100
const PASS_MAKS := 10

## Toko event: harga token, stok per musim.
const TOKO := [
	{"id": "peti", "nama": "Peti Equip Event", "harga": 120, "stok": 3, "hadiah": {"bahan": 3}},
	{"id": "batu", "nama": "Batu Tempa x5", "harga": 60, "stok": 5, "hadiah": {"batuTempa": 5}},
	{"id": "kunci", "nama": "Kunci Kabut", "harga": 80, "stok": 3, "hadiah": {"kunci": 1}},
	{"id": "permata", "nama": "Permata Kabut x8", "harga": 200, "stok": 2, "hadiah": {"permata": 8}},
	{"id": "gelar", "nama": "Gelar Musim Ini", "harga": 300, "stok": 1, "hadiah": {"gelar": true}},
]


static func tema_bulan(bulan: int) -> Dictionary:
	return TEMA[clampi(bulan, 1, 12) - 1]


static func kunci_musim(tanggal: Dictionary) -> String:
	return "%04d-%02d" % [int(tanggal.get("year", 2026)), int(tanggal.get("month", 1))]


static func kunci_hari(tanggal: Dictionary) -> String:
	return "%s-%02d" % [kunci_musim(tanggal), int(tanggal.get("day", 1))]


## Pastikan idle.event ada & sesuai musim berjalan; musim berganti =
## token/poin/stok mulai baru (gelar lama tetap di state.gelar).
static func pastikan(state: Dictionary, tanggal: Dictionary) -> Dictionary:
	if not (state.get("idle") is Dictionary):
		state["idle"] = {}
	var idle: Dictionary = state["idle"]
	var musim := kunci_musim(tanggal)
	if not (idle.get("event") is Dictionary) or str(idle["event"].get("musim", "")) != musim:
		idle["event"] = {"musim": musim, "token": 0, "poin": 0,
				"passKlaim": 0, "bunuh": 0, "loginHari": "", "stok": {}}
	return idle["event"]


## Bunuh monster: +1 token tiap 5 bunuh, +1 poin pass tiap bunuh.
static func catat_bunuh(state: Dictionary, jumlah: int, tanggal: Dictionary) -> void:
	var ev := pastikan(state, tanggal)
	var sebelum := int(ev["bunuh"])
	ev["bunuh"] = sebelum + maxi(0, jumlah)
	ev["token"] = int(ev["token"]) + int(ev["bunuh"]) / 5 - sebelum / 5
	ev["poin"] = int(ev["poin"]) + maxi(0, jumlah)


## Login harian event: 20 token + 30 poin, sekali per hari.
static func klaim_login(state: Dictionary, tanggal: Dictionary) -> Dictionary:
	var ev := pastikan(state, tanggal)
	if str(ev["loginHari"]) == kunci_hari(tanggal):
		return {"ok": false, "pesan": "Hadiah login event hari ini sudah diambil."}
	ev["loginHari"] = kunci_hari(tanggal)
	ev["token"] = int(ev["token"]) + 20
	ev["poin"] = int(ev["poin"]) + 30
	return {"ok": true, "pesan": "+20 token event, +30 poin pass."}


static func tingkat_pass(ev: Dictionary) -> int:
	return mini(PASS_MAKS, int(ev.get("poin", 0)) / PASS_POIN_PER_TINGKAT)


## Hadiah pass per tingkat (gold berskala stage tertinggi).
static func hadiah_pass(tingkat: int, stage_tertinggi: int) -> Dictionary:
	var gold_dasar := int(300.0 * pow(1.14, maxi(0, stage_tertinggi - 1)))
	match tingkat:
		2, 5, 8:
			return {"permata": 4, "gold": gold_dasar}
		10:
			return {"permata": 8, "gold": gold_dasar * 3, "batuTempa": 10}
		_:
			return {"gold": gold_dasar * tingkat}


## Klaim semua tingkat pass yang terbuka. Hasil hadiah digabung.
static func klaim_pass(state: Dictionary, tanggal: Dictionary) -> Dictionary:
	var ev := pastikan(state, tanggal)
	var terbuka := tingkat_pass(ev)
	var sudah := int(ev["passKlaim"])
	if terbuka <= sudah:
		return {"ok": false, "pesan": "Belum ada tingkat pass baru. Poin %d/%d." % [
				int(ev["poin"]), (sudah + 1) * PASS_POIN_PER_TINGKAT]}
	var total := {}
	var stage := int(state["idle"].get("tertinggi", 1))
	for t in range(sudah + 1, terbuka + 1):
		var h := hadiah_pass(t, stage)
		for k in h:
			total[k] = int(total.get(k, 0)) + int(h[k])
	ev["passKlaim"] = terbuka
	return {"ok": true, "hadiah": total,
			"pesan": "Pass tingkat %d diklaim." % terbuka}


## Beli di toko event pakai token. Gelar memakai tema musim berjalan.
static func beli(state: Dictionary, id: String, tanggal: Dictionary) -> Dictionary:
	var ev := pastikan(state, tanggal)
	for item in TOKO:
		if str(item["id"]) != id:
			continue
		var stok: Dictionary = ev["stok"]
		var sisa := int(item["stok"]) - int(stok.get(id, 0))
		if sisa <= 0:
			return {"ok": false, "pesan": "Stok musim ini habis."}
		if int(ev["token"]) < int(item["harga"]):
			return {"ok": false, "pesan": "Token event kurang."}
		ev["token"] = int(ev["token"]) - int(item["harga"])
		stok[id] = int(stok.get(id, 0)) + 1
		var hadiah: Dictionary = (item["hadiah"] as Dictionary).duplicate()
		if hadiah.get("gelar"):
			hadiah = {"gelar": str(tema_bulan(int(tanggal.get("month", 1)))["gelar"])}
		return {"ok": true, "hadiah": hadiah, "pesan": "Membeli " + str(item["nama"]) + "."}
	return {"ok": false, "pesan": "Item tidak ada."}
