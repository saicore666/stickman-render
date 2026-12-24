extends SceneTree
## Uji trait Sifat Kabut + Berkah Kabut + Boss Mingguan. Jalankan:
## godot --headless --path . --script tests/test_trait_berkah_boss.gd

const TBB := preload("res://sistem/trait_berkah_boss.gd")
const Save := preload("res://scripts/save_game.gd")

var gagal := 0


func cek(nama: String, syarat: bool) -> void:
	print(("LULUS " if syarat else "GAGAL ") + nama)
	if not syarat:
		gagal += 1


func _init() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 42
	var state := Save.state_baru()
	state["idle"]["tertinggi"] = 30
	state["idle"]["stage"] = 30

	# --- Trait: 5 baris awal grade rendah, semua terbuka di stage 30.
	var baris := TBB.daftar_baris(state)
	cek("trait 5 baris", baris.size() == 5)
	cek("trait awal grade F/E", baris.all(func(b):
		return str(b["grade"]) in ["F", "E"]))
	cek("trait semua terbuka stage 30", baris.all(func(b): return bool(b["terbuka"])))

	# Baris terkunci stage rendah.
	var awal := Save.state_baru()
	cek("baris 5 terkunci stage 1", not TBB.baris_terbuka(awal, 4))
	cek("baris 1 terbuka stage 1", TBB.baris_terbuka(awal, 0))

	# Reroll butuh Titik Sifat; kunci menaikkan biaya dan baris aman.
	cek("reroll tanpa titik ditolak", not TBB.reroll(state, rng).get("ok"))
	TBB.beri_titik_sifat(state, 10)
	cek("biaya reroll dasar 1", TBB.biaya_reroll(state) == 1)
	TBB.toggle_kunci(state, 0)
	cek("biaya reroll 1 kunci = 3", TBB.biaya_reroll(state) == 3)
	var baris0_sebelum: Dictionary = (state["idle"]["sifat"]["baris"][0] as Dictionary).duplicate()
	var hasil_reroll := TBB.reroll(state, rng)
	cek("reroll ok", hasil_reroll.get("ok") == true)
	cek("titik berkurang 3", int(state["idle"]["titikSifat"]) == 7)
	cek("baris terkunci tidak berubah",
			state["idle"]["sifat"]["baris"][0] == baris0_sebelum)

	# Preset simpan/muat (muat bayar 1 titik).
	cek("simpan preset ok", TBB.simpan_preset(state, 1).get("ok") == true)
	var snapshot: Array = (state["idle"]["sifat"]["baris"] as Array).duplicate(true)
	TBB.toggle_kunci(state, 0)
	TBB.reroll(state, rng)
	cek("muat preset ok", TBB.muat_preset(state, 1).get("ok") == true)
	cek("preset kembali persis", state["idle"]["sifat"]["baris"] == snapshot)
	cek("muat preset kosong ditolak", not TBB.muat_preset(state, 2).get("ok"))

	# Sinergi: paksa 4 Api + 1 Kabut.
	for i in 5:
		state["idle"]["sifat"]["baris"][i] = {
			"stat": "atk", "elemen": "Api" if i < 4 else "Kabut",
			"grade": "C", "persen": 5.0, "kunci": false}
	var bonus := TBB.bonus_sifat(state)
	# 5 baris x5% ATK + sinergi Api x4 (4% x2) + pola 4+1 ATK 5% = 38%.
	cek("bonus ATK sinergi 38%", absf(float(bonus["atk"]) - 38.0) < 0.01)
	cek("bonus gold pola 4+1 5%", absf(float(bonus["gold"]) - 5.0) < 0.01)
	cek("sinergi terdaftar", TBB.daftar_sinergi(state).size() >= 2)

	# --- Berkah: energi dari quest, aktivasi, level permanen, habis.
	var sekarang := 1_800_000_000
	cek("berkah tanpa energi ditolak",
			not TBB.aktifkan_berkah(state, "gold", sekarang).get("ok"))
	TBB.beri_energi_berkah(state, 3)
	var aktif := TBB.aktifkan_berkah(state, "gold", sekarang)
	cek("berkah gold aktif", aktif.get("ok") == true)
	cek("berkah level naik 1", int(aktif["level"]) == 1)
	# dasar 10% + 1 level x1% = 11%.
	cek("berkah gold 11%", absf(float(aktif["persen"]) - 11.0) < 0.01)
	var efek := TBB.efek_berkah(state, sekarang + 60)
	cek("efek gold aktif", absf(float(efek["gold_persen"]) - 11.0) < 0.01)
	cek("efek habis sesudah 1 jam",
			float(TBB.efek_berkah(state, sekarang + 3601)["gold_persen"]) == 0.0)
	# Durasi menumpuk, kecepatan 2x tanpa level.
	TBB.aktifkan_berkah(state, "kecepatan", sekarang)
	cek("kecepatan 2x aktif",
			float(TBB.efek_berkah(state, sekarang)["kecepatan_pengali"]) == 2.0)
	cek("kecepatan tanpa level",
			int(state["idle"]["berkah"]["level"].get("kecepatan", 0)) == 0)
	# Cap level berkah.
	TBB.beri_energi_berkah(state, 9)
	for i in 25:
		TBB.beri_energi_berkah(state, 1)
		TBB.aktifkan_berkah(state, "atk", sekarang)
	cek("level berkah cap 20",
			int(state["idle"]["berkah"]["level"]["atk"]) == 20)
	cek("persen berkah atk cap 24%", TBB.persen_berkah(state, "atk") <= 24.0)

	# Pengali gabungan trait + berkah.
	var pengali := TBB.pengali_total(state, sekarang)
	cek("pengali damage > 1", float(pengali["damage"]) > 1.38)
	cek("pengali kecepatan 2", float(pengali["kecepatan"]) == 2.0)

	# --- Boss mingguan: rotasi, reset Senin, 3 percobaan/hari, hadiah.
	# 2026-12-21 hari Senin (WIB). Unix lokal Senin 00:00 = ?
	var senin := int(Time.get_unix_time_from_datetime_dict(
			{"year": 2026, "month": 12, "day": 21, "hour": 0,
			"minute": 0, "second": 0}))
	var minggu_senin := TBB.minggu_dari_unix(senin)
	cek("minggu sama Senin-Minggu",
			TBB.minggu_dari_unix(senin + 6 * 86400) == minggu_senin)
	cek("minggu naik Senin berikutnya",
			TBB.minggu_dari_unix(senin + 7 * 86400) == minggu_senin + 1)
	var info := TBB.info_boss(state, senin)
	cek("boss ada namanya", str(info["nama"]) != "")
	cek("percobaan awal 3", int(info["sisa_percobaan"]) == 3)
	var info_depan := TBB.info_boss(state, senin + 7 * 86400)
	cek("boss berganti minggu depan", str(info_depan["nama"]) != str(info["nama"]))

	# Serang: rekor tercatat, percobaan habis sesudah 3x sehari.
	TBB.info_boss(state, senin)  # kembali ke minggu ini (reset)
	var target := TBB.target_damage(state)
	var dps := target / 30.0  # damage ~target
	var serang := TBB.serang_boss(state, dps, senin, rng)
	cek("serang boss ok", serang.get("ok") == true)
	cek("rekor tercatat", float(serang["rekor"]) > target * 0.8)
	TBB.serang_boss(state, dps, senin, rng)
	TBB.serang_boss(state, dps, senin, rng)
	cek("percobaan ke-4 ditolak",
			not TBB.serang_boss(state, dps, senin, rng).get("ok"))
	cek("besok bisa lagi",
			TBB.serang_boss(state, dps, senin + 86400, rng).get("ok") == true)

	# Klaim tingkat: sekali per minggu, hadiah masuk state.
	var gold_sebelum := int(state["gold"])
	var klaim := TBB.klaim_tingkat(state, 0, senin + 86400)
	cek("klaim tingkat 1 ok", klaim.get("ok") == true)
	cek("gold hadiah masuk", int(state["gold"]) > gold_sebelum)
	cek("klaim dobel ditolak",
			not TBB.klaim_tingkat(state, 0, senin + 86400).get("ok"))
	cek("tingkat jauh belum siap ditolak",
			not TBB.klaim_tingkat(state, 4, senin + 86400).get("ok"))
	# Minggu baru: rekor + klaim reset.
	var info_baru := TBB.info_boss(state, senin + 7 * 86400)
	cek("rekor reset minggu baru", float(info_baru["rekor"]) == 0.0)

	# Save: field baru selamat bolak-balik kode ARUNIKA1.
	var kode := Save.buat_kode(state)
	var balik: Dictionary = Save.baca_kode(kode)
	cek("kode ARUNIKA1 ok", balik.get("ok") == true)
	if balik.get("ok"):
		var b: Dictionary = balik["state"]
		cek("sifat selamat di kode",
				(b["idle"]["sifat"]["baris"] as Array).size() == 5)
		cek("titik sifat selamat di kode",
				int(b["idle"]["titikSifat"]) == int(state["idle"]["titikSifat"]))
		cek("berkah selamat di kode",
				int(b["idle"]["berkah"]["level"]["atk"]) == 20)

	print("SELESAI gagal=", gagal)
	quit(1 if gagal > 0 else 0)
