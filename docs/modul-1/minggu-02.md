# Minggu 2 · Bagaimana aplikasi meminta tolong ke SO

<span class="lbl wk">Mg 2</span> <span class="lbl sub" title="Mahasiswa mampu menjelaskan konsep dasar sistem operasi sebagai infrastruktur TI dalam sistem informasi organisasi (peran, struktur, layanan, jenis dan lisensi, virtualisasi dan cloud) untuk kasus bisnisnya berdasarkan pengamatan di Linux, dengan tepat dan didukung bukti.">CPMK-1.1</span> [<span class="lbl task" title="Profil Infrastruktur Sistem Informasi Kasus">AFL-1</span>](../tugas/afl-1.md)

<div class="hook" markdown="1">
Bayangkan setiap aplikasi boleh menulis langsung ke disk. Satu aplikasi kasir yang salah ketik bisa menimpa data keuangan milik aplikasi lain. Karena itu SO memasang "loket": aplikasi harus antre di loket bernama **system call**, dan hanya SO yang boleh masuk ke ruang mesin. Minggu ini Anda melihat loket itu bekerja, lalu menjawab pertanyaan yang lebih mahal: SO mana, dengan lisensi apa, yang pantas dibayar oleh sebuah usaha?
</div>

<figure class="ilustrasi" markdown="1">
<img src="../assets/img/mg02/sampul.svg" alt="Aplikasi antre di loket system call; hanya kernel yang boleh masuk ke ruang mesin, sementara Dewi memikirkan SO dan lisensinya." loading="lazy">
<figcaption markdown="span">Aplikasi antre di loket system call; hanya kernel yang boleh masuk ke ruang mesin, sementara Dewi memikirkan SO dan lisensinya.</figcaption>
</figure>

<div class="tw" style="--c1:32.2%;--c2:43.3%;--c3:24.5%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 2.1–2.6, jalankan simulatornya dan kerjakan 21 soal kuis.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 2<br>• Praktik di server kelas (LK2): strace satu aksi aplikasi dan menafsirkan hasilnya<br>• Membandingkan lisensi dan dukungan SO untuk kasus | Tidak ada tugas baru: hasil strace dan tabel lisensi dari sesi menjadi bagian 3–4 AFL-1 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menjelaskan layanan yang disediakan SO bagi aplikasi dan pengguna, dengan contoh aksi bisnis.
- Menjelaskan mekanisme system call dan perpindahan mode, serta menghitung jumlah system call dan perpindahan mode sebuah program.
- Membaca keluaran `strace` dan `strace -c` untuk membuktikan layanan SO yang dipakai sebuah aplikasi.
- Membedakan SO desktop, server, mobile dan tertanam, serta memilih jenis yang sesuai untuk perangkat usaha.
- Membandingkan model lisensi, siklus dukungan dan total biaya kepemilikan beberapa SO server untuk sebuah kasus.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Setiap kuis terbuka di jendela kecil; kuis berikutnya terbuka setelah yang sebelumnya selesai, dan jawaban salah memunculkan petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">2.1</span> Layanan sistem operasi <span class="sub-progres"></span></summary>

Bab 1 menyebut SO sebagai pengelola sumber daya. Dari sisi aplikasi, pengelolaan itu terlihat sebagai **layanan** (*services*): hal-hal yang bisa diminta aplikasi atau pengguna kepada SO. Programmer aplikasi kasir tidak membuat sendiri cara membuka berkas, mengirim data ke jaringan, atau memeriksa kata sandi. Semuanya sudah disediakan SO, sama untuk semua aplikasi.

### Daftar layanan dan contohnya di usaha

<figure class="gbr" markdown="1">
<img src="../assets/img/mg02/layanan-so.svg" alt="Sembilan layanan SO dengan contohnya di Sinar Jaya. Perlindungan berarti SO memeriksa identitas pengguna dan hak aksesnya." loading="lazy">
<figcaption markdown="span"><b>Gambar 2.1</b> Sembilan layanan SO dengan contohnya di Sinar Jaya. Perlindungan berarti SO memeriksa identitas pengguna dan hak aksesnya.</figcaption>
</figure>

Layanan di belakang layar justru yang menentukan apakah usaha aman dan lancar. Saat menulis laporan, pilih layanan yang benar-benar dipakai oleh aksi bisnis kasus Anda, jangan menyalin seluruh daftar.

### Dua arti kata "layanan"

Di Linux Anda juga akan bertemu kata *service* dalam arti lain: program latar belakang yang berjalan terus, misalnya `mariadb.service` atau `ssh.service`. Program seperti ini disebut **daemon**. Daemon adalah *pengguna* layanan SO, sama seperti aplikasi kasir: basis data MariaDB meminta SO membuka berkas data dan menerima koneksi jaringan. Jadi ketika laporan Anda menyebut "layanan SO", maksudnya kemampuan yang disediakan SO, bukan daftar daemon di `systemctl`.

### Di Linux: layanan pencatatan

Layanan pencatatan paling mudah dilihat. systemd mencatat setiap layanan yang dinyalakan, berhenti atau gagal ke dalam *journal*, dan Anda bisa membacanya per layanan:

```text
$ journalctl -u pos --since today
Feb 09 07:59:58 kasir-srv systemd[1]: Starting pos.service - Aplikasi kasir Sinar Jaya...
Feb 09 08:00:01 kasir-srv systemd[1]: Started pos.service - Aplikasi kasir Sinar Jaya.
```

Dua baris ini menjawab pertanyaan pemilik "jam berapa POS siap tadi pagi?" dengan bukti, bukan perkiraan. Di Modul 4 Anda akan memakai log seperti ini untuk menelusuri insiden.

### Antarmuka: GUI, CLI, dan mengapa server memakai CLI

PC kasir membutuhkan GUI karena kasir bukan orang TI. Server sebaliknya umumnya dipasang tanpa GUI (*headless*): GUI memakan memori dan CPU yang lebih baik dipakai basis data, dan menambah perangkat lunak yang harus diperbarui (dan bisa diserang).

<figure class="gbr" markdown="1">
<img src="../assets/img/mg02/gui-cli.svg" alt="Kasir memakai GUI; server tanpa GUI diatur dari jauh lewat SSH dengan CLI, shell yang sama dengan yang Anda pakai di LK1." loading="lazy">
<figcaption markdown="span"><b>Gambar 2.2</b> Kasir memakai GUI; server tanpa GUI diatur dari jauh lewat SSH dengan CLI, shell yang sama dengan yang Anda pakai di LK1.</figcaption>
</figure>

<div class="misi" data-id="mg02-1" data-pilihan="Komunikasi|Perlindungan dan keamanan|Operasi I/O|Alokasi sumber daya" data-h="2313339379" markdown="1">

Di klinik pratama, perawat bisa membuka data antrean tetapi ditolak saat membuka berkas rekam medis yang hanya untuk dokter. Layanan SO mana yang bekerja?

<div class="petunjuk" markdown="1">SO memeriksa siapa pengguna dan apa haknya terhadap berkas itu.</div>

</div>

<div class="misi" data-id="mg02-2" data-pilihan="Ya, mariadb.service adalah salah satu layanan SO|Bukan; itu daemon yang memakai layanan SO|Bukan; itu bagian dari kernel" data-h="2128245075" markdown="1">

`systemctl status mariadb` menampilkan kata *service*. Apakah ini "layanan SO" dalam arti subbab ini?

<div class="petunjuk" markdown="1">MariaDB adalah program biasa yang berjalan di latar belakang dan meminta SO membuka berkas serta menerima koneksi.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">2.2</span> System call: pintu resmi ke kernel <span class="sub-progres"></span></summary>

Bab 1 menjelaskan bahwa aplikasi berjalan di mode pengguna dan tidak boleh menyentuh perangkat keras. Satu-satunya cara aplikasi memakai layanan SO adalah **system call** (*panggilan sistem*): permintaan resmi kepada kernel, dengan nama dan aturan yang sudah ditentukan.

### Apa yang terjadi saat system call

Misalkan aplikasi kasir ingin menulis satu baris transaksi ke berkas. Urutannya:

<figure class="gbr" markdown="1">
<img src="../assets/img/mg02/syscall-alur.svg" alt="Lima langkah satu system call. Perpindahan ke mode kernel disebut trap." loading="lazy">
<figcaption markdown="span"><b>Gambar 2.3</b> Lima langkah satu system call. Perpindahan ke mode kernel disebut trap.</figcaption>
</figure>

Pada langkah 1 aplikasi meminta "tulis baris transaksi ini ke berkas nomor 3". Pada langkah 3 kernel memeriksa apakah berkas nomor 3 memang dibuka oleh proses ini dan boleh ditulis. Pada langkah 5 kernel mengembalikan jumlah byte yang ditulis, atau kode kesalahan.

Jadi setiap system call berarti **dua perpindahan mode**: masuk ke kernel dan kembali ke pengguna. Perpindahan ini ada biayanya: prosesor harus menyimpan keadaan aplikasi, memeriksa, lalu memulihkannya. Operasi biasa seperti menjumlahkan harga dikerjakan langsung di mode pengguna dan jauh lebih murah.

### Kategori system call

Linux punya ratusan system call. Untuk analis, cukup mengenali kategorinya dan beberapa nama yang sering muncul di `strace`:

| Kategori | Contoh system call di Linux | Contoh aksi bisnis |
|---|---|---|
| Pengendalian proses | `fork`/`clone`, `execve`, `exit_group`, `wait4` | systemd menjalankan aplikasi laporan |
| Pengelolaan berkas | `openat`, `read`, `write`, `close` | menyimpan dan membaca transaksi |
| Pengelolaan perangkat | `ioctl` | mengatur printer struk |
| Informasi | `getpid`, `clock_gettime`, `uname` | mencatat jam transaksi |
| Komunikasi | `socket`, `connect`, `sendto`, `recvfrom` | mengirim transaksi ke server basis data |
| Perlindungan | `chmod`, `chown` | mengatur siapa boleh membaca berkas gaji |
| Memori | `mmap`, `brk` | aplikasi meminta tambahan memori |

### API dan system call

Programmer jarang memanggil system call secara langsung. Ia memakai fungsi bahasa pemrograman, misalnya `open()` dan `write()` di Python, yang disebut **API** (*application programming interface*). Fungsi itu kemudian memanggil pustaka sistem (di Linux, pustaka C `glibc`), dan pustaka itulah yang memanggil system call.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg02/api-syscall.svg" alt="Dari API ke system call. Python menampung data di memori (buffer) dan baru menulis saat penampungnya penuh atau berkas ditutup." loading="lazy">
<figcaption markdown="span"><b>Gambar 2.4</b> Dari API ke system call. Python menampung data di memori (*buffer*) dan baru menulis saat penampungnya penuh atau berkas ditutup.</figcaption>
</figure>

Karena itu satu baris `f.write(...)` belum tentu langsung menjadi satu `write`. Penampungan ini sengaja dibuat untuk mengurangi jumlah perpindahan mode.

### Di Linux: waktu di mode pengguna dan mode kernel

Perintah `time` menjalankan sebuah program dan melaporkan ke mana waktunya habis:

```text
$ time python3 laporan_harian.py
Laporan tersimpan: laporan-2026-02-09.csv

real    0m2.413s
user    0m1.902s
sys     0m0.311s
```

`real` adalah waktu yang dirasakan pengguna dari awal sampai akhir. `user` adalah waktu CPU menjalankan kode program di mode pengguna, dan `sys` adalah waktu CPU yang dipakai kernel untuk melayani system call program itu. Selisih `real` dengan jumlah `user` dan `sys` adalah waktu program **menunggu**, misalnya menunggu disk atau jaringan. Bagi analis, angka ini menunjukkan arah perbaikan: `user` besar berarti perhitungan program yang berat, `sys` besar berarti program terlalu sering meminta layanan SO, misalnya menulis ke disk sedikit demi sedikit.

### Coba: kapan aplikasi pindah ke mode kernel?

Susun operasi, lalu tekan **Jalankan**. Pilih contoh *Program simpan_transaksi.py* untuk melihat program yang akan Anda lacak di server pada LK2. Di simulator ini, operasi biasa memakan 1 satuan waktu dan system call 5 satuan.

<div class="w" data-widget="syscall"></div>

<div class="misi" data-id="mg02-3" data-goal="sc-run" markdown="1">

Jalankan program yang memakai paling sedikit **3 system call**.

</div>

<div class="misi" data-id="mg02-4" data-dec="0" data-h="856466825" markdown="1">

Pilih contoh **Program simpan_transaksi.py** lalu jalankan. Berapa system call yang dipanggil?

<div class="petunjuk" markdown="1">Hitung operasi yang turun ke jalur "Mode kernel". "Hitung total" tidak termasuk.</div>

</div>

<div class="misi" data-id="mg02-5" data-dec="0" data-h="501951850" markdown="1">

Pada program yang sama, berapa kali CPU berpindah mode?

<div class="petunjuk" markdown="1">Setiap system call = masuk ke kernel lalu kembali ke pengguna.</div>

</div>

<div class="misi" data-id="mg02-6" data-dec="0" data-h="2247118416" markdown="1">

Masih pada program yang sama, berapa satuan waktu total yang dibutuhkan (operasi biasa 1 satuan, system call 5 satuan)?

<div class="petunjuk" markdown="1">Ada 2 operasi "Hitung total" dan 6 system call. Bandingkan dengan angka waktu di simulator.</div>

</div>

<div class="misi" data-id="mg02-7" data-goal="sc-user-only" markdown="1">

Susun program dengan paling sedikit 3 operasi yang **sama sekali tidak** membutuhkan SO.

</div>

<div class="misi" data-id="mg02-8" data-dec="1" data-h="1333832947" markdown="1">

Dari keluaran `time python3 laporan_harian.py` di atas, berapa detik program menunggu (tidak memakai CPU sama sekali)?

<div class="petunjuk" markdown="1">Kurangi <code>real</code> dengan jumlah <code>user</code> dan <code>sys</code>.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">2.3</span> Melacak system call dengan strace <span class="sub-progres"></span></summary>

Klaim "aplikasi memakai layanan berkas dari SO" baru menjadi bukti bila Anda bisa menunjukkannya. Alat untuk itu adalah **strace**: program yang menjalankan program lain dan mencetak setiap system call yang dipanggilnya, beserta argumen dan hasilnya. Bila belum terpasang, admin bisa memasangnya dengan `sudo apt install strace`.

### Membaca satu baris strace

Setiap baris berbentuk `nama(argumen) = hasil`:

```text
openat(AT_FDCWD, "data/transaksi.csv", O_WRONLY|O_CREAT|O_APPEND|O_CLOEXEC, 0666) = 3
```

<figure class="gbr" markdown="1">
<img src="../assets/img/mg02/strace-baris.svg" alt="Membedah satu baris strace: OWRONLY berarti ditulis, OCREAT dibuat bila belum ada, OAPPEND ditambahkan di akhir." loading="lazy">
<figcaption markdown="span"><b>Gambar 2.5</b> Membedah satu baris strace: `O_WRONLY` berarti ditulis, `O_CREAT` dibuat bila belum ada, `O_APPEND` ditambahkan di akhir.</figcaption>
</figure>

Kernel menjawab `3`: nomor **deskriptor berkas** (*file descriptor*), semacam nomor tiket yang dipakai program untuk berkas itu pada system call berikutnya.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg02/fd-tiket.svg" alt="Nomor 0, 1 dan 2 sudah terpakai sejak program mulai, jadi berkas pertama yang dibuka biasanya mendapat 3." loading="lazy">
<figcaption markdown="span"><b>Gambar 2.6</b> Nomor 0, 1 dan 2 sudah terpakai sejak program mulai, jadi berkas pertama yang dibuka biasanya mendapat 3.</figcaption>
</figure>

Bila gagal, hasilnya `-1` disertai kode kesalahan:

```text
openat(AT_FDCWD, "/etc/pos/kasir.conf", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)
```

`ENOENT` berarti berkas tidak ada. Kesalahan lain yang sering muncul adalah `EACCES` (*Permission denied*): berkas ada, tetapi SO menolak karena hak aksesnya tidak cukup. Bagi analis, baris seperti ini sangat berharga: ia menunjukkan dengan tepat mengapa aplikasi gagal.

### Melacak simpan_transaksi.py

Di LK2 Anda menjalankan skrip dosen yang mencatat satu penjualan. Python sendiri memanggil puluhan system call saat memuat dirinya, jadi pakai `-e trace=` untuk menyaring system call yang ingin dilihat:

```text
$ strace -e trace=openat,read,write,close python3 simpan_transaksi.py
...  (puluhan baris saat Python memuat dirinya, dipotong)
openat(AT_FDCWD, "data/stok.csv", O_RDONLY|O_CLOEXEC) = 3
read(3, "kode,nama,stok\nSB-01,Semen 40kg,"..., 8192) = 214
read(3, "", 8192)                       = 0
close(3)                                = 0
openat(AT_FDCWD, "data/transaksi.csv", O_WRONLY|O_CREAT|O_APPEND|O_CLOEXEC, 0666) = 3
write(3, "2026-02-09 08:15:02,ani,SB-01,2,"..., 39) = 39
close(3)                                = 0
write(1, "Transaksi tersimpan\n", 20)  = 20
+++ exited with 0 +++
```

Bacalah sebagai cerita: program membuka berkas stok, membacanya (214 byte, lalu `read` mengembalikan 0 yang berarti akhir berkas), menutupnya, membuka berkas transaksi, menulis satu baris transaksi, menutupnya, lalu menulis pesan ke layar (deskriptor 1). strace memotong isi data setelah 32 karakter dan menandainya dengan `...`. Di layar Anda, pesan "Transaksi tersimpan" dari program bisa tampak bercampur dengan baris strace, karena keduanya ditulis ke terminal yang sama.

### Ringkasan dengan `strace -c`

Pilihan `-c` tidak mencetak setiap panggilan, melainkan tabel ringkasan setelah program selesai. Pilihan `-f` ikut melacak proses anak. Contoh keluaran `strace -c python3 simpan_transaksi.py` (sebagian baris dipotong):

```text
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
 23.22    0.002282          18       123        24 newfstatat
 12.13    0.001192          18        66           rt_sigaction
 10.18    0.001000          20        48         8 openat
  8.49    0.000834          16        52           read
  6.43    0.000632          15        40           close
  3.11    0.000306          11        27           mmap
  0.70    0.000069          34         2           write
...
------ ----------- ----------- --------- --------- ----------------
100.00    0.009828          17       574        68 total
```

`calls` adalah jumlah panggilan, `errors` jumlah yang gagal, `% time` bagian waktu kernel untuk system call itu. Di LK2 Anda mengelompokkan baris-baris ini ke kategori (berkas, memori, proses, jaringan), lalu memilih tiga baris yang paling menjelaskan aksi bisnisnya.

### Dari strace ke laporan

Pengelompokan ringkasan di atas kira-kira seperti ini:

| Kategori | System call dari ringkasan | Jumlah panggilan |
|---|---|---|
| Berkas | `newfstatat`, `openat`, `read`, `close`, `write` | 123 + 48 + 52 + 40 + 2 = 265 |
| Sinyal | `rt_sigaction` | 66 |
| Memori | `mmap` | 27 |
| Lainnya (dipotong) | – | 216 |

Sebagian besar panggilan berasal dari Python yang memuat dirinya dan pustakanya, bukan dari aksi bisnisnya. Sebagian besar dari 68 kegagalan juga wajar, karena Python mencoba beberapa lokasi pustaka. Karena itu ringkasan saja belum cukup sebagai bukti. Gabungkan dengan pelacakan tersaring, lalu tulis tafsiran seperti contoh berikut:

> Saat kasir menyimpan penjualan, `simpan_transaksi.py` memakai layanan sistem berkas dari SO: `openat` membuka `data/transaksi.csv` dengan mode tambah di akhir (`O_APPEND`) dan mendapat deskriptor 3, `write(3, ...)` menulis satu baris transaksi, dan `close(3)` menutupnya. Aplikasi tidak menyentuh disk sendiri; ketiga langkah itu dikerjakan kernel atas permintaannya. Bagi usaha, ini berarti hak akses berkas yang diatur SO menentukan siapa yang bisa menambah transaksi.

Perhatikan polanya: baris bukti, artinya, siapa yang mengerjakan, dan akibatnya bagi usaha. Pola yang sama dinilai di kriteria bukti pengamatan Linux.

<div class="misi" data-id="mg02-9" data-dec="0" data-h="923577301" markdown="1">

Pada keluaran `strace -c` di atas, berapa kali program menulis (`write`)?

<div class="petunjuk" markdown="1">Lihat kolom <code>calls</code> pada baris <code>write</code>.</div>

</div>

<div class="misi" data-id="mg02-10" data-dec="0" data-h="1024243015" markdown="1">

Ada pembukaan berkas yang gagal. Berapa kali `openat` gagal?

<div class="petunjuk" markdown="1">Ada kolom <code>errors</code>.</div>

</div>

<div class="misi" data-id="mg02-11" data-dec="0" data-h="2431672225" markdown="1">

Pada pelacakan `simpan_transaksi.py`, berapa byte yang ditulis ke berkas `transaksi.csv`?

<div class="petunjuk" markdown="1">Cari baris <code>write(3, ...)</code> setelah <code>openat</code> berkas transaksi, lalu lihat angka setelah tanda sama dengan.</div>

</div>

<div class="misi" data-id="mg02-12" data-pilihan="Kernel menolak karena hak akses tidak cukup|Berkas yang diminta tidak ada|Disk penuh" data-h="3273941933" markdown="1">

Aplikasi laporan di hotel gagal dan strace menampilkan `openat(AT_FDCWD, "/srv/hotel/tamu.csv", O_RDONLY) = -1 EACCES (Permission denied)`. Apa penyebabnya?

<div class="petunjuk" markdown="1">Bandingkan dengan arti ENOENT. EACCES adalah kesalahan yang berbeda.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">2.4</span> Jenis sistem operasi bagi organisasi <span class="sub-progres"></span></summary>

Tidak ada satu SO untuk semua perangkat. Setiap jenis dirancang untuk tujuan yang berbeda, dan akibatnya bagi usaha juga berbeda: biaya, cara pembaruan, dan risikonya.

### Empat jenis utama

<figure class="gbr" markdown="1">
<img src="../assets/img/mg02/jenis-so.svg" alt="Empat jenis SO, contohnya, dan ciri utamanya. RHEL adalah Red Hat Enterprise Linux." loading="lazy">
<figcaption markdown="span"><b>Gambar 2.7</b> Empat jenis SO, contohnya, dan ciri utamanya. RHEL adalah Red Hat Enterprise Linux.</figcaption>
</figure>

| Jenis | Pertimbangan bisnis |
|---|---|
| **SO desktop** | kecocokan dengan aplikasi bisnis dan printer; pelatihan staf |
| **SO server** | stabilitas, masa dukungan panjang, lisensi per core atau per pengguna |
| **SO mobile** | pengelolaan perangkat perusahaan, risiko ponsel hilang berisi data pelanggan |
| **SO tertanam** (*embedded*) | jarang diperbarui dan sering terlupa saat pembaruan keamanan; kata sandi bawaan harus diganti |

Batas antarjenis tidak kaku. Android, misalnya, memakai kernel Linux; banyak mesin kasir dan EDC modern menjalankan Android. Tetapi bagi analis yang penting adalah pertanyaannya: siapa yang memakai perangkat ini, untuk apa, dan siapa yang bertanggung jawab memperbaruinya?

### Contoh pada kartu kasus

| Kasus | Desktop | Server | Mobile | Tertanam |
|---|---|---|---|---|
| Klinik pratama | PC pendaftaran dan apotek | server rekam medis | tablet dokter | mesin antrean, alat medis |
| Kafe dengan pesanan online | PC kasir | server pesanan (sering di cloud) | ponsel kurir | printer dapur, router |
| Lembaga bimbingan belajar | laptop admin dan pengajar | server LMS | ponsel siswa | proyektor pintar |
| Distributor makanan | PC keuangan | server ERP | tablet sales | pemindai gudang, timbangan digital |
| Hotel kecil | PC resepsionis | server reservasi | ponsel manajer | kunci kamar elektronik, CCTV |

### Mengapa server berbeda dari desktop

Server memakai SO khusus karena tuntutannya berbeda. Server harus menyala berbulan-bulan, melayani puluhan koneksi sekaligus, dan diatur dari jauh. SO server menyediakan layanan yang tidak dibutuhkan desktop: pengelolaan banyak pengguna, layanan berkas dan basis data, pemantauan, dan dukungan vendor dalam jangka panjang. Sebaliknya, SO server biasanya tidak menyertakan aplikasi hiburan dan GUI yang tidak perlu.

Server yang disewa di cloud pun tetap menjalankan SO server. Saat kafe menyewa mesin virtual untuk pesanan online, kafe masih harus memilih Ubuntu Server, Windows Server atau SO lain, dan masih bertanggung jawab memperbaruinya. Yang berubah hanyalah siapa pemilik perangkat kerasnya. Bab 3 membahas pembagian tanggung jawab ini secara rinci.

### Kriteria memilih SO untuk sebuah perangkat

Saat menyarankan SO untuk satu perangkat usaha, jawab pertanyaan berikut secara berurutan.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg02/kriteria-so.svg" alt="Enam kriteria memilih SO. Dua yang teratas bisa langsung menggugurkan pilihan; biaya total (subbab terakhir bab ini) baru dibandingkan di akhir." loading="lazy">
<figcaption markdown="span"><b>Gambar 2.8</b> Enam kriteria memilih SO. Dua yang teratas bisa langsung menggugurkan pilihan; biaya total (subbab terakhir bab ini) baru dibandingkan di akhir.</figcaption>
</figure>

### Perangkat mobile milik usaha

Ponsel kurir kafe atau tablet sales distributor berisi data pelanggan. Bila hilang, data itu ikut hilang dan bisa disalahgunakan. Usaha yang serius memakai fitur **pengelolaan perangkat mobile** (*mobile device management*, MDM), misalnya untuk mewajibkan kunci layar dan menghapus data dari jauh. Ini juga layanan yang bergantung pada SO mobile-nya.

<div class="misi" data-id="mg02-13" data-pilihan="SO desktop|SO server|SO mobile|SO tertanam" data-h="2127171513" markdown="1">

Mesin absensi sidik jari di gudang distributor hanya punya satu fungsi: merekam jam masuk dan keluar pegawai. Jenis SO apa yang dijalankannya?

<div class="petunjuk" markdown="1">Perangkat khusus dengan satu fungsi tetap.</div>

</div>

<div class="misi" data-id="mg02-14" data-pilihan="Mengganti SO tablet dengan SO server|Memasang pengelolaan perangkat mobile agar data bisa dihapus dari jauh|Melarang sales memakai tablet" data-h="2555049445" markdown="1">

Tablet sales distributor berisi daftar harga khusus pelanggan. Manajer khawatir bila tablet hilang. Langkah yang paling tepat?

<div class="petunjuk" markdown="1">Cari langkah yang tetap memungkinkan sales bekerja tetapi melindungi data bila perangkat hilang.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">2.5</span> Open source, proprietary dan lisensi <span class="sub-progres"></span></summary>

Setiap SO datang dengan **lisensi** (*license*): perjanjian hukum yang mengatur apa yang boleh Anda lakukan dengan perangkat lunak itu. Bagi usaha, lisensi menentukan dua hal: berapa yang harus dibayar, dan apa kewajiban atau batasannya.

### Proprietary dan open source

**Perangkat lunak proprietary** (*proprietary software*) dimiliki penuh oleh vendornya. Anda tidak membeli perangkat lunaknya, melainkan hak memakainya sesuai perjanjian lisensi pengguna (*EULA*). Kode sumbernya tertutup, dan Anda tidak boleh menyalin atau mengubahnya. Contoh: Windows, Windows Server, macOS.

**Perangkat lunak open source** (*open-source software*) menyertakan kode sumbernya dan memberi hak untuk memakai, mempelajari, mengubah dan membagikannya. Contoh: kernel Linux, Ubuntu, Debian, MariaDB, nginx. Perhatikan: *open source* berarti **bebas**, tidak selalu **gratis**. Banyak usaha membayar langganan dukungan untuk SO open source, misalnya RHEL.

### Dua keluarga lisensi open source

<figure class="gbr" markdown="1">
<img src="../assets/img/mg02/lisensi-keluarga.svg" alt="Proprietary dibandingkan dua keluarga open source. Pada copyleft (kernel Linux memakai GPL versi 2), versi ubahan yang dibagikan harus tetap terbuka dengan lisensi yang sama; pada permisif, versi ubahan boleh dijadikan produk tertutup." loading="lazy">
<figcaption markdown="span"><b>Gambar 2.9</b> Proprietary dibandingkan dua keluarga open source. Pada **copyleft** (kernel Linux memakai GPL versi 2), versi ubahan yang dibagikan harus tetap terbuka dengan lisensi yang sama; pada **permisif**, versi ubahan boleh dijadikan produk tertutup.</figcaption>
</figure>

Salah paham yang sering muncul: "pakai Linux berarti semua aplikasi kita harus open source". Tidak benar. Kewajiban GPL muncul saat Anda **mendistribusikan** perangkat lunak GPL yang diubah. Memakai Ubuntu di server sendiri untuk menjalankan aplikasi kasir milik sendiri tidak mewajibkan Anda membuka kode aplikasi kasir itu.

### Model lisensi SO yang akan Anda temui

| Model | Cara kerja | Contoh |
|---|---|---|
| Gratis, dukungan opsional | SO boleh dipakai tanpa biaya; dukungan dan perpanjangan pembaruan keamanan dijual terpisah | Ubuntu Server LTS (opsional Ubuntu Pro), Debian |
| Langganan | membayar per tahun per server; termasuk pembaruan dan dukungan vendor | RHEL, SUSE Linux Enterprise Server |
| Per core + lisensi akses klien | membeli lisensi untuk setiap core prosesor server, ditambah **CAL** (*Client Access License*) untuk setiap pengguna atau perangkat yang mengakses server | Windows Server Standard dan Datacenter |
| OEM / per perangkat | lisensi melekat pada satu perangkat, biasanya sudah termasuk saat membeli PC | Windows 11 di PC kasir baru |

Untuk Windows Server model per core punya aturan minimum: setiap prosesor dihitung paling sedikit 8 core dan setiap server paling sedikit 16 core, walaupun prosesornya lebih kecil. Edisi Standard mengizinkan dua mesin virtual per server yang seluruh core-nya berlisensi, sedangkan Datacenter tidak membatasi jumlah mesin virtual. CAL bisa dibeli per pengguna (*User CAL*) atau per perangkat (*Device CAL*); pilih yang jumlahnya lebih sedikit untuk pola kerja usaha Anda.

### Lisensi tidak berhenti di SO

Pilihan SO sering menyeret lisensi lain. Basis data komersial untuk Windows Server umumnya juga berlisensi per core, aplikasi akuntansi bisa berlisensi per pengguna, dan antivirus server dijual per perangkat. Sebaliknya, server Ubuntu biasanya dipasangkan dengan basis data open source seperti MariaDB atau PostgreSQL tanpa biaya lisensi. Saat membandingkan pilihan untuk kasus Anda, daftar seluruh perangkat lunak yang ikut terbawa, bukan hanya SO-nya.

Angka dan syarat lisensi berubah dari waktu ke waktu. Untuk AFL-1, ambil dari situs resmi masing-masing vendor, cantumkan tanggal aksesnya, dan jangan mengutip angka dari blog atau dari jawaban AI.

<div class="misi" data-id="mg02-15" data-pilihan="Windows Server Datacenter|Red Hat Enterprise Linux dengan dukungan premium|Ubuntu Server LTS" data-h="672597864" markdown="1">

Usaha kecil tanpa staf TI tetap, anggaran lisensi nol, aplikasinya berbasis web di Linux. Pilihan SO server yang paling masuk akal?

<div class="petunjuk" markdown="1">Tiga syaratnya: biaya nol, aplikasi Linux, tidak wajib dukungan vendor.</div>

</div>

<div class="misi" data-id="mg02-16" data-pilihan="Ya, karena Ubuntu memakai kernel GPL|Tidak, karena kewajiban GPL muncul saat perangkat lunak GPL yang diubah dibagikan|Ya, bila server terhubung ke internet" data-h="359512785" markdown="1">

Kafe menjalankan aplikasi pesanan buatan sendiri (kode tertutup) di server Ubuntu. Apakah kafe wajib membuka kode aplikasinya?

<div class="petunjuk" markdown="1">Aplikasi kafe bukan versi ubahan dari kernel Linux, dan kafe tidak membagikan kernel yang diubah kepada siapa pun.</div>

</div>

<div class="misi" data-id="mg02-17" data-dec="0" data-h="434841374" markdown="1">

Server Sinar Jaya punya 1 prosesor dengan 4 core. Dengan aturan minimum di atas, berapa lisensi core Windows Server yang harus dibeli?

<div class="petunjuk" markdown="1">Minimum 8 per prosesor dan 16 per server. Ambil yang terbesar.</div>

</div>

<div class="misi" data-id="mg02-18" data-pilihan="User CAL, karena ada 6 kasir|Device CAL, karena hanya 3 PC yang mengakses server|Tidak perlu CAL sama sekali" data-h="3974662644" markdown="1">

Enam kasir bergantian shift memakai 3 PC kasir yang mengakses Windows Server. Hanya PC kasir yang mengakses server. Jenis CAL mana yang lebih hemat?

<div class="petunjuk" markdown="1">Hitung berapa CAL yang dibutuhkan pada masing-masing jenis: per orang atau per perangkat.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">2.6</span> Siklus dukungan dan total biaya kepemilikan <span class="sub-progres"></span></summary>

Harga lisensi hanyalah sebagian biaya. Dua hal lain sering menentukan: berapa lama SO itu didukung vendor, dan berapa biaya totalnya selama dipakai.

### Siklus dukungan: LTS dan akhir masa dukungan

Setiap versi SO punya **siklus dukungan** (*support lifecycle*): selama periode tertentu vendor mengirim pembaruan keamanan dan perbaikan. Setelah periode itu, versi tersebut mencapai **akhir masa dukungan** (*end of life*, EOL). SO tetap menyala, tetapi celah keamanan baru tidak lagi ditambal.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg02/siklus-dukungan.svg" alt="Siklus dukungan empat SO. Ubuntu LTS terbit setiap April tahun genap; setelah EOL, Windows 10 hanya mendapat program pembaruan keamanan berbayar." loading="lazy">
<figcaption markdown="span"><b>Gambar 2.10</b> Siklus dukungan empat SO. Ubuntu LTS terbit setiap April tahun genap; setelah EOL, Windows 10 hanya mendapat program pembaruan keamanan berbayar.</figcaption>
</figure>

**LTS** (*long-term support*) adalah versi yang sengaja didukung lama. Untuk server usaha, pilih versi LTS: Anda tidak ingin memutakhirkan SO server setiap enam bulan.

Mengapa EOL masalah bisnis? PC kasir yang masih memakai SO tanpa dukungan menjadi pintu masuk serangan, misalnya *ransomware* yang mengunci data penjualan. Bagi klinik dan hotel yang menyimpan data pribadi pasien dan tamu, menjalankan sistem tanpa pembaruan keamanan juga berlawanan dengan kewajiban melindungi data pribadi menurut UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Karena itu laporan yang baik selalu menyebut sampai kapan SO yang disarankan didukung.

### Di Linux: memeriksa pembaruan keamanan

Masa dukungan baru berguna bila pembaruannya benar-benar dipasang. Di Ubuntu, daftar paket yang punya versi baru bisa dilihat setelah memperbarui katalog paket:

```text
$ sudo apt update
$ apt list --upgradable
Listing... Done
openssl/noble-updates,noble-security 3.0.13-0ubuntu3.6 amd64 [upgradable from: 3.0.13-0ubuntu3.5]
```

Kata `noble-security` berarti versi baru itu berasal dari saluran pembaruan keamanan Ubuntu 24.04 (nama sandinya *noble*). Paket `openssl` dipakai untuk enkripsi koneksi, jadi pembaruan seperti ini sebaiknya segera dipasang dengan `sudo apt upgrade` pada jam sepi. Ubuntu Server juga memasang pembaruan keamanan secara otomatis sekali sehari lewat `unattended-upgrades`, yang aktif sejak instalasi; periksa dengan `systemctl is-enabled unattended-upgrades` bahwa fitur itu belum dimatikan. Bagi pemilik usaha, kalimat yang tepat di laporan adalah: "server masih dalam masa dukungan dan pembaruan keamanannya dipasang secara berkala", lalu buktikan dengan keluaran perintah.

### Total biaya kepemilikan

**Total biaya kepemilikan** (*total cost of ownership*, TCO) adalah seluruh biaya memakai suatu pilihan selama periode tertentu, bukan hanya harga beli.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg02/tco-gunung-es.svg" alt="TCO seperti gunung es: lisensi (termasuk CAL) hanya puncaknya; dukungan teknis dari vendor, konsultan atau gaji staf, pelatihan, perangkat keras, migrasi dan gangguan tersembunyi di bawahnya." loading="lazy">
<figcaption markdown="span"><b>Gambar 2.11</b> TCO seperti gunung es: lisensi (termasuk CAL) hanya puncaknya; dukungan teknis dari vendor, konsultan atau gaji staf, pelatihan, perangkat keras, migrasi dan gangguan tersembunyi di bawahnya.</figcaption>
</figure>

### Contoh hitung (angka rekaan)

Angka di bawah **rekaan untuk latihan**, bukan harga sebenarnya. Sinar Jaya membandingkan tiga pilihan untuk 3 tahun. Perangkat keras sama untuk ketiganya, jadi tidak dihitung.

| Komponen (3 tahun) | A. Ubuntu Server LTS | B. Windows Server Standard | C. RHEL |
|---|---|---|---|
| Lisensi atau langganan | Rp 0 | Rp 15.000.000 (sekali) | Rp 6.000.000/tahun × 3 = Rp 18.000.000 |
| CAL | – | 3 × Rp 700.000 = Rp 2.100.000 | – |
| Dukungan teknis | Rp 500.000/bulan × 36 = Rp 18.000.000 | Rp 300.000/bulan × 36 = Rp 10.800.000 | Rp 200.000/bulan × 36 = Rp 7.200.000 |
| Pelatihan staf | Rp 3.000.000 | Rp 0 (staf sudah terbiasa) | Rp 3.000.000 |
| **TCO 3 tahun** | ? | **Rp 27.900.000** | **Rp 28.200.000** |

Jumlah CAL di tabel mengikuti jenis yang lebih hemat di kuis CAL pada subbab lisensi.

Pilihan dengan lisensi nol belum tentu termurah, karena biaya dukungan bisa lebih tinggi. Sebaliknya, pilihan termurah belum tentu terbaik: bila aplikasi kasir Sinar Jaya hanya tersedia untuk Windows, pilihan A dan C tidak bisa dipakai sama sekali. TCO dipakai **setelah** syarat teknis terpenuhi.

<div class="misi" data-id="mg02-19" data-dec="0" data-h="712715116" markdown="1">

Hitung TCO 3 tahun pilihan A (Ubuntu Server LTS) pada tabel di atas, dalam Rupiah.

<div class="petunjuk" markdown="1">Jumlahkan lisensi, dukungan teknis dan pelatihan pada kolom A.</div>

</div>

<div class="misi" data-id="mg02-20" data-dec="0" data-h="3951030816" markdown="1">

Berapa Rupiah selisih TCO 3 tahun antara pilihan B dan pilihan A?

<div class="petunjuk" markdown="1">Kurangi TCO B dengan TCO A yang baru Anda hitung.</div>

</div>

<div class="misi" data-id="mg02-21" data-pilihan="Tetap pakai karena komputernya masih menyala|Rencanakan pembaruan atau penggantian SO karena tidak ada lagi tambalan keamanan|Matikan antivirus agar lebih cepat" data-h="2944797435" markdown="1">

Komputer pendaftaran klinik menyimpan data pasien dan masih memakai SO yang sudah mencapai akhir masa dukungan. Rekomendasi yang tepat?

<div class="petunjuk" markdown="1">Apa yang hilang setelah EOL, dan data apa yang dipegang komputer itu?</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- SO menyediakan layanan: antarmuka, menjalankan program, I/O, sistem berkas, komunikasi, deteksi kesalahan, alokasi sumber daya, pencatatan, perlindungan.
- Daemon seperti `mariadb.service` adalah pengguna layanan SO, bukan layanan SO itu sendiri.
- System call adalah satu-satunya pintu aplikasi ke kernel. Setiap system call berarti dua perpindahan mode, sehingga lebih mahal daripada operasi biasa.
- Programmer memakai API; pustaka sistem yang memanggil system call, sering setelah menampung data di buffer.
- `strace` membuktikan layanan SO yang dipakai aplikasi: baca `nama(argumen) = hasil`, deskriptor berkas, dan kode kesalahan seperti `ENOENT` dan `EACCES`. `strace -c` meringkas jumlah panggilan dan kesalahan.
- Jenis SO: desktop, server, mobile, tertanam. Pilih menurut pengguna, fungsi, dan siapa yang memperbarui.
- Open source berarti bebas, tidak selalu gratis. GPL mewajibkan pembagian kode hanya saat perangkat lunak GPL yang diubah didistribusikan.
- Model lisensi: gratis dengan dukungan opsional, langganan, per core + CAL, OEM. Verifikasi selalu di situs resmi.
- Pilih versi LTS untuk server, perhatikan tanggal EOL, dan bandingkan pilihan dengan TCO setelah syarat teknis terpenuhi.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Layanan SO | kemampuan yang disediakan SO bagi aplikasi dan pengguna |
| Daemon | program latar belakang yang berjalan terus, misalnya basis data |
| System call | permintaan resmi aplikasi kepada kernel |
| Trap | perpindahan terkendali dari mode pengguna ke mode kernel |
| API | fungsi yang dipakai programmer; di belakangnya memanggil system call |
| Deskriptor berkas | nomor yang diberikan kernel untuk berkas yang sedang dibuka |
| strace | alat yang menampilkan system call sebuah program |
| SO tertanam | SO pada perangkat khusus dengan fungsi tetap |
| MDM | pengelolaan perangkat mobile milik organisasi dari jauh |
| Proprietary | perangkat lunak tertutup milik vendor, dipakai sesuai EULA |
| Open source | perangkat lunak yang kode sumbernya terbuka dan boleh diubah serta dibagikan |
| GPL / copyleft | lisensi yang mewajibkan versi ubahan yang dibagikan tetap terbuka |
| CAL | lisensi akses klien untuk setiap pengguna atau perangkat yang mengakses Windows Server |
| LTS | versi yang didukung dalam jangka panjang |
| EOL | akhir masa dukungan; tidak ada lagi tambalan keamanan |
| TCO | total biaya kepemilikan selama periode tertentu |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

Bab ini sudah cukup untuk kuis, aktivitas kelas dan tugas. Hanya satu bacaan singkat yang wajib; sisanya untuk yang ingin tahu lebih jauh.

- **Wajib, singkat.** Halaman siklus rilis Ubuntu: sampai kapan setiap versi didukung. Anda memakainya di tabel lisensi AFL-1. https://ubuntu.com/about/release-cycle
- **Opsional.** R2 OSTEP, bab 6 "Mechanism: Limited Direct Execution": mode pengguna, mode kernel, trap dan system call.
- **Opsional.** R2 OSTEP, bab 5 "Interlude: Process API": contoh system call pengendalian proses (`fork`, `exec`, `wait`).
- **Opsional.** R6 Shotts, *The Linux Command Line*, bab 14 "Package Management": cara SO Linux memasang dan memperbarui perangkat lunak (dasar memahami siklus dukungan).
- **Opsional.** R4 Silberschatz dkk., bab 2 "Operating-System Structures": layanan SO, system call dan jenisnya.
- **Opsional.** R1 Tomsho, *Guide to Operating Systems*: bagian tentang jenis SO desktop, server dan mobile serta pertimbangan memilihnya.
- **Sumber resmi untuk tugas** (cek tanggal akses): Microsoft Lifecycle (learn.microsoft.com/lifecycle), kebijakan siklus RHEL (access.redhat.com), teks lisensi GPL (gnu.org/licenses).

</details>


<div class="kode-selesai" data-week="2"></div>



## Di kelas

<details class="sub kelas" markdown="1">
<summary>LK2: Melacak system call satu aksi aplikasi</summary>

<span class="lbl kind">Aktivitas kelas</span> Melihat layanan SO yang dipakai aplikasi saat melakukan satu aksi bisnis.

1. Pilih satu aksi yang mirip aksi di kasus Anda, misalnya menyimpan transaksi ke berkas: `strace -c -f python3 simpan_transaksi.py` (skrip disediakan dosen).
2. Ulangi dengan `strace -f -e trace=openat,read,write python3 simpan_transaksi.py` dan cari baris yang membuka dan menulis berkas data.
3. Kelompokkan system call yang muncul: berkas, memori, proses, jaringan.
4. Bandingkan biaya lisensi dan dukungan 2–3 SO server untuk kasus Anda (mis. Ubuntu Server LTS, Windows Server, RHEL). Sumber: situs resmi.

**Hasilnya:** Ringkasan `strace -c`, 3 baris system call yang Anda jelaskan, tabel perbandingan SO.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task" title="Profil Infrastruktur Sistem Informasi Kasus">AFL-1</span>](../tugas/afl-1.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Kualitas ide/gagasan">CPL-3.1</span> Penjelasan konsep SO
- <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Bukti pengamatan Linux
- <span class="lbl ind c2" title="Inisiatif dan Intensitas keterlibatan">CPL-2.1</span> Keterlibatan dalam eksplorasi
