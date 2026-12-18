# -*- coding: utf-8 -*-
"""Generate the Markdown pages in docs/ from the RPS sources in rps/.
Run from the repo root:  python tools/gen_site.py"""
import html, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "rps"))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import *                      # noqa: E402,F403
from check import run, bobot, contributions  # noqa: E402
from briefs import BRIEFS, KASUS, AI_LEVELS, AI_WAJIB, AI_PEDOMAN  # noqa: E402
from viz import lbl, sankey, timeline   # noqa: E402
import ebook                             # noqa: E402
import json                              # noqa: E402

assert all(r[2] for r in run()), "OBE checks failed"
DOCS = os.path.join(ROOT, "docs")

IND_ID = {
    "2.1": "Inisiatif dan Intensitas keterlibatan",
    "3.1": "Kualitas ide/gagasan",
    "3.2": "Ketajaman analisis",
    "3.3": "Kekritisan kajian",
    "9.1": "Ketrampilan belajar sepanjang hayat",
}
IND_SHORT = {"2.1": "Inisiatif & keterlibatan", "3.1": "Kualitas gagasan", "3.2": "Ketajaman analisis",
             "3.3": "Kekritisan kajian", "9.1": "Belajar sepanjang hayat"}
IND_ORDER = ["3.1", "3.2", "3.3", "2.1", "9.1"]
CPL_ORDER = [3, 2, 9]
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
LV = {n: (name, d) for n, name, d in AI_LEVELS}


# ------------------------------------------------------------------ labels
def cpl_of(i):
    return IND[i][0]


def L_cpl(n, name=False):
    return lbl(f"cpl c{n}", f"CPL-{n}", CPL[n][0]) + (f" {CPL[n][0]}" if name else "")


def L_ind(i, name=False):
    return lbl(f"ind c{cpl_of(i)}", f"CPL-{i}", IND_ID[i]) + (f" {IND_ID[i]}" if name else "")


def L_cpmk():
    return lbl("cpmk", "CPMK-1", CPMK)


def L_sub(m):
    return lbl("sub", f"CPMK-1.{m['no']}", m["sub"])


def L_task(m, link=None):
    s = lbl("task alp" if m["nama"] == "ALP" else "task", m["nama"], BRIEFS[m["task"]]["judul"])
    return f"[{s}]({link}{BRIEFS[m['task']]['slug']}.md)" if link is not None else s


def L_krit(k, w=False):
    """A rubric criterion is shown as the indicator it measures plus its short name."""
    m, c = CRIT[k]
    return lbl(f"ind c{cpl_of(c['ind'])}", f"CPL-{c['ind']}", IND_ID[c["ind"]]) + f" {c['nama']}" + (f" {c['w']}%" if w else "")


def L_kind_ind(k):
    """Compact: only the indicator label, criterion name in the tooltip."""
    m, c = CRIT[k]
    return lbl(f"ind c{cpl_of(c['ind'])}", f"CPL-{c['ind']}", f"{c['nama']}: {IND_ID[c['ind']]}")


def L_wk(n):
    return lbl("wk", f"Mg {n}")


def L_mode(x):
    return lbl("mode-d" if x == "D" else "mode-l", MODE[x])


def L_ai(n, name=False):
    return lbl(f"ai a{n}", f"AI-{n}", LV[n][0]) + (f" {LV[n][0]}" if name else "")


def L_bloom(level):
    return lbl(f"bloom b{level}", f"C{level} {LVL[level]}")


def L_band(b):
    return lbl(f"band {b}", b)


def L_kind(k):
    return lbl("kind", k)


def legend():
    items = [
        (L_cpl(3) + L_cpl(2) + L_cpl(9), "Capaian Pembelajaran Lulusan (CPL). Satu warna per CPL."),
        (L_ind("3.2") + L_ind("2.1") + L_ind("9.1"), "Indikator CPL: warna sama dengan CPL induknya, versi muda. CPL-3.2 = indikator 2 dari CPL-3."),
        (L_cpmk(), "Capaian Pembelajaran Mata Kuliah (CPMK)."),
        (lbl("sub", "CPMK-1.1") + lbl("sub", "CPMK-1.4"), "Sub-CPMK: turunan CPMK-1, satu per modul."),
        (L_task(MODULES[0]) + L_task(MODULES[3]), "Tugas. AFL = assessment for learning, ALP = asesmen akhir."),
        (L_ind("3.1") + " Penjelasan konsep SO", "Kriteria rubrik: label indikator yang diukurnya, diikuti nama kriteria."),
        (L_bloom(2) + L_bloom(4), "Level proses kognitif Sub-CPMK."),
        (L_ai(1) + L_ai(2) + L_ai(3), "Level penggunaan AI (Pedoman Gen AI UC)."),
        (L_wk(9), "Minggu kuliah (semua pertemuan luring)."),
    ]
    return '<div class="legend">' + "".join(f"<div><span>{a}</span><span>{b}</span></div>" for a, b in items) + "</div>"


# ------------------------------------------------------------------ markdown helpers
def cell(s):
    return str(s).replace("|", "\\|").replace("\n", " ")


def vis(s):
    s = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", str(s))
    s = re.sub(r"<br\s*/?>", "\n", s)
    s = re.sub(r"<[^>]+>", "", s)
    return html.unescape(s.replace("**", "").replace("`", ""))


def col_widths(head, rows):
    """Per column: short content (dates, labels, numbers) shrinks to fit on one line;
    long-text columns share the remaining width by how much text they hold."""
    spec = []
    for j in range(len(head)):
        cells = [str(r[j]) for r in rows]
        mx = max([len(x) for c in cells for x in vis(c).split("\n")] + [0])
        avg = sum(len(vis(c)) for c in cells) / max(len(cells), 1)
        spec.append(None if mx <= 26 else avg)
    tot = sum(a ** .75 for a in spec if a)
    return [f"{a ** .75 / tot * 100:.1f}%" if a else "1%" for a in spec], [a is None for a in spec]


def table(head, rows):
    out = ["| " + " | ".join(head) + " |", "|" + "|".join("---" for _ in head) + "|"]
    out += ["| " + " | ".join(cell(x) for x in r) + " |" for r in rows]
    ws, nowrap = col_widths(head, rows)
    style = "".join(f"--c{i}:{w};" + (f"--ws{i}:nowrap;" if n else "") for i, (w, n) in enumerate(zip(ws, nowrap), 1))
    cls = "tw wide" if len(head) >= 4 else "tw"
    return f'<div class="{cls}" style="{style}" markdown="1">\n\n' + "\n".join(out) + "\n\n</div>"


def indent(s, n=4):
    return "\n".join((" " * n + x) if x else x for x in s.split("\n"))


def kv(rows):
    return "\n".join(f"- **{k}:** {v}" for k, v in rows)


def page(path, text):
    p = os.path.join(DOCS, path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(text.strip() + "\n")


def short(s, n):
    return s if len(s) <= n else s[:n - 1].rstrip() + "…"


# ------------------------------------------------------------------ diagrams
CPLV, INDV = contributions()


def overview_sankey():
    nodes = {"cpmk": dict(label="CPMK-1", sub="100% nilai akhir", cls="cpmk", tip=CPMK)}
    cols = [["cpmk"], [], ["i" + i for i in IND_ORDER], ["c%d" % n for n in CPL_ORDER]]
    links = []
    for m in MODULES:
        nid = f"m{m['no']}"
        cols[1].append(nid)
        nodes[nid] = dict(label=f"CPMK-1.{m['no']} · {m['nama']}", sub=f"{bobot(m):g}% · C{m['level']} {LVL[m['level']]}", cls="cpmk", tip=m["sub"])
        links.append(dict(s="cpmk", t=nid, v=bobot(m), cls="cpmk", tip=f"CPMK-1 → CPMK-1.{m['no']} ({m['nama']}): {bobot(m):g}% nilai akhir"))
        for c in m["criteria"]:
            v = bobot(m) * c["w"] / 100
            links.append(dict(s=nid, t="i" + c["ind"], v=v, cls=f"c{cpl_of(c['ind'])}",
                              tip=f"{m['nama']}, kriteria {c['nama']} ({c['w']}% tugas) → CPL-{c['ind']} {IND_SHORT[c['ind']]}: {v:g}% nilai akhir"))
    for i in IND_ORDER:
        n = cpl_of(i)
        nodes["i" + i] = dict(label=f"CPL-{i}", sub=f"{IND_SHORT[i]} · {INDV[i]:g}%", cls=f"c{n}", tip=IND_ID[i])
        links.append(dict(s="i" + i, t=f"c{n}", v=INDV[i], cls=f"c{n}", tip=f"CPL-{i} → CPL-{n}: {INDV[i]:g}%"))
    for n in CPL_ORDER:
        nodes[f"c{n}"] = dict(label=f"CPL-{n} · {CPLV[n]:g}%", sub=CPL[n][0], cls=f"c{n}", tip=CPL[n][1])
    return sankey(cols, nodes, links, width=1100, height=470, left=130, right=250, node_w=14,
                  caption="Aliran bobot nilai akhir: CPMK-1 dibagi ke empat Sub-CPMK (masing-masing dinilai oleh satu tugas), "
                          "lalu ke indikator CPL lewat kriteria rubrik, lalu ke CPL. Lebar pita = persen nilai akhir. "
                          "Arahkan kursor ke pita untuk melihat rinciannya.")


def task_sankey(m):
    b = BRIEFS[m["task"]]
    acts = [a for a in b["aktivitas"] if a["links"]]
    nodes, links = {}, []
    cols = [[], [c["id"] for c in m["criteria"]]]
    for j, a in enumerate(acts):
        nid = f"a{j}"
        cols[0].append(nid)
        nodes[nid] = dict(label=f"Mg {a['wk']} · {a['kode']}", sub=short(a["judul"], 38), cls="neut", tip=f"{a['judul']}: {a['tujuan']}")
        for k, why in a["links"].items():
            links.append(dict(s=nid, t=k, v=1, cls=f"c{cpl_of(CRIT[k][1]['ind'])}", tip=f"{a['kode']} → {CRIT[k][1]['nama']}: {why}"))
    for c in m["criteria"]:
        n = cpl_of(c["ind"])
        nodes[c["id"]] = dict(label=f"CPL-{c['ind']} · {c['nama']}", sub=f"{c['w']}% tugas · {IND_SHORT[c['ind']]}", cls=f"c{n}", tip=c["aspek"])
    return sankey(cols, nodes, links, width=1000, unit=30, gap=12, left=270, right=300, node_w=12,
                  caption=f"Aktivitas minggu belajar → kriteria rubrik {m['nama']}, masing-masing dengan indikator CPL yang diukurnya. Setiap pita adalah satu tautan "
                          "aktivitas–kriteria; arahkan kursor ke pita untuk membaca alasannya. Tinggi kriteria = jumlah aktivitas yang melatihnya.")


def week_timeline():
    rows = []
    for k, (m, c) in CRIT.items():
        acts = BRIEFS[m["task"]]["aktivitas"]
        cells = {}
        for w in WEEKS:
            if w.get("assess") and w["mod"] == m["no"]:
                cells[w["wk"]] = ("A", 0, f"{c['nama']} dinilai di {m['nama']}, minggu {w['wk']}")
            else:
                hit = [a["kode"] for a in acts if a["wk"] == w["wk"] and k in a["links"]]
                if hit:
                    cells[w["wk"]] = ("L", len(hit), f"{c['nama']} · minggu {w['wk']}: {', '.join(hit)}")
        rows.append(dict(id=k, label=f"CPL-{c['ind']}", sub=c["nama"], cls=f"c{cpl_of(c['ind'])}", group=m["nama"], cells=cells))
    weeks = [dict(wk=w["wk"], daring=w["mode"] == "D", mod=w["mod"]) for w in WEEKS]
    return timeline(rows, weeks, caption="Kapan setiap kriteria dilatih (lingkaran, warna = CPL yang diukur) dan dinilai (belah ketupat). "
                                         "Setiap kriteria dilatih beberapa kali sebelum minggu asesmennya. Arahkan kursor ke titik untuk melihat aktivitasnya.")


# ------------------------------------------------------------------ index
rows = [[L_sub(m), f"{m['weeks'][0]}–{m['weeks'][1]}", L_bloom(m["level"]), m["sub"], L_task(m, "tugas/"), f"{bobot(m):g}%"] for m in MODULES]
page("index.md", f"""
# Sistem Operasi

**{COURSE['kode']} · 3 sks · Semester 2 · Sistem Informasi · Periode 2026-2**

Sistem operasi dipelajari sebagai lapisan infrastruktur TI dalam sistem informasi sebuah usaha.
Setiap mahasiswa memegang satu [kartu kasus](kasus.md) dari minggu 1 sampai 16 dan berperan sebagai analis sistem informasi untuk usaha itu.

!!! abstract "Capaian Pembelajaran Mata Kuliah"
    {L_cpmk()} {L_bloom(4)} {CPMK}

## Empat modul, empat tugas

{table(["Sub-CPMK", "Minggu", "Level", "Rumusan Sub-CPMK", "Tugas", "Bobot"], rows)}

Setiap modul: tiga minggu belajar, lalu satu minggu asesmen tanpa materi baru.
Semua pertemuan luring dengan pola *flipped*: teori dipelajari dari ebook di rumah, kelas dipakai untuk aktivitas. Check-in (umpan balik sebelum dinilai) di minggu 3, 7, 11 dan 15.

## Dari CPMK ke CPL

{overview_sankey()}

Rincian ada di [Keselarasan OBE](keselarasan.md).

## Cara membaca label

{legend()}

## Halaman

- [RPS](rps.md): isi RPS sesuai CEdX, dengan [PDF](files/RPS_ISB02503203_2026-2.pdf).
- [Cara belajar](belajar.md) dan Modul 1–4: ebook 16 minggu (teori, simulator, kuis) untuk belajar mandiri sebelum kelas.
- [Rencana 16 minggu](rencana.md): kegiatan sebelum kelas, di kelas dan setelah kelas.
- [Tugas](tugas/index.md): AFL-1, AFL-2, AFL-3 dan ALP, dengan aktivitas, langkah dan rubrik.
- [Penggunaan AI](ai.md): level AI per tugas sesuai Pedoman Gen AI UC.
- [Kartu kasus](kasus.md): usaha yang Anda analisis sepanjang semester.
- [Keselarasan OBE](keselarasan.md): CPL → CPMK → Sub-CPMK → tugas → kriteria → minggu.
""")

# ------------------------------------------------------------------ RPS
cpl_rows = []
for k in CPL_ORDER:
    kw, txt = CPL[k]
    for i in [i for i in IND_ORDER if IND[i][0] == k]:
        cpl_rows.append([f"{L_cpl(k)} {kw}", txt, L_ind(i, True)])
mod_rows = [[f"{L_sub(m)}<br>Minggu {m['weeks'][0]}–{m['weeks'][1]}<br>{L_bloom(m['level'])}", m["sub"],
             f"{L_task(m, 'tugas/')} **{bobot(m):.2f}%**<br>{m['task_full'].replace('Assessment', 'Assesment')}",
             "<br>".join("• " + x.strip() for x in m["luaran"].split(";")),
             f"{m['strategi']}<br>*Dimensi pengetahuan:* {m['pengetahuan']}"] for m in MODULES]
ref_rows = [[lbl("ref", r), "Utama" if g == "Utama" else "Pendukung", t] for g, r, t in REFERENSI]
akt = "\n\n".join(f"{L_sub(MODULES[n - 1])} {L_task(MODULES[n - 1])}\n\n" + "\n".join(f"- {a}" for a in AKT[n]) for n in AKT)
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

{L_cpmk()} {L_bloom(4)} {CPMK}

{table(["CPL", "Rumusan", "Indikator"], cpl_rows)}

## Deskripsi mata kuliah

{DESKRIPSI}

## Metode dan muatan

{kv([["Metode pembelajaran", "Case-based Learning: proses belajar kasus nyata atau simulasi kasus untuk membantu mahasiswa memahami konsep dan teori dalam konteks praktis."],
     ["Integrasi teknologi", "Canva, Chat GPT, Perplexity, Turnitin"], ["Muatan SDGs", "Industri, Inovasi, dan Infrastruktur"],
     ["Muatan Simkatmawa", "Tidak"]])}

## Modul dan Sub-CPMK

Bahan kajian semua modul: IT Infrastructure.

{table(["Sub-CPMK, minggu, level", "Rumusan Sub-CPMK", "Tugas dan bobot", "Luaran tugas", "Strategi dan dimensi pengetahuan"], mod_rows)}

## Aktivitas pembelajaran per modul

{akt}

## Referensi

{table(["", "Jenis", "Referensi"], ref_rows)}

## Aturan perkuliahan

{chr(10).join(f"{i}. {a}" for i, a in enumerate(ATURAN, 1))}
""")


# ------------------------------------------------------------------ weekly plan
def acts_in_week(w):
    m = MODULES[w["mod"] - 1]
    return [a for a in BRIEFS[m["task"]]["aktivitas"] if a["wk"] == w["wk"]]


def link_line(k, why):
    i = CRIT[k][1]["ind"]
    return f"{L_krit(k)}: {why}"


over = []
for w in WEEKS:
    m = MODULES[w["mod"] - 1]
    over.append([f"[{w['wk']}](#minggu-{w['wk']})", L_sub(m), w["topik"],
                 f"Asesmen {L_task(m, 'tugas/')}" if w.get("assess") else " ".join(L_kind_ind(k) for k in w["builds"])])
det = []
for w in WEEKS:
    m = MODULES[w["mod"] - 1]
    mat = "; ".join(m["materi"][i] for i in w["mat"])
    lines = []
    if w.get("assess"):
        lines.append(f"- Asesmen {L_task(m, 'tugas/')}: dinilai dengan rubrik; tidak ada materi baru.")
    for a in acts_in_week(w):
        sub = "".join(f"\n    - {link_line(k, why)}" for k, why in a["links"].items()) or "\n    - Bagian dari asesmen, tidak dihitung sebagai latihan."
        lines.append(f"- **[{a['kode']}](tugas/{BRIEFS[m['task']]['slug']}.md#aktivitas-yang-membangun-tugas-ini)** {a['judul']} {L_kind(a['kind'])}{sub}")
    det.append(f"""### Minggu {w['wk']} {{ #minggu-{w['wk']} }}

{L_wk(w['wk'])} {L_sub(m)} {L_task(m, 'tugas/')} **{w['topik']}**{' · **Asesmen**' if w.get('assess') else ''}

{table(["Sebelum kelas (belajar mandiri)", "Di kelas", "Setelah kelas"], [["<br>".join("• " + x for x in w["pra"]), "<br>".join("• " + x for x in w["sesi"]), w["dalam"]]])}

- **Bab ebook (dipelajari sebelum kelas):** [Minggu {w['wk']} · {w['bab']}](modul-{w['mod']}/minggu-{w['wk']:02d}.md)
- **Materi:** {mat}
- **Sumber:** {w['res']}

**Aktivitas dan indikator yang dilatih**

{chr(10).join(lines)}
""")
page("rencana.md", f"""
# Rencana 16 minggu

Pola *flipped*, semua pertemuan luring. Sebelum kelas Anda mempelajari [bab ebook](belajar.md) minggu itu (teori, simulator, kuis; ± 180 menit) dan memasukkan kode selesainya di e-Learn. Di kelas (150 menit) Anda langsung mengerjakan aktivitas. Tidak ada tugas mingguan terpisah: hasil aktivitas kelas langsung menjadi bahan satu tugas per modul, yang dikumpulkan di minggu 4, 8, 12 dan 16.

Setiap aktivitas menyebut kriteria rubrik dan indikator CPL yang dilatihnya, beserta alasannya. Kolom "Melatih" diturunkan dari aktivitas minggu itu. Arti label: [Beranda](index.md#cara-membaca-label).

{week_timeline()}

{table(["Minggu", "Sub-CPMK", "Topik", "Melatih"], over)}

Referensi: R1 Tomsho, R2 OSTEP, R3 Ubuntu Server docs, R4 Silberschatz, R5 Stallings, R6 Shotts (lihat [RPS](rps.md#referensi)).

## Rincian per minggu

{chr(10).join(det)}
""")

# ------------------------------------------------------------------ AI page
used = {}
for m in MODULES:
    used.setdefault(BRIEFS[m["task"]]["ai_level"], []).append(L_task(m, "tugas/"))
used.setdefault(1, []).append(L_task(MODULES[3], "tugas/") + " penanganan langsung minggu 16")
page("ai.md", f"""
# Penggunaan AI

Mata kuliah ini mengikuti **{AI_PEDOMAN}**. Pedoman memakai lima level penggunaan Gen AI (Perkins dkk., 2024). Level bersifat kumulatif: level yang lebih tinggi juga mengizinkan semua yang ada di level di bawahnya.

{table(["Level", "Nama", "Artinya (ringkas)", "Dipakai di"], [[L_ai(n), name, d, " ".join(used.get(n, [])) or "–"] for n, name, d in AI_LEVELS])}

## Aturan untuk semua tugas

{chr(10).join(f"{i}. {x}" for i, x in enumerate(AI_WAJIB, 1))}

## Level per tugas dan alasannya

{table(["Tugas", "Level", "Alasan"], [[L_task(m, "tugas/"), L_ai(BRIEFS[m['task']]['ai_level'], True), BRIEFS[m['task']]['ai_alasan']] for m in MODULES])}

## Lampiran penggunaan AI

Tempel tabel ini di akhir setiap laporan.

{table(["Alat", "Tujuan", "Perintah (prompt) utama", "Bagian laporan yang terpengaruh", "Cara memverifikasi"], [["mis. ChatGPT", "mencari arti kolom `available` di `free`", "\"Apa arti kolom available ...\"", "tidak ada (hanya pemahaman)", "dibandingkan dengan `man free` dan keluaran `free -h`: jawaban benar"]])}

Hubungan dengan penilaian: memverifikasi jawaban AI adalah bagian dari literasi digital, indikator {L_ind("9.1", True)}, yang dinilai di {L_task(MODULES[2], "tugas/")} dan {L_task(MODULES[3], "tugas/")}.
""")

# ------------------------------------------------------------------ tasks
trows = [[L_task(m, ""), BRIEFS[m["task"]]["judul"], f"{m['weeks'][0]}–{m['weeks'][1]}",
          " ".join(f"{L_ind(c['ind'])} {c['w']}%" for c in m["criteria"]),
          L_ai(BRIEFS[m["task"]]["ai_level"]), f"{bobot(m):g}%"] for m in MODULES]
page("tugas/index.md", f"""
# Tugas

Empat tugas individu, masing-masing 25% nilai akhir. AFL-1 sampai AFL-3 adalah *assessment for learning*: ada check-in dengan umpan balik sebelum dinilai. ALP adalah *assessment of learning performance* di akhir semester.

{table(["Tugas", "Judul", "Minggu", "Indikator CPL dinilai (bobot dalam tugas)", "Level AI", "Bobot"], trows)}

Setiap halaman tugas menjelaskan mengapa setiap kriteria mengukur indikator CPL-nya, di mana buktinya dinilai, dan aktivitas mana yang melatihnya.

**Mastery = nilai 70.** Tugas di bawah 70 boleh diperbaiki satu kali dalam dua minggu setelah umpan balik, nilai maksimum 70.

Semua tugas memakai usaha di [kartu kasus](../kasus.md) Anda. Aturan AI: [Penggunaan AI](../ai.md). Arti label: [Beranda](../index.md#cara-membaca-label).
""")

for m in MODULES:
    b = BRIEFS[m["task"]]
    n_ai = b["ai_level"]
    head = kv([["Sub-CPMK", f"{L_sub(m)} {L_bloom(m['level'])} {m['sub']}"], ["Bobot", f"{bobot(m):g}% nilai akhir"],
               ["Indikator CPL yang dinilai", " ".join(f"{L_ind(c['ind'])} {c['w']}%" for c in m["criteria"])],
               ["Lama pengerjaan", f"Minggu {m['weeks'][0]}–{m['weeks'][1]} · check-in minggu {m['weeks'][1] - 1} · dikumpulkan minggu {m['weeks'][1]}"],
               ["Bentuk", "Individu, berbasis kasus"], ["Level AI", L_ai(n_ai, True)],
               ["Luaran (CEdX)", "; ".join(x.strip() for x in m["luaran"].split(";"))]])
    learn = [a for a in b["aktivitas"] if a["links"]]
    kait = table(["Indikator CPL", "Kriteria (bobot)", "Mengapa kriteria ini mengukur indikator", "Bukti yang dinilai", "Dilatih di"],
                 [[f"{L_ind(c['ind'])}<br>{IND_ID[c['ind']]}", f"**{c['nama']}** ({c['w']}%)<br>{c['aspek']}",
                   b["kaitan"][c["id"]]["alasan"], b["kaitan"][c["id"]]["bukti"],
                   "<br>".join(f"{L_wk(a['wk'])} {a['kode']}" for a in learn if c["id"] in a["links"])] for c in m["criteria"]])
    acts = []
    for a in b["aktivitas"]:
        steps = "\n".join(f"    {i}. {s}" for i, s in enumerate(a["langkah"], 1))
        if a["links"]:
            lk = "\n".join(f"    - {link_line(k, why)}" for k, why in a["links"].items())
        else:
            lk = "    - Bagian dari asesmen minggu " + str(a["wk"]) + ", tidak dihitung sebagai latihan."
        acts.append(f"""??? note "Minggu {a['wk']} · {a['kode']}: {a['judul']}"
    {L_wk(a['wk'])} {L_kind(a['kind'])} {a['tujuan']}

{steps}

    **Bukti:** {a['bukti']}

    **Indikator yang dilatih:**

{lk}
""")
    act_tbl = table(["Minggu", "Aktivitas", "Jenis", "Melatih"],
                    [[L_wk(a["wk"]), f"{a['kode']}: {a['judul']}", L_kind(a["kind"]),
                      "<br>".join(L_krit(k) for k in a["links"]) or "bagian asesmen"] for a in b["aktivitas"]])
    extra = ""
    if "metode" in b:
        extra = ("\n## Metode penanganan insiden\n\n" + " → ".join(f"**{x}**" for x in b["metode"]) +
                 "\n\n" + table(["Keluhan (contoh)", "Sumber daya", "Ukur dengan", "Mekanisme SO"], b["insiden"]) + "\n")
    rub = "\n\n".join(
        f"### {L_ind(c['ind'])} {c['nama']} · {c['w']}%\n\nMengukur indikator {L_ind(c['ind'], True)}. {c['aspek']}.\n\n" +
        table(["Nilai", "Deskripsi"], [[f"{L_band('D')} 45–54,99", c["D"]], [f"{L_band('C')} 55–69,99", c["C"]],
                                       [f"{L_band('B')} **70–84,99 (mastery)**", f"**{c['B']}**"], [f"{L_band('A')} 85–100", c["A"]]])
        for c in m["criteria"])
    lv_name, lv_desc = LV[n_ai]
    page(f"tugas/{b['slug']}.md", f"""
# {m['nama']} · {b['judul']}

{L_task(m)} {L_sub(m)} {" ".join(L_ind(c['ind']) for c in m['criteria'])} {L_ai(n_ai)}

{head}

## Situasi

{b['peran']}

Pertanyaan yang harus Anda jawab:

{chr(10).join('- ' + q for q in b['pertanyaan'])}

## Materi ebook untuk tugas ini

Setiap bab dipelajari di rumah sebelum kelas (teori, simulator, kuis). Di kelas Anda langsung mengerjakan aktivitasnya; angka dan bukti dari aktivitas itu dipakai di laporan.

{chr(10).join(f"- [Minggu {w['wk']} · {w['bab']}](../modul-{w['mod']}/minggu-{w['wk']:02d}.md)" for w in WEEKS if w['mod'] == m['no'])}

## Keterkaitan dengan indikator CPL

Tugas ini menilai {len(m['criteria'])} indikator CPL. Diagram di bawah menunjukkan aktivitas mana melatih kriteria mana, dan kriteria itu mengukur indikator apa. Tabel sesudahnya menjelaskan alasannya dan di mana buktinya dinilai.

{task_sankey(m)}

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

{L_ai(n_ai)} **{lv_name}.** {lv_desc}

{b['ai_alasan']}

**Boleh:**

{chr(10).join('- ' + x for x in b['ai_boleh'])}

**Tidak boleh:**

{chr(10).join('- ' + x for x in b['ai_larang'])}

**Wajib** (Pedoman Gen AI UC, [rincian](../ai.md)):

{chr(10).join('- ' + x for x in AI_WAJIB)}

## Rubrik penilaian

Mastery = {L_band('B')} (nilai 70). Bobot di bawah adalah bobot kriteria dalam tugas ini.

{rub}

## Cek sebelum mengumpulkan

{chr(10).join('- [ ] ' + c for c in b['cek'])}
""")

# ------------------------------------------------------------------ cases
TM = {m["nama"]: m for m in MODULES}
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
    [L_task(TM["AFL-1"], "tugas/"), "Komponen sistem informasi, pilihan SO, server sendiri vs VM vs cloud"],
    [L_task(TM["AFL-2"], "tugas/"), "Proses aplikasi, job mix, data bersama (stok/antrean), kebijakan beban kerja"],
    [L_task(TM["AFL-3"], "tugas/"), "Kebutuhan RAM dan disk, backup, hak akses per peran"],
    [L_task(TM["ALP"], "tugas/"), "Insiden pada server kasus: keluhan staf → akar masalah → perbaikan → dampak"]])}
""")

# ------------------------------------------------------------------ alignment
chain = [[f"{L_sub(m)} {CPMK_PARTS[m['part']]}", f"{L_bloom(m['level'])} {m['sub']}", L_task(m, "tugas/"),
          "<br>".join(L_krit(c["id"], True) for c in m["criteria"])] for m in MODULES]
ind_rows = [[f"{L_ind(i)} {IND_ID[i]}", L_cpl(cpl_of(i))] +
            [f"{bobot(m) * c['w'] / 100:g}%" if (c := next((c for c in m['criteria'] if c['ind'] == i), None)) else "–" for m in MODULES] +
            [f"**{INDV[i]:g}%**"] for i in IND_ORDER]
grid = []
for cid, (m, c) in CRIT.items():
    r = [L_ind(c["ind"]), c["nama"]]
    for w in WEEKS:
        r.append("**A**" if w.get("assess") and w["mod"] == m["no"] else ("L" if cid in w["builds"] else ""))
    grid.append(r)
act_rows = [[L_wk(a["wk"]), L_task(m, "tugas/"), f"{a['kode']}: {a['judul']}",
             "<br>".join(L_krit(k) for k in a["links"]) or "bagian asesmen"]
            for m in MODULES for a in BRIEFS[m["task"]]["aktivitas"]]
grid_tbl = table(["Indikator", "Kriteria"] + [str(w["wk"]) for w in WEEKS], grid)
page("keselarasan.md", f"""
# Keselarasan OBE

Alur dari capaian lulusan sampai kegiatan mingguan. Semua diagram dan tabel dibuat dari sumber yang sama dengan RPS.

{legend()}

## CPMK → Sub-CPMK → tugas → indikator → CPL

{overview_sankey()}

{table(["Sub-CPMK dan bagian CPMK", "Rumusan", "Tugas", "Kriteria (indikator, bobot dalam tugas)"], chain)}

## Kontribusi ke nilai akhir

{table(["Indikator", "CPL", "AFL-1", "AFL-2", "AFL-3", "ALP", "Total"], ind_rows)}

Per CPL: {", ".join(f"{L_cpl(k)} **{CPLV[k]:g}%**" for k in CPL_ORDER)}.

## Kriteria dilatih sebelum dinilai

{week_timeline()}

??? note "Tabel data (L = dilatih, A = dinilai)"

{indent(grid_tbl)}

## Aktivitas → kriteria → indikator

Diagram per tugas ada di halaman setiap tugas. Alasan setiap tautan ada di kartu aktivitas.

{table(["Minggu", "Tugas", "Aktivitas", "Kriteria dan indikator yang dilatih"], act_rows)}

## Pemeriksaan otomatis

Sumber RPS diperiksa dengan {len(run())} aturan (CPL/CPMK, Sub-CPMK ABCD, level kognitif, bobot, kriteria dilatih sebelum dinilai, tautan aktivitas–indikator, level AI, batasan CEdX). Semua lolos.
""")
# ------------------------------------------------------------------ ebook
os.makedirs(os.path.join(DOCS, "assets", "data"), exist_ok=True)
json.dump({BRIEFS[m["task"]]["slug"]: dict(nama=m["nama"], kriteria=[dict(ind=c["ind"], nama=c["nama"], w=c["w"], aspek=c["aspek"],
          D=c["D"], C=c["C"], B=c["B"], A=c["A"]) for c in m["criteria"]]) for m in MODULES},
          open(os.path.join(DOCS, "assets", "data", "rubrik.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

MOD_JUDUL = {1: "Konsep dasar SO dalam sistem informasi", 2: "Manajemen proses dan beban kerja",
             3: "Memori, penyimpanan dan hak akses", 4: "Penanganan insiden sumber daya"}


def ch_path(wk):
    return f"modul-{WEEKS[wk - 1]['mod']}/minggu-{wk:02d}.md"


def sub(title, body, cls="sub", no=None, nmis=0):
    num = f'<span class="sub-no">{no}</span> ' if no else ""
    prog = ' <span class="sub-progres"></span>' if nmis else ""
    return (f'<details class="{cls}" markdown="1">\n<summary>{num}{re.sub(r'`([^`]+)`', r'<code>\1</code>', html.escape(title))}{prog}</summary>\n\n'
            f'{body}\n\n</details>\n')


totals = {}
for w in WEEKS:
    m = MODULES[w["mod"] - 1]
    b = BRIEFS[m["task"]]
    src = open(os.path.join(ROOT, "materi", f"mg-{w['wk']:02d}.md"), encoding="utf-8").read()
    head, tujuan, secs, n = ebook.chapter(src, w["wk"], "../../assets/data/rubrik.json")
    totals[w["wk"]] = n
    BACK = ("Rangkuman", "Istilah penting", "Bacaan")
    theory = [x for x in secs if x[0] not in BACK and not x[0].startswith(ebook.OPSI)]
    dalam = [x for x in secs if x[0].startswith(ebook.OPSI)]
    back = [x for x in secs if x[0] in BACK]
    parts = [sub(t, body, no=f"{w['wk']}.{k}", nmis=nm) for k, (t, body, nm) in enumerate(theory, 1)]
    parts += [sub(t, body, cls="sub akhir", nmis=nm) for t, body, nm in back]
    opsi = ""
    if dalam:
        opsi = ("## Pendalaman (opsional)\n\nUntuk Anda yang ingin tahu lebih jauh. Bagian ini tidak dibutuhkan untuk kode selesai, "
                "aktivitas kelas maupun tugas; soal di dalamnya hanya latihan tambahan.\n\n" +
                "\n".join(sub(t[len(ebook.OPSI):], body, cls="sub opsi", nmis=nm) for t, body, nm in dalam))
    kelas = [a for a in b["aktivitas"] if a["wk"] == w["wk"] and a["kind"] != "Belajar mandiri"]
    kblocks = []
    for a in kelas:
        steps = "\n".join(f"{i}. {x}" for i, x in enumerate(a["langkah"], 1))
        kblocks.append(sub(f"{a['kode']}: {a['judul']}", f"{L_kind(a['kind'])} {a['tujuan']}\n\n{steps}\n\n**Hasilnya:** {a['bukti']}", cls="sub kelas"))
    if w.get("assess"):
        untuk = (f"Minggu ini {L_task(m, '../tugas/')} dinilai. Yang dikumpulkan:\n\n" + "\n".join("- " + k for k in b["kumpul"]))
    else:
        untuk = ("Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan "
                 f"{L_task(m, '../tugas/')}; tidak ada tugas terpisah.\n\n" +
                 "\n".join(f"- {L_krit(k)}" for k in w["builds"]))
    nos = f"{w['wk']}.1–{w['wk']}.{len(theory)}" if len(theory) > 1 else f"{w['wk']}.1"
    pra = (f"• Pelajari subbab {w['wk']}.1 sebelum pertemuan pertama.<br>• Sisa bab (sampai {w['wk']}.{len(theory)}, {n} soal kuis) dipelajari setelah kelas; "
           "kode selesai dimasukkan di e-Learn sebelum kelas minggu 2.") if w["wk"] == 1 else (
           f"• Pelajari subbab {nos}, jalankan simulatornya dan kerjakan {n} soal kuis.<br>• Masukkan kode selesai di e-Learn sebelum kelas.")
    alur = table(["Sebelum kelas (± 180 menit)", "Di kelas (150 menit)", "Setelah kelas"],
                 [[pra,
                   "<br>".join("• " + x for x in w["sesi"]), w["dalam"]]])
    page(ch_path(w["wk"]), f"""
# Minggu {w['wk']} · {w['bab']}

{L_wk(w['wk'])} {L_sub(m)} {L_task(m, '../tugas/')}

{head}

{alur}

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

{tujuan}
</div>

<div class="progres"></div>

## Belajar mandiri{"" if w["wk"] == 1 else " sebelum kelas"}

Buka subbab satu per satu. Setiap kuis terbuka di jendela kecil; kuis berikutnya terbuka setelah yang sebelumnya selesai, dan jawaban salah memunculkan petunjuk.

{chr(10).join(parts)}

<div class="kode-selesai" data-week="{w['wk']}"></div>

{opsi}

## Di kelas

{chr(10).join(kblocks) or chr(10).join("- " + x for x in w["sesi"])}

## Untuk tugas

{untuk}
""")

for m in MODULES:
    b = BRIEFS[m["task"]]
    ws = [w for w in WEEKS if w["mod"] == m["no"]]
    items = "\n".join(
        f'<li data-bab="mg{w["wk"]:02d}" data-total="{totals[w["wk"]]}">{L_wk(w["wk"])} '
        f'<a href="minggu-{w["wk"]:02d}/">{w["bab"]}</a> <span class="bab-progres"></span></li>' for w in ws)
    page(f"modul-{m['no']}/index.md", f"""
# Modul {m['no']} · {MOD_JUDUL[m['no']]}

{L_sub(m)} {L_bloom(m['level'])} {L_task(m, '../tugas/')} {" ".join(L_ind(c['ind']) for c in m['criteria'])}

**Minggu {m['weeks'][0]}–{m['weeks'][1]} · bobot {bobot(m):g}% nilai akhir**

{m['sub']}

## Minggu

<ul class="bab-daftar">
{items}
</ul>

Setiap minggu: pelajari babnya di rumah (± 180 menit) dan masukkan kode selesai sebelum kelas; di kelas Anda langsung mengerjakan aktivitas.

## Bahan kajian (RPS)

{chr(10).join(f"{i}. {x}" for i, x in enumerate(m['materi'], 1))}

## Tugas modul: {L_task(m, '../tugas/')} {b['judul']}

{b['peran']}

- Check-in (umpan balik sebelum dinilai): minggu {m['weeks'][1] - 1}
- Dikumpulkan dan dinilai: minggu {m['weeks'][1]}
- Kriteria: {"; ".join(f"{L_ind(c['ind'])} {c['nama']} ({c['w']}%)" for c in m['criteria'])}

[Buka halaman tugas {m['nama']}](../tugas/{b['slug']}.md)
""")

page("belajar.md", f"""
# Cara belajar di mata kuliah ini

Kelas ini memakai pola *flipped*: teori dipelajari sendiri dari ebook sebelum kelas, dan waktu di kelas dipakai untuk praktik di server, diskusi kasus dan umpan balik. Semua pertemuan luring.

- **Sebelum kelas (± 180 menit).** Buka bab minggu itu. Setiap bab terdiri atas beberapa subbab yang bisa dibuka satu per satu: teori, contoh dari usaha, keluaran perintah Linux, gambar, simulator yang Anda gerakkan sendiri, dan misi.
- **Kuis dicek otomatis.** Kuis muncul sebagai jendela kecil (popup), satu soal setiap kali. Kuis terbuka berurutan dan jawaban salah memunculkan petunjuk. Kemajuan tersimpan di browser ini; jika berganti perangkat, kuis harus diulang.
- **Pendalaman (opsional).** Beberapa bab punya bagian tambahan yang lebih teknis di bawah kode selesai. Bagian ini boleh dilewati: tidak dibutuhkan untuk kode selesai, aktivitas kelas maupun tugas.
- **Kode selesai.** Setelah semua kuis satu bab selesai, tulis NIM Anda untuk mendapat kode dan masukkan di e-Learn **sebelum kelas dimulai**. Dosen mencatat kode setiap minggu sebagai bukti keterlibatan.
- **Di kelas (150 menit).** Kuis pembuka singkat, lalu langsung aktivitas. Mahasiswa yang belum belajar di rumah akan tertinggal di aktivitas.
- **Tidak ada tugas mingguan.** Angka, tangkapan layar dan catatan dari aktivitas kelas langsung dipakai di satu tugas per modul (minggu 4, 8, 12 dan 16).

## Empat modul

{table(["Modul", "Minggu", "Tugas", "Bobot"], [[f"[Modul {m['no']} · {MOD_JUDUL[m['no']]}](modul-{m['no']}/index.md)", f"{m['weeks'][0]}–{m['weeks'][1]}", L_task(m, "tugas/"), f"{bobot(m):g}%"] for m in MODULES])}

## Buku rujukan

{chr(10).join(f"- **{r[1]}** {r[2]}" for r in REFERENSI)}

R2 (OSTEP), R3 (dokumentasi Ubuntu Server) dan R6 (The Linux Command Line) dapat dibaca gratis di internet. Bab ebook sudah cukup untuk kuis, aktivitas dan tugas. Bagian "Bacaan" di akhir bab menyebut paling banyak satu bacaan wajib yang singkat; sisanya opsional.
""")
print("pages written")
