# Minggu 8 · Presentasi AFL-2 dan umpan balik rekan

<span class="lbl wk">Mg 8</span> <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen proses (proses, thread, penjadwalan CPU, sinkronisasi, deadlock) pada beban kerja aplikasi kasus bisnisnya melalui perhitungan, simulasi dan eksperimen di Linux, hingga menghasilkan rekomendasi kebijakan bagi organisasi yang didukung data.">CPMK-1.2</span> [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](../tugas/afl-2.md)

<div class="hook" markdown="1">
Tidak ada materi baru minggu ini. Anda mempresentasikan rekomendasi kebijakan beban kerja seolah kepada pemilik usaha: pekerjaan apa yang didahulukan, kapan laporan dan backup berjalan, dan bagaimana stok dijaga. Pemilik usaha tidak peduli istilah; ia peduli angka dan dampaknya. Bab ini merangkai bab 5–7 menjadi satu alur analisis, memberi contoh jawaban yang kuat, dan melatih Anda menilai draf sendiri dengan rubrik AFL-2.
</div>

<div class="tw" style="--c1:38.9%;--c2:45.6%;--c3:15.6%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 8.1–8.5, jalankan simulatornya dan selesaikan 16 misi.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Presentasi AFL-2<br>• Umpan balik rekan memakai penilai rubrik di ebook<br>• Diskusi kelas: kebijakan beban kerja siapa yang paling meyakinkan, dan mengapa | Mengumpulkan laporan dan video AFL-2 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menghubungkan konsep proses, thread, penjadwalan, sinkronisasi dan deadlock dengan pertanyaan bisnis dan bagian laporan AFL-2.
- Menyusun rekomendasi kebijakan beban kerja yang memuat data, trade-off, dampak pada layanan, dan batasan.
- Mengenali kesalahan umum pada hitungan, eksperimen dan rekomendasi, lalu memperbaikinya.
- Menilai draf sendiri atau rekan dengan rubrik AFL-2.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Misi terbuka berurutan; jawaban salah membuka petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">8.1</span> Peta konsep Modul 2 <span class="sub-progres"></span></summary>

Modul 2 menjawab satu pertanyaan besar dari pemilik usaha: **"Mengapa kasir lambat dan stok tidak cocok, dan apa yang harus diubah?"** Setiap bab menyumbang satu bagian jawabannya.

| Bab | Konsep | Pertanyaan bisnis | Bukti di laporan | Alat |
|---|---|---|---|---|
| 5 | Proses, thread, status, sinyal, layanan | Proses apa yang melayani pelanggan, dan apa yang bekerja di belakang layar? | Bagian 1: peta proses dan thread | `ps -eLf`, `pstree -p`, `top -H`, `systemctl status` |
| 6 | Metrik, FCFS, SJF, RR, Priority | Aturan antre mana yang membuat pelanggan cepat dilayani, dan berapa harganya? | Bagian 2: tabel hitungan dan Gantt chart | Hitung tangan, simulator ebook, `scheduler.py` OSTEP |
| 6 | Nice, EEVDF/CFS | Bagaimana kebijakan itu diterapkan di server? | Bagian 2: tabel `time` dengan dan tanpa `nice` | `nice`, `renice`, `taskset`, `time` |
| 6–7 | Race condition, critical section, kunci | Kapan stok bisa rusak, dan berapa harga mencegahnya? | Bagian 3: uji race tanpa dan dengan kunci | `kasir.sh`, `kasir-flock.sh`, `flock` |
| 7 | Deadlock, syarat Coffman, graf | Bisakah transaksi saling menunggu selamanya, dan bagaimana mencegahnya? | Bagian 3: graf sebelum dan sesudah pencegahan | Simulator deadlock, gambar graf |
| 5–7 | Semua | Apa yang harus diubah, dengan harga apa, dan kapan saran ini tidak berlaku? | Bagian 4: rekomendasi | Semua data di atas |

### Satu alur, bukan potongan terpisah

Laporan yang baik terasa seperti satu cerita. Peta proses (bab 5) menentukan **job mix**: pekerjaan pelanggan mana dan pekerjaan latar mana yang berebut CPU. Job mix itu dihitung dengan empat algoritme, dicocokkan dengan simulator, lalu diuji di Linux (bab 6). Peta proses juga menunjukkan **data bersama** yang disentuh beberapa pekerjaan; data itu diuji race dan diberi kunci (bab 6–7). Begitu satu transaksi memegang lebih dari satu kunci, risiko deadlock dianalisis (bab 7). Rekomendasi di akhir harus merujuk kembali ke angka-angka itu.

### Hubungan dengan rubrik

Kriteria pertama (analisis penjadwalan, CPL 3.2, 50%) menilai ketepatan hitungan dan kecocokannya dengan simulator dan Linux. Jenjang A menuntut penjelasan **penyebab** perbedaan antara teori, simulator dan Linux. Kriteria kedua (kajian konkurensi dan kebijakan, CPL 3.3, 50%) menilai apakah masalah dibuktikan dengan uji, solusinya diuji ulang, dan rekomendasinya didukung data dengan trade-off dan dampak. Jenjang A menuntut alternatif dibandingkan dan **batasan** rekomendasi dinyatakan.

<div class="misi" data-id="mg08-1" data-pilihan="1. Peta proses dan thread|2. Analisis penjadwalan|3. Uji race dan analisis deadlock|4. Rekomendasi kebijakan" data-h="526232840" markdown="1">

Tabel waktu `time` untuk `transaksi.sh` dengan dan tanpa `nice -n 19 ./laporan.sh` masuk ke bagian laporan yang mana?

<div class="petunjuk" markdown="1">Eksperimen nice adalah bagian dari analisis penjadwalan: hitung, simulator, Linux.</div>

</div>

<div class="misi" data-id="mg08-2" data-pilihan="Banyaknya algoritme yang disebut|Bukti uji, solusi yang diuji ulang, trade-off, dampak, dan batasan|Panjang laporan" data-h="2561340969" markdown="1">

Kriteria kedua AFL-2 (kajian konkurensi dan kebijakan) terutama menilai ...

<div class="petunjuk" markdown="1">Baca jenjang B dan A kriteria kedua di rubrik.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">8.2</span> Contoh jawaban kuat: rekomendasi untuk Sinar Jaya <span class="sub-progres"></span></summary>

Contoh ini memakai Sinar Jaya dan job mix simulator, bukan kasus Anda. Tirulah susunannya, bukan angkanya.

### Data penjadwalan

Job mix jam 17.00: Kasir-1 (datang 0, durasi 2), Laporan (0, 6), Kasir-2 (1, 2), Backup (2, 4), Kasir-3 (5, 1); prioritas kasir 1, laporan 3, backup 4. Selain empat algoritme, dicoba satu kebijakan jadwal: laporan dan backup tidak dimulai sebelum transaksi kasir pada jam sibuk selesai (di model: laporan datang 6, backup datang 12), dengan FCFS.

| Opsi | Respons kasir | Harga yang dibayar |
|---|---|---|
| FCFS (keadaan sekarang) | 5,3 | Kasir-3 menunggu 9 satuan di belakang laporan |
| SJF | 1,3 | Laporan menunggu 9; SO harus tahu durasi di muka |
| Priority (non-preemptif) | 2,0 | Backup menunggu 9; risiko starvation di hari ramai |
| RR quantum 1 | 1,0 | 13 pergantian konteks; laporan baru selesai di 15 |
| FCFS + laporan dan backup digeser | 0,3 | Laporan selesai di 12, bukan 8; backup selesai di 16, bukan 14 |

Angka di tabel diperiksa dengan simulator. Hitungan tangan FCFS, SJF dan RR quantum 2 ada di lampiran beserta Gantt chart.

### Data Linux

Eksperimen di server kelas 4 CPU, tiga percobaan, rata-rata waktu `real` transaksi: sendirian 2,01 s; bersama laporan nice 0 di satu CPU 4,09 s; bersama laporan nice 19 di satu CPU 2,05 s; bersama laporan nice 0 tanpa dipaksa satu CPU 2,02 s.

Penjelasan perbedaan: tanpa `taskset`, laporan dan transaksi mendapat CPU masing-masing sehingga nice tidak terlihat. Teori bobot memperkirakan 4,02 s (berbagi 50%) dan 2,04 s (transaksi mendapat 98,6%); hasil ukur sedikit lebih besar karena pergantian konteks dan proses lain di server. Simulator memakai satuan abstrak dan menganggap pergantian gratis, sehingga hanya urutannya yang bisa dibandingkan dengan Linux, bukan angkanya.

### Data konkurensi

Uji race (stok awal 5000, dua kasir × 1000 penjualan, 5 percobaan): rata-rata 408,8 penjualan hilang (20,4%). Dengan `flock`: 0 hilang di kelima percobaan; waktu naik dari 4,20 s menjadi 6,94 s untuk 2000 penjualan (+65,2%, sekitar 1,4 md per penjualan). Simulator deadlock: tanpa aturan urutan, T1 (Stok → Pesanan) dan T2 (Pesanan → Stok) membentuk siklus; dengan aturan Stok → Pesanan, keduanya selesai.

### Rekomendasi

**R1. Jalankan laporan harian dan backup setelah jam sibuk kasir** (timer systemd pukul 21.00, bukan 17.00).
*Data:* pada model, respons kasir turun dari 5,3 menjadi 0,3 satuan waktu; ini opsi terbaik dari lima yang dibandingkan. *Trade-off:* laporan selesai lebih lambat (di model 4 satuan setelah keadaan sekarang; di toko, pemilik menerima laporan pukul 21.30, bukan 17.30). *Dampak:* pelanggan sore tidak antre lebih lama karena laporan. *Batas:* tidak berlaku pada hari tutup buku, ketika pemilik butuh laporan sebelum toko tutup; untuk hari itu pakai R2.

**R2. Bila laporan harus berjalan di jam buka, jalankan dengan `nice -n 19`.**
*Data:* saat CPU penuh, waktu transaksi turun dari 4,09 s menjadi 2,05 s (hampir sama dengan sendirian, 2,01 s). *Trade-off:* laporan berjalan lebih lambat selama ada transaksi. *Dampak:* kasir hampir tidak merasakan laporan. *Batas:* tidak membantu bila yang lambat adalah disk (backup), dan tidak terlihat bila masih ada CPU yang menganggur.

**R3. Semua program yang mengubah stok wajib memakai kunci yang sama** (di database: `UPDATE ... SET stok = stok - 1` dengan syarat stok masih ada; di skrip: `flock` pada `stok.lock`).
*Data:* tanpa kunci 20,4% penjualan hilang dari catatan stok; dengan kunci 0%. *Trade-off:* sekitar 1,4 md tambahan per penjualan. *Dampak:* selisih stock opname tidak lagi berasal dari sistem, dan toko tidak menjual barang yang sudah habis. *Batas:* `flock` bersifat sukarela; skrip gudang lama yang tidak memakai kunci tetap bisa merusak stok, jadi skrip itu harus diganti.

**R4. Tetapkan urutan penguncian Stok → Pesanan → Pembayaran, dan aplikasi mengulang otomatis bila database melaporkan deadlock.**
*Data:* dengan aturan urutan, siklus tidak terbentuk di simulator. *Trade-off:* pengembang harus mengubah urutan di transaksi pembatalan pesanan. *Dampak:* kasir tidak lagi melihat transaksi gagal di jam sibuk. *Batas:* tidak bisa diterapkan pada modul dari vendor yang kodenya tertutup; untuk modul itu yang tersisa hanyalah deteksi database dan pengulangan.

### Mengapa contoh ini kuat

| Ciri | Rekomendasi lemah | Rekomendasi kuat (contoh di atas) |
|---|---|---|
| Data | "Kasir jadi lebih cepat" | "Respons kasir 5,3 → 0,3 satuan waktu" |
| Alternatif | Hanya satu pilihan | Lima opsi dibandingkan dalam satu tabel |
| Trade-off | Tidak disebut | "Laporan diterima 21.30, bukan 17.30" |
| Dampak | Istilah teknis | Akibat bagi pelanggan, kasir dan pemilik |
| Batas | Tidak ada | "Tidak berlaku pada hari tutup buku" |

<div class="misi" data-id="mg08-3" data-dec="0" data-h="822911587" markdown="1">

Pada opsi "FCFS + laporan dan backup digeser", laporan selesai pada waktu 12. Pada FCFS keadaan sekarang, laporan selesai pada waktu 8. Berapa satuan waktu laporan selesai lebih lambat?

<div class="petunjuk" markdown="1">Bandingkan kolom selesai laporan pada dua Gantt chart.</div>

</div>

<div class="misi" data-id="mg08-4" data-pilihan="“SJF adalah algoritme terbaik.”|“Kami menyarankan memakai prioritas.”|“Jika laporan dipindah ke pukul 21.00, respons kasir turun dari 5,3 ke 0,3 satuan waktu; laporan diterima 4 jam lebih lambat.”" data-h="3278771486" markdown="1">

Rekomendasi mana yang paling meyakinkan bagi pemilik usaha?

<div class="petunjuk" markdown="1">Rubrik meminta data, trade-off, dan dampak pada layanan.</div>

</div>

<div class="misi" data-id="mg08-5" data-pilihan="“Waktu transaksi turun dari 4,09 s menjadi 2,05 s.”|“Tidak membantu bila yang lambat adalah disk, dan tidak terlihat bila masih ada CPU menganggur.”|“Laporan berjalan lebih lambat selama ada transaksi.”" data-h="2326622508" markdown="1">

Pada R2, kalimat mana yang merupakan **batasan** rekomendasi (syarat jenjang A kriteria kedua)?

<div class="petunjuk" markdown="1">Batasan menjawab "kapan saran ini tidak berlaku".</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">8.3</span> Kesalahan yang sering muncul <span class="sub-progres"></span></summary>

Daftar ini disusun dari pola kesalahan yang umum pada laporan analisis penjadwalan dan konkurensi. Periksa draf Anda satu per satu.

| Kesalahan | Mengapa salah | Perbaikan |
|---|---|---|
| Memakai job mix contoh, bukan job mix kasus | Rubrik jenjang D: "tidak memakai job mix kasus" | Turunkan job mix dari peta proses kasus Anda |
| Hitungan tanpa Gantt chart | Penilai tidak bisa memeriksa langkah Anda | Gantt chart untuk setiap algoritme |
| Waktu respons disamakan dengan waktu tunggu pada RR | Pada RR keduanya berbeda karena pekerjaan disela | Respons = mulai pertama − datang |
| Aturan seri (dua pekerjaan datang bersamaan) tidak disebut | Hasil bisa berbeda dengan simulator | Tulis aturan seri yang Anda pakai |
| Eksperimen `nice` di server 4 CPU tanpa `taskset`, lalu menyimpulkan "nice tidak berguna" | CPU tidak penuh, jadi tidak ada yang berebut | Paksa ke satu CPU, atau jalankan beban sebanyak jumlah CPU |
| Hanya satu kali percobaan | Hasil Linux bervariasi | Minimal 3 percobaan dan rata-rata |
| Membandingkan detik Linux langsung dengan satuan simulator | Satuannya berbeda | Bandingkan urutan dan perbandingan, lalu jelaskan |
| Uji race tanpa stok awal dan stok seharusnya | Pembaca tidak bisa menghitung penjualan hilang | Tulis stok awal, seharusnya, dan hasil setiap percobaan |
| Kunci diuji, tetapi waktunya tidak diukur | Trade-off tidak terbukti | Tabel sebelum-sesudah: stok akhir **dan** waktu |
| Graf deadlock tanpa arah panah | Siklus tidak bisa dibaca | Bedakan panah "dipegang" dan "meminta" |
| Rekomendasi "pakai SJF" untuk Linux | Linux tidak menyediakan pilihan SJF untuk proses biasa | Terjemahkan menjadi kebijakan yang bisa diterapkan: jadwal, nice, kunci |
| Angka atau keluaran yang tidak dijalankan sendiri | Dianggap pemalsuan menurut aturan AI | Semua keluaran dari server yang benar-benar Anda pakai |

Kesalahan yang paling sering menurunkan nilai kriteria kedua adalah rekomendasi tanpa batasan. Biasakan menambah satu kalimat "Saran ini tidak berlaku bila ..." di setiap rekomendasi.

<div class="misi" data-id="mg08-6" data-pilihan="Kesimpulannya benar; nice memang tidak berguna di server modern|CPU tidak penuh, jadi tidak ada persaingan; ulangi dengan taskset ke satu CPU atau beban sebanyak jumlah CPU|Eksperimen harus memakai nice −20, bukan 19" data-h="3599621467" markdown="1">

Seorang mahasiswa menjalankan laporan dengan nice 0 dan nice 19 di server 4 CPU tanpa `taskset`. Waktu transaksi sama (2,02 s dan 2,01 s), lalu ia menulis "nice tidak berpengaruh". Apa umpan balik yang tepat?

<div class="petunjuk" markdown="1">Lihat kondisi D pada eksperimen bab 6.</div>

</div>

<div class="misi" data-id="mg08-7" data-pilihan="Hitungan sempurna; simulator dan Linux pasti selalu sama|Beda hitungan dan Linux dijelaskan penyebabnya|Eksperimen cukup dijalankan sekali" data-h="2537505602" markdown="1">

Analisis penjadwalan jenjang A ditandai oleh ...

<div class="petunjuk" markdown="1">Baca jenjang A kriteria pertama di rubrik.</div>

</div>

<div class="misi" data-id="mg08-8" data-pilihan="Benar, untuk Round Robin respons sama dengan tunggu|Salah; untuk RR, respons = mulai pertama − datang, jadi respons Backup 4, bukan 7|Salah; respons selalu nol pada RR" data-h="2357578056" markdown="1">

Pada tabel RR quantum 2, seorang mahasiswa mengisi kolom respons dengan angka kolom tunggu. Untuk Kasir-2 (datang 1, mulai pertama 4, selesai 6) keduanya kebetulan 3, tetapi untuk Backup (datang 2, mulai pertama 6, tunggu 7) ia menulis respons 7. Apakah cara itu benar?

<div class="petunjuk" markdown="1">Backup mulai pertama pada 6 dan datang pada 2.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">8.4</span> Latihan terpadu <span class="sub-progres"></span></summary>

Misi berikut mencampur semua topik Modul 2. Kerjakan tanpa membuka bab sebelumnya dulu; buka hanya bila petunjuk muncul.

Job mix klinik pagi (satuan waktu bebas), aturan seri: urutan tabel.

| Pekerjaan | Datang | Durasi |
|---|---|---|
| Daftar-1 | 0 | 1 |
| Rekap BPJS | 0 | 5 |
| Daftar-2 | 1 | 1 |

Dengan FCFS: Daftar-1 berjalan 0–1, Rekap 1–6, Daftar-2 6–7.

<div class="misi" data-id="mg08-9" data-dec="1" data-h="723391356" markdown="1">

Dengan FCFS, berapa rata-rata waktu respons **pendaftaran** (Daftar-1 dan Daftar-2)?

<div class="petunjuk" markdown="1">Respons Daftar-1 = 0 − 0; Daftar-2 = 6 − 1.</div>

</div>

<div class="misi" data-id="mg08-10" data-dec="2" data-h="2073679256" markdown="1">

Dengan **SJF** non-preemptif, berapa rata-rata waktu tunggu **ketiga** pekerjaan? Tulis 2 desimal.

<div class="petunjuk" markdown="1">Pada waktu 1, yang siap adalah Rekap (5) dan Daftar-2 (1). Susun Gantt-nya: Daftar-1 0–1, Daftar-2 1–2, Rekap 2–7.</div>

</div>

<div class="misi" data-id="mg08-11" data-h="1666483873" markdown="1">

Laporan yang dijalankan dengan `nice -n 19` sedang memakai CPU. Apa isi kolom STAT-nya di `ps` (tanpa huruf tambahan lain)?

<div class="petunjuk" markdown="1">Huruf status untuk berjalan, ditambah huruf penanda prioritas rendah.</div>

</div>

<div class="misi" data-id="mg08-12" data-pilihan="Kirim kill -CONT ke laporan agar ia menyelesaikan pekerjaannya dan melepas kunci|Kirim kill -STOP ke semua kasir|Hapus berkas stok.lock" data-h="118575761" markdown="1">

Staf TI membekukan laporan dengan `kill -STOP` ketika laporan sedang memegang kunci `stok.lock`. Semua kasir macet. Tindakan yang paling aman?

<div class="petunjuk" markdown="1">Proses yang dibekukan tetap memegang kuncinya. Menghapus berkas kunci tidak melepas kunci flock dan bisa membuat dua pihak memegang kunci berbeda.</div>

</div>

<div class="misi" data-id="mg08-13" data-dec="0" data-h="2297598368" markdown="1">

Di aplikasi bimbel, pendaftaran kelas memegang kunci kuota selama 40 milidetik. Paling banyak berapa pendaftaran per detik yang bisa diproses untuk satu kelas?

<div class="petunjuk" markdown="1">1000 ÷ lama memegang kunci.</div>

</div>

<div class="misi" data-id="mg08-14" data-pilihan="Saling eksklusif|Memegang sambil menunggu|Tidak bisa direbut|Menunggu melingkar" data-h="2038474554" markdown="1">

Hotel mengatur: "transaksi yang menunggu kunci lebih dari 5 detik dibatalkan, melepas semua kuncinya, lalu diulang". Syarat deadlock mana yang dipatahkan?

<div class="petunjuk" markdown="1">Batas waktu membuat kunci yang dipegang transaksi menunggu bisa "diambil kembali" darinya.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">8.5</span> Menyiapkan laporan, video, dan presentasi <span class="sub-progres"></span></summary>

### Laporan (maks. 6 halaman)

Ikuti susunan dan alokasi halaman di brief AFL-2: peta proses dan thread (0,5 halaman), analisis penjadwalan (2), uji race dan analisis deadlock (1,5), rekomendasi dan dampaknya (1,5), sumber (0,5), ditambah lampiran penggunaan AI dan hasil pendeteksi AI. Bagian 2 adalah yang terpanjang karena memuat tabel hitungan, keluaran simulator dan tabel eksperimen. Gantt chart lengkap dan keluaran perintah yang panjang boleh dipindah ke lampiran, asal bagian utama merujuknya.

Sebelum mengumpulkan, baca kembali catatan umpan balik check-in minggu 7 dan tulis catatan tindak lanjut (maks. 1 halaman): umpan balik apa yang diterima, apa yang Anda ubah, dan di halaman berapa.

### Video (maks. 5 menit)

Video ditujukan kepada pemilik usaha, bukan kepada dosen. Susunan yang efektif:

| Menit | Isi |
|---|---|
| 0–1 | Masalah: apa yang dikeluhkan pemilik, dan proses mana yang terlibat |
| 1–3 | Data utama: satu tabel penjadwalan, satu tabel uji race/kunci |
| 3–4,5 | Rekomendasi: dua atau tiga kebijakan dengan trade-off dan dampaknya |
| 4,5–5 | Batasan: kapan saran ini tidak berlaku |

Pakai suara dan rekaman layar Anda sendiri. Tampilkan angka, bukan paragraf.

### Presentasi di kelas

Siapkan jawaban untuk tiga pertanyaan yang hampir pasti muncul: "Mengapa hitungan Anda berbeda dengan hasil Linux?", "Berapa harga rekomendasi ini bagi pelanggan?", dan "Kapan rekomendasi ini tidak berlaku?". Jika ketiganya bisa Anda jawab dengan angka dari laporan, kedua kriteria sudah tersentuh.

### Nilai draf Anda sendiri

Pakai rubrik di bawah untuk menilai draf Anda sendiri atau draf rekan. Untuk setiap kriteria, pilih jenjang dan tulis komentar yang menunjuk bukti di laporan (halaman, tabel, atau angka).

<div class="w" data-widget="rubric" data-task="afl-2" data-src="../../assets/data/rubrik.json"></div>

<div class="misi" data-id="mg08-15" data-pilihan="Menjelaskan definisi FCFS, SJF dan RR satu per satu|Masalah, data utama, rekomendasi dengan trade-off, lalu batasan|Menampilkan seluruh keluaran ps dan top" data-h="3535482619" markdown="1">

Susunan video 5 menit yang paling cocok untuk pemilik usaha?

<div class="petunjuk" markdown="1">Pemilik usaha peduli angka dan dampak, bukan definisi.</div>

</div>

<div class="misi" data-id="mg08-16" data-goal="rubric-done" markdown="1">

Isi penilaian diri atau rekan: setiap kriteria punya jenjang dan komentar bukti (minimal 5 kata).

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Modul 2 adalah satu alur: peta proses → job mix → hitung, simulator, Linux → uji race dan kunci → graf deadlock → rekomendasi.
- Kriteria pertama menilai ketepatan dan kecocokan hitungan; jenjang A menjelaskan penyebab perbedaan teori, simulator dan Linux.
- Kriteria kedua menilai bukti uji, solusi yang diuji ulang, trade-off dan dampak; jenjang A membandingkan alternatif dan menyatakan batasan.
- Rekomendasi kuat memuat empat unsur: data, trade-off, dampak pada layanan, dan batas berlakunya.
- Terjemahkan algoritme teori menjadi kebijakan yang bisa diterapkan di Linux: jadwal (cron/timer), nice, kunci, urutan penguncian, pengulangan transaksi.
- Eksperimen nice harus dijalankan saat CPU penuh, minimal tiga kali, dan selisihnya dengan teori dijelaskan.
- Laporan maks. 6 halaman dan video maks. 5 menit ditujukan kepada pemilik usaha; semua keluaran berasal dari perintah yang benar-benar Anda jalankan.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Job mix | Daftar pekerjaan kasus dengan waktu datang, durasi dan prioritas |
| Trade-off | Harga yang dibayar untuk sebuah perbaikan |
| Dampak pada layanan | Akibat kebijakan bagi pelanggan, staf dan pemilik |
| Batasan rekomendasi | Kondisi ketika rekomendasi tidak berlaku |
| Bukti uji | Hasil percobaan yang benar-benar dijalankan, dengan angka sebelum dan sesudah |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

- Baca ulang Rangkuman bab 5, 6 dan 7 ebook ini.
- R2 OSTEP (gratis), bab 7 *Scheduling: Introduction* (metrik dan perbandingan algoritme) dan bab 32 *Common Concurrency Problems* (deadlock), sebagai rujukan cepat saat menulis laporan.
- Brief dan rubrik AFL-2 di halaman tugas.

</details>


<div class="kode-selesai" data-week="8"></div>

## Di kelas

- Presentasi AFL-2
- Umpan balik rekan memakai penilai rubrik di ebook
- Diskusi kelas: kebijakan beban kerja siapa yang paling meyakinkan, dan mengapa

## Untuk tugas

Minggu ini [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](../tugas/afl-2.md) dinilai. Yang dikumpulkan:

- Laporan PDF maks. 6 halaman (tanpa lampiran)
- Tautan video maks. 5 menit
- Catatan tindak lanjut check-in (maks. 1 halaman)
