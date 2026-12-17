# -*- coding: utf-8 -*-
"""Generate the Markdown pages in docs/ from the RPS sources in rps/.
Run from the repo root:  python tools/gen_site.py"""
import os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "rps"))
from data import *                      # noqa: E402,F403
from check import run, bobot, contributions  # noqa: E402
from briefs import BRIEFS, KASUS, AI_LEVELS, AI_WAJIB, AI_PEDOMAN  # noqa: E402

assert all(r[2] for r in run()), "OBE checks failed"
DOCS = os.path.join(ROOT, "docs")

IND_ID = {
    "2.1": "Inisiatif dan Intensitas keterlibatan",
    "3.1": "Kualitas ide/gagasan",
    "3.2": "Ketajaman analisis",
    "3.3": "Kekritisan kajian",
    "9.1": "Ketrampilan belajar sepanjang hayat",
}
LVL = {2: "Memaknai", 3: "Mengaplikasikan", 4: "Menganalisis"}
# Learning activities chosen in CEdX for each module (read back 17 Dec 2026)
AKT = {
    1: ["A3. Mengumpulkan serta mentelaah data dan informasi", "A4. Identifikasi fakta dan konsep melalui telaah fenomena",
        "C2. Mengkonstruksi konsep atau prinsip dari telaah referensi", "E1. Refleksi tentang manfaat konsep dan prinsip yang dipelajari"],
    2: ["B1. Mentelaah fakta dan informasi yang terdapat dalam kasus atau problem", "A7. Menentukan hipotesa dan aspek yang perlu didalami",
        "C3. Mengkonstruksi hubungan problem, konsep/prinsip dan solusi", "C5. Memberikan sudut pandang berdasarkan kajian fenomena dan referensi"],
    3: ["A2. Mencari serta mentelaah inspirasi dan referensi", "B1. Mentelaah fakta dan informasi yang terdapat dalam kasus atau problem",
        "C3. Mengkonstruksi hubungan problem, konsep/prinsip dan solusi", "E4. Mengidentifikasi faktor-faktor penyebab masalah, keberhasilan dan ketidakberhasilan"],
    4: ["D5. Lainnya: Menangani insiden layanan dengan menerapkan mekanisme SO dan memverifikasi hasilnya dengan data sebelum–sesudah",
        "E4. Mengidentifikasi faktor-faktor penyebab masalah, keberhasilan dan ketidakberhasilan",
        "E2. Membuat refleksi dan evaluasi tentang efektifitas strategi kerja dan hasil"],
}
MODE = {"L": "Luring", "D": "Daring"}
CRIT = {c["id"]: (m, c) for m in MODULES for c in m["criteria"]}


def cell(s):
    return str(s).replace("|", "\\|").replace("\n", " ")


def table(head, rows):
    out = ["| " + " | ".join(head) + " |", "|" + "|".join("---" for _ in head) + "|"]
    out += ["| " + " | ".join(cell(x) for x in r) + " |" for r in rows]
    return "\n".join(out)


def kv(rows):
    return "\n".join(f"- **{k}:** {v}" for k, v in rows)


def page(path, text):
    p = os.path.join(DOCS, path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(text.strip() + "\n")


def tlink(m, prefix=""):
    return f"[{m['nama']}]({prefix}tugas/{BRIEFS[m['task']]['slug']}.md)"


# ------------------------------------------------------------------ index
rows = [[f"**{m['no']}**", f"{m['weeks'][0]}–{m['weeks'][1]}", f"{m['level']} {LVL[m['level']]}",
         m["sub"], tlink(m), f"{bobot(m):g}%"] for m in MODULES]
page("index.md", f"""
# Sistem Operasi

**{COURSE['kode']} · 3 sks · Semester 2 · Sistem Informasi · Periode 2026-2**

Sistem operasi dipelajari sebagai lapisan infrastruktur TI dalam sistem informasi sebuah usaha.
Setiap mahasiswa memegang satu [kartu kasus](kasus.md) dari minggu 1 sampai 16 dan berperan sebagai analis sistem informasi untuk usaha itu.

!!! abstract "Capaian Pembelajaran Mata Kuliah (CPMK)"
    {CPMK}

## Empat modul, empat tugas

{table(["Modul", "Minggu", "Level", "Sub-CPMK", "Tugas", "Bobot"], rows)}

Setiap modul: tiga minggu belajar, lalu satu minggu asesmen tanpa materi baru.
Minggu 2, 6, 10 dan 14 daring. Check-in (umpan balik sebelum dinilai) di minggu 3, 7, 11 dan 15.

## Halaman

- [RPS](rps.md): isi RPS sesuai CEdX, dengan [PDF](files/RPS_ISB02503203_2026-2.pdf).
- [Rencana 16 minggu](rencana.md): kegiatan sebelum kelas, di kelas dan setelah kelas.
- [Tugas](tugas/index.md): AFL-1, AFL-2, AFL-3 dan ALP, dengan aktivitas, langkah dan rubrik.
- [Penggunaan AI](ai.md): level AI per tugas sesuai Pedoman Gen AI UC.
- [Kartu kasus](kasus.md): usaha yang Anda analisis sepanjang semester.
- [Keselarasan OBE](keselarasan.md): CPL → CPMK → Sub-CPMK → tugas → kriteria → minggu.
""")

# ------------------------------------------------------------------ RPS
cpl_rows = []
for k, (kw, txt) in CPL.items():
    for i in [i for i in IND if IND[i][0] == k]:
        cpl_rows.append([f"CPL {k} · {kw}", txt, f"{i} {IND_ID[i]}"])
mod_rows = [[m["no"], f"Minggu {m['weeks'][0]}–{m['weeks'][1]}", LVL[m["level"]], m["sub"], f"{m['task_full'].replace('Assessment', 'Assesment')}<br>**{bobot(m):.2f}%**",
             "<br>".join("- " + x.strip() for x in m["luaran"].split(";")), m["strategi"], "IT Infrastructure", m["pengetahuan"]] for m in MODULES]
ref_rows = [[r, "Utama" if g == "Utama" else "Pendukung", t] for g, r, t in REFERENSI]
akt = "\n\n".join(f"**Modul {n}**\n\n" + "\n".join(f"- {a}" for a in AKT[n]) for n in AKT)
page("rps.md", f"""
# Rencana Pembelajaran Semester

Isi halaman ini sama dengan yang tersimpan di CEdX (17 Desember 2026, status **Rancangan**).

[Unduh PDF RPS (format cetak CEdX)](files/RPS_ISB02503203_2026-2.pdf){{ .md-button }}

## Identitas

{kv([["Mata kuliah", f"{COURSE['kode']} · Sistem Operasi (Operating Systems)"], ["Program studi", "Sistem Informasi"],
                  ["Fakultas", COURSE["fakultas"]], ["Bobot", "3 sks, semester 2"], ["Periode", "2026-2"],
                  ["Dosen koordinator", "Yustus Eko Oktian, S.T., M.Sc., Ph.D."], ["No. dokumen", COURSE["dokumen"]],
                  ["Bahasa", "Indonesia"], ["Prasyarat", "-"]])}

## Capaian pembelajaran

**CPMK** (level 4 Menganalisis): {CPMK}

{table(["CPL", "Rumusan", "Indikator"], cpl_rows)}

## Deskripsi mata kuliah

{DESKRIPSI}

## Metode dan muatan

{kv([["Metode pembelajaran", "Case-based Learning: proses belajar kasus nyata atau simulasi kasus untuk membantu mahasiswa memahami konsep dan teori dalam konteks praktis."],
                  ["Integrasi teknologi", "Canva, Chat GPT, Perplexity, Turnitin"], ["Muatan SDGs", "Industri, Inovasi, dan Infrastruktur"],
                  ["Muatan Simkatmawa", "Tidak"]])}

## Modul dan Sub-CPMK

{table(["Modul", "Minggu", "Proses kognitif", "Sub-CPMK", "Tugas dan bobot", "Luaran tugas", "Strategi", "Materi", "Dimensi pengetahuan"], mod_rows)}

## Aktivitas pembelajaran per modul

{akt}

## Referensi

{table(["", "Jenis", "Referensi"], ref_rows)}

## Aturan perkuliahan

{chr(10).join(f"{i}. {a}" for i, a in enumerate(ATURAN, 1))}
""")

# ------------------------------------------------------------------ weekly plan
def ind_of(k):
    c = CRIT[k][1]
    return f"`{k}` {c['ind']} {IND_ID[c['ind']]}"


def acts_in_week(w):
    m = MODULES[w["mod"] - 1]
    return [a for a in BRIEFS[m["task"]]["aktivitas"] if a["wk"] == w["wk"]]


over = []
for w in WEEKS:
    m = MODULES[w["mod"] - 1]
    over.append([f"[{w['wk']}](#minggu-{w['wk']})", MODE[w["mode"]], w["mod"], w["topik"],
                 "**Asesmen " + m["nama"] + "**" if w.get("assess") else ", ".join(f"{k} ({CRIT[k][1]['ind']})" for k in w["builds"])])
det = []
for w in WEEKS:
    m = MODULES[w["mod"] - 1]
    mat = "; ".join(m["materi"][i] for i in w["mat"])
    lines = []
    for a in acts_in_week(w):
        link = BRIEFS[m["task"]]["slug"]
        if a["links"]:
            sub = "".join(f"\n    - {ind_of(k)}: {why}" for k, why in a["links"].items())
        else:
            sub = "\n    - Bagian dari asesmen, tidak dihitung sebagai latihan."
        lines.append(f"- **[{a['kode']}](tugas/{link}.md#aktivitas-yang-membangun-tugas-ini)** {a['judul']} *({a['kind']})*{sub}")
    if w.get("assess"):
        lines.insert(0, f"- **Asesmen {tlink(m)}**: dinilai dengan rubrik; tidak ada materi baru.")
    det.append(f"""### Minggu {w['wk']} {{ #minggu-{w['wk']} }}

**{w['topik']}** · {MODE[w['mode']]} · Modul {w['mod']}{' · **Asesmen ' + m['nama'] + '**' if w.get('assess') else ''}

{table(["Sebelum kelas", "Di kelas", "Setelah kelas"], [["<br>".join("• " + x for x in w["pra"]), "<br>".join("• " + x for x in w["sesi"]), w["dalam"]]])}

- **Materi:** {mat}
- **Sumber:** {w['res']}

**Aktivitas dan indikator yang dilatih**

{chr(10).join(lines)}
""")
page("rencana.md", f"""
# Rencana 16 minggu

Kelas memakai pola *flipped*: baca atau tonton sebelum kelas, kerjakan di kelas, perdalam setelah kelas.

Setiap aktivitas menyebut kriteria rubrik dan indikator CPL yang dilatihnya, beserta alasannya. Kolom "Melatih" di bawah diturunkan dari aktivitas minggu itu. Kode `K1a` dst. adalah baris rubrik di halaman [Tugas](tugas/index.md); angka dalam kurung adalah indikator CPL.

{table(["Minggu", "Mode", "Modul", "Topik", "Melatih (indikator)"], over)}

Referensi: R1 Tomsho, R2 OSTEP, R3 Ubuntu Server docs, R4 Silberschatz, R5 Stallings, R6 Shotts (lihat [RPS](rps.md#referensi)).

## Rincian per minggu

{chr(10).join(det)}
""")

# ------------------------------------------------------------------ AI page
LV = {n: (name, d) for n, name, d in AI_LEVELS}
used = {}
for m in MODULES:
    used.setdefault(BRIEFS[m["task"]]["ai_level"], []).append(m["nama"])
used.setdefault(1, []).append("ALP (penanganan langsung minggu 16)")
page("ai.md", f"""
# Penggunaan AI

Mata kuliah ini mengikuti **{AI_PEDOMAN}**. Pedoman memakai lima level penggunaan Gen AI (Perkins dkk., 2024). Level bersifat kumulatif: level yang lebih tinggi juga mengizinkan semua yang ada di level di bawahnya.

{table(["Level", "Nama", "Artinya (ringkas)", "Dipakai di"], [[n, name, d, ", ".join(used.get(n, [])) or "–"] for n, name, d in AI_LEVELS])}

## Aturan untuk semua tugas

{chr(10).join(f"{i}. {x}" for i, x in enumerate(AI_WAJIB, 1))}

## Level per tugas dan alasannya

{table(["Tugas", "Level", "Alasan"], [[tlink(m), f"{BRIEFS[m['task']]['ai_level']} · {m['ai_level']}", BRIEFS[m['task']]['ai_alasan']] for m in MODULES])}

## Lampiran penggunaan AI

Tempel tabel ini di akhir setiap laporan.

{table(["Alat", "Tujuan", "Perintah (prompt) utama", "Bagian laporan yang terpengaruh", "Cara memverifikasi"], [["mis. ChatGPT", "mencari arti kolom `available` di `free`", "\"Apa arti kolom available ...\"", "tidak ada (hanya pemahaman)", "dibandingkan dengan `man free` dan keluaran `free -h`: jawaban benar"]])}

Hubungan dengan penilaian: memverifikasi jawaban AI adalah bagian dari literasi digital, indikator **9.1**, yang dinilai di [AFL-3](tugas/afl-3.md) dan [ALP](tugas/alp.md).
""")

# ------------------------------------------------------------------ tasks
trows = [[tlink(m, "../").replace("../tugas/", ""), BRIEFS[m["task"]]["judul"], f"{m['weeks'][0]}–{m['weeks'][1]}",
          ", ".join(f"{c['ind']} ({c['w']}%)" for c in m["criteria"]),
          f"L{BRIEFS[m['task']]['ai_level']} {m['ai_level']}", f"{bobot(m):g}%"] for m in MODULES]
page("tugas/index.md", f"""
# Tugas

Empat tugas individu, masing-masing 25% nilai akhir. AFL-1 sampai AFL-3 adalah *assessment for learning*: ada check-in dengan umpan balik sebelum dinilai. ALP adalah *assessment of learning performance* di akhir semester.

{table(["Tugas", "Judul", "Minggu", "Indikator CPL dinilai (bobot)", "Level AI", "Bobot"], trows)}

Setiap halaman tugas menjelaskan mengapa setiap kriteria mengukur indikator CPL-nya, di mana buktinya dinilai, dan aktivitas mana yang melatihnya.

**Mastery = nilai 70.** Tugas di bawah 70 boleh diperbaiki satu kali dalam dua minggu setelah umpan balik, nilai maksimum 70.

Semua tugas memakai usaha di [kartu kasus](../kasus.md) Anda. Aturan AI: [Penggunaan AI](../ai.md).
""")

for m in MODULES:
    b = BRIEFS[m["task"]]
    head = kv([["Sub-CPMK", f"**{LVL[m['level']]}** · {m['sub']}"], ["Bobot", f"{bobot(m):g}% nilai akhir"],
               ["Indikator CPL yang dinilai", ", ".join(f"{c['ind']} {IND_ID[c['ind']]} ({c['w']}%)" for c in m["criteria"])],
               ["Lama pengerjaan", f"Minggu {m['weeks'][0]}–{m['weeks'][1]} · check-in minggu {m['weeks'][1] - 1} · dikumpulkan minggu {m['weeks'][1]}"],
               ["Bentuk", "Individu, berbasis kasus"], ["Level AI", f"{b['ai_level']} · {m['ai_level']}"],
               ["Luaran (CEdX)", "; ".join(x.strip() for x in m["luaran"].split(";"))]])
    learn = [a for a in b["aktivitas"] if a["links"]]
    kait = table(["Indikator CPL", "Kriteria (bobot)", "Mengapa kriteria ini mengukur indikator", "Bukti yang dinilai", "Dilatih di"],
                 [[f"**{c['ind']}** {IND_ID[c['ind']]} (CPL {IND[c['ind']][0]})", f"`{c['id']}` {c['aspek']} (**{c['w']}%**)",
                   b["kaitan"][c["id"]]["alasan"], b["kaitan"][c["id"]]["bukti"],
                   ", ".join(f"{a['kode']} (mg {a['wk']})" for a in learn if c["id"] in a["links"])] for c in m["criteria"]])
    acts = []
    for a in b["aktivitas"]:
        steps = "\n".join(f"    {i}. {s}" for i, s in enumerate(a["langkah"], 1))
        if a["links"]:
            lk = "\n".join(f"    - {ind_of(k)}: {why}" for k, why in a["links"].items())
        else:
            lk = "    - Bagian dari asesmen minggu " + str(a["wk"]) + ", tidak dihitung sebagai latihan."
        acts.append(f"""??? note "Minggu {a['wk']} · {a['kode']}: {a['judul']}"
    *{a['kind']}.* {a['tujuan']}

{steps}

    **Bukti:** {a['bukti']}

    **Indikator yang dilatih:**

{lk}
""")
    act_tbl = table(["Minggu", "Aktivitas", "Jenis", "Indikator yang dilatih"],
                    [[a["wk"], f"{a['kode']}: {a['judul']}", a["kind"], ", ".join(f"{k} ({CRIT[k][1]['ind']})" for k in a["links"]) or "bagian asesmen"] for a in b["aktivitas"]])
    extra = ""
    if "metode" in b:
        extra = ("\n## Metode penanganan insiden\n\n" + " → ".join(f"**{x}**" for x in b["metode"]) +
                 "\n\n" + table(["Keluhan (contoh)", "Sumber daya", "Ukur dengan", "Mekanisme SO"], b["insiden"]) + "\n")
    rub = "\n\n".join(
        f"### `{c['id']}` {c['ind']} {IND_ID[c['ind']]} · {c['w']}%\n\n{c['aspek']}\n\n" +
        table(["Nilai", "Deskripsi"], [["D · 45–54,99", c["D"]], ["C · 55–69,99", c["C"]],
                                       ["**B · 70–84,99 (mastery)**", f"**{c['B']}**"], ["A · 85–100", c["A"]]])
        for c in m["criteria"])
    lv_name, lv_desc = LV[b["ai_level"]]
    page(f"tugas/{b['slug']}.md", f"""
# {m['nama']} · {b['judul']}

{head}

## Situasi

{b['peran']}

Pertanyaan yang harus Anda jawab:

{chr(10).join('- ' + q for q in b['pertanyaan'])}

## Keterkaitan dengan indikator CPL

Tugas ini menilai {len(m['criteria'])} indikator CPL. Untuk setiap indikator: kriteria rubriknya, mengapa kriteria itu mengukur indikator tersebut, bagian hasil kerja yang dinilai, dan aktivitas yang melatihnya sebelum dinilai.

{kait}

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Setiap aktivitas menyebut indikator yang dilatihnya dan bagaimana. Hasilnya menjadi bahan laporan.

{act_tbl}

{chr(10).join(acts)}
{extra}
## Langkah pengerjaan tugas

{chr(10).join(f'{i}. {s}' for i, s in enumerate(b['langkah'], 1))}

## Isi laporan

{table(["Bagian", "Halaman"], b['laporan'])}

## Yang dikumpulkan

{chr(10).join('- ' + k for k in b['kumpul'])}

## Penggunaan AI

**Level {b['ai_level']} · {lv_name}.** {lv_desc}

{b['ai_alasan']}

**Boleh:**

{chr(10).join('- ' + x for x in b['ai_boleh'])}

**Tidak boleh:**

{chr(10).join('- ' + x for x in b['ai_larang'])}

**Wajib** (Pedoman Gen AI UC, [rincian](../ai.md)):

{chr(10).join('- ' + x for x in AI_WAJIB)}

## Rubrik penilaian

Mastery = B (nilai 70). Bobot di bawah adalah bobot kriteria dalam tugas ini.

{rub}

## Cek sebelum mengumpulkan

{chr(10).join('- [ ] ' + c for c in b['cek'])}
""")

# ------------------------------------------------------------------ cases
page("kasus.md", f"""
# Kartu kasus

Di minggu 1 setiap mahasiswa menerima satu kartu kasus: sebuah usaha nyata atau simulasi. Kasus yang sama dipakai di keempat tugas, sehingga hasil analisis menumpuk menjadi satu gambaran infrastruktur usaha itu.

Isi kartu:

- **Usaha dan peran pengguna**: siapa memakai sistem dan apa haknya.
- **Aplikasi bisnis**: aplikasi yang berjalan di server dan perangkat usaha.
- **Beban kerja**: pekerjaan yang bersaing memakai CPU, memori dan disk.
- **Data sensitif**: data yang harus dilindungi dengan hak akses.

## Contoh kartu

{table(["Usaha", "Peran pengguna", "Aplikasi", "Beban kerja", "Data sensitif"], KASUS)}

## Kasus dipakai di setiap tugas

{table(["Tugas", "Yang dianalisis dari kasus"], [
    ["AFL-1", "Komponen sistem informasi, pilihan SO, server sendiri vs VM vs cloud"],
    ["AFL-2", "Proses aplikasi, job mix, data bersama (stok/antrean), kebijakan beban kerja"],
    ["AFL-3", "Kebutuhan RAM dan disk, backup, hak akses per peran"],
    ["ALP", "Insiden pada server kasus: keluhan staf → akar masalah → perbaikan → dampak"]])}
""")

# ------------------------------------------------------------------ alignment
cpl, ind = contributions()
chain = [[CPMK_PARTS[m["part"]], f"{LVL[m['level']]}: {m['sub']}", m["nama"], "<br>".join(f"`{c['id']}` {c['ind']} ({c['w']}%)" for c in m["criteria"])] for m in MODULES]
ind_rows = [[f"{i} {IND_ID[i]}", f"CPL {IND[i][0]}"] + [f"{bobot(m) * c['w'] / 100:g}%" if (c := next((c for c in m['criteria'] if c['ind'] == i), None)) else "–" for m in MODULES] + [f"**{ind[i]:g}%**"] for i in IND]
grid = []
for cid, (m, c) in CRIT.items():
    r = [f"`{cid}`", c["ind"]]
    for w in WEEKS:
        r.append("**A**" if w.get("assess") and w["mod"] == m["no"] else ("L" if cid in w["builds"] else ""))
    grid.append(r)
page("keselarasan.md", f"""
# Keselarasan OBE

Alur dari capaian lulusan sampai kegiatan mingguan. Semua tabel dibuat dari sumber yang sama dengan RPS.

## CPMK → Sub-CPMK → tugas → kriteria

{table(["Bagian CPMK", "Sub-CPMK", "Tugas", "Kriteria (indikator, bobot)"], chain)}

## Kontribusi ke nilai akhir

{table(["Indikator", "CPL", "AFL-1", "AFL-2", "AFL-3", "ALP", "Total"], ind_rows)}

Per CPL: {", ".join(f"CPL {k} **{v:g}%**" for k, v in sorted(cpl.items()))}.

## Aktivitas → kriteria → indikator

{table(["Minggu", "Tugas", "Aktivitas", "Kriteria dan indikator yang dilatih"], [[a["wk"], m["nama"], f"{a['kode']}: {a['judul']}", "<br>".join(f"{k} → {CRIT[k][1]['ind']} {IND_ID[CRIT[k][1]['ind']]}" for k in a["links"]) or "bagian asesmen"] for m in MODULES for a in BRIEFS[m["task"]]["aktivitas"]])}

Alasan setiap tautan ada di kartu aktivitas pada halaman tugas.

## Kriteria × minggu

L = dilatih di minggu itu, **A** = dinilai.

{table(["Kriteria", "Ind."] + [str(w["wk"]) for w in WEEKS], grid)}

## Pemeriksaan otomatis

Sumber RPS diperiksa dengan {len(run())} aturan (CPL/CPMK, Sub-CPMK ABCD, level kognitif, bobot, kriteria dilatih sebelum dinilai, batasan CEdX). Semua lolos.
""")
print("pages written")
