# ALP · Penanganan Insiden Sumber Daya pada Server Kasus

- **Sub-CPMK:** **Mengaplikasikan** · Mahasiswa mampu menerapkan prinsip kerja sistem operasi dalam pengelolaan sumber daya komputer (CPU, memori, penyimpanan, akses) untuk menangani insiden layanan server kasus bisnisnya secara mandiri, dengan bukti data sebelum–sesudah dan laporan dampak bagi organisasi.
- **Bobot:** 25% nilai akhir
- **Lama pengerjaan:** Minggu 13–16 · check-in minggu 15 · dikumpulkan minggu 16
- **Bentuk:** Individu, berbasis kasus
- **Level AI:** AI-Assisted Idea Generation and Structuring
- **Luaran (CEdX):** Laporan dokumentasi (dokumentasi kerja, logbook, dll.); Laporan evaluasi proses dan hasil kerja yang didukung data

## Situasi

Anda bertugas menjaga server sistem informasi usaha Anda. Staf melaporkan keluhan dalam bahasa bisnis, bukan bahasa teknis. Tugas Anda: menemukan akar masalahnya, memperbaikinya dengan mekanisme SO yang tepat, membuktikan hasilnya, dan melapor kepada pemilik usaha.

Pertanyaan yang harus Anda jawab:

- Keluhan ini sebenarnya masalah sumber daya apa?
- Mekanisme SO apa yang tepat untuk memperbaikinya, dan mengapa?
- Bagaimana saya membuktikan perbaikannya berhasil?
- Apa dampaknya bagi usaha, dan bagaimana mencegahnya terulang?

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Hasilnya menjadi bahan laporan.

| Minggu | Aktivitas | Jenis | Melatih |
|---|---|---|---|
| 13 | VM: Menjalankan VM kasus | Persiapan | K4b |
| 13 | Baseline: Merekam kondisi normal | Lembar kerja | K4a, K4c |
| 13 | Insiden 1: Insiden pertama di VM | Latihan | K4a, K4b, K4c |
| 14 | Insiden CPU/memori: Kasir lambat dan layanan mati | Latihan | K4a, K4b, K4c |
| 15 | Insiden disk/akses: Disk penuh dan akses salah | Latihan | K4a, K4b, K4c |
| 15 | Check-in: Laporan insiden dan log belajar | Check-in | K4a, K4c |

??? note "Minggu 13 · VM: Menjalankan VM kasus"
    *Persiapan.* Menyiapkan server latihan yang berisi sistem informasi kasus Anda.

    1. Unduh VM kasus dari e-Learn dan jalankan sesuai Panduan VM (VirtualBox/UTM).
    2. Masuk, lalu cek layanan kasus: `systemctl status` dan `systemctl list-units --type=service --state=running`.

    **Bukti:** Tangkapan layar layanan berjalan.

    **Melatih:** `K4b`

??? note "Minggu 13 · Baseline: Merekam kondisi normal"
    *Lembar kerja.* Punya angka pembanding sebelum insiden.

    1. Rekam 5 menit kondisi normal: `vmstat 5 60 > baseline-vmstat.txt`, `df -h > baseline-df.txt`, `free -h > baseline-free.txt`.
    2. Catat waktu respons aplikasi kasus (`time curl -s localhost/...` atau skrip uji dosen).
    3. Mulai log belajar ALP.

    **Bukti:** Berkas baseline + entri pertama log belajar.

    **Melatih:** `K4a`, `K4c`

??? note "Minggu 13 · Insiden 1: Insiden pertama di VM"
    *Latihan.* Mencoba metode penanganan insiden dari awal sampai laporan.

    1. Jalankan `insiden 1` (pemicu dari dosen di VM).
    2. Ikuti tujuh langkah metode. Simpan data sebelum dan sesudah.

    **Bukti:** Laporan insiden 1 halaman + log belajar.

    **Melatih:** `K4a`, `K4b`, `K4c`

??? note "Minggu 14 · Insiden CPU/memori: Kasir lambat dan layanan mati"
    *Latihan.* Menangani insiden CPU dan memori dengan mekanisme SO.

    1. Jalankan `insiden cpu` dan `insiden memori` di VM.
    2. Ukur, temukan proses penyebab, terapkan prioritas atau batas sumber daya, ukur ulang.
    3. Tulis dampaknya bagi usaha dalam 2–3 kalimat untuk pemilik usaha.

    **Bukti:** Data sebelum–sesudah + laporan per insiden + log belajar.

    **Melatih:** `K4a`, `K4b`, `K4c`

??? note "Minggu 15 · Insiden disk/akses: Disk penuh dan akses salah"
    *Latihan.* Menangani insiden penyimpanan dan hak akses.

    1. Jalankan `insiden disk` dan `insiden akses` di VM.
    2. Tangani dengan metode yang sama. Tambahkan pencegahan (mis. konfigurasi `logrotate`, perbaikan grup).
    3. Tukar skenario dengan rekan: tangani satu insiden buatan rekan tanpa petunjuk.

    **Bukti:** Data sebelum–sesudah + laporan + log belajar.

    **Melatih:** `K4a`, `K4b`, `K4c`

??? note "Minggu 15 · Check-in: Laporan insiden dan log belajar"
    *Check-in.* Mendapat umpan balik sebelum asesmen.

    1. Unggah laporan insiden yang sudah ada dan log belajar.
    2. Dosen memberi umpan balik tertulis memakai rubrik ALP.

    **Bukti:** Draf + catatan tindak lanjut.

    **Melatih:** `K4a`, `K4c`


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
5. **Minggu 16: penanganan langsung.** Anda menerima satu insiden baru di VM, menanganinya sendiri (45 menit), lalu melapor singkat secara lisan seperti kepada pemilik usaha (5 menit).
6. **Video** maks. 8 menit: satu insiden dari keluhan sampai bukti sesudah.

## Isi laporan

| Bagian | Halaman |
|---|---|
| Ringkasan untuk pemilik usaha | 0,5 |
| Laporan per insiden (keluhan → dampak) | 4–5 |
| Pencegahan yang diterapkan dan hasil ujinya | 1 |
| Refleksi strategi belajar | 0,5–1 |

## Yang dikumpulkan

- Laporan PDF 6–8 halaman
- Tautan video maks. 8 menit
- Log belajar
- Penanganan langsung minggu 16 (dinilai di kelas)

## Penggunaan AI

**AI-Assisted Idea Generation and Structuring.** AI boleh membantu ide dan kerangka. Saat penanganan langsung minggu 16, AI tidak dipakai. Setiap perintah dan angka di laporan harus hasil kerja Anda di VM.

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
