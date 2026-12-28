# Minggu 13 · Server sehat itu seperti apa? Pemantauan dan metode insiden

<span class="lbl wk">Mg 13</span> <span class="lbl sub" title="Mahasiswa mampu menerapkan prinsip kerja sistem operasi dalam pengelolaan sumber daya komputer (CPU, memori, penyimpanan, akses) untuk menangani insiden layanan server kasus bisnisnya secara mandiri, dengan bukti data sebelum–sesudah dan laporan dampak bagi organisasi.">CPMK-1.4</span> [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](../tugas/alp.md)

<div class="hook" markdown="1">
Mulai minggu ini Anda adalah penjaga server usaha kasus Anda. Keluhan datang dalam bahasa bisnis: "kasir lambat", "laporan gagal", "kasir bisa buka data keuangan". Orang yang panik langsung mencoba-coba perintah: restart di sini, hapus berkas di sana, sambil berharap masalahnya hilang. Penjaga server yang baik **mengukur dulu**, karena hanya dengan angka ia tahu apa yang tidak normal, apa penyebabnya, dan apakah perbaikannya benar-benar berhasil.
</div>

<figure class="ilustrasi" markdown="1">
<img src="../assets/img/mg13/sampul.svg" alt="Pukul 10.18 di Sinar Jaya: pembeli antre, kasir mengeluh, dan penjaga server mengukur dulu sebelum bertindak" loading="lazy">
<figcaption markdown="span">Pukul 10.18 di Sinar Jaya: pembeli antre, kasir mengeluh, dan penjaga server mengukur dulu sebelum bertindak</figcaption>
</figure>

<div class="tw" style="--c1:35.7%;--c2:39.8%;--c3:24.5%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 13.1–13.8, jalankan simulatornya dan kerjakan 23 soal kuis.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 13<br>• Praktik di VM kasus: merekam baseline dan menangani insiden pertama<br>• Memulai log belajar ALP | Tidak ada tugas baru: laporan insiden pertama dari kelas menjadi bagian 2 ALP |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menjelaskan indikator layanan (waktu respons, ketersediaan, SLA), menghitung kerugian waktu henti dalam Rupiah, dan menilai apakah sebuah pencegahan sepadan.
- Membaca `uptime`, `top`, `free`, `vmstat` dan `df` bersama-sama untuk menentukan sumber daya mana yang tidak normal.
- Mencari bukti di log dengan `journalctl` dan memeriksa status layanan dengan `systemctl`.
- Merekam baseline server dan menerapkan tujuh langkah penanganan insiden sampai laporan untuk pemilik usaha.
- Menentukan prioritas insiden dari dampak dan urgensi, mencatatnya sebagai tiket, dan memutuskan kapan melakukan eskalasi.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Setiap kuis terbuka di jendela kecil; kuis berikutnya terbuka setelah yang sebelumnya selesai, dan jawaban salah memunculkan petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">13.1</span> Server sehat dari sudut pandang bisnis <span class="sub-progres"></span></summary>

Pemilik Toko Bangunan Sinar Jaya tidak peduli berapa persen CPU servernya. Ia peduli pembeli dilayani cepat, laporan harian ada di mejanya pukul 18.00, dan data keuangan tidak bocor. Penjaga server perlu dua bahasa: bahasa bisnis untuk menerima keluhan dan melapor, bahasa SO untuk mengukur dan memperbaiki.

Jembatan di antara keduanya disebut **indikator layanan** (*service indicator*): angka yang mengukur layanan dari sudut pandang pengguna. Tiga yang paling umum adalah **waktu respons** (*response time*), **ketersediaan** (*availability*) dan **tingkat kesalahan** (*error rate*).

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/indikator.svg" alt="Tiga indikator layanan beserta contohnya di server kasir Sinar Jaya." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.1</b> Tiga indikator layanan beserta contohnya di server kasir Sinar Jaya.</figcaption>
</figure>

Indikator yang tepat bergantung pada usaha. Di klinik pratama, pendaftaran pasien pagi tidak boleh antre lama. Di kafe dengan pesanan online, pesanan yang gagal masuk saat makan siang berarti omzet hilang. Di bimbel, LMS harus tersedia saat unggah tugas massal malam hari. Tentukan dua atau tiga indikator untuk kartu kasus Anda sendiri.

### Dari target ke SLA

Target untuk sebuah indikator disebut **SLO** (*service level objective*), misalnya "95% transaksi kasir selesai di bawah 500 ms". Bila target itu dijanjikan secara tertulis kepada pelanggan, lengkap dengan konsekuensinya, namanya **SLA** (*service level agreement*), yang biasa ada di kontrak penyedia cloud dan vendor aplikasi. SLA menerjemahkan persentase menjadi waktu henti yang masih boleh terjadi.

Hitungannya sederhana. Satu bulan 30 hari berisi 30 × 24 × 60 = 43.200 menit. Ketersediaan 99,5% berarti boleh tidak tersedia 0,5% dari waktu itu.

| Target ketersediaan | Waktu henti yang diizinkan per 30 hari |
|---|---|
| 99% | 432 menit (7,2 jam) |
| 99,5% | 216 menit (3,6 jam) |
| 99,9% | 43,2 menit |
| 99,99% | sekitar 4,3 menit |

Setiap angka 9 tambahan memotong waktu henti menjadi sepersepuluh, tetapi biayanya naik: server cadangan, pemantauan, staf siaga. Ini keputusan bisnis, bukan teknis semata.

### Dari indikator ke sumber daya

Indikator layanan memburuk karena ada sumber daya SO yang bermasalah. Hubungan inilah yang akan Anda telusuri sepanjang modul.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/keluhan-sumber.svg" alt="Dari keluhan bisnis ke indikator yang memburuk, lalu ke sumber daya yang dicurigai." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.2</b> Dari keluhan bisnis ke indikator yang memburuk, lalu ke sumber daya yang dicurigai.</figcaption>
</figure>

Perhatikan baris terakhir: insiden akses tidak terlihat di grafik CPU atau memori dan tidak membuat server lambat, tetapi dampak bisnisnya bisa paling besar.

<div class="misi" data-id="mg13-1" data-pilihan="Ketersediaan (availability)|Waktu respons (response time)|Tingkat kesalahan (error rate)" data-h="104942562" markdown="1">

Resepsionis klinik mengeluh: "Pendaftaran pasien bisa, tetapi setiap klik menunggu 4–5 detik, antrean jadi panjang." Indikator layanan mana yang memburuk?

<div class="petunjuk" markdown="1">Layanannya tetap bisa dipakai dan tidak gagal. Yang berubah adalah lamanya menunggu.</div>

</div>

<div class="misi" data-id="mg13-2" data-dec="1" data-h="2934330425" markdown="1">

LMS lembaga bimbingan belajar punya target ketersediaan 99,8% per bulan (30 hari). Berapa **menit** waktu henti yang masih diizinkan dalam sebulan?

<div class="petunjuk" markdown="1">30 × 24 × 60 = 43.200 menit. Waktu henti yang diizinkan = (100% − target) dari angka itu.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.2</span> Harga waktu henti: kerugian dalam Rupiah <span class="sub-progres"></span></summary>

"Server mati dua jam" belum menjawab pertanyaan pemilik: **berapa ruginya, dan berapa yang pantas dibayar untuk mencegahnya?** Selama **waktu henti** (*downtime*), yaitu waktu ketika layanan tidak bisa dipakai, kerugian bertambah dari tiga sumber.

| Sumber kerugian | Cara menghitung |
|---|---|
| Laba kotor yang hilang | omzet per jam × lama × bagian pembeli yang batal × persentase laba kotor |
| Staf yang menganggur | jumlah orang × upah per jam × lama |
| Pemulihan | teknisi, lembur, suku cadang, mengetik ulang nota tangan |

Yang hilang adalah **laba kotor**, bukan seluruh omzet: barang yang tidak terjual masih ada di gudang. Memakai omzet membuat kerugian tampak beberapa kali lebih besar daripada sebenarnya, dan pemilik yang paham pembukuan akan langsung meragukan laporan Anda.

### Contoh: kasir Sinar Jaya berhenti dua jam

Server kasir mati pukul 10.00–12.00, jam tersibuk. Angka dari pemilik (perkiraan): omzet Rp 12.000.000 per jam, laba kotor 20%, dan 40% pembeli memilih pergi. Sisanya menunggu atau dilayani dengan nota tangan.

- Laba kotor: 12.000.000 × 2 × 40% × 20% = Rp 1.920.000.
- Staf: 5 orang × Rp 25.000 × 2 jam = Rp 250.000.
- Pemulihan: teknisi vendor Rp 500.000 dan lembur mengetik ulang nota Rp 120.000, jadi Rp 620.000.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/kerugian.svg" alt="Kerugian satu kejadian. Laba kotor dan upah bertambah setiap jam; biaya pemulihan muncul sekali." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.3</b> Kerugian satu kejadian. Laba kotor dan upah bertambah setiap jam; biaya pemulihan muncul sekali.</figcaption>
</figure>

Dua bagian pertama bertambah selama layanan berhenti, yaitu (1.920.000 + 250.000) ÷ 2 = **Rp 1.085.000 per jam**. Angka per jam ini berguna saat insiden berlangsung: menunda keputusan 30 menit berarti sekitar Rp 540.000.

Sebagian kerugian tidak terlihat di hitungan: kontraktor langganan yang pindah toko, ulasan buruk, atau kepercayaan pasien yang datanya bocor. Sebutkan dalam kalimat, jangan dipaksa menjadi angka.

### Apakah pencegahannya sepadan?

Bandingkan kerugian **setahun**, bukan satu kejadian. Misalkan kejadian seperti tadi terjadi 4 kali setahun. Dengan UPS, disk cadangan dan pemantauan seharga Rp 6.000.000 per tahun, kejadiannya turun menjadi 1 kali.

| | Tanpa pencegahan | Dengan pencegahan |
|---|---|---|
| Kerugian kejadian | 4 × 2.790.000 = Rp 11.160.000 | 1 × 2.790.000 = Rp 2.790.000 |
| Biaya pencegahan | Rp 0 | Rp 6.000.000 |
| **Total setahun** | **Rp 11.160.000** | **Rp 8.790.000** |

Pencegahan itu menghemat Rp 2.370.000 per tahun, jadi sepadan. Bila kejadiannya hanya turun menjadi 2 kali, totalnya Rp 11.580.000: lebih mahal daripada membiarkannya. Hitungan yang sama menjawab apakah SLA 99,9% dari vendor layak dibayar lebih mahal daripada 99%.

Semua angka masukan adalah perkiraan. Tulis **asumsinya** di samping hasil agar pemilik bisa mengoreksi, misalnya "pembeli yang batal mungkin hanya 20%".

### Coba: hitung untuk usaha Anda

<div class="w" data-widget="downtime"></div>

<div class="misi" data-id="mg13-3" data-goal="dt-own" markdown="1">

Isi kalkulator dengan perkiraan untuk usaha di **kartu kasus Anda**: ganti omzet per jam, persentase laba kotor dan lama berhenti. Salin kalimat hasilnya ke log belajar; Anda memakainya di laporan ALP.

</div>

<div class="misi" data-id="mg13-4" data-dec="0" data-h="3187374241" markdown="1">

Pesanan online sebuah kafe berhenti 90 menit saat makan siang. Omzet online biasanya Rp 2.500.000 per jam, 70% pesanan hilang, dan laba kotornya 60%. Berapa **Rupiah** laba kotor yang hilang?

<div class="petunjuk" markdown="1">90 menit = 1,5 jam. Kalikan omzet per jam × 1,5 × 70% × 60%.</div>

</div>

<div class="misi" data-id="mg13-5" data-dec="0" data-h="342080786" markdown="1">

Server distributor mati 3 kali setahun, masing-masing merugikan Rp 4.000.000. Kontrak perawatan Rp 5.000.000 per tahun diperkirakan menurunkannya menjadi 1 kali. Berapa **Rupiah** penghematan bersih per tahun?

<div class="petunjuk" markdown="1">Hitung kerugian dua kejadian yang dicegah, lalu kurangi biaya kontraknya.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.3</span> Mengukur CPU, memori dan disk <span class="sub-progres"></span></summary>

Perintahnya sudah Anda kenal dari bab 5, 9 dan 10. Di sini semuanya dipakai bersama untuk satu pertanyaan: sumber daya mana yang tidak normal?

| Sumber daya | Perintah | Angka yang dibaca | Tanda bahaya |
|---|---|---|---|
| CPU | `uptime`, `nproc` | load average dibanding jumlah inti | load jauh di atas jumlah inti |
| CPU | `top` | `id` (menganggur) dan `%CPU` per proses | `id` mendekati 0 |
| Memori | `free -m` | `available`, bukan `free` | available sangat kecil |
| Memori | `vmstat 5 3` | `si` dan `so` | terus bergerak, bukan 0 |
| Disk, kecepatan | `top`, `vmstat` | `wa` (CPU menunggu disk) | jauh di atas angka normalnya |
| Disk, ruang | `df -h` | `Use%` | di atas 90% |

### Utilisasi dan antrean

**Utilisasi** adalah seberapa sibuk CPU, dalam persen. **Load average** mengukur antrean: rata-rata proses yang berjalan, menunggu giliran CPU, atau tertahan menunggu disk (status `D`), dalam 1, 5 dan 15 menit terakhir. Keduanya bisa berbeda: load tinggi sementara CPU masih menganggur biasanya berarti banyak proses menunggu disk.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/load-antrean.svg" alt="Load average dibaca terhadap jumlah inti: di bawahnya ada inti menganggur, di atasnya ada proses yang antre." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.4</b> Load average dibaca terhadap jumlah inti: di bawahnya ada inti menganggur, di atasnya ada proses yang antre.</figcaption>
</figure>

```text
 10:21:40 up 12 days, 21:03,  1 user,  load average: 5.84, 4.97, 2.66
```

Pada server 4 inti, load 5,84 berarti sebagian proses menunggu. Angka 1 menit (5,84) lebih besar daripada 15 menit (2,66), jadi beban sedang **naik**.

### Membaca top

Berikut cuplikan `top` dari server kasir Sinar Jaya pada pukul 10.21, saat Ani mengeluh kasir lambat (beberapa baris dan kolom dihilangkan).

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/top-anotasi.svg" alt="Cuplikan top pukul 10.21 dan cara membaca bagian-bagiannya." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.5</b> Cuplikan `top` pukul 10.21 dan cara membaca bagian-bagiannya.</figcaption>
</figure>

Ada tiga temuan. Pertama, `gzip` memakai hampir satu inti penuh dan sudah berjalan 21 menit, padahal biasanya pukul 10.00 tidak ada proses ini. Kedua, `wa` 29,1% dan `tar` berstatus `D`: ada yang berebut disk. Ketiga, CPU masih 22,5% menganggur, jadi kasir lambat **bukan** hanya karena CPU habis, melainkan karena berebut disk dengan `tar`. Load 5,84 tetap tinggi karena proses berstatus `D` ikut dihitung. Insiden ini dibahas lengkap di subbab metode tujuh langkah.

Untuk melihat proses terbesar tanpa layar interaktif, pakai `ps` yang diurutkan:

```bash
ps -eo pid,ni,%cpu,%mem,cmd --sort=-%cpu | head -5
```

Ingat dari bab 5: `%CPU` di `ps` adalah rata-rata sejak proses dimulai, sedangkan `top` menunjukkan keadaan sekarang.

### Membaca vmstat

`vmstat 5 3` mencetak keadaan sistem setiap 5 detik sebanyak 3 kali. Baris pertama adalah rata-rata sejak server menyala, bukan keadaan sekarang, jadi baca baris kedua dan seterusnya.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/vmstat-anotasi.svg" alt="Keluaran vmstat 5 3 pada pukul 10.21. Baris pertama (abu-abu) dilewati; kolom yang ditandai dijelaskan di tabel bawah." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.6</b> Keluaran `vmstat 5 3` pada pukul 10.21. Baris pertama (abu-abu) dilewati; kolom yang ditandai dijelaskan di tabel bawah.</figcaption>
</figure>

### Ruang disk sebagai tren

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/disk-penuh.svg" alt="Skala Use%: di atas 90% saatnya bertindak, pada 100% setiap penulisan gagal." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.7</b> Skala `Use%`: di atas 90% saatnya bertindak, pada 100% setiap penulisan gagal.</figcaption>
</figure>

Ruang disk paling berguna dilihat sebagai tren. Bila sisa ruang 7,0 GB dan log bertambah 0,5 GB per hari, disk penuh dalam 14 hari: pemilik punya waktu memutuskan sebelum insiden terjadi.

<div class="misi" data-id="mg13-6" data-pilihan="gzip (PID 4120)|pos (PID 1312)|mariadbd (PID 902)|tar (PID 4118)" data-h="3730084450" markdown="1">

Pada cuplikan `top` di atas, proses mana yang memakai CPU paling besar dan tidak biasa ada di jam buka toko?

<div class="petunjuk" markdown="1">Lihat kolom %CPU dan TIME+. Aplikasi kasir dan database memang selalu berjalan.</div>

</div>

<div class="misi" data-id="mg13-7" data-pilihan="Server aman karena CPU masih 22,5% menganggur|Beban sedang naik dan ada proses yang antre atau menunggu disk melebihi jumlah inti|Load average tidak bermakna di server 4 inti" data-h="76364268" markdown="1">

Server 4 inti menunjukkan `load average: 5.84, 4.97, 2.66`. Kesimpulan mana yang benar?

<div class="petunjuk" markdown="1">Bandingkan angka 1 menit dengan jumlah inti, lalu bandingkan angka 1 menit dengan 15 menit.</div>

</div>

<div class="misi" data-id="mg13-8" data-pilihan="Memori kurang, karena kolom free kecil|Disk sibuk dan menjadi hambatan, karena bi dan wa tinggi sementara si dan so nol|CPU habis, karena r lebih dari 0" data-h="2013176653" markdown="1">

Baca baris kedua dan ketiga keluaran `vmstat` di atas. Apa kesimpulan yang paling tepat?

<div class="petunjuk" markdown="1">Abaikan baris pertama (rata-rata sejak menyala). Lihat kolom swap (si, so), io (bi, bo) dan wa.</div>

</div>

<div class="misi" data-id="mg13-9" data-dec="0" data-h="418063755" markdown="1">

Server kafe menunjukkan sisa ruang disk 9,0 GB. Log pesanan online bertambah 0,6 GB per hari. Dalam berapa **hari** disk penuh bila tidak ada tindakan?

<div class="petunjuk" markdown="1">Sisa ruang dibagi pertambahan per hari.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.4</span> Log dan status layanan: journalctl dan systemctl <span class="sub-progres"></span></summary>

Angka CPU, memori dan disk memberi tahu **apa** yang terjadi. Log memberi tahu **kapan** dan sering juga **mengapa**. Di Ubuntu 24.04, hampir semua catatan sistem dikumpulkan oleh `systemd-journald` dan dibaca dengan `journalctl`.

### Status layanan

Setiap layanan di server (kasir, database, laporan) dijalankan systemd sebagai **unit** bertipe *service*. Perintah pertama untuk layanan yang dikeluhkan adalah `systemctl status`.

```bash
systemctl status pos
```

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/status-anotasi.svg" alt="Keluaran systemctl status pos pukul 10.21 dan arti setiap baris. Ujung baris log dipotong; aslinya diakhiri (batas 500 ms)." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.8</b> Keluaran `systemctl status pos` pukul 10.21 dan arti setiap baris. Ujung baris log dipotong; aslinya diakhiri `(batas 500 ms)`.</figcaption>
</figure>

Bila sebuah layanan mati karena kehabisan memori, `Active` akan berbunyi `failed (Result: oom-kill)`. Untuk melihat semua layanan yang gagal sekaligus: `systemctl --failed`. Untuk daftar layanan yang berjalan: `systemctl list-units --type=service --state=running`.

### Mencari di journal

| Perintah | Kegunaan |
|---|---|
| `journalctl -u pos` | Log satu layanan |
| `journalctl -u pos --since "10 min ago"` | Hanya 10 menit terakhir |
| `journalctl --since "09:00" --until "10:30"` | Rentang jam tertentu hari ini |
| `journalctl -p err -b` | Hanya pesan tingkat *error* atau lebih parah sejak boot terakhir |
| `journalctl -k` | Pesan kernel, misalnya OOM killer dan kesalahan disk |
| `journalctl -f` | Ikuti log secara langsung (berhenti dengan Ctrl+C) |
| `journalctl -k --grep=oom` | Pesan kernel yang memuat kata "oom" |

Tingkat pesan (*priority*) ada delapan, dari 0 `emerg` sampai 7 `debug`; `-p err` menampilkan tingkat 0 sampai 3. Selain journal, ada berkas teks di `/var/log`, misalnya `/var/log/auth.log` untuk login dan `sudo`, dan log aplikasi vendor seperti `/var/log/app/`.

### Menyusun garis waktu

Log paling berharga ketika disusun menjadi **garis waktu** (*timeline*): apa yang terjadi lebih dulu. Pada insiden kasir lambat di Sinar Jaya, perintah berikut menjawab pertanyaan "proses apa yang mulai sekitar jam 10?".

```bash
journalctl --since "09:55" --until "10:05"
```

```text
Dec 17 10:00:02 kasir-srv systemd[1]: Started backup-harian.service - Backup harian data toko.
Dec 17 10:00:02 kasir-srv backup-harian[4117]: mulai backup /srv/kasus dan dump database
Dec 17 10:01:15 kasir-srv pos[1312]: WARN POST /api/transaksi selesai 1980 ms (batas 500 ms)
```

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/garis-waktu.svg" alt="Garis waktu insiden kasir lambat. Penyebab muncul jauh sebelum keluhan, jadi log dicari mundur dari jam keluhan." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.9</b> Garis waktu insiden kasir lambat. Penyebab muncul jauh sebelum keluhan, jadi log dicari mundur dari jam keluhan.</figcaption>
</figure>

Urutan waktu seperti ini belum membuktikan sebab-akibat, tetapi memberi dugaan kuat yang bisa diuji.

Dua kebiasaan lain membuat garis waktu bisa dipercaya. Pastikan jam server benar (`timedatectl`); jam yang meleset 10 menit menyesatkan seluruh analisis. Simpan cuplikan log sebagai bukti, misalnya `journalctl -u pos --since "10:00" > bukti-pos.txt`, sebab log lama bisa terhapus otomatis.

Di kasus lain caranya sama: di distributor, "sinkron cabang gagal semalam" dicari dengan `journalctl -p err --since yesterday`.

<div class="misi" data-id="mg13-10" data-h="1590525609,1636029557" markdown="1">

Anda ingin melihat **pesan kernel** saja di journal, misalnya catatan OOM killer. Opsi apa yang ditambahkan pada `journalctl`? Tulis opsinya saja.

<div class="petunjuk" markdown="1">Opsinya satu huruf, huruf pertama dari kata kernel.</div>

</div>

<div class="misi" data-id="mg13-11" data-pilihan="Layanan dihentikan staf dengan systemctl stop|Kernel mematikan layanan karena memori server habis|Berkas unit layanan rusak sehingga tidak bisa dibaca" data-h="2745426330" markdown="1">

`systemctl status mariadb` di server klinik menampilkan `Active: failed (Result: oom-kill)`. Apa yang terjadi?

<div class="petunjuk" markdown="1">oom adalah singkatan out of memory.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.5</span> Baseline: merekam kondisi normal <span class="sub-progres"></span></summary>

"CPU 60%" itu tinggi atau normal? Bagi server kasir yang biasanya 20%, angka itu patut dicurigai; bagi server laporan malam, mungkin biasa. **Baseline** adalah rekaman angka kondisi normal sebuah server pada waktu tertentu, yang dipakai sebagai pembanding ketika ada keluhan.

Tanpa baseline, penanganan insiden menjadi tebak-tebakan, dan bukti sebelum–sesudah tidak punya angka normal sebagai tujuan.

### Apa yang direkam

| Sumber daya | Angka | Perintah |
|---|---|---|
| CPU | Rata-rata dan puncak utilisasi, load average | `vmstat`, `uptime` |
| Memori | Available, swap terpakai, `si`/`so` | `free -h`, `vmstat` |
| Disk | `Use%` tiap sistem berkas, `wa`, `bi`/`bo` | `df -h`, `vmstat` |
| Layanan | Status layanan penting, waktu respons | `systemctl`, skrip uji |
| Akses | Pemilik, grup dan izin berkas data penting | `ls -l`, `id` |

Rekam pada saat yang mewakili. Sinar Jaya punya dua pola: jam sibuk kasir (10.00–12.00) dan jam laporan (17.00); baseline pukul 07.00 saat toko tutup membuat semua angka jam sibuk tampak tidak normal. Untuk kasus Anda, lihat kolom pola beban di kartu kasus.

### Di Linux

```bash
vmstat 5 60 > baseline-vmstat.txt
df -h > baseline-df.txt
free -h > baseline-free.txt
uptime >> baseline-uptime.txt
```

`vmstat 5 60` mencatat setiap 5 detik sebanyak 60 kali, jadi 5 menit. Tanda `>` mengalihkan keluaran ke berkas, dan `>>` menambahkan ke akhir berkas. Waktu respons aplikasi web bisa diukur dengan `curl`, yang mencetak lama permintaan dalam detik:

```bash
curl -o /dev/null -s -w '%{time_total}\n' http://localhost:8080/
```

Di VM kasus, dosen menyediakan skrip uji untuk mengukur waktu respons aplikasi Anda.

Ringkas hasil rekaman menjadi satu tabel. Contoh baseline server kasir Sinar Jaya pada jam sibuk:

| Angka | Normal (rata-rata) | Puncak |
|---|---|---|
| CPU terpakai | 20% | 31% |
| Load average (1 menit) | 0,9 | 1,6 |
| RAM available | 2.400 MiB | |
| Swap terpakai | 0 MiB | |
| Disk / terpakai | 55% | |
| I/O wait (`wa`) | 1% | 3% |
| Waktu respons kasir | 120 ms | 180 ms |

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/baseline-banding.svg" alt="Baseline jam sibuk (biru) dibandingkan keadaan pukul 10.21 (merah). Tanpa baseline, angka merah tidak punya pembanding." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.10</b> Baseline jam sibuk (biru) dibandingkan keadaan pukul 10.21 (merah). Tanpa baseline, angka merah tidak punya pembanding.</figcaption>
</figure>

Baseline juga perlu diperbarui: setelah aplikasi diperbarui atau cabang bertambah, angka normal berubah.

### Dari baseline ke ambang peringatan

Baseline juga dipakai untuk menetapkan **ambang** (*threshold*): angka yang, bila terlewati, perlu diperiksa sebelum pengguna mengeluh. Aturan praktis yang mudah dijelaskan kepada pemilik: waspada bila sebuah angka dua kali lipat dari normalnya selama lebih dari beberapa menit, dan bertindak bila indikator layanan (misalnya respons kasir) melewati target SLO. Untuk ruang disk, ambangnya biasanya tetap, misalnya 80% waspada dan 90% bertindak, karena disk yang penuh tidak pulih sendiri.

Alat pemantauan seperti Munin atau Nagios melakukan ini otomatis. Di modul ini Anda melakukannya manual agar paham apa yang sebenarnya diukur alat-alat itu.

### Coba: catat kondisi normal

Dasbor di bawah adalah server simulasi kasir-srv milik toko bangunan. Perhatikan grafiknya beberapa saat, lalu tekan **Catat baseline** dan tunggu 60 detik. Salin hasilnya ke catatan Anda.

<div class="w" data-widget="incident" data-scenario="baseline"></div>

<div class="misi" data-id="mg13-12" data-goal="baseline-saved" markdown="1">

Catat **baseline** server simulasi sampai hasil rata-rata 60 detiknya muncul.

</div>

<div class="misi" data-id="mg13-13" data-dec="0" data-h="367583803" markdown="1">

Seorang mahasiswa menjalankan `vmstat 10 360 > baseline-vmstat.txt`. Berapa **menit** lamanya rekaman itu?

<div class="petunjuk" markdown="1">10 detik × 360 kali, lalu ubah ke menit.</div>

</div>

<div class="misi" data-id="mg13-14" data-pilihan="Karena baris pertama adalah rata-rata sejak server menyala, bukan keadaan saat ini|Karena baris pertama selalu berisi nol|Karena baris pertama hanya mengukur CPU" data-h="1600976163" markdown="1">

Mengapa baris data pertama `vmstat` sebaiknya tidak dipakai saat menghitung rata-rata baseline?

<div class="petunjuk" markdown="1">Baca kembali bagian vmstat di subbab mengukur CPU, memori dan disk.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.6</span> Metode tujuh langkah <span class="sub-progres"></span></summary>

**Insiden** (*incident*) adalah kejadian yang mengganggu layanan atau mengancam data. Menanganinya secara acak berisiko: gejala yang salah diperbaiki, layanan lain rusak, dan tidak ada bukti untuk dilaporkan. Modul ini memakai tujuh langkah yang sama untuk setiap insiden, dan laporan ALP Anda mengikuti langkah-langkah ini.

| Langkah | Pertanyaan | Bukti yang dihasilkan |
|---|---|---|
| 1. Keluhan pengguna | Siapa mengeluh, kapan, apa kata-katanya? | Kutipan keluhan dan waktunya |
| 2. Data (ukur dulu) | Angka apa yang menyimpang dari baseline? | Keluaran perintah **sebelum** tindakan |
| 3. Akar masalah | Apa penyebab sebenarnya, bukan gejalanya? | Bukti yang mengaitkan penyebab dan gejala |
| 4. Prinsip SO | Mekanisme SO apa yang terlibat? | Penjelasan singkat dengan konsep kuliah |
| 5. Tindakan | Apa yang diubah, dengan perintah apa? | Perintah persis dan waktunya |
| 6. Verifikasi sebelum–sesudah | Apakah angka kembali ke normal? | Keluaran perintah yang sama **sesudah** tindakan |
| 7. Dampak dan pencegahan | Apa arti insiden ini bagi usaha, dan bagaimana agar tidak terulang? | Paragraf untuk pemilik dan pencegahan yang diuji |

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/tujuh-langkah.svg" alt="Tujuh langkah penanganan insiden. Langkah 2 dan 6 memakai perintah yang sama agar perbandingannya adil." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.11</b> Tujuh langkah penanganan insiden. Langkah 2 dan 6 memakai perintah yang sama agar perbandingannya adil.</figcaption>
</figure>

Tanpa data sebelum (langkah 2), langkah 6 tidak mungkin dilakukan.

### Contoh lengkap: kasir lambat di pagi hari

**1. Keluhan.** Pukul 10.18, Ani (kasir): "Setiap simpan transaksi butuh 2–3 detik, antrean sampai pintu."

**2. Data.** Pukul 10.21, `uptime` menunjukkan load 5,84 pada server 4 inti (baseline 0,9). `top` menunjukkan `gzip` 98,7% CPU dan `tar` berstatus `D`; `wa` 29,1% (baseline 1%). `vmstat 5 3` menunjukkan `bi` sekitar 48.000 dengan `si`/`so` nol. Log `pos` mencatat transaksi 2.288–2.410 ms (baseline 120 ms). RAM dan disk normal.

**3. Akar masalah.** Journal menunjukkan `backup-harian.service` mulai pukul 10.00. Pemeriksaan jadwalnya:

```bash
systemctl list-timers backup-harian.timer
cat /etc/systemd/system/backup-harian.timer
```

```text
NEXT LEFT LAST                        PASSED    UNIT                ACTIVATES
-       - Thu 2026-12-17 10:00:02 WIB 21min ago backup-harian.timer backup-harian.service

[Unit]
Description=Jadwal backup harian

[Timer]
OnCalendar=*-*-* 10:00:00
Persistent=true

[Install]
WantedBy=timers.target
```

Kolom `NEXT` kosong karena layanan yang dipicu timer itu masih berjalan. Jadwal backup yang seharusnya 22.00 tertulis 10.00. Teknisi mengubahnya saat uji coba minggu lalu dan lupa mengembalikannya. Backup membaca seluruh data dan memampatkannya, sehingga berebut disk dan CPU dengan kasir tepat di jam sibuk.

**4. Prinsip SO.** CPU dan disk adalah sumber daya bersama yang dibagi SO di antara semua proses. Penjadwal memberi giliran CPU, dan disk melayani antrean permintaan baca-tulis. Pekerjaan berat yang tidak mendesak (*batch*) harus dijadwalkan di luar jam sibuk agar tidak memperlambat pekerjaan interaktif.

**5. Tindakan.** Ada dua pilihan untuk backup yang sedang berjalan: membiarkannya selesai (kasir lambat sekitar 15 menit lagi) atau menghentikannya (kasir pulih, tetapi backup hari ini tertunda sampai malam). Karena backup tadi malam tersedia dan antrean pembeli panjang, backup dihentikan, lalu jadwalnya dibetulkan.

```bash
sudo systemctl stop backup-harian.service
sudo systemctl edit backup-harian.timer
```

Isi *drop-in* yang ditulis (baris `OnCalendar=` kosong menghapus jadwal lama sebelum menambah yang baru):

```text
[Timer]
OnCalendar=
OnCalendar=*-*-* 22:00:00
```

```bash
sudo systemctl restart backup-harian.timer
```

**6. Verifikasi.** Pukul 10.31, dengan perintah yang sama: load 0,94, `wa` 1%, `bi` kembali puluhan, transaksi 118–131 ms. `systemctl list-timers backup-harian.timer` kini menunjukkan jadwal berikutnya pukul 22.00.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/sebelum-sesudah.svg" alt="Bukti sebelum–sesudah insiden kasir lambat, diukur dengan perintah yang sama." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.12</b> Bukti sebelum–sesudah insiden kasir lambat, diukur dengan perintah yang sama.</figcaption>
</figure>

**7. Dampak dan pencegahan.** Kasir melambat sekitar 25 menit (10.00–10.25) pada jam sibuk; antrean memanjang, tidak ada transaksi yang hilang. Backup hari ini berjalan pukul 22.00. Pencegahan: jadwal backup dikembalikan ke 22.00 dan setiap perubahan jadwal server dicatat dan diperiksa orang kedua.

### Coba: insiden pertama

Kini giliran Anda dengan insiden yang berbeda. Dewi (pemilik) mengeluh kasir bisa membuka data keuangan. Ikuti ketujuh langkah di simulator; tombol perintah membantu Anda di mode latihan. Perhatikan bahwa grafik server tetap normal: insiden akses tidak terlihat di CPU atau memori.

<div class="w" data-widget="incident" data-scenario="akses"></div>

<div class="misi" data-id="mg13-15" data-pilihan="Langsung restart server|Ukur dulu dengan perintah pemantauan|Tanya AI apa perintah yang benar" data-h="1216089432" markdown="1">

Keluhan masuk. Langkah pertama yang benar setelah mencatat keluhan?

<div class="petunjuk" markdown="1">Tanpa data sebelum, Anda tidak bisa membuktikan perbaikan.</div>

</div>

<div class="misi" data-id="mg13-16" data-goal="inc-akses-fixed" markdown="1">

Perbaiki masalah aksesnya di simulator.

</div>

<div class="misi" data-id="mg13-17" data-goal="inc-akses-verified" markdown="1">

**Buktikan** perbaikannya dengan uji ulang setelah tindakan.

<div class="petunjuk" markdown="1">Coba lagi membaca berkas sebagai kasir. Sekarang harus ditolak.</div>

</div>

<div class="misi" data-id="mg13-18" data-goal="inc-report" markdown="1">

Nyalakan **ketujuh** langkah, termasuk menulis dampak bagi usaha, lalu salin laporan otomatisnya ke log belajar Anda sebagai contoh bentuk laporan.

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.7</span> Prioritas, tiket dan eskalasi <span class="sub-progres"></span></summary>

Tujuh langkah menjelaskan cara menangani satu insiden. Di usaha nyata keluhan datang bersamaan, lewat telepon, WhatsApp dan teriakan dari kasir. Penjaga server perlu memutuskan tiga hal: **mana dulu**, **dicatat di mana**, dan **kapan meminta bantuan**.

### Prioritas: dampak × urgensi

Yang didahulukan bukan yang paling keras mengeluh atau yang paling dulu datang. **Dampak** adalah seberapa banyak yang terkena: pelanggan, uang, data. **Urgensi** adalah seberapa cepat kerugiannya bertambah bila dibiarkan.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/matriks-prioritas.svg" alt="Prioritas ditentukan dari dampak dan urgensi. Hanya insiden yang keduanya tinggi yang disebut kritis." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.13</b> Prioritas ditentukan dari dampak dan urgensi. Hanya insiden yang keduanya tinggi yang disebut kritis.</figcaption>
</figure>

Setiap prioritas punya target waktu yang disepakati **sebelum** ada insiden. Contoh kesepakatan Sinar Jaya:

| Prioritas | Mulai ditangani | Layanan pulih | Pemilik diberi tahu |
|---|---|---|---|
| <span class="prio kritis">Kritis</span> | 15 menit | 2 jam | Langsung, lewat telepon |
| <span class="prio segera">Segera</span> | 1 jam | Hari yang sama | Bila target hampir terlewati |
| <span class="prio">Normal</span> | 1 hari kerja | 3 hari kerja | Di laporan bulanan |

Harga waktu henti membantu menetapkan target ini. Bila satu jam berhenti merugikan Rp 1.085.000, target dua jam untuk insiden kritis berarti pemilik menerima kerugian sekitar Rp 2.170.000 per kejadian.

### Tiket: satu keluhan, satu catatan

**Tiket** (*ticket*) adalah catatan satu insiden dari laporan masuk sampai selesai. Usaha kecil cukup memakai *spreadsheet* bersama; yang penting isinya lengkap. Contoh untuk insiden kasir lambat tadi:

| Kolom | Isi |
|---|---|
| Nomor dan waktu masuk | 118, Kamis 17 Desember 2026, 10.18 |
| Pelapor | Ani (kasir), lewat telepon |
| Keluhan, kata demi kata | "Setiap simpan transaksi butuh 2–3 detik, antrean sampai pintu." |
| Prioritas | <span class="prio segera">Segera</span> dampak tinggi (semua kasir), urgensi sedang (transaksi masih bisa disimpan) |
| Penanggung jawab | Staf TI |
| Riwayat | 10.21 data diukur; 10.25 backup dihentikan; 10.31 verifikasi normal |
| Selesai | 10.31, dikonfirmasi Ani |
| Tindak lanjut | Perubahan jadwal server diperiksa orang kedua |

Tiket membuat keluhan tidak terlupa, memberi jam yang akurat untuk laporan, dan memperlihatkan pola. Tiga tiket serupa dalam sebulan berarti akar masalahnya belum diperbaiki. Jumlah tiket per layanan juga menjadi alasan yang kuat saat Anda mengusulkan anggaran.

### Eskalasi: kapan meminta bantuan

**Eskalasi** (*escalation*) berarti meneruskan insiden kepada orang yang punya keahlian atau wewenang yang tidak Anda miliki. Ini bagian dari pekerjaan, bukan tanda gagal.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/eskalasi.svg" alt="Dua arah eskalasi: ke vendor bila butuh keahlian, ke pemilik bila butuh keputusan." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.14</b> Dua arah eskalasi: ke vendor bila butuh keahlian, ke pemilik bila butuh keputusan.</figcaption>
</figure>

Lakukan eskalasi bila salah satu terjadi:

- target waktu hampir terlewati dan akar masalah belum ditemukan;
- perbaikannya butuh akses atau pengetahuan yang tidak Anda punya, misalnya *bug* di aplikasi vendor;
- tindakannya butuh keputusan pemilik: menutup layanan di jam buka, membeli perangkat, memberi tahu pelanggan;
- **data pribadi terbuka atau hilang.** Beri tahu pemilik saat itu juga. UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi mewajibkan pemberitahuan tertulis kepada orang yang datanya bocor dan kepada lembaga yang berwenang paling lambat 3 × 24 jam.

Saat menghubungi, sampaikan empat hal: apa yang terganggu dan sejak kapan, dampaknya bagi usaha, apa yang sudah dicoba beserta hasilnya, dan apa yang Anda butuhkan. "Servernya error, tolong dicek" memaksa vendor mengulang pemeriksaan dari awal, sementara waktu henti terus berjalan.

### Coba: meja tiket

<div class="w" data-widget="tiket"></div>

<div class="misi" data-id="mg13-19" data-goal="tiket-ok" markdown="1">

Nilai dampak dan urgensi **keenam tiket** sampai semua prioritasnya tepat.

<div class="petunjuk" markdown="1">Tanyakan dua hal untuk setiap tiket: siapa saja yang terkena, dan apakah kerugiannya bertambah sekarang juga?</div>

</div>

<div class="misi" data-id="mg13-20" data-pilihan="Terus mencoba sendiri sampai ketemu|Eskalasi ke vendor dengan bukti log dan langkah yang sudah dicoba, lalu kabari pemilik|Restart server setiap kali aplikasi berhenti" data-h="2827190344" markdown="1">

Aplikasi reservasi hotel berhenti total. Targetnya pulih dalam 2 jam. Setelah 80 menit, log menunjukkan kesalahan di dalam program milik vendor yang tidak bisa Anda ubah. Apa langkah terbaik?

<div class="petunjuk" markdown="1">Siapa yang punya keahlian untuk memperbaikinya, dan siapa yang perlu tahu bahwa target hampir terlewati?</div>

</div>

<div class="misi" data-id="mg13-21" data-pilihan="Cukup perbaiki izinnya dan tutup tiket karena server tidak lambat|Perbaiki izinnya dan langsung beri tahu pemilik, karena ada kewajiban memberi tahu pasien dan lembaga|Tunggu laporan bulanan karena tidak ada waktu henti" data-h="1282167380" markdown="1">

Di klinik, berkas rekam medis ternyata sudah diunduh orang luar lewat folder yang terbuka. Semua layanan berjalan normal. Apa yang harus dilakukan?

<div class="petunjuk" markdown="1">Data apa yang terbuka, dan siapa yang berwenang memutuskan pemberitahuannya?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.8</span> Melapor kepada pemilik dan log belajar <span class="sub-progres"></span></summary>

Penanganan insiden belum selesai sebelum pemilik usaha memahami apa yang terjadi. Pemilik tidak membaca keluaran `top`.

### Menulis untuk pemilik usaha

Bandingkan dua ringkasan untuk insiden backup di atas.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/dua-ringkasan.svg" alt="Ringkasan yang sama isinya, dua bahasa: yang teknis membuat pemilik bingung, yang berbahasa bisnis bisa langsung diputuskan." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.15</b> Ringkasan yang sama isinya, dua bahasa: yang teknis membuat pemilik bingung, yang berbahasa bisnis bisa langsung diputuskan.</figcaption>
</figure>

> **Kurang tepat:** "Load average 5,84 dan iowait 29% karena gzip dan tar dari backup-harian.service dengan OnCalendar 10:00. Sudah di-stop dan timer di-override ke 22:00."

> **Tepat:** "Pukul 10.00–10.25, kasir melambat dari normalnya 0,1 detik menjadi sekitar 2,4 detik per transaksi karena backup otomatis berjalan di jam sibuk. Tidak ada transaksi yang hilang. Backup sudah dipindah kembali ke pukul 22.00 dan kasir normal sejak 10.25. Saran: setiap perubahan jadwal server dicatat dan diperiksa ulang oleh orang kedua."

Ringkasan yang tepat memuat lima hal: **apa** yang terganggu (dalam bahasa layanan), **berapa lama** dan seberapa parah (dengan angka sebelum–sesudah yang dipahami awam), **penyebab** dalam satu kalimat, **apa yang sudah dilakukan**, dan **saran pencegahan** atau keputusan yang diminta. Detail teknis tetap ada di laporan per insiden (langkah 2–6) sebagai bukti, tetapi tidak di paragraf untuk pemilik.

Hubungkan dampak dengan uang, waktu, pelanggan atau kepercayaan. Bila layanan berhenti, sebutkan perkiraan kerugiannya dalam Rupiah beserta asumsinya. "Dua transaksi hilang" lebih jelas daripada "proses pos terminasi". "Data laba bisa dibaca semua kasir sejak awal bulan" lebih jelas daripada "izin 644".

### Log belajar

Di ALP, 30% nilai berasal dari kriteria **Strategi belajar mandiri**: bagaimana Anda belajar menghadapi masalah yang belum pernah Anda temui. Buktinya adalah **log belajar**, catatan yang Anda isi setiap kali menangani insiden atau mencari cara baru.

| Kolom | Isi |
|---|---|
| Tanggal | Hari ini, bukan tanggal yang ditulis belakangan |
| Masalah | Apa yang ingin Anda ketahui atau selesaikan |
| Sumber | Halaman ebook, `man`, dokumentasi Ubuntu, forum, jawaban AI |
| Jawaban AI/online dan cara memverifikasinya | Apa yang disarankan, lalu bagaimana Anda mengujinya (di VM, dibandingkan dengan `man`) |
| Hasil | Berhasil atau tidak, dengan bukti singkat |
| Apa yang akan diubah | Pelajaran untuk lain kali |

Contoh entri yang lemah dan yang kuat:

| | Entri |
|---|---|
| Lemah | "17/12. Belajar journalctl. Sumber: ChatGPT. Berhasil." |
| Kuat | "17/12. Ingin mencari pesan OOM saja. AI menyarankan `journalctl --grep=oom`; hasilnya juga memuat log aplikasi yang menyebut kata oom. Saya cek `man journalctl`: opsi `-k` membatasi ke pesan kernel. `journalctl -k --grep=oom` di VM menampilkan 2 baris yang benar. Lain kali saya baca `man` dulu sebelum menyalin saran AI." |

Entri yang kuat memperlihatkan sumber, verifikasi dan refleksi. Rubrik ALP menilai log belajar seperti tangga berikut.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/log-belajar.svg" alt="Jenjang log belajar pada kriteria Strategi belajar mandiri." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.16</b> Jenjang log belajar pada kriteria Strategi belajar mandiri.</figcaption>
</figure>

Contoh evaluasi strategi untuk jenjang A: membandingkan apakah membaca `man` lebih efektif daripada bertanya AI untuk jenis masalah tertentu. Log yang ditulis dalam satu malam mudah dikenali dari tanggal dan gaya tulisannya.

<div class="misi" data-id="mg13-22" data-pilihan="Proses pos mendapat SIGKILL dari kernel pada 12.41 dan 13.15|Pukul 12.41 dan 13.15 aplikasi kasir tertutup sendiri, dua transaksi hilang; penyebabnya program sinkron stok yang memakan memori, kini sudah dibatasi|RAM 99% dan swap 1.500 MiB sehingga OOM killer aktif" data-h="1938147300" markdown="1">

Kalimat mana yang paling tepat untuk ringkasan kepada pemilik usaha?

<div class="petunjuk" markdown="1">Pemilik perlu tahu apa yang terganggu, kapan, kerugiannya, penyebab singkat, dan apa yang sudah dilakukan, tanpa istilah teknis.</div>

</div>

<div class="misi" data-id="mg13-23" data-pilihan="Mencari cara membatasi CPU. Sumber: AI. Berhasil.|Mencari cara membatasi CPU. AI menyarankan CPUQuota=30%. Saya uji di VM: respons turun dari 2.300 ke 170 ms, tetapi laporan selesai jauh lebih lama. Lain kali saya bandingkan juga CPUWeight.|Menulis semua entri log di akhir modul agar rapi dan lengkap" data-h="3719044815" markdown="1">

Entri log belajar mana yang memenuhi jenjang B kriteria Strategi belajar mandiri?

<div class="petunjuk" markdown="1">Jenjang B meminta sumber, verifikasi jawaban AI, dan refleksi apa yang akan diubah, diisi berkala.</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Indikator layanan (waktu respons, ketersediaan, tingkat kesalahan) menerjemahkan kesehatan server ke bahasa bisnis; SLA mengubah persentase ketersediaan menjadi waktu henti yang diizinkan.
- Kerugian waktu henti = laba kotor yang hilang + staf yang menganggur + pemulihan. Pencegahan sepadan bila biayanya lebih kecil daripada kerugian setahun yang dicegahnya; asumsinya selalu ditulis.
- Utilisasi CPU mengukur seberapa sibuk CPU; load average mengukur antrean proses (termasuk yang menunggu disk) dan dibaca terhadap jumlah inti.
- `wa` tinggi berarti disk menjadi hambatan.
- Di `free`, yang menentukan adalah kolom available; swap yang terus bergerak (`si`/`so`) menandakan memori kurang.
- `df -h` menunjukkan ruang tiap sistem berkas; 100% berarti penulisan gagal dengan *No space left on device*.
- `systemctl status` dan `journalctl` (`-u`, `-k`, `-p`, `--since`) memberi status layanan dan garis waktu kejadian.
- Baseline adalah angka normal pada jam yang mewakili; tanpa baseline tidak ada bukti sebelum–sesudah.
- Tujuh langkah: keluhan, data, akar masalah, prinsip SO, tindakan, verifikasi sebelum–sesudah, dampak dan pencegahan.
- Prioritas insiden = dampak × urgensi. Setiap keluhan dicatat sebagai tiket, dan insiden dieskalasi bila target hampir terlewati, butuh keahlian atau keputusan orang lain, atau data pribadi terbuka.
- Laporan untuk pemilik memakai bahasa bisnis; log belajar yang berkala dan terverifikasi adalah bukti strategi belajar mandiri.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Indikator layanan (*service indicator*) | Angka yang mengukur layanan dari sudut pandang pengguna |
| Waktu respons (*response time*) | Lama satu permintaan dilayani |
| Ketersediaan (*availability*) | Persentase waktu layanan dapat dipakai |
| SLA (*service level agreement*) | Janji tertulis tingkat layanan beserta konsekuensinya |
| Waktu henti (*downtime*) | Waktu ketika layanan tidak bisa dipakai |
| Load average | Rata-rata jumlah proses yang berjalan, antre CPU atau menunggu disk dalam 1, 5, 15 menit |
| I/O wait (`wa`) | Persentase waktu CPU menganggur karena menunggu disk |
| Thrashing | Keadaan ketika halaman memori terus dipindah ke dan dari swap sehingga sistem sangat lambat |
| Unit systemd | Objek yang dikelola systemd, misalnya layanan (*service*) atau jadwal (*timer*) |
| Journal | Kumpulan log sistem yang dikelola `systemd-journald` dan dibaca dengan `journalctl` |
| Baseline | Rekaman angka kondisi normal server sebagai pembanding |
| Insiden (*incident*) | Kejadian yang mengganggu layanan atau mengancam data |
| Prioritas insiden | Urutan penanganan, ditentukan dari dampak dan urgensi |
| Tiket (*ticket*) | Catatan satu insiden dari laporan masuk sampai selesai |
| Eskalasi (*escalation*) | Meneruskan insiden kepada pihak yang punya keahlian atau wewenang |
| Log belajar | Catatan berkala tentang masalah, sumber, verifikasi dan refleksi belajar |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

Bab ini sudah cukup untuk kuis, aktivitas kelas dan tugas. Minggu ini tidak ada bacaan wajib; semuanya opsional.

- **Opsional.** Google, *Site Reliability Engineering* (gratis dibaca di internet), bab 4 "Service Level Objectives" dan bab 14 "Managing Incidents": cara perusahaan besar menetapkan target layanan dan membagi peran saat insiden. https://sre.google/sre-book/table-of-contents/
- **Opsional.** R6 Shotts, *The Linux Command Line*, bab 10 "Processes" (bagian `ps`, `top` dan sinyal). Gratis: https://linuxcommand.org/tlcl.php
- **Opsional.** R3 Canonical, *Ubuntu Server documentation*, bagian How-to, Observability (misalnya "Install Logwatch" untuk ringkasan log harian). https://documentation.ubuntu.com/server/
- **Opsional.** R2 Arpaci-Dusseau, OSTEP, bab 7 "CPU Scheduling" (bagian metrik *turnaround time* dan *response time*). https://pages.cs.wisc.edu/~remzi/OSTEP/
- **Opsional.** R1 Tomsho, *Guide to Operating Systems*, bagian pemeliharaan dan pemantauan kinerja sistem operasi.
- **Opsional.** R4 Silberschatz dkk., bab 20 "The Linux System" (proses dan manajemen sumber daya di Linux).
- Referensi perintah: `man top`, `man vmstat`, `man journalctl`, `man systemctl` di server Anda.

</details>


<div class="kode-selesai" data-week="13"></div>

## Pendalaman (opsional)

Untuk Anda yang ingin tahu lebih jauh. Bagian ini tidak dibutuhkan untuk kode selesai, aktivitas kelas maupun tugas; soal di dalamnya hanya latihan tambahan.

<details class="sub opsi" markdown="1">
<summary>Detail keluaran top, free dan df <span class="sub-progres"></span></summary>

### Kategori waktu CPU

`top` memecah waktu CPU menjadi beberapa kategori pada baris `%Cpu(s)`.

| Kode | Arti | Bila tinggi, artinya |
|---|---|---|
| `us` | Waktu menjalankan program pengguna | Aplikasi sedang bekerja keras |
| `sy` | Waktu di kernel (system call) | Banyak operasi berkas, jaringan atau proses baru |
| `ni` | Program pengguna berprioritas rendah (nice > 0) | Pekerjaan latar yang sudah diturunkan prioritasnya |
| `id` | Menganggur (*idle*) | Masih ada kapasitas |
| `wa` | Menganggur sambil menunggu I/O disk (*I/O wait*) | Disk menjadi hambatan |
| `st` | Dicuri hypervisor untuk VM lain (*steal*) | Host virtual terlalu padat |

Pada kolom `%CPU` per proses, 100% berarti satu inti penuh. Server dengan 4 inti bisa menunjukkan satu proses dengan `%CPU` 340, artinya proses itu memakai sekitar 3,4 inti sekaligus. Angka di baris `%Cpu(s)` adalah rata-rata semua inti, jadi maksimalnya 100%.

### RAM yang tersedia

```bash
free -m
```

```text
               total        used        free      shared  buff/cache   available
Mem:            3936        1756         420          45        1866        2180
Swap:           2047           0        2047
```

<figure class="gbr" markdown="1">
<img src="../assets/img/mg13/free-bar.svg" alt="Keluaran free -m di atas sebagai satu batang RAM. Di Ubuntu 24.04 used = total − available, dan available mencakup free serta cache yang bisa dilepas." loading="lazy">
<figcaption markdown="span"><b>Gambar 13.17</b> Keluaran `free -m` di atas sebagai satu batang RAM. Di Ubuntu 24.04 `used` = total − available, dan available mencakup free serta cache yang bisa dilepas.</figcaption>
</figure>

Kolom yang menentukan adalah **available**: perkiraan memori yang masih bisa dipakai aplikasi baru tanpa swap. Kolom `free` yang kecil itu normal karena Linux sengaja memakai RAM kosong sebagai cache disk.

### Ruang cadangan di ext4

```bash
df -h /
```

```text
Filesystem                         Size  Used Avail Use% Mounted on
/dev/mapper/ubuntu--vg-ubuntu--lv   38G   34G  2.0G  95% /
```

Perhatikan bahwa 34G + 2,0G tidak sama dengan 38G. Sistem berkas ext4 menyisihkan sekitar 5% ruang sebagai **cadangan untuk root** (*reserved blocks*), agar layanan sistem masih bisa menulis ketika pengguna biasa sudah kehabisan ruang. Sistem berkas juga bisa kehabisan *inode* (jatah jumlah berkas): periksa dengan `df -i`.

### Disk mana yang sibuk

Untuk melihat disk mana yang sibuk, pakai `iostat -x` dari paket `sysstat` (`sudo apt install sysstat`); `%util` mendekati 100 berarti disk penuh pekerjaan.

<div class="misi opsi" data-id="mg13-p1" data-dec="1" data-h="723391356" markdown="1">

Di server distributor, `top` menunjukkan proses rekap piutang dengan `%CPU` 250. Kira-kira berapa **inti** CPU yang sedang dipakai proses itu?

<div class="petunjuk" markdown="1">Di kolom %CPU per proses, 100 berarti satu inti penuh.</div>

</div>

<div class="misi opsi" data-id="mg13-p2" data-dec="1" data-h="1266652437" markdown="1">

Berdasarkan keluaran `free -m` di atas, berapa persen RAM yang masih **tersedia** (available) untuk aplikasi? Tulis dengan satu desimal.

<div class="petunjuk" markdown="1">Pakai kolom available, bukan free: 2180 / 3936 × 100.</div>

</div>

<div class="misi opsi" data-id="mg13-p3" data-pilihan="Ada berkas tersembunyi yang tidak dihitung df|Sistem berkas menyisihkan cadangan ruang untuk root|df membulatkan angka secara salah" data-h="3136407821" markdown="1">

Pada `df -h` di atas, Size 38G, Used 34G, Avail 2.0G. Mengapa Used + Avail tidak sama dengan Size?

<div class="petunjuk" markdown="1">Sekitar 5% ruang ext4 hanya boleh dipakai root.</div>

</div>

</details>


## Di kelas

<details class="sub kelas" markdown="1">
<summary>Baseline: Menjalankan VM kasus dan merekam kondisi normal</summary>

<span class="lbl kind">Aktivitas kelas</span> Menyiapkan server latihan dan punya angka pembanding sebelum insiden.

1. Unduh VM kasus dari e-Learn, jalankan sesuai Panduan VM, lalu cek layanan: `systemctl list-units --type=service --state=running`.
2. Rekam 5 menit kondisi normal: `vmstat 5 60 > baseline-vmstat.txt`, `df -h > baseline-df.txt`, `free -h > baseline-free.txt`.
3. Catat waktu respons aplikasi kasus (skrip uji dosen).

**Hasilnya:** Berkas baseline.

</details>

<details class="sub kelas" markdown="1">
<summary>Log belajar: Memulai log belajar ALP</summary>

<span class="lbl kind">Latihan literasi</span> Membiasakan mencatat cara Anda belajar menangani masalah baru.

1. Buat log dengan kolom: tanggal, masalah, sumber yang dipakai, jawaban AI/online dan cara memverifikasinya, hasil, apa yang akan diubah.
2. Isi setiap kali Anda menangani insiden atau mencari cara baru.

**Hasilnya:** Log belajar (diperiksa di check-in, dinilai di ALP).

</details>

<details class="sub kelas" markdown="1">
<summary>Insiden 1: Insiden pertama di VM</summary>

<span class="lbl kind">Latihan</span> Mencoba metode penanganan insiden dari awal sampai laporan.

1. Jalankan `insiden 1` (pemicu dari dosen di VM).
2. Catat keluhannya sebagai tiket: waktu, pelapor, dampak, urgensi dan prioritas.
3. Ikuti tujuh langkah metode. Simpan data sebelum dan sesudah.
4. Tulis laporan insiden 1 halaman.

**Hasilnya:** Laporan insiden 1 halaman + entri log belajar.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](../tugas/alp.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Kualitas ide/gagasan">CPL-3.1</span> Penerapan mekanisme SO
- <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Strategi belajar mandiri
