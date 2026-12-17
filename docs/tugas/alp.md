# ALP · Penanganan Insiden Sumber Daya pada Server Kasus

- **Sub-CPMK:** **Mengaplikasikan** · Mahasiswa mampu menerapkan prinsip kerja sistem operasi dalam pengelolaan sumber daya komputer (CPU, memori, penyimpanan, akses) untuk menangani insiden layanan server kasus bisnisnya secara mandiri, dengan bukti data sebelum–sesudah dan laporan dampak bagi organisasi.
- **Bobot:** 25% nilai akhir
- **Indikator CPL yang dinilai:** 3.1 Kualitas ide/gagasan (40%), 2.1 Inisiatif dan Intensitas keterlibatan (30%), 9.1 Ketrampilan belajar sepanjang hayat (30%)
- **Lama pengerjaan:** Minggu 13–16 · check-in minggu 15 · dikumpulkan minggu 16
- **Bentuk:** Individu, berbasis kasus
- **Level AI:** 2 · AI-Assisted Idea Generation and Structuring
- **Luaran (CEdX):** Laporan dokumentasi (dokumentasi kerja, logbook, dll.); Laporan evaluasi proses dan hasil kerja yang didukung data

## Situasi

Anda bertugas menjaga server sistem informasi usaha Anda. Staf melaporkan keluhan dalam bahasa bisnis, bukan bahasa teknis. Tugas Anda: menemukan akar masalahnya, memperbaikinya dengan mekanisme SO yang tepat, membuktikan hasilnya, dan melapor kepada pemilik usaha.

Pertanyaan yang harus Anda jawab:

- Keluhan ini sebenarnya masalah sumber daya apa?
- Mekanisme SO apa yang tepat untuk memperbaikinya, dan mengapa?
- Bagaimana saya membuktikan perbaikannya berhasil?
- Apa dampaknya bagi usaha, dan bagaimana mencegahnya terulang?

## Keterkaitan dengan indikator CPL

Tugas ini menilai 3 indikator CPL. Untuk setiap indikator: kriteria rubriknya, mengapa kriteria itu mengukur indikator tersebut, bagian hasil kerja yang dinilai, dan aktivitas yang melatihnya sebelum dinilai.

| Indikator CPL | Kriteria (bobot) | Mengapa kriteria ini mengukur indikator | Bukti yang dinilai | Dilatih di |
|---|---|---|---|---|
| **3.1** Kualitas ide/gagasan (CPL 3) | `K4a` Ketepatan penerapan prinsip dan mekanisme SO dalam menangani insiden layanan kasus (pilihan mekanisme, dasar konsep, bukti sebelum–sesudah, laporan dampak bagi organisasi) (**40%**) | Kualitas gagasan di sini adalah mutu solusi: mekanisme SO yang dipilih tepat untuk akar masalah, dibenarkan dengan prinsip SO, dan terbukti dengan data. | Laporan per insiden (tindakan, prinsip SO, data sebelum–sesudah, dampak) dan pencegahan yang diuji. | Baseline (mg 13), Insiden 1 (mg 13), Insiden CPU/memori (mg 14), Insiden disk/akses (mg 15), Check-in (mg 15) |
| **2.1** Inisiatif dan Intensitas keterlibatan (CPL 2) | `K4b` Inisiatif dan adaptasi dalam menangani insiden baru secara mandiri (penanganan langsung minggu 16) (**30%**) | Inisiatif dan adaptasi terlihat saat menghadapi insiden yang belum pernah dilatih, tanpa petunjuk: itulah penanganan langsung minggu 16. | Penanganan langsung minggu 16 (diamati dosen) dan laporan lisan singkatnya. | Insiden CPU/memori (mg 14), Tukar skenario (mg 15) |
| **9.1** Ketrampilan belajar sepanjang hayat (CPL 9) | `K4c` Strategi belajar mandiri (log belajar: sumber, verifikasi jawaban AI/online, masalah dan solusinya, refleksi) (**30%**) | Strategi belajar mandiri (9.1) tampak dari log belajar yang berkala: sumber, verifikasi jawaban AI/online, masalah dan solusinya, refleksi strategi. | Log belajar dan bagian refleksi laporan. | Log belajar (mg 13), Insiden 1 (mg 13), Insiden CPU/memori (mg 14), Insiden disk/akses (mg 15), Tukar skenario (mg 15), Check-in (mg 15) |

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Setiap aktivitas menyebut indikator yang dilatihnya dan bagaimana. Hasilnya menjadi bahan laporan.

| Minggu | Aktivitas | Jenis | Indikator yang dilatih |
|---|---|---|---|
| 13 | Baseline: Menjalankan VM kasus dan merekam kondisi normal | Lembar kerja | K4a (3.1) |
| 13 | Log belajar: Memulai log belajar ALP | Latihan literasi | K4c (9.1) |
| 13 | Insiden 1: Insiden pertama di VM | Latihan | K4a (3.1), K4c (9.1) |
| 14 | Insiden CPU/memori: Kasir lambat dan layanan mati | Latihan | K4a (3.1), K4b (2.1), K4c (9.1) |
| 15 | Insiden disk/akses: Disk penuh dan akses salah | Latihan | K4a (3.1), K4c (9.1) |
| 15 | Tukar skenario: Insiden buatan rekan | Latihan | K4b (2.1), K4c (9.1) |
| 15 | Check-in: Laporan insiden dan log belajar | Check-in | K4a (3.1), K4c (9.1) |

??? note "Minggu 13 · Baseline: Menjalankan VM kasus dan merekam kondisi normal"
    *Lembar kerja.* Menyiapkan server latihan dan punya angka pembanding sebelum insiden.

    1. Unduh VM kasus dari e-Learn, jalankan sesuai Panduan VM, lalu cek layanan: `systemctl list-units --type=service --state=running`.
    2. Rekam 5 menit kondisi normal: `vmstat 5 60 > baseline-vmstat.txt`, `df -h > baseline-df.txt`, `free -h > baseline-free.txt`.
    3. Catat waktu respons aplikasi kasus (skrip uji dosen).

    **Bukti:** Berkas baseline.

    **Indikator yang dilatih:**

    - `K4a` 3.1 Kualitas ide/gagasan: Tanpa baseline tidak ada data sebelum–sesudah; bukti sebelum–sesudah dinilai di K4a.

??? note "Minggu 13 · Log belajar: Memulai log belajar ALP"
    *Latihan literasi.* Membiasakan mencatat cara Anda belajar menangani masalah baru.

    1. Buat log dengan kolom: tanggal, masalah, sumber yang dipakai, jawaban AI/online dan cara memverifikasinya, hasil, apa yang akan diubah.
    2. Isi setiap kali Anda menangani insiden atau mencari cara baru.

    **Bukti:** Log belajar (diperiksa di check-in, dinilai di ALP).

    **Indikator yang dilatih:**

    - `K4c` 9.1 Ketrampilan belajar sepanjang hayat: Log belajar adalah bukti yang dinilai di K4c; mulai sejak minggu 13 agar berkala, bukan dibuat di akhir.

??? note "Minggu 13 · Insiden 1: Insiden pertama di VM"
    *Latihan.* Mencoba metode penanganan insiden dari awal sampai laporan.

    1. Jalankan `insiden 1` (pemicu dari dosen di VM).
    2. Ikuti tujuh langkah metode. Simpan data sebelum dan sesudah.
    3. Tulis laporan insiden 1 halaman.

    **Bukti:** Laporan insiden 1 halaman + entri log belajar.

    **Indikator yang dilatih:**

    - `K4a` 3.1 Kualitas ide/gagasan: Latihan lengkap: dari keluhan sampai bukti sebelum–sesudah dan dampak.
    - `K4c` 9.1 Ketrampilan belajar sepanjang hayat: Entri log pertama untuk masalah nyata.

??? note "Minggu 14 · Insiden CPU/memori: Kasir lambat dan layanan mati"
    *Latihan.* Menangani insiden CPU dan memori dengan mekanisme SO.

    1. Jalankan `insiden cpu` di VM. Ukur, temukan proses penyebab, terapkan prioritas atau batas sumber daya, ukur ulang.
    2. Jalankan `insiden memori`. Kali ini Anda hanya menerima keluhannya ("layanan mati sendiri"), tanpa petunjuk. Tentukan sendiri apa yang diukur dan urutan langkahnya.
    3. Tulis dampaknya bagi usaha dalam 2–3 kalimat untuk pemilik usaha.

    **Bukti:** Data sebelum–sesudah + laporan per insiden + entri log belajar.

    **Indikator yang dilatih:**

    - `K4a` 3.1 Kualitas ide/gagasan: Memilih antara prioritas dan batas sumber daya, dan membuktikan hasilnya, adalah inti K4a.
    - `K4b` 2.1 Inisiatif dan Intensitas keterlibatan: Insiden memori datang hanya sebagai keluhan: Anda menyusun langkah diagnosis sendiri, seperti di penanganan langsung.
    - `K4c` 9.1 Ketrampilan belajar sepanjang hayat: Cara baru yang Anda cari (mis. `systemd` resource control) dicatat dan diverifikasi di log.

??? note "Minggu 15 · Insiden disk/akses: Disk penuh dan akses salah"
    *Latihan.* Menangani insiden penyimpanan dan hak akses, lalu mencegahnya terulang.

    1. Jalankan `insiden disk` dan `insiden akses` di VM.
    2. Tangani dengan metode yang sama. Tambahkan pencegahan (mis. konfigurasi `logrotate`, perbaikan grup) dan uji.

    **Bukti:** Data sebelum–sesudah + laporan + entri log belajar.

    **Indikator yang dilatih:**

    - `K4a` 3.1 Kualitas ide/gagasan: Pencegahan yang diterapkan dan diuji adalah jenjang A untuk K4a.
    - `K4c` 9.1 Ketrampilan belajar sepanjang hayat: Entri log untuk masalah penyimpanan dan akses.

??? note "Minggu 15 · Tukar skenario: Insiden buatan rekan"
    *Latihan.* Berlatih menangani insiden yang belum Anda kenal, tanpa petunjuk.

    1. Rekan menyiapkan satu insiden di VM Anda tanpa memberi tahu jenisnya.
    2. Tangani dalam 30 menit dengan metode tujuh langkah, lalu jelaskan singkat kepada rekan.
    3. Catat langkah yang membuat Anda tersendat dan apa yang akan Anda lakukan berbeda.

    **Bukti:** Catatan penanganan + refleksi di log belajar.

    **Indikator yang dilatih:**

    - `K4b` 2.1 Inisiatif dan Intensitas keterlibatan: Gladi untuk penanganan langsung minggu 16: insiden tak dikenal, mandiri, langkah runtut.
    - `K4c` 9.1 Ketrampilan belajar sepanjang hayat: Refleksi langkah yang tersendat.

??? note "Minggu 15 · Check-in: Laporan insiden dan log belajar"
    *Check-in.* Mendapat umpan balik sebelum asesmen.

    1. Unggah laporan insiden yang sudah ada dan log belajar.
    2. Dosen memberi umpan balik tertulis memakai rubrik ALP.

    **Bukti:** Draf + catatan tindak lanjut.

    **Indikator yang dilatih:**

    - `K4a` 3.1 Kualitas ide/gagasan: Umpan balik pada laporan insiden.
    - `K4c` 9.1 Ketrampilan belajar sepanjang hayat: Umpan balik pada keteraturan dan isi log belajar.


## Metode penanganan insiden

**Keluhan pengguna** → **Data (ukur dulu)** → **Akar masalah** → **Prinsip SO** → **Tindakan** → **Verifikasi sebelum–sesudah** → **Dampak dan pencegahan**

| Keluhan (contoh) | Sumber daya | Ukur dengan | Mekanisme SO |
|---|---|---|---|
| Kasir lambat saat laporan berjalan | CPU | `top`, `ps -eo pid,ni,%cpu,cmd --sort=-%cpu` | `renice`, `systemctl set-property <layanan> CPUWeight=` atau `CPUQuota=` |
| Layanan mati sendiri di siang hari | Memori | `free -h`, `vmstat 1`, `journalctl -k --grep=oom` | `MemoryMax=` pada layanan, perbaiki pemicu, swap |
| Laporan gagal dibuat | Penyimpanan | `df -h`, `du -xh --max-depth=1 /` | hapus/rotasi log (`logrotate`, `journalctl --vacuum-size=`), pindahkan data |
| Staf melihat data yang bukan haknya | Akses | `ls -l`, `id <pengguna>`, `sudo -u <pengguna> cat ...` | `chown`, `chgrp`, `chmod`, keanggotaan grup |

## Langkah pengerjaan tugas

1. **Tangani semua insiden latihan** di VM kasus (minggu 13–15) dengan tujuh langkah metode.
2. **Setiap insiden** dilaporkan: keluhan pengguna, data, akar masalah, prinsip SO, tindakan, bukti sebelum–sesudah, dampak dan saran pencegahan bagi usaha.
3. **Pencegahan.** Terapkan dan uji minimal satu pencegahan agar insiden tidak berulang (batas sumber daya, pemantauan, rotasi log, backup).
4. **Log belajar** diisi berkala: masalah, sumber, jawaban AI/online dan cara memverifikasinya, hasil, refleksi.
5. **Minggu 16: penanganan langsung.** Anda menerima satu insiden baru di VM, menanganinya sendiri (45 menit, tanpa AI), lalu melapor singkat secara lisan seperti kepada pemilik usaha (5 menit).
6. **Video** maks. 8 menit: satu insiden dari keluhan sampai bukti sesudah.

## Isi laporan

| Bagian | Halaman |
|---|---|
| 1. Ringkasan untuk pemilik usaha | 0,5 |
| 2. Laporan per insiden (keluhan → dampak) | 4–5 |
| 3. Pencegahan yang diterapkan dan hasil ujinya | 1 |
| 4. Refleksi strategi belajar | 0,5–1 |
| Lampiran penggunaan AI, hasil pendeteksi AI, log belajar | – |

## Yang dikumpulkan

- Laporan PDF 6–8 halaman (tanpa lampiran)
- Tautan video maks. 8 menit
- Log belajar
- Penanganan langsung minggu 16 (dinilai di kelas)

## Penggunaan AI

**Level 2 · AI-Assisted Idea Generation and Structuring.** AI boleh untuk curah gagasan, kerangka dan mencari sumber. Teks atau konten buatan AI tidak boleh masuk ke hasil akhir.

ALP menilai kemampuan Anda menerapkan prinsip SO secara mandiri (3.1, 2.1). Karena itu penanganan langsung dilakukan tanpa AI. Selama latihan AI boleh dipakai sebagai sumber, dan cara Anda memverifikasinya dinilai di 9.1.

**Boleh:**

- Mencari cara menangani masalah dan sumber dokumentasi selama minggu 13–15, lalu mengujinya di VM dan mencatatnya di log.
- Menyusun kerangka laporan.

**Tidak boleh:**

- Memakai AI selama penanganan langsung minggu 16 (bagian ini level 1, No AI).
- Memasukkan teks buatan AI ke laporan.
- Menjalankan perintah dari AI tanpa memahami dan mencatat apa fungsinya.

**Wajib** (Pedoman Gen AI UC, [rincian](../ai.md)):

- Cantumkan **lampiran penggunaan AI** di akhir laporan: alat, tujuan, perintah (prompt) utama, bagian yang terpengaruh, dan cara Anda memverifikasi hasilnya. Tulis "Tidak memakai AI" bila tidak memakai.
- Periksa laporan dengan pendeteksi AI (mis. ZeroGPT) sebelum mengumpulkan, dan lampirkan tangkapan layar hasilnya.
- Konten teks hasil AI **maksimal 30%**. Di atas 30% laporan ditolak. Laporan yang ditolak boleh direvisi dalam tenggang waktu dari dosen dan tetap dinilai penuh dengan rubrik. Revisi yang terlambat dikenai sanksi keterlambatan.
- Video harus memakai suara dan rekaman layar Anda sendiri. Suara, wajah atau avatar buatan AI tidak diterima.
- Keluaran perintah, angka dan bukti harus berasal dari perintah yang benar-benar Anda jalankan. Data buatan AI dianggap pemalsuan.

## Rubrik penilaian

Mastery = B (nilai 70). Bobot di bawah adalah bobot kriteria dalam tugas ini.

### `K4a` 3.1 Kualitas ide/gagasan · 40%

Ketepatan penerapan prinsip dan mekanisme SO dalam menangani insiden layanan kasus (pilihan mekanisme, dasar konsep, bukti sebelum–sesudah, laporan dampak bagi organisasi)

| Nilai | Deskripsi |
|---|---|
| D · 45–54,99 | Insiden tidak tertangani atau tindakan tidak berkaitan dengan akar masalah. |
| C · 55–69,99 | Sebagian insiden tertangani, tetapi tindakan tidak dibenarkan dengan prinsip SO atau tidak dibuktikan dengan data. |
| **B · 70–84,99 (mastery)** | **Semua insiden tertangani dengan mekanisme yang tepat, dibenarkan dengan prinsip SO, dibuktikan dengan data sebelum–sesudah, dan dampaknya dilaporkan.** |
| A · 85–100 | Seperti B, ditambah pencegahan agar insiden tidak berulang (batas sumber daya, pemantauan, rotasi log, backup) diterapkan dan diuji. |

### `K4b` 2.1 Inisiatif dan Intensitas keterlibatan · 30%

Inisiatif dan adaptasi dalam menangani insiden baru secara mandiri (penanganan langsung minggu 16)

| Nilai | Deskripsi |
|---|---|
| D · 45–54,99 | Tidak mampu memulai penanganan tanpa bantuan. |
| C · 55–69,99 | Insiden baru ditangani sebagian dengan banyak bantuan, atau langkahnya tidak runtut. |
| **B · 70–84,99 (mastery)** | **Insiden baru didiagnosis dan ditangani secara mandiri dengan langkah runtut dan bukti.** |
| A · 85–100 | Seperti B, ditambah alternatif penanganan dipertimbangkan dan risikonya bagi layanan dijelaskan. |

### `K4c` 9.1 Ketrampilan belajar sepanjang hayat · 30%

Strategi belajar mandiri (log belajar: sumber, verifikasi jawaban AI/online, masalah dan solusinya, refleksi)

| Nilai | Deskripsi |
|---|---|
| D · 45–54,99 | Log belajar tidak ada atau dibuat sekaligus di akhir. |
| C · 55–69,99 | Log ada, tetapi tidak berkala atau tanpa verifikasi sumber dan refleksi. |
| **B · 70–84,99 (mastery)** | **Log berkala selama modul, setiap sumber dan jawaban AI diverifikasi, refleksi menyebut apa yang akan diubah.** |
| A · 85–100 | Seperti B, ditambah strategi belajar yang dipakai dievaluasi dan dibandingkan efektivitasnya. |

## Cek sebelum mengumpulkan

- [ ] Setiap insiden punya data sebelum dan sesudah.
- [ ] Setiap tindakan dibenarkan dengan prinsip SO.
- [ ] Dampak ditulis dalam bahasa bisnis.
- [ ] Minimal satu pencegahan diterapkan dan diuji.
- [ ] Log belajar diisi berkala, bukan sekaligus di akhir.
- [ ] Lampiran AI ada dan hasil pendeteksi AI ≤ 30%.
