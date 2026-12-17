# -*- coding: utf-8 -*-
"""Single source of truth for the RPS Sistem Operasi 2026-2.
Every table in the RPS, the task sheets and the alignment matrices is built from this file,
and check.py tests the OBE rules against it."""

COURSE = {
    "prodi": "Sistem Informasi (Information System for Business)",
    "fakultas": "Fakultas Teknologi Informasi",
    "periode": "2026-2 (Genap)",
    "kode": "ISB02503203",
    "nama": "Sistem Operasi (Operating Systems)",
    "sks": 3,
    "semester": 2,
    "dokumen": "RPS/ISB02503203/2026-2",
    "kurikulum": "Kurikulum Prodi Sistem Informasi 2025 (No. 002/UC-SIFT/CUR/VI/2025)",
    "koordinator": "Yustus Eko Oktian, S.T., M.Sc., Ph.D. (20230383)",
    "tim": ["Prof. Dr. Adi Suryaputra Paramita, S.Kom., M.Kom. (20080036)",
            "Yustus Eko Oktian, S.T., M.Sc., Ph.D. (20230383)"],
    "kaprodi": "Indra Maryati, S.Kom., M.Kom.",
    "prasyarat": "-",
    "bahan_kajian": "IT Infrastructure (Dasar Ilmu Komputasi)",
}

# CPL charged to the course: Kurikulum 2025, tabel kontribusi CPMK semester 2 (hal. 90),
# wording as shown in CEdX.
CPL = {
    2: ("Initiative & Adaptability",
        "Mampu mengembangkan inisiatif dan beradaptasi dengan perkembangan bidang Sistem dan Teknologi "
        "Informasi, kehidupan sosial ekonomi dan kesehatan masyarakat, lingkungan, dan budaya, dalam skala "
        "lokal, nasional, maupun global; yang berbasis pada prinsip Integritas, Profesionalisme, dan "
        "Entrepreneurship (IPE)."),
    3: ("Analytical & Critical thinking",
        "Mampu mengembangkan pemikiran konseptual secara logis, analitis, dan kritis, yang berfokus pada "
        "peningkatan mutu dan kemajuan bidang Sistem Informasi terintegrasi untuk peningkatan proses bisnis "
        "organisasi."),
    9: ("Learning skills & Lifelong learning",
        "Mampu mengembangkan strategi belajar mandiri secara berkelanjutan, dengan menggunakan TIK dan "
        "teknologi terkini secara efektif serta menerapkan prinsip etika dalam melakukan literasi informasi."),
}
# CPL ticks for "Sistem Operasi" in the curriculum (checked by check.py)
CURRICULUM_CPL = {2, 3, 9}

# Indicators offered by CEdX for this course (rubric dropdown, read 17 Dec 2026)
IND = {
    "2.1": (2, "Initiative and participation intensity"),
    "3.1": (3, "Idea/thought quality"),
    "3.2": (3, "Accuracy of analysis"),
    "3.3": (3, "Critical depth of review"),
    "9.1": (9, "Learning skills & lifelong learning (learning strategy, perseverance, and digital literacy)"),
}

CPMK = ("Mahasiswa mampu menjelaskan konsep dasar sistem operasi, menganalisis manajemen proses, memori "
        "dan sistem berkas, serta menerapkan prinsip kerja sistem operasi dalam pengelolaan sumber daya "
        "komputer.")
CPMK_LEVEL = "4 Menganalisis (Analyzing)"
# The CPMK split into its parts; each must be covered by exactly one Sub-CPMK
CPMK_PARTS = {
    "P1": "menjelaskan konsep dasar sistem operasi",
    "P2": "menganalisis manajemen proses",
    "P3": "menganalisis manajemen memori dan sistem berkas",
    "P4": "menerapkan prinsip kerja sistem operasi dalam pengelolaan sumber daya komputer",
}

DESKRIPSI = ("Mata kuliah Sistem Operasi bertujuan untuk memberikan pemahaman kepada mahasiswa mengenai konsep "
             "dasar dan prinsip kerja sistem operasi dalam mengelola sumber daya komputer. Mahasiswa akan "
             "mempelajari manajemen proses, manajemen memori, sistem berkas, serta mekanisme penjadwalan dan "
             "sinkronisasi. Melalui pembelajaran ini, mahasiswa diharapkan mampu menganalisis dan menerapkan "
             "fungsi sistem operasi dalam pengelolaan perangkat keras dan perangkat lunak secara efisien. "
             "Proses pembelajaran mencakup teori, simulasi, dan praktik langsung menggunakan sistem operasi "
             "berbasis open-source atau virtualisasi.")

METODE = ("Case-based Learning (Kurikulum 2025 bag. 18.2). Setiap mahasiswa memegang satu kasus bisnis (kartu kasus) dari minggu 1 sampai 16 dan berperan sebagai analis sistem informasi bagi organisasi tersebut: sistem operasi dipelajari sebagai lapisan infrastruktur TI dari sistem informasinya, dan setiap tugas diakhiri dengan rekomendasi atau tindakan bagi organisasi yang didukung data. Dilaksanakan dengan flipped classroom: teori dipelajari mandiri dari ebook interaktif sebelum kelas, dan seluruh 16 pertemuan luring dipakai untuk aktivitas praktik.")
TEKNOLOGI = ["Chat GPT", "Perplexity", "Canva", "Turnitin",
             "Ubuntu Server LTS (server kelas dan VM mahasiswa)", "VirtualBox / UTM",
             "Simulator penjadwalan dan penggantian halaman (Python)", "Moodle e-Learn"]
SDG = "Ya: Industry, Innovation, and Infrastructure (SDG 9) — pengelolaan infrastruktur TI yang andal dan efisien untuk usaha."
SIMKATMAWA = "Tidak"

from modules import MODULES

from weeks import WEEKS

REFERENSI = [
    ("Utama", "R1", "Greg Tomsho. (2021). Guide to Operating Systems (6th ed.). Boston: Cengage Learning."),
    ("Utama", "R2", "Remzi H. Arpaci-Dusseau, Andrea C. Arpaci-Dusseau. (2023, September 28). Operating Systems: Three Easy Pieces (Version 1.10). University of Wisconsin-Madison. https://pages.cs.wisc.edu/~remzi/OSTEP/"),
    ("Utama", "R3", "Canonical. (2026, December 17). Ubuntu Server documentation. Ubuntu. https://documentation.ubuntu.com/server/"),
    ("Pendukung", "R4", "Abraham Silberschatz, Peter B. Galvin, Greg Gagne. (2018). Operating System Concepts (10th ed.). Hoboken: Wiley."),
    ("Pendukung", "R5", "William Stallings. (2018). Operating Systems: Internals and Design Principles (9th ed.). Hoboken: Pearson."),
    ("Pendukung", "R6", "William Shotts. (2019). The Linux Command Line (2nd ed.). San Francisco: No Starch Press."),
]

ATURAN = [  # exact text and order as stored in CEdX
    "Apabila ditemukan plagiarism, baik dalam tugas maupun ujian, mahasiswa akan dikenakan sanksi berupa pembatalan nilai tugas atau pembatalan nilai mata kuliah. Pembatalan nilai artinya nilai = 0.",
    "Bagi mahasiswa yang terlambat dalam mengumpulkan tugas akan dikenakan sanksi berupa pengurangan nilai/mengulang tugas/tugas tidak diterima.",
    "Dosen wajib menjalankan pembelajaran berbasis kepada RPS yang telah disampaikan kepada mahasiswa.",
    "Mahasiswa dengan nilai suatu tugas di bawah 70 (belum mencapai mastery) mendapat satu kesempatan perbaikan dalam dua minggu setelah umpan balik, dengan nilai maksimum 70.",
    "Mahasiswa yang memalsukan identitas, baik dalam presensi mata kuliah, pengerjaan tugas atau ujian, maka nilai mata kuliah tersebut dinyatakan batal (nilai mata kuliah = 0).",
    "Penggunaan AI mengikuti Pedoman Penggunaan Gen AI Universitas Ciputra (UC/GUI/REC/18) dan AI Level pada setiap tugas. Setiap laporan wajib memuat lampiran penggunaan AI dan hasil pendeteksi AI; konten teks hasil AI maksimal 30%, di atas itu laporan ditolak dan dapat direvisi dalam tenggang waktu dari dosen. Setiap jawaban AI yang dipakai wajib diverifikasi dan dicatat di log belajar; bukti praktik harus berasal dari perintah yang benar-benar dijalankan mahasiswa.",
    "Presensi dosen juga diberlakukan keterlambatan maksimum 15 menit sejak jadwal kuliah dimulai, sebagai tanda kehadirannya.",
    "Presensi mahasiswa hanya dibuka selama 15 menit sejak jadwal kuliah dimulai. Jika melebihi batas waktu tersebut, maka nama mahasiwa tidak bisa tercantum dalam presensi kehadiran.",
]

BANDS = [("D", "45 – 54,99 (D)"), ("C", "55 – 69,99 (C, C+)"), ("B", "MASTERY 70 – 84,99 (B-, B, B+)"), ("A", "85 – 100 (A-, A)")]

# Short display names of the rubric criteria (the site shows these, not the internal ids)
KRIT_NAMA = {'K1a': 'Penjelasan konsep SO', 'K1b': 'Bukti pengamatan Linux', 'K1c': 'Keterlibatan dalam eksplorasi', 'K2a': 'Analisis penjadwalan', 'K2b': 'Kajian konkurensi dan kebijakan', 'K3a': 'Analisis kapasitas', 'K3b': 'Kajian proteksi data', 'K3c': 'Literasi digital', 'K4a': 'Penerapan mekanisme SO', 'K4b': 'Inisiatif pada insiden baru', 'K4c': 'Strategi belajar mandiri'}
for _m in MODULES:
    for _i, _c in enumerate(_m["criteria"]):
        _c["id"] = f"K{_m['no']}{'abc'[_i]}"
        _c["nama"] = KRIT_NAMA[_c["id"]]

# Criteria trained per week are derived from the activity links in briefs.py (one source, no hand-typed copy).
from briefs import BRIEFS as _BRIEFS
for _w in WEEKS:
    if not _w.get("assess"):
        _m = MODULES[_w["mod"] - 1]
        _w["builds"] = sorted({k for _a in _BRIEFS[_m["task"]]["aktivitas"] if _a["wk"] == _w["wk"] for k in _a["links"]})
