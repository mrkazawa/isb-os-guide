# Rencana 16 minggu

Kelas memakai pola *flipped*: baca atau tonton sebelum kelas, kerjakan di kelas, perdalam setelah kelas.
Kode kriteria (`K1a` dst.) merujuk ke baris rubrik di halaman [Tugas](tugas/index.md). Setiap kriteria dilatih sebelum dinilai.

| Minggu | Mode | Modul | Topik | Melatih kriteria |
|---|---|---|---|---|
| [1](#minggu-1) | Luring | 1 | Kesepakatan belajar; peran dan struktur SO dalam sistem informasi | K1a, K1b, K1c |
| [2](#minggu-2) | Daring | 1 | Layanan SO dan system call; jenis dan lisensi SO bagi organisasi | K1a, K1b, K1c |
| [3](#minggu-3) | Luring | 1 | Virtualisasi dan cloud bagi organisasi | K1a, K1b, K1c |
| [4](#minggu-4) | Luring | 1 | Asesmen AFL 1 dan konsolidasi konsep dasar SO | **AFL-1** |
| [5](#minggu-5) | Luring | 2 | Proses dan thread pada aplikasi bisnis | K2a |
| [6](#minggu-6) | Daring | 2 | Penjadwalan CPU, prioritas beban kerja dan race condition | K2a, K2b |
| [7](#minggu-7) | Luring | 2 | Sinkronisasi dan deadlock pada sumber daya bersama | K2b |
| [8](#minggu-8) | Luring | 2 | Asesmen AFL 2 dan konsolidasi manajemen proses | **AFL-2** |
| [9](#minggu-9) | Luring | 3 | Manajemen memori dan memori virtual | K3a, K3c |
| [10](#minggu-10) | Daring | 3 | Kapasitas memori dan penyimpanan; organisasi data dan backup | K3a, K3b, K3c |
| [11](#minggu-11) | Luring | 3 | Proteksi data bisnis: otentikasi, otorisasi, least privilege | K3b, K3c |
| [12](#minggu-12) | Luring | 3 | Asesmen AFL 3 dan konsolidasi memori dan sistem berkas | **AFL-3** |
| [13](#minggu-13) | Luring | 4 | Pemantauan sumber daya dan metode penanganan insiden | K4a, K4b, K4c |
| [14](#minggu-14) | Daring | 4 | Pengendalian CPU dan memori layanan | K4a, K4b, K4c |
| [15](#minggu-15) | Luring | 4 | Pengelolaan penyimpanan, backup dan akses pengguna | K4a, K4b, K4c |
| [16](#minggu-16) | Luring | 4 | Asesmen ALP: penanganan langsung insiden baru dan refleksi | **ALP** |

Referensi: R1 Tomsho, R2 OSTEP, R3 Ubuntu Server docs, R4 Silberschatz, R5 Stallings, R6 Shotts (lihat [RPS](rps.md#referensi)).

## Rincian per minggu

### Minggu 1 { #minggu-1 }

**Kesepakatan belajar; peran dan struktur SO dalam sistem informasi** · Luring · Modul 1

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Membaca RPS, rubrik dan kartu kasus<br>• Membaca R1 bab 1 dan menonton video pengantar mata kuliah | • Kesepakatan: RPS, rubrik, AI Level, pembagian kartu kasus<br>• Diskusi kasus: komponen sistem informasi usaha saya dan di mana letak sistem operasinya<br>• Lembar Kerja 1 di server kelas: mengamati sumber daya, proses dan mode kernel (uname, lscpu, free, ps)<br>• Umpan balik rekan atas penjelasan pertama memakai rubrik AFL 1 | Menulis peta komponen sistem informasi kasus (1 halaman) dengan bukti perintah |

- **Materi:** Peran sistem operasi dalam sistem informasi organisasi sebagai pengelola sumber daya komputer; Struktur sistem operasi (kernel, mode kernel/pengguna), layanan dan system call
- **Sumber:** Lembar Kerja 1; kartu kasus; server kelas
- **Kriteria yang dilatih:**
    - `K1a` Ketepatan penjelasan konsep dasar SO (peran, struktur, layanan dan system call, jenis dan lisensi SO, virtualisasi dan cloud) dalam konteks sistem informasi kasus bisnis
    - `K1b` Akurasi bukti pengamatan dari sistem Linux yang mendukung setiap penjelasan
    - `K1c` Inisiatif dan intensitas partisipasi dalam eksplorasi sistem Linux (lembar kerja dan diskusi kasus)

### Minggu 2 { #minggu-2 }

**Layanan SO dan system call; jenis dan lisensi SO bagi organisasi** · Daring · Modul 1

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Membaca R1 bab 2 dan R4 bab 2<br>• Kuis daring layanan SO dan system call | • Sesi sinkron daring: layanan SO, system call, SO desktop/server/mobile, open-source vs proprietary<br>• Lembar Kerja 2 mandiri: melacak system call satu aksi aplikasi kasus dan menafsirkan hasilnya<br>• Membandingkan biaya lisensi dan dukungan SO untuk kasus | Menulis bagian layanan SO dan pilihan SO kasus dengan bukti |

- **Materi:** Struktur sistem operasi (kernel, mode kernel/pengguna), layanan dan system call; Jenis sistem operasi bagi organisasi: desktop, server, mobile; open-source dan proprietary; lisensi
- **Sumber:** Lembar Kerja 2; R1 bab 2; daftar harga lisensi
- **Kriteria yang dilatih:**
    - `K1a` Ketepatan penjelasan konsep dasar SO (peran, struktur, layanan dan system call, jenis dan lisensi SO, virtualisasi dan cloud) dalam konteks sistem informasi kasus bisnis
    - `K1b` Akurasi bukti pengamatan dari sistem Linux yang mendukung setiap penjelasan
    - `K1c` Inisiatif dan intensitas partisipasi dalam eksplorasi sistem Linux (lembar kerja dan diskusi kasus)

### Minggu 3 { #minggu-3 }

**Virtualisasi dan cloud bagi organisasi** · Luring · Modul 1

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Membaca R4 bab 18 (mesin virtual) dan R3 bagian virtualisasi<br>• Menonton video VM, kontainer dan IaaS | • Lembar Kerja 3: membandingkan sumber daya mesin fisik dan VM (lscpu, free, df)<br>• Diskusi kasus: server sendiri, VM atau cloud untuk usaha saya, apa implikasinya?<br>• Check-in AFL 1: draf profil infrastruktur, umpan balik tertulis | Memperbaiki draf AFL 1 sesuai umpan balik check-in |

- **Materi:** Virtualisasi dan cloud: mesin virtual, kontainer, layanan IaaS
- **Sumber:** Lembar Kerja 3 (virtualisasi); VirtualBox/UTM; R4 bab 18
- **Kriteria yang dilatih:**
    - `K1a` Ketepatan penjelasan konsep dasar SO (peran, struktur, layanan dan system call, jenis dan lisensi SO, virtualisasi dan cloud) dalam konteks sistem informasi kasus bisnis
    - `K1b` Akurasi bukti pengamatan dari sistem Linux yang mendukung setiap penjelasan
    - `K1c` Inisiatif dan intensitas partisipasi dalam eksplorasi sistem Linux (lembar kerja dan diskusi kasus)

### Minggu 4 { #minggu-4 }

**Asesmen AFL 1 dan konsolidasi konsep dasar SO** · Luring · Modul 1 · **Asesmen AFL-1**

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Menyiapkan presentasi AFL 1<br>• Membaca ulang umpan balik check-in | • Presentasi AFL 1 (5 menit per mahasiswa, bergilir per kelompok)<br>• Umpan balik rekan memakai rubrik AFL 1<br>• Peta konsep kelas: pengguna → aplikasi bisnis → system call → kernel → perangkat keras | Mengumpulkan profil infrastruktur, video dan lembar kerja AFL 1 |

- **Materi:** Peran sistem operasi dalam sistem informasi organisasi sebagai pengelola sumber daya komputer; Struktur sistem operasi (kernel, mode kernel/pengguna), layanan dan system call; Jenis sistem operasi bagi organisasi: desktop, server, mobile; open-source dan proprietary; lisensi; Virtualisasi dan cloud: mesin virtual, kontainer, layanan IaaS
- **Sumber:** Rubrik AFL 1
- **Kriteria yang dilatih:** – (minggu asesmen [AFL-1](tugas/afl-1.md))

### Minggu 5 { #minggu-5 }

**Proses dan thread pada aplikasi bisnis** · Luring · Modul 2

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Membaca R2 bab 4–6 dan bab 26<br>• Menonton video siklus hidup proses dan thread | • Demo: status proses, proses induk-anak, sinyal pada layanan aplikasi<br>• Lembar Kerja 4: mengamati proses dan thread DBMS dan layanan web kasus (ps, top -H)<br>• Diskusi kasus: proses apa yang melayani transaksi pelanggan dan mana yang berjalan di belakang layar? | Memetakan proses dan thread aplikasi kasus beserta buktinya |

- **Materi:** Proses dan thread pada aplikasi bisnis (ERP, DBMS, layanan web)
- **Sumber:** Lembar Kerja 4 (proses dan thread)
- **Kriteria yang dilatih:**
    - `K2a` Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)

### Minggu 6 { #minggu-6 }

**Penjadwalan CPU, prioritas beban kerja dan race condition** · Daring · Modul 2

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Membaca R2 bab 7–9 dan bab 28<br>• Kuis daring menghitung Gantt chart | • Sesi sinkron daring: FCFS, SJF, RR, Priority, CFS dan nice; latihan hitung waktu tunggu dan waktu respons job mix kasus<br>• Simulator dan Lembar Kerja 5 mandiri: membandingkan hitungan, simulator dan eksperimen nice (laporan berat vs transaksi)<br>• Uji race mandiri: dua kasir mengurangi stok yang sama, mencatat selisih dan penyebabnya | Menulis analisis teori vs simulator vs Linux dan catatan hasil uji race |

- **Materi:** Penjadwalan CPU dan kebijakan prioritas beban kerja: FCFS, SJF, Round Robin, Priority; nice dan CFS di Linux; Konkurensi dan sinkronisasi pada data bisnis bersama: race condition, critical section, penguncian
- **Sumber:** Simulator penjadwalan; Lembar Kerja 5 (nice); uji race stok
- **Kriteria yang dilatih:**
    - `K2a` Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)
    - `K2b` Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)

### Minggu 7 { #minggu-7 }

**Sinkronisasi dan deadlock pada sumber daya bersama** · Luring · Modul 2

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Membaca R4 bab 6–8<br>• Menonton video graf alokasi sumber daya | • Mengulang uji race dengan penguncian dan membandingkan hasil serta dampaknya pada kecepatan<br>• Latihan graf alokasi: dua transaksi saling menunggu catatan stok dan pesanan<br>• Check-in AFL 2: hitungan, eksperimen dan draf rekomendasi kebijakan | Memperbaiki draf AFL 2: rekomendasi kebijakan dengan trade-off dan dampaknya pada layanan |

- **Materi:** Konkurensi dan sinkronisasi pada data bisnis bersama: race condition, critical section, penguncian; Deadlock pada sumber daya bersama: kondisi, pencegahan dan penanganan
- **Sumber:** Uji race dengan penguncian (flock); latihan graf alokasi
- **Kriteria yang dilatih:**
    - `K2b` Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)

### Minggu 8 { #minggu-8 }

**Asesmen AFL 2 dan konsolidasi manajemen proses** · Luring · Modul 2 · **Asesmen AFL-2**

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Menyiapkan presentasi AFL 2<br>• Membaca ulang umpan balik check-in | • Presentasi AFL 2 sebagai rekomendasi kepada pemilik usaha<br>• Umpan balik rekan memakai rubrik AFL 2<br>• Diskusi kelas: membandingkan kebijakan antar-kasus | Mengumpulkan laporan dan video AFL 2 |

- **Materi:** Proses dan thread pada aplikasi bisnis (ERP, DBMS, layanan web); Penjadwalan CPU dan kebijakan prioritas beban kerja: FCFS, SJF, Round Robin, Priority; nice dan CFS di Linux; Konkurensi dan sinkronisasi pada data bisnis bersama: race condition, critical section, penguncian; Deadlock pada sumber daya bersama: kondisi, pencegahan dan penanganan
- **Sumber:** Rubrik AFL 2
- **Kriteria yang dilatih:** – (minggu asesmen [AFL-2](tugas/afl-2.md))

### Minggu 9 { #minggu-9 }

**Manajemen memori dan memori virtual** · Luring · Modul 3

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Membaca R2 bab 13–21 atau R4 bab 9–10<br>• Kuis daring paging dan swap | • Penjelasan terbimbing: paging, swap dan page fault dengan contoh aplikasi kasus<br>• Lembar Kerja 6: free, vmstat, /proc/meminfo saat aplikasi kasus diberi beban<br>• Latihan literasi: menguji jawaban AI tentang memori dengan man page dan hasil perintah | Mencatat pemakaian memori aplikasi kasus dan sumber yang dipakai |

- **Materi:** Manajemen memori dan memori virtual: paging, swap, page fault
- **Sumber:** Lembar Kerja 6 (memori)
- **Kriteria yang dilatih:**
    - `K3a` Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)
    - `K3c` Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)

### Minggu 10 { #minggu-10 }

**Kapasitas memori dan penyimpanan; organisasi data dan backup** · Daring · Modul 3

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Membaca R2 bab 39–40 dan R3 bagian penyimpanan dan backup<br>• Menonton video penggantian halaman dan backup | • Sesi sinkron daring: penggantian halaman, kapasitas, sistem berkas, backup dan pemulihan<br>• Latihan mandiri: simulasi FIFO/LRU dengan jumlah frame berbeda untuk memperkirakan kebutuhan RAM kasus<br>• Lembar Kerja 7 mandiri: struktur direktori data kasus, df/du, uji backup dan pemulihan satu folder | Menulis analisis kapasitas AFL 3 beserta sumbernya |

- **Materi:** Kapasitas memori untuk beban kerja bisnis: simulasi penggantian halaman FIFO/LRU dan pemantauan; Sistem berkas: organisasi data bisnis, kapasitas penyimpanan, mount, backup dan pemulihan
- **Sumber:** Simulator penggantian halaman; Lembar Kerja 7
- **Kriteria yang dilatih:**
    - `K3a` Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)
    - `K3b` Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)
    - `K3c` Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)

### Minggu 11 { #minggu-11 }

**Proteksi data bisnis: otentikasi, otorisasi, least privilege** · Luring · Modul 3

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Membaca R6 bab 9 dan R3 bagian pengguna dan grup<br>• Menonton video izin berkas dan grup | • Lembar Kerja 8: memetakan peran organisasi (pemilik, kasir, gudang, akuntan) ke pengguna, grup dan izin<br>• Menemukan akses berlebih dan menguji positif dan negatif<br>• Check-in AFL 3: analisis kapasitas dan temuan hak akses | Memperbaiki rekomendasi hak akses dan mengujinya ulang |

- **Materi:** Sistem berkas: organisasi data bisnis, kapasitas penyimpanan, mount, backup dan pemulihan; Proteksi data: identifikasi, otentikasi, otorisasi; pengguna, grup, izin, least privilege
- **Sumber:** Lembar Kerja 8 (hak akses peran)
- **Kriteria yang dilatih:**
    - `K3b` Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)
    - `K3c` Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)

### Minggu 12 { #minggu-12 }

**Asesmen AFL 3 dan konsolidasi memori dan sistem berkas** · Luring · Modul 3 · **Asesmen AFL-3**

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Menyiapkan presentasi dan skenario uji akses<br>• Membaca ulang umpan balik check-in | • Uji silang hak akses antar-rekan<br>• Presentasi AFL 3<br>• Refleksi: celah yang ditemukan rekan | Mengumpulkan laporan dan video AFL 3 |

- **Materi:** Manajemen memori dan memori virtual: paging, swap, page fault; Kapasitas memori untuk beban kerja bisnis: simulasi penggantian halaman FIFO/LRU dan pemantauan; Sistem berkas: organisasi data bisnis, kapasitas penyimpanan, mount, backup dan pemulihan; Proteksi data: identifikasi, otentikasi, otorisasi; pengguna, grup, izin, least privilege
- **Sumber:** Rubrik AFL 3
- **Kriteria yang dilatih:** – (minggu asesmen [AFL-3](tugas/afl-3.md))

### Minggu 13 { #minggu-13 }

**Pemantauan sumber daya dan metode penanganan insiden** · Luring · Modul 4

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Menjalankan VM kasus sesuai Panduan VM<br>• Membaca R3 bagian pemantauan dan dokumentasi top, vmstat, df, journalctl | • Demo penanganan insiden: keluhan bisnis → data → akar masalah → tindakan → verifikasi → laporan<br>• Latihan memantau VM kasus dan merekam kondisi normal (baseline)<br>• Memulai log belajar ALP | Menangani insiden pertama pada VM kasus dan mencatatnya di log belajar |

- **Materi:** Pemantauan sumber daya dan indikator layanan: CPU, memori, disk, log; Metode penanganan insiden: keluhan bisnis → data → akar masalah → tindakan → verifikasi → laporan dampak
- **Sumber:** VM kasus dari dosen; Panduan VM; templat log belajar
- **Kriteria yang dilatih:**
    - `K4a` Ketepatan penerapan prinsip dan mekanisme SO dalam menangani insiden layanan kasus (pilihan mekanisme, dasar konsep, bukti sebelum–sesudah, laporan dampak bagi organisasi)
    - `K4b` Inisiatif dan adaptasi dalam menangani insiden baru secara mandiri (penanganan langsung minggu 16)
    - `K4c` Strategi belajar mandiri (log belajar: sumber, verifikasi jawaban AI/online, masalah dan solusinya, refleksi)

### Minggu 14 { #minggu-14 }

**Pengendalian CPU dan memori layanan** · Daring · Modul 4

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Membaca dokumentasi nice/renice, sinyal dan batas sumber daya systemd<br>• Menonton video batas sumber daya layanan | • Sesi sinkron daring: prioritas, sinyal, batas CPU dan memori layanan<br>• Latihan mandiri: insiden “kasir lambat saat laporan berjalan” dan “layanan mati kehabisan memori”<br>• Mengukur data sebelum–sesudah penanganan | Menulis penanganan insiden CPU dan memori dengan bukti dan dampaknya di log belajar |

- **Materi:** Pengendalian CPU dan memori: prioritas, sinyal, batas sumber daya layanan (systemd)
- **Sumber:** VM kasus; R3 bagian systemd resource control
- **Kriteria yang dilatih:**
    - `K4a` Ketepatan penerapan prinsip dan mekanisme SO dalam menangani insiden layanan kasus (pilihan mekanisme, dasar konsep, bukti sebelum–sesudah, laporan dampak bagi organisasi)
    - `K4b` Inisiatif dan adaptasi dalam menangani insiden baru secara mandiri (penanganan langsung minggu 16)
    - `K4c` Strategi belajar mandiri (log belajar: sumber, verifikasi jawaban AI/online, masalah dan solusinya, refleksi)

### Minggu 15 { #minggu-15 }

**Pengelolaan penyimpanan, backup dan akses pengguna** · Luring · Modul 4

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Membaca R6 bab 9–10 dan dokumentasi logrotate<br>• Menyiapkan data insiden yang sudah ditangani | • Latihan insiden “disk penuh, laporan gagal” dan “staf melihat data yang bukan haknya”<br>• Latihan menangani insiden acak dari rekan (bertukar skenario)<br>• Check-in ALP: penanganan, bukti, laporan dampak dan log belajar | Menyusun laporan penanganan insiden dan memperbaiki sesuai umpan balik |

- **Materi:** Pengelolaan penyimpanan, backup, serta akun dan akses pengguna; Metode penanganan insiden: keluhan bisnis → data → akar masalah → tindakan → verifikasi → laporan dampak
- **Sumber:** VM kasus; skenario insiden latihan
- **Kriteria yang dilatih:**
    - `K4a` Ketepatan penerapan prinsip dan mekanisme SO dalam menangani insiden layanan kasus (pilihan mekanisme, dasar konsep, bukti sebelum–sesudah, laporan dampak bagi organisasi)
    - `K4b` Inisiatif dan adaptasi dalam menangani insiden baru secara mandiri (penanganan langsung minggu 16)
    - `K4c` Strategi belajar mandiri (log belajar: sumber, verifikasi jawaban AI/online, masalah dan solusinya, refleksi)

### Minggu 16 { #minggu-16 }

**Asesmen ALP: penanganan langsung insiden baru dan refleksi** · Luring · Modul 4 · **Asesmen ALP**

| Sebelum kelas | Di kelas | Setelah kelas |
|---|---|---|
| • Menyiapkan laporan, video dan log belajar<br>• Menulis refleksi strategi belajar | • Penanganan langsung satu insiden baru pada VM kasus (dinilai)<br>• Laporan singkat temuan dan dampaknya kepada “pemilik usaha”<br>• Refleksi kelas dan survei akhir | Mengumpulkan laporan penanganan insiden, video dan log belajar |

- **Materi:** Pemantauan sumber daya dan indikator layanan: CPU, memori, disk, log; Pengendalian CPU dan memori: prioritas, sinyal, batas sumber daya layanan (systemd); Pengelolaan penyimpanan, backup, serta akun dan akses pengguna; Metode penanganan insiden: keluhan bisnis → data → akar masalah → tindakan → verifikasi → laporan dampak
- **Sumber:** Rubrik ALP; insiden baru per mahasiswa
- **Kriteria yang dilatih:** – (minggu asesmen [ALP](tugas/alp.md))
