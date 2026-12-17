# -*- coding: utf-8 -*-
"""OBE, curriculum and RPS-guideline rule checks. run() -> list of (rule, source, ok, detail)."""
from data import *


def bobot(m):
    return (m["weeks"][1] - m["weeks"][0] + 1) / 16 * 100


def run():
    R = []
    def chk(rule, src, ok, detail):
        R.append((rule, src, bool(ok), detail))
    for m in MODULES:
        m["bobot"] = bobot(m)
    crit = {c["id"]: (m, c) for m in MODULES for c in m["criteria"]}

    # ---- structure
    total = sum(m["weeks"][1] - m["weeks"][0] + 1 for m in MODULES)
    chk("Satu semester = 16 minggu, satu baris rencana per minggu", "Pedoman RPS 2.2.2 b(10); Kurikulum bag. 19",
        total == 16 and [w["wk"] for w in WEEKS] == list(range(1, 17)), f"{total} minggu modul; minggu rencana 1–{len(WEEKS)}")
    contiguous = MODULES[0]["weeks"][0] == 1 and all(MODULES[i]["weeks"][0] == MODULES[i-1]["weeks"][1] + 1 for i in range(1, len(MODULES)))
    chk("Modul berurutan tanpa celah", "Kurikulum bag. 19", contiguous, " → ".join(f"M{m['no']} mg {m['weeks'][0]}–{m['weeks'][1]}" for m in MODULES))
    chk("Jumlah modul = jumlah Sub-CPMK", "Kurikulum bag. 19 (h)", len(MODULES) == len({m['sub'] for m in MODULES}) == 4, "4 modul, 4 Sub-CPMK")
    chk("Bobot Sub-CPMK = minggu modul / 16 × 100%", "Kurikulum bag. 19 (j), bag. 21",
        round(sum(m["bobot"] for m in MODULES), 6) == 100, ", ".join(f"{m['task']} {m['bobot']:g}%" for m in MODULES))
    alp = [m for m in MODULES if m["task"] == "ALP"]
    chk("3 AFL + 1 ALP; ALP di akhir semester dengan bobot ≤ 25%", "Kurikulum bag. 21, Gambar 8",
        sum(m["task"].startswith("AFL") for m in MODULES) == 3 and len(alp) == 1 and alp[0]["weeks"][1] == 16 and alp[0]["bobot"] <= 25,
        f"ALP minggu {alp[0]['weeks'][1]}, {alp[0]['bobot']:g}%")
    chk("Minggu 1 memuat kesepakatan belajar (RPS dan rubrik)", "Kurikulum Gambar 8", "Kesepakatan" in WEEKS[0]["topik"], WEEKS[0]["topik"])

    # ---- CPL / indicators
    used_ind = {c["ind"] for _, c in crit.values()}
    chk("CPL di RPS = CPL yang dicentang kurikulum untuk MK ini", "Kurikulum hal. 90; CEdX", set(CPL) == CURRICULUM_CPL, f"{sorted(CPL)}")
    chk("Setiap CPL diukur sedikitnya oleh satu kriteria", "Indikator mutu 2 dan 9", {IND[i][0] for i in used_ind} == set(CPL), f"CPL terukur {sorted({IND[i][0] for i in used_ind})}")
    chk("Hanya indikator CEdX untuk MK ini yang dipakai, dan semuanya dipakai", "CEdX; indikator mutu 9",
        used_ind == set(IND), "dipakai: " + ", ".join(sorted(used_ind)))
    multi = {i: sorted({crit[k][0]['task'] for k in crit if crit[k][1]['ind'] == i}) for i in IND}
    chk("Setiap CPL diukur di lebih dari satu tugas (bukti ketercapaian berulang)", "Praktik OBE (triangulasi asesmen)",
        all(len({crit[k][0]['task'] for k in crit if IND[crit[k][1]['ind']][0] == p}) >= 2 for p in CPL),
        "; ".join(f"CPL {p}: " + ", ".join(sorted({crit[k][0]['task'] for k in crit if IND[crit[k][1]['ind']][0] == p})) for p in CPL))

    # ---- CPMK ↔ Sub-CPMK
    chk("Setiap bagian CPMK dicakup tepat satu Sub-CPMK", "Indikator mutu 3 dan 4", sorted(m["part"] for m in MODULES) == sorted(CPMK_PARTS),
        "; ".join(f"{CPMK_PARTS[m['part']]} → Sub-CPMK {m['no']}" for m in MODULES))
    chk("Kata kerja Sub-CPMK = kata kerja bagian CPMK; level Bloom sesuai kata kerja", "Indikator mutu 1 dan 4; Skill Level Evaluation",
        all(m["verb"] in CPMK_PARTS[m["part"]] and m["verb"] in m["sub"] for m in MODULES)
        and all({"menjelaskan": 2, "menganalisis": 4, "menerapkan": 3}[m["verb"]] == m["level"] for m in MODULES),
        ", ".join(f"{m['verb']}=C{m['level']}" for m in MODULES))
    chk("Level CPMK = level Sub-CPMK tertinggi dan ≥ analisis", "Kurikulum bag. 19 (a)",
        CPMK_LEVEL.startswith(str(max(m["level"] for m in MODULES))) and max(m["level"] for m in MODULES) >= 4, CPMK_LEVEL)
    chk("Sub-CPMK memuat unsur ABCD (mahasiswa, kata kerja, kondisi, derajat)", "Pedoman 2.2.3 b",
        all(m["sub"].startswith("Mahasiswa mampu") and "kasus" in m["sub"] and any(x in m["sub"] for x in ("melalui", "dengan", "pada")) for m in MODULES),
        "A: mahasiswa; B: kata kerja CPMK; C: kasus bisnis + Linux/simulator/VM; D: tepat, didukung data, teruji, tervalidasi")

    # ---- Sub-CPMK ↔ bahan kajian ↔ minggu
    cov = all(set(range(len(m["materi"]))) <= {i for w in WEEKS if w["mod"] == m["no"] and not w.get("assess") for i in w["mat"]} for m in MODULES)
    chk("Setiap materi Sub-CPMK diajarkan di minggu belajar modul itu", "Indikator mutu 7", cov,
        "; ".join(f"M{m['no']}: " + ", ".join(str(w['wk']) for w in WEEKS if w['mod'] == m['no'] and not w.get('assess')) for m in MODULES))
    inmod = all(m["weeks"][0] <= w["wk"] <= m["weeks"][1] for w in WEEKS for m in MODULES if m["no"] == w["mod"])
    chk("Setiap minggu berada dalam rentang modulnya", "Indikator mutu 6 dan 12", inmod, "minggu 1–16")

    # ---- activity ↔ criterion (constructive alignment)
    own = all(set(w["builds"]) <= {c["id"] for c in MODULES[w["mod"]-1]["criteria"]} for w in WEEKS)
    chk("Aktivitas tiap minggu hanya melatih kriteria Sub-CPMK modulnya", "Indikator mutu 6", own, "dicek untuk 16 minggu")
    practised = {k: [w["wk"] for w in WEEKS if k in w["builds"]] for k in crit}
    before = all(practised[k] and max(practised[k]) < crit[k][0]["weeks"][1] for k in crit)
    chk("Setiap kriteria rubrik dilatih sebelum minggu asesmen", "Constructive alignment; indikator mutu 6 dan 8", before,
        "; ".join(f"{crit[k][1]['nama']}: mg {','.join(map(str, v))}" for k, v in practised.items()))
    last = all(bool(w.get("assess")) == (w["wk"] == MODULES[w["mod"]-1]["weeks"][1]) for w in WEEKS)
    newtopic = all(not w.get("assess") or set(w["mat"]) <= {i for v in WEEKS if v["mod"] == w["mod"] and v["wk"] < w["wk"] for i in v["mat"]} for w in WEEKS)
    chk("Minggu asesmen = minggu terakhir modul dan tidak memperkenalkan materi baru", "Kurikulum Gambar 8; keadilan asesmen",
        last and newtopic, ", ".join(f"{m['task']} mg {m['weeks'][1]}" for m in MODULES))
    ci = {m["task"]: [w["wk"] for w in WEEKS if w["mod"] == m["no"] and any("Check-in" in a for a in w["sesi"])] for m in MODULES}
    chk("Setiap tugas punya check-in formatif sebelum minggu asesmen", "Kurikulum bag. 21 (AFL)", all(v and max(v) < MODULES[[m['task'] for m in MODULES].index(t)]["weeks"][1] for t, v in ci.items()),
        ", ".join(f"{t} mg {v[0]}" for t, v in ci.items() if v))

    # ---- CPMK and course description are the ground truth for content
    KEY = {"P1": ["konsep dasar sistem operasi"], "P2": ["proses"], "P3": ["memori", "sistem berkas"], "P4": ["sumber daya"]}
    kw_ok = all(all(k in (m["sub"] + " " + " ".join(m["materi"])).lower() for k in KEY[m["part"]]) for m in MODULES)
    chk("Kata kunci CPMK muncul di Sub-CPMK dan bahan kajian modulnya", "CPMK (kurikulum) sebagai acuan; indikator mutu 3 dan 7", kw_ok,
        "; ".join(f"M{m['no']}: {', '.join(KEY[m['part']])}" for m in MODULES))
    allmat = " ".join(" ".join(m["materi"]) + " " + m["sub"] for m in MODULES).lower()
    topics = ["proses", "memori", "sistem berkas", "penjadwalan", "sinkronisasi", "open-source", "virtualisasi", "simulator", "sumber daya"]
    allweek = allmat + " " + " ".join(" ".join(w["sesi"]) + " " + w["res"] for w in WEEKS).lower()
    missing = [t for t in topics if t not in allweek]
    chk("Semua topik deskripsi MK (proses, memori, sistem berkas, penjadwalan, sinkronisasi, open-source/virtualisasi, simulasi) tercakup", "Deskripsi MK (kurikulum bag. 16)",
        not missing, "tidak tercakup: " + (", ".join(missing) or "–"))
    BUILD = ["membangun", "membuat aplikasi", "prototipe", "nginx", "php", "mariadb", "web server", "deploy"]
    case_ok = all("berbasis kasus" in m["metode_tugas"] for m in MODULES) and not any(
        b in (m["sub"] + m["luaran_detail"] + m["metode_tugas"] + " ".join(c["aspek"] for c in m["criteria"])).lower() for m in MODULES for b in BUILD)
    chk("Semua tugas konsisten dengan Case-based Learning (analisis/penyelesaian kasus, bukan membangun produk)", "Kurikulum bag. 18.2; metode pembelajaran RPS",
        case_ok, "AFL 1–3: analisis kasus; ALP: penyelesaian kasus gangguan sumber daya")
    HIGH = ("merancang", "rancangan", "mencipta", "membangun", "mengembangkan aplikasi", "mengevaluasi")
    def _txt(m): return (m["sub"] + " " + m["luaran_detail"] + " " + " ".join(c["aspek"] + " " + c["B"] for c in m["criteria"])).lower()
    hits = [f"M{m['no']}:{v}" for m in MODULES for v in HIGH if v in _txt(m)]
    chk("Tidak ada Sub-CPMK, luaran atau kriteria yang menuntut level di atas CPMK (C5/C6: merancang, mengevaluasi, mencipta)", "Skill Level Evaluation CEdX; level CPMK = C4",
        all(m["level"] <= 4 for m in MODULES) and not hits, "ditemukan: " + (", ".join(hits) or "–"))
    ORG = ("organisasi", "bisnis", "usaha")
    org_ok = [m["no"] for m in MODULES if any(o in m["sub"].lower() for o in ORG) and any(o in m["luaran_detail"].lower() for o in ORG)
              and any(any(o in c["aspek"].lower() for o in ORG) for c in m["criteria"])]
    chk("Orientasi Sistem Informasi: setiap Sub-CPMK, luaran dan rubrik menempatkan SO dalam sistem informasi organisasi", "Profil lulusan PL01–PL03; peta keilmuan (IT Infrastructure); APTIKOM SI CPL01/CPL04",
        len(org_ok) == len(MODULES), "modul " + ", ".join(map(str, org_ok)))
    rec = [m["no"] for m in MODULES if any(k in (m["sub"] + m["luaran_detail"]).lower() for k in ("rekomendasi", "dampak", "implikasi"))]
    chk("Setiap tugas diakhiri implikasi (C2), rekomendasi (C4) atau laporan dampak (C3) bagi organisasi", "APTIKOM SI CPL01 (rekomendasi pengambilan keputusan), dipetakan ke CPL 3",
        len(rec) == len(MODULES), "modul " + ", ".join(map(str, rec)))
    acc = any("otorisasi" in " ".join(m["materi"]).lower() for m in MODULES) and any(("cloud" in " ".join(m["materi"]).lower()) for m in MODULES)
    chk("Bahan kajian memuat infrastruktur fisik/cloud dan identifikasi–otentikasi–otorisasi akses", "APTIKOM SI CPL04 (dipetakan ke CPL 3)", acc, "M1: virtualisasi dan cloud; M3: otentikasi dan otorisasi")

    # ---- CEdX constraints
    ints = {m["task"]: bobot(m) for m in MODULES}
    chk("Bobot tiap Sub-CPMK bilangan bulat dan total 100% (CEdX menyimpan bobot tanpa desimal)", "Form RPS CEdX",
        all(float(v).is_integer() for v in ints.values()) and sum(ints.values()) == 100, ", ".join(f"{k} {v:g}%" for k, v in ints.items()))
    chk("Deskripsi Sub-CPMK maks. 300 karakter", "Form RPS CEdX", all(len(m["sub"]) <= 300 for m in MODULES),
        ", ".join(f"M{m['no']} {len(m['sub'])}" for m in MODULES))
    import re as _re
    yr = int(COURSE["periode"][:4]); main = [r for r in REFERENSI if r[0] == "Utama"]
    recent = [r for r in main if int(_re.search(r"\((\d{4})", r[2]).group(1)) >= yr - 5]
    chk("≥ 80% referensi utama terbit dalam 5 tahun terakhir", "Catatan referensi CEdX", len(recent) >= 0.8 * len(main),
        f"{len(recent)} dari {len(main)} referensi utama ≥ {yr-5}")

    # ---- rubric
    chk("Bobot kriteria tiap tugas = 100%", "Pedoman 2.2.3 i(2)", all(sum(c["w"] for c in m["criteria"]) == 100 for m in MODULES), "4 × 100%")
    chk("Rubrik: aspek, standar mastery, deskripsi 4 jenjang; jenjang A dibangun di atas B", "Kurikulum bag. 21; indikator mutu 10, 16, 17",
        all(all(c.get(k) for k in ("aspek", "D", "C", "B", "A")) and c["A"].startswith("Seperti B") for _, c in crit.values()), f"{len(crit)} kriteria")

    # ---- activity → criterion → indicator alignment (briefs.py)
    from briefs import BRIEFS, AI_LEVELS
    acts = [(m, a) for m in MODULES for a in BRIEFS[m["task"]]["aktivitas"]]
    learn = lambda m, a: m["weeks"][0] <= a["wk"] < m["weeks"][1]
    bad_link = [f"{m['nama']} {a['kode']}" for m, a in acts if learn(m, a) and not a["links"]]
    chk("Setiap aktivitas minggu belajar menyebut kriteria rubrik yang dilatihnya", "OBE: aktivitas ↔ Sub-CPMK ↔ indikator",
        not bad_link, "semua aktivitas bertaut" if not bad_link else "tanpa tautan: " + ", ".join(bad_link))
    wrong = [f"{m['nama']} {a['kode']}→{k}" for m, a in acts for k in a["links"] if k not in {c["id"] for c in m["criteria"]}]
    chk("Aktivitas hanya melatih kriteria tugas modulnya sendiri", "OBE: konstruktif alignment per modul", not wrong, ", ".join(wrong) or "sesuai")
    why = [f"{m['nama']} {a['kode']}→{k}" for m, a in acts for k, v in a["links"].items() if len(v.strip()) < 25]
    chk("Setiap tautan aktivitas–kriteria disertai alasan (bagaimana aktivitas melatih kriteria)", "OBE: bukti keterkaitan", not why, ", ".join(why) or f"{sum(len(a['links']) for _, a in acts)} tautan beralasan")
    outside = [f"{m['nama']} {a['kode']} mg {a['wk']}" for m, a in acts if not (m["weeks"][0] <= a["wk"] <= m["weeks"][1]) or (a["wk"] == m["weeks"][1] and a["links"])]
    chk("Aktivitas berada di minggu modulnya; minggu asesmen tidak dihitung sebagai latihan", "Kurikulum bag. 19", not outside, ", ".join(outside) or "sesuai")
    trained = {k: [a["kode"] for m, a in acts if learn(m, a) and k in a["links"]] for k in crit}
    chk("Setiap kriteria dilatih oleh ≥ 2 aktivitas sebelum dinilai", "AFL: latihan dan umpan balik sebelum asesmen",
        all(len(v) >= 2 for v in trained.values()), ", ".join(f"{crit[k][1]['nama']}: {len(v)}" for k, v in trained.items()))
    kt = [k for m in MODULES for k in (c["id"] for c in m["criteria"])
          if not (BRIEFS[m["task"]]["kaitan"].get(k, {}).get("alasan") and BRIEFS[m["task"]]["kaitan"][k].get("bukti"))]
    chk("Setiap kriteria menyatakan mengapa ia mengukur indikator CPL-nya dan di mana buktinya dinilai", "OBE: kriteria ↔ indikator CPL", not kt, ", ".join(kt) or f"{len(crit)} kriteria")
    lvl = {n: name for n, name, _ in AI_LEVELS}
    ai_ok = [m["nama"] for m in MODULES if lvl.get(BRIEFS[m["task"]]["ai_level"]) == m["ai_level"]]
    chk("Level AI tiap tugas sesuai skala Pedoman Gen AI UC dan sama dengan CEdX", "UC/GUI/REC/18 Tabel 1; Form tugas CEdX",
        len(ai_ok) == len(MODULES), ", ".join(f"{m['nama']} L{BRIEFS[m['task']]['ai_level']}" for m in MODULES))

    # ---- delivery
    online = sum(w["mode"] == "D" for w in WEEKS)
    chk("Blended: 25–50% minggu daring, tidak di minggu asesmen", "Kurikulum bag. 18", 4 <= online <= 8 and not any(w["mode"] == "D" and w.get("assess") for w in WEEKS),
        f"daring minggu {', '.join(str(w['wk']) for w in WEEKS if w['mode'] == 'D')} ({online/16*100:g}%)")
    chk("Flipped: 2 aktivitas pra-kelas, 3–4 aktivitas sesi, 1 pendalaman", "Kurikulum bag. 20",
        all(len(w["pra"]) == 2 and 3 <= len(w["sesi"]) <= 4 and w["dalam"] for w in WEEKS), "16 minggu")
    acts = {w["wk"]: [a for a in BRIEFS[MODULES[w["mod"]-1]["task"]]["aktivitas"] if a["wk"] == w["wk"]] for w in WEEKS}
    every = all(w.get("bab") and (w.get("assess") or any(a["kind"] == "Misi ebook" for a in acts[w["wk"]])) for w in WEEKS)
    chk("Setiap minggu punya bab ebook interaktif; setiap minggu belajar punya misi ebook di kelas", "Permintaan dosen: aktivitas tiap minggu",
        every, "16 bab; misi ebook di " + ", ".join(str(k) for k, v in acts.items() if any(a["kind"] == "Misi ebook" for a in v)))
    weekly_tasks = [a["kode"] for v in acts.values() for a in v if a["kind"] in ("Kuis daring + koreksi", "Lembar kerja", "Pendalaman")]
    graded = [m["weeks"][1] for m in MODULES]
    chk("Tidak ada tugas mingguan terpisah: yang dinilai hanya satu tugas per modul", "Permintaan dosen; beban belajar wajar",
        not weekly_tasks and graded == [4, 8, 12, 16], "dikumpulkan mg " + ", ".join(map(str, graded)) + (("; masih ada: " + ", ".join(weekly_tasks)) if weekly_tasks else ""))
    mins = (60 + 50 + 60) * COURSE["sks"] * 16
    chk("Beban belajar ≥ 3 sks × 45 jam", "Pedoman 2.2.2 b(10); indikator mutu 14", mins / 60 >= 135, f"{mins/60:g} jam")
    return R


def contributions():
    cpl, ind = {}, {}
    for m in MODULES:
        for c in m["criteria"]:
            s = bobot(m) * c["w"] / 100
            ind[c["ind"]] = ind.get(c["ind"], 0) + s
            cpl[IND[c["ind"]][0]] = cpl.get(IND[c["ind"]][0], 0) + s
    return cpl, ind


if __name__ == "__main__":
    res = run()
    for r in res:
        print("PASS" if r[2] else "FAIL", "|", r[0], "|", r[3])
    print(contributions())
    raise SystemExit(0 if all(r[2] for r in res) else 1)
