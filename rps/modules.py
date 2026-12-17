# -*- coding: utf-8 -*-
"""Modules derived top-down from the CPMK (Kurikulum 2025) and framed for Sistem Informasi:
the OS is studied as the IT-infrastructure layer of an organisation's information system
(Peta keilmuan: Dasar Ilmu Komputasi > IT Infrastructure; APTIKOM SI CPL01/CPL04 under CPL 3).
Every task ends in a decision or recommendation for the organisation, backed by OS data.
Method: Case-based Learning (Kurikulum bag. 18.2)."""

MODULES = [
    {
        "no": 1, "weeks": (1, 4), "task": "AFL 1", "nama": "AFL-1", "task_full": "AFL 1 (Assessment for Learning 1)",
        "part": "P1", "kognitif": "2 Memaknai (Interpreting)", "level": 2, "verb": "menjelaskan",
        "pengetahuan": "Konsep",
        "sub": 'Mahasiswa mampu menjelaskan konsep dasar sistem operasi sebagai infrastruktur TI dalam sistem informasi organisasi (peran, struktur, layanan, jenis dan lisensi, virtualisasi dan cloud) untuk kasus bisnisnya berdasarkan pengamatan di Linux, dengan tepat dan didukung bukti.',  # CEdX: maks. 300 karakter
        "materi": ["Peran sistem operasi dalam sistem informasi organisasi sebagai pengelola sumber daya komputer",
                   "Struktur sistem operasi (kernel, mode kernel/pengguna), layanan dan system call",
                   "Jenis sistem operasi bagi organisasi: desktop, server, mobile; open-source dan proprietary; lisensi",
                   "Virtualisasi dan cloud: mesin virtual, kontainer, layanan IaaS"],
        "luaran": "Laporan yang berisi data dan informasi faktual; Presentasi (ppt, poster, dll.)",
        "luaran_detail": ("Profil infrastruktur kasus maks. 5 halaman: komponen sistem informasi kasus dan peran sistem "
                          "operasi di dalamnya, bukti pengamatan dari Linux, dan perbandingan pilihan sistem operasi atau "
                          "virtualisasi/cloud beserta implikasinya bagi organisasi; video penjelasan maks. 5 menit; lembar kerja minggu 1–3."),
        "strategi": "Melakukan eksplorasi pengetahuan dan inspirasi",
        "ai_level": "AI-Assisted Editing",
        "metode_tugas": ("Individu, berbasis kasus. Mahasiswa memetakan komponen sistem informasi pada kasus bisnisnya "
                         "(perangkat keras, sistem operasi, aplikasi, data, pengguna), mengamati sistem Linux untuk "
                         "membuktikan peran SO, lalu menjelaskan konsep dasar SO dan pilihan SO/virtualisasi/cloud yang "
                         "relevan bagi organisasi. Check-in minggu 3; pengumpulan dan presentasi minggu 4."),
        "criteria": [
            {"ind": "3.1", "w": 50,
             "aspek": "Ketepatan penjelasan konsep dasar SO (peran, struktur, layanan dan system call, jenis dan lisensi SO, virtualisasi dan cloud) dalam konteks sistem informasi kasus bisnis",
             "D": "Penjelasan banyak keliru atau hanya menyalin definisi tanpa kaitan dengan kasus.",
             "C": "Sebagian besar konsep benar, tetapi sedikitnya satu konsep inti keliru atau tidak dikaitkan dengan sistem informasi kasus.",
             "B": "Semua konsep inti dijelaskan dengan benar memakai kata-kata sendiri dan dikaitkan dengan sistem informasi kasus.",
             "A": "Seperti B, ditambah alasan pilihan SO atau virtualisasi/cloud bagi organisasi dijelaskan dengan pertimbangan biaya, lisensi atau dukungan."},
            {"ind": "3.2", "w": 30,
             "aspek": "Akurasi bukti pengamatan dari sistem Linux yang mendukung setiap penjelasan",
             "D": "Tidak ada bukti, atau bukti tidak berkaitan dengan klaim.",
             "C": "Bukti ada, tetapi sebagian tidak cocok dengan klaim atau tidak ditafsirkan.",
             "B": "Setiap klaim didukung keluaran perintah yang tepat dan ditafsirkan dengan benar.",
             "A": "Seperti B, ditambah bukti dibandingkan pada dua kondisi (mis. mesin fisik dan mesin virtual) dan perbedaannya dijelaskan."},
            {"ind": "2.1", "w": 20,
             "aspek": "Inisiatif dan intensitas partisipasi dalam eksplorasi sistem Linux (lembar kerja dan diskusi kasus)",
             "D": "Kurang dari separuh lembar kerja diselesaikan.",
             "C": "Lembar kerja belum lengkap, atau lengkap tetapi umpan balik check-in tidak ditindaklanjuti.",
             "B": "Semua lembar kerja lengkap tepat waktu dan umpan balik check-in ditindaklanjuti.",
             "A": "Seperti B, ditambah eksplorasi di luar langkah wajib yang terdokumentasi (perintah atau pertanyaan baru yang diselidiki sendiri)."},
        ],
    },
    {
        "no": 2, "weeks": (5, 8), "task": "AFL 2", "nama": "AFL-2", "task_full": "AFL 2 (Assessment for Learning 2)",
        "part": "P2", "kognitif": "4 Menganalisis (Analyzing)", "level": 4, "verb": "menganalisis",
        "pengetahuan": "Prinsip",
        "sub": 'Mahasiswa mampu menganalisis manajemen proses (proses, thread, penjadwalan CPU, sinkronisasi, deadlock) pada beban kerja aplikasi kasus bisnisnya melalui perhitungan, simulasi dan eksperimen di Linux, hingga menghasilkan rekomendasi kebijakan bagi organisasi yang didukung data.',  # CEdX: maks. 300 karakter
        "materi": ["Proses dan thread pada aplikasi bisnis (ERP, DBMS, layanan web)",
                   "Penjadwalan CPU dan kebijakan prioritas beban kerja: FCFS, SJF, Round Robin, Priority; nice dan CFS di Linux",
                   "Konkurensi dan sinkronisasi pada data bisnis bersama: race condition, critical section, penguncian",
                   "Deadlock pada sumber daya bersama: kondisi, pencegahan dan penanganan"],
        "luaran": "Presentasi (ppt, poster, dll.); Laporan yang berisi usulan solusi yang didukung konsep hasil analisis",
        "luaran_detail": ("Laporan analisis maks. 6 halaman: peta proses dan thread aplikasi kasus, metrik penjadwalan "
                          "untuk job mix kasus (hitung, simulator, eksperimen Linux), hasil uji race condition pada data "
                          "bersama kasus dan analisis risiko deadlock, serta rekomendasi kebijakan beban kerja beserta "
                          "dampaknya bagi layanan organisasi; video maks. 5 menit."),
        "strategi": "Melakukan eksperimen",
        "ai_level": "AI-Assisted Idea Generation and Structuring",
        "metode_tugas": ("Individu, berbasis kasus. Mahasiswa memetakan proses dan thread aplikasi bisnis kasusnya, "
                         "menghitung dan mensimulasikan penjadwalan untuk job mix kasus (mis. transaksi kasir, laporan "
                         "harian, backup), menguji race condition pada data bersama (mis. stok), menganalisis risiko "
                         "deadlock, lalu merekomendasikan kebijakan beban kerja bagi organisasi. Check-in minggu 7; "
                         "pengumpulan dan presentasi minggu 8."),
        "criteria": [
            {"ind": "3.2", "w": 50,
             "aspek": "Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)",
             "D": "Perhitungan sebagian besar salah atau tidak memakai job mix kasus.",
             "C": "Perhitungan benar untuk sebagian algoritma, atau tidak dicocokkan dengan simulator/eksperimen.",
             "B": "Perhitungan semua algoritma benar, cocok dengan simulator, dan eksperimen Linux ditafsirkan dengan benar.",
             "A": "Seperti B, ditambah perbedaan antara teori, simulator dan Linux dijelaskan penyebabnya."},
            {"ind": "3.3", "w": 50,
             "aspek": "Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)",
             "D": "Race condition atau risiko deadlock tidak dikenali pada kasus; rekomendasi tidak ada.",
             "C": "Masalah dikenali, tetapi rekomendasi tidak didukung data atau tidak membahas trade-off.",
             "B": "Masalah dibuktikan dengan uji, solusi diuji ulang, dan rekomendasi didukung data dengan trade-off dan dampaknya pada layanan.",
             "A": "Seperti B, ditambah alternatif dibandingkan dan batasan rekomendasi (kapan tidak berlaku) dinyatakan."},
        ],
    },
    {
        "no": 3, "weeks": (9, 12), "task": "AFL 3", "nama": "AFL-3", "task_full": "AFL 3 (Assessment for Learning 3)",
        "part": "P3", "kognitif": "4 Menganalisis (Analyzing)", "level": 4, "verb": "menganalisis",
        "pengetahuan": "Prinsip",
        "sub": 'Mahasiswa mampu menganalisis manajemen memori dan sistem berkas (memori virtual, kapasitas, organisasi dan proteksi data) pada sistem informasi kasus bisnisnya dengan alat pemantauan Linux dan sumber terverifikasi, hingga menghasilkan rekomendasi kapasitas dan hak akses yang teruji.',  # CEdX: maks. 300 karakter
        "materi": ["Manajemen memori dan memori virtual: paging, swap, page fault",
                   "Kapasitas memori untuk beban kerja bisnis: simulasi penggantian halaman FIFO/LRU dan pemantauan",
                   "Sistem berkas: organisasi data bisnis, kapasitas penyimpanan, mount, backup dan pemulihan",
                   "Proteksi data: identifikasi, otentikasi, otorisasi; pengguna, grup, izin, least privilege"],
        "luaran": "Presentasi (ppt, poster, dll.); Laporan hasil analisis dan usulan (swot, dll.)",
        "luaran_detail": ("Laporan analisis maks. 6 halaman: kebutuhan memori dan penyimpanan kasus dengan data "
                          "pemantauan dan simulasi, analisis organisasi data dan backup, analisis hak akses peran "
                          "organisasi (temuan akses berlebih, uji positif dan negatif, rekomendasi least privilege), dan "
                          "daftar sumber terverifikasi; video maks. 5 menit."),
        "strategi": "Melakukan eksperimen",
        "ai_level": "AI-Assisted Idea Generation and Structuring",
        "metode_tugas": ("Individu, berbasis kasus. Mahasiswa menganalisis kebutuhan memori dan penyimpanan sistem "
                         "informasi kasus, menelaah organisasi data dan backup, lalu menganalisis hak akses tiap peran "
                         "organisasi terhadap data bisnis, menguji temuannya dan merekomendasikan perbaikan least "
                         "privilege. Check-in minggu 11; pengumpulan dan uji silang minggu 12."),
        "criteria": [
            {"ind": "3.2", "w": 40,
             "aspek": "Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)",
             "D": "Analisis sebagian besar salah atau tidak memakai data kasus.",
             "C": "Sebagian analisis benar, atau keluaran alat tidak ditafsirkan dengan benar.",
             "B": "Simulasi dan tafsiran keluaran alat benar, dan kebutuhan kapasitas kasus disimpulkan dari data.",
             "A": "Seperti B, ditambah dampak kekurangan kapasitas pada layanan bisnis dianalisis beserta pilihan biayanya."},
            {"ind": "3.3", "w": 40,
             "aspek": "Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)",
             "D": "Hak akses tidak dianalisis atau akses berlebih tidak dikenali.",
             "C": "Akses berlebih dikenali, tetapi tidak diuji atau rekomendasinya tidak lengkap untuk semua peran.",
             "B": "Hak akses semua peran dianalisis dan diuji positif dan negatif, dan rekomendasi least privilege terbukti benar.",
             "A": "Seperti B, ditambah risiko sisa (mis. backup, akun bersama) dikritisi beserta usulan perbaikannya."},
            {"ind": "9.1", "w": 20,
             "aspek": "Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)",
             "D": "Tidak ada sumber, atau jawaban AI dipakai tanpa verifikasi.",
             "C": "Sumber dicantumkan, tetapi verifikasi jawaban AI atau sitasi tidak konsisten.",
             "B": "Setiap klaim teknis bersumber terverifikasi; jawaban AI yang dipakai dicatat dan diuji di sistem.",
             "A": "Seperti B, ditambah contoh jawaban AI/online yang keliru beserta cara menemukannya."},
        ],
    },
    {
        "no": 4, "weeks": (13, 16), "task": "ALP", "nama": "ALP", "task_full": "ALP (Assessment of Learning Performance)",
        "part": "P4", "kognitif": "3 Mengaplikasikan (Applicating)", "level": 3, "verb": "menerapkan",
        "pengetahuan": "Metode",
        "sub": 'Mahasiswa mampu menerapkan prinsip kerja sistem operasi dalam pengelolaan sumber daya komputer (CPU, memori, penyimpanan, akses) untuk menangani insiden layanan server kasus bisnisnya secara mandiri, dengan bukti data sebelum–sesudah dan laporan dampak bagi organisasi.',  # CEdX: maks. 300 karakter
        "materi": ["Pemantauan sumber daya dan indikator layanan: CPU, memori, disk, log",
                   "Pengendalian CPU dan memori: prioritas, sinyal, batas sumber daya layanan (systemd)",
                   "Pengelolaan penyimpanan, backup, serta akun dan akses pengguna",
                   "Metode penanganan insiden: keluhan bisnis → data → akar masalah → tindakan → verifikasi → laporan dampak"],
        "luaran": "Laporan dokumentasi (dokumentasi kerja, logbook, dll.); Laporan evaluasi proses dan hasil kerja yang didukung data",
        "luaran_detail": ("Laporan penanganan insiden 6–8 halaman (per insiden: keluhan pengguna, data, akar masalah, "
                          "prinsip SO, tindakan, bukti sebelum–sesudah, dampak dan saran pencegahan bagi organisasi), "
                          "video maks. 8 menit, penanganan langsung satu insiden baru di minggu 16, dan log belajar."),
        "strategi": "Berlatih untuk memahami konsep/prinsip atau metode, serta pengembangan keterampilan",
        "ai_level": "AI-Assisted Idea Generation and Structuring",
        "metode_tugas": ("Individu, berbasis kasus. Dosen menyediakan server Linux (VM) sistem informasi kasus tiap "
                         "mahasiswa dengan beberapa insiden yang dilaporkan sebagai keluhan bisnis (mis. kasir lambat "
                         "saat jam sibuk, laporan gagal karena disk penuh, staf melihat data yang bukan haknya). "
                         "Mahasiswa memantau, menemukan akar masalah, menerapkan mekanisme SO yang sesuai, membuktikan "
                         "hasilnya dengan data, dan melaporkan dampaknya bagi organisasi. Check-in minggu 15; minggu 16 "
                         "penanganan langsung satu insiden baru dan pengumpulan laporan."),
        "criteria": [
            {"ind": "3.1", "w": 40,
             "aspek": "Ketepatan penerapan prinsip dan mekanisme SO dalam menangani insiden layanan kasus (pilihan mekanisme, dasar konsep, bukti sebelum–sesudah, laporan dampak bagi organisasi)",
             "D": "Insiden tidak tertangani atau tindakan tidak berkaitan dengan akar masalah.",
             "C": "Sebagian insiden tertangani, tetapi tindakan tidak dibenarkan dengan prinsip SO atau tidak dibuktikan dengan data.",
             "B": "Semua insiden tertangani dengan mekanisme yang tepat, dibenarkan dengan prinsip SO, dibuktikan dengan data sebelum–sesudah, dan dampaknya dilaporkan.",
             "A": "Seperti B, ditambah pencegahan agar insiden tidak berulang (batas sumber daya, pemantauan, rotasi log, backup) diterapkan dan diuji."},
            {"ind": "2.1", "w": 30,
             "aspek": "Inisiatif dan adaptasi dalam menangani insiden baru secara mandiri (penanganan langsung minggu 16)",
             "D": "Tidak mampu memulai penanganan tanpa bantuan.",
             "C": "Insiden baru ditangani sebagian dengan banyak bantuan, atau langkahnya tidak runtut.",
             "B": "Insiden baru didiagnosis dan ditangani secara mandiri dengan langkah runtut dan bukti.",
             "A": "Seperti B, ditambah alternatif penanganan dipertimbangkan dan risikonya bagi layanan dijelaskan."},
            {"ind": "9.1", "w": 30,
             "aspek": "Strategi belajar mandiri (log belajar: sumber, verifikasi jawaban AI/online, masalah dan solusinya, refleksi)",
             "D": "Log belajar tidak ada atau dibuat sekaligus di akhir.",
             "C": "Log ada, tetapi tidak berkala atau tanpa verifikasi sumber dan refleksi.",
             "B": "Log berkala selama modul, setiap sumber dan jawaban AI diverifikasi, refleksi menyebut apa yang akan diubah.",
             "A": "Seperti B, ditambah strategi belajar yang dipakai dievaluasi dan dibandingkan efektivitasnya."},
        ],
    },
]
