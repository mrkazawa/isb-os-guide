# Minggu 14 · Kasir lambat dan layanan mati: CPU dan memori

<span class="lbl wk">Mg 14</span> <span class="lbl sub" title="Mahasiswa mampu menerapkan prinsip kerja sistem operasi dalam pengelolaan sumber daya komputer (CPU, memori, penyimpanan, akses) untuk menangani insiden layanan server kasus bisnisnya secara mandiri, dengan bukti data sebelum–sesudah dan laporan dampak bagi organisasi.">CPMK-1.4</span> [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](../tugas/alp.md)

<div class="hook" markdown="1">
Dua keluhan dalam satu hari. Pukul 17.00: "Kasir lambat sekali setiap laporan harian jalan." Pukul 13.00: "Aplikasi kasir mati sendiri, harus dibuka ulang." Yang pertama soal CPU, yang kedua soal memori. Obatnya berbeda, dan salah obat bisa membuat usaha tutup sementara atau kehilangan laporan yang ditunggu pemilik. Minggu ini Anda belajar mekanisme SO yang mengatur siapa didahulukan dan siapa dibatasi.
</div>

<figure class="ilustrasi" markdown="1">
<img src="../assets/img/mg14/sampul.svg" alt="Satu hari, dua keluhan: kasir mati sendiri pukul 13.00 dan kasir lambat saat laporan berjalan pukul 17.00" loading="lazy">
<figcaption markdown="span">Satu hari, dua keluhan: kasir mati sendiri pukul 13.00 dan kasir lambat saat laporan berjalan pukul 17.00</figcaption>
</figure>

<div class="tw" style="--c1:34.9%;--c2:39.3%;--c3:25.8%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 14.1–14.7, jalankan simulatornya dan kerjakan 20 soal kuis.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 14<br>• Praktik di VM kasus: insiden CPU dan insiden memori, data sebelum–sesudah<br>• Mengisi log belajar | Tidak ada tugas baru: laporan insiden CPU dan memori dari sesi menjadi bagian 2–3 ALP |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menghitung pembagian CPU antarproses berdasarkan nilai *nice* dan memakai `nice`/`renice` dengan benar.
- Memilih sinyal yang tepat untuk menghentikan proses dan menjelaskan mengapa `kill` bukan perbaikan.
- Membaca berkas unit systemd dan menjelaskan pengaruh `Restart=`, `enable` dan *drop-in*.
- Membedakan `CPUWeight`, `CPUQuota`, `MemoryHigh`, `MemoryMax` dan `OOMScoreAdjust`, lalu memilih yang tepat untuk sebuah insiden.
- Menganalisis insiden CPU dan memori dengan tujuh langkah, termasuk alternatif tindakan dan risikonya.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Setiap kuis terbuka di jendela kecil; kuis berikutnya terbuka setelah yang sebelumnya selesai, dan jawaban salah memunculkan petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">14.1</span> Siapa didahulukan: prioritas proses <span class="sub-progres"></span></summary>

Di modul 2 Anda melihat penjadwal membagi CPU di antara proses yang siap jalan. Penjadwal Linux tidak membagi rata begitu saja: setiap proses punya **bobot** (*weight*) yang menentukan seberapa besar jatahnya ketika proses-proses berebut CPU yang sama. Bobot itu diatur lewat nilai **nice**.

Nilai nice berkisar dari −20 (paling diutamakan) sampai 19 (paling mengalah), dengan bawaan 0. Namanya dari kata *nice* (baik hati): proses dengan nice tinggi "berbaik hati" memberi giliran kepada proses lain. Setiap naik satu angka, bobotnya turun sekitar 1,25 kali.

| Nice | Bobot di kernel | Kesan |
|---|---|---|
| −10 | 9.548 | Sangat diutamakan |
| 0 | 1.024 | Bawaan semua proses |
| 5 | 335 | Mengalah |
| 10 | 110 | Banyak mengalah |
| 15 | 36 | Hampir selalu mengalah |
| 19 | 15 | Paling rendah |

### Menghitung jatah

Bila dua proses dalam kelompok yang sama berebut satu inti, jatah masing-masing adalah bobotnya dibagi jumlah bobot. Bila laporan diturunkan ke nice 15 (bobot 36), kasir mendapat 1.024 / (1.024 + 36) = 96,6% dan laporan 3,4%.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/jatah-cpu.svg" alt="Pembagian satu inti antara kasir dan laporan. Bobot hanya berlaku saat berebut; bila kasir menganggur, laporan boleh memakai semuanya." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.1</b> Pembagian satu inti antara kasir dan laporan. Bobot hanya berlaku saat berebut; bila kasir menganggur, laporan boleh memakai semuanya.</figcaption>
</figure>

Ingat juga: nice mengatur CPU saja. Proses yang lambat karena disk atau memori tidak tertolong oleh nice.

### Di Linux

```bash
nice -n 10 /opt/laporan/bin/laporan-harian
sudo renice +15 -p 2280
```

```text
2280 (process ID) old priority 0, new priority 15
```

`nice` menjalankan program baru dengan nice tertentu. `renice` mengubah nice proses yang **sudah berjalan**, berdasarkan PID. Pengguna biasa hanya boleh menaikkan nice prosesnya sendiri (mengalah). Menurunkan nice (meminta diutamakan) hanya boleh dilakukan root, supaya pengguna tidak bisa merebut CPU dari layanan penting. Contoh: pengguna biasa mencoba mengutamakan proses ekspor miliknya sendiri (PID 3150):

```text
$ renice -n -5 -p 3150
renice: failed to set priority for 3150 (process ID): Permission denied
```

Di `top`, nilai nice tampil di kolom `NI`, dan kolom `PR` berisi 20 + NI. Proses yang di-renice ke 15 tampil dengan `PR` 35 dan pemakaian CPU-nya pindah dari kolom `us` ke kolom `ni` di baris `%Cpu(s)`.

### Batas nice: tidak berlaku antarlayanan

Nice hanya membandingkan proses **di dalam kelompok yang sama**. systemd menempatkan setiap layanan dalam kelompoknya sendiri (*cgroup*, dibahas dua subbab lagi), jadi `renice` pada proses laporan tidak mengubah jatah layanan kasir. Dalam uji dua layanan yang berebut satu inti, waktu respons tiruan kasir 105 ms sebelum dan 106 ms sesudah `renice +15` pada laporan. Mudah sekali menulis "sudah di-renice" di laporan dan mengira insidennya selesai; ukur lagi.

Selain itu `renice` hilang ketika laporan berjalan lagi besok sebagai proses baru. Untuk layanan, pakai `CPUWeight` atau `CPUQuota` (subbab setelah berkas unit).

Nice tetap berguna untuk pekerjaan dalam satu sesi. Misalnya admin klinik menjalankan dua skrip rekap dari terminal yang sama, dan yang tidak mendesak diberi `nice -n 10`.

<div class="misi" data-id="mg14-1" data-dec="1" data-h="3707825435" markdown="1">

Dua proses dalam kelompok yang sama berebut satu inti: aplikasi kasir dengan nice 0 (bobot 1.024) dan ekspor laporan dengan nice 10 (bobot 110). Berapa persen jatah CPU yang didapat ekspor laporan? Tulis dengan satu desimal.

<div class="petunjuk" markdown="1">Jatah = bobot sendiri / jumlah kedua bobot × 100.</div>

</div>

<div class="misi" data-id="mg14-2" data-pilihan="Nice proses berubah menjadi −5 dan kasir lebih cepat|Ditolak, karena hanya root yang boleh menurunkan nice dan proses itu pun bukan milik Ani|Proses langsung dihentikan oleh kernel" data-h="1390632999" markdown="1">

Ani (pengguna biasa, tanpa sudo) menjalankan `renice -n -5 -p 1312` agar kasirnya lebih cepat. Apa yang terjadi?

<div class="petunjuk" markdown="1">Menurunkan nice berarti meminta diutamakan. Siapa yang boleh melakukannya?</div>

</div>

<div class="misi" data-id="mg14-3" data-dec="0" data-h="2515707415" markdown="1">

Setelah `sudo renice +8 -p 2280`, berapa nilai kolom `PR` untuk proses 2280 di `top`?

<div class="petunjuk" markdown="1">Di top, PR = 20 + NI.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">14.2</span> Sinyal: menghentikan dengan benar <span class="sub-progres"></span></summary>

Di modul 2 Anda mengenal **sinyal** (*signal*): pesan singkat dari kernel atau pengguna kepada sebuah proses. Dalam penanganan insiden, sinyal adalah cara paling cepat menghentikan proses, sehingga paling sering disalahgunakan.

| Sinyal | Nomor | Arti | Bisa ditangkap proses? |
|---|---|---|---|
| `SIGHUP` | 1 | Banyak layanan memakainya untuk membaca ulang konfigurasi | Ya |
| `SIGINT` | 2 | Interupsi, sama dengan menekan Ctrl+C | Ya |
| `SIGKILL` | 9 | Matikan seketika, tanpa kesempatan membereskan | Tidak |
| `SIGTERM` | 15 | Permintaan berhenti dengan sopan (bawaan `kill`) | Ya |
| `SIGCONT` | 18 | Lanjutkan proses yang dijeda | Ya |
| `SIGSTOP` | 19 | Jeda proses | Tidak |

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/sinyal.svg" alt="SIGTERM memberi proses kesempatan membereskan pekerjaannya; SIGKILL memotongnya di tengah jalan." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.2</b> `SIGTERM` memberi proses kesempatan membereskan pekerjaannya; `SIGKILL` memotongnya di tengah jalan.</figcaption>
</figure>

### Di Linux

```bash
kill 2280
kill -9 2280
pkill -f laporan-harian
sudo systemctl stop laporan
sudo systemctl kill --signal=SIGHUP nginx
```

Untuk layanan yang dikelola systemd, pakai `systemctl stop`, bukan `kill`. systemd tahu semua proses milik layanan itu (termasuk proses anak), mengirim `SIGTERM`, menunggu, lalu `SIGKILL` bila perlu. `kill` hanya mengenai satu PID, dan systemd bisa menganggap layanan itu "gagal" lalu menyalakannya lagi.

### Mengapa kill bukan perbaikan

Mematikan laporan yang memakan CPU memang membuat kasir cepat dalam hitungan detik. Tetapi dalam bahasa bisnis: laporan yang ditunggu pemilik pukul 18.00 tidak jadi, dan besok pukul 17.00 masalahnya terulang. Itu **memadamkan gejala**, bukan menyelesaikan insiden.

Ada tiga alasan `kill` jarang menjadi jawaban yang benar:

1. **Pekerjaan bisnisnya hilang.** Laporan, sinkronisasi stok atau backup yang dimatikan tidak menghasilkan apa-apa.
2. **Penyebabnya tetap ada.** Jadwal, kebocoran memori atau konfigurasi yang salah tidak berubah.
3. **Bisa kembali sendiri.** Layanan dengan `Restart=always` dinyalakan lagi oleh systemd dalam hitungan detik, dan Anda kembali ke titik awal.

`kill` tetap sah dalam keadaan darurat, misalnya proses yang jelas rusak dan menghabiskan sumber daya, asalkan dilaporkan sebagai pertolongan pertama dan diikuti perbaikan penyebabnya.

### Sinyal yang jarang dipikirkan

Tidak semua sinyal berarti "mati". Ekspor data besar yang mengganggu input pesanan pagi bisa dijeda dengan `kill -STOP <PID>`, lalu dilanjutkan dengan `kill -CONT <PID>` setelah jam sibuk, tanpa kehilangan pekerjaannya. Catat tindakan ini, karena proses yang lupa dilanjutkan akan diam selamanya; cara ini juga tidak cocok untuk proses yang memegang koneksi database lama.

Proses berstatus `D` (menunggu disk) tidak menanggapi sinyal apa pun, termasuk `SIGKILL`, sampai operasi disknya selesai. Bila `kill -9` "tidak mempan", periksa statusnya di `ps`: masalahnya ada di disk, bukan di proses itu.

<div class="misi" data-id="mg14-4" data-pilihan="SIGKILL (9), agar pasti berhenti|SIGTERM (15), agar proses sempat menyelesaikan dan menutup datanya|SIGSTOP (19), agar proses berhenti selamanya" data-h="3270296925" markdown="1">

Proses impor pesanan di server distributor harus dihentikan. Sinyal apa yang dikirim **pertama kali**?

<div class="petunjuk" markdown="1">Sinyal mana yang bisa ditangkap proses untuk membereskan pekerjaannya?</div>

</div>

<div class="misi" data-id="mg14-5" data-pilihan="Kasir cepat lagi dan tidak ada masalah lain|Kasir cepat lagi, tetapi laporan pemilik tidak jadi|Server mati" data-h="4059817307" markdown="1">

Apa akibat bisnisnya jika Anda menyelesaikan insiden CPU dengan `kill` pada proses laporan?

<div class="petunjuk" markdown="1">Proses laporan sedang membuat sesuatu yang ditunggu pemilik.</div>

</div>

<div class="misi" data-id="mg14-6" data-pilihan="Proses hilang selamanya sampai server di-restart|systemd menyalakan layanan itu lagi dalam beberapa detik|Kernel memindahkan layanan ke swap" data-h="2366625492" markdown="1">

Layanan sinkronisasi stok memakai `Restart=always`. Staf menjalankan `sudo kill 2417` pada proses utamanya. Apa yang paling mungkin terjadi?

<div class="petunjuk" markdown="1">Restart=always berarti systemd menyalakan ulang layanan setiap kali prosesnya berhenti, kecuali dihentikan dengan systemctl stop.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">14.3</span> Layanan systemd: unit dan konfigurasi <span class="sub-progres"></span></summary>

Di Ubuntu Server, aplikasi bisnis yang harus selalu hidup dijalankan sebagai **layanan** (*service*) oleh systemd, proses pertama (PID 1). Setiap layanan dijelaskan dalam **berkas unit** (*unit file*) berformat teks, tempat batas sumber daya dan perilaku saat gagal ditetapkan.

```bash
cat /etc/systemd/system/pos.service
```

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/unit-anotasi.svg" alt="Isi pos.service dan arti setiap barisnya." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.3</b> Isi `pos.service` dan arti setiap barisnya.</figcaption>
</figure>

Pilihan `Restart=` yang umum: `no` (bawaan), `on-failure`, dan `always`. Dengan `on-failure`, layanan dinyalakan ulang bila prosesnya gagal atau dimatikan sinyal tak wajar (misalnya `SIGKILL` dari OOM killer), tetapi **tidak** bila dihentikan rapi lewat `systemctl stop` atau berhenti normal. Itulah sebabnya di insiden memori nanti kasir "hidup lagi" 20 detik setelah dimatikan OOM killer, sementara transaksi yang sedang berjalan tetap hilang.

### Perintah pengelolaan

| Perintah | Fungsi |
|---|---|
| `systemctl start/stop/restart pos` | Menyalakan, menghentikan, menyalakan ulang sekarang |
| `systemctl enable/disable pos` | Mengatur apakah ikut menyala saat boot (tidak menyalakan sekarang) |
| `systemctl enable --now pos` | Enable dan langsung start |
| `systemctl cat pos` | Menampilkan berkas unit beserta semua *drop-in*-nya |
| `systemctl edit pos` | Membuat *drop-in* untuk mengubah sebagian pengaturan |
| `systemctl daemon-reload` | Membaca ulang berkas unit setelah diedit langsung |
| `systemctl show pos -p Restart` | Menampilkan nilai satu pengaturan |

### Drop-in: mengubah tanpa merusak

Berkas unit dari paket (di `/usr/lib/systemd/system/`) bisa tertimpa saat pembaruan. Karena itu perubahan ditulis di **drop-in**: berkas kecil di folder `NAMA.service.d/` yang menimpa sebagian pengaturan. `sudo systemctl edit pos` membuat `/etc/systemd/system/pos.service.d/override.conf` dan membuka editor. Isinya cukup bagian yang diubah, misalnya:

```text
[Service]
CPUWeight=500
```

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/drop-in.svg" alt="Drop-in menimpa sebagian berkas unit. systemctl cat menampilkan keduanya, dengan baris # sebagai penunjuk lokasi." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.4</b> Drop-in menimpa sebagian berkas unit. `systemctl cat` menampilkan keduanya, dengan baris `#` sebagai penunjuk lokasi.</figcaption>
</figure>

Berkas di `/etc/systemd/system/` selalu menang atas `/usr/lib/systemd/system/`.

### Setiap layanan punya kelompok sendiri

systemd menempatkan semua proses satu layanan dalam satu **cgroup** (*control group*), misalnya `/system.slice/pos.service` (lihat baris `CGroup:` di `systemctl status`). Kernel bisa mengukur dan membatasi CPU, memori dan I/O per cgroup; inilah dasar `CPUQuota` dan `MemoryMax` di subbab berikutnya.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/cgroup.svg" alt="Setiap layanan punya cgroup sendiri. systemd-cgtop menampilkan pemakaian per kelompok, mirip top." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.5</b> Setiap layanan punya cgroup sendiri. `systemd-cgtop` menampilkan pemakaian per kelompok, mirip `top`.</figcaption>
</figure>

<div class="misi" data-id="mg14-7" data-h="2528953393,670234099,3002076746,4145890924,2743215709" markdown="1">

Perintah systemd apa yang menampilkan berkas unit layanan `pos` **beserta semua drop-in-nya** sekaligus? Tulis perintahnya.

<div class="petunjuk" markdown="1">Namanya sama dengan perintah untuk menampilkan isi berkas biasa, didahului systemctl.</div>

</div>

<div class="misi" data-id="mg14-8" data-pilihan="sudo systemctl start sinkron-stok|sudo systemctl enable sinkron-stok|sudo systemctl daemon-reload" data-h="1012931771" markdown="1">

Layanan sinkron-stok berjalan sekarang, tetapi setiap kali server di-restart, layanan itu tidak ikut menyala. Perintah mana yang memperbaikinya?

<div class="petunjuk" markdown="1">Yang dibutuhkan adalah ikut menyala saat boot, bukan menyala sekarang.</div>

</div>

<div class="misi" data-id="mg14-9" data-pilihan="Ya, karena Restart=on-failure selalu menyalakan ulang|Tidak, karena penghentian lewat systemctl stop dianggap disengaja|Ya, tetapi setelah server di-restart" data-h="1785066121" markdown="1">

`pos.service` memakai `Restart=on-failure`. Admin menjalankan `sudo systemctl stop pos`. Apakah systemd menyalakannya ulang 20 detik kemudian?

<div class="petunjuk" markdown="1">on-failure hanya bereaksi pada kegagalan: kode keluar tidak nol, sinyal tak wajar, atau batas waktu.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">14.4</span> Membatasi CPU layanan: CPUWeight dan CPUQuota <span class="sub-progres"></span></summary>

`renice` tidak berpengaruh antarlayanan dan hilang saat proses selesai. Untuk layanan, systemd menyediakan dua pengaturan CPU yang berlaku untuk seluruh cgroup layanan dan tersimpan permanen.

**CPUWeight** adalah bobot relatif layanan, dari 1 sampai 10.000, dengan bawaan 100. Cara kerjanya mirip nice tetapi untuk kelompok: layanan dengan `CPUWeight=20` mendapat seperlima jatah layanan berbobot 100 **saat berebut**. Bila CPU sedang longgar, layanan berbobot kecil tetap boleh memakai semuanya. Bobot hanya dibandingkan di antara cgroup yang induknya sama; semua layanan biasa berinduk di `system.slice`, jadi periksa baris `CGroup:` bila hasilnya tidak sesuai.

**CPUQuota** adalah batas atas mutlak, dalam persen satu inti. `CPUQuota=30%` berarti layanan paling banyak memakai 0,3 inti, `CPUQuota=200%` berarti 2 inti, **walaupun CPU sedang menganggur**. Batas ini pasti, tetapi ada harganya: pekerjaan berat menjadi jauh lebih lama.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/weight-vs-quota.svg" alt="Perilaku CPUWeight=20 dan CPUQuota=30% pada layanan laporan, saat berebut dengan kasir dan saat CPU longgar." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.6</b> Perilaku `CPUWeight=20` dan `CPUQuota=30%` pada layanan laporan, saat berebut dengan kasir dan saat CPU longgar.</figcaption>
</figure>

| Mekanisme | Cakupan | Berlaku kapan | Tetap setelah restart? | Kelemahan |
|---|---|---|---|---|
| `renice` | Satu proses | Saat berebut, dalam satu cgroup | Tidak | Tidak berpengaruh antarlayanan |
| `Nice=` di unit | Proses layanan | Saat berebut, dalam satu cgroup | Ya | Tidak berpengaruh antarlayanan |
| `CPUWeight=` | Seluruh layanan | Saat berebut | Ya | Tidak membatasi bila CPU longgar |
| `CPUQuota=` | Seluruh layanan | Selalu | Ya | Pekerjaan menjadi lebih lambat walaupun CPU kosong |

### Di Linux

```bash
sudo systemctl set-property laporan.service CPUQuota=30%
systemctl show -p CPUQuotaPerSecUSec laporan.service
```

```text
CPUQuotaPerSecUSec=300ms
```

`set-property` langsung berlaku pada layanan yang sedang berjalan **dan** disimpan sebagai drop-in di `/etc/systemd/system.control/laporan.service.d/`, jadi tetap berlaku besok. Tambahkan `--runtime` bila hanya ingin mencoba sampai server restart. `CPUQuotaPerSecUSec=300ms` berarti layanan boleh memakai 300 ms waktu CPU per detik, sama dengan 30% satu inti.

### Harga sebuah kuota

Misalkan laporan harian Sinar Jaya biasanya memakai sekitar 3,4 inti (340%) selama 40 menit, jadi butuh 3,4 × 40 = 136 menit-inti. Dengan `CPUQuota=100%`, laporan selesai dalam 136 menit; dengan `CPUQuota=30%`, sekitar 453 menit.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/harga-kuota.svg" alt="Harga sebuah kuota: kasir aman, tetapi laporan selesai jauh setelah ditunggu pemilik." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.7</b> Harga sebuah kuota: kasir aman, tetapi laporan selesai jauh setelah ditunggu pemilik.</figcaption>
</figure>

Laporan ditunggu pukul 18.00, jadi waktunya hanya 60 menit dan kuotanya paling kecil 136 ÷ 60 ≈ 2,3 inti (230%). Untuk kasus ini `CPUWeight` lebih cocok: kasir didahulukan saat berebut, dan laporan tetap memakai CPU yang menganggur. Tulis pertimbangan seperti ini di laporan Anda, lengkap dengan jam selesainya.

### Contoh insiden CPU dengan tujuh langkah

**Keluhan** pukul 17.04 dari Ani: kasir lambat sekali setiap laporan harian jalan. **Data**: `top` menunjukkan `laporan-harian` (PID 2280) sekitar 340% CPU dengan nice 0, respons kasir sekitar 2.300 ms (baseline 120 ms); RAM dan disk normal. **Akar masalah**: layanan laporan merebut hampir semua CPU dengan prioritas sama dengan kasir. **Prinsip SO**: penjadwal membagi CPU menurut bobot; pekerjaan yang tidak mendesak harus mengalah. **Tindakan**: `sudo systemctl set-property laporan.service CPUWeight=20`. `CPUQuota=30%` juga memulihkan kasir, tetapi tidak dipilih karena laporan baru selesai lewat tengah malam, padahal pemilik menunggunya pukul 18.00. **Verifikasi**: respons kasir turun ke sekitar 230 ms (batas normal 300 ms), dan laporan selesai sebelum 18.00. **Dampak dan pencegahan**: bobot tersimpan permanen sehingga besok pukul 17.00 laporan kembali mengalah, tanpa memperlambatnya saat CPU longgar.

### Coba: kasir lambat saat laporan jalan

Tangani insiden ini di simulator. Bandingkan `renice`, `CPUQuota=30%` dan `CPUWeight=20`. Perhatikan mana yang tidak menolong kasir, mana yang memulihkannya, dan mana yang membuat laporan terlambat.

<div class="w" data-widget="incident" data-scenario="cpu"></div>

<div class="misi" data-id="mg14-10" data-goal="inc-cpu-verified" markdown="1">

Tangani insiden CPU sampai waktu respons kasir normal **dan** terverifikasi, tanpa menghentikan laporan.

<div class="petunjuk" markdown="1">Cari proses dengan %CPU tertinggi. Turunkan bobot layanannya atau batasi CPU-nya.</div>

</div>

<div class="misi" data-id="mg14-11" data-dec="1" data-h="1787944530" markdown="1">

Server kafe punya 4 vCPU. Layanan rekap stok diberi `CPUQuota=150%`. Paling banyak berapa persen dari **seluruh kapasitas CPU server** yang boleh dipakai layanan itu?

<div class="petunjuk" markdown="1">150% berarti 1,5 inti. Server punya 4 inti.</div>

</div>

<div class="misi" data-id="mg14-12" data-dec="0" data-h="233362851" markdown="1">

Laporan Sinar Jaya butuh 136 menit-inti (3,4 inti selama 40 menit). Jika layanannya diberi `CPUQuota=200%`, kira-kira berapa **menit** laporan itu selesai?

<div class="petunjuk" markdown="1">100% berarti satu inti. Menit-inti dibagi jumlah inti yang boleh dipakai.</div>

</div>

<div class="misi" data-id="mg14-13" data-pilihan="CPUQuota, karena batasnya tetap berlaku sepanjang hari|CPUWeight, karena hanya mengalah saat berebut dan bebas memakai CPU kosong di malam hari|Tidak perlu keduanya, cukup kill setiap jam sibuk" data-h="2397498920" markdown="1">

Hotel kecil menjalankan laporan okupansi yang berat. Siang hari laporan itu tidak boleh mengganggu check-in, tetapi malam hari server hampir kosong dan laporan harus cepat selesai. Pengaturan mana yang lebih cocok?

<div class="petunjuk" markdown="1">Bandingkan kolom Berlaku kapan pada tabel di atas.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">14.5</span> Memori habis: swap dan OOM killer <span class="sub-progres"></span></summary>

Masalah memori jarang datang sebagai "server lambat" saja; keluhan khasnya justru "aplikasi mati sendiri". Ikuti apa yang dilakukan kernel ketika memori makin penuh.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/tahap-memori.svg" alt="Lima tahap ketika memori makin penuh, beserta tandanya di Linux." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.8</b> Lima tahap ketika memori makin penuh, beserta tandanya di Linux.</figcaption>
</figure>

Pada tahap 4, `kswapd0` tampak sibuk di `top` dan waktu respons melonjak. Pesan tahap 5 dicari dengan `journalctl -k`.

**OOM killer** (*out-of-memory killer*) adalah bagian kernel yang dipanggil ketika memori tidak bisa disediakan lagi. Ia tidak mencari proses yang "bersalah". Ia memberi setiap proses **skor** yang terutama bergantung pada besar memori (RAM dan swap) yang dipakai proses itu, lalu mematikan proses dengan skor tertinggi memakai `SIGKILL`. Akibatnya, korban bisa saja aplikasi kasir yang besar dan sehat, sementara penyebabnya tetap hidup.

Skor bisa digeser dengan **oom_score_adj** (−1000 sampai 1000). Nilai negatif melindungi proses; −1000 berarti tidak pernah dipilih. Di systemd pengaturannya `OOMScoreAdjust=`. Masalahnya, perlindungan ini bisa salah tempat. Bila vendor memberi layanan sinkronisasi stok `OOMScoreAdjust=-900` agar "tidak pernah mati", dan justru layanan itu yang bocor memori, maka kernel terpaksa mengorbankan proses lain. Skor akhirnya bisa dibaca di `/proc/PID/oom_score`; pakai hanya untuk membandingkan proses, yang terbesar mati lebih dulu.

### Kebocoran memori

**Kebocoran memori** (*memory leak*) terjadi ketika program terus meminta memori dan tidak pernah melepaskannya, misalnya cache yang tidak pernah dikosongkan.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/kebocoran.svg" alt="Pola memori proses yang sehat dibandingkan proses yang bocor." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.9</b> Pola memori proses yang sehat dibandingkan proses yang bocor.</figcaption>
</figure>

Untuk membuktikan kebocoran, satu kali `ps` tidak cukup. Ukur beberapa kali dengan jeda, misalnya setiap menit, dan catat kolom `RSS` atau `%MEM` proses yang dicurigai. Log aplikasi kadang ikut membantu, misalnya jumlah entri cache yang terus bertambah.

### Mengenali tahap 4 dari keluaran

Ingat keluaran "beban berat" di modul 3. `free -m` menunjukkan available hanya 118 MiB dan swap terpakai 1.290 MiB; `vmstat` menunjukkan `si` 1.840 dan `so` 2.610 dengan `wa` 35. Gabungan angka ini berarti server sudah di tahap thrashing. Pada titik itu pengguna mengeluh lambat, dan bila kebocoran berlanjut beberapa menit lagi, keluhannya berubah menjadi "aplikasi mati sendiri". Menangkap tahap 4 dari pemantauan memberi kesempatan bertindak sebelum OOM killer memilih korban.

### Di Linux

```bash
journalctl -k --grep=oom
ps -eo pid,ni,%cpu,%mem,cmd --sort=-%mem | head
cat /proc/2417/oom_score_adj
systemctl show -p OOMScoreAdjust sinkron-stok
```

Cuplikan log kernel dari server kasir Sinar Jaya:

```text
Dec 17 13:15:11 kasir-srv kernel: sinkron-stok invoked oom-killer: gfp_mask=0x140cca(GFP_HIGHUSER_MOVABLE|__GFP_COMP), order=0, oom_score_adj=-900
Dec 17 13:15:11 kasir-srv kernel: Out of memory: Killed process 1312 (pos) total-vm:4821340kB, anon-rss:819200kB, file-rss:0kB, shmem-rss:0kB, UID:998 pgtables:3120kB oom_score_adj:0
```

Cara membacanya: baris pertama menyebut proses yang **meminta memori** saat memori habis (`sinkron-stok`, dengan `oom_score_adj=-900`). Baris kedua menyebut **korban**: PID 1312 (`pos`, aplikasi kasir) dengan `oom_score_adj:0`. Di sisi systemd, `journalctl -u pos` mencatat `Failed with result 'oom-kill'` lalu menyalakan ulang kasir 20 detik kemudian karena `Restart=on-failure`.

Bandingkan dengan keluhan Ani: "aplikasi kasir mati sendiri, dua transaksi hilang". Kasir tidak salah apa-apa; ia korban.

<div class="misi" data-id="mg14-14" data-pilihan="Korban: sinkron-stok; pemicu: pos|Korban: pos (aplikasi kasir); pemicu permintaan memori: sinkron-stok|Korban dan pemicu sama-sama pos" data-h="3991640863" markdown="1">

Baca dua baris log kernel di atas. Siapa korban OOM killer, dan proses mana yang sedang meminta memori saat itu terjadi?

<div class="petunjuk" markdown="1">Baris invoked oom-killer menyebut peminta memori; baris Killed process menyebut korban.</div>

</div>

<div class="misi" data-id="mg14-15" data-pilihan="Karena kasir memakai CPU paling besar|Karena oom_score_adj −900 menurunkan skor sinkron-stok jauh di bawah kasir, sehingga kasir yang memakai 800 MiB menjadi skor tertinggi|Karena OOM killer selalu memilih proses dengan PID terkecil" data-h="3260490467" markdown="1">

Sinkron-stok memakai memori jauh lebih besar daripada kasir, tetapi yang dimatikan justru kasir. Mengapa?

<div class="petunjuk" markdown="1">OOM killer memilih skor tertinggi. Apa efek oom_score_adj negatif pada skor?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">14.6</span> Membatasi memori layanan: MemoryHigh dan MemoryMax <span class="sub-progres"></span></summary>

Solusi yang tepat untuk layanan yang bocor bukan melindungi korban satu per satu, melainkan **mengurung** layanan yang bocor agar kerusakannya tidak menyebar. systemd menyediakan batas memori per cgroup layanan.

| Pengaturan | Perilaku saat batas tercapai | Cocok untuk |
|---|---|---|
| `MemoryHigh=` | Kernel menekan layanan: memorinya direklamasi paksa dan layanan diperlambat, tetapi tidak dimatikan | Batas lunak, peringatan dini |
| `MemoryMax=` | Batas keras: bila terlewati, OOM killer bekerja **hanya di dalam layanan itu** | Mengurung layanan yang bocor |
| `MemorySwapMax=` | Membatasi swap yang boleh dipakai layanan | Mencegah satu layanan menghabiskan swap |
| `OOMScoreAdjust=` | Mengubah peluang dipilih OOM killer global | Melindungi layanan penting (misalnya kasir) |

Nilai ditulis dengan satuan `K`, `M`, `G` (misalnya `512M`) atau persen dari RAM.

`MemoryMax` hanya menghitung RAM. Layanan yang bocor dan sudah menyentuh batas itu masih bisa mendorong memorinya ke swap, sehingga swap server habis dan layanan lain ikut lambat. Karena itu pasangkan dengan `MemorySwapMax=0` atau nilai kecil.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/kurungan.svg" alt="Tanpa batas, kebocoran sinkron-stok mengorbankan kasir. Dengan MemoryMax, kebocoran terkurung di layanannya sendiri." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.10</b> Tanpa batas, kebocoran sinkron-stok mengorbankan kasir. Dengan `MemoryMax`, kebocoran terkurung di layanannya sendiri.</figcaption>
</figure>

Saat sinkron-stok melewati batas, log kernel berbunyi `Memory cgroup out of memory: Killed process ... (sinkron-stok)`, lalu systemd menyalakannya ulang sesuai `Restart=`. Kebocorannya tetap harus diperbaiki vendor, tetapi kerusakannya terkurung.

### Memilih angka batas

Batas yang terlalu kecil mematikan layanan yang sehat; batas terlalu besar tidak melindungi apa-apa. Pakai baseline: ambil pemakaian puncak layanan dalam kondisi normal, lalu beri ruang, misalnya 1,5 kali. Bila sinkron-stok normalnya memuncak di 340 MiB, batasnya 340 × 1,5 = 510 MiB, dibulatkan menjadi `512M`. Pastikan jumlah semua batas masih masuk akal dibanding RAM server (3.936 MiB di Sinar Jaya).

Jangan memasang `MemoryMax` kecil pada aplikasi kasir yang sehat. Kasir yang normalnya memakai 800 MiB dan diberi batas 500M akan dimatikan kernel di dalam batasnya sendiri: Anda menciptakan insiden baru.

### MemoryHigh dan MemoryMax bersama-sama

Kedua batas sering dipasang berpasangan, misalnya `MemoryHigh=400M` dan `MemoryMax=512M`.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/high-max.svg" alt="Lewat MemoryHigh, layanan ditekan dan melambat; baru di MemoryMax ia dimatikan di dalam cgroup-nya." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.11</b> Lewat `MemoryHigh`, layanan ditekan dan melambat; baru di `MemoryMax` ia dimatikan di dalam cgroup-nya.</figcaption>
</figure>

Bagi layanan latar seperti sinkronisasi stok, melambat sebentar jauh lebih baik daripada mati.

Di klinik, sebaliknya, layanan antrean pasien layak diberi `OOMScoreAdjust` negatif agar terlindungi, karena antrean pagi adalah layanan paling penting bagi pasien.

### Di Linux

```bash
sudo systemctl set-property sinkron-stok.service MemoryMax=512M MemorySwapMax=0
systemctl status sinkron-stok
```

```text
● sinkron-stok.service - Sinkronisasi stok gudang-kasir
     Loaded: loaded (/etc/systemd/system/sinkron-stok.service; enabled; preset: enabled)
    Drop-In: /etc/systemd/system.control/sinkron-stok.service.d
             └─50-MemoryMax.conf, 50-MemorySwapMax.conf
     Active: active (running) since Thu 2026-12-17 13:24:40 WIB; 2min ago
   Main PID: 3107 (sinkron-stok)
     Memory: 498.2M (max: 512.0M swap max: 0B available: 13.7M peak: 511.9M)
```

Baris `Drop-In` membuktikan batas tersimpan permanen, dan baris `Memory` menunjukkan batasnya bekerja.

### Restart hanya menunda

Pertolongan pertama yang wajar untuk layanan bocor adalah `sudo systemctl restart sinkron-stok`, tetapi kebocorannya mulai lagi dari nol. Di simulator, RAM kembali kritis sekitar satu menit setelah restart; di server nyata bisa beberapa jam. Bila hanya restart yang dilaporkan, insiden itu belum dicegah.

### Coba: kasir mati sendiri

Kali ini Anda hanya mendapat keluhannya. Tentukan sendiri apa yang diukur.

<div class="w" data-widget="incident" data-scenario="mem"></div>

<div class="misi" data-id="mg14-16" data-goal="inc-mem-verified" markdown="1">

Tangani insiden memori sampai kasir aman **dan** terverifikasi.

<div class="petunjuk" markdown="1">Siapa yang membunuh kasir? Lihat log kernel. Siapa yang memakan memori? Lihat proses dengan %MEM terbesar.</div>

</div>

<div class="misi" data-id="mg14-17" data-pilihan="Restart sinkron-stok saja|Pasang MemoryMax pada sinkron-stok|Tambah swap sebanyak-banyaknya" data-h="3099016574" markdown="1">

Tindakan mana yang **mencegah** insiden memori terulang, bukan hanya memadamkannya?

<div class="petunjuk" markdown="1">Setelah restart, tunggu satu menit dan lihat grafik RAM.</div>

</div>

<div class="misi" data-id="mg14-18" data-dec="0" data-h="245295322" markdown="1">

Baseline menunjukkan layanan antrean pesanan kafe memuncak di 420 MiB dalam kondisi normal. Dengan aturan "puncak × 1,5", berapa **MiB** batas `MemoryMax` yang Anda usulkan sebelum dibulatkan?

<div class="petunjuk" markdown="1">Kalikan puncak normal dengan 1,5.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">14.7</span> Memilih tindakan: memadamkan, menahan, mencegah <span class="sub-progres"></span></summary>

Setiap insiden biasanya punya beberapa tindakan yang "berhasil". Rubrik ALP memberi jenjang A pada kriteria inisiatif bila Anda **mempertimbangkan alternatif dan menjelaskan risikonya bagi layanan**. Karena itu biasakan menyusun pilihan sebelum bertindak.

| Jenis tindakan | Contoh CPU | Contoh memori | Kapan dipakai | Risiko |
|---|---|---|---|---|
| Memadamkan | `kill` laporan | `restart` sinkron-stok | Darurat, pelanggan sedang menunggu | Pekerjaan hilang, insiden kembali |
| Menahan | `CPUWeight=20` dengan `--runtime` | `OOMScoreAdjust` negatif untuk kasir | Memberi waktu sambil mencari penyebab | Tidak permanen atau hanya memindah korban |
| Mencegah | `CPUQuota`/`CPUWeight` di layanan | `MemoryMax` dan `MemorySwapMax` di layanan bocor | Setelah akar masalah jelas | Batas salah ukur bisa memperlambat atau mematikan layanan |
| Memperbaiki penyebab | Jadwal laporan dipindah, query diperbaiki | Vendor memperbaiki kebocoran | Jangka menengah | Butuh pihak lain dan waktu |

<figure class="gbr" markdown="1">
<img src="../assets/img/mg14/urutan-tindakan.svg" alt="Empat jenis tindakan, dari yang tercepat sampai yang paling tuntas. Laporan yang baik menyebut beberapa di antaranya dan alasan memilihnya." loading="lazy">
<figcaption markdown="span"><b>Gambar 14.12</b> Empat jenis tindakan, dari yang tercepat sampai yang paling tuntas. Laporan yang baik menyebut beberapa di antaranya dan alasan memilihnya.</figcaption>
</figure>

### Menimbang risiko bagi layanan

Setiap tindakan punya akibat sampingan yang perlu diperiksa saat verifikasi, bukan hanya gejala utamanya.

- Setelah `CPUQuota`, periksa juga apakah laporan masih selesai tepat waktu (`journalctl -u laporan`).
- Setelah `MemoryMax`, periksa apakah layanan yang dibatasi masih bekerja (log sinkronisasi masih mencatat "selesai") dan seberapa sering ia di-restart.
- Setelah `restart`, catat jamnya dan periksa lagi beberapa menit kemudian apakah gejala kembali.
- Setelah perubahan apa pun, pastikan layanan lain (database, web) tetap `active (running)`.

### Menimbang biaya

Batas seperti `CPUWeight` dan `MemoryMax` tidak menambah biaya pembelian, jadi hampir selalu layak dipasang. Pencegahan yang harus dibeli, misalnya tambahan RAM, server cadangan atau kontrak vendor, perlu dibandingkan dengan kerugian setahun yang dicegahnya (bab 13). Tulis perbandingan itu di saran kepada pemilik: "RAM tambahan Rp 900.000 mencegah kasir mati yang merugikan sekitar Rp 1.085.000 per jam" lebih mudah diputuskan daripada "RAM perlu ditambah".

### Contoh penalaran untuk kasus lain

Di lembaga bimbingan belajar, unggah tugas massal pukul 21.00 membuat LMS lambat karena layanan pembuat pratinjau PDF memakan CPU. Alternatifnya: mematikan pembuat pratinjau (siswa tidak bisa melihat pratinjau, keluhan pindah ke pengajar), `renice` (tidak berpengaruh, karena LMS dan pratinjau adalah dua layanan), atau `CPUWeight=20` pada layanan pratinjau (LMS didahulukan, pratinjau tetap jalan saat CPU longgar). Pilihan ketiga dipilih, dengan risiko pratinjau tertunda beberapa menit di jam sibuk, dan risiko itu dijelaskan kepada admin.

### Catat setiap perubahan agar bisa dibatalkan

Setiap pengaturan yang Anda ubah adalah perubahan pada server produksi. Catat perintah persisnya, jamnya, alasannya, dan cara membatalkannya. Untuk `set-property`, pembatalan cukup dengan memberi nilai kosong, misalnya `sudo systemctl set-property laporan.service CPUQuota=`, yang mengembalikan layanan ke tanpa kuota. Untuk drop-in yang ditulis dengan `systemctl edit`, hapus berkas `override.conf`-nya lalu jalankan `sudo systemctl daemon-reload`.

Dengan catatan ini Anda bisa mundur cepat bila tindakan memperburuk keadaan, dan bagian Tindakan di laporan ALP menjadi lengkap. Mengubah tiga pengaturan sekaligus tanpa catatan membuat Anda tidak tahu mana yang menolong.

Kebiasaan ini juga yang dinilai saat penanganan langsung minggu 16: dosen ingin mendengar "saya bisa melakukan X atau Y; saya memilih Y karena..., risikonya..., dan saya sudah memeriksa bahwa...".

<div class="misi" data-id="mg14-19" data-pilihan="Matikan proses rekap setiap pagi dengan kill|Beri layanan rekap CPUWeight kecil agar mengalah saat pendaftaran ramai, dan periksa rekap tetap selesai hari itu|Pasang MemoryMax kecil pada layanan pendaftaran" data-h="3516332484" markdown="1">

Di klinik, rekap klaim bulanan yang berat membuat pendaftaran pasien pagi lambat. Rekap harus selesai hari itu juga. Tindakan mana yang paling tepat?

<div class="petunjuk" markdown="1">Cari tindakan yang mendahulukan pendaftaran tanpa membuang pekerjaan rekap, lalu ingat verifikasi efek sampingnya.</div>

</div>

<div class="misi" data-id="mg14-20" data-pilihan="Kasir menjadi lebih cepat karena memorinya rapi|Kernel mematikan kasir di dalam batasnya sendiri, sehingga Anda menciptakan insiden baru|Tidak ada pengaruh karena MemoryMax hanya untuk database" data-h="583450629" markdown="1">

Aplikasi kasir normalnya memakai sekitar 800 MiB. Seorang mahasiswa memasang `MemoryMax=500M` pada `pos.service` agar "aman". Apa yang terjadi?

<div class="petunjuk" markdown="1">MemoryMax adalah batas keras untuk layanan itu sendiri.</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Nice (−20 sampai 19) menentukan bobot proses saat berebut CPU; jatah = bobot sendiri dibagi jumlah bobot. Hanya root yang boleh menurunkan nice.
- Nice hanya berlaku di antara proses dalam satu cgroup, jadi `renice` tidak menolong antarlayanan. Untuk layanan pakai `CPUWeight=` atau `CPUQuota=`.
- Hentikan proses dengan `SIGTERM` dulu; `SIGKILL` memotong tanpa beres-beres. Untuk layanan, pakai `systemctl stop`.
- `kill` memadamkan gejala, membuang pekerjaan bisnis, dan bisa dibatalkan oleh `Restart=` systemd.
- Berkas unit systemd menetapkan akun, perintah, perilaku restart dan batas sumber daya; perubahan ditulis di drop-in.
- `CPUWeight` membagi CPU saat berebut; `CPUQuota` membatasi mutlak dan membuat pekerjaan berat lebih lama.
- Saat RAM dan swap habis, OOM killer mematikan proses berskor tertinggi, yang bisa jadi korban, bukan penyebab. Buktinya ada di `journalctl -k`.
- `MemoryMax` bersama `MemorySwapMax` mengurung layanan yang bocor sehingga hanya layanan itu yang terkena; restart hanya menunda.
- Susun alternatif tindakan (memadamkan, menahan, mencegah, memperbaiki penyebab) dan jelaskan risikonya.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Nice | Nilai −20 sampai 19 yang menentukan bobot proses di penjadwal CPU |
| Bobot (*weight*) | Angka relatif yang menentukan jatah CPU saat proses atau layanan berebut |
| Sinyal (*signal*) | Pesan dari kernel atau pengguna ke proses, misalnya `SIGTERM` dan `SIGKILL` |
| Berkas unit (*unit file*) | Berkas teks yang menjelaskan cara systemd menjalankan sebuah layanan |
| Drop-in | Berkas tambahan yang menimpa sebagian pengaturan unit tanpa mengubah berkas aslinya |
| cgroup (*control group*) | Kelompok proses yang pemakaian sumber dayanya diukur dan dibatasi kernel |
| `CPUWeight` | Bobot CPU relatif sebuah layanan (1–10.000, bawaan 100) |
| `CPUQuota` | Batas atas pemakaian CPU layanan dalam persen satu inti |
| OOM killer | Bagian kernel yang mematikan proses ketika memori habis |
| `oom_score_adj` | Penggeser skor OOM (−1000 sampai 1000); negatif berarti dilindungi |
| Kebocoran memori (*memory leak*) | Program terus menambah memori tanpa melepaskannya |
| `MemoryMax` | Batas keras memori layanan; bila terlewati, hanya layanan itu yang dimatikan |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

Bab ini sudah cukup untuk kuis, aktivitas kelas dan tugas. Hanya satu bacaan singkat yang wajib; sisanya untuk yang ingin tahu lebih jauh.

- **Wajib, singkat.** `man systemd.resource-control` di server, cukup bagian `CPUWeight=`, `CPUQuota=`, `MemoryHigh=` dan `MemoryMax=`.
- **Opsional.** R2 Arpaci-Dusseau, OSTEP, bab 9 "Lottery Scheduling" (penjadwalan berbagi proporsional, dasar gagasan bobot dan jatah CPU). https://pages.cs.wisc.edu/~remzi/OSTEP/
- **Opsional.** R6 Shotts, *The Linux Command Line*, bab 10 "Processes" (bagian sinyal, `kill` dan prioritas). https://linuxcommand.org/tlcl.php
- **Opsional.** R2 OSTEP, bab 22 "Swapping: Policies" (apa yang terjadi ketika memori fisik tidak cukup).
- **Opsional.** R4 Silberschatz dkk., bab 5 "CPU Scheduling" dan bab 10 "Virtual Memory".
- **Opsional.** R5 Stallings, bagian penjadwalan uniprosesor dan manajemen memori virtual.
- Referensi perintah: `man renice`, `man 7 signal`, `man systemd.service` di server Anda.

</details>


<div class="kode-selesai" data-week="14"></div>



## Di kelas

<details class="sub kelas" markdown="1">
<summary>Insiden CPU/memori: Kasir lambat dan layanan mati</summary>

<span class="lbl kind">Latihan</span> Menangani insiden CPU dan memori dengan mekanisme SO.

1. Jalankan `insiden cpu` di VM. Ukur, temukan proses penyebab, terapkan prioritas atau batas sumber daya, ukur ulang.
2. Jalankan `insiden memori`. Kali ini Anda hanya menerima keluhannya ("layanan mati sendiri"), tanpa petunjuk. Tentukan sendiri apa yang diukur dan urutan langkahnya.
3. Tulis dampaknya bagi usaha dalam 2–3 kalimat untuk pemilik usaha.

**Hasilnya:** Data sebelum–sesudah + laporan per insiden + entri log belajar.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](../tugas/alp.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Kualitas ide/gagasan">CPL-3.1</span> Penerapan mekanisme SO
- <span class="lbl ind c2" title="Inisiatif dan Intensitas keterlibatan">CPL-2.1</span> Inisiatif pada insiden baru
- <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Strategi belajar mandiri
