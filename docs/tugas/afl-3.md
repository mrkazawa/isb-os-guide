# AFL-3 · Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data

- **Sub-CPMK:** **Menganalisis** · Mahasiswa mampu menganalisis manajemen memori dan sistem berkas (memori virtual, kapasitas, organisasi dan proteksi data) pada sistem informasi kasus bisnisnya dengan alat pemantauan Linux dan sumber terverifikasi, hingga menghasilkan rekomendasi kapasitas dan hak akses yang teruji.
- **Bobot:** 25% nilai akhir
- **Lama pengerjaan:** Minggu 9–12 · check-in minggu 11 · dikumpulkan minggu 12
- **Bentuk:** Individu, berbasis kasus
- **Level AI:** AI-Assisted Idea Generation and Structuring
- **Luaran (CEdX):** Presentasi (ppt, poster, dll.); Laporan hasil analisis dan usulan (swot, dll.)

## Situasi

Usaha Anda akan menambah cabang. Pemilik usaha bertanya: berapa RAM dan disk yang dibutuhkan server tahun depan, apakah data aman jika disk rusak, dan apakah setiap staf hanya bisa membuka data yang menjadi haknya.

Pertanyaan yang harus Anda jawab:

- Berapa memori yang dipakai aplikasi saya saat sibuk, dan kapan mulai kekurangan?
- Berapa kapasitas penyimpanan yang dibutuhkan dalam satu tahun?
- Apakah data bisa dipulihkan dari backup?
- Siapa bisa membuka apa? Adakah akses berlebih?

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Hasilnya menjadi bahan laporan.

| Minggu | Aktivitas | Jenis | Melatih |
|---|---|---|---|
| 9 | Kuis 3: Paging dan swap | Kuis daring | K3a |
| 9 | LK6: Memori saat aplikasi diberi beban | Lembar kerja | K3a, K3c |
| 10 | Simulasi: Penggantian halaman FIFO dan LRU | Latihan | K3a |
| 10 | LK7: Penyimpanan, backup dan pemulihan | Lembar kerja | K3a, K3b, K3c |
| 11 | LK8: Hak akses per peran organisasi | Lembar kerja | K3b, K3c |
| 11 | Check-in: Analisis kapasitas dan temuan hak akses | Check-in | K3b, K3c |
| 12 | Uji silang: Rekan menguji hak akses Anda | Uji | K3b |

??? note "Minggu 9 · Kuis 3: Paging dan swap"
    *Kuis daring.* Mengecek pemahaman sebelum sesi.

    1. Kerjakan kuis di e-Learn sebelum kelas.

    **Bukti:** Nilai kuis (latihan).

    **Melatih:** `K3a`

??? note "Minggu 9 · LK6: Memori saat aplikasi diberi beban"
    *Lembar kerja.* Membaca pemakaian memori dan tanda kekurangan memori.

    1. Catat kondisi awal: `free -h`, `vmstat 1 5`, `grep -E 'MemTotal|MemAvailable|SwapTotal' /proc/meminfo`.
    2. Jalankan `beban-memori.sh` (skrip dosen) dan ulangi pengamatan. Perhatikan kolom `si`/`so` di `vmstat`.
    3. Lihat proses terbesar: `ps -eo pid,rss,cmd --sort=-rss | head`.
    4. Tanya satu hal tentang memori ke AI, lalu uji jawabannya dengan `man free` atau `man proc` dan hasil perintah. Catat benar/salahnya.

    **Bukti:** Tabel sebelum–sesudah beban + tafsiran + catatan verifikasi AI.

    **Melatih:** `K3a`, `K3c`

??? note "Minggu 10 · Simulasi: Penggantian halaman FIFO dan LRU"
    *Latihan.* Memperkirakan dampak jumlah frame (RAM) pada page fault.

    1. Susun reference string dari pola akses aplikasi kasus (atau pakai yang diberikan dosen).
    2. Hitung page fault FIFO dan LRU dengan 3, 4 dan 5 frame secara manual.
    3. Cocokkan dengan simulator OSTEP: `python3 paging-policy.py -p LRU -a 1,2,3,4,1,2,5 -C 3 -c`.
    4. Tulis: berapa frame yang cukup, dan apa artinya bagi kebutuhan RAM kasus.

    **Bukti:** Tabel page fault + keluaran simulator + kesimpulan.

    **Melatih:** `K3a`

??? note "Minggu 10 · LK7: Penyimpanan, backup dan pemulihan"
    *Lembar kerja.* Mengukur kapasitas dan menguji backup.

    1. Ukur: `df -h` dan `du -sh /srv/kasus/*` (folder data kasus Anda).
    2. Perkirakan pertumbuhan: ukuran data per bulan × 12 + ruang cadangan.
    3. Backup: `tar -czf backup-$(date +%F).tar.gz -C /srv/kasus data`.
    4. Pulihkan ke folder lain dan bandingkan: `mkdir -p ~/pulih && tar -xzf backup-*.tar.gz -C ~/pulih && diff -r /srv/kasus/data ~/pulih/data`.

    **Bukti:** Tabel kapasitas, perkiraan 1 tahun, bukti backup dan pemulihan berhasil.

    **Melatih:** `K3a`, `K3b`, `K3c`

??? note "Minggu 11 · LK8: Hak akses per peran organisasi"
    *Lembar kerja.* Memetakan peran usaha ke pengguna, grup dan izin, lalu menemukan akses berlebih.

    1. Buat matriks peran × data: pemilik, kasir, gudang, akuntan × data penjualan, stok, keuangan (baca/tulis/tidak).
    2. Di VM Anda, buat grup dan pengguna sesuai peran: `sudo groupadd kasir`, `sudo useradd -m -G kasir ani`.
    3. Periksa izin data yang ada: `ls -l /srv/kasus/data`, `getfacl` bila perlu. Tandai akses yang melebihi matriks.
    4. Uji positif dan negatif: `sudo -u ani cat /srv/kasus/data/keuangan.csv` harus ditolak, `sudo -u ani cat .../penjualan.csv` harus berhasil.
    5. Perbaiki dengan `chown`, `chgrp`, `chmod` (least privilege), lalu uji ulang.

    **Bukti:** Matriks, daftar temuan, hasil uji positif/negatif sebelum dan sesudah perbaikan.

    **Melatih:** `K3b`, `K3c`

??? note "Minggu 11 · Check-in: Analisis kapasitas dan temuan hak akses"
    *Check-in.* Mendapat umpan balik sebelum dinilai.

    1. Unggah analisis kapasitas dan temuan hak akses.
    2. Dosen memberi umpan balik tertulis memakai rubrik AFL-3.

    **Bukti:** Draf + catatan tindak lanjut.

    **Melatih:** `K3b`, `K3c`

??? note "Minggu 12 · Uji silang: Rekan menguji hak akses Anda"
    *Uji.* Membuktikan rekomendasi least privilege benar-benar bekerja.

    1. Tukar skenario dengan rekan: rekan mencoba membuka data yang seharusnya ditolak.
    2. Catat celah yang ditemukan rekan dan perbaikannya.

    **Bukti:** Catatan uji silang (masuk laporan).

    **Melatih:** `K3b`


## Langkah pengerjaan tugas

1. **Memori.** Data pemantauan LK6 dan simulasi FIFO/LRU. Simpulkan kebutuhan RAM kasus dan tanda kekurangannya.
2. **Penyimpanan.** Ukuran data sekarang, pertumbuhan, dan kebutuhan 1 tahun (LK7).
3. **Organisasi data dan backup.** Struktur folder data kasus, cara backup, dan bukti pemulihan berhasil.
4. **Hak akses.** Matriks peran, temuan akses berlebih, uji positif dan negatif sebelum–sesudah, hasil uji silang.
5. **Rekomendasi** kapasitas dan hak akses bagi usaha, termasuk risiko sisa (mis. akun bersama, backup di disk yang sama) dan biayanya.
6. **Sumber terverifikasi** dan catatan verifikasi jawaban AI.
7. **Video** maks. 5 menit.

## Isi laporan

| Bagian | Halaman |
|---|---|
| Analisis memori | 1,5 |
| Analisis penyimpanan, organisasi data dan backup | 1,5 |
| Analisis hak akses dan uji | 1,5 |
| Rekomendasi | 1 |
| Sumber dan verifikasi AI | 0,5 |

## Yang dikumpulkan

- Laporan PDF maks. 6 halaman
- Tautan video maks. 5 menit
- LK6–LK8

## Penggunaan AI

**AI-Assisted Idea Generation and Structuring.** AI boleh membantu ide dan kerangka. Setiap jawaban AI yang dipakai diuji dengan man page, dokumentasi resmi atau hasil perintah, dan dicatat.

## Rubrik penilaian

Mastery = B (nilai 70). Bobot di bawah adalah bobot kriteria dalam tugas ini.

### `K3a` 3.2 Ketajaman analisis · 40%

Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)

| Nilai | Deskripsi |
|---|---|
| D · 45–54,99 | Analisis sebagian besar salah atau tidak memakai data kasus. |
| C · 55–69,99 | Sebagian analisis benar, atau keluaran alat tidak ditafsirkan dengan benar. |
| **B · 70–84,99 (mastery)** | **Simulasi dan tafsiran keluaran alat benar, dan kebutuhan kapasitas kasus disimpulkan dari data.** |
| A · 85–100 | Seperti B, ditambah dampak kekurangan kapasitas pada layanan bisnis dianalisis beserta pilihan biayanya. |

### `K3b` 3.3 Kekritisan kajian · 40%

Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)

| Nilai | Deskripsi |
|---|---|
| D · 45–54,99 | Hak akses tidak dianalisis atau akses berlebih tidak dikenali. |
| C · 55–69,99 | Akses berlebih dikenali, tetapi tidak diuji atau rekomendasinya tidak lengkap untuk semua peran. |
| **B · 70–84,99 (mastery)** | **Hak akses semua peran dianalisis dan diuji positif dan negatif, dan rekomendasi least privilege terbukti benar.** |
| A · 85–100 | Seperti B, ditambah risiko sisa (mis. backup, akun bersama) dikritisi beserta usulan perbaikannya. |

### `K3c` 9.1 Ketrampilan belajar sepanjang hayat · 20%

Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)

| Nilai | Deskripsi |
|---|---|
| D · 45–54,99 | Tidak ada sumber, atau jawaban AI dipakai tanpa verifikasi. |
| C · 55–69,99 | Sumber dicantumkan, tetapi verifikasi jawaban AI atau sitasi tidak konsisten. |
| **B · 70–84,99 (mastery)** | **Setiap klaim teknis bersumber terverifikasi; jawaban AI yang dipakai dicatat dan diuji di sistem.** |
| A · 85–100 | Seperti B, ditambah contoh jawaban AI/online yang keliru beserta cara menemukannya. |

## Cek sebelum mengumpulkan

- [ ] Kesimpulan kapasitas diambil dari data Anda, bukan perkiraan umum.
- [ ] Pemulihan backup benar-benar diuji.
- [ ] Semua peran diuji positif dan negatif.
- [ ] Setiap klaim teknis punya sumber terverifikasi.
- [ ] Umpan balik check-in dan uji silang sudah ditindaklanjuti.
