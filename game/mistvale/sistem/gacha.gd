class_name MistvaleGacha
extends RefCounted
## Gacha Permata Kabut v11.1: 1x=8, 10x=72, peluang Exotic 0,8% ·
## Mythic 2,2% · Legendary 5,5% · Epic 10,5% · Rare 19% ·
## Uncommon 28% · Common 34%. Tiap 100 tarikan peluang digeser +1%.
## Tarikan ke-10 dijamin Rare+. Jaminan Epic: Epic+ pasti dalam
## 50 tarikan (pity gacha_sejak_epik, bar di menu Gacha).
## 16% hasil jadi slot ekstra terbuka.

const BIAYA_1 := 8
const BIAYA_10 := 72
const PELUANG_TEKS := "Peluang gacha: Exotic 0,8% · Mythic 2,2% · Legendary 5,5% · Epic 10,5% · Rare 19%"

var eko: MistvaleEkonomi
var equip: MistvaleEquip


func _init(ekonomi: MistvaleEkonomi, equip_sistem: MistvaleEquip) -> void:
	eko = ekonomi
	equip = equip_sistem


func roll() -> String:
	eko.s.gacha_tarik = int(eko.s.gacha_tarik) + 1
	eko.s["gacha_sejak_epik"] = int(eko.s.get("gacha_sejak_epik", 0)) + 1
	var hasil := _roll_peluang()
	if int(eko.s["gacha_sejak_epik"]) >= 50 \
			and MistvaleEquip.GRADE[hasil].tingkat < 3:
		hasil = "epik"
	if MistvaleEquip.GRADE[hasil].tingkat >= 3:
		eko.s["gacha_sejak_epik"] = 0
	return hasil


func _roll_peluang() -> String:
	var r := maxf(0.0, eko.rng.randf() - floorf(eko.s.gacha_tarik / 100.0) * 0.01)
	if r < 0.008: return "eksotik"
	if r < 0.03: return "mitik"
	if r < 0.085: return "legendaris"
	if r < 0.19: return "epik"
	if r < 0.38: return "langka"
	if r < 0.66: return "bagus"
	return "biasa"


## Tarik equip n (1 atau 10). Kembali {ok, alasan, hasil:[barang/slot]}.
## Hasil slot ekstra: {nama, langka, tier, jenis: kode slot, ekstra: true}.
func tarik_equip(n: int) -> Dictionary:
	var biaya := BIAYA_10 if n == 10 else BIAYA_1
	if int(eko.s.permata) < biaya:
		return {"ok": false, "hasil": [],
			"alasan": "Permata Kabut kurang (%d/%d) — boss stage baru memberi permata" % [eko.s.permata, biaya]}
	if eko.s.tas.size() + n > MistvaleEquip.TAS_MAKS:
		return {"ok": false, "hasil": [],
			"alasan": "Tas hampir penuh — gabung atau jual perlengkapan dulu di tab Equip"}
	eko.s.permata = int(eko.s.permata) - biaya
	var hasil := []
	for i in n:
		var langka := roll()
		if n == 10 and i == 9 and MistvaleEquip.GRADE[langka].tingkat < 2:
			var ada_rare := false
			for b in hasil:
				if MistvaleEquip.GRADE[b.langka].tingkat >= 2:
					ada_rare = true
			if not ada_rare:
				langka = "langka"
		hasil.append(_satu_equip(langka))
	hasil.sort_custom(func(a, b):
		return MistvaleEquip.GRADE[b.langka].tingkat > MistvaleEquip.GRADE[a.langka].tingkat)
	return {"ok": true, "alasan": "", "hasil": hasil}


func _satu_equip(langka: String) -> Dictionary:
	var slot_buka := MistvaleEquip.SLOT_EKSTRA.filter(
		func(sl): return int(eko.s.tertinggi) >= sl.buka)
	if not slot_buka.is_empty() and eko.rng.randf() < 0.16:
		var slot: Dictionary = slot_buka[eko.rng.randi_range(0, slot_buka.size() - 1)]
		var tingkat: int = MistvaleEquip.GRADE[langka].tingkat
		var m: Dictionary = eko.s.slot_ekstra.get(slot.kode, {})
		if m.is_empty():
			m = {"tingkat": tingkat,
				"tier": MistvaleEquip.tingkat_barang(int(eko.s.stage), eko.rng),
				"salinan": 0, "varian": eko.rng.randi_range(0, 7),
				"set": MistvaleEquip.SETS[eko.rng.randi_range(0, 4)].kode}
			eko.s.slot_ekstra[slot.kode] = m
		elif tingkat > m.tingkat:
			m.tingkat = tingkat
			m.salinan += 1
		else:
			m.salinan += 1
		return {"nama": slot.varian[m.varian], "langka": langka, "tier": m.tier,
			"jenis": slot.kode, "ekstra": true, "set": m.set}
	var b := equip.buat_barang(
		MistvaleEquip.tingkat_barang(int(eko.s.stage), eko.rng), {"langka": langka})
	equip.masuk_tas(b)
	return b


## Peti 3 tarikan 1 dijamin Rare+ (shop). tarik: Callable(langka)->String teks.
func peti_tiga(tarik: Callable) -> String:
	var langka := [roll(), roll(), roll()]
	var ada_rare := false
	for k in langka:
		if MistvaleEquip.GRADE[k].tingkat >= 2:
			ada_rare = true
	if not ada_rare:
		langka[2] = "langka"
	var teks := []
	for k in langka:
		teks.append(tarik.call(k))
	return " · ".join(teks)


func teks_equip_gacha(langka: String) -> String:
	var b := equip.buat_barang(
		MistvaleEquip.tingkat_barang(int(eko.s.stage), eko.rng), {"langka": langka})
	var masuk := equip.masuk_tas(b)
	if not masuk:
		if not (eko.s.get("antrean") is Array):
			eko.s["antrean"] = []
		(eko.s["antrean"] as Array).append(b)
	return "%s %s%s · set %s" % [MistvaleEquip.GRADE[b.langka].nama, b.nama,
		"" if masuk else " (antrean hadiah)", _nama_set(b.set)]


static func _nama_set(kode: String) -> String:
	for st in MistvaleEquip.SETS:
		if st.kode == kode:
			return st.nama
	return kode
