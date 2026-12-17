# -*- coding: utf-8 -*-
"""Companion document: 16-week lesson plan + OBE alignment matrices + rule audit."""
import html, sys
from data import *
from check import run, contributions, bobot

E = html.escape
results = run()
assert all(r[2] for r in results), [r[0] for r in results if not r[2]]
cpl_share, ind_share = contributions()
crit = {c["id"]: (m, c) for m in MODULES for c in m["criteria"]}
C = COURSE
o = []
w = o.append
w("""<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Rencana Pembelajaran 16 Minggu dan Matriks OBE – Sistem Operasi 2026-2</title>
<style>
@page { size: A4 landscape; margin: 11mm 10mm 12mm 10mm;
  @bottom-left { content: "ISB02503203 Sistem Operasi 2026-2 · Rencana pembelajaran dan matriks OBE · draf lokal"; font: 7pt 'DejaVu Sans Condensed'; color:#666 }
  @bottom-right { content: "Halaman " counter(page) " / " counter(pages); font: 7pt 'DejaVu Sans Condensed'; color:#666 } }
body { font-family: 'DejaVu Sans Condensed','DejaVu Sans',sans-serif; font-size: 7.6pt; line-height: 1.28 }
h1 { font-size: 13pt; margin: 0 0 2px } h2 { font-size: 10.5pt; margin: 10px 0 4px; color:#1f4e79; border-bottom: 1.2pt solid #1f4e79 }
h3 { font-size: 9pt; margin: 8px 0 3px; color:#1f4e79 }
table { border-collapse: collapse; width: 100%; margin-bottom: 6px } tr { page-break-inside: avoid }
td, th { border: 0.6pt solid #777; padding: 2px 3px; vertical-align: top; text-align: left } th { background: #dce6f1 }
.c { text-align: center } .note { color:#444 } .pass { color:#1e6b1e; font-weight:bold } .fail { color:#b00; font-weight:bold }
.as { background:#fff2cc } .on { background:#e2efda } .pg { page-break-before: always }
ul { margin:0; padding-left: 11px } .tag { font-size: 6.8pt; color:#1f4e79 }
</style></head><body>
""")
w(f"<h1>Rencana Pembelajaran 16 Minggu dan Matriks Keselarasan OBE</h1><p>{C['kode']} Sistem Operasi · {C['sks']} sks · Semester {C['semester']} · Periode {C['periode']} · pendamping {C['dokumen']} (draf lokal, belum diajukan di CEdX)</p>")

w("<h2>1. Alur CPL → CPMK → Sub-CPMK → kriteria → tugas</h2>")
w(f"<p><b>CPMK ({E(CPMK_LEVEL)}):</b> {E(CPMK)}<br><b>CPL:</b> " + "; ".join(f"CPL {k} {E(v[0])}" for k, v in CPL.items()) + ".</p>")
w("<table><tr><th>Bagian CPMK</th><th style='width:30%'>Sub-CPMK</th><th>Minggu</th><th>Tugas, bobot</th><th style='width:31%'>Kriteria (id → indikator CEdX)</th></tr>")
for m in MODULES:
    w(f"<tr><td>{E(CPMK_PARTS[m['part']])}</td><td><b>Sub-CPMK {m['no']}</b> · {E(m['kognitif'])}<br>{E(m['sub'])}</td><td class='c'>{m['weeks'][0]}–{m['weeks'][1]}</td>"
      f"<td>{E(m['task'])}, {bobot(m):g}%<br><span class='note'>check-in mg {m['weeks'][1]-1}, asesmen mg {m['weeks'][1]}</span></td>"
      f"<td><ul>{''.join(f'<li><b>{E(c['nama'])}</b> ({c['w']}%) → CPL-{c['ind']} {E(IND[c['ind']][1])}: {E(c['aspek'])}</li>' for c in m['criteria'])}</ul></td></tr>")
w("</table>")

w("<h2 class='pg'>2. Rencana pembelajaran mingguan (flipped dan blended)</h2>")
w("<p class='note'>Setiap minggu (3 sks = 510 menit): sesi interaktif 150 menit (50 × sks) berisi misi ebook dan praktik; 360 menit belajar terstruktur dan mandiri (120 × sks) "
  "dipakai untuk pemanasan dan eksplorasi ebook serta mengerjakan satu tugas modul. Tidak ada tugas mingguan terpisah; hasil aktivitas kelas langsung menjadi bahan tugas modul. "
  "Mode L = luring di lab; D = daring (sesi sinkron e-Learn/Zoom + kerja mandiri di server kelas). Baris kuning = minggu asesmen (tanpa materi baru); baris hijau = minggu daring. "
  "Kolom ‘Melatih kriteria’ menunjukkan kriteria rubrik yang dilatih oleh aktivitas minggu itu.</p>")
w("<table><tr><th>Mg</th><th>Mode</th><th>Modul</th><th style='width:13%'>Topik / bahan kajian</th><th style='width:17%'>Pemanasan ebook</th><th style='width:27%'>Sesi interaktif (150')</th><th style='width:14%'>Setelah kelas</th><th>Sumber belajar</th><th>Melatih kriteria</th></tr>")
for x in WEEKS:
    m = MODULES[x["mod"] - 1]
    cls = " class='as'" if x.get("assess") else (" class='on'" if x["mode"] == "D" else "")
    mats = "; ".join(m["materi"][i] for i in x["mat"]) if not x.get("assess") else "Asesmen " + m["task"]
    tags = ", ".join(f"{crit[k][1]['nama']} (CPL-{crit[k][1]['ind']})" for k in x["builds"]) if x["builds"] else f"Asesmen {m['nama']}: " + ", ".join(c["nama"] for c in m["criteria"])
    w(f"<tr{cls}><td class='c'><b>{x['wk']}</b></td><td class='c'>{x['mode']}</td><td>M{m['no']}<br><span class='tag'>{E(m['kognitif'].split(' (')[0])}</span></td>"
      f"<td><b>{E(x['topik'])}</b><br><span class='tag'>{E(mats)}</span></td><td><ul>{''.join('<li>'+E(a)+'</li>' for a in x['pra'])}</ul></td>"
      f"<td><ul>{''.join('<li>'+E(a)+'</li>' for a in x['sesi'])}</ul></td><td>{E(x['dalam'])}</td><td>{E(x['res'])}</td><td>{E(tags)}</td></tr>")
w("</table>")
w("<p class='note'>Perangkat e-Learn (Kurikulum bag. 20): video pengantar 3–5 menit dengan infografis, infografis peta belajar 4 modul, profil dosen, persyaratan kelas, CPMK, luaran, rancangan asesmen dan rubrik; tiap pertemuan memuat aktivitas di atas, peta konsep, video, salindia dan referensi.</p>")

w("<h2 class='pg'>3. Matriks keselarasan</h2>")
w("<h3>3.1 Kontribusi mata kuliah terhadap CPL (Kurikulum 2025, hal. 90)</h3><table><tr><th>Mata kuliah</th>" + "".join(f"<th class='c'>CPL {k}</th>" for k in range(1, 11)) + "</tr>")
w("<tr><td>Sistem Operasi</td>" + "".join(f"<td class='c'>{'✓' if k in CURRICULUM_CPL else ''}</td>" for k in range(1, 11)) + "</tr></table>")

w("<h3>3.2 Kriteria rubrik × minggu latihan (constructive alignment)</h3><table><tr><th style='width:30%'>Kriteria</th><th>Ind.</th>" + "".join(f"<th class='c'>{x['wk']}</th>" for x in WEEKS) + "</tr>")
for k, (m, c) in crit.items():
    cells = ""
    for x in WEEKS:
        if k in x["builds"]:
            cells += "<td class='c'>L</td>"
        elif x.get("assess") and x["mod"] == m["no"]:
            cells += "<td class='c as'><b>A</b></td>"
        elif x["mod"] == m["no"] and any("Check-in" in a for a in x["sesi"]):
            cells += "<td class='c'>·</td>"
        else:
            cells += "<td></td>"
    w(f"<tr><td><b>{E(m['nama'])} · {E(c['nama'])}</b> {E(c['aspek'])}</td><td class='c'>CPL-{c['ind']}</td>{cells}</tr>")
w("</table><p class='note'>L = dilatih di minggu itu (umpan balik formatif pada check-in); A = dinilai. Setiap kriteria dilatih sebelum dinilai.</p>")

w("<h3>3.3 Kontribusi tiap CPL dan indikator terhadap nilai akhir</h3><table><tr><th>CPL</th><th>Indikator</th>" + "".join(f"<th class='c'>{E(m['task'])}</th>" for m in MODULES) + "<th class='c'>Total</th></tr>")
for k in CPL:
    inds = [i for i in IND if IND[i][0] == k]
    for j, i in enumerate(inds):
        cells = "".join(
            (lambda s: f"<td class='c'>{s:g}%</td>" if s else "<td class='c'>–</td>")(sum(bobot(m) * c["w"] / 100 for c in m["criteria"] if c["ind"] == i))
            for m in MODULES)
        first = f"<td rowspan='{len(inds)}'><b>CPL {k}</b> {E(CPL[k][0])}<br>total {cpl_share[k]:g}%</td>" if j == 0 else ""
        w(f"<tr>{first}<td>{E(i + ' ' + IND[i][1])}</td>{cells}<td class='c'><b>{ind_share[i]:g}%</b></td></tr>")
w("</table><p class='note'>Ketercapaian CPL per mahasiswa = skor kriteria yang dipetakan ke indikator (unggah per indikator di CEdX). Sub-CPMK tercapai bila skor tugas ≥ 70 (mastery); di bawah 70 mendapat satu kesempatan perbaikan (maks. 70).</p>")

w("<h2 class='pg'>4. Pemeriksaan terhadap kurikulum, pedoman RPS dan prinsip OBE</h2><table><tr><th style='width:31%'>Ketentuan</th><th style='width:21%'>Sumber</th><th>Hasil</th><th>Status</th></tr>")
for rule, src, ok, det in results:
    w(f"<tr><td>{E(rule)}</td><td>{E(src)}</td><td>{E(det)}</td><td class='{'pass' if ok else 'fail'}'>{'LULUS' if ok else 'GAGAL'}</td></tr>")
w("</table>")
MUTU = [
    ("Kejelasan rumusan capaian pembelajaran", "CPMK = kurikulum; Sub-CPMK dengan unsur ABCD"),
    ("Kejelasan kontribusi CPMK terhadap CPL", "3.1, 3.3"),
    ("Kelengkapan unsur CPMK", "Tabel 1: empat bagian CPMK → empat Sub-CPMK"),
    ("Hubungan CPMK – Sub-CPMK", "Tabel 1; kata kerja sama"),
    ("Hubungan Sub-CPMK – asesmen luaran", "Tabel 1; RPS bagian Tugas 1–4"),
    ("Hubungan Sub-CPMK – aktivitas belajar", "Tabel 2 dan 3.2"),
    ("Hubungan Sub-CPMK – bahan kajian", "Tabel 2 (materi per minggu)"),
    ("Hubungan Sub-CPMK – indikator penilaian", "Tabel 1, 3.2"),
    ("Hubungan CPL – indikator penilaian", "3.3"),
    ("Indikator penilaian dengan deskripsi keberhasilan", "Rubrik 4 jenjang per kriteria (RPS)"),
    ("Kesesuaian strategi dan metode dengan CPMK", "Case-based + flipped; aktivitas mengikuti kata kerja Sub-CPMK"),
    ("Keruntutan tahapan pembelajaran", "menjelaskan → menganalisis proses → menganalisis memori/berkas → menerapkan"),
    ("Kelengkapan deskripsi tugas", "RPS Tugas 1–4: metode, luaran, AI level, durasi"),
    ("Kelayakan waktu (sks) dengan tugas", "136 jam ≥ 135 jam"),
    ("Kelayakan bobot dengan waktu belajar", "bobot = minggu modul / 16"),
    ("Kelengkapan rubrik di setiap tugas", "RPS Tugas 1–4"),
    ("Kejelasan dan kepraktisan rubrik", "deskripsi teramati; A dibangun di atas mastery"),
    ("Kelengkapan isian format RPS", "semua isian CEdX terisi di salinan RPS"),
]
w("<h3>Indikator mutu RPS (Pedoman Penyusunan RPS UC/GUI/TLiC/24, 2.2.3 k)</h3><table><tr><th>No</th><th>Indikator mutu</th><th>Dipenuhi di</th></tr>"
  + "".join(f"<tr><td class='c'>{n}</td><td>{E(a)}</td><td>{E(b)}</td></tr>" for n, (a, b) in enumerate(MUTU, 1)) + "</table></body></html>")
open(sys.argv[1], "w", encoding="utf-8").write("\n".join(o))
