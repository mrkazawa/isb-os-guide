# AFL-3 · Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data

- **Sub-CPMK:** **Menganalisis** · Mahasiswa mampu menganalisis manajemen memori dan sistem berkas (memori virtual, kapasitas, organisasi dan proteksi data) pada sistem informasi kasus bisnisnya dengan alat pemantauan Linux dan sumber terverifikasi, hingga menghasilkan rekomendasi kapasitas dan hak akses yang teruji.
- **Bobot:** 25% nilai akhir
- **Indikator CPL yang dinilai:** 3.2 Ketajaman analisis (40%), 3.3 Kekritisan kajian (40%), 9.1 Ketrampilan belajar sepanjang hayat (20%)
- **Lama pengerjaan:** Minggu 9–12 · check-in minggu 11 · dikumpulkan minggu 12
- **Bentuk:** Individu, berbasis kasus
- **Level AI:** 2 · AI-Assisted Idea Generation and Structuring
- **Luaran (CEdX):** Presentasi (ppt, poster, dll.); Laporan hasil analisis dan usulan (swot, dll.)

## Situasi

Usaha Anda akan menambah cabang. Pemilik usaha bertanya: berapa RAM dan disk yang dibutuhkan server tahun depan, apakah data aman jika disk rusak, dan apakah setiap staf hanya bisa membuka data yang menjadi haknya.

Pertanyaan yang harus Anda jawab:

- Berapa memori yang dipakai aplikasi saya saat sibuk, dan kapan mulai kekurangan?
- Berapa kapasitas penyimpanan yang dibutuhkan dalam satu tahun?
- Apakah data bisa dipulihkan dari backup?
- Siapa bisa membuka apa? Adakah akses berlebih?

## Keterkaitan dengan indikator CPL

Tugas ini menilai 3 indikator CPL. Untuk setiap indikator: kriteria rubriknya, mengapa kriteria itu mengukur indikator tersebut, bagian hasil kerja yang dinilai, dan aktivitas yang melatihnya sebelum dinilai.

| Indikator CPL | Kriteria (bobot) | Mengapa kriteria ini mengukur indikator | Bukti yang dinilai | Dilatih di |
|---|---|---|---|---|
| **3.2** Ketajaman analisis (CPL 3) | `K3a` Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus) (**40%**) | Ketajaman analisis berarti menarik kebutuhan kapasitas dari data pemantauan dan simulasi usaha Anda sendiri, bukan dari angka umum. | Bagian 1–2 laporan: data `free`/`vmstat`/`df`, tabel page fault, perkiraan kebutuhan 1 tahun. | Kuis 3 (mg 9), LK6 (mg 9), Simulasi (mg 10), LK7 (mg 10), Check-in (mg 11) |
| **3.3** Kekritisan kajian (CPL 3) | `K3b` Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege) (**40%**) | Kekritisan kajian berarti menguji hak akses dan backup, bukan hanya mengklaimnya, lalu mengkritisi risiko yang masih tersisa. | Bagian 2–3 laporan: bukti pemulihan backup, matriks peran, uji positif/negatif sebelum–sesudah, hasil uji silang, risiko sisa. | LK7 (mg 10), LK8 (mg 11), Check-in (mg 11) |
| **9.1** Ketrampilan belajar sepanjang hayat (CPL 9) | `K3c` Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi) (**20%**) | Literasi digital (bagian indikator 9.1) adalah kemampuan memeriksa sumber dan jawaban AI dengan sumber resmi dan hasil perintah, lalu mencatatnya. | Bagian 5 laporan: daftar sumber terverifikasi dan log verifikasi jawaban AI. | Cek AI (mg 9), LK7 (mg 10), Check-in (mg 11) |

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Setiap aktivitas menyebut indikator yang dilatihnya dan bagaimana. Hasilnya menjadi bahan laporan.

| Minggu | Aktivitas | Jenis | Indikator yang dilatih |
|---|---|---|---|
| 9 | Kuis 3: Paging dan swap | Kuis daring + koreksi | K3a (3.2) |
| 9 | LK6: Memori saat aplikasi diberi beban | Lembar kerja | K3a (3.2) |
| 9 | Cek AI: Menguji jawaban AI tentang memori | Latihan literasi | K3c (9.1) |
| 10 | Simulasi: Penggantian halaman FIFO dan LRU | Latihan | K3a (3.2) |
| 10 | LK7: Penyimpanan, backup dan pemulihan | Lembar kerja | K3a (3.2), K3b (3.3), K3c (9.1) |
| 11 | LK8: Hak akses per peran organisasi | Lembar kerja | K3b (3.3) |
| 11 | Check-in: Analisis kapasitas dan temuan hak akses | Check-in | K3a (3.2), K3b (3.3), K3c (9.1) |
| 12 | Uji silang: Rekan menguji hak akses Anda | Bagian asesmen | bagian asesmen |

??? note "Minggu 9 · Kuis 3: Paging dan swap"
    *Kuis daring + koreksi.* Mengecek pemahaman sebelum kelas, lalu memperbaiki konsep yang keliru.

    1. Kerjakan kuis di e-Learn sebelum kelas.
    2. Untuk setiap jawaban salah, tulis tanda apa di `vmstat` atau `free` yang akan menunjukkan konsep itu.

    **Bukti:** Catatan koreksi (kuis tidak masuk nilai akhir).

    **Indikator yang dilatih:**

    - `K3a` 3.2 Ketajaman analisis: Konsep paging dan swap dipakai untuk menafsirkan kolom `si`/`so` di LK6; tafsiran itu dinilai di K3a.

??? note "Minggu 9 · LK6: Memori saat aplikasi diberi beban"
    *Lembar kerja.* Membaca pemakaian memori dan tanda kekurangan memori.

    1. Catat kondisi awal: `free -h`, `vmstat 1 5`, `grep -E 'MemTotal|MemAvailable|SwapTotal' /proc/meminfo`.
    2. Jalankan `beban-memori.sh` (skrip dosen) dan ulangi pengamatan. Perhatikan kolom `si`/`so` di `vmstat`.
    3. Lihat proses terbesar: `ps -eo pid,rss,cmd --sort=-rss | head`.

    **Bukti:** Tabel sebelum–sesudah beban + tafsiran.

    **Indikator yang dilatih:**

    - `K3a` 3.2 Ketajaman analisis: Data pemantauan dan tafsirannya adalah bahan langsung analisis memori yang dinilai.

??? note "Minggu 9 · Cek AI: Menguji jawaban AI tentang memori"
    *Latihan literasi.* Membiasakan memeriksa jawaban AI dengan sumber resmi dan hasil perintah.

    1. Tanyakan ke AI: "Apa arti kolom available pada perintah free di Linux?"
    2. Bandingkan jawabannya dengan `man free` dan keluaran `free -h` di server.
    3. Catat di log: jawaban AI, sumber pembanding, benar/salah/kurang tepat, dan apa yang Anda pakai.

    **Bukti:** Satu entri log verifikasi AI.

    **Indikator yang dilatih:**

    - `K3c` 9.1 Ketrampilan belajar sepanjang hayat: Ini persis perilaku yang dinilai di K3c: jawaban AI diuji dengan man page dan hasil perintah, lalu dicatat.

??? note "Minggu 10 · Simulasi: Penggantian halaman FIFO dan LRU"
    *Latihan.* Memperkirakan dampak jumlah frame (RAM) pada page fault.

    1. Susun reference string dari pola akses aplikasi kasus (atau pakai yang diberikan dosen).
    2. Hitung page fault FIFO dan LRU dengan 3, 4 dan 5 frame secara manual.
    3. Cocokkan dengan simulator OSTEP: `python3 paging-policy.py -p LRU -a 1,2,3,4,1,2,5 -C 3 -c`.
    4. Tulis: berapa frame yang cukup, dan apa artinya bagi kebutuhan RAM kasus.

    **Bukti:** Tabel page fault + keluaran simulator + kesimpulan.

    **Indikator yang dilatih:**

    - `K3a` 3.2 Ketajaman analisis: Simulasi penggantian halaman disebut langsung dalam kriteria K3a.

??? note "Minggu 10 · LK7: Penyimpanan, backup dan pemulihan"
    *Lembar kerja.* Mengukur kapasitas dan menguji backup.

    1. Ukur: `df -h` dan `du -sh /srv/kasus/*` (folder data kasus Anda).
    2. Perkirakan pertumbuhan: ukuran data per bulan × 12 + ruang cadangan.
    3. Backup: `tar -czf backup-$(date +%F).tar.gz -C /srv/kasus data`.
    4. Pulihkan ke folder lain dan bandingkan: `mkdir -p ~/pulih && tar -xzf backup-*.tar.gz -C ~/pulih && diff -r /srv/kasus/data ~/pulih/data`.
    5. Catat sumber resmi untuk setiap opsi perintah yang Anda pakai (`man tar`, `man df`).

    **Bukti:** Tabel kapasitas, perkiraan 1 tahun, bukti backup dan pemulihan berhasil, daftar sumber.

    **Indikator yang dilatih:**

    - `K3a` 3.2 Ketajaman analisis: Perkiraan kebutuhan penyimpanan 1 tahun ditarik dari data Anda.
    - `K3b` 3.3 Kekritisan kajian: Backup diuji dengan pemulihan nyata, bukan diasumsikan berhasil.
    - `K3c` 9.1 Ketrampilan belajar sepanjang hayat: Setiap opsi perintah dirujuk ke sumber resmi.

??? note "Minggu 11 · LK8: Hak akses per peran organisasi"
    *Lembar kerja.* Memetakan peran usaha ke pengguna, grup dan izin, lalu menemukan akses berlebih.

    1. Buat matriks peran × data: pemilik, kasir, gudang, akuntan × data penjualan, stok, keuangan (baca/tulis/tidak).
    2. Di VM Anda, buat grup dan pengguna sesuai peran: `sudo groupadd kasir`, `sudo useradd -m -G kasir ani`.
    3. Periksa izin data yang ada: `ls -l /srv/kasus/data`, `getfacl` bila perlu. Tandai akses yang melebihi matriks.
    4. Uji positif dan negatif: `sudo -u ani cat /srv/kasus/data/keuangan.csv` harus ditolak, `sudo -u ani cat .../penjualan.csv` harus berhasil.
    5. Perbaiki dengan `chown`, `chgrp`, `chmod` (least privilege), lalu uji ulang.

    **Bukti:** Matriks, daftar temuan, hasil uji positif/negatif sebelum dan sesudah perbaikan.

    **Indikator yang dilatih:**

    - `K3b` 3.3 Kekritisan kajian: Akses berlebih ditemukan, diuji positif dan negatif, diperbaiki dan diuji ulang: jenjang B untuk K3b.

??? note "Minggu 11 · Check-in: Analisis kapasitas dan temuan hak akses"
    *Check-in.* Mendapat umpan balik sebelum dinilai.

    1. Unggah analisis kapasitas, temuan hak akses dan log verifikasi.
    2. Dosen memberi umpan balik tertulis memakai rubrik AFL-3.

    **Bukti:** Draf + catatan tindak lanjut.

    **Indikator yang dilatih:**

    - `K3a` 3.2 Ketajaman analisis: Umpan balik pada kesimpulan kapasitas.
    - `K3b` 3.3 Kekritisan kajian: Umpan balik pada temuan dan uji hak akses.
    - `K3c` 9.1 Ketrampilan belajar sepanjang hayat: Umpan balik pada sumber dan log verifikasi AI.

??? note "Minggu 12 · Uji silang: Rekan menguji hak akses Anda"
    *Bagian asesmen.* Membuktikan rekomendasi least privilege benar-benar bekerja.

    1. Tukar skenario dengan rekan: rekan mencoba membuka data yang seharusnya ditolak.
    2. Catat celah yang ditemukan rekan dan perbaikannya.

    **Bukti:** Catatan uji silang (masuk laporan, dinilai di K3b).

    **Indikator yang dilatih:**

    - Bagian dari asesmen minggu 12, tidak dihitung sebagai latihan.


## Langkah pengerjaan tugas

1. **Memori.** Data pemantauan LK6 dan simulasi FIFO/LRU. Simpulkan kebutuhan RAM kasus dan tanda kekurangannya.
2. **Penyimpanan.** Ukuran data sekarang, pertumbuhan, dan kebutuhan 1 tahun (LK7).
3. **Organisasi data dan backup.** Struktur folder data kasus, cara backup, dan bukti pemulihan berhasil.
4. **Hak akses.** Matriks peran, temuan akses berlebih, uji positif dan negatif sebelum–sesudah, hasil uji silang.
5. **Rekomendasi** kapasitas dan hak akses bagi usaha, termasuk risiko sisa (mis. akun bersama, backup di disk yang sama) dan biayanya.
6. **Sumber terverifikasi** dan log verifikasi jawaban AI.
7. **Video** maks. 5 menit.

## Isi laporan

| Bagian | Halaman |
|---|---|
| 1. Analisis memori | 1,5 |
| 2. Analisis penyimpanan, organisasi data dan backup | 1,5 |
| 3. Analisis hak akses dan uji | 1,5 |
| 4. Rekomendasi | 1 |
| 5. Sumber dan log verifikasi AI | 0,5 |
| Lampiran penggunaan AI dan hasil pendeteksi AI | – |

## Yang dikumpulkan

- Laporan PDF maks. 6 halaman (tanpa lampiran)
- Tautan video maks. 5 menit
- LK6–LK8 dan log verifikasi AI

## Penggunaan AI

**Level 2 · AI-Assisted Idea Generation and Structuring.** AI boleh untuk curah gagasan, kerangka dan mencari sumber. Teks atau konten buatan AI tidak boleh masuk ke hasil akhir.

Tugas ini juga menilai literasi digital (9.1): cara Anda memeriksa jawaban AI adalah bagian yang dinilai, jadi setiap pemakaian AI harus tercatat beserta verifikasinya.

**Boleh:**

- Bertanya ke AI untuk memahami konsep atau mencari sumber, lalu memverifikasinya.
- Menyusun kerangka laporan.

**Tidak boleh:**

- Memasukkan teks atau tabel buatan AI ke laporan.
- Memakai jawaban AI tanpa memverifikasinya dengan sumber resmi atau hasil perintah.
- Memakai AI untuk merapikan bahasa (level 3, tidak diizinkan di tugas ini).

**Wajib** (Pedoman Gen AI UC, [rincian](../ai.md)):

- Cantumkan **lampiran penggunaan AI** di akhir laporan: alat, tujuan, perintah (prompt) utama, bagian yang terpengaruh, dan cara Anda memverifikasi hasilnya. Tulis "Tidak memakai AI" bila tidak memakai.
- Periksa laporan dengan pendeteksi AI (mis. ZeroGPT) sebelum mengumpulkan, dan lampirkan tangkapan layar hasilnya.
- Konten teks hasil AI **maksimal 30%**. Di atas 30% laporan ditolak. Laporan yang ditolak boleh direvisi dalam tenggang waktu dari dosen dan tetap dinilai penuh dengan rubrik. Revisi yang terlambat dikenai sanksi keterlambatan.
- Video harus memakai suara dan rekaman layar Anda sendiri. Suara, wajah atau avatar buatan AI tidak diterima.
- Keluaran perintah, angka dan bukti harus berasal dari perintah yang benar-benar Anda jalankan. Data buatan AI dianggap pemalsuan.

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
- [ ] Lampiran AI ada dan hasil pendeteksi AI ≤ 30%.
