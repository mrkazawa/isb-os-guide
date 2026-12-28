# Minggu 8 · Presentasi AFL-2 dan umpan balik rekan

<span class="lbl wk">Mg 8</span> <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen proses (proses, thread, penjadwalan CPU, sinkronisasi, deadlock) pada beban kerja aplikasi kasus bisnisnya melalui perhitungan, simulasi dan eksperimen di Linux, hingga menghasilkan rekomendasi kebijakan bagi organisasi yang didukung data.">CPMK-1.2</span> [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](../tugas/afl-2.md)

<div class="hook" markdown="1">
Tidak ada materi baru minggu ini. Anda mempresentasikan rekomendasi kebijakan beban kerja seolah kepada pemilik usaha: pekerjaan apa yang didahulukan, kapan laporan dan backup berjalan, dan bagaimana stok dijaga. Pemilik usaha tidak peduli istilah; ia peduli angka dan dampaknya. Bab ini merangkai bab 5–7 menjadi satu alur analisis, memberi contoh jawaban yang kuat, dan melatih Anda menilai draf sendiri dengan rubrik AFL-2.
</div>

<figure class="ilustrasi" markdown="1">
<img src="../assets/img/mg08/sampul.svg" alt="Hari presentasi: staf TI menunjukkan data respons kasir, Dewi langsung bertanya berapa harganya" loading="lazy">
<figcaption markdown="span">Hari presentasi: staf TI menunjukkan data respons kasir, Dewi langsung bertanya berapa harganya</figcaption>
</figure>

<div class="tw" style="--c1:39.3%;--c2:45.3%;--c3:15.4%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 8.1–8.5, jalankan simulatornya dan kerjakan 16 soal kuis.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Presentasi AFL-2<br>• Umpan balik rekan memakai penilai rubrik di ebook<br>• Diskusi kelas: kebijakan beban kerja siapa yang paling meyakinkan, dan mengapa | Mengumpulkan laporan dan video AFL-2 |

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

Buka subbab satu per satu. Setiap kuis terbuka di jendela kecil; kuis berikutnya terbuka setelah yang sebelumnya selesai, dan jawaban salah memunculkan petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">8.1</span> Peta konsep Modul 2 <span class="sub-progres"></span></summary>

Modul 2 menjawab satu pertanyaan pemilik usaha: **"Mengapa kasir lambat dan stok tidak cocok, dan apa yang harus diubah?"** Setiap bab menyumbang sebagian jawabannya.

| Bab | Konsep | Pertanyaan bisnis | Bukti di laporan | Alat |
|---|---|---|---|---|
| 5 | Proses, thread, status, sinyal, layanan | Proses apa yang melayani pelanggan, dan apa yang di belakang layar? | Bagian 1: peta proses dan thread | `ps -eLf`, `pstree -p`, `top -H`, `systemctl status` |
| 6 | Metrik, FCFS, SJF, RR, Priority | Aturan antre mana yang paling cepat melayani pelanggan, dan berapa harganya? | Bagian 2: tabel hitungan dan Gantt chart | Hitung tangan, simulator, `scheduler.py` |
| 6 | Nice, EEVDF/CFS | Bagaimana kebijakan itu diterapkan di server? | Bagian 2: tabel `time` dengan dan tanpa `nice` | `nice`, `renice`, `taskset`, `time` |
| 6–7 | Race condition, critical section, kunci | Kapan stok bisa rusak, dan berapa harga mencegahnya? | Bagian 3: uji race tanpa dan dengan kunci | `kasir.sh`, `kasir-flock.sh`, `flock` |
| 7 | Deadlock, syarat Coffman, graf | Bisakah transaksi saling menunggu selamanya, dan bagaimana mencegahnya? | Bagian 3: graf sebelum dan sesudah pencegahan | Simulator deadlock |
| 5–7 | Semua | Apa yang harus diubah, dengan harga apa, dan kapan saran ini tidak berlaku? | Bagian 4: rekomendasi | Semua data di atas |

### Satu alur, bukan potongan terpisah

Laporan yang baik terasa seperti satu cerita. Peta proses menghasilkan dua hal: **job mix** (pekerjaan yang berebut CPU) dan **data bersama** (yang disentuh beberapa pekerjaan). Keduanya diuji di jalur masing-masing, dan rekomendasi di akhir merujuk kembali ke angka-angkanya.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg08/alur-modul2.svg" alt="Dua jalur analisis Modul 2 yang berawal dari peta proses dan bermuara pada rekomendasi." loading="lazy">
<figcaption markdown="span"><b>Gambar 8.1</b> Dua jalur analisis Modul 2 yang berawal dari peta proses dan bermuara pada rekomendasi.</figcaption>
</figure>

### Hubungan dengan rubrik

Kriteria pertama (analisis penjadwalan, CPL 3.2, 50%) menilai ketepatan hitungan dan kecocokannya dengan simulator dan Linux. Jenjang A menjelaskan **penyebab** perbedaan teori, simulator dan Linux. Kriteria kedua (kajian konkurensi dan kebijakan, CPL 3.3, 50%) menilai apakah masalah dibuktikan dengan uji, solusi diuji ulang, dan rekomendasi didukung data, trade-off dan dampak. Jenjang A membandingkan alternatif dan menyatakan **batasan** rekomendasi.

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

Contoh ini memakai Sinar Jaya dan job mix simulator. Tirulah susunannya, bukan angkanya.

### Data penjadwalan

Job mix jam 17.00: Kasir-1 (datang 0, durasi 2), Laporan (0, 6), Kasir-2 (1, 2), Backup (2, 4), Kasir-3 (5, 1); prioritas kasir 1, laporan 3, backup 4. Opsi kelima: FCFS, tetapi laporan dan backup baru dimulai setelah transaksi kasir jam sibuk selesai (di model: laporan datang 6, backup datang 12).

| Opsi | Respons kasir | Harga yang dibayar |
|---|---|---|
| FCFS (keadaan sekarang) | 5,3 | Kasir-3 menunggu 9 satuan di belakang laporan |
| SJF | 1,3 | Laporan menunggu 9; SO harus tahu durasi di muka |
| Priority (non-preemptif) | 2,0 | Backup menunggu 9; risiko starvation di hari ramai |
| RR quantum 1 | 1,0 | 13 pergantian konteks; laporan baru selesai di 15 |
| FCFS + laporan dan backup digeser | 0,3 | Laporan selesai di 12, bukan 8; backup selesai di 16, bukan 14 |

<figure class="gbr" markdown="1">
<img src="../assets/img/mg08/opsi-respons.svg" alt="Respons kasir pada lima opsi. Menggeser laporan dan backup memberi respons terpendek tanpa mengganti algoritme." loading="lazy">
<figcaption markdown="span"><b>Gambar 8.2</b> Respons kasir pada lima opsi. Menggeser laporan dan backup memberi respons terpendek tanpa mengganti algoritme.</figcaption>
</figure>

Angka di tabel diperiksa dengan simulator; hitungan tangan dan Gantt chart ada di lampiran.

### Data Linux

Server kelas 4 CPU, rata-rata `real` transaksi dari tiga percobaan: sendirian 2,01 s; dengan laporan nice 0 di satu CPU 4,09 s; dengan laporan nice 19 di satu CPU 2,05 s; dengan laporan nice 0 tanpa `taskset` 2,02 s.

Penjelasan: tanpa `taskset`, laporan dan transaksi mendapat CPU masing-masing sehingga nice tidak terlihat. Teori bobot memperkirakan 4,02 s (berbagi 50%) dan 2,04 s (98,6%); hasil ukur sedikit lebih besar karena pergantian konteks dan proses lain. Simulator memakai satuan abstrak dan pergantian gratis, jadi hanya urutannya yang sebanding dengan Linux.

### Data konkurensi

Uji race (stok awal 5000, dua kasir × 1000 penjualan, 5 percobaan): rata-rata 408,8 penjualan hilang (20,4%). Dengan `flock`: 0 hilang di kelima percobaan; waktu naik dari 4,20 s menjadi 6,94 s untuk 2000 penjualan (+65,2%, sekitar 1,4 md per penjualan). Simulator deadlock: tanpa aturan urutan, T1 (Stok → Pesanan) dan T2 (Pesanan → Stok) membentuk siklus; dengan aturan, keduanya selesai.

### Rekomendasi

**R1. Jalankan laporan harian dan backup setelah jam sibuk kasir** (timer systemd pukul 21.00, bukan 17.00).
*Data:* pada model, respons kasir turun dari 5,3 menjadi 0,3 satuan waktu, terbaik dari lima opsi. *Trade-off:* laporan selesai lebih lambat (di toko, laporan diterima pukul 21.30, bukan 17.30). *Dampak:* pelanggan sore tidak antre lebih lama karena laporan. *Batas:* tidak berlaku pada hari tutup buku, ketika laporan dibutuhkan sebelum toko tutup; pakai R2.

**R2. Bila laporan harus berjalan di jam buka, beri bobot CPU terendah** (`nice -n 19` seperti pada uji ini; bila kasir dan laporan berjalan sebagai layanan systemd, `CPUWeight` kecil pada layanan laporan, karena nice tidak berlaku antarlayanan).
*Data:* saat CPU penuh, waktu transaksi turun dari 4,09 s menjadi 2,05 s (sendirian 2,01 s). *Trade-off:* laporan lebih lambat selama ada transaksi. *Dampak:* kasir hampir tidak merasakan laporan. *Batas:* tidak membantu bila yang lambat adalah disk (backup), dan tidak terlihat bila masih ada CPU yang menganggur.

**R3. Semua program yang mengubah stok wajib memakai kunci yang sama** (di database: `UPDATE ... SET stok = stok - 1` dengan syarat stok masih ada; di skrip: `flock` pada `stok.lock`).
*Data:* tanpa kunci 20,4% penjualan hilang dari catatan stok; dengan kunci 0%. *Trade-off:* sekitar 1,4 md tambahan per penjualan. *Dampak:* selisih stock opname tidak lagi berasal dari sistem, dan barang habis tidak terjual. *Batas:* `flock` bersifat sukarela; skrip gudang lama tanpa kunci tetap bisa merusak stok dan harus diganti.

**R4. Tetapkan urutan penguncian Stok → Pesanan → Pembayaran, dan aplikasi mengulang otomatis bila database melaporkan deadlock.**
*Data:* dengan aturan urutan, siklus tidak terbentuk di simulator. *Trade-off:* transaksi pembatalan pesanan harus diubah. *Dampak:* kasir tidak lagi melihat transaksi gagal di jam sibuk. *Batas:* tidak bisa diterapkan pada modul vendor yang kodenya tertutup; di sana hanya deteksi database dan pengulangan yang tersisa.

### Mengapa contoh ini kuat

Lima opsi dibandingkan dalam satu tabel, bukan hanya satu pilihan. Setiap rekomendasi memuat empat unsur:

<figure class="gbr" markdown="1">
<img src="../assets/img/mg08/rekomendasi-anatomi.svg" alt="Empat unsur rekomendasi, dengan contoh lemah dan contoh kuat dari R1." loading="lazy">
<figcaption markdown="span"><b>Gambar 8.3</b> Empat unsur rekomendasi, dengan contoh lemah dan contoh kuat dari R1.</figcaption>
</figure>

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

Periksa draf Anda terhadap kesalahan umum berikut.

| Kesalahan | Mengapa salah | Perbaikan |
|---|---|---|
| Memakai job mix contoh, bukan job mix kasus | Rubrik jenjang D | Turunkan job mix dari peta proses kasus Anda |
| Hitungan tanpa Gantt chart | Penilai tidak bisa memeriksa langkah Anda | Gantt chart untuk setiap algoritme |
| Waktu respons disamakan dengan waktu tunggu pada RR | Pada RR keduanya berbeda karena pekerjaan disela | Respons = mulai pertama − datang |
| Aturan seri tidak disebut | Hasil bisa berbeda dengan simulator | Tulis aturan seri yang Anda pakai |
| Eksperimen `nice` di server 4 CPU tanpa `taskset`, lalu menyimpulkan "nice tidak berguna" | CPU tidak penuh, jadi tidak ada yang berebut | Paksa ke satu CPU, atau jalankan beban sebanyak jumlah CPU |
| Hanya satu kali percobaan | Hasil Linux bervariasi | Minimal 3 percobaan dan rata-rata |
| Membandingkan detik Linux langsung dengan satuan simulator | Satuannya berbeda | Bandingkan urutan dan perbandingan, lalu jelaskan |
| Uji race tanpa stok awal dan stok seharusnya | Penjualan hilang tidak bisa dihitung | Tulis stok awal, seharusnya, dan hasil tiap percobaan |
| Kunci diuji, tetapi waktunya tidak diukur | Trade-off tidak terbukti | Tabel sebelum-sesudah: stok akhir **dan** waktu |
| Rekomendasi "pakai SJF" untuk Linux | Linux tidak menyediakan SJF untuk proses biasa | Terjemahkan menjadi jadwal, nice, atau kunci |
| Keluaran yang tidak dijalankan sendiri | Dianggap pemalsuan | Semua keluaran dari server yang Anda pakai |

<figure class="gbr" markdown="1">
<img src="../assets/img/mg08/graf-panah.svg" alt="Kesalahan lain: graf deadlock tanpa arah panah. Bedakan panah &quot;dipegang&quot; dan &quot;meminta&quot; agar siklusnya terbaca." loading="lazy">
<figcaption markdown="span"><b>Gambar 8.4</b> Kesalahan lain: graf deadlock tanpa arah panah. Bedakan panah "dipegang" dan "meminta" agar siklusnya terbaca.</figcaption>
</figure>

Yang paling sering menurunkan nilai kriteria kedua adalah rekomendasi tanpa batasan. Tambahkan kalimat "Saran ini tidak berlaku bila ..." di setiap rekomendasi.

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

Misi berikut mencampur semua topik Modul 2. Coba kerjakan tanpa membuka bab sebelumnya.

Job mix klinik pagi (satuan waktu bebas), aturan seri: urutan tabel.

| Pekerjaan | Datang | Durasi |
|---|---|---|
| Daftar-1 | 0 | 1 |
| Rekap BPJS | 0 | 5 |
| Daftar-2 | 1 | 1 |

FCFS: Daftar-1 0–1, Rekap 1–6, Daftar-2 6–7.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg08/gantt-klinik.svg" alt="Gantt chart FCFS klinik pagi. Segitiga menandai waktu datang." loading="lazy">
<figcaption markdown="span"><b>Gambar 8.5</b> Gantt chart FCFS klinik pagi. Segitiga menandai waktu datang.</figcaption>
</figure>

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

Ikuti susunan dan alokasi halaman di brief AFL-2. Gantt chart lengkap dan keluaran panjang boleh masuk lampiran, asal dirujuk.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg08/laporan-halaman.svg" alt="Alokasi halaman laporan AFL-2. Analisis penjadwalan paling panjang karena memuat hitungan, simulator dan eksperimen." loading="lazy">
<figcaption markdown="span"><b>Gambar 8.6</b> Alokasi halaman laporan AFL-2. Analisis penjadwalan paling panjang karena memuat hitungan, simulator dan eksperimen.</figcaption>
</figure>

Sebelum mengumpulkan, tulis catatan tindak lanjut umpan balik check-in minggu 7 (maks. 1 halaman): umpan balik yang diterima, apa yang diubah, dan di halaman berapa.

### Video (maks. 5 menit)

Video ditujukan kepada pemilik usaha, bukan dosen. Susunan yang efektif:

| Menit | Isi |
|---|---|
| 0–1 | Masalah: apa yang dikeluhkan pemilik, dan proses mana yang terlibat |
| 1–3 | Data utama: satu tabel penjadwalan, satu tabel uji race/kunci |
| 3–4,5 | Rekomendasi: dua atau tiga kebijakan dengan trade-off dan dampaknya |
| 4,5–5 | Batasan: kapan saran ini tidak berlaku |

Pakai suara dan rekaman layar sendiri. Tampilkan angka, bukan paragraf.

### Presentasi di kelas

Siapkan jawaban berangka untuk tiga pertanyaan yang hampir pasti muncul: "Mengapa hitungan Anda berbeda dengan hasil Linux?", "Berapa harga rekomendasi ini bagi pelanggan?", dan "Kapan rekomendasi ini tidak berlaku?".

### Nilai draf Anda sendiri

Nilai draf Anda atau rekan dengan rubrik di bawah: untuk setiap kriteria, pilih jenjang dan tunjuk buktinya di laporan (halaman, tabel, atau angka).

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

Bab ini sudah cukup untuk kuis, aktivitas kelas dan tugas. Minggu asesmen tidak punya bacaan wajib.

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
