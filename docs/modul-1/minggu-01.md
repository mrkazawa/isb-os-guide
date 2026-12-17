# Minggu 1 · Di mana sistem operasi dalam bisnis Anda?

<span class="lbl wk">Mg 1</span> <span class="lbl sub" title="Mahasiswa mampu menjelaskan konsep dasar sistem operasi sebagai infrastruktur TI dalam sistem informasi organisasi (peran, struktur, layanan, jenis dan lisensi, virtualisasi dan cloud) untuk kasus bisnisnya berdasarkan pengamatan di Linux, dengan tepat dan didukung bukti.">CPMK-1.1</span> [<span class="lbl task" title="Profil Infrastruktur Sistem Informasi Kasus">AFL-1</span>](../tugas/afl-1.md)

<div class="hook" markdown="1">
Kasir Toko Bangunan Sinar Jaya menekan **Simpan**. Dalam 0,3 detik, belasan pihak bekerja: aplikasi kasir, sistem operasi, prosesor, memori, disk, printer. Kalau satu saja tersendat, antrean pelanggan memanjang dan pemilik kehilangan penjualan. Bab ini menunjukkan di mana sistem operasi (SO) bekerja di antara semua itu, dan bagaimana Anda membuktikannya di server Linux.
</div>

<figure class="ilustrasi" markdown="1">
<img src="../../assets/img/mg01/sampul.svg" alt="Kasir Ani melayani pembeli di Sinar Jaya, sementara server Ubuntu bekerja di ruang belakang dan pemilik memantau dari ponsel." loading="lazy">
<figcaption markdown="span">Kasir Ani melayani pembeli di Sinar Jaya, sementara server Ubuntu bekerja di ruang belakang dan pemilik memantau dari ponsel.</figcaption>
</figure>

<div class="tw" style="--c1:29.7%;--c2:49.2%;--c3:21.1%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 1.1–1.7, jalankan simulatornya dan kerjakan 20 soal kuis.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kesepakatan kelas (belajar bab di rumah, aktivitas di kelas, satu tugas per modul) dan pembagian kartu kasus<br>• Praktik di server kelas (LK1): uname, lscpu, free, ps; menafsirkan setiap keluaran<br>• Menggambar peta komponen sistem informasi kasus | Tidak ada tugas baru: peta komponen yang dibuat di kelas menjadi bagian 1 AFL-1 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menempatkan sistem operasi di antara komponen sistem informasi sebuah usaha (orang, prosedur, data, perangkat lunak, perangkat keras, jaringan).
- Menjelaskan enam hal yang dikelola SO beserta akibatnya bagi usaha bila pengelolaannya gagal.
- Membedakan kernel, shell dan aplikasi, serta mode kernel dan mode pengguna.
- Menjelaskan urutan booting sampai layanan bisnis siap dipakai, dan peran systemd sebagai proses pertama.
- Membaca dan menafsirkan keluaran `uname`, `/etc/os-release`, `lscpu`, `free`, `lsblk`, `ps` dan `pstree`.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Setiap kuis terbuka di jendela kecil; kuis berikutnya terbuka setelah yang sebelumnya selesai, dan jawaban salah memunculkan petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">1.1</span> Sistem informasi dan letak sistem operasi <span class="sub-progres"></span></summary>

**Sistem informasi** (*information system*) adalah gabungan orang, prosedur, data, perangkat lunak, perangkat keras dan jaringan yang bekerja sama untuk mengumpulkan, mengolah, menyimpan dan menyebarkan informasi bagi organisasi. Teknologi informasi (TI) hanyalah sebagian darinya. Sistem kasir yang canggih tetap gagal bila kasirnya tidak dilatih atau prosedur tutup kas tidak jelas.

Sebagai analis sistem informasi, Anda akan sering diminta menggambar komponen itu untuk pemilik usaha. Bagi Toko Bangunan Sinar Jaya, petanya kira-kira seperti ini:

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/komponen-si.svg" alt="Enam komponen sistem informasi Sinar Jaya. Sistem operasi termasuk perangkat lunak sistem." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.1</b> Enam komponen sistem informasi Sinar Jaya. Sistem operasi termasuk perangkat lunak sistem.</figcaption>
</figure>

Perangkat lunak terbagi dua. **Perangkat lunak aplikasi** (*application software*) mengerjakan tugas bisnis: mencatat penjualan, menghitung stok. **Perangkat lunak sistem** (*system software*) menjalankan dan mengelola komputernya sendiri. Sistem operasi adalah perangkat lunak sistem yang paling penting: tanpa SO, aplikasi kasir tidak bisa berjalan sama sekali.

### Satu usaha, banyak sistem operasi

Hal yang sering terlewat di laporan mahasiswa: usaha kecil pun menjalankan banyak SO sekaligus. Setiap perangkat yang punya prosesor dan menjalankan program biasanya punya SO sendiri.

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/banyak-so.svg" alt="Empat jenis perangkat di Sinar Jaya, masing-masing dengan SO dan perannya sendiri." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.2</b> Empat jenis perangkat di Sinar Jaya, masing-masing dengan SO dan perannya sendiri.</figcaption>
</figure>

Kalau Anda memegang kartu kasus klinik pratama, perangkatnya berbeda (komputer pendaftaran, komputer apotek, tablet dokter), tetapi pola pikirnya sama: sebut perangkatnya, sebut SO-nya, lalu tulis satu kalimat peran SO di perangkat itu. Itu persis isi aktivitas Peta di kelas minggu ini.

### Di mana SO dalam lapisan sistem

Cara paling ringkas membayangkan letak SO adalah sebagai lapisan. Pengguna memakai aplikasi, aplikasi meminta tolong SO, dan hanya SO yang langsung mengatur perangkat keras.

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/lapisan.svg" alt="Permintaan turun dari pengguna lewat aplikasi dan SO ke perangkat keras; hasilnya naik kembali." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.3</b> Permintaan turun dari pengguna lewat aplikasi dan SO ke perangkat keras; hasilnya naik kembali.</figcaption>
</figure>

Lapisan ini menjelaskan banyak keluhan sehari-hari. "Aplikasi kasir lambat" bisa berasal dari aplikasinya, tetapi bisa juga karena SO sedang membagi CPU ke pekerjaan lain, atau memori habis. Analis yang mengerti lapisan ini tahu di mana harus mencari.

### Mengapa analis sistem informasi perlu memahami SO

Lulusan Sistem Informasi jarang menulis kode kernel. Tetapi Anda akan duduk di antara pemilik usaha dan teknisi atau vendor. Pemilik bertanya "perlu beli server baru atau tidak?", vendor menawarkan "lisensi per core" atau "cloud per bulan", teknisi melapor "memori server penuh". Tanpa memahami SO, Anda hanya bisa meneruskan kata-kata mereka. Dengan memahaminya, Anda bisa memeriksa klaim itu sendiri di server, lalu menerjemahkannya menjadi keputusan bisnis: biaya, risiko, dan apa yang harus dilakukan.

<div class="misi" data-id="mg01-1" data-dec="0" data-h="856466825" markdown="1">

Sinar Jaya punya 3 PC kasir (Windows), 1 server (Ubuntu Server) dan 2 ponsel pemilik (Android). Berapa sistem operasi yang sedang bekerja di perangkat-perangkat ini?

<div class="petunjuk" markdown="1">Setiap perangkat menjalankan SO-nya sendiri. Hitung perangkatnya.</div>

</div>

<div class="misi" data-id="mg01-2" data-pilihan="Perangkat lunak aplikasi|Perangkat lunak sistem|Data|Prosedur" data-h="1116414447" markdown="1">

Di klinik pratama, aturan "rekam medis harus dicetak dan ditandatangani dokter sebelum pasien pulang" termasuk komponen sistem informasi yang mana?

<div class="petunjuk" markdown="1">Ini bukan program dan bukan isi basis data, melainkan aturan kerja yang diikuti orang.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">1.2</span> SO sebagai pengelola sumber daya <span class="sub-progres"></span></summary>

Definisi yang paling berguna bagi analis: **sistem operasi** (*operating system*) adalah perangkat lunak yang **mengelola sumber daya komputer** dan **menyediakan layanan** bagi aplikasi. Sumber daya itu terbatas: satu server punya sejumlah inti CPU, sejumlah GB memori, satu atau beberapa disk. Banyak aplikasi dan banyak pengguna memperebutkannya, dan SO yang menjadi wasitnya.

SO juga punya peran kedua: menyembunyikan kerumitan perangkat keras. Programmer aplikasi kasir cukup menulis "simpan ke berkas transaksi.csv". Ia tidak perlu tahu merek disknya, letak data di piringan, atau cara kerja pengendali SSD. SO menyediakan bentuk yang lebih mudah dipakai, yang disebut **abstraksi** (*abstraction*): berkas, proses, soket jaringan.

### Enam hal yang dikelola SO

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/enam-manajer.svg" alt="Enam sumber daya yang dikelola SO. Kotak merah menunjukkan akibatnya bagi usaha bila pengelolaannya gagal." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.4</b> Enam sumber daya yang dikelola SO. Kotak merah menunjukkan akibatnya bagi usaha bila pengelolaannya gagal.</figcaption>
</figure>

Modul-modul berikutnya membahas setiap baris tabel ini secara mendalam: proses dan CPU di Modul 2, memori, penyimpanan dan hak akses di Modul 3, dan semuanya sekaligus saat menangani insiden di Modul 4. Minggu ini cukup kenali keenamnya dan akibat bisnisnya.

### Mengapa aplikasi tidak boleh langsung ke perangkat keras

Bayangkan aplikasi kasir dan aplikasi laporan sama-sama boleh menulis langsung ke disk. Bila keduanya menulis ke tempat yang sama di saat yang sama, data saling menimpa. Bila aplikasi laporan punya kesalahan program, ia bisa merusak data milik aplikasi kasir. SO mencegahnya dengan satu aturan: **hanya SO yang boleh menyentuh perangkat keras**. Aplikasi harus meminta, dan SO yang memutuskan dan mengerjakannya.

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/langsung-vs-so.svg" alt="Tanpa wasit, dua aplikasi bisa saling menimpa data. Dengan SO sebagai wasit, usaha mendapat isolasi, keadilan dan keamanan." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.5</b> Tanpa wasit, dua aplikasi bisa saling menimpa data. Dengan SO sebagai wasit, usaha mendapat isolasi, keadilan dan keamanan.</figcaption>
</figure>

**Isolasi** berarti satu aplikasi yang rusak tidak menjatuhkan aplikasi lain. **Keadilan** berarti CPU dan memori dibagi sesuai kebijakan, misalnya kasir didahulukan. **Keamanan** berarti permintaan yang tidak sah, misalnya kasir membaca berkas gaji, ditolak.

### SO sebagai landasan aplikasi

Karena aplikasi meminta semua layanan kepada SO, aplikasi dibuat untuk SO tertentu. Aplikasi kasir yang dibuat untuk Windows tidak bisa langsung dijalankan di Ubuntu, dan sebaliknya, karena cara memintanya berbeda. Inilah sebabnya pilihan SO sering ditentukan oleh aplikasi bisnis yang ingin dipakai, bukan sebaliknya. Bila klinik Anda membeli aplikasi rekam medis yang hanya tersedia untuk Windows, server dan PC-nya pun harus Windows, beserta biaya lisensinya. Bab 2 membahas pertimbangan ini.

Simulator di bawah memperlihatkan satu aksi bisnis turun melewati lapisan. Pilih aksi, tekan **Jalankan**, dan perhatikan manajer SO dan perangkat keras mana yang menyala.

<div class="w" data-widget="layers"></div>

<div class="misi" data-id="mg01-3" data-goal="layers-all" markdown="1">

Jalankan **keempat** aksi bisnis di simulator di atas.

</div>

<div class="misi" data-id="mg01-4" data-pilihan="Proses|Memori|Berkas|Perangkat I/O|Jaringan" data-h="3744351505" markdown="1">

Saat kasir menekan **Cetak struk**, manajer SO mana yang bekerja?

<div class="petunjuk" markdown="1">Printer adalah perangkat keluaran. Jalankan lagi aksi "Cetak struk" dan lihat kotak SO yang menyala.</div>

</div>

<div class="misi" data-id="mg01-5" data-pilihan="Aplikasi POS langsung menulis ke disk|SO yang menulis, atas permintaan aplikasi|Kasir yang menulis" data-h="2550851579" markdown="1">

Aplikasi POS ingin menyimpan transaksi ke disk. Siapa yang benar-benar menulis ke disk?

<div class="petunjuk" markdown="1">Lihat log langkah pada aksi "Simpan transaksi": aplikasi *meminta* SO.</div>

</div>

<div class="misi" data-id="mg01-6" data-pilihan="Proses dan Perangkat I/O|Memori dan Perangkat I/O|Berkas dan Jaringan|Hanya Jaringan" data-h="2837356828" markdown="1">

Setiap malam aplikasi laporan membaca berkas penjualan dari disk lalu mengirimkannya lewat email ke pemilik. Dua manajer SO mana yang terutama bekerja?

<div class="petunjuk" markdown="1">Jalankan aksi "Kirim laporan ke pemilik" di simulator: data diambil dari disk, lalu dikirim lewat kartu jaringan.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">1.3</span> Kernel, mode kernel dan mode pengguna <span class="sub-progres"></span></summary>

Kata "sistem operasi" dalam percakapan sehari-hari mencakup banyak hal: tampilan desktop, pengelola berkas, aplikasi bawaan. Secara teknis, inti SO adalah **kernel**: bagian yang selalu berada di memori sejak komputer menyala sampai dimatikan, dan yang memegang kendali penuh atas perangkat keras. Semua pengelolaan di subbab sebelumnya (CPU, memori, berkas, perangkat, jaringan, perlindungan) dikerjakan oleh kernel.

### Dua mode prosesor

Prosesor modern punya paling sedikit dua tingkat hak. Pada **mode kernel** (*kernel mode*), kode boleh menjalankan semua instruksi, termasuk mengatur memori, membaca disk dan menghentikan program lain. Pada **mode pengguna** (*user mode*), kode hanya boleh menghitung dan memakai memori miliknya sendiri. Instruksi yang berbahaya, misalnya langsung mengirim perintah ke disk, ditolak oleh prosesor.

Kernel berjalan di mode kernel. Semua aplikasi, termasuk aplikasi kasir, berjalan di mode pengguna. Bila aplikasi butuh sesuatu yang hanya boleh dikerjakan kernel, ia mengajukan permintaan resmi yang disebut **system call**. Bab 2 membahas mekanisme ini secara rinci.

Analogi bank membantu. Teller memeriksa hak nasabah, mengerjakan permintaannya, lalu mengembalikan hasilnya.

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/analogi-bank.svg" alt="Analogi bank: aplikasi menyerahkan permintaan lewat system call, kernel yang membuka perangkat keras, dan prosesor menolak aplikasi yang mencoba masuk sendiri." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.6</b> Analogi bank: aplikasi menyerahkan permintaan lewat system call, kernel yang membuka perangkat keras, dan prosesor menolak aplikasi yang mencoba masuk sendiri.</figcaption>
</figure>

### Kernel, shell, utilitas dan aplikasi

| Bagian | Di mode apa | Contoh di Ubuntu Server | Tugasnya |
|---|---|---|---|
| Kernel | kernel | Linux 6.8 | mengelola sumber daya, melayani system call |
| Proses sistem dan layanan | pengguna | systemd, sshd, cron | menyalakan dan menjaga layanan, menerima login |
| Shell | pengguna | bash | menerima perintah yang Anda ketik dan menjalankannya |
| Utilitas | pengguna | ls, ps, free, lscpu | program kecil untuk melihat dan mengatur sistem |
| Aplikasi bisnis | pengguna | pos, mariadbd, nginx | mengerjakan pekerjaan usaha |

Perhatikan: **shell bukan kernel**. **Shell** (*shell*) hanyalah program biasa yang membaca perintah Anda, lalu meminta kernel menjalankan program yang Anda sebut. Saat Anda mengetik `free -h`, bash meminta kernel membuat proses baru untuk program `free`; program `free` membaca angka memori yang disediakan kernel, lalu mencetaknya.

### Mengapa pemisahan ini penting bagi usaha

Bila aplikasi laporan mengalami kesalahan dan berhenti, hanya aplikasi itu yang mati; kasir tetap bisa bertransaksi. Ini karena aplikasi berada di mode pengguna dan kernel melindunginya dari aplikasi lain. Sebaliknya, kesalahan di dalam kernel, misalnya driver kartu jaringan yang buruk, bisa menjatuhkan **seluruh** server. Di Windows dikenal sebagai layar biru, di Linux disebut *kernel panic*. Akibatnya semua kasir berhenti bersamaan.

Pelajaran praktisnya: pasang driver dan pembaruan kernel hanya dari sumber resmi, dan jadwalkan pembaruan kernel di luar jam toko karena biasanya membutuhkan nyala ulang (*reboot*).

### Di Linux

Perintah `top` menunjukkan berapa persen waktu CPU dipakai di setiap mode. Baris ini diambil dari server kasir pada jam normal:

```text
%Cpu(s):  5.0 us,  2.0 sy,  0.0 ni, 92.0 id,  1.0 wa,  0.0 hi,  0.0 si,  0.0 st
```

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/top-cpu.svg" alt="Empat kolom terpenting baris %Cpu: us (user), sy (system), id (idle) dan wa (wait)." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.7</b> Empat kolom terpenting baris %Cpu: us (*user*), sy (*system*), id (*idle*) dan wa (*wait*).</figcaption>
</figure>

Anda akan memakai baris ini lagi di Modul 3 dan 4.

<div class="misi" data-id="mg01-7" data-pilihan="bash|Aplikasi pos|Kernel Linux|Program free" data-h="1774452558" markdown="1">

Di server kasir, bagian mana yang berjalan di **mode kernel**?

<div class="petunjuk" markdown="1">Shell, utilitas dan aplikasi semuanya program biasa. Hanya satu bagian yang memegang kendali penuh atas perangkat keras.</div>

</div>

<div class="misi" data-id="mg01-8" data-dec="0" data-h="2498929796" markdown="1">

Dari baris `top` di atas, CPU sedang menjalankan kode selama `us` + `sy` persen waktu. Dari waktu itu, berapa persen dikerjakan oleh kernel? Bulatkan ke bilangan bulat.

<div class="petunjuk" markdown="1">Bagi nilai <code>sy</code> dengan jumlah <code>us</code> dan <code>sy</code>, lalu kalikan 100.</div>

</div>

<div class="misi" data-id="mg01-9" data-pilihan="Hanya aplikasi laporan yang berhenti|Tidak ada akibat karena kernel selalu aman|Seluruh server bisa berhenti, termasuk kasir" data-h="1102244462" markdown="1">

Teknisi memasang driver kartu jaringan dari situs tidak resmi. Driver itu punya kesalahan. Apa risiko terbesarnya?

<div class="petunjuk" markdown="1">Driver berjalan sebagai bagian dari kernel, di mode kernel, tanpa perlindungan seperti aplikasi.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">1.4</span> Struktur kernel: monolitik, mikrokernel dan hibrida <span class="sub-progres"></span></summary>

Semua kernel mengerjakan tugas yang sama, tetapi cara menyusunnya berbeda. Perbedaan ini menjelaskan mengapa sebagian SO lebih cepat, sebagian lebih tahan kesalahan, dan mengapa pembaruan tertentu mengharuskan server dinyalakan ulang.

### Tiga pendekatan

Pada **kernel monolitik** (*monolithic kernel*), hampir semua layanan SO (penjadwal CPU, pengelola memori, sistem berkas, driver, tumpukan jaringan) berada dalam satu program besar yang berjalan di mode kernel. Bagian-bagiannya bisa saling memanggil langsung, sehingga cepat. Kekurangannya, kesalahan di satu bagian, misalnya driver, bisa menjatuhkan seluruh kernel. Linux memakai pendekatan ini.

Pada **mikrokernel** (*microkernel*), kernel dibuat sekecil mungkin: hanya pengaturan memori dasar, penjadwalan dan komunikasi antarproses. Driver dan sistem berkas dijalankan sebagai program terpisah di mode pengguna. Bila driver rusak, ia bisa dinyalakan ulang tanpa menjatuhkan sistem. Harganya, lebih banyak komunikasi antarbagian sehingga cenderung lebih lambat. Contohnya QNX, yang banyak dipakai di sistem kendaraan dan mesin industri.

**Kernel hibrida** (*hybrid kernel*) mengambil jalan tengah: strukturnya dirancang modular, tetapi sebagian besar layanan tetap berjalan di mode kernel demi kecepatan. Windows (keluarga NT) dan macOS (kernel XNU) biasanya digolongkan di sini.

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/struktur-kernel.svg" alt="Tiga struktur kernel. Perhatikan letak kotak driver: di mode kernel atau di mode pengguna." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.8</b> Tiga struktur kernel. Perhatikan letak kotak driver: di mode kernel atau di mode pengguna.</figcaption>
</figure>

| | Monolitik | Mikrokernel | Hibrida |
|---|---|---|---|
| Kecepatan | tinggi | lebih rendah | tinggi |
| Bila driver rusak | seluruh sistem bisa jatuh | hanya driver itu yang dinyalakan ulang | seluruh sistem bisa jatuh |
| Cocok untuk | server, desktop, cloud | sistem yang tidak boleh berhenti (kendaraan, alat medis) | desktop dan server umum |

### Modul kernel: monolitik yang bisa ditambah

Linux memang monolitik, tetapi tidak kaku. Driver dan fitur bisa dimuat dan dilepas saat sistem berjalan sebagai **modul kernel** (*loadable kernel module*). Saat Anda mencolokkan printer struk USB, kernel memuat modul driver yang cocok tanpa perlu nyala ulang. Daftar modul yang sedang dimuat dapat dilihat dengan:

```bash
lsmod | head
```

Modul tetap berjalan di mode kernel. Jadi modul yang buruk tetap bisa menjatuhkan server, sama seperti driver di subbab sebelumnya.

### Apa artinya bagi keputusan usaha

Pemilik usaha tidak memilih jenis kernel secara langsung. Ia memilih SO, dan jenis kernel ikut terbawa. Yang perlu Anda sampaikan dalam laporan adalah akibatnya:

- **Pembaruan kernel** di Linux dan Windows biasanya membutuhkan nyala ulang server. Di toko yang buka pukul 08.00, jadwalkan malam hari. Beberapa layanan berbayar menyediakan *livepatch* agar perbaikan keamanan kernel bisa dipasang tanpa nyala ulang.
- **Driver perangkat** harus berasal dari vendor resmi dan cocok dengan versi kernel. Perangkat murah tanpa driver Linux resmi bisa membuat server toko tidak stabil.
- **Perangkat yang tidak boleh berhenti**, seperti alat medis di klinik atau mesin kendali di gudang distributor, umumnya memakai SO tertanam yang desainnya mengutamakan keandalan.

<div class="misi" data-id="mg01-10" data-pilihan="Kernel monolitik|Kernel hibrida|Mikrokernel" data-h="1030038026" markdown="1">

Sebuah alat medis di klinik harus tetap berjalan walaupun driver sensornya mengalami kesalahan; driver itu cukup dinyalakan ulang sendiri. Struktur kernel mana yang paling sesuai?

<div class="petunjuk" markdown="1">Cari struktur yang menjalankan driver sebagai program terpisah di luar kernel.</div>

</div>

<div class="misi" data-id="mg01-11" data-pilihan="Tidak, karena modul berjalan di mode pengguna|Ya, karena modul berjalan di mode kernel|Tidak, karena Linux adalah mikrokernel" data-h="223306726" markdown="1">

Modul driver printer di server Linux punya kesalahan program. Apakah kesalahan itu bisa membuat seluruh server berhenti?

<div class="petunjuk" markdown="1">Modul kernel dimuat ke dalam kernel monolitik. Di mode apa ia berjalan?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">1.5</span> Dari tombol daya sampai layanan siap: booting <span class="sub-progres"></span></summary>

Setelah listrik padam, pemilik Sinar Jaya bertanya: "Berapa lama sampai kasir bisa bertransaksi lagi?" Jawabannya bergantung pada proses **booting** (*boot process*): urutan langkah dari tombol daya ditekan sampai layanan bisnis siap.

### Urutan booting di server Linux

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/booting.svg" alt="Enam langkah booting: firmware di papan induk (dulu BIOS), bootloader GRUB, kernel, systemd, layanan bisnis, lalu login." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.9</b> Enam langkah booting: firmware di papan induk (dulu BIOS), bootloader GRUB, kernel, systemd, layanan bisnis, lalu login.</figcaption>
</figure>

*Initramfs* adalah sistem berkas kecil sementara yang berisi driver yang dibutuhkan kernel untuk menemukan disk utama. Setelah disk utama terpasang, kernel menjalankan program pertama di ruang pengguna.

### systemd: proses nomor 1

Setiap program yang berjalan disebut **proses** (*process*) dan diberi nomor unik, **PID** (*process ID*). Proses pertama yang dijalankan kernel di ruang pengguna selalu mendapat PID 1. Di Ubuntu, proses itu adalah **systemd**. Semua proses lain di ruang pengguna adalah keturunannya: systemd menyalakan layanan, layanan menyalakan proses anak, dan seterusnya. Jika PID 1 berhenti, kernel menganggap sistem rusak.

systemd mengatur layanan dalam satuan yang disebut *unit*. Layanan POS, misalnya, didefinisikan dalam berkas `pos.service`. Bagi usaha, dua pertanyaan penting adalah: apakah layanan itu **otomatis menyala** setelah nyala ulang, dan apakah ia **sedang berjalan** sekarang.

```text
$ systemctl is-enabled pos
enabled
$ systemctl is-active pos
active
```

`enabled` berarti layanan otomatis dinyalakan saat booting. Bila hasilnya `disabled`, setelah listrik padam server menyala tetapi POS tidak, dan kasir menelepon teknisi. Ini kesalahan yang sangat umum pada server usaha kecil.

Listrik padam juga berbahaya karena data yang sedang ditulis bisa terputus di tengah jalan. Sistem berkas Linux modern memakai *journal* (catatan perubahan) sehingga bisa dipulihkan ke keadaan konsisten saat booting berikutnya, tetapi transaksi yang belum selesai ditulis tetap bisa hilang. Karena itu server usaha sebaiknya dipasangi UPS yang memberi waktu untuk mematikan server dengan benar.

### Kernel juga punya proses

Selain proses di ruang pengguna, kernel menjalankan pekerjaan internalnya sendiri sebagai **thread kernel** (*kernel thread*), misalnya untuk menulis data ke disk di latar belakang. Thread kernel diturunkan dari `kthreadd` (PID 2). Di keluaran `ps`, namanya ditulis dalam kurung siku, misalnya `[kthreadd]`. Anda akan menandainya di LK1.

### Mengukur waktu booting

```text
$ systemd-analyze
Startup finished in 3.104s (kernel) + 18.512s (userspace) = 21.616s
multi-user.target reached after 18.204s in userspace.
```

Baris pertama membagi waktu booting: 3,1 detik untuk kernel menyiapkan perangkat keras, 18,5 detik untuk systemd menyalakan layanan di ruang pengguna. `multi-user.target` adalah titik ketika server siap menerima login dan layanan jaringan. Waktu firmware tidak tampil di sini karena server ini adalah mesin virtual. Untuk mencari layanan mana yang paling lama, gunakan `systemd-analyze blame`.

<div class="misi" data-id="mg01-12" data-h="306922600,2965447711" markdown="1">

Apa nama proses dengan PID 1 di Ubuntu Server?

<div class="petunjuk" markdown="1">Proses pertama di ruang pengguna yang menyalakan semua layanan lain.</div>

</div>

<div class="misi" data-id="mg01-13" data-dec="1" data-h="88431697" markdown="1">

Menurut `systemd-analyze` di atas, kernel butuh 3,104 detik, lalu `multi-user.target` tercapai 18,204 detik kemudian. Aplikasi POS butuh 6 detik lagi setelah itu sampai siap melayani. Berapa detik sejak kernel mulai dimuat sampai kasir bisa bertransaksi?

<div class="petunjuk" markdown="1">Jumlahkan waktu kernel, waktu sampai multi-user.target, dan waktu persiapan POS.</div>

</div>

<div class="misi" data-id="mg01-14" data-pilihan="Server tidak bisa menyala sama sekali|POS berjalan, tetapi lebih lambat|Server menyala, tetapi POS tidak berjalan sampai dinyalakan manual" data-h="400597505" markdown="1">

`systemctl is-enabled pos` menampilkan `disabled`. Apa yang terjadi setelah listrik padam lalu menyala lagi?

<div class="petunjuk" markdown="1"><code>enabled</code> dan <code>disabled</code> menentukan apakah systemd menyalakan layanan itu otomatis saat booting.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">1.6</span> Mengamati identitas dan sumber daya server <span class="sub-progres"></span></summary>

Laporan AFL-1 menilai bukti dari Linux, bukan hanya penjelasan. Di LK1 Anda akan masuk ke server kelas dan menjalankan perintah berikut. Subbab ini mengajarkan cara membaca keluarannya sebelum Anda di kelas. Contohnya diambil dari server kasir Sinar Jaya, `kasir-srv`, sebuah mesin virtual Ubuntu Server 24.04.

### `uname -a`: identitas kernel

```text
$ uname -a
Linux kasir-srv 6.8.0-87-generic #88-Ubuntu SMP PREEMPT_DYNAMIC Sat Oct 11 09:28:41 UTC 2025 x86_64 x86_64 x86_64 GNU/Linux
```

Bacalah dari kiri: nama kernel (`Linux`), nama host (`kasir-srv`), **versi rilis kernel** (kolom ketiga), nomor dan tanggal build, lalu arsitektur prosesor (`x86_64`, yaitu 64-bit). Yang dilaporkan `uname` adalah kernel, bukan distribusinya.

### `cat /etc/os-release`: identitas distribusi

```text
$ cat /etc/os-release
PRETTY_NAME="Ubuntu 24.04.3 LTS"
NAME="Ubuntu"
VERSION_ID="24.04"
VERSION="24.04.3 LTS (Noble Numbat)"
VERSION_CODENAME=noble
ID=ubuntu
ID_LIKE=debian
```

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/distro-kernel.svg" alt="Distribusi adalah paket lengkap: kernel Linux ditambah systemd, shell, utilitas, pengelola paket dan dukungan pembaruan." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.10</b> Distribusi adalah paket lengkap: kernel Linux ditambah systemd, shell, utilitas, pengelola paket dan dukungan pembaruan.</figcaption>
</figure>

Ubuntu 24.04 LTS memakai kernel Linux 6.8. Distribusi dan kernel punya nomor versi sendiri, dan laporan yang baik menyebut keduanya. `LTS` berarti *long-term support*: versi yang mendapat pembaruan keamanan dalam jangka panjang (dibahas di bab 2).

### `lscpu`: prosesor

```text
$ lscpu
Architecture:             x86_64
  CPU op-mode(s):         32-bit, 64-bit
CPU(s):                   4
  On-line CPU(s) list:    0-3
Vendor ID:                GenuineIntel
  Model name:             Intel Xeon Processor (Icelake)
    Thread(s) per core:   1
    Core(s) per socket:   4
    Socket(s):            1
Virtualization features:
  Hypervisor vendor:      KVM
  Virtualization type:    full
```

`CPU(s): 4` adalah jumlah CPU logis yang bisa dijadwalkan kernel. Angka ini sama dengan *Thread(s) per core* × *Core(s) per socket* × *Socket(s)* = 1 × 4 × 1. Baris `Hypervisor vendor: KVM` menunjukkan server ini mesin virtual (bab 3). Beberapa baris keluaran asli dipotong di sini.

### `free -h`: memori

```text
$ free -h
               total        used        free      shared  buff/cache   available
Mem:           3.8Gi       1.2Gi       812Mi        24Mi       1.9Gi       2.4Gi
Swap:          2.0Gi          0B       2.0Gi
```

Kolom yang sering disalahpahami adalah `free` dan `available`. Linux memakai memori yang menganggur sebagai *cache* disk (`buff/cache`) agar baca berkas lebih cepat, dan melepaskannya bila aplikasi membutuhkan. Karena itu yang penting bagi usaha adalah `available`: perkiraan memori yang masih bisa dipakai aplikasi baru. `free` yang kecil bukan tanda bahaya. **Swap** adalah ruang disk cadangan bila RAM habis; `0B` terpakai berarti RAM masih cukup.

### `lsblk`: perangkat penyimpanan

```text
$ lsblk
NAME                      MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
sr0                        11:0    1 1024M  0 rom
vda                       253:0    0   40G  0 disk
├─vda1                    253:1    0    1M  0 part
├─vda2                    253:2    0    2G  0 part /boot
└─vda3                    253:3    0   38G  0 part
  └─ubuntu--vg-ubuntu--lv 252:0    0   38G  0 lvm  /
```

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/lsblk-disk.svg" alt="Keluaran lsblk sebagai gambar: satu disk 40G, tiga partisi, dan data utama di volume yang dipasang di akar sistem berkas." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.11</b> Keluaran lsblk sebagai gambar: satu disk 40G, tiga partisi, dan data utama di volume yang dipasang di akar sistem berkas.</figcaption>
</figure>

Nama `vda` (bukan `sda`) adalah ciri disk virtual.

### Siapa mengelola apa

Langkah keempat LK1 meminta Anda menulis, untuk setiap keluaran, sumber daya apa yang ditunjukkan dan siapa yang mengelolanya. Tabel ini bisa menjadi kerangkanya:

| Perintah | Sumber daya yang ditunjukkan | Yang mengelola | Pertanyaan usaha yang dijawab |
|---|---|---|---|
| `uname -a` | kernel yang sedang berjalan | kernel sendiri | apakah kernel masih versi yang didukung? |
| `cat /etc/os-release` | distribusi dan versinya | pengelola paket distribusi | sampai kapan SO ini mendapat pembaruan keamanan? |
| `lscpu` | CPU logis | penjadwal CPU di kernel | berapa pekerjaan bisa berjalan bersamaan? |
| `free -h` | RAM dan swap | pengelola memori di kernel | masih cukupkah memori untuk aplikasi tambahan? |
| `lsblk` | disk dan partisi | sistem berkas dan driver penyimpanan | di mana data usaha disimpan dan berapa kapasitasnya? |

Semua angka itu tidak dihitung sendiri oleh program `free` atau `lscpu`. Program-program itu hanya membaca informasi yang disediakan kernel melalui berkas khusus di folder `/proc` dan `/sys`, misalnya `/proc/meminfo`. Ini contoh kecil layanan SO: kernel memberi tahu aplikasi keadaan sumber daya yang ia kelola.

### Membuat tafsiran, bukan tempelan

Bukti di laporan dinilai dari tafsirannya. Bandingkan dua cara menulis:

| Lemah | Kuat |
|---|---|
| "Hasil free -h: (tangkapan layar)" | "`free -h` menunjukkan … GiB memori `available` dari … GiB (angka dari server Anda). Sebagian besar sisanya adalah cache disk yang dapat dilepas, jadi server kasir masih punya ruang untuk satu aplikasi tambahan." |

<div class="misi" data-id="mg01-15" data-h="4076265041,144567417" markdown="1">

Dari keluaran `uname -a`, apa versi rilis kernel server ini?

<div class="petunjuk" markdown="1">Kolom ketiga, setelah nama host.</div>

</div>

<div class="misi" data-id="mg01-16" data-dec="1" data-h="740168975" markdown="1">

Berapa Gi memori yang masih bisa dipakai aplikasi baru tanpa mengganggu yang lain?

<div class="petunjuk" markdown="1">Bukan kolom <code>free</code>. Cari kolom yang artinya "tersedia".</div>

</div>

<div class="misi" data-id="mg01-17" data-pilihan="Memori hampir habis, segera tambah RAM|Swap sedang dipakai berat|Normal: Linux memakai memori menganggur sebagai cache yang bisa dilepas" data-h="1379561611" markdown="1">

Pemilik melihat kolom `free` hanya 812Mi dan panik. Apa tanggapan yang benar berdasarkan seluruh keluaran `free -h` di atas?

<div class="petunjuk" markdown="1">Lihat kolom <code>buff/cache</code>, <code>available</code> dan baris Swap.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">1.7</span> Mengamati proses yang sedang bekerja <span class="sub-progres"></span></summary>

Sumber daya baru bermakna bila Anda tahu **siapa** yang memakainya. Dua perintah terakhir di LK1, `ps` dan `pstree`, memperlihatkan proses yang sedang dikelola SO.

Bedakan **program** dan **proses**. Program adalah berkas di disk, misalnya `/opt/pos/bin/pos`. Proses adalah program yang sedang dijalankan: ia punya PID, memakai memori, dan dijadwalkan ke CPU oleh kernel. Satu program bisa menjadi banyak proses; tiga kasir yang membuka program yang sama di tiga PC menghasilkan tiga proses terpisah.

### Pipa dan `head`

Di server sungguhan, `ps -ef` bisa menghasilkan ratusan baris. Karena itu LK1 memakai `ps -ef | head -20`. Tanda `|` disebut **pipa** (*pipe*): keluaran perintah di kiri menjadi masukan perintah di kanan. `head -20` hanya mengambil 20 baris pertama. Untuk mencari satu layanan tertentu, gunakan `grep`:

```bash
ps -ef | grep mariadb
```

Pipa sendiri adalah layanan SO: kernel menyediakan saluran sementara di memori yang menghubungkan dua proses.

### `ps -ef`: daftar proses

```text
$ ps -ef
UID          PID    PPID  C STIME TTY          TIME CMD
root           1       0  0 07:58 ?        00:00:04 /sbin/init
root           2       0  0 07:58 ?        00:00:00 [kthreadd]
root           3       2  0 07:58 ?        00:00:00 [pool_workqueue_release]
root          15       2  0 07:58 ?        00:00:00 [ksoftirqd/0]
...
root         402       1  0 07:58 ?        00:00:01 /usr/lib/systemd/systemd-journald
mysql        902       1  1 07:59 ?        00:03:12 /usr/sbin/mariadbd
pos         1312       1  4 08:00 ?        00:08:40 /opt/pos/bin/pos --port 8080
ani         2391    2390  0 09:12 pts/0    00:00:00 -bash
```

| Kolom | Arti | Contoh tafsiran |
|---|---|---|
| `UID` | pengguna pemilik proses | layanan seperti basis data sebaiknya berjalan dengan akun khusus, bukan `root`: bila dibobol, hak penyerang terbatas |
| `PID` | nomor proses | `pos` adalah PID 1312 |
| `PPID` | nomor proses induk | layanan dinyalakan oleh PID 1 (systemd) |
| `C` | pemakaian CPU (persen, rata-rata) | `pos` memakai CPU paling banyak di daftar ini |
| `STIME` | waktu mulai | `pos` mulai pukul 08.00, saat toko buka |
| `TTY` | terminal | `?` berarti layanan latar belakang; `pts/0` berarti sesi SSH |
| `TIME` | total waktu CPU yang sudah dipakai | `pos` sudah memakai 8 menit 40 detik waktu CPU |
| `CMD` | perintah yang dijalankan | nama dalam `[ ]` adalah thread kernel |

Perhatikan PID 1 tampil sebagai `/sbin/init`. Di Ubuntu, `/sbin/init` adalah tautan ke systemd; `ps -p 1 -o comm` akan menampilkan `systemd`. Proses dengan nama dalam kurung siku dan PPID 2 adalah thread kernel. Itulah "proses milik kernel" yang diminta LK1.

### `pstree -p`: hubungan induk dan anak

```text
$ pstree -p
systemd(1)-+-cron(702)
           |-mariadbd(902)-+-{mariadbd}(931)
           |               |-{mariadbd}(932)
           |               `-{mariadbd}(940)
           |-nginx(1021)-+-nginx(1022)
           |             `-nginx(1023)
           |-pos(1312)-+-{pos}(1318)
           |           `-{pos}(1319)
           |-sshd(1105)---sshd(2301)---sshd(2390)---bash(2391)---pstree(2455)
           |-systemd-journal(402)
           |-systemd-logind(640)
           `-systemd-udevd(455)
```

Nama dalam kurung kurawal, seperti `{mariadbd}(931)`, adalah **thread**: alur kerja di dalam satu proses yang berbagi memori dengan prosesnya (Modul 2). Baris `sshd` memperlihatkan perjalanan login Anda sampai `pstree`: perintah yang Anda ketik pun menjadi proses.

<figure class="gbr" markdown="1">
<img src="../../assets/img/mg01/pohon-proses.svg" alt="Dua keluarga proses: layanan di mode pengguna diturunkan dari systemd, thread kernel diturunkan dari kthreadd." loading="lazy">
<figcaption markdown="span"><b>Gambar 1.12</b> Dua keluarga proses: layanan di mode pengguna diturunkan dari systemd, thread kernel diturunkan dari kthreadd.</figcaption>
</figure>

### Menghubungkan ke usaha

Daftar proses adalah inventaris layanan yang sedang berjalan. Di laporan, Anda bisa menulis: "Server menjalankan tiga layanan bisnis (POS, basis data MariaDB, web nginx) yang semuanya dinyalakan dan dijaga oleh systemd; jika salah satunya berhenti, systemd dapat menyalakannya ulang." Kalimat seperti itu menghubungkan keluaran, konsep (PID 1, layanan), dan akibatnya bagi usaha. Lakukan hal yang sama untuk kartu kasus Anda: layanan apa yang menurut Anda akan berjalan di server klinik, kafe atau hotel Anda?

<div class="misi" data-id="mg01-18" data-dec="0" data-h="923577301" markdown="1">

Pada keluaran `ps -ef`, berapa PPID yang dimiliki thread kernel seperti `[ksoftirqd/0]`?

<div class="petunjuk" markdown="1">Lihat kolom PPID pada baris yang namanya dalam kurung siku. Induknya adalah kthreadd.</div>

</div>

<div class="misi" data-id="mg01-19" data-h="1785357245" markdown="1">

Pengguna (UID) apa yang menjalankan basis data `mariadbd`?

<div class="petunjuk" markdown="1">Kolom pertama pada baris <code>/usr/sbin/mariadbd</code>.</div>

</div>

<div class="misi" data-id="mg01-20" data-dec="0" data-h="2815022867" markdown="1">

Dari `pstree -p`, apa PID induk dari shell `bash` milik ani?

<div class="petunjuk" markdown="1">Lihat proses tepat di sebelah kiri <code>bash(2391)</code>. Cocokkan juga dengan kolom PPID di <code>ps -ef</code>.</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Sistem informasi terdiri dari orang, prosedur, data, perangkat lunak, perangkat keras dan jaringan. SO adalah perangkat lunak sistem yang berada di antara aplikasi dan perangkat keras.
- Satu usaha menjalankan banyak SO: PC kasir, server, ponsel dan router masing-masing punya SO.
- SO mengelola proses dan CPU, memori, berkas, perangkat I/O, jaringan, serta keamanan. Kegagalan pengelolaan langsung terasa sebagai kasir lambat, data hilang atau data bocor.
- Kernel berjalan di mode kernel dengan kendali penuh; aplikasi, shell dan utilitas berjalan di mode pengguna dan harus meminta lewat system call.
- Linux berkernel monolitik dengan modul yang bisa dimuat; mikrokernel lebih tahan kesalahan driver; kernel hibrida (Windows, macOS) mengambil jalan tengah.
- Booting: firmware → GRUB → kernel → systemd (PID 1) → layanan. Layanan bisnis harus `enabled` agar menyala sendiri setelah listrik padam.
- `uname` melaporkan kernel, `/etc/os-release` melaporkan distribusi, `lscpu` CPU, `free` memori (baca `available`), `lsblk` disk, `ps` dan `pstree` proses.
- Bukti yang kuat selalu disertai tafsiran: sumber daya apa, siapa yang mengelola, apa artinya bagi usaha.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Sistem informasi | orang, prosedur, data, perangkat lunak, perangkat keras dan jaringan yang bersama-sama mengolah informasi bagi organisasi |
| Sistem operasi (SO) | perangkat lunak sistem yang mengelola sumber daya komputer dan menyediakan layanan bagi aplikasi |
| Abstraksi | bentuk sederhana yang disediakan SO (berkas, proses) untuk menyembunyikan kerumitan perangkat keras |
| Kernel | inti SO yang selalu ada di memori dan berjalan di mode kernel |
| Mode kernel / mode pengguna | tingkat hak prosesor: penuh untuk kernel, terbatas untuk aplikasi |
| System call | permintaan resmi aplikasi kepada kernel |
| Shell | program yang membaca perintah pengguna dan menjalankannya, misalnya bash |
| Kernel monolitik | kernel yang memuat hampir semua layanan, termasuk driver, di mode kernel |
| Mikrokernel | kernel minimal; driver dan layanan lain berjalan sebagai program di mode pengguna |
| Modul kernel | potongan kernel (biasanya driver) yang dapat dimuat saat sistem berjalan |
| Booting | urutan langkah dari tombol daya sampai layanan siap |
| systemd | proses pertama (PID 1) di Ubuntu yang menyalakan dan menjaga layanan |
| Proses / PID / PPID | program yang sedang berjalan / nomornya / nomor proses induknya |
| Thread kernel | pekerjaan internal kernel, tampil dalam kurung siku di `ps` |
| Distribusi | paket lengkap kernel Linux dan perangkat lunak pendukung, misalnya Ubuntu |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

- **Wajib.** R2 OSTEP, bab 2 "Introduction to Operating Systems" (gratis di situs OSTEP): SO sebagai pengelola dan penyedia abstraksi sumber daya.
- **Wajib.** R6 Shotts, *The Linux Command Line*, bab 1 "What Is the Shell?", bab 3 "Exploring the System" dan bab 10 "Processes" (PDF gratis): shell, menjelajah sistem, membaca `ps`.
- **Pendalaman.** R1 Tomsho, *Guide to Operating Systems*: bagian pengantar tentang fungsi dan komponen SO dari sudut pandang praktik TI.
- **Pendalaman.** R4 Silberschatz dkk., bab 1 "Introduction" dan bab 2 "Operating-System Structures": peran SO, mode ganda, struktur kernel.
- **Pendalaman.** R5 Stallings, bab 2 "Operating System Overview".

</details>


<div class="kode-selesai" data-week="1"></div>

## Di kelas

<details class="sub kelas" markdown="1">
<summary>LK1: Mengamati SO yang sedang bekerja</summary>

<span class="lbl kind">Aktivitas kelas</span> Membuktikan bahwa SO mengelola CPU, memori, proses dan perangkat.

1. Masuk ke server kelas dengan akun Anda (`ssh nim@server-kelas`).
2. Catat identitas sistem: `uname -a`, `cat /etc/os-release`, `lscpu`, `free -h`, `lsblk`.
3. Lihat proses yang berjalan: `ps -ef | head -20`, lalu `pstree -p | head -30`. Tandai satu proses milik kernel dan satu milik pengguna.
4. Tulis untuk setiap keluaran: sumber daya apa yang ditunjukkan dan siapa yang mengelolanya.
5. Opsional: selidiki satu perintah atau pertanyaan baru sendiri dan catat hasilnya.

**Hasilnya:** Keluaran perintah + tafsiran 1–2 kalimat per perintah.

</details>

<details class="sub kelas" markdown="1">
<summary>Peta: Peta komponen sistem informasi kasus</summary>

<span class="lbl kind">Aktivitas kelas</span> Menempatkan SO di antara pengguna, aplikasi, data dan perangkat keras usaha Anda.

1. Gambar diagram 1 halaman: pengguna (peran) → aplikasi bisnis → data → SO → perangkat keras/jaringan.
2. Beri label SO pada setiap perangkat (server, PC kasir, ponsel).
3. Tulis satu kalimat peran SO untuk setiap perangkat.

**Hasilnya:** Diagram 1 halaman (menjadi bagian 1 laporan).

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task" title="Profil Infrastruktur Sistem Informasi Kasus">AFL-1</span>](../tugas/afl-1.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Kualitas ide/gagasan">CPL-3.1</span> Penjelasan konsep SO
- <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Bukti pengamatan Linux
- <span class="lbl ind c2" title="Inisiatif dan Intensitas keterlibatan">CPL-2.1</span> Keterlibatan dalam eksplorasi
