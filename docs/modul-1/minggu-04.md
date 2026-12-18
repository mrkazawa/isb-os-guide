# Minggu 4 · Presentasi AFL-1 dan umpan balik rekan

<span class="lbl wk">Mg 4</span> <span class="lbl sub" title="Mahasiswa mampu menjelaskan konsep dasar sistem operasi sebagai infrastruktur TI dalam sistem informasi organisasi (peran, struktur, layanan, jenis dan lisensi, virtualisasi dan cloud) untuk kasus bisnisnya berdasarkan pengamatan di Linux, dengan tepat dan didukung bukti.">CPMK-1.1</span> [<span class="lbl task" title="Profil Infrastruktur Sistem Informasi Kasus">AFL-1</span>](../tugas/afl-1.md)

<div class="hook" markdown="1">
Minggu ini tidak ada materi baru. Anda mempresentasikan AFL-1 dan menilai pekerjaan rekan dengan rubrik yang sama dengan yang dipakai dosen. Menilai orang lain adalah cara tercepat melihat kekurangan laporan sendiri. Bab ini merangkai bab 1–3 menjadi satu peta, memperlihatkan contoh jawaban yang kuat, dan menguji apakah Anda siap.
</div>

<figure class="ilustrasi" markdown="1">
<img src="../assets/img/mg04/sampul.svg" alt="Anda mempresentasikan profil infrastruktur, sementara rekan menilai dengan rubrik dan menanyakan asal angka biaya." loading="lazy">
<figcaption markdown="span">Anda mempresentasikan profil infrastruktur, sementara rekan menilai dengan rubrik dan menanyakan asal angka biaya.</figcaption>
</figure>

<div class="tw" style="--c1:38.0%;--c2:47.0%;--c3:14.9%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 4.1–4.6, jalankan simulatornya dan kerjakan 16 soal kuis.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Presentasi AFL-1 bergilir per kelompok<br>• Umpan balik rekan memakai penilai rubrik di ebook<br>• Kuis kilat kelas: satu aksi bisnis dari pengguna sampai perangkat keras | Mengumpulkan laporan dan video AFL-1 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menghubungkan setiap topik Modul 1 dengan pertanyaan bisnis, bukti Linux, dan bagian laporan AFL-1 yang memakainya.
- Membedakan jawaban yang lemah dan kuat berdasarkan rubrik AFL-1.
- Mengenali dan memperbaiki kesalahan yang sering muncul di laporan profil infrastruktur.
- Menyelesaikan soal terpadu yang menggabungkan peran SO, system call, lisensi, virtualisasi dan cloud.
- Menilai draf sendiri atau rekan dengan rubrik AFL-1 sebelum presentasi.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Setiap kuis terbuka di jendela kecil; kuis berikutnya terbuka setelah yang sebelumnya selesai, dan jawaban salah memunculkan petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">4.1</span> Peta konsep Modul 1</summary>

Modul 1 menjawab empat pertanyaan pemilik usaha yang tertulis di tugas AFL-1. Gambar berikut meringkas topik tiap bab dan bagian laporan yang memakainya.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg04/peta-konsep.svg" alt="Peta konsep Modul 1: topik bab 1–3 dan bagian laporan AFL-1 yang memakainya." loading="lazy">
<figcaption markdown="span"><b>Gambar 4.1</b> Peta konsep Modul 1: topik bab 1–3 dan bagian laporan AFL-1 yang memakainya.</figcaption>
</figure>

Tabel berikut merincinya dengan pertanyaan bisnis dan bukti yang bisa Anda tunjukkan.

| Topik (bab) | Pertanyaan bisnis | Bukti atau alat | Bagian laporan |
|---|---|---|---|
| Komponen sistem informasi (1) | apa saja yang membentuk sistem informasi usaha saya, dan di mana SO-nya? | peta komponen dari aktivitas Peta | 1 |
| SO sebagai pengelola sumber daya (1) | apa kerja SO di setiap perangkat, dan apa akibatnya bila gagal? | simulator lapisan; `lscpu`, `free -h`, `lsblk` | 1 dan 2 |
| Kernel, mode kernel dan pengguna, struktur kernel (1) | mengapa satu aplikasi rusak tidak menjatuhkan yang lain, tetapi driver rusak bisa? | `ps -ef` (thread kernel dalam `[ ]`), `top` (`us` dan `sy`) | 2 |
| Booting dan systemd (1) | apakah layanan bisnis menyala sendiri setelah listrik padam? | `pstree -p`, `systemctl is-enabled`, `systemd-analyze` | 2 |
| Layanan SO dan system call (2) | layanan SO apa yang dipakai aksi bisnis saya? buktinya? | simulator system call; `strace -c`, `strace -e trace=...` | 2 |
| Jenis SO (2) | SO apa yang cocok untuk tiap perangkat usaha? | tabel perangkat dan SO-nya | 1 dan 3 |
| Lisensi, siklus dukungan, TCO (2) | berapa biaya dan risikonya selama beberapa tahun? | situs resmi vendor (dengan tanggal akses), tabel TCO | 3 |
| Virtualisasi, hypervisor, overcommit (3) | cukupkah satu server untuk semua beban kerja saya? | simulator `vmhost`, `systemd-detect-virt`, `lscpu` | 3 |
| Kontainer (3) | perlukah VM, atau cukup kontainer? | tabel perbandingan, contoh aplikasi kasus | 3 |
| Cloud dan tanggung jawab bersama (3) | apa yang tetap menjadi tanggung jawab saya bila pindah ke cloud? | tabel tanggung jawab bersama | 3 |
| CapEx, OpEx dan titik impas (3) | server sendiri atau cloud, mana yang lebih masuk akal? | panel biaya simulator dengan harga resmi | 3 |
| Fisik dan VM (3) | apakah server saya mesin fisik atau VM, dan apa artinya? | LK3: `systemd-detect-virt`, `lscpu`, `free -h`, `df -h` di dua mesin | 2 dan 3 |

Hubungan antartopik juga penting. Hypervisor membagi komputer kepada SO, sebagaimana SO membagi komputer kepada proses. Cloud adalah virtualisasi yang disewakan. Lisensi dan TCO menentukan pilihan mana yang layak dari semua yang secara teknis bisa. Laporan yang kuat memperlihatkan alur ini, bukan sekadar daftar topik.

Sebelum presentasi, salin tabel di atas dan ganti kolom "Pertanyaan bisnis" dengan versi kasus Anda. Untuk kafe dengan pesanan online, pertanyaan pada baris booting menjadi "apakah aplikasi pesanan menyala sendiri setelah listrik padam saat jam makan siang?". Baris yang belum bisa Anda isi dengan bukti adalah bagian laporan yang masih lemah.

### Tiga kriteria yang dinilai

<figure class="gbr" markdown="1">
<img src="../assets/img/mg04/kriteria-bobot.svg" alt="Bobot tiga kriteria AFL-1 dan syarat jenjang A masing-masing." loading="lazy">
<figcaption markdown="span"><b>Gambar 4.2</b> Bobot tiga kriteria AFL-1 dan syarat jenjang A masing-masing.</figcaption>
</figure>

Selain syarat jenjang A itu, penilai mencari konsep yang benar dengan kata sendiri dan dikaitkan dengan kasus, setiap klaim dengan keluaran perintah yang tepat dan ditafsirkan, serta lembar kerja lengkap dengan umpan balik check-in yang ditindaklanjuti.

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">4.2</span> Contoh jawaban kuat: bagian 2 untuk Sinar Jaya</summary>

Berikut contoh potongan bagian 2 laporan ("Peran, struktur dan layanan SO, dengan bukti") untuk Toko Bangunan Sinar Jaya. Kasusnya bukan kasus Anda, jadi jangan disalin; perhatikan polanya.

### Versi lemah

> Sistem operasi adalah perangkat lunak yang mengelola perangkat keras dan menyediakan layanan untuk program. Kernel adalah inti dari sistem operasi. Berikut hasil perintah di server:
> (tangkapan layar `uname -a`, `free -h`, `ps -ef`, `strace -c` tanpa keterangan)

Definisinya benar, tetapi disalin dari buku, tidak menyebut usaha sama sekali, dan buktinya hanya ditempel. Di rubrik, ini jenjang D sampai C untuk penjelasan konsep dan C untuk bukti.

### Versi kuat

> **2.1 Server toko dan SO-nya.** Server kasir Sinar Jaya menjalankan Ubuntu Server 24.04.3 LTS dengan kernel Linux 6.8.0-87-generic (`/etc/os-release` dan `uname -a`). Versi LTS ini menerima pembaruan keamanan standar sampai 2029, sehingga aman dipakai selama umur server.
>
> **2.2 SO mengelola sumber daya yang dipakai kasir.** `lscpu` menunjukkan 4 CPU logis dan `free -h` menunjukkan 3,8 GiB RAM dengan 2,4 GiB `available`. Kernel membagi keempat CPU itu di antara layanan POS, basis data dan web. Memori yang tersisa cukup untuk satu layanan tambahan; kolom `free` yang hanya 812 MiB bukan tanda kekurangan karena 1,9 GiB dipakai sebagai cache yang dapat dilepas.
>
> **2.3 Kernel dan mode pengguna.** `ps -ef` memperlihatkan dua kelompok proses: thread kernel bertanda kurung siku dengan PPID 2 (misalnya `[ksoftirqd/0]`), dan layanan di mode pengguna yang dinyalakan systemd (PID 1), yaitu `mariadbd` (pengguna `mysql`) dan `pos` (pengguna `pos`). Karena POS berjalan di mode pengguna, kesalahan di aplikasi laporan tidak dapat merusak memori POS; sebaliknya, driver yang buruk di kernel dapat menghentikan seluruh toko, sehingga kami menyarankan hanya memasang driver dari vendor resmi.
>
> **2.4 Layanan SO saat menyimpan transaksi.** `strace -e trace=openat,read,write,close python3 simpan_transaksi.py` menunjukkan:
> `openat(AT_FDCWD, "data/transaksi.csv", O_WRONLY|O_CREAT|O_APPEND|O_CLOEXEC, 0666) = 3`
> `write(3, "2026-02-09 08:15:02,ani,SB-01,2,"..., 39) = 39`
> Aplikasi meminta kernel membuka berkas transaksi untuk ditambah di akhir, lalu menulis satu baris 39 byte. Aplikasi tidak menulis ke disk sendiri; layanan sistem berkas SO yang mengerjakannya. Artinya, hak akses yang diatur SO pada `transaksi.csv` menentukan siapa yang bisa menambah atau mengubah penjualan.

### Mengapa versi kuat dinilai tinggi

<figure class="gbr" markdown="1">
<img src="../assets/img/mg04/pola-bukti.svg" alt="Pola paragraf 2.4: baris bukti, artinya, siapa yang mengerjakan, dan akibatnya bagi usaha." loading="lazy">
<figcaption markdown="span"><b>Gambar 4.3</b> Pola paragraf 2.4: baris bukti, artinya, siapa yang mengerjakan, dan akibatnya bagi usaha.</figcaption>
</figure>

| Ciri | Kriteria yang terpenuhi |
|---|---|
| Setiap paragraf dimulai dari usaha (kasir, transaksi), bukan dari definisi | Penjelasan konsep: dikaitkan dengan kasus |
| Konsep dijelaskan dengan kata sendiri dan dipakai untuk menjelaskan sesuatu (cache, mode pengguna) | Penjelasan konsep: jenjang B |
| Ada alasan dukungan (LTS sampai 2029) dan saran driver resmi | Penjelasan konsep: menuju jenjang A |
| Setiap klaim menyebut perintah dan baris keluarannya | Bukti: tepat dan ditafsirkan (jenjang B) |
| Hanya baris yang relevan yang dikutip, bukan ratusan baris | Bukti: akurat, mudah diperiksa |

Untuk jenjang A pada kriteria bukti, bagian 3 perlu menambahkan perbandingan dua kondisi dari LK3, misalnya `systemd-detect-virt` di PC lab (`none`) dan di server kasir (`kvm`), lalu menjelaskan artinya bagi biaya dan pemeliharaan.

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">4.3</span> Kesalahan yang sering muncul</summary>

Kesalahan berikut sering ditemukan pada laporan profil infrastruktur. Periksa draf Anda satu per satu; empat yang paling sering ada di gambar.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg04/kesalahan-umum.svg" alt="Empat kesalahan yang paling sering muncul di laporan dan perbaikannya." loading="lazy">
<figcaption markdown="span"><b>Gambar 4.4</b> Empat kesalahan yang paling sering muncul di laporan dan perbaikannya.</figcaption>
</figure>

| Kesalahan | Mengapa salah | Perbaikan |
|---|---|---|
| Menempel keluaran tanpa tafsiran | penilai tidak tahu apa yang Anda pahami | setiap bukti: baris yang dikutip, artinya, akibatnya bagi usaha |
| Menyebut bash sebagai kernel | shell adalah program di mode pengguna | kernel hanya Linux itu sendiri; bash, ps, pos berjalan di mode pengguna |
| Menyalin daftar sembilan layanan SO | tidak menunjukkan layanan yang benar-benar dipakai | pilih layanan yang dipakai aksi bisnis kasus Anda, buktikan dengan strace |
| "Open source berarti gratis dan tanpa dukungan" | dukungan bisa dibeli; ada biaya staf dan pelatihan | bandingkan dengan TCO, bukan hanya harga lisensi |
| "Di cloud keamanannya urusan penyedia" | data dan hak akses selalu tanggung jawab usaha | sebut lapisan yang tetap Anda urus menurut model layanannya |
| Membandingkan cloud dan server sendiri hanya per bulan | mengabaikan ketergantungan internet, keterampilan, lokasi data | tambahkan minimal dua faktor selain harga |
| Memakai keluaran dari server atau laporan orang lain | bukti harus dari perintah yang Anda jalankan | jalankan sendiri; data buatan AI dianggap pemalsuan |
| Tidak menulis tindak lanjut check-in | syarat jenjang B kriteria keterlibatan | daftar umpan balik dan perubahan yang Anda buat |

### Contoh perbaikan satu kalimat

Lemah: "Cloud lebih murah daripada server sendiri."

Kuat: "Dengan dua VM sekarang, cloud (harga resmi penyedia X, diakses 2 Maret) lebih murah per bulan daripada server sendiri. Tetapi kasir kami bergantung pada server setiap saat, dan internet toko putus beberapa kali sebulan, sehingga kami menyarankan server kasir tetap di toko dan hanya toko online di cloud."

Kalimat kedua memuat angka dengan sumber, faktor selain harga, dan keputusan yang jelas. Itu yang dicari jenjang A.

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">4.4</span> Latihan terpadu: konsep <span class="sub-progres"></span></summary>

Soal berikut mencampur topik bab 1–3. Kerjakan tanpa membuka bab lain dulu; buka hanya bila petunjuk muncul.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg04/campur-bab.svg" alt="Soal terpadu mengambil topik dari ketiga bab: jawab sendiri dulu, buka petunjuk hanya bila perlu." loading="lazy">
<figcaption markdown="span"><b>Gambar 4.5</b> Soal terpadu mengambil topik dari ketiga bab: jawab sendiri dulu, buka petunjuk hanya bila perlu.</figcaption>
</figure>

<div class="misi" data-id="mg04-1" data-pilihan="Aplikasi → SO → perangkat keras|Aplikasi → perangkat keras → SO|SO → aplikasi → perangkat keras" data-h="553489342" markdown="1">

Kuis kilat. Urutan yang benar saat aplikasi kasir menyimpan transaksi ke disk?

<div class="petunjuk" markdown="1">Aplikasi tidak boleh menyentuh perangkat keras. Siapa perantaranya?</div>

</div>

<div class="misi" data-id="mg04-2" data-pilihan="uname -a|cat /etc/os-release|lscpu|lsblk" data-h="4233985043" markdown="1">

Pemilik klinik bertanya, "Server kita Ubuntu versi berapa, dan masih didukung sampai kapan?" Perintah mana yang memberi versi distribusinya?

<div class="petunjuk" markdown="1"><code>uname</code> melaporkan kernel, bukan distribusi.</div>

</div>

<div class="misi" data-id="mg04-3" data-dec="0" data-h="1024243015" markdown="1">

Sebuah program menjalankan 3 operasi hitung dan 4 system call. Berapa kali CPU berpindah mode?

<div class="petunjuk" markdown="1">Hanya system call yang memindahkan mode, masing-masing dua kali.</div>

</div>

<div class="misi" data-id="mg04-4" data-pilihan="Kesalahan di kernel bisa menghentikan seluruh server|Aplikasi lain ikut berhenti karena berbagi memori|Tidak ada yang terjadi karena driver berjalan di mode pengguna" data-h="2741050382" markdown="1">

Distributor memasang driver timbangan digital buatan pihak ketiga di server Linux. Apa risiko yang harus dijelaskan analis kepada manajer?

<div class="petunjuk" markdown="1">Driver berjalan sebagai bagian dari kernel, di mode kernel.</div>

</div>

<div class="misi" data-id="mg04-5" data-pilihan="Masih aman selama antivirus terpasang|Tidak menerima tambalan keamanan lagi, sehingga perlu direncanakan penggantiannya|Otomatis diperbarui ke versi baru" data-h="461245038" markdown="1">

Di akhir 2026, kasir kafe masih memakai Windows 10 tanpa program pembaruan berbayar. Apa yang benar?

<div class="petunjuk" markdown="1">Dukungan Windows 10 berakhir 14 Oktober 2025.</div>

</div>

<div class="misi" data-id="mg04-6" data-pilihan="Mesin virtual|Kontainer" data-h="3441255984" markdown="1">

Kafe ingin menjalankan tiga salinan aplikasi pesanan berbasis Linux saat jam makan siang dan mematikannya sore hari. Yang paling ringan dan cepat dinyalakan?

<div class="petunjuk" markdown="1">Mana yang berbagi kernel host dan tidak perlu booting SO?</div>

</div>

<div class="misi" data-id="mg04-7" data-pilihan="Penyedia SaaS|Hotel|Penyedia internet" data-h="2106353373" markdown="1">

Hotel memakai aplikasi reservasi SaaS. Seorang resepsionis yang sudah berhenti bekerja masih bisa masuk karena akunnya tidak dinonaktifkan. Menurut model tanggung jawab bersama, siapa yang lalai?

<div class="petunjuk" markdown="1">Baris "Data dan hak akses pengguna" berlaku di semua model.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">4.5</span> Latihan terpadu: bukti dan keputusan <span class="sub-progres"></span></summary>

Soal berikut meminta Anda membaca keluaran dan menghitung, seperti di laporan.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg04/bukti-keputusan.svg" alt="Alur yang sama dengan laporan: baca keluaran, tunjuk baris yang relevan, hitung, lalu putuskan." loading="lazy">
<figcaption markdown="span"><b>Gambar 4.6</b> Alur yang sama dengan laporan: baca keluaran, tunjuk baris yang relevan, hitung, lalu putuskan.</figcaption>
</figure>

```text
$ pstree -p
systemd(1)-+-apache2(811)-+-apache2(830)
           |              `-apache2(831)
           |-cron(640)
           |-postgres(760)-+-postgres(790)
           |               `-postgres(791)
           `-sshd(702)---sshd(1450)---sshd(1502)---bash(1503)---pstree(1530)
```

<div class="misi" data-id="mg04-8" data-dec="0" data-h="906799682" markdown="1">

Keluaran di atas berasal dari server rekam medis klinik. Berapa proses `apache2` yang berjalan (induk dan anaknya)?

<div class="petunjuk" markdown="1">Hitung semua nama <code>apache2</code>, termasuk PID 811.</div>

</div>

<div class="misi" data-id="mg04-9" data-pilihan="Berkas rekam_medis.csv tidak ada|SO menolak karena pengguna proses tidak punya hak baca|Disk server penuh" data-h="682757816" markdown="1">

Aplikasi laporan klinik gagal, dan strace menampilkan `openat(AT_FDCWD, "/srv/klinik/rekam_medis.csv", O_RDONLY) = -1 EACCES (Permission denied)`. Apa artinya?

<div class="petunjuk" markdown="1">EACCES berbeda dengan ENOENT.</div>

</div>

<div class="misi" data-id="mg04-10" data-dec="0" data-h="2314375987" markdown="1">

Server distributor punya 2 prosesor, masing-masing 12 core. Dengan aturan minimum Windows Server (8 core per prosesor, 16 core per server), berapa lisensi core yang dibutuhkan?

<div class="petunjuk" markdown="1">Hitung per prosesor dulu (ambil yang lebih besar dari jumlah core dan 8), jumlahkan, lalu bandingkan dengan 16.</div>

</div>

<div class="misi" data-id="mg04-11" data-dec="0" data-h="364927899" markdown="1">

Pilihan SO server X untuk hotel (angka rekaan): lisensi Rp 12.000.000 sekali bayar, dukungan Rp 250.000 per bulan. Berapa TCO selama 4 tahun?

<div class="petunjuk" markdown="1">Lisensi ditambah dukungan selama 48 bulan.</div>

</div>

<div class="misi" data-id="mg04-12" data-dec="0" data-h="1368776787" markdown="1">

Dengan harga contoh simulator (Rp 150.000/vCPU, Rp 75.000/GB RAM, Rp 1.500/GB disk per bulan), berapa biaya cloud per bulan untuk satu VM LMS bimbingan belajar berukuran 2 vCPU, 8 GB RAM dan 100 GB disk?

<div class="petunjuk" markdown="1">Kalikan setiap sumber daya dengan harganya, lalu jumlahkan.</div>

</div>

<div class="misi" data-id="mg04-13" data-pilihan="Ya, masih tersisa ruang|Tidak, karena total RAM menjadi 68 GB, melebihi RAM fisik|Ya, karena RAM boleh overcommit seperti vCPU" data-h="2590482696" markdown="1">

Host hotel punya 64 GB RAM dan menjalankan VM dengan RAM 16, 16 dan 24 GB. Manajer ingin menambah VM CCTV dengan 12 GB RAM. Apakah aman?

<div class="petunjuk" markdown="1">Jumlahkan RAM semua VM termasuk yang baru, lalu bandingkan dengan RAM fisik.</div>

</div>

<div class="misi" data-id="mg04-14" data-pilihan="Mesin fisik dengan prosesor Microsoft|VM yang berjalan di Hyper-V atau Azure|Kontainer Docker" data-h="1418884598" markdown="1">

Di server yang disewa distributor, `systemd-detect-virt` menampilkan `microsoft`. Apa kesimpulannya?

<div class="petunjuk" markdown="1">Perintah ini menyebut jenis virtualisasi; lihat tabel keluarannya di bab 3.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">4.6</span> Menyiapkan laporan, video dan presentasi <span class="sub-progres"></span></summary>

### Laporan (PDF maks. 5 halaman tanpa lampiran)

| Bagian | Halaman | Isi minimum |
|---|---|---|
| 1. Peta komponen sistem informasi kasus | 1 | diagram pengguna → aplikasi → data → SO → perangkat keras/jaringan; SO di tiap perangkat dengan satu kalimat perannya |
| 2. Peran, struktur dan layanan SO, dengan bukti | 2 | bukti LK1 dan LK2, masing-masing ditafsirkan |
| 3. Pilihan SO dan virtualisasi/cloud, dengan implikasinya | 1,5 | perbandingan 2–3 SO server dari situs resmi; server sendiri vs VM vs cloud dengan bukti LK3 dan hitungan biaya |
| 4. Sumber | 0,5 | situs resmi dengan tanggal akses, bab buku yang dipakai |
| Lampiran | – | penggunaan AI dan hasil pendeteksi AI |

Tugas ini memakai AI level 3: AI boleh merapikan bahasa tulisan Anda sendiri, tetapi tidak boleh menulis penjelasan konsep atau perbandingan SO. Keluaran perintah harus dari perintah yang Anda jalankan sendiri.

### Video (maks. 5 menit)

<figure class="gbr" markdown="1">
<img src="../assets/img/mg04/video-timeline.svg" alt="Susunan video lima menit yang bekerja baik." loading="lazy">
<figcaption markdown="span"><b>Gambar 4.7</b> Susunan video lima menit yang bekerja baik.</figcaption>
</figure>

Gunakan suara dan rekaman layar Anda sendiri.

### Presentasi di kelas

Bayangkan pendengar Anda adalah pemilik usaha di kartu kasus, bukan dosen. Mulai dari masalah usaha, tunjukkan satu bukti, tutup dengan satu saran. Siapkan jawaban untuk dua pertanyaan yang hampir selalu muncul: "dari mana angka biayanya?" dan "apa yang terjadi bila internet atau server mati?"

### Nilai draf sendiri atau rekan

Pilih jenjang yang paling jujur untuk setiap kriteria, lalu tulis buktinya. Jika ada kriteria di bawah B, perbaiki dulu sebelum mengumpulkan.

<div class="w" data-widget="rubric" data-task="afl-1" data-src="../../assets/data/rubrik.json"></div>

<div class="misi" data-id="mg04-15" data-pilihan="Hanya menempel keluaran perintah|Mengutip definisi dari buku|Menunjuk baris keluaran dan menjelaskan artinya bagi usaha" data-h="1776141887" markdown="1">

Bukti pengamatan Linux yang dinilai tinggi di rubrik AFL-1 adalah ...

<div class="petunjuk" markdown="1">Baca deskripsi jenjang B kriteria bukti pada penilai rubrik di atas.</div>

</div>

<div class="misi" data-id="mg04-16" data-goal="rubric-done" markdown="1">

Isi penilaian **untuk diri sendiri atau satu rekan**: setiap kriteria punya pilihan jenjang dan komentar bukti (minimal 5 kata).

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Modul 1 menjawab empat pertanyaan pemilik: komponen dan letak SO, layanan SO yang dipakai, SO dan lisensi yang cocok, serta server sendiri, VM atau cloud.
- Setiap topik punya bukti Linux atau simulator yang bisa ditunjukkan dan tempat di laporan.
- Jawaban kuat dimulai dari usaha, menjelaskan konsep dengan kata sendiri, mengutip baris keluaran yang tepat, dan menafsirkan akibatnya.
- Jenjang A menuntut alasan biaya, lisensi atau dukungan untuk konsep, dan perbandingan dua kondisi untuk bukti.
- Kesalahan umum: menempel tanpa tafsiran, menyamakan kernel dengan distribusi, membaca `free` alih-alih `available`, harga tanpa sumber resmi, menganggap cloud otomatis aman.
- Laporan maks. 5 halaman, video maks. 5 menit, catatan tindak lanjut check-in, dan lampiran penggunaan AI.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Profil infrastruktur | gambaran komponen TI sebuah usaha, termasuk SO di tiap perangkat, beserta buktinya |
| Bukti pengamatan | keluaran perintah yang Anda jalankan sendiri, dikutip seperlunya dan ditafsirkan |
| Tafsiran | penjelasan arti sebuah keluaran dan akibatnya bagi usaha |
| Perbandingan dua kondisi | bukti yang sama diambil di dua keadaan (mis. fisik dan VM) lalu dibandingkan |
| Tanggal akses | tanggal Anda membuka sumber di internet, wajib untuk harga dan lisensi |
| Tindak lanjut check-in | catatan umpan balik dosen dan perubahan yang Anda buat |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

Bab ini sudah cukup untuk kuis, aktivitas kelas dan tugas. Minggu asesmen tidak punya bacaan wajib.

- **Bila perlu mengulang:** R2 OSTEP bab 2 "Introduction to Operating Systems", bab 6 "Mechanism: Limited Direct Execution" dan lampiran "Virtual Machine Monitors"; R6 Shotts bab 3 "Exploring the System" dan bab 10 "Processes"; R3 Ubuntu Server documentation, "Introduction to virtualization".
- **Opsional.** R1 Tomsho, *Guide to Operating Systems*: bagian pengantar SO, jenis SO, dan virtualisasi, sebagai contoh cara menulis penjelasan SO untuk praktisi TI.
- Brief dan rubrik AFL-1 di halaman tugas situs ini.

</details>


<div class="kode-selesai" data-week="4"></div>



## Di kelas

- Presentasi AFL-1 bergilir per kelompok
- Umpan balik rekan memakai penilai rubrik di ebook
- Kuis kilat kelas: satu aksi bisnis dari pengguna sampai perangkat keras

## Untuk tugas

Minggu ini [<span class="lbl task" title="Profil Infrastruktur Sistem Informasi Kasus">AFL-1</span>](../tugas/afl-1.md) dinilai. Yang dikumpulkan:

- Laporan PDF maks. 5 halaman (tanpa lampiran)
- Tautan video maks. 5 menit
- Catatan tindak lanjut check-in (maks. 1 halaman)
