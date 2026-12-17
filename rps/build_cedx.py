# -*- coding: utf-8 -*-
"""Local clone of the CEdX 'Print RPS' layout (Indonesian), built from data.py."""
import html, sys
from data import *
from check import run, bobot

E = html.escape
assert all(r[2] for r in run()), "OBE checks failed"
LVL = {2: "Memaknai", 3: "Mengaplikasikan", 4: "Menganalisis"}
LVLDESC = {  # as shown in CEdX
    2: "Menjelaskan/mengklarifikasi ide, gagasan, konsep yang dipelajari",
    3: "Menerapkan/menggunakan pengetahuan yang sudah dipelajari ke dalam konteks lain",
    4: "Mencari hubungan, persamaan dan perbedaan melalui strategi mengklasifikasikan, membandingkan, mengkaji atau menguji",
}
TASKNAME = {"AFL 1": "AFL 1 (Assesment for Learning 1)", "AFL 2": "AFL 2 (Assesment for Learning 2)",
            "AFL 3": "AFL 3 (Assesment for Learning 3)", "ALP": "ALP (Assesment of Learning Performance)"}
METODE_DEF = ("Case-based Learning",
              "Proses belajar kasus nyata atau simulasi kasus untuk membantu mahasiswa memahami konsep dan teori dalam konteks praktis.")  # as shown in CEdX
IND_ID = {  # exact CEdX labels (Indonesian RPS, rubric dropdown)
    "2.1": "2.1 Inisiatif dan Intensitas keterlibatan - Initiative & Adaptability",
    "3.1": "3.1 Kualitas ide/gagasan - Analytical & Critical thinking",
    "3.2": "3.2 Ketajaman analisis - Analytical & Critical thinking",
    "3.3": "3.3 Kekritisan kajian - Analytical & Critical thinking",
    "9.1": "9.1 Ketrampilan belajar sepanjang hayat (Improvisasi strategi belajar,Ketekunan usaha,Keterampilan literasi digital) - Learning skills & Lifelong learning",
}
CPL_NUM = {2: "2. ", 3: "3. ", 9: "9. "}
C = COURSE

o = []
w = o.append
w("""<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>RPS_ISB02503203_2026-2 (draft, salinan lokal format CEdX)</title>
<style>
@page { size: A4 landscape; margin: 10mm 10mm 12mm 10mm;
  @top-right { content: "Sesuai isi CEdX per 17 Desember 2026 – status: Rancangan (belum diajukan)"; font: bold 7pt 'DejaVu Sans Condensed'; color: #c00 } }
body { font-family: 'DejaVu Sans Condensed', 'DejaVu Sans', sans-serif; font-size: 7.6pt; line-height: 1.25; color: #000 }
table { border-collapse: collapse; width: 100% } td, th { border: 0.8pt solid #000; padding: 2px 4px; vertical-align: top; text-align: left }
th, .lbl { font-weight: bold } .c { text-align: center } .lbl { width: 15% }
.inner td, .inner th { border: 0.6pt solid #000 }
.pg { page-break-before: always }
h2 { font-size: 11pt; margin: 0 0 4px } hr { border: 0; border-top: 0.8pt solid #888; margin: 4px 0 10px }
.info td { border: 0; padding: 2px 3px } .info .k { font-weight: bold; width: 14% } .info .k2 { font-weight: bold; width: 12% }
.mast { background: #90ee90 } .u { text-decoration: underline }
.logo { font: bold 11pt serif; color: #1f3864; text-align:center } .logo small { font: 6pt sans-serif; display:block; color:#333 }
ul.dot { margin: 0; padding-left: 12px; list-style: circle }
</style></head><body>
""")

# ---------------------------------------------------------------- page 1
w(f"""<table>
<tr><td rowspan="3" class="logo" style="width:19%;vertical-align:middle">UNIVERSITAS CIPUTRA<small>CREATING WORLD CLASS ENTREPRENEURS</small></td>
<td colspan="3" class="lbl" style="width:58%">RENCANA PEMBELAJARAN SEMESTER</td><td class="c lbl">PERIODE</td></tr>
<tr><td class="lbl">PROGRAM STUDI/DEPARTEMEN</td><td colspan="2">Sistem Informasi</td><td rowspan="2" class="c" style="vertical-align:middle">2026-2</td></tr>
<tr><td class="lbl">FAKULTAS</td><td colspan="2">{E(C['fakultas'])}</td></tr>
<tr><th class="c">KODE MATA KULIAH</th><th class="c">NAMA MATA KULIAH</th><th class="c" colspan="2">DOSEN KORDINATOR</th><th class="c">BOBOT (sks)</th></tr>
<tr><td class="c">{C['kode']}</td><td class="c">Operating Systems</td><td class="c" colspan="2">Yustus Eko Oktian, S.T., M.Sc., Ph.D.</td><td class="c">{C['sks']}</td></tr>
<tr><th class="c" colspan="4"></th><th class="c">NO. DOKUMEN</th></tr>
<tr><td colspan="4"></td><td class="c">{C['dokumen']}</td></tr>
</table>
<table style="border-top:0">
<tr><td class="lbl">CAPAIAN PEMBELAJARAN MATA KULIAH</td><td>{E(CPMK)}</td></tr>
<tr><td class="lbl">KATA KUNCI CAPAIAN PEMBELAJARAN MATAKULIAH</td><td>4 Menganalisis<br>{E(LVLDESC[4])}</td></tr>
<tr><td></td><td><table class="inner"><tr><th class="c" style="width:58%">CPL</th><th class="c">Indikator</th></tr>""")
for k, (kw, txt) in CPL.items():
    inds = [i for i in IND if IND[i][0] == k]
    for j, i in enumerate(inds):
        first = f"<td rowspan='{len(inds)}'>{CPL_NUM[k]}{E(txt[:-1] + ";")}</td>" if j == 0 else ""
        w(f"<tr>{first}<td>{E(IND_ID[i])}</td></tr>")
w(f"""</table></td></tr>
<tr><td class="lbl">DESKRIPSI MATA KULIAH</td><td>{E(DESKRIPSI)}</td></tr>
<tr><td class="lbl">METODE PEMBELAJARAN</td><td>{METODE_DEF[0]}<br>{E(METODE_DEF[1])}</td></tr>
<tr><td class="lbl">INTEGRASI TEKNOLOGI</td><td>Canva, Chat GPT, Perplexity, Turnitin</td></tr>
<tr><td class="lbl">MUATAN SDGs</td><td>Industri, Inovasi, dan Infrastuktur</td></tr>
<tr><td class="lbl">MUATAN SIMKATMAWA</td><td>-</td></tr>
<tr><td class="lbl">MATAKULIAH PRASYARAT</td><td>• -</td></tr>
</table>""")

# ---------------------------------------------------------------- module table
w("""<table class="pg"><tr><th rowspan="2" class="c">MODUL</th><th rowspan="2" class="c">MINGGU</th><th colspan="2" class="c">SUB CPMK</th>
<th rowspan="2" class="c">BOBOT SUB CPMK (%)</th><th rowspan="2" class="c">LUARAN TUGAS</th><th rowspan="2" class="c">STRATEGI PEMBELAJARAN</th><th colspan="2" class="c">BAHAN KAJIAN</th></tr>
<tr><th class="c" style="width:9%">DIMENSI PROSES KOGNITIF</th><th class="c" style="width:27%">DESKRIPSI KEMAMPUAN</th><th class="c" style="width:12%">MATERI PEMBELAJARAN</th><th class="c" style="width:9%">DIMENSI PENGETAHUAN</th></tr>""")
for m in MODULES:
    w(f"<tr><td>{m['no']}</td><td>Minggu {m['weeks'][0]} - Minggu {m['weeks'][1]}</td><td>{m['level']} {LVL[m['level']]}</td><td>{E(m['sub'])}</td>"
      f"<td>• <span class='u'>{E(TASKNAME[m['task']])}<br>{bobot(m):.2f} %</span></td><td>{'<br>'.join('-' + E(x.strip()) for x in m['luaran'].split(';'))}</td>"
      f"<td>{'<br>'.join(E(s.strip()) for s in m['strategi'].split(';'))}</td><td>1. IT Infrastructure</td><td>1. {E(m['pengetahuan'])}</td></tr>")
w("</table>")

# ---------------------------------------------------------------- references, rules
w('<table class="pg"><tr><td rowspan="%d" class="lbl c" style="width:13%%">REFERENSI</td><td colspan="2" class="c">Main Reference</td></tr>' % (len(REFERENSI) + 2))
for grp in ("Utama", "Pendukung"):
    if grp == "Pendukung":
        w('<tr><td colspan="2" class="c">Supporting Reference</td></tr>')
    for g, r, t in REFERENSI:
        if g == grp:
            w(f"<tr><td style='width:3%'>{r}</td><td>{E(t)}</td></tr>")
w(f'<tr><td rowspan="{len(ATURAN)}" class="lbl c">ATURAN PERKULIAHAN</td><td>1</td><td>{E(ATURAN[0])}</td></tr>')
for n, a in enumerate(ATURAN[1:], 2):
    w(f"<tr><td>{n}</td><td>{E(a)}</td></tr>")
w('<tr><td class="lbl c">DOSEN TAMU</td><td colspan="2">-</td></tr></table>')

# ---------------------------------------------------------------- tasks
for i, m in enumerate(MODULES, 1):
    crit = m["criteria"]
    w(f"""<div class="pg"><h2>Tugas {i}</h2><hr>
<table class="info">
<tr><td class="k">Nama Tugas</td><td>: <b>{E(m['nama'])}</b></td><td class="k2">Nama Mata Kuliah</td><td>: {C['kode']} - Operating Systems ({C['sks']} sks)</td></tr>
<tr><td class="k">Bobot Penilaian</td><td>: • <b>{E(TASKNAME[m['task']])} : {bobot(m):g}%</b></td><td class="k2">Dosen Kordinator</td><td>: <b>Yustus Eko Oktian, S.T., M.Sc., Ph.D.</b></td></tr>
<tr><td class="k">Sub CPMK</td><td colspan="3">: <b>{LVL[m['level']]} [{E(LVLDESC[m['level']])}]</b><br><b>{E(m['sub'])}</b></td></tr>
<tr><td class="k">Lama Pengerjaan</td><td colspan="3">: <b>Minggu {m['weeks'][0]} - Minggu {m['weeks'][1]}</b></td></tr></table>
<table style="margin-top:4px"><tr><td style="width:3%">1</td><td colspan="2"><b>URAIAN TUGAS</b></td></tr>
<tr><td></td><td style="width:22%">METODE PENGERJAAN TUGAS</td><td>{E(m['metode_tugas'])}</td></tr>
<tr><td></td><td>LUARAN TUGAS YANG HARUS DIHASILKAN</td><td>{E(m['luaran_detail'])}</td></tr>
<tr><td></td><td>LEVEL AI</td><td>{E(m['ai_level'])}</td></tr>
<tr><td>2</td><td><b>KRITERIA PENILAIAN DAN BOBOT NILAI</b></td><td><ul class="dot">{''.join(f"<li>{E(c['aspek'])}: {c['w']:.3f}%</li>" for c in crit)}</ul></td></tr></table>
<p style="margin:10px 0 4px"><b>Rubrik Penilaian Tugas {i}</b></p>
<table><tr><th class="c" style="width:13%">Indikator CPL</th><th class="c" style="width:16%">Kriteria</th><th class="c" style="width:5%">Bobot</th>
<th class="c">45 - 54.99 (D)</th><th class="c">55 - 69.99 (C, C+)</th><th class="c mast">MASTERY 70 - 84.99 (B-, B, B+)</th><th class="c">85-100 (A-, A)</th></tr>""")
    for c in crit:
        w(f"<tr><td>{E(IND_ID[c['ind']].split(' - ')[0])}</td><td>{E(c['aspek'])}</td><td>{c['w']:.3f}</td>"
          f"<td>{E(c['D'])}</td><td>{E(c['C'])}</td><td class='mast'>{E(c['B'])}</td><td>{E(c['A'])}</td></tr>")
    w("</table></div>")

import os
PUBLIC = os.environ.get("PUBLIC") == "1"  # public copy: no staff ID numbers
NIK = ("-", "-") if PUBLIC else ("20080036", "20230383")
w(f"""<div class="pg"><hr><h2>Dosen Pengampu</h2><br>
<table style="width:48%"><tr><td>No.</td><td>NIK</td><td>Nama</td></tr>
<tr><td>1</td><td>{NIK[0]}</td><td>Adi Suryaputra Paramita</td></tr>
<tr><td>2</td><td>{NIK[1]}</td><td>Yustus Eko Oktian</td></tr></table><hr style="width:48%;margin-left:0">
<p style="font-size:7pt"><b>Salinan isi CEdX.</b> Dokumen ini dibuat ulang dari nilai yang tersimpan di CEdX pada 17 Desember 2026 dalam format cetak RPS CEdX. Status di CEdX: Rancangan (belum diajukan, ditinjau, atau disetujui). Rencana pembelajaran mingguan dan matriks keselarasan OBE ada di dokumen pendamping.</p></div>
</body></html>""")
open(sys.argv[1], "w", encoding="utf-8").write("\n".join(o))
