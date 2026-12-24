extends SceneTree
## Uji event musiman + Menara Kabut. Jalankan:
## godot --headless --path . --script tests/test_event_tower.gd

const Save := preload("res://scripts/save_game.gd")
const Event := preload("res://sistem/event_musiman.gd")
const Tower := preload("res://sistem/tower.gd")

var gagal := 0


func cek(nama: String, syarat: bool) -> void:
	print(("LULUS " if syarat else "GAGAL ") + nama)
	if not syarat:
		gagal += 1


func _init() -> void:
	var tgl := {"year": 2026, "month": 12, "day": 21, "weekday": 1}
	var state := Save.state_baru()
	state["idle"]["tertinggi"] = 15
	state["idle"]["stage"] = 15

	# Event: tema Desember, bunuh -> token/poin, login sekali/hari.
	cek("tema desember", str(Event.tema_bulan(12)["nama"]) == "Salju Lentera")
	Event.catat_bunuh(state, 50, tgl)
	var ev: Dictionary = state["idle"]["event"]
	cek("50 bunuh = 10 token", int(ev["token"]) == 10)
	cek("50 bunuh = 50 poin", int(ev["poin"]) == 50)
	cek("login event ok", Event.klaim_login(state, tgl).get("ok") == true)
	cek("login kedua ditolak", Event.klaim_login(state, tgl).get("ok") == false)
	cek("token sesudah login 30", int(ev["token"]) == 30)

	# Pass: poin 80 belum tingkat 1; tambah bunuh sampai lewat 100.
	cek("pass belum terbuka", Event.klaim_pass(state, tgl).get("ok") == false)
	Event.catat_bunuh(state, 30, tgl)
	var pass1: Dictionary = Event.klaim_pass(state, tgl)
	cek("pass tingkat 1 klaim", pass1.get("ok") == true and int(pass1["hadiah"].get("gold", 0)) > 0)
	cek("pass klaim ulang ditolak", Event.klaim_pass(state, tgl).get("ok") == false)

	# Toko event: token kurang ditolak; cukup token berhasil + stok turun.
	cek("beli token kurang ditolak", Event.beli(state, "permata", tgl).get("ok") == false)
	ev["token"] = 500
	var beli: Dictionary = Event.beli(state, "gelar", tgl)
	cek("beli gelar ok", beli.get("ok") == true and str(beli["hadiah"].get("gelar", "")) == "Bintang Lentera")
	cek("gelar stok habis", Event.beli(state, "gelar", tgl).get("ok") == false)

	# Musim berganti: token/poin mulai baru.
	var jan := {"year": 2027, "month": 1, "day": 2, "weekday": 6}
	Event.pastikan(state, jan)
	cek("musim baru token 0", int(state["idle"]["event"]["token"]) == 0)

	# Tower: terkunci sebelum stage 10, kalah tidak menghukum, menang naik.
	var baru := Save.state_baru()
	cek("tower terkunci stage awal", Tower.tantang(baru, 99999.0, tgl, 0.5).get("ok") == false)
	cek("syarat lantai 10 boss > lantai 9",
			Tower.syarat_kekuatan(10) > Tower.syarat_kekuatan(9) * 1.8)
	var kalah: Dictionary = Tower.tantang(state, 10.0, tgl, 0.5)
	cek("kalah lantai 1", kalah.get("ok") == false and int(state["idle"]["tower"]["lantai"]) == 0)
	var menang: Dictionary = Tower.tantang(state, 99999.0, tgl, 0.5)
	cek("menang lantai 1 + hadiah", menang.get("ok") == true
			and int(menang["hadiah"].get("gold", 0)) > 0
			and int(state["idle"]["tower"]["lantai"]) == 1)
	var sweep1: Dictionary = Tower.sweep(state, tgl)
	cek("sweep ok", sweep1.get("ok") == true and int(sweep1["hadiah"]["gold"]) > 0)
	cek("sweep kedua ditolak", Tower.sweep(state, tgl).get("ok") == false)
	cek("job hari ini valid", Tower.job_hari_ini(tgl) in ["pedang", "busur", "tongkat"])

	# Save bolak-balik: idle.event + idle.tower tidak hilang.
	var balik: Dictionary = Save.baca_kode(Save.buat_kode(state))
	cek("kode bolak-balik ok", balik.get("ok") == true)
	if balik.get("ok"):
		var idle: Dictionary = balik["state"]["idle"]
		cek("event utuh di save", idle.has("event") and str(idle["event"].get("musim", "")) == "2027-01")
		cek("tower utuh di save", idle.has("tower") and int(idle["tower"].get("lantai", 0)) == 1)

	print("SELESAI gagal=", gagal)
	quit(1 if gagal > 0 else 0)
