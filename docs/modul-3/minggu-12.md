# Minggu 12 · Uji silang hak akses dan presentasi AFL-3

<span class="lbl wk">Mg 12</span> <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen memori dan sistem berkas (memori virtual, kapasitas, organisasi dan proteksi data) pada sistem informasi kasus bisnisnya dengan alat pemantauan Linux dan sumber terverifikasi, hingga menghasilkan rekomendasi kapasitas dan hak akses yang teruji.">CPMK-1.3</span> [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](../tugas/afl-3.md)

<div class="hook" markdown="1">
Tidak ada materi baru minggu ini. Hari ini rekan Anda akan mencoba membuka data yang seharusnya tidak bisa ia buka di VM Anda. Jika ia berhasil, itu temuan yang harus Anda perbaiki dan laporkan, dan itu justru menambah nilai kajian Anda. Setelah itu Anda mempresentasikan AFL-3: berapa RAM dan disk yang dibutuhkan usaha Anda tahun depan, apakah datanya bisa dipulihkan, dan siapa boleh membuka apa. Bab ini membantu Anda merapikan semuanya.
</div>

<figure class="ilustrasi" markdown="1">
<img src="../assets/img/mg12/sampul.svg" alt="Uji silang sebelum presentasi: rekan mencoba membuka data di VM Anda, dan Anda mencatat hasilnya" loading="lazy">
<figcaption markdown="span">Uji silang sebelum presentasi: rekan mencoba membuka data di VM Anda, dan Anda mencatat hasilnya</figcaption>
</figure>

<div class="tw" style="--c1:44.3%;--c2:38.4%;--c3:17.2%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 12.1–12.6, jalankan simulatornya dan kerjakan 15 soal kuis.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Uji silang hak akses antar-rekan<br>• Presentasi AFL-3<br>• Umpan balik rekan memakai penilai rubrik di ebook | Mengumpulkan laporan dan video AFL-3 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menghubungkan konsep memori, sistem berkas, backup dan hak akses dengan pertanyaan bisnis di AFL-3.
- Menilai contoh analisis kapasitas yang kuat dan mengenali kesalahan yang sering muncul di laporan.
- Menjalankan uji silang hak akses dengan rekan secara tertib dan mencatat hasilnya sebagai bukti.
- Menilai draf laporan sendiri dengan rubrik AFL-3 sebelum dikumpulkan.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Setiap kuis terbuka di jendela kecil; kuis berikutnya terbuka setelah yang sebelumnya selesai, dan jawaban salah memunculkan petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">12.1</span> Peta konsep Modul 3</summary>

AFL-3 menjawab empat pertanyaan pemilik usaha. Setiap pertanyaan dijawab dengan konsep tertentu, alat tertentu, dan bukti tertentu di laporan.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg12/peta-konsep.svg" alt="Pertanyaan pemilik, bab yang menjawabnya, alat utamanya, dan bagian laporan tempat buktinya." loading="lazy">
<figcaption markdown="span"><b>Gambar 12.1</b> Pertanyaan pemilik, bab yang menjawabnya, alat utamanya, dan bagian laporan tempat buktinya.</figcaption>
</figure>

Konsep kuncinya: memori virtual, paging, swap dan OOM (bab 9); penggantian halaman, working set, thrashing, sistem berkas, kapasitas, backup, RPO/RTO dan 3-2-1 (bab 10); otentikasi, otorisasi, rwx dan least privilege (bab 11). Bagian 4 (rekomendasi) menyebut apa yang dibeli atau diubah, mengapa, sifat biayanya, dan risiko yang masih tersisa.

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">12.2</span> Contoh jawaban kuat: analisis kapasitas Sinar Jaya</summary>

Contoh berikut memperlihatkan bentuk bagian 1 dan 2 laporan yang mencapai jenjang A pada kriteria Analisis kapasitas. Angkanya dari Sinar Jaya; laporan Anda harus memakai angka kasus dan VM Anda sendiri.

### 1. Analisis memori

**Pengukuran.** Server 4 GB RAM (3936 MiB terbaca), swap 2 GB. Diukur pukul 10.00 (tenang) dan pukul 17.00 ketika laporan harian berjalan bersamaan dengan jam sibuk kasir.

| Indikator | Tenang | Jam sibuk + laporan | Sumber |
|---|---|---|---|
| available | 2462 MiB (62,6%) | 118 MiB (3,0%) | `free -m` |
| Swap terpakai | 0 MiB | 1290 MiB | `free -m` |
| si / so | 0 / 0 | 1840 / 2610 KiB/s | `vmstat 1 5`, baris 2–5 |
| wa | 1% | 35% | `vmstat 1 5` |
| Proses terbesar | mariadbd 598 MiB | mariadbd, `laporan_harian.py` | `ps -eo pid,rss,cmd --sort=-rss` |

**Tafsiran.** Pada jam sibuk, page aplikasi terus dipindah ke swap dan diambil lagi (`si`/`so` ribuan KiB/s di setiap baris), sehingga CPU menunggu disk 35% waktu. Ini thrashing ringan, bukan kekurangan CPU. Pelanggan merasakannya sebagai transaksi yang tertahan beberapa detik antara pukul 17.00 dan 18.00.

**Simulasi.** Pada reference string kelas, LRU menghasilkan 13, 11, 9, 6 fault untuk 1, 2, 3, 4 frame dan tetap 6 setelahnya.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg12/lru-kurva.svg" alt="Hasil simulasi LRU di laporan contoh. Penurunan berhenti di 4 frame." loading="lazy">
<figcaption markdown="span"><b>Gambar 12.2</b> Hasil simulasi LRU di laporan contoh. Penurunan berhenti di 4 frame.</figcaption>
</figure>

Prinsip yang sama berlaku untuk server: RAM cukup untuk working set jam sibuk, tidak perlu lebih.

**Kebutuhan.** Puncak terukur (total − available pada jam sibuk tanpa laporan) 2,4 GB. Cabang kedua menambah beban sekitar 50%, cadangan 25%: 2,4 × 1,5 ÷ 0,75 = 4,8 GB, dibulatkan ke modul 8 GB.

| Pilihan | Dampak | Sifat biaya |
|---|---|---|
| A. Pindahkan laporan ke pukul 21.30 | Menghilangkan swap jam sibuk sekarang; tidak cukup untuk cabang kedua | Tanpa biaya |
| B. Tambah RAM menjadi 8 GB | Cukup untuk perkiraan beban tahun depan | Biaya modal sekali, server mati sekitar 30 menit |
| C. Pindah ke VM cloud 8 GB | Cukup, bisa dinaikkan lagi | Biaya bulanan |

Rekomendasi: A segera (minggu ini), B sebelum cabang kedua buka. Harga dicek di situs penjual resmi pada tanggal laporan.

### 2. Penyimpanan, organisasi data dan backup

**Pertumbuhan.** `du -sh /srv/kasus/data` pada 16 November 9,5G dan 16 Desember 11G: tumbuh 1,5 GB per bulan untuk satu cabang. Dengan dua cabang diperkirakan 3 GB per bulan per cabang (termasuk foto bukti terima barang yang mulai disimpan). Kalkulator: data bulan ke-12 83 GB, 7 backup terkompresi 50% 290,5 GB, cadangan 20%, kebutuhan 466,9 GB. Disk `/srv` 200 GB sekarang tidak cukup untuk data dan backup sekaligus: terisi 27 GB per bulan (data 6, backup 21), sisa 140 GB habis dalam sekitar 5 bulan setelah cabang kedua buka. Untuk data saja kebutuhannya 83 ÷ 0,80 ≈ 104 GB.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg12/kapasitas-ringkas.svg" alt="Kebutuhan disk Sinar Jaya dibandingkan disk sekarang, dan pembagian disk yang direkomendasikan." loading="lazy">
<figcaption markdown="span"><b>Gambar 12.3</b> Kebutuhan disk Sinar Jaya dibandingkan disk sekarang, dan pembagian disk yang direkomendasikan.</figcaption>
</figure>

**Temuan organisasi.** Backup disimpan di `/srv/kasus/backup`, di disk yang sama dengan data (`lsblk`: keduanya di `sdb`). Jika `sdb` rusak, data dan semua backup hilang.

**Bukti pemulihan.**

| Tanggal | Arsip | Ukuran | Dipulihkan ke | Waktu | Hasil `diff -r` |
|---|---|---|---|---|---|
| 16 Des | `backup-2026-12-16.tar.gz` | 4,9 GB | `~/pulih` | 6 menit | tidak ada perbedaan |

**Rekomendasi.** Disk server 200 GB dipertahankan, khusus untuk data. Backup dipindah ke disk eksternal 500 GB (kebutuhan 290,5 ÷ 0,80 ≈ 363 GB) dan disalin ke cloud (3-2-1), seperti gambar di atas. Yang dibeli hanya satu disk eksternal, bukan disk server baru, dan backup tidak lagi hilang bersama datanya. Dengan backup harian pukul 23.00, data paling banyak hilang sekitar satu hari (RPO 24 jam), yang menurut pemilik bisa diterima karena nota kertas masih disimpan. Uji pulih dijadwalkan setiap awal bulan.

### Mengapa contoh ini kuat

| Ciri | Jenjang yang ditunjukkannya |
|---|---|
| Setiap angka punya sumber perintah dan waktu pengukuran | B: kesimpulan ditarik dari data |
| Tafsiran menyebut mekanisme (`si`/`so`, thrashing), bukan hanya "RAM penuh" | B: keluaran alat ditafsirkan benar |
| Akibat bagi pelanggan dan jam kejadiannya disebut | A: dampak pada layanan bisnis |
| Ada beberapa pilihan beserta sifat biayanya dan urutan pelaksanaannya | A: pilihan biaya |
| Backup dibuktikan dengan pemulihan nyata, bukan klaim | Kriteria Kajian proteksi data |

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">12.3</span> Kesalahan yang sering muncul di laporan</summary>

<figure class="gbr" markdown="1">
<img src="../assets/img/mg12/kesalahan.svg" alt="Empat kesalahan yang paling sering, beserta perbaikannya." loading="lazy">
<figcaption markdown="span"><b>Gambar 12.4</b> Empat kesalahan yang paling sering, beserta perbaikannya.</figcaption>
</figure>

Kesalahan lain yang sering muncul:

| Kesalahan | Mengapa salah | Perbaikan |
|---|---|---|
| Memakai `used` + `free` + `buff/cache` = total sebagai rumus | Tidak berlaku di procps 4.0.4 (Ubuntu 24.04) | Kutip `man free` versi yang terpasang |
| Membaca baris pertama `vmstat` | Baris pertama adalah rata-rata sejak server menyala | Pakai baris kedua dan seterusnya |
| Kebutuhan disk "500 GB karena kira-kira cukup" | Tidak ada data pertumbuhan | Ukur `du` berkala, hitung data + backup + cadangan |
| Lupa menghitung ruang backup | Backup sering lebih besar dari data | Jumlah salinan × ukuran × kompresi |
| Hanya uji negatif, atau hanya uji positif | Satu sisi saja tidak membuktikan least privilege | Setiap peran minimal satu uji positif dan satu negatif |
| Tabel atau kalimat dari AI masuk laporan | Dilarang di AFL-3 (AI level 2) | Pakai AI untuk memahami, tulis dan verifikasi sendiri |
| Sumber berupa "ChatGPT" atau blog tanpa versi | Tidak terverifikasi | Man page, dokumentasi resmi, hasil perintah |

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">12.4</span> Uji silang: cara main</summary>

Uji silang membuktikan bahwa rekomendasi least privilege Anda bekerja ketika diuji oleh orang lain yang tidak tahu izinnya. Hasilnya dinilai di kriteria Kajian proteksi data.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg12/uji-silang.svg" alt="Tiga tahap uji silang. Rincian setiap tahap ada di bawah." loading="lazy">
<figcaption markdown="span"><b>Gambar 12.5</b> Tiga tahap uji silang. Rincian setiap tahap ada di bawah.</figcaption>
</figure>

### Sebelum kelas

1. Siapkan **lembar skenario** untuk rekan: daftar pengguna dan perannya, daftar berkas atau folder data, dan matriks peran × data Anda. **Jangan** tulis izin berkasnya.
2. Pastikan rekan bisa menjalankan `sudo -u` di VM Anda, misalnya lewat akun penguji sementara yang Anda buat khusus untuk uji silang dan Anda kunci sesudahnya.

### Saat uji silang

1. Rekan menyusun uji dari matriks Anda: untuk setiap sel "tidak", satu uji negatif; untuk sel "baca" atau "tulis", satu uji positif.
2. Rekan hanya **menguji**, tidak mengubah: `sudo -u <pengguna> cat <berkas>`, `sudo -u <pengguna> ls <folder>`, `sudo -u <pengguna> test -w <berkas> && echo BISA || echo DITOLAK`. Tidak ada `rm`, `chmod`, atau menulis ke data asli.
3. Rekan mencatat perintah persis dan hasilnya.

| No | Perintah uji | Harapan (dari matriks) | Hasil | Temuan? |
|---|---|---|---|---|
| 1 | `sudo -u budi cat /srv/kasus/data/penjualan.csv` | ditolak | Permission denied | tidak |
| 2 | `sudo -u ani ls /srv/kasus/arsip/2025` | ditolak | daftar berkas tampil | **ya**: folder arsip `755` |

### Sesudahnya

Perbaiki setiap temuan, minta rekan menjalankan uji yang sama lagi, lalu masukkan tabel sebelum dan sesudahnya ke bagian 3 laporan. Yang dinilai adalah bahwa celah dikenali, dipahami penyebabnya, diperbaiki, dan diuji ulang. Jika rekan tidak menemukan apa pun, tuliskan juga berapa uji yang ia jalankan.

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">12.5</span> Latihan gabungan <span class="sub-progres"></span></summary>

Misi berikut mencampur semua topik Modul 3. Kerjakan tanpa membuka bab sebelumnya dulu; buka hanya jika petunjuk tidak cukup.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg12/latihan.svg" alt="Dua belas misi latihan menurut topik, dan bab yang dibuka jika petunjuk tidak cukup." loading="lazy">
<figcaption markdown="span"><b>Gambar 12.6</b> Dua belas misi latihan menurut topik, dan bab yang dibuka jika petunjuk tidak cukup.</figcaption>
</figure>

<div class="misi" data-id="mg12-1" data-dec="0" data-h="2313390249" markdown="1">

Laporan akhir bulan membutuhkan 10.240 page yang semuanya berada di swap. Satu page 4 KB. Berapa **MB** yang harus dibaca dari disk sebelum laporan bisa berjalan penuh?

<div class="petunjuk" markdown="1">Kalikan jumlah page dengan ukuran page, lalu bagi 1024 untuk mengubah KB menjadi MB.</div>

</div>

<div class="misi" data-id="mg12-2" data-dec="0" data-h="1579223529" markdown="1">

Server klinik di Ubuntu 24.04 menampilkan `free -m` dengan total 7940 dan available 1588. Berapa nilai kolom `used`?

<div class="petunjuk" markdown="1">Di procps-ng 4.0.4, used = total − available.</div>

</div>

<div class="misi" data-id="mg12-3" data-pilihan="Thrashing berat, segera tambah RAM|Belum kekurangan: swap diam, tetapi ruang mulai sempit, jadi ukur lagi di jam sibuk|CPU kurang karena wa rendah" data-h="276501218" markdown="1">

Pada pukul 09.00 sebuah server menunjukkan available 15% dari total, `si` dan `so` 0 di semua baris `vmstat`, dan `wa` 2%. Tafsiran yang tepat?

<div class="petunjuk" markdown="1">Tanda kekurangan RAM yang nyata adalah swap yang bergerak terus. Apakah itu terjadi? Dan apakah 09.00 jam tersibuk?</div>

</div>

<div class="misi" data-id="mg12-4" data-dec="0" data-h="806133968" markdown="1">

Reference string `1 2 1 3 2 4 1`, 3 frame, algoritma **LRU**. Berapa page fault?

<div class="petunjuk" markdown="1">Tiga fault pertama terjadi pada akses page 1, 2 dan 3. Pada akses page 4, page mana yang paling lama tidak dipakai? Lakukan hal yang sama pada akses page 1 terakhir.</div>

</div>

<div class="misi" data-id="mg12-5" data-dec="1" data-h="2219468136" markdown="1">

Kafe dengan 2 outlet: data sekarang 10 GB, tumbuh 1,5 GB per bulan per outlet, 7 backup harian disimpan, kompresi 30%, cadangan 25%. Berapa GB kebutuhan disk bulan ke-12?

<div class="petunjuk" markdown="1">Data = 10 + 12 × 1,5 × 2 = 46. Backup = 7 × 46 × 0,30. Kebutuhan = (data + backup) ÷ 0,75.</div>

</div>

<div class="misi" data-id="mg12-6" data-dec="0" data-h="822911587" markdown="1">

`df -h` menunjukkan `/srv` masih punya 16G kosong, dan isinya bertambah 4 GB per bulan. Dalam berapa **bulan** disk itu penuh?

<div class="petunjuk" markdown="1">Sisa ruang ÷ pertumbuhan per bulan.</div>

</div>

<div class="misi" data-id="mg12-7" data-dec="0" data-h="856466825" markdown="1">

Backup full dibuat Minggu malam, lalu inkremental setiap malam Senin sampai Jumat. Server rusak Sabtu pukul 10.00. Berapa **set** backup yang harus dipulihkan berurutan?

<div class="petunjuk" markdown="1">Full terakhir ditambah semua inkremental sesudahnya: Senin, Selasa, Rabu, Kamis, Jumat.</div>

</div>

<div class="misi" data-id="mg12-8" data-pilihan="Backup harian pukul 23.00 sudah cukup|Perlu backup atau salinan data yang jauh lebih sering dari sekali sehari|Cukup memakai journaling ext4" data-h="705066280" markdown="1">

Pemilik kafe dengan pesanan online yang sudah dibayar pelanggan menetapkan RPO **1 jam**. Penilaian Anda atas jadwal backup sekali sehari?

<div class="petunjuk" markdown="1">RPO adalah batas data yang boleh hilang. Dengan backup sekali sehari, berapa jam data yang bisa hilang paling banyak?</div>

</div>

<div class="misi" data-id="mg12-9" data-h="472504093" markdown="1">

Matriks Sinar Jaya menyatakan hanya citra (keuangan) dan dewi (pemilik) yang boleh membuka data keuangan. Di server ditemukan baris `/etc/group`: `keuangan:x:1003:citra,dewi,ani`. Pengguna mana yang aksesnya berlebih?

<div class="petunjuk" markdown="1">Bandingkan daftar anggota grup dengan matriks.</div>

</div>

<div class="misi" data-id="mg12-10" data-dec="0" data-h="2529152363" markdown="1">

Folder arsip berizin `754`. Agar pengguna di luar pemilik dan grup tidak bisa apa-apa, dijalankan `chmod o-rwx`. Izin akhirnya dalam oktal?

<div class="petunjuk" markdown="1">Hanya digit terakhir (lainnya) yang berubah menjadi 0.</div>

</div>

<div class="misi" data-id="mg12-11" data-pilihan="Benar: chmod 777 menyelesaikan masalah dengan cepat|Salah untuk tujuan itu: membuka folder bagi semua pengguna; berikan hak tulis hanya ke pengguna atau grup layanan|Kurang tepat: cukup chmod 776" data-h="3059268792" markdown="1">

Aplikasi kasir (berjalan sebagai pengguna `pos`) gagal menulis ke folder ekspor dengan pesan *Permission denied*. Sebuah forum menyarankan `chmod -R 777` pada folder itu. Status apa yang Anda tulis di log verifikasi?

<div class="petunjuk" markdown="1">Ingat least privilege dan bahwa layanan berjalan sebagai penggunanya sendiri. Siapa saja yang mendapat hak tulis dengan 777?</div>

</div>

<div class="misi" data-id="mg12-12" data-pilihan="Tidak ada, karena gaji.csv sudah 660|Arsip backup bisa dibaca semua pengguna sehingga isi gaji.csv bocor lewat arsip|Hanya masalah ruang disk" data-h="3452449042" markdown="1">

Setelah perbaikan, `gaji.csv` berizin `660`. Namun `ls -lh /srv/kasus/backup` menunjukkan `-rw-r--r-- 1 root root 4.9G Dec 16 23:14 backup-2026-12-16.tar.gz`. Risiko sisa apa yang harus Anda tulis?

<div class="petunjuk" markdown="1">Apa isi arsip backup itu, dan siapa yang bisa membacanya menurut set lainnya?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">12.6</span> Menyiapkan laporan, video, dan penilaian diri <span class="sub-progres"></span></summary>

### Susunan laporan (maksimal 6 halaman tanpa lampiran)

<figure class="gbr" markdown="1">
<img src="../assets/img/mg12/struktur-laporan.svg" alt="Lima bagian laporan AFL-3 dan jatah halamannya." loading="lazy">
<figcaption markdown="span"><b>Gambar 12.7</b> Lima bagian laporan AFL-3 dan jatah halamannya.</figcaption>
</figure>

| Bagian | Isi |
|---|---|
| 1. Analisis memori | Tabel sebelum–sesudah beban dengan tafsiran `si`/`so` dan available, simulasi FIFO/LRU, kebutuhan RAM dan pilihan biaya |
| 2. Penyimpanan, organisasi data dan backup | `lsblk`/`df`/`du`, pertumbuhan, perkiraan 12 bulan, kapan disk penuh, struktur folder, jadwal backup, bukti pemulihan |
| 3. Hak akses dan uji | Matriks peran × data, temuan, uji positif dan negatif sebelum–sesudah, hasil uji silang |
| 4. Rekomendasi | Kapasitas dan hak akses, pilihan biaya, risiko sisa |
| 5. Sumber dan log verifikasi AI | Daftar sumber terverifikasi, log jawaban AI |

Tempel keluaran perintah sebagai teks, bukan tangkapan layar yang sulit dibaca, dan potong hanya bagian yang Anda bahas. Setiap tabel diberi satu atau dua kalimat tafsiran; tabel tanpa tafsiran tidak menunjukkan analisis.

### Aturan AI untuk AFL-3

AFL-3 memakai AI level 2: AI boleh dipakai untuk memahami konsep, mencari sumber, dan menyusun kerangka laporan. Teks atau tabel buatan AI tidak boleh masuk laporan, dan AI juga tidak boleh dipakai untuk merapikan bahasa. Setiap jawaban AI yang Anda pakai harus tercatat di log verifikasi beserta cara mengujinya. Lampiran penggunaan AI tetap wajib; tulis "Tidak memakai AI" jika memang tidak memakai.

### Video (maksimal 5 menit)

Video bukan membaca laporan. Tunjukkan tiga hal secara langsung di VM: pengukuran memori saat beban (`vmstat` dengan `si`/`so` bergerak), pemulihan backup dengan `diff -r`, dan satu uji negatif yang ditolak sesudah perbaikan. Tutup dengan rekomendasi dalam bahasa pemilik usaha: apa yang dibeli, apa yang diubah, dan risiko apa yang masih ada.

### Daftar periksa sebelum mengumpulkan

- Kesimpulan kapasitas diambil dari data Anda, bukan perkiraan umum.
- Pemulihan backup benar-benar diuji.
- Semua peran diuji positif dan negatif.
- Setiap klaim teknis punya sumber terverifikasi.
- Umpan balik check-in dan uji silang sudah ditindaklanjuti.
- Lampiran AI ada.

### Nilai draf Anda sendiri

Pakai penilai rubrik berikut untuk draf Anda, atau untuk draf rekan saat sesi umpan balik. Untuk setiap kriteria, pilih jenjang dan tulis bukti yang mendukung pilihan itu, misalnya "tabel uji bagian 3 belum memuat uji positif untuk peran gudang".

<div class="w" data-widget="rubric" data-task="afl-3" data-src="../../assets/data/rubrik.json"></div>

<div class="misi" data-id="mg12-13" data-pilihan="Klaim “izin sudah aman”|Uji positif dan negatif, sebelum dan sesudah perbaikan, ditambah hasil uji silang|Tangkapan layar ls -l saja" data-h="1941284147" markdown="1">

Bukti proteksi data yang paling kuat untuk AFL-3?

<div class="petunjuk" markdown="1">Lihat deskriptor jenjang B kriteria Kajian proteksi data: apa yang harus diuji, dan kapan?</div>

</div>

<div class="misi" data-id="mg12-14" data-pilihan="Jawaban AI dipakai karena terdengar meyakinkan|Jawaban AI dicek dengan man page dan hasil perintah, lalu dicatat|AI tidak boleh dipakai sama sekali" data-h="1517490088" markdown="1">

Literasi digital yang dinilai di AFL-3 adalah ...

<div class="petunjuk" markdown="1">AFL-3 memakai AI level 2: AI boleh dipakai, dengan syarat tertentu. Syarat apa yang dinilai?</div>

</div>

<div class="misi" data-id="mg12-15" data-goal="rubric-done" markdown="1">

Isi penilaian diri atau rekan: setiap kriteria punya jenjang dan komentar bukti (minimal 5 kata).

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- AFL-3 menjawab empat pertanyaan pemilik: memori saat sibuk, kapasitas penyimpanan setahun, kemampuan pulih dari backup, dan siapa bisa membuka apa.
- Analisis kapasitas yang kuat memakai data sendiri dengan sumber perintah dan waktu ukur, menafsirkan mekanismenya, menyebut dampak bagi pelanggan, dan memberi pilihan beserta sifat biayanya.
- Kebutuhan disk menghitung data, backup, dan cadangan, serta menyebut kapan disk sekarang penuh.
- Backup dibuktikan dengan pemulihan ke folder lain dan `diff -r`; lokasinya dinilai dengan aturan 3-2-1 dan target RPO/RTO.
- Hak akses dibuktikan dengan matriks, uji positif dan negatif sebelum–sesudah, dan uji silang oleh rekan; risiko sisa tetap ditulis.
- Setiap klaim teknis bersumber terverifikasi, dan setiap jawaban AI yang dipakai tercatat beserta cara mengujinya.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Uji silang | Rekan menguji hak akses di VM Anda berdasarkan matriks, tanpa tahu izinnya |
| Lembar skenario | Daftar pengguna, peran, data dan matriks yang diberikan kepada penguji |
| Risiko sisa | Celah yang masih ada setelah perbaikan, misalnya backup yang terbuka atau akun bersama |
| Puncak terukur | Pemakaian memori tertinggi yang diukur pada jam tersibuk |
| Log verifikasi | Catatan jawaban AI atau sumber internet, pembandingnya, hasil uji, dan statusnya |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

Bab ini sudah cukup untuk kuis, aktivitas kelas dan tugas. Minggu asesmen tidak punya bacaan wajib.

- Ulangi bagian Bacaan bab 9, 10 dan 11; tidak ada bacaan baru.
- **Untuk menyusun sumber.** R2 OSTEP bab 21 "Beyond Physical Memory: Mechanisms" dan bab 22 "Beyond Physical Memory: Policies"; R6 Shotts bab 9 "Permissions", bab 15 "Storage Media" dan bab 18 "Archiving and Backup".
- **Untuk menyusun sumber.** R3 Ubuntu Server documentation: "How to back up using shell scripts" dan "User management". Man page di VM Anda: `man free`, `man vmstat`, `man df`, `man du`, `man tar`, `man chmod`, `man sudo`.
- **Opsional.** R4 Silberschatz dkk., bab 10 "Virtual Memory", bab 13 "File-System Interface" dan bab 17 "Protection".

</details>


<div class="kode-selesai" data-week="12"></div>



## Di kelas

<details class="sub kelas" markdown="1">
<summary>Uji silang: Rekan menguji hak akses Anda</summary>

<span class="lbl kind">Bagian asesmen</span> Membuktikan rekomendasi least privilege benar-benar bekerja.

1. Tukar skenario dengan rekan: rekan mencoba membuka data yang seharusnya ditolak.
2. Catat celah yang ditemukan rekan dan perbaikannya.

**Hasilnya:** Catatan uji silang (masuk laporan, dinilai di kriteria Kajian proteksi data).

</details>


## Untuk tugas

Minggu ini [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](../tugas/afl-3.md) dinilai. Yang dikumpulkan:

- Laporan PDF maks. 6 halaman (tanpa lampiran)
- Tautan video maks. 5 menit
- Log verifikasi AI dan catatan tindak lanjut check-in
