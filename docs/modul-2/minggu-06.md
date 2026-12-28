# Minggu 6 · Siapa duluan? Penjadwalan CPU dan race condition

<span class="lbl wk">Mg 6</span> <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen proses (proses, thread, penjadwalan CPU, sinkronisasi, deadlock) pada beban kerja aplikasi kasus bisnisnya melalui perhitungan, simulasi dan eksperimen di Linux, hingga menghasilkan rekomendasi kebijakan bagi organisasi yang didukung data.">CPMK-1.2</span> [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](../tugas/afl-2.md)

<div class="hook" markdown="1">
Pukul 17.00, laporan harian Sinar Jaya mulai berjalan dan kasir langsung lambat. Pemilik bertanya: "Kenapa tidak kasir dulu saja?" Staf TI menjawab bahwa laporan juga harus selesai sebelum toko tutup. Keduanya benar, dan keduanya berebut CPU yang sama. Bab ini memberi Anda alat untuk menjawab dengan angka: aturan antre mana yang membuat kasir paling cepat dilayani, berapa harga yang dibayar laporan, dan bagaimana mengatur hal itu di Linux.
</div>

<figure class="ilustrasi" markdown="1">
<img src="../assets/img/mg06/sampul.svg" alt="Pukul 17.00: transaksi kasir dan laporan harian berebut satu CPU" loading="lazy">
<figcaption markdown="span">Pukul 17.00: transaksi kasir dan laporan harian berebut satu CPU</figcaption>
</figure>

<div class="tw" style="--c1:31.8%;--c2:43.5%;--c3:24.7%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 6.1–6.7, jalankan simulatornya dan kerjakan 22 soal kuis.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 6<br>• Praktik (LK5): hitung, cocokkan dengan simulator, lalu eksperimen nice di Linux<br>• Uji race di server: dua kasir mengurangi stok yang sama | Tidak ada tugas baru: tabel hitungan, simulator dan nice dari sesi menjadi bagian 2 AFL-2 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Membedakan pekerjaan CPU-bound dan I/O-bound serta penjadwalan preemptif dan non-preemptif.
- Menghitung waktu turnaround, waktu tunggu, waktu respons dan throughput dari Gantt chart.
- Menghitung dan membandingkan FCFS, SJF, Round Robin dan Priority untuk satu job mix, termasuk pengaruh quantum.
- Menjelaskan starvation dan aging, serta cara Linux membagi CPU dengan nilai nice.
- Menjelaskan bagaimana race condition terjadi pada data stok bersama.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Setiap kuis terbuka di jendela kecil; kuis berikutnya terbuka setelah yang sebelumnya selesai, dan jawaban salah memunculkan petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">6.1</span> Pekerjaan CPU-bound, I/O-bound, dan tugas penjadwal <span class="sub-progres"></span></summary>

Di bab 5 Anda melihat bahwa proses bergantian antara memakai CPU dan menunggu I/O. Rentang waktu memakai CPU disebut **CPU burst**, rentang waktu menunggu disk, jaringan atau printer disebut **I/O burst**. Pola keduanya berbeda untuk setiap jenis pekerjaan, dan perbedaan itu menentukan siapa yang sebaiknya didahulukan.

**Pekerjaan CPU-bound** memakai CPU lama dan jarang menunggu: laporan laba bulanan, kompresi backup (`gzip`), menghitung ulang harga pokok seluruh barang. **Pekerjaan I/O-bound** memakai CPU sebentar lalu menunggu lama: transaksi kasir, pendaftaran pasien, pesanan online kafe, menyalin backup dengan `rsync`. Kebanyakan pekerjaan yang dirasakan pelanggan bersifat I/O-bound.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/burst-pola.svg" alt="Transaksi kasir memakai CPU sebentar lalu menunggu lama; laporan bulanan memakai CPU lama dan jarang menunggu." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.1</b> Transaksi kasir memakai CPU sebentar lalu menunggu lama; laporan bulanan memakai CPU lama dan jarang menunggu.</figcaption>
</figure>

### Kapan penjadwal mengambil keputusan

**Penjadwal CPU** (*CPU scheduler*) memilih proses dari antrean Siap yang mendapat CPU, pada empat saat: proses yang berjalan meminta I/O, selesai, jatah waktunya habis (interupsi timer), atau ada proses baru yang siap.

Jika penjadwal hanya mengambil keputusan saat proses meminta I/O atau selesai, penjadwalannya **non-preemptif** (*non-preemptive*): proses yang sudah berjalan tidak bisa direbut CPU-nya. Jika penjadwal boleh merebut CPU dari proses yang sedang berjalan (karena jatah waktunya habis atau ada proses yang lebih penting), penjadwalannya **preemptif** (*preemptive*).

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/preemptif.svg" alt="Teller bank tidak menyela nasabah yang sedang dilayani; IGD langsung mendahulukan pasien kritis." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.2</b> Teller bank tidak menyela nasabah yang sedang dilayani; IGD langsung mendahulukan pasien kritis.</figcaption>
</figure>

Setelah penjadwal memilih (kebijakan), **dispatcher** melakukan pergantian konteks dan menyerahkan CPU (mekanisme); waktunya disebut *dispatch latency*.

Linux, Windows dan macOS memakai penjadwalan preemptif; tanpa itu, laporan 10 menit menahan semua kasir selama 10 menit. Harganya: lebih banyak pergantian konteks, dan proses bisa disela di tengah pekerjaan, sumber *race condition* di akhir bab.

### Mengapa I/O-bound sebaiknya didahulukan

Pekerjaan I/O-bound hanya butuh CPU sebentar lalu melepasnya sendiri. Jika ia didahulukan, pelanggan cepat dilayani, printer dan disk mulai bekerja, dan CPU segera kembali ke laporan yang hampir tidak dirugikan. Jika laporan didahulukan, kasir menunggu lama untuk pekerjaan sebentar sementara printer dan disk menganggur.

<div class="misi" data-id="mg06-1" data-pilihan="Laporan laba bulanan yang menjumlahkan 200.000 baris|Kompresi berkas backup dengan gzip|Pendaftaran pasien yang sebagian besar menunggu database dan printer kartu" data-h="1569847620" markdown="1">

Di klinik pratama, pekerjaan mana yang **I/O-bound**?

<div class="petunjuk" markdown="1">I/O-bound: CPU sebentar, menunggu lama.</div>

</div>

<div class="misi" data-id="mg06-2" data-pilihan="Non-preemptif: laporan dibiarkan selesai dulu|Preemptif: penjadwal boleh merebut CPU dari laporan|Keduanya sama saja" data-h="1663993662" markdown="1">

Laporan sedang berjalan ketika transaksi kasir datang. Jenis penjadwalan mana yang memungkinkan kasir dilayani **sebelum** laporan selesai?

<div class="petunjuk" markdown="1">Mana yang boleh merebut CPU dari proses yang sedang berjalan?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">6.2</span> Ukuran kinerja: apa yang dirasakan siapa <span class="sub-progres"></span></summary>

Semua ukuran di bawah ini dihitung dari empat angka per pekerjaan: waktu **datang** (*arrival*), **durasi** (*burst*, lama memakai CPU), waktu **mulai pertama** kali mendapat CPU, dan waktu **selesai**. Satuannya bebas (misalnya detik atau milidetik); di bab ini disebut "satuan waktu".

| Ukuran | Rumus | Siapa yang merasakan |
|---|---|---|
| **Waktu turnaround** (*turnaround time*) | selesai − datang | Pemilik yang menunggu laporan jadi |
| **Waktu tunggu** (*waiting time*) | turnaround − durasi | Lama pekerjaan antre di Siap |
| **Waktu respons** (*response time*) | mulai pertama − datang | Pelanggan di depan kasir: "kapan saya mulai dilayani?" |
| **Throughput** | jumlah pekerjaan selesai ÷ lama waktu | Manajer: berapa transaksi per jam |
| **Utilisasi CPU** | waktu CPU sibuk ÷ total waktu | Staf TI: apakah server terpakai penuh |

Rumus tunggu ini berlaku karena di model bab ini pekerjaan hanya memakai CPU. Pada algoritme non-preemptif, respons sama dengan tunggu. Pada Round Robin keduanya berbeda: pekerjaan bisa cepat mulai (respons kecil) tetapi disela berkali-kali (tunggu besar).

### Contoh hitungan satu pekerjaan

Backup datang pada waktu 2, durasinya 4, mulai pertama kali pada waktu 10, dan selesai pada waktu 14.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/metrik.svg" alt="Satu pekerjaan Backup pada garis waktu: dari datang sampai mulai, lalu sampai selesai." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.3</b> Satu pekerjaan Backup pada garis waktu: dari datang sampai mulai, lalu sampai selesai.</figcaption>
</figure>

- Turnaround = 14 − 2 = 12
- Tunggu = 12 − 4 = 8
- Respons = 10 − 2 = 8

Utilisasi CPU dihitung untuk seluruh job mix: jika dalam 16 satuan waktu CPU menganggur 1 satuan, utilisasinya 15 ÷ 16 = 93,75%. Utilisasi yang selalu mendekati 100% pada jam sibuk berarti antrean Siap tidak pernah kosong dan respons pelanggan memburuk.

### Rata-rata bisa menyesatkan

Rata-rata semua pekerjaan bisa menyembunyikan hal terpenting bagi usaha: algoritme dengan rata-rata tunggu terkecil bisa membuat satu pekerjaan menunggu sangat lama. Karena itu simulator juga menampilkan **rata-rata respons kasir**, yaitu rata-rata hanya untuk pekerjaan yang namanya diawali "Kasir". Untuk kasus Anda sendiri, tentukan dulu pekerjaan mana yang dirasakan pelanggan (pendaftaran pasien, pesanan online, check-in tamu), lalu laporkan ukurannya secara terpisah.

### Ukuran yang saling bertentangan

Tidak ada aturan antre yang terbaik untuk semua ukuran. Mendahulukan pekerjaan pendek memperbaiki rata-rata tunggu tetapi merugikan pekerjaan panjang; bergiliran cepat memperbaiki respons tetapi menambah pergantian konteks. Tugas analis adalah memilih yang paling cocok dengan prioritas bisnis dan menyatakan harganya, sesuai kriteria analisis penjadwalan AFL-2.

<div class="misi" data-id="mg06-3" data-dec="0" data-h="1007465396" markdown="1">

Laporan stok sore di kafe datang pada waktu 3, durasinya 5, mulai pertama pada waktu 7, dan selesai pada waktu 12. Berapa **turnaround**-nya?

<div class="petunjuk" markdown="1">Turnaround = selesai − datang.</div>

</div>

<div class="misi" data-id="mg06-4" data-dec="0" data-h="822911587" markdown="1">

Untuk pekerjaan yang sama (datang 3, durasi 5, selesai 12), berapa **waktu tunggu**-nya?

<div class="petunjuk" markdown="1">Tunggu = turnaround − durasi.</div>

</div>

<div class="misi" data-id="mg06-5" data-dec="2" data-h="3884823465" markdown="1">

Lima pekerjaan selesai semuanya dalam 15 satuan waktu. Berapa **throughput**-nya (pekerjaan per satuan waktu)? Tulis dengan 2 desimal.

<div class="petunjuk" markdown="1">Throughput = jumlah pekerjaan ÷ lama waktu.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">6.3</span> FCFS dan SJF: menghitung dengan tangan <span class="sub-progres"></span></summary>

Seluruh bab ini memakai **job mix** (campuran pekerjaan) yang sama dengan simulator. Angka prioritas: makin kecil makin penting.

| Pekerjaan | Datang | Durasi | Prioritas |
|---|---|---|---|
| Kasir-1 (K1) | 0 | 2 | 1 |
| Laporan (L) | 0 | 6 | 3 |
| Kasir-2 (K2) | 1 | 2 | 1 |
| Backup (B) | 2 | 4 | 4 |
| Kasir-3 (K3) | 5 | 1 | 1 |

Total durasi 15 dan CPU tidak pernah menganggur, sehingga semua algoritme selesai pada waktu 15. Bila dua pekerjaan datang bersamaan, yang lebih dulu di tabel didahulukan.

### FCFS (*First-Come, First-Served*)

Aturannya: siapa datang duluan, dilayani duluan, sampai selesai (non-preemptif). K1 dan L datang bersamaan pada 0; K1 lebih dulu di tabel.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/gantt-fcfs.svg" alt="Gantt chart FCFS untuk job mix contoh. Segitiga menandai waktu datang." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.4</b> Gantt chart FCFS untuk job mix contoh. Segitiga menandai waktu datang.</figcaption>
</figure>

| Pekerjaan | Datang | Durasi | Mulai | Selesai | Turnaround | Tunggu = Respons |
|---|---|---|---|---|---|---|
| K1 | 0 | 2 | 0 | 2 | 2 | 0 |
| L | 0 | 6 | 2 | 8 | 8 | 2 |
| K2 | 1 | 2 | 8 | 10 | 9 | 7 |
| B | 2 | 4 | 10 | 14 | 12 | 8 |
| K3 | 5 | 1 | 14 | 15 | 10 | ? |
| **Rata-rata** | | | | | **41 ÷ 5 = 8,2** | **? (hitung di kuis)** |

Rata-rata respons ketiga kasir adalah 5,3. Pada gambar, K3 yang hanya butuh 1 satuan tertahan paling lama. Gejala ini disebut **efek konvoi** (*convoy effect*): pekerjaan pendek terjebak di belakang pekerjaan panjang, seperti mobil kecil di belakang truk di jalan satu lajur.

### SJF (*Shortest Job First*)

Aturannya: setiap kali CPU bebas, pilih pekerjaan siap yang **durasinya paling pendek** (versi non-preemptif). Langkahnya:

- Waktu 0: siap K1 (2) dan L (6) → K1.
- Waktu 2: siap L (6), K2 (2), B (4) → K2.
- Waktu 4: siap L (6), B (4) → B. K3 datang pada waktu 5, tetapi B tidak disela.
- Waktu 8: siap L (6), K3 (1) → K3. Waktu 9: tinggal L.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/gantt-sjf.svg" alt="Gantt chart SJF non-preemptif untuk job mix yang sama." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.5</b> Gantt chart SJF non-preemptif untuk job mix yang sama.</figcaption>
</figure>

| Pekerjaan | Mulai | Selesai | Turnaround | Tunggu = Respons |
|---|---|---|---|---|
| K1 | 0 | 2 | 2 | 0 |
| L | 9 | 15 | 15 | 9 |
| K2 | 2 | 4 | 3 | 1 |
| B | 4 | 8 | 6 | 2 |
| K3 | 8 | 9 | 4 | 3 |
| **Rata-rata** | | | **30 ÷ 5 = 6,0** | **? (hitung di kuis)** |

Rata-rata respons kasir = (0 + 1 + 3) ÷ 3 = 1,3. Bila semua pekerjaan tersedia bersamaan, SJF terbukti memberi rata-rata tunggu terkecil. Kelemahannya: SO harus tahu durasi di muka (dalam praktik hanya ditebak dari riwayat), dan pekerjaan panjang dirugikan; laporan menunggu 9 satuan dan bisa tidak pernah mendapat CPU bila pekerjaan pendek terus berdatangan.

Versi preemptif SJF disebut **SRTF** (*Shortest Remaining Time First*): bila datang pekerjaan yang sisa waktunya lebih pendek dari yang sedang berjalan, yang berjalan disela. Simulator bab ini hanya memakai versi non-preemptif.

<div class="misi" data-id="mg06-6" data-dec="1" data-h="3185781304" markdown="1">

Dengan **FCFS**, berapa waktu tunggu rata-rata job mix ini?

<div class="petunjuk" markdown="1">Jumlahkan kolom tunggu (0 + 2 + 7 + 8 + 9) lalu bagi 5.</div>

</div>

<div class="misi" data-id="mg06-7" data-dec="0" data-h="1007465396" markdown="1">

Dengan **FCFS**, berapa waktu respons Kasir-3?

<div class="petunjuk" markdown="1">Respons = mulai pertama − datang. K3 datang 5 dan mulai 14.</div>

</div>

<div class="misi" data-id="mg06-8" data-dec="1" data-h="3242306012" markdown="1">

Dengan **SJF**, berapa waktu tunggu rata-rata?

<div class="petunjuk" markdown="1">Kolom tunggu SJF: 0, 9, 1, 2, 3.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">6.4</span> Round Robin dan quantum <span class="sub-progres"></span></summary>

**Round Robin (RR)** memberi setiap pekerjaan jatah waktu tetap yang disebut **quantum** (*time quantum* atau *time slice*). Jika pekerjaan belum selesai saat quantum habis, ia disela (preemptif) dan masuk ke **belakang** antrean Siap. Pekerjaan yang baru datang juga masuk ke belakang antrean.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/rr-antrean.svg" alt="Keadaan pada waktu 2: L di depan antrean mendapat CPU satu quantum, lalu kembali ke belakang bila belum selesai." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.6</b> Keadaan pada waktu 2: L di depan antrean mendapat CPU satu quantum, lalu kembali ke belakang bila belum selesai.</figcaption>
</figure>

Dalam simulator, pekerjaan yang datang tepat ketika quantum pekerjaan lain habis masuk antrean lebih dulu daripada pekerjaan yang disela.

### Hitungan RR quantum 2

- Waktu 0: antrean K1, L. K1 berjalan 0–2 dan selesai. Selama itu K2 datang (1) dan B datang (2): antrean L, K2, B.
- Waktu 2: L berjalan 2–4, quantum habis, sisa 4, masuk belakang: antrean K2, B, L.
- Waktu 4: K2 berjalan 4–6 dan selesai. K3 datang (5): antrean B, L, K3.
- Waktu 6: B berjalan 6–8, sisa 2: antrean L, K3, B.
- Waktu 8: L berjalan 8–10, sisa 2: antrean K3, B, L.
- Waktu 10: K3 berjalan 10–11 selesai. B 11–13 selesai. L 13–15 selesai.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/gantt-rr2.svg" alt="Gantt chart Round Robin quantum 2 untuk job mix yang sama." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.7</b> Gantt chart Round Robin quantum 2 untuk job mix yang sama.</figcaption>
</figure>

| Pekerjaan | Mulai pertama | Selesai | Turnaround | Tunggu | Respons |
|---|---|---|---|---|---|
| K1 | 0 | 2 | 2 | 0 | 0 |
| L | 2 | 15 | 15 | 9 | 2 |
| K2 | 4 | 6 | 5 | 3 | 3 |
| B | 6 | 13 | 11 | 7 | 4 |
| K3 | 10 | 11 | 6 | 5 | 5 |
| **Rata-rata** | | | **7,8** | **4,8** | **? (hitung di kuis)** |

Rata-rata tunggu RR (4,8) lebih buruk dari SJF, tetapi setiap pekerjaan cepat mendapat giliran pertama.

### Memilih quantum

Quantum adalah keputusan kebijakan. Hasil simulator untuk job mix yang sama (pergantian = berapa kali CPU berpindah pekerjaan pada Gantt chart):

| Quantum | Rata-rata turnaround | Rata-rata tunggu | Rata-rata respons | Respons kasir | Pergantian |
|---|---|---|---|---|---|
| 1 | 7,8 | 4,8 | 1,2 | 1,0 | 13 |
| 2 | 7,8 | 4,8 | ? | 2,7 | ? |
| 3 | 8,2 | 5,2 | 3,2 | 3,0 | 6 |
| 4 | 8,4 | 5,4 | 4,0 | 4,0 | 5 |

Quantum kecil membuat respons cepat tetapi pergantian konteks banyak. Di model ini pergantian gratis; di komputer nyata quantum yang terlalu kecil membuang CPU untuk berganti-ganti, dan quantum yang sangat besar membuat RR mirip FCFS. SO nyata memakai jatah beberapa milidetik, jauh di atas biaya satu pergantian (mikrodetik).

### Mencocokkan dengan simulator OSTEP

Di LK5 Anda mencocokkan hitungan dengan `scheduler.py` dari OSTEP. Di sana FCFS disebut `FIFO` dan semua pekerjaan datang pada waktu 0. Contoh: `python3 scheduler.py -p RR -q 2 -l 3,8,2,6 -c` menjalankan empat pekerjaan berdurasi 3, 8, 2, 6. Pekerjaan pertama mulai pada 0, kedua pada 2, ketiga pada 4, keempat pada 6.

Di simulator berikut, pilih algoritme lalu tekan **Langsung** (hasil seketika) atau **Jalankan** (langkah demi langkah), dan bandingkan dengan hitungan Anda.

<div class="w" data-widget="scheduler"></div>

<div class="misi" data-id="mg06-9" data-dec="1" data-h="807279451" markdown="1">

Dengan **Round Robin quantum 2**, berapa waktu **respons** rata-rata? Cocokkan hitungan di atas dengan simulator.

<div class="petunjuk" markdown="1">Kolom respons, bukan kolom tunggu.</div>

</div>

<div class="misi" data-id="mg06-10" data-dec="0" data-h="839689206" markdown="1">

Pada Gantt chart RR quantum 2 di atas, berapa kali CPU **berpindah** dari satu pekerjaan ke pekerjaan lain?

<div class="petunjuk" markdown="1">Hitung blok berurutan: K1, L, K2, B, L, K3, B, L. Pergantian = jumlah blok − 1.</div>

</div>

<div class="misi" data-id="mg06-11" data-dec="2" data-h="2651026965" markdown="1">

Untuk perintah OSTEP `-p RR -q 2 -l 5,1,4` (semua datang pada 0), berapa **rata-rata waktu respons**? Tulis dengan 2 desimal.

<div class="petunjuk" markdown="1">Setiap pekerjaan mulai setelah pekerjaan sebelumnya memakai satu quantum (2) atau selesai lebih dulu. Pekerjaan kedua hanya butuh 1. Respons = mulai pertama − 0.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">6.5</span> Priority, starvation, dan aging <span class="sub-progres"></span></summary>

**Penjadwalan Priority** memberi CPU kepada pekerjaan siap dengan prioritas tertinggi. Di simulator, angka lebih kecil berarti lebih penting dan versinya non-preemptif. Untuk job mix contoh: kasir prioritas 1, laporan 3, backup 4.

- Waktu 0: siap K1 (1) dan L (3) → K1. Waktu 2: siap L (3), K2 (1), B (4) → K2.
- Waktu 4: siap L (3), B (4) → L, berjalan sampai 10. K3 datang pada 5 tetapi harus menunggu karena L tidak disela.
- Waktu 10: siap B (4), K3 (1) → K3. Lalu B 11–15.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/gantt-priority.svg" alt="Gantt chart Priority: versi non-preemptif (simulator) dan versi preemptif sebagai pembanding." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.8</b> Gantt chart Priority: versi non-preemptif (simulator) dan versi preemptif sebagai pembanding.</figcaption>
</figure>

Hasilnya: rata-rata turnaround 6,8, tunggu 3,8, respons kasir (0 + 1 + 5) ÷ 3 = 2,0. Kasir-3 tertahan laporan yang sudah berjalan. Pada versi **preemptif** (baris kedua gambar), K3 menyela L pada waktu 5 dan respons kasir turun menjadi (0 + 1 + 0) ÷ 3 = 0,3. Itulah sebabnya SO modern memakai penjadwalan preemptif.

### Ringkasan empat algoritme untuk job mix contoh

| Algoritme | Rata-rata turnaround | Rata-rata tunggu | Rata-rata respons | Respons kasir |
|---|---|---|---|---|
| FCFS | 8,2 | (kuis) | (kuis) | 5,3 |
| SJF | 6,0 | (kuis) | (kuis) | 1,3 |
| RR (q = 2) | 7,8 | 4,8 | (kuis) | 2,7 |
| Priority | 6,8 | 3,8 | 3,8 | 2,0 |

### Starvation dan aging

Algoritme yang selalu mendahulukan kelompok tertentu (SJF untuk yang pendek, Priority untuk yang penting) punya risiko **starvation** (kelaparan): pekerjaan yang tidak diutamakan bisa tidak pernah mendapat CPU selama pekerjaan utama terus berdatangan, misalnya menjelang Lebaran. Solusi klasiknya adalah **aging**: prioritas pekerjaan dinaikkan sedikit demi sedikit selama ia menunggu.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/starvation-aging.svg" alt="Tanpa aging, backup kalah terus oleh kasir; dengan aging, prioritasnya naik selama menunggu." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.9</b> Tanpa aging, backup kalah terus oleh kasir; dengan aging, prioritasnya naik selama menunggu.</figcaption>
</figure>

Contoh aturan: setiap 3 satuan waktu menunggu, angka prioritas berkurang 1. Backup yang datang pada waktu 2 dengan prioritas 4 menjadi 3 pada waktu 5, dan terus naik sampai setara kasir. Karena datang lebih awal daripada kasir yang masih antre, ia akhirnya mendapat CPU. Harganya sedikit penundaan untuk kasir.

<div class="misi" data-id="mg06-12" data-goal="sched-all4" markdown="1">

Jalankan **keempat** algoritme di simulator pada job mix yang sama.

</div>

<div class="misi" data-id="mg06-13" data-pilihan="FCFS|SJF|Round Robin (q=2)|Priority" data-h="3861477370" markdown="1">

Dari keempatnya, algoritme mana yang memberi **waktu respons kasir** rata-rata terkecil untuk job mix contoh?

<div class="petunjuk" markdown="1">Lihat baris "rata-rata respons Kasir" di setiap algoritme, atau tabel ringkasan di atas.</div>

</div>

<div class="misi" data-id="mg06-14" data-dec="0" data-h="485174231" markdown="1">

Dengan aturan aging "setiap 3 satuan waktu menunggu, angka prioritas berkurang 1", pada waktu berapa backup (datang 2, prioritas awal 4) mencapai prioritas 1?

<div class="petunjuk" markdown="1">Butuh tiga kali penurunan: 4 → 3 → 2 → 1.</div>

</div>

<div class="misi" data-id="mg06-15" data-goal="sched-kasir1" markdown="1">

Tantangan pemilik usaha: buat rata-rata respons kasir **≤ 1** di simulator, tanpa menghapus laporan atau backup. Anda boleh mengubah algoritme, quantum, prioritas, atau **jam datang** laporan dan backup.

<div class="petunjuk" markdown="1">Lihat tabel quantum di subbab Round Robin. Cara lain: pekerjaan berat tidak harus berjalan di jam sibuk; geser jam datang laporan dan backup.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">6.6</span> Penjadwalan di Linux: pembagian adil dan nice <span class="sub-progres"></span></summary>

Linux tidak memakai FCFS, SJF, RR atau Priority murni. Penjadwalnya membagi CPU **secara adil sesuai bobot**: proses yang sejauh ini paling sedikit menerima CPU, dihitung menurut bobotnya, didahulukan. Transaksi kasir jarang menghabiskan bagiannya karena lebih banyak menunggu, sehingga begitu butuh CPU ia cepat dilayani tanpa perlu ditandai manual.

Penjadwal ini bernama **CFS** (*Completely Fair Scheduler*); sejak kernel 6.6 intinya diganti **EEVDF**. Cara mengatur `nice` sama di keduanya, jadi tutorial lama yang menyebut CFS tetap bisa diikuti.

### Nilai nice dan bobotnya

Bobot ditentukan oleh **nilai nice**, dari −20 (paling diutamakan) sampai 19 (paling mengalah). Bawaannya 0. Namanya dari kata *nice*: proses dengan nilai tinggi "berbaik hati" memberi CPU ke proses lain. Setiap selisih satu tingkat mengubah bobot sekitar 1,25 kali, kira-kira 10% bagian CPU. Bobot nice 0 = 1024, nice 5 = 335, nice 10 = 110, nice 19 = 15. Bagian CPU sebuah proses = bobotnya ÷ jumlah bobot proses yang bersaing, misalnya nice 5 melawan nice 0: 335 ÷ (335 + 1024) = 24,7%.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/nice-skala.svg" alt="Skala nice dan bagian CPU laporan ketika bersaing dengan transaksi nice 0 di satu CPU." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.10</b> Skala nice dan bagian CPU laporan ketika bersaing dengan transaksi nice 0 di satu CPU.</figcaption>
</figure>

Nice tidak menghentikan proses: laporan nice 19 tetap memakai CPU 100% bila CPU menganggur, dan hanya mengalah ketika ada yang butuh. Laporan tetap selesai tanpa menghalangi kasir.

### Perintah

```bash
nice -n 19 ./laporan.sh &            # jalankan dengan nice 19
sudo renice -n 10 -p 2280            # ubah nice proses yang sudah berjalan
ps -o pid,ni,stat,cmd -p 2280        # lihat nilai nice (kolom NI)
```

```text
2280 (process ID) old priority 0, new priority 10
```

Pengguna biasa hanya boleh **menaikkan** nilai nice prosesnya sendiri (membuatnya lebih mengalah). Menurunkan nilai nice, termasuk mengembalikan ke 0, butuh `sudo`. Di `top`, kolom `NI` menunjukkan nilai nice dan kolom `PR` prioritas internal (untuk proses biasa PR = 20 + NI):

```text
    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
   2280 dewi      39  19   24680  10240   4096 R  98.7   0.3   3:12.40 python3
   1312 pos       20   0  412300  88120  15360 S  12.0   2.2   0:45.10 pos
```

### Eksperimen: mengapa nice kadang "tidak berpengaruh"

Di LK5 Anda menjalankan `laporan.sh` bersamaan dengan `transaksi.sh` (keduanya skrip latihan yang terus memakai CPU) dan mengukur dengan `time`. Contoh hasil tiga percobaan di server kelas 4 CPU (detik, kolom `real`):

| Kondisi | P1 | P2 | P3 | Rata-rata |
|---|---|---|---|---|
| A. transaksi sendirian | 2,01 | 2,00 | 2,02 | 2,01 |
| B. + laporan nice 0, dipaksa satu CPU (`taskset -c 0`) | 4,05 | 4,10 | 4,12 | 4,09 |
| C. + laporan nice 19, dipaksa satu CPU | 2,05 | 2,04 | 2,06 | 2,05 |
| D. + laporan nice 0, bebas memakai 4 CPU | 2,02 | 2,03 | 2,01 | 2,02 |

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/eksperimen-nice.svg" alt="Rata-rata keempat kondisi: hanya kondisi B yang jauh lebih lambat dari transaksi sendirian." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.11</b> Rata-rata keempat kondisi: hanya kondisi B yang jauh lebih lambat dari transaksi sendirian.</figcaption>
</figure>

Pada kondisi D, nice tidak terlihat berpengaruh karena laporan dan transaksi masing-masing mendapat CPU sendiri. Nice baru berarti ketika CPU penuh; karena itu B dan C memaksa keduanya ke CPU 0 dengan `taskset -c 0`. Teori memperkirakan B sekitar 2 × 2,01 = 4,02 (berbagi 50%) dan C sekitar 2,01 ÷ 0,986 = 2,04. Hasil ukur sedikit lebih besar karena ada pergantian konteks dan proses lain di server. Menjelaskan selisih seperti ini adalah ciri analisis jenjang A di rubrik.

Keluaran `time` juga perlu dibaca dengan benar. Pada kondisi B:

```text
real	0m4.093s
user	0m2.004s
sys	0m0.010s
```

`real` adalah waktu jam dinding yang dirasakan pengguna; `user` + `sys` adalah waktu CPU yang dipakai. Selisih sekitar 2 detik adalah waktu antre di status Siap.

### Batas nice

Nice hanya mengatur CPU; backup yang lambat karena disk sibuk tidak terbantu. Pilihan lain: memindahkan jamnya (cron atau timer systemd), membatasi CPU layanan dengan `CPUQuota` (Modul 4), atau `ionice` untuk prioritas disk bila penjadwal I/O mendukungnya.

Nice juga hanya membandingkan proses **dalam kelompok yang sama**. Linux mengelompokkan proses per sesi terminal (*autogroup*) atau per layanan (*cgroup*), sehingga `nice` pada laporan tidak mengubah jatah layanan kasir yang berada di kelompok lain. Jalankan kedua skrip LK5 dari terminal yang sama. Untuk layanan, pakai `CPUWeight` (Modul 4).

<div class="misi" data-id="mg06-16" data-pilihan="Laporan diberi prioritas tertinggi|Laporan dihentikan|Laporan mengalah ke proses lain" data-h="3683314587" markdown="1">

Di server, `nice -n 19 ./laporan.sh` artinya ...

<div class="petunjuk" markdown="1">Nilai nice tinggi berarti "berbaik hati" kepada proses lain.</div>

</div>

<div class="misi" data-id="mg06-17" data-dec="1" data-h="755806895" markdown="1">

Transaksi (nice 0, bobot 1024) bersaing dengan laporan nice 10 (bobot 110) di **satu** CPU. Berapa persen bagian CPU yang diterima transaksi? Tulis dengan 1 desimal.

<div class="petunjuk" markdown="1">1024 ÷ (1024 + 110) × 100.</div>

</div>

<div class="misi" data-id="mg06-18" data-dec="0" data-h="1781782869" markdown="1">

Pada tabel eksperimen, berapa persen transaksi lebih lambat pada kondisi B dibanding kondisi A? Pakai rata-rata, bulatkan ke bilangan bulat.

<div class="petunjuk" markdown="1">(4,09 − 2,01) ÷ 2,01 × 100.</div>

</div>

<div class="misi" data-id="mg06-19" data-pilihan="Tidak bisa tanpa sudo; pengguna biasa hanya boleh menaikkan nilai nice|Bisa, karena itu prosesnya sendiri|Bisa, asal prosesnya sedang berjalan" data-h="1841370818" markdown="1">

Dewi (bukan admin) menjalankan `nice -n 10 ./laporan.sh`, lalu ingin mengembalikannya ke 0 dengan `renice -n 0`. Apakah bisa?

<div class="petunjuk" markdown="1">Menurunkan nilai nice berarti meminta CPU lebih banyak.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">6.7</span> Pengantar race condition: dua kasir, satu stok <span class="sub-progres"></span></summary>

Penjadwalan preemptif dan CPU ganda membuat pekerjaan bisa disela atau berjalan bersamaan kapan saja. Masalah muncul ketika dua pekerjaan memakai **data bersama** (*shared data*), misalnya jumlah stok semen di berkas atau tabel yang sama.

Mengurangi stok terlihat seperti satu langkah, tetapi sebenarnya tiga: **baca** stok ke variabel lokal, **kurangi** variabel lokal, **tulis** hasilnya kembali. Penjadwal bisa menyela di antara langkah mana pun. Contoh dengan stok awal 10, ani dan budi masing-masing menjual satu sak semen:

| Langkah | Kasir A (ani) | Kasir B (budi) | Stok di berkas |
|---|---|---|---|
| 1 | baca → lokal 10 | | 10 |
| 2 | | baca → lokal 10 | 10 |
| 3 | kurangi → lokal 9 | | 10 |
| 4 | | kurangi → lokal 9 | 10 |
| 5 | tulis 9 | | 9 |
| 6 | | tulis 9 | 9 |

Dua sak terjual, tetapi stok hanya turun satu. Penjualan ani "tertimpa" oleh budi. Kejadian ini disebut **lost update**, salah satu bentuk **race condition**: hasil akhir bergantung pada urutan kebetulan siapa yang lebih dulu.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg06/race-urutan.svg" alt="Langkah yang sama dengan urutan berbeda: berurutan menghasilkan stok benar, bersilangan menghilangkan satu penjualan." loading="lazy">
<figcaption markdown="span"><b>Gambar 6.12</b> Langkah yang sama dengan urutan berbeda: berurutan menghasilkan stok benar, bersilangan menghilangkan satu penjualan.</figcaption>
</figure>

Itulah yang membuatnya berbahaya: di uji coba yang sepi urutannya hampir selalu berurutan dan semuanya tampak benar; kesalahan baru muncul di jam sibuk.

### Akibat bisnis

Stok di sistem lebih besar daripada stok fisik: toko online menjual barang yang habis (*overselling*), dan stock opname menemukan selisih yang dicurigai sebagai pencurian. Pola yang sama: dua resepsionis hotel menjual kamar terakhir ke dua tamu, atau dua sales distributor memakai sisa plafon kredit yang sama.

### Uji race di kelas

Di kelas Anda menjalankan `kasir.sh N` yang menjual N barang, masing-masing mengurangi stok 1 (skrip dosen bisa sedikit berbeda):

```bash
#!/bin/bash
for i in $(seq "$1"); do
  stok=$(cat stok.txt)        # baca
  stok=$((stok - 1))          # kurangi
  echo "$stok" > stok.$$      # tulis ke berkas sementara ...
  mv stok.$$ stok.txt         # ... lalu ganti berkas stok sekaligus
done
```

Dua kasir dijalankan bersamaan: `./kasir.sh 1000 & ./kasir.sh 1000 & wait`. Seharusnya stok akhir = stok awal − 2000, tetapi hasilnya hampir selalu lebih besar dan berbeda setiap kali. Selisih stok akhir dengan seharusnya adalah jumlah penjualan yang hilang.

Mengapa tidak langsung `echo "$stok" > stok.txt`? Tanda `>` mengosongkan berkas sebelum menulis. Kasir lain yang membaca tepat saat itu mendapat isi kosong, menganggapnya nol, dan stok melompat ke −1. `mv` mengganti berkas sekaligus, sehingga yang tersisa hanya lost update yang ingin diukur.

### Mengapa "lebih hati-hati" tidak cukup

Programnya benar jika dijalankan sendirian; yang salah adalah anggapan bahwa baca-kurangi-tulis terjadi tanpa disela. Menambah CPU justru memperburuknya (dua kasir bisa benar-benar paralel), dan pengecekan "kalau stok berubah, ulangi" pun bisa disela. Solusinya harus datang dari SO atau database: menjamin bahwa baca-kurangi-tulis hanya dikerjakan satu pihak pada satu waktu. Bagian itu disebut *critical section* dan alatnya adalah **kunci** (*lock*), topik bab 7. Untuk laporan AFL-2, simpan hasil uji race tanpa kunci; angka itu menjadi data "sebelum" yang dibandingkan dengan hasil "sesudah" memakai kunci.

Coba di simulator: atur urutan kedua kasir dengan **Langkah berikut**, lalu tekan **Jalankan acak 1000 kali** untuk melihat seberapa sering penjualan hilang bila urutannya diserahkan pada kebetulan.

<div class="w" data-widget="race"></div>

<div class="misi" data-id="mg06-20" data-dec="0" data-h="485174231" markdown="1">

Stok awal 12. Dua kasir masing-masing menjual satu barang dan terjadi lost update seperti tabel di atas. Berapa stok yang tercatat di akhir?

<div class="petunjuk" markdown="1">Kedua kasir membaca 12 sebelum ada yang menulis.</div>

</div>

<div class="misi" data-id="mg06-21" data-goal="race-lost" markdown="1">

Buat **satu penjualan hilang** (*lost update*) di simulator: stok akhir tidak sama dengan seharusnya.

<div class="petunjuk" markdown="1">Biarkan kedua kasir membaca stok sebelum salah satunya menulis.</div>

</div>

<div class="misi" data-id="mg06-22" data-dec="0" data-h="2720906668" markdown="1">

Uji race di server: stok awal 5000, dua kasir masing-masing menjual 1000 barang, stok akhir tercatat 3412. Berapa penjualan yang hilang?

<div class="petunjuk" markdown="1">Seharusnya stok akhir 5000 − 2000.</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Pekerjaan pelanggan (kasir, pendaftaran, pesanan) umumnya I/O-bound; laporan dan kompresi backup CPU-bound. Mendahulukan yang I/O-bound membuat pelanggan cepat dilayani dengan sedikit kerugian bagi pekerjaan berat.
- Penjadwalan preemptif boleh merebut CPU dari proses yang berjalan; Linux, Windows dan macOS preemptif.
- Turnaround = selesai − datang; tunggu = turnaround − durasi; respons = mulai pertama − datang. Laporkan ukuran pekerjaan pelanggan secara terpisah dari rata-rata semua.
- Untuk job mix contoh: FCFS menimbulkan efek konvoi, SJF memberi rata-rata tunggu terkecil (tetapi laporan menunggu 9), RR q=2 membuat setiap pekerjaan cepat mendapat giliran pertama, dan Priority memberi respons kasir 2,0.
- Quantum kecil mempercepat respons tetapi menambah pergantian konteks; quantum besar membuat RR mirip FCFS.
- SJF dan Priority berisiko starvation; aging menaikkan prioritas pekerjaan yang lama menunggu.
- Linux (Ubuntu 24.04, kernel 6.8) memakai EEVDF, penerus CFS: pembagian CPU adil berbobot. Bobot diatur nilai nice −20 sampai 19; pengguna biasa hanya boleh menaikkan nice.
- Nice hanya terasa saat CPU penuh, hanya di antara proses dalam kelompok yang sama, dan hanya mengatur CPU, bukan disk. Pilihan lain: pindah jam (cron/timer), CPUQuota.
- Race condition terjadi bila dua pekerjaan membaca-mengubah-menulis data bersama dan urutannya kebetulan bersilangan; akibatnya lost update dan selisih stok.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| CPU-bound / I/O-bound | Lebih banyak memakai CPU / lebih banyak menunggu I/O |
| Preemptif (*preemptive*) | Penjadwal boleh merebut CPU dari proses yang sedang berjalan |
| Turnaround, tunggu, respons | Selesai − datang; turnaround − durasi; mulai pertama − datang |
| Throughput | Jumlah pekerjaan selesai per satuan waktu |
| FCFS | Datang duluan dilayani duluan |
| SJF / SRTF | Terpendek dulu / sisa waktu terpendek dulu (preemptif) |
| Round Robin, quantum | Bergiliran dengan jatah waktu tetap (quantum) |
| Efek konvoi | Pekerjaan pendek tertahan di belakang pekerjaan panjang |
| Starvation / aging | Pekerjaan tidak pernah dilayani / prioritas naik selama menunggu |
| CFS / EEVDF | Penjadwal Linux: pembagian CPU adil berbobot; EEVDF sejak kernel 6.6 |
| Nice | Nilai −20 sampai 19 yang menentukan bobot CPU proses di Linux |
| Race condition, lost update | Hasil bergantung pada urutan kebetulan; perubahan satu pihak tertimpa |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

Bab ini sudah cukup untuk kuis, aktivitas kelas dan tugas. Hanya satu bacaan singkat yang wajib; sisanya untuk yang ingin tahu lebih jauh.

- **Wajib, singkat.** R2 OSTEP (gratis), bab 7 *Scheduling: Introduction*, cukup bagian awal sampai SJF: metrik dan dua algoritme pertama.
- **Opsional.** R2 OSTEP, bab 8 *Scheduling: The Multi-Level Feedback Queue* (bagian awal sampai aturan dasar).
- **Opsional.** R2 OSTEP, bab 9 *Scheduling: Proportional Share*, bagian tentang CFS di Linux (EEVDF belum dibahas di sana).
- **Opsional.** R2 OSTEP, bab 26 *Concurrency: An Introduction*, bagian tentang data bersama dan race condition.
- **Opsional.** R6 Shotts, *The Linux Command Line* (gratis), bab 10 "Processes" (untuk `ps`, `top`, job control).
- **Opsional.** R4 Silberschatz dkk., bab 5 "CPU Scheduling" (banyak contoh Gantt chart).
- **Opsional.** R5 Stallings, bab 9 "Uniprocessor Scheduling".

</details>


<div class="kode-selesai" data-week="6"></div>

## Pendalaman (opsional)

Untuk Anda yang ingin tahu lebih jauh. Bagian ini tidak dibutuhkan untuk kode selesai, aktivitas kelas maupun tugas; soal di dalamnya hanya latihan tambahan.

<details class="sub opsi" markdown="1">
<summary>Di balik penjadwal nyata (MLFQ, CFS dan EEVDF)</summary>

### Bagaimana SO nyata menebak

SO tidak tahu durasi pekerjaan maupun mana yang "kasir". **MLFQ** (*Multi-Level Feedback Queue*, OSTEP bab 8) mengamati perilaku: pekerjaan yang terus menghabiskan jatahnya diturunkan prioritasnya, yang sering melepas CPU untuk I/O tetap tinggi. Hasilnya mendekati SJF tanpa tahu durasi. Linux memakai pendekatan lain.

### CFS dan EEVDF di Linux

Sejak 2007 (versi 2.6.23) penjadwal proses biasa di Linux adalah CFS; mulai kernel 6.6 (2023) intinya diganti EEVDF (*Earliest Eligible Virtual Deadline First*). Ubuntu Server 24.04 (kernel 6.8) memakai EEVDF.

Keduanya tidak menebak durasi, tetapi membagi CPU **secara adil sesuai bobot**. Setiap proses mencatat CPU yang sudah ia terima, disesuaikan bobotnya (*virtual runtime*); yang paling sedikit menerima didahulukan. EEVDF menambahkan "tenggat virtual": proses yang butuh jatah pendek, seperti transaksi kasir, mendapat tenggat lebih awal. Pekerjaan I/O-bound jarang menghabiskan bagiannya, sehingga saat bangun dari menunggu ia cepat mendapat CPU: prinsip "I/O-bound didahulukan" tanpa perlu ditandai manual.

</details>


## Di kelas

<details class="sub kelas" markdown="1">
<summary>LK5: Hitung, simulator dan Linux</summary>

<span class="lbl kind">Aktivitas kelas</span> Membandingkan hasil hitungan, simulator dan eksperimen untuk job mix kasus.

1. Susun job mix kasus Anda (4–5 pekerjaan), misalnya transaksi kasir, laporan harian, backup, sinkron stok: lama eksekusi, waktu datang, prioritas.
2. Hitung waktu tunggu dan waktu respons rata-rata untuk FCFS, SJF, RR (quantum 2 dan 4) dan Priority dengan Gantt chart.
3. Cocokkan FCFS, SJF dan RR dengan simulator OSTEP: `python3 scheduler.py -p RR -q 2 -l 3,8,2,6 -c` (semua job datang di waktu 0; sesuaikan hitungan Anda).
4. Eksperimen Linux: jalankan `laporan.sh` (beban CPU) bersamaan dengan `transaksi.sh`, ukur dengan `time`. Ulangi dengan `nice -n 19 ./laporan.sh`. Catat 3 kali percobaan.
5. Jelaskan setiap perbedaan antara hitungan, simulator dan Linux.

**Hasilnya:** Tabel hitungan, keluaran simulator, tabel waktu eksperimen dengan dan tanpa `nice`.

</details>

<details class="sub kelas" markdown="1">
<summary>Uji race: Dua kasir, satu stok</summary>

<span class="lbl kind">Uji</span> Membuktikan race condition pada data bersama.

1. Jalankan `./kasir.sh 1000 & ./kasir.sh 1000 & wait` (skrip dosen: setiap kasir mengurangi stok 1 sebanyak 1000 kali).
2. Bandingkan stok akhir dengan seharusnya (stok awal − 2000). Ulangi 5 kali.
3. Jelaskan baris mana yang menjadi critical section dan mengapa hasilnya berbeda.

**Hasilnya:** Tabel 5 percobaan + penjelasan penyebab.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](../tugas/afl-2.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan
- <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan
