# -*- coding: utf-8 -*-
"""Generate the Markdown pages in docs/ from the RPS sources in rps/.
Run from the repo root:  python tools/gen_site.py"""
import os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "rps"))
from data import *                      # noqa: E402,F403
from check import run, bobot, contributions  # noqa: E402
from briefs import BRIEFS, KASUS        # noqa: E402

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
over = []
for w in WEEKS:
    m = MODULES[w["mod"] - 1]
    over.append([f"[{w['wk']}](#minggu-{w['wk']})", MODE[w["mode"]], w["mod"], w["topik"],
                 "**" + m["nama"] + "**" if w.get("assess") else ", ".join(w["builds"])])
det = []
for w in WEEKS:
    m = MODULES[w["mod"] - 1]
    mat = "; ".join(m["materi"][i] for i in w["mat"])
    crit = "".join(f"\n    - `{b}` {CRIT[b][1]['aspek']}" for b in w["builds"]) or " – (minggu asesmen " + tlink(m, "") + ")"
    det.append(f"""### Minggu {w['wk']} {{ #minggu-{w['wk']} }}

**{w['topik']}** · {MODE[w['mode']]} · Modul {w['mod']}{' · **Asesmen ' + m['nama'] + '**' if w.get('assess') else ''}

{table(["Sebelum kelas", "Di kelas", "Setelah kelas"], [["<br>".join("• " + x for x in w["pra"]), "<br>".join("• " + x for x in w["sesi"]), w["dalam"]]])}

- **Materi:** {mat}
- **Sumber:** {w['res']}
- **Kriteria yang dilatih:**{crit}
""")
page("rencana.md", f"""
# Rencana 16 minggu

Kelas memakai pola *flipped*: baca atau tonton sebelum kelas, kerjakan di kelas, perdalam setelah kelas.
Kode kriteria (`K1a` dst.) merujuk ke baris rubrik di halaman [Tugas](tugas/index.md). Setiap kriteria dilatih sebelum dinilai.

{table(["Minggu", "Mode", "Modul", "Topik", "Melatih kriteria"], over)}

Referensi: R1 Tomsho, R2 OSTEP, R3 Ubuntu Server docs, R4 Silberschatz, R5 Stallings, R6 Shotts (lihat [RPS](rps.md#referensi)).

## Rincian per minggu

{chr(10).join(det)}
""".replace("tugas/", "tugas/"))

# ------------------------------------------------------------------ tasks
trows = [[tlink(m, "../").replace("../tugas/", ""), BRIEFS[m["task"]]["judul"], f"{m['weeks'][0]}–{m['weeks'][1]}",
          f"Minggu {m['weeks'][1] - 1}", f"Minggu {m['weeks'][1]}", m["ai_level"], f"{bobot(m):g}%"] for m in MODULES]
page("tugas/index.md", f"""
# Tugas

Empat tugas individu, masing-masing 25% nilai akhir. AFL-1 sampai AFL-3 adalah *assessment for learning*: ada check-in dengan umpan balik sebelum dinilai. ALP adalah *assessment of learning performance* di akhir semester.

{table(["Tugas", "Judul", "Minggu", "Check-in", "Dikumpulkan", "Level AI", "Bobot"], trows)}

**Mastery = nilai 70.** Tugas di bawah 70 boleh diperbaiki satu kali dalam dua minggu setelah umpan balik, nilai maksimum 70.

Semua tugas memakai usaha di [kartu kasus](../kasus.md) Anda.
""")

for m in MODULES:
    b = BRIEFS[m["task"]]
    head = kv([["Sub-CPMK", f"**{LVL[m['level']]}** · {m['sub']}"], ["Bobot", f"{bobot(m):g}% nilai akhir"],
                            ["Lama pengerjaan", f"Minggu {m['weeks'][0]}–{m['weeks'][1]} · check-in minggu {m['weeks'][1] - 1} · dikumpulkan minggu {m['weeks'][1]}"],
                            ["Bentuk", "Individu, berbasis kasus"], ["Level AI", m["ai_level"]],
                            ["Luaran (CEdX)", "; ".join(x.strip() for x in m["luaran"].split(";"))]])
    acts = []
    for a in b["aktivitas"]:
        steps = "\n".join(f"    {i}. {s}" for i, s in enumerate(a["langkah"], 1))
        acts.append(f"""??? note "Minggu {a['wk']} · {a['kode']}: {a['judul']}"
    *{a['kind']}.* {a['tujuan']}

{steps}

    **Bukti:** {a['bukti']}

    **Melatih:** {', '.join('`' + x + '`' for x in a['builds'])}
""")
    act_tbl = table(["Minggu", "Aktivitas", "Jenis", "Melatih"], [[a["wk"], f"{a['kode']}: {a['judul']}", a["kind"], ", ".join(a["builds"])] for a in b["aktivitas"]])
    extra = ""
    if "metode" in b:
        extra = ("\n## Metode penanganan insiden\n\n" + " → ".join(f"**{x}**" for x in b["metode"]) +
                 "\n\n" + table(["Keluhan (contoh)", "Sumber daya", "Ukur dengan", "Mekanisme SO"], b["insiden"]) + "\n")
    rub = "\n\n".join(
        f"### `{c['id']}` {c['ind']} {IND_ID[c['ind']]} · {c['w']}%\n\n{c['aspek']}\n\n" +
        table(["Nilai", "Deskripsi"], [["D · 45–54,99", c["D"]], ["C · 55–69,99", c["C"]],
                                       ["**B · 70–84,99 (mastery)**", f"**{c['B']}**"], ["A · 85–100", c["A"]]])
        for c in m["criteria"])
    page(f"tugas/{b['slug']}.md", f"""
# {m['nama']} · {b['judul']}

{head}

## Situasi

{b['peran']}

Pertanyaan yang harus Anda jawab:

{chr(10).join('- ' + q for q in b['pertanyaan'])}

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Hasilnya menjadi bahan laporan.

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

{b['ai']}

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

## Kriteria × minggu

L = dilatih di minggu itu, **A** = dinilai.

{table(["Kriteria", "Ind."] + [str(w["wk"]) for w in WEEKS], grid)}

## Pemeriksaan otomatis

Sumber RPS diperiksa dengan {len(run())} aturan (CPL/CPMK, Sub-CPMK ABCD, level kognitif, bobot, kriteria dilatih sebelum dinilai, batasan CEdX). Semua lolos.
""")
print("pages written")
