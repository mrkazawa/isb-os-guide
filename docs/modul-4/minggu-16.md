# Minggu 16 · Penanganan langsung: insiden baru

<span class="lbl wk">Mg 16</span> <span class="lbl sub" title="Mahasiswa mampu menerapkan prinsip kerja sistem operasi dalam pengelolaan sumber daya komputer (CPU, memori, penyimpanan, akses) untuk menangani insiden layanan server kasus bisnisnya secara mandiri, dengan bukti data sebelum–sesudah dan laporan dampak bagi organisasi.">CPMK-1.4</span> [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](../tugas/alp.md)

<div class="hook" markdown="1">
Hari ini Anda menerima satu insiden baru di VM kasus, tanpa AI dan tanpa petunjuk, selama 45 menit. Setelah itu Anda melapor 5 menit kepada "pemilik usaha" (dosen). Tidak ada materi baru di bab ini. Isinya peta seluruh modul, contoh laporan insiden yang kuat, kesalahan yang sering muncul, latihan terpadu, gladi terakhir dan penilai rubrik ALP.
</div>

<figure class="ilustrasi" markdown="1">
<img src="../assets/img/mg16/sampul.svg" alt="Hari asesmen: satu insiden baru di VM selama 45 menit tanpa AI, lalu laporan lisan 5 menit kepada dosen sebagai pemilik usaha." loading="lazy">
<figcaption markdown="span">Hari asesmen: satu insiden baru di VM selama 45 menit tanpa AI, lalu laporan lisan 5 menit kepada dosen sebagai pemilik usaha.</figcaption>
</figure>

<div class="tw" style="--c1:35.4%;--c2:43.9%;--c3:20.7%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 16.1–16.7, jalankan simulatornya dan kerjakan 17 soal kuis.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Penanganan langsung satu insiden baru pada VM kasus (dinilai, tanpa AI)<br>• Laporan singkat temuan dan dampaknya kepada “pemilik usaha”<br>• Refleksi kelas dan survei akhir | Mengumpulkan laporan penanganan insiden, video dan log belajar |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menghubungkan setiap jenis keluhan bisnis dengan sumber daya, perintah pengukuran dan mekanisme SO yang tepat.
- Menilai laporan insiden memakai rubrik ALP dan mengenali ciri laporan yang kuat.
- Menghindari kesalahan umum dalam penanganan dan pelaporan insiden.
- Menangani insiden acak secara mandiri dengan tujuh langkah dalam batas waktu.
- Menyiapkan laporan lisan, laporan tertulis, video dan log belajar untuk pengumpulan ALP.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Setiap kuis terbuka di jendela kecil; kuis berikutnya terbuka setelah yang sebelumnya selesai, dan jawaban salah memunculkan petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">16.1</span> Peta konsep modul 4 <span class="sub-progres"></span></summary>

Seluruh modul ini menjawab satu pertanyaan: ketika layanan usaha terganggu, mekanisme SO mana yang terlibat dan bagaimana memperbaikinya dengan bukti.

| Keluhan bisnis | Sumber daya | Ukur dengan | Mekanisme SO | Memadamkan | Mencegah | Bab |
|---|---|---|---|---|---|---|
| Kasir lambat saat laporan jalan | CPU | `top`, `ps --sort=-%cpu`, `uptime` | Penjadwal dan bobot (nice, cgroup CPU) | `CPUWeight` dengan `--runtime` | `CPUWeight`, `CPUQuota`, jadwal di luar jam sibuk | 13, 14 |
| Kasir lambat saat backup | Disk I/O | `vmstat` (`wa`, `bi`, `b`) | Antrean I/O disk | Hentikan atau tunda pekerjaan berat | Jadwal *timer* di luar jam sibuk | 13 |
| Aplikasi mati sendiri | Memori | `free`, `vmstat` (`si`/`so`), `journalctl -k` | Swap, OOM killer, cgroup memori | Restart layanan yang bocor | `MemoryMax`, `MemorySwapMax`, `MemoryHigh` | 14 |
| Laporan gagal, *No space left* | Penyimpanan | `df -h`, `du`, `lsof +L1` | Kapasitas sistem berkas | `truncate`, vacuum journal | `logrotate`, `SystemMaxUse`, retensi backup | 15 |
| Data bisa dibuka orang yang salah | Akses | `ls -l`, `id`, `namei -l`, `sudo -u` | Pemilik, grup, izin rwx | `chmod` satu berkas | Grup per peran, setgid folder, siklus hidup akun | 15 |
| Data hilang | Penyimpanan | Uji pulih | Backup dan restore | Pulihkan dari backup | 3-2-1, RPO, uji pulih rutin | 15 |

### Sumber daya saling memengaruhi

Peta di atas rapi, tetapi insiden nyata sering menyamar.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg16/saling-memengaruhi.svg" alt="Insiden yang menyamar sebagai masalah lain, dan petunjuk yang membedakannya." loading="lazy">
<figcaption markdown="span"><b>Gambar 16.1</b> Insiden yang menyamar sebagai masalah lain, dan petunjuk yang membedakannya.</figcaption>
</figure>

Karena itu periksa semua sumber daya sebelum memutuskan, dan bedakan gejala yang muncul paling awal dari gejala ikutan.

Dua hal menyatukan semua baris: **ukur dulu** dan simpan angkanya, lalu bedakan tindakan yang **memadamkan** dari yang **mencegah**. Jenjang A kriteria penerapan mekanisme SO menuntut pencegahan yang diterapkan dan diuji.

<div class="misi" data-id="mg16-1" data-pilihan="CPU|Memori|Penyimpanan|Akses" data-h="2460605151" markdown="1">

Akuntan distributor melapor: "Rekap piutang tidak bisa disimpan, muncul pesan No space left on device." Sumber daya mana yang Anda periksa pertama?

<div class="petunjuk" markdown="1">Pesan kesalahan adalah petunjuk terkuat. Lihat kolom Keluhan bisnis di peta.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">16.2</span> Contoh laporan insiden yang kuat <span class="sub-progres"></span></summary>

Berikut contoh satu bagian laporan ALP yang memenuhi jenjang A, untuk insiden memori di Sinar Jaya. Bacalah sebagai contoh bentuk: laporan Anda harus berisi data dari VM kasus Anda sendiri.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg16/laporan-timeline.svg" alt="Urutan waktu insiden dalam contoh laporan. Setiap langkah di bawah punya jam." loading="lazy">
<figcaption markdown="span"><b>Gambar 16.2</b> Urutan waktu insiden dalam contoh laporan. Setiap langkah di bawah punya jam.</figcaption>
</figure>

> **Insiden 2: Aplikasi kasir mati sendiri (Kamis, 17 Desember 2026)**
>
> **1. Keluhan pengguna.** Pukul 13.20, Ani (kasir): "Aplikasi kasir mati sendiri tadi siang, harus dibuka ulang. Dua transaksi hilang."
>
> **Prioritas: kritis.** Dampak tinggi karena semua kasir terkena; urgensi tinggi karena aplikasi sudah mati dua kali dan bisa mati lagi kapan saja. Pemilik ditelepon pukul 13.22.
>
> **2. Data sebelum (13.24).** `free -m`: available 92 MiB dari 3.936 MiB (baseline 2.400), swap terpakai 1.480 dari 2.047 MiB (baseline 0). `vmstat 1 5`: `si`/`so` ratusan sampai ribuan per detik, `wa` 14. `ps -eo pid,%mem,cmd --sort=-%mem | head` menempatkan `sinkron-stok` (PID 2417) di urutan teratas, sekitar 2,9 GB dan terus naik setiap pengukuran. `journalctl -k --grep=oom` mencatat dua kejadian, pukul 12.41 dan 13.15: `Out of memory: Killed process ... (pos)`.
>
> **3. Akar masalah.** Layanan sinkronisasi stok mengalami kebocoran memori (lognya mencatat jumlah entri cache yang terus naik dan tidak pernah dikosongkan). Layanan itu diberi `OOMScoreAdjust=-900` oleh vendor, sehingga ketika RAM dan swap habis, OOM killer memilih aplikasi kasir sebagai korban.
>
> **4. Prinsip SO.** Saat memori tidak bisa disediakan, kernel mematikan proses dengan skor OOM tertinggi, bukan proses penyebabnya. Batas memori per cgroup layanan (`MemoryMax`) mengurung kebocoran di layanannya sendiri.
>
> **5. Tindakan.** 13.26 `sudo systemctl restart sinkron-stok` sebagai pertolongan pertama. 13.27 `sudo systemctl set-property sinkron-stok.service MemoryMax=512M MemorySwapMax=0` sebagai pencegahan; 512M dari puncak normal layanan di baseline (340 MiB) dikali 1,5. Alternatif: hanya restart (ditolak, kebocoran kembali dalam hitungan menit) dan menambah swap (ditolak, hanya menunda dan membuat server makin lambat).
>
> **6. Data sesudah (13.40).** `free -m`: available 2.050 MiB, swap terpakai 120 MiB. `vmstat 1 5`: `si`/`so` 0, `wa` 0–1. Kasir berjalan tanpa henti selama 13 menit pengamatan; tidak ada baris OOM baru untuk `pos`. Uji pencegahan: `journalctl -k` mencatat `Memory cgroup out of memory: Killed process ... (sinkron-stok)` pukul 13.38, artinya batasnya bekerja dan yang dihentikan adalah layanan yang bocor, bukan kasir. `systemctl status sinkron-stok` menunjukkan drop-in `50-MemoryMax.conf` dan layanan kembali berjalan.
>
> **7. Dampak dan pencegahan.** Aplikasi kasir mati dua kali (12.41 dan 13.15), masing-masing sekitar 20 detik; dua transaksi diketik ulang dan antrean sempat memanjang. Kerugian langsungnya kecil, tetapi bila kasir berhenti satu jam di jam sibuk, perkiraannya Rp 1.085.000 (asumsi: omzet Rp 12.000.000 per jam, laba kotor 20%, 40% pembeli batal, lima staf menganggur). Sejak 13.27 kasir terlindungi. Risiko tersisa: sinkronisasi stok di-restart systemd setiap kali menyentuh batas, sehingga data stok di kasir bisa terlambat beberapa detik. Saran: minta vendor memperbaiki kebocoran dan mencabut `OOMScoreAdjust=-900`; sampai itu terjadi, batas memori dipertahankan dan diperiksa setiap minggu.

### Mengapa contoh ini kuat

| Ciri | Di mana terlihat | Kriteria rubrik |
|---|---|---|
| Data sebelum dan sesudah memakai perintah yang sama, dengan jam | Langkah 2 dan 6 | Penerapan mekanisme SO (B) |
| Akar masalah dibedakan dari korban | Langkah 3 | Penerapan mekanisme SO (B) |
| Tindakan dibenarkan dengan prinsip SO, angka batas punya dasar | Langkah 4 dan 5 | Penerapan mekanisme SO (B) |
| Pencegahan diterapkan **dan diuji** (bukti batas bekerja) | Langkah 6 | Penerapan mekanisme SO (A) |
| Alternatif dan risikonya dijelaskan | Langkah 5 dan 7 | Inisiatif pada insiden baru (A) |
| Dampak dalam bahasa bisnis (transaksi, antrean, menit, Rupiah beserta asumsinya) | Langkah 7 | Penerapan mekanisme SO (B) |

<div class="misi" data-id="mg16-2" data-pilihan="Restart sinkron-stok pukul 13.26|Bukti di log bahwa MemoryMax menghentikan sinkron-stok, bukan kasir, setelah dipasang|Kutipan keluhan Ani" data-h="3821466134" markdown="1">

Bagian mana dari contoh di atas yang membuat laporan itu mencapai jenjang **A** (bukan hanya B) pada kriteria penerapan mekanisme SO?

<div class="petunjuk" markdown="1">Jenjang A menuntut pencegahan yang diterapkan dan diuji.</div>

</div>

<div class="misi" data-id="mg16-3" data-dec="0" data-h="592324338" markdown="1">

Berdasarkan contoh, berapa **MiB** kenaikan memori available dari data sebelum ke data sesudah?

<div class="petunjuk" markdown="1">Available sesudah dikurangi available sebelum.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">16.3</span> Kesalahan yang sering muncul <span class="sub-progres"></span></summary>

Kesalahan berikut paling sering membuat laporan turun ke jenjang C atau penanganan tidak runtut.

| Kesalahan | Mengapa salah | Yang benar |
|---|---|---|
| Bertindak sebelum mengukur | Tanpa data sebelum, verifikasi tidak mungkin | Lima menit pertama, simpan keluarannya |
| Perintah sebelum dan sesudah berbeda | Tidak bisa dibandingkan dengan adil | Perintah yang sama, catat jamnya |
| Gejala ditulis sebagai akar masalah ("RAM penuh") | Tidak menjawab mengapa | Tunjuk proses atau konfigurasi penyebab dengan bukti |
| `kill` atau restart dilaporkan sebagai solusi | Pekerjaan hilang, insiden kembali | Sebut sebagai pertolongan pertama, lalu tambah pencegahan |
| Pencegahan hanya ditulis sebagai saran | Jenjang A meminta diterapkan dan diuji | Pasang, lalu buktikan pencegahan bekerja |
| Verifikasi akses satu arah saja | Bisa saja yang berhak ikut ditolak | Uji yang tidak berhak (ditolak) dan yang berhak (berhasil) |
| Paragraf dampak penuh istilah teknis | Pemilik tidak bisa memutuskan | Waktu, transaksi, pelanggan, data, keputusan yang diminta |
| Kerugian ditulis tanpa asumsi, atau memakai omzet | Pemilik tidak bisa memeriksanya, dan angkanya terlalu besar | Hitung laba kotor yang hilang, tulis asumsinya |
| Mengubah beberapa hal sekaligus | Tidak tahu mana yang menolong | Satu perubahan, ukur ulang, baru berikutnya |
| Keluaran disalin dari AI atau teman | Dianggap pemalsuan data | Hanya keluaran perintah yang Anda jalankan sendiri |
| Log belajar ditulis semalam sebelum pengumpulan | Kriteria strategi belajar mandiri jatuh ke D | Isi setiap kali menangani insiden |

### Contoh memperbaiki satu paragraf

Paragraf lemah dari sebuah draf laporan insiden disk:

> "Disk penuh. Saya hapus log lalu disk jadi normal. Sebaiknya log dirotasi."

Versi yang memenuhi jenjang A:

> "Pukul 08.21 `df -h` menunjukkan `/` 100%; `du` menelusuri penyebabnya ke `/var/log/app/debug.log` sebesar 13 GB karena rotasinya gagal sejak log lebih besar daripada sisa ruang. Saya memilih `truncate -s 0`, bukan `rm`, karena aplikasi kasir masih menulis ke berkas itu, lalu menguji aturan rotasi harian (7 salinan, kompresi) dengan `logrotate -f` agar tidak penuh lagi. Pukul 08.30 `df -h` menunjukkan 65%, dan `ls -lh /var/log/app` memperlihatkan `debug.log.1.gz` hasil rotasi. Laporan bulanan berhasil dibuat ulang pukul 08.33. Risiko: isi log debug lama hilang, dan selanjutnya hanya 7 hari yang tersimpan."

<figure class="gbr" markdown="1">
<img src="../assets/img/mg16/pola-paragraf.svg" alt="Perbandingan kedua paragraf. Versi kuat memuat enam unsur yang bisa Anda periksa satu per satu." loading="lazy">
<figcaption markdown="span"><b>Gambar 16.3</b> Perbandingan kedua paragraf. Versi kuat memuat enam unsur yang bisa Anda periksa satu per satu.</figcaption>
</figure>

<div class="misi" data-id="mg16-4" data-pilihan="Sebelum: top. Sesudah: kasir terasa cepat menurut Ani.|Sebelum: free -m pukul 13.24. Sesudah: free -m pukul 13.40.|Sebelum: tidak diukur. Sesudah: free -m menunjukkan normal." data-h="92999505" markdown="1">

Pasangan bukti mana yang sah sebagai verifikasi sebelum–sesudah?

<div class="petunjuk" markdown="1">Verifikasi yang adil memakai perintah yang sama di dua waktu yang dicatat.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">16.4</span> Latihan terpadu <span class="sub-progres"></span></summary>

Misi-misi berikut mencampur semua topik modul.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg16/latihan-loop.svg" alt="Cara mengerjakan latihan terpadu: jawab dulu tanpa membuka bab, baru baca petunjuk dan kembali ke bab bila salah." loading="lazy">
<figcaption markdown="span"><b>Gambar 16.4</b> Cara mengerjakan latihan terpadu: jawab dulu tanpa membuka bab, baru baca petunjuk dan kembali ke bab bila salah.</figcaption>
</figure>

<div class="misi" data-id="mg16-5" data-dec="1" data-h="2313458520" markdown="1">

Vendor LMS bimbel menjanjikan SLA ketersediaan 99,9% per bulan 30 hari. Berapa **menit** waktu henti yang diizinkan dalam sebulan?

<div class="petunjuk" markdown="1">0,1% dari 43.200 menit.</div>

</div>

<div class="misi" data-id="mg16-6" data-dec="1" data-h="2345927856" markdown="1">

Aplikasi pesanan kafe (nice 0, bobot 1.024) berebut satu inti dengan proses laporan stok dalam kelompok yang sama, yang sudah di-renice ke 5 (bobot 335). Berapa persen jatah CPU proses laporan? Tulis dengan satu desimal.

<div class="petunjuk" markdown="1">Bobot laporan dibagi jumlah kedua bobot, dikali 100.</div>

</div>

<div class="misi" data-id="mg16-7" data-pilihan="sudo renice +15 pada PID laporan setiap sore|sudo systemctl set-property pada layanan laporan dengan CPUWeight atau CPUQuota|sudo kill pada laporan setiap kali check-in ramai" data-h="2661178141" markdown="1">

Setiap sore laporan okupansi hotel membuat check-in lambat. Pemilik ingin solusi yang tetap berlaku besok tanpa ada yang harus mengetik perintah, dan laporannya tetap jadi. Tindakan mana yang tepat?

<div class="petunjuk" markdown="1">Bandingkan mana yang hilang saat proses baru dibuat, mana yang membuang pekerjaan, mana yang tersimpan permanen.</div>

</div>

<div class="misi" data-id="mg16-8" data-pilihan="Batas memori bekerja: layanan yang bocor dihentikan di dalam batasnya, kasir aman|Kasir dimatikan lagi oleh OOM killer|MemoryMax gagal dipasang" data-h="3081067480" markdown="1">

Setelah memasang `MemoryMax=512M` pada sinkron-stok, log kernel mencatat `Memory cgroup out of memory: Killed process 3107 (sinkron-stok)`. Apa artinya?

<div class="petunjuk" markdown="1">Perhatikan kata Memory cgroup dan nama proses yang dihentikan.</div>

</div>

<div class="misi" data-id="mg16-9" data-pilihan="Tambahkan perawat ke grup medis dengan usermod -aG, lalu minta ia login ulang|Ubah izin folder rekam medis menjadi 777 agar semua bisa membuka|Berikan perawat hak sudo penuh" data-h="3296461434" markdown="1">

Perawat baru di klinik mendapat *Permission denied* saat membuka folder rekam medis (`drwxrws--- dokter medis`). `id` menunjukkan ia belum anggota grup `medis`. Perbaikan mana yang tepat?

<div class="petunjuk" markdown="1">Least privilege: beri hak lewat grup peran, bukan dengan membuka folder untuk semua orang.</div>

</div>

<div class="misi" data-id="mg16-10" data-dec="1" data-h="3303224637" markdown="1">

Database distributor di-backup setiap 6 jam (pukul 00.00, 06.00, 12.00, 18.00). Server rusak pukul 17.30. Berapa **jam** data paling banyak yang hilang?

<div class="petunjuk" markdown="1">Cari backup terakhir sebelum 17.30.</div>

</div>

<div class="misi" data-id="mg16-11" data-pilihan="Saya menjalankan logrotate karena disarankan.|Saya bisa menghapus debug.log atau mengosongkannya; saya mengosongkannya agar kasir tidak perlu di-restart, lalu menguji rotasi agar tidak penuh lagi, dengan risiko isi log lama hilang, dan sudah saya periksa disk turun ke 65%.|Saya menghapus semua log agar disk lega dan server lebih cepat." data-h="3528700937" markdown="1">

Pernyataan lisan mana yang menunjukkan jenjang **A** kriteria inisiatif pada insiden baru?

<div class="petunjuk" markdown="1">Jenjang A: alternatif penanganan dipertimbangkan dan risikonya bagi layanan dijelaskan, di atas langkah runtut dan bukti.</div>

</div>

<div class="misi" data-id="mg16-12" data-dec="0" data-h="2884611371" markdown="1">

LMS bimbel mati 3 jam saat pendaftaran gelombang baru. Biasanya masuk pendaftaran senilai Rp 4.000.000 per jam, 10% calon siswa batal mendaftar, dan laba kotornya 50%. Berapa **Rupiah** laba kotor yang hilang?

<div class="petunjuk" markdown="1">Nilai per jam × lama × bagian yang batal × persentase laba kotor.</div>

</div>

<div class="misi" data-id="mg16-13" data-pilihan="Kritis|Segera|Normal" data-h="1667649488" markdown="1">

Staf gudang distributor tidak bisa mencetak surat jalan, dan tiga truk menunggu berangkat. Penjualan dan bagian lain berjalan normal. Menurut matriks bab 13, apa prioritasnya?

<div class="petunjuk" markdown="1">Dampaknya satu bagian usaha. Urgensinya: apakah pekerjaan berhenti sekarang?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">16.5</span> Gladi terakhir <span class="sub-progres"></span></summary>

Gladi ini sama dengan bentuk penanganan langsung: jenis insiden dirahasiakan, tanpa tombol perintah dan petunjuk, 30 menit. Kerjakan seperti ujian: lima menit pertama, simpan data sebelum, ubah satu hal setiap kali, verifikasi dengan perintah yang sama, lalu tulis dampaknya.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg16/gladi-empat.svg" alt="Ulangi gladi sampai keempat jenis insiden pernah Anda temui. Skor di akhir menunjukkan bagian yang masih lemah." loading="lazy">
<figcaption markdown="span"><b>Gambar 16.5</b> Ulangi gladi sampai keempat jenis insiden pernah Anda temui. Skor di akhir menunjukkan bagian yang masih lemah.</figcaption>
</figure>

<div class="w" data-widget="incident" data-scenario="acak" data-mode="gladi"></div>

<div class="misi" data-id="mg16-14" data-goal="gladi-verified" markdown="1">

Selesaikan satu insiden acak di mode gladi sampai terverifikasi.

</div>

<div class="misi" data-id="mg16-15" data-pilihan="Perintah apa saja yang Anda jalankan|Apa yang terganggu, penyebabnya, apa yang sudah diperbaiki, buktinya, dan cara mencegahnya|Teori SO yang relevan" data-h="3651554803" markdown="1">

Laporan lisan 5 menit kepada pemilik usaha sebaiknya berisi ...

<div class="petunjuk" markdown="1">Pemilik usaha butuh dasar untuk memutuskan, bukan daftar perintah.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">16.6</span> Persiapan penanganan langsung dan pengumpulan <span class="sub-progres"></span></summary>

### Sebelum hari asesmen

- VM kasus menyala dan bisa diakses dengan akun Anda.
- Berkas baseline (`baseline-vmstat.txt`, `baseline-df.txt`, `baseline-free.txt`) dan waktu respons normal mudah ditemukan di VM.
- Anda hafal urutan lima menit pertama dan tabel pesan kesalahan bab 15.
- Keempat jenis insiden pernah Anda tangani di VM, bukan hanya di simulator.
- Log belajar berisi entri bertanggal dari minggu 13, 14 dan 15.

### Selama 45 menit

<figure class="gbr" markdown="1">
<img src="../assets/img/mg16/jadwal-45.svg" alt="Pembagian 45 menit penanganan langsung. Tindakan dan pencegahan mendapat waktu paling banyak, tetapi baru dimulai setelah ada data dan dugaan." loading="lazy">
<figcaption markdown="span"><b>Gambar 16.6</b> Pembagian 45 menit penanganan langsung. Tindakan dan pencegahan mendapat waktu paling banyak, tetapi baru dimulai setelah ada data dan dugaan.</figcaption>
</figure>

Penanganan langsung dilakukan **tanpa AI** (level 1). Yang dinilai adalah kemandirian dan keruntutan, bukan kecepatan mengetik. Dugaan yang gugur bukan kegagalan: katakan, lalu kembali ke tabel sumber daya.

### Laporan lisan 5 menit

Susun seperti ringkasan untuk pemilik di bab 13: apa yang terganggu dan sejak kapan; penyebab dalam satu kalimat; tindakan dan buktinya (angka sebelum–sesudah); perkiraan kerugian bila terulang, beserta asumsinya; risiko yang tersisa; saran atau keputusan yang diminta. Sebutkan juga alternatif yang Anda pertimbangkan dan mengapa tidak dipilih.

### Laporan tertulis, video dan log

Laporan PDF 6–8 halaman tanpa lampiran: ringkasan untuk pemilik (setengah halaman), laporan per insiden dengan tujuh langkah (4–5 halaman), pencegahan yang diterapkan beserta hasil ujinya (1 halaman), dan refleksi strategi belajar (setengah sampai satu halaman). Lampiran berisi penggunaan AI (alat, tujuan, prompt utama, bagian terpengaruh, cara verifikasi, atau "Tidak memakai AI"), hasil pendeteksi AI (teks AI paling banyak 30%), dan log belajar. Video paling lama 8 menit memperlihatkan satu insiden dari keluhan sampai bukti sesudah, dengan suara dan layar Anda sendiri.

<div class="misi" data-id="mg16-16" data-pilihan="Boleh, asalkan dicantumkan di lampiran AI|Tidak boleh: penanganan langsung minggu 16 adalah level 1, tanpa AI|Boleh hanya untuk mencari perintah, bukan untuk menulis" data-h="2200876584" markdown="1">

Selama penanganan langsung minggu 16, bolehkah Anda bertanya kepada AI perintah apa yang perlu dijalankan?

<div class="petunjuk" markdown="1">Baca kembali aturan AI tugas ALP: bagian mana yang berlevel 1?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">16.7</span> Nilai laporan ALP Anda <span class="sub-progres"></span></summary>

Pakai penilai di bawah untuk menilai draf laporan dan log belajar Anda sendiri sebelum mengumpulkan.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg16/rubrik-bukti.svg" alt="Untuk setiap kriteria, pilih jenjang dengan jujur dan tunjuk buktinya. Bila bukti tidak bisa ditunjuk, jenjangnya belum tercapai." loading="lazy">
<figcaption markdown="span"><b>Gambar 16.7</b> Untuk setiap kriteria, pilih jenjang dengan jujur dan tunjuk buktinya. Bila bukti tidak bisa ditunjuk, jenjangnya belum tercapai.</figcaption>
</figure>

<div class="w" data-widget="rubric" data-task="alp" data-src="../../assets/data/rubrik.json"></div>

<div class="misi" data-id="mg16-17" data-goal="rubric-done" markdown="1">

Isi penilaian diri untuk ALP: setiap kriteria punya jenjang dan komentar bukti (minimal 5 kata).

</div>

Setelah itu tulis tiga kalimat refleksi di log belajar: satu hal tentang SO yang kini Anda pahami, satu cara belajar yang berhasil, dan satu yang akan Anda ubah di mata kuliah berikutnya.

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Setiap keluhan bisnis dipetakan ke satu sumber daya (CPU, memori, penyimpanan, akses), lalu diukur, dijelaskan dengan mekanisme SO, diperbaiki dan diverifikasi.
- Laporan yang kuat memakai perintah yang sama sebelum dan sesudah, membedakan korban dari penyebab, dan memberi dasar untuk setiap angka.
- Jenjang A kriteria penerapan mekanisme SO menuntut pencegahan yang diterapkan dan diuji; jenjang A kriteria inisiatif menuntut alternatif dan risikonya.
- Kesalahan umum: bertindak sebelum mengukur, gejala ditulis sebagai akar masalah, restart dilaporkan sebagai solusi, verifikasi akses satu arah.
- Penanganan langsung 45 menit tanpa AI: lima menit pertama, satu dugaan, satu perubahan setiap kali, pencegahan, dampak.
- Laporan lisan untuk pemilik: apa yang terganggu, penyebab, tindakan dan bukti, risiko tersisa, saran.
- Log belajar yang berkala dan terverifikasi adalah bukti strategi belajar mandiri.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Memadamkan | Tindakan yang menghilangkan gejala sekarang tanpa mencegahnya terulang |
| Pencegahan | Perubahan permanen yang membuat insiden tidak berulang, dan sudah diuji |
| Akar masalah | Penyebab sebenarnya, dibedakan dari gejala dan korban |
| Verifikasi sebelum–sesudah | Perbandingan perintah pengukuran yang sama sebelum dan sesudah tindakan |
| Penanganan langsung | Asesmen minggu 16: satu insiden baru di VM, mandiri, tanpa AI |
| Lampiran AI | Bagian laporan yang menjelaskan alat, tujuan, prompt dan verifikasi penggunaan AI |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

Bab ini sudah cukup untuk kuis, aktivitas kelas dan tugas. Minggu asesmen tidak punya bacaan wajib.

- **Ulang.** Bab 13, subbab metode tujuh langkah dan melapor kepada pemilik; bab 14, subbab memilih tindakan; bab 15, subbab insiden yang belum dikenal.
- **Opsional.** R3 Canonical, *Ubuntu Server documentation*, How-to "User management" dan "Backups and version control", sebagai rujukan cepat saat menyiapkan pencegahan. https://documentation.ubuntu.com/server/
- **Ulang.** R6 Shotts, *The Linux Command Line*, bab 9 "Permissions" dan bab 10 "Processes", untuk menyegarkan perintah izin, proses dan sinyal sebelum penanganan langsung. https://linuxcommand.org/tlcl.php
- **Opsional.** R2 Arpaci-Dusseau, OSTEP, bab 9 "Lottery Scheduling" dan bab 22 "Swapping: Policies", untuk mengulang gagasan di balik bobot CPU dan tekanan memori. https://pages.cs.wisc.edu/~remzi/OSTEP/
- Referensi perintah: `man systemd.resource-control`, `man logrotate`, `man journalctl` di server Anda.

</details>


<div class="kode-selesai" data-week="16"></div>



## Di kelas

- Penanganan langsung satu insiden baru pada VM kasus (dinilai, tanpa AI)
- Laporan singkat temuan dan dampaknya kepada “pemilik usaha”
- Refleksi kelas dan survei akhir

## Untuk tugas

Minggu ini [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](../tugas/alp.md) dinilai. Yang dikumpulkan:

- Laporan PDF 6–8 halaman (tanpa lampiran)
- Tautan video maks. 8 menit
- Log belajar
- Penanganan langsung minggu 16 (dinilai di kelas)
