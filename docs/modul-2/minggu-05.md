# Minggu 5 · Proses: pekerja di balik aplikasi bisnis

<span class="lbl wk">Mg 5</span> <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen proses (proses, thread, penjadwalan CPU, sinkronisasi, deadlock) pada beban kerja aplikasi kasus bisnisnya melalui perhitungan, simulasi dan eksperimen di Linux, hingga menghasilkan rekomendasi kebijakan bagi organisasi yang didukung data.">CPMK-1.2</span> [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](../tugas/afl-2.md)

<div class="hook" markdown="1">
Server Toko Bangunan Sinar Jaya hanya punya 4 CPU, tetapi `ps` menampilkan lebih dari 150 proses. Bagaimana mungkin semuanya "berjalan"? Jawabannya: sebagian besar sedang menunggu. Pukul 17.00 pemilik mengeluh kasir lambat, dan staf TI ingin "mematikan saja proses yang berat". Sebelum mematikan apa pun, Anda harus tahu proses mana yang melayani pelanggan, mana yang bekerja di belakang layar, dan apa akibatnya bila salah satunya dihentikan.
</div>

<div class="tw" style="--c1:31.1%;--c2:49.1%;--c3:19.8%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 5.1–5.6, jalankan simulatornya dan selesaikan 21 misi.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 5<br>• Praktik di server kelas (LK4): proses dan thread DBMS dan layanan web (ps -eLf, pstree, top -H), sinyal<br>• Memetakan proses yang melayani pelanggan vs proses latar belakang | Tidak ada tugas baru: peta proses dari kelas menjadi bagian 1 AFL-2 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Membedakan program, proses dan thread, serta menjelaskan mengapa DBMS dan layanan web memakai banyak thread atau proses.
- Menjelaskan lima status proses dan membaca kode STAT pada keluaran `ps`.
- Membaca hubungan induk-anak (PID, PPID) dengan `ps` dan `pstree`, termasuk mengenali proses zombie.
- Membedakan proses latar depan, latar belakang dan layanan (*daemon*), serta membaca keluaran `systemctl status`.
- Memilih sinyal yang tepat (TERM, KILL, STOP, CONT, HUP) untuk situasi bisnis dan menjelaskan akibatnya.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Misi terbuka berurutan; jawaban salah membuka petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">5.1</span> Program, proses, dan apa yang dicatat sistem operasi <span class="sub-progres"></span></summary>

**Program** adalah berkas berisi instruksi yang tersimpan di disk, misalnya `/usr/sbin/mariadbd` atau `/opt/sinarjaya/pos`. Program itu pasif: selama tidak dijalankan, ia tidak memakai CPU maupun RAM. **Proses** (*process*) adalah program yang sedang dijalankan. Proses punya memori sendiri, status sendiri, berkas yang sedang dibuka, dan pemilik (pengguna yang menjalankannya).

Perbandingan sederhananya: program adalah resep, proses adalah kegiatan memasak dengan resep itu. Satu resep bisa dimasak tiga koki sekaligus. Begitu pula, jika tiga kasir Sinar Jaya (ani, budi, citra) membuka aplikasi POS di server yang sama, ada **satu** program POS tetapi **tiga** proses POS. Masing-masing memegang keranjang belanja pelanggannya sendiri, sehingga transaksi ani tidak tercampur dengan transaksi budi.

### Apa yang dicatat SO untuk setiap proses

Agar bisa mengatur ratusan proses, SO menyimpan catatan untuk setiap proses yang disebut **PCB** (*process control block*). Anda tidak perlu tahu struktur datanya, tetapi isinya menjelaskan banyak hal yang nanti Anda lihat di `ps` dan `top`.

| Isi PCB | Contoh | Mengapa penting bagi usaha |
|---|---|---|
| PID (nomor proses) | 1312 | Nomor yang dipakai untuk memantau atau menghentikan proses |
| PPID (nomor induk) | 1 | Menunjukkan siapa yang menjalankan proses itu |
| Pemilik (user) | `pos`, `mysql`, `dewi` | Menentukan hak akses dan siapa yang bertanggung jawab |
| Status | Berjalan, Menunggu | Membedakan proses yang sibuk dari yang sedang menunggu |
| Memori yang dipakai | 88 MB | Dasar perencanaan RAM (Modul 3) |
| Berkas yang dibuka | `penjualan.db` | Menjelaskan mengapa berkas "sedang dipakai" |
| Prioritas | nice 0 | Menentukan seberapa besar bagian CPU yang didapat (bab 6) |

### Proses pada aplikasi bisnis

Aplikasi bisnis jarang terdiri dari satu proses. Sistem kasir berbasis web biasanya terdiri dari beberapa komponen yang masing-masing berjalan sebagai proses tersendiri:

| Komponen | Proses yang terlihat di server | Melayani |
|---|---|---|
| DBMS (MariaDB, PostgreSQL) | `mariadbd`, `postgres` | Menyimpan dan membaca data transaksi, stok, pelanggan |
| Server web | `nginx: master process`, `nginx: worker process` | Menerima permintaan dari peramban atau aplikasi kasir |
| Aplikasi (ERP, POS) | `php-fpm`, `python3`, `java` | Logika bisnis: hitung total, potong stok |
| Pekerjaan latar | `python3 laporan_harian.py`, `rsync` | Laporan, sinkronisasi cabang, backup |

### Satu transaksi, banyak proses

Ikuti satu transaksi kasir ani dari awal sampai akhir. Ani menekan tombol "Bayar" di peramban. Permintaan itu diterima oleh proses `nginx: worker`, yang meneruskannya ke proses aplikasi POS. Proses POS menghitung total dan meminta MariaDB menyimpan transaksi serta mengurangi stok; di dalam `mariadbd`, satu thread khusus melayani koneksi ani. Thread itu menulis ke disk, lalu jawaban kembali melalui jalur yang sama. Satu klik melibatkan minimal tiga proses. Jika salah satunya lambat, misalnya MariaDB sedang berebut CPU dengan laporan, ani merasakan seluruh transaksi lambat. Karena itu analisis kinerja selalu dimulai dengan peta proses: dari mana permintaan masuk, proses mana yang dilewati, dan proses lain mana yang berebut CPU dengan jalur itu.

Klinik pratama punya pola yang sama: aplikasi rekam medis, database pasien, dan proses rekap BPJS bulanan. Hotel kecil punya aplikasi reservasi, database tamu, dan laporan okupansi malam. Saat menganalisis kasus Anda, langkah pertama selalu sama: daftar proses mana yang melayani pelanggan secara langsung dan mana yang bekerja di belakang layar.

### Di Linux

Perintah `ps` menampilkan proses. Opsi `-e` berarti semua proses, `-o` memilih kolom, dan `--sort=-%cpu` mengurutkan dari pemakai CPU terbesar:

```bash
ps -eo pid,user,stat,%cpu,%mem,cmd --sort=-%cpu | head -6
```

```text
    PID USER     STAT %CPU %MEM CMD
   2280 dewi     R    96.4  0.3 python3 laporan_harian.py
    902 mysql    Ssl   8.1  4.6 /usr/sbin/mariadbd
   1312 pos      Ssl   4.0  2.2 /opt/sinarjaya/pos --port 8080
   1311 www-data S     0.6  0.1 nginx: worker process
   1105 root     Ss    0.0  0.2 sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups
```

Kolom `%CPU` dihitung per satu CPU, sehingga proses yang memakai satu CPU penuh tampil mendekati 100. Di server 4 CPU, total semua proses bisa mencapai 400. Anda juga akan sering melihat dua bentuk lain untuk menampilkan semua proses: `ps aux` (gaya BSD) dan `ps -ef` (gaya standar). Isinya sama; susunan kolomnya berbeda.

<div class="misi" data-id="mg05-1" data-dec="0" data-h="906799682" markdown="1">

Tiga kasir Sinar Jaya membuka aplikasi POS yang sama di satu server. Berapa **proses** POS yang dibuat SO?

<div class="petunjuk" markdown="1">Satu program bisa dijalankan berkali-kali; setiap kali dijalankan menjadi proses tersendiri.</div>

</div>

<div class="misi" data-id="mg05-2" data-dec="0" data-h="906799682" markdown="1">

Pada contoh "Satu transaksi, banyak proses", minimal berapa **proses** berbeda yang dilewati klik "Bayar" ani (tidak termasuk peramban)?

<div class="petunjuk" markdown="1">Hitung: server web, aplikasi POS, database.</div>

</div>

<div class="misi" data-id="mg05-3" data-h="2500597458" markdown="1">

Pada keluaran `ps` di atas, pengguna siapa yang menjalankan proses yang paling banyak memakai CPU? Tulis nama penggunanya.

<div class="petunjuk" markdown="1">Lihat baris pertama (sudah diurutkan dari %CPU terbesar), kolom USER.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">5.2</span> Status proses dan pergantian konteks <span class="sub-progres"></span></summary>

Selama hidupnya, proses berpindah antara beberapa **status** (*process state*). Model lima status di bawah ini dipakai di hampir semua buku SO:

| Status | Arti | Contoh di kasir |
|---|---|---|
| Baru (*New*) | Proses sedang dibuat | Kasir baru mengklik ikon POS |
| Siap (*Ready*) | Siap bekerja, antre menunggu CPU | Transaksi siap dihitung, CPU sedang dipakai laporan |
| Berjalan (*Running*) | Sedang memakai CPU | Total belanja sedang dihitung |
| Menunggu (*Waiting/Blocked*) | Menunggu sesuatu selain CPU | Menunggu printer struk atau jawaban database |
| Selesai (*Terminated*) | Sudah selesai, tinggal dibereskan | Aplikasi POS ditutup |

Aturan terpenting: **satu CPU hanya menjalankan satu proses pada satu waktu**. Server 4 CPU paling banyak punya 4 proses berstatus Berjalan. Ratusan proses lain berada di Siap atau Menunggu. Itulah jawaban teka-teki di awal bab: sebagian besar dari 150 proses itu sedang Menunggu (menunggu permintaan pelanggan, menunggu disk, menunggu jaringan) dan tidak memakai CPU sama sekali.

### Perpindahan antarstatus

| Peristiwa | Dari → Ke | Contoh |
|---|---|---|
| Diterima | Baru → Siap | Proses POS selesai disiapkan |
| *Dispatch* | Siap → Berjalan | Penjadwal memberi CPU ke proses kasir |
| Interupsi timer | Berjalan → Siap | Jatah waktu habis, gantian dengan proses lain |
| Minta I/O | Berjalan → Menunggu | Proses mengirim struk ke printer |
| I/O selesai | Menunggu → Siap | Printer selesai; proses antre CPU lagi |
| *Exit* | Berjalan → Selesai | Transaksi tersimpan, proses berakhir |

Perhatikan bahwa proses yang I/O-nya selesai **tidak** langsung berjalan. Ia kembali ke Siap dan antre. Siapa yang mendapat CPU berikutnya ditentukan oleh **penjadwal** (*scheduler*), topik bab 6.

### Contoh: perjalanan satu proses kasir

Server Sinar Jaya disederhanakan menjadi 1 CPU. Pukul 17.00 laporan harian sedang memakai CPU ketika budi menekan "Bayar":

| Waktu (md) | Proses kasir budi | Laporan | Yang terjadi |
|---|---|---|---|
| 0 | Baru → Siap | Berjalan | Permintaan budi masuk, CPU sedang dipakai laporan |
| 4 | Siap → Berjalan | Berjalan → Siap | Jatah waktu laporan habis (interupsi timer); penjadwal memilih kasir |
| 5 | Berjalan → Menunggu | Siap → Berjalan | Kasir menunggu MariaDB menulis ke disk; CPU kembali ke laporan |
| 9 | Menunggu → Siap | Berjalan | Data tersimpan, kasir antre lagi |
| 12 | Siap → Berjalan | Berjalan → Siap | Jatah laporan habis lagi |
| 13 | Berjalan → Selesai | Siap → Berjalan | Struk terkirim ke kasir |

Dari 13 milidetik, kasir hanya memakai CPU 2 milidetik. Sisanya habis untuk menunggu disk (4 md) dan antre di Siap (7 md). Waktu antre itulah yang membengkak ketika ada pekerjaan berat yang berebut CPU, dan itulah yang dikendalikan oleh kebijakan penjadwalan di bab 6.

Setiap kali CPU berpindah dari satu proses ke proses lain, SO menyimpan keadaan proses lama (isi register, posisi instruksi) ke PCB-nya dan memuat keadaan proses baru. Ini disebut **pergantian konteks** (*context switch*). Satu pergantian hanya butuh beberapa mikrodetik, tetapi terjadi ribuan kali per detik. Waktu itu tidak dipakai untuk pekerjaan pelanggan, sehingga terlalu sering berganti juga ada harganya.

Coba gerakkan proses sendiri. Buat beberapa proses, lalu tekan tombol peristiwa. Tekan juga tombol yang *tidak sah* (misalnya I/O selesai untuk proses yang tidak sedang Menunggu) dan baca penjelasannya.

<div class="w" data-widget="procstate"></div>

### Di Linux: kolom STAT

Linux tidak memakai nama status di atas, tetapi huruf pada kolom STAT di `ps`:

| Huruf | Arti | Padanan model lima status |
|---|---|---|
| `R` | *Running* atau *runnable* | Berjalan atau Siap (Linux tidak membedakan) |
| `S` | Tidur, bisa dibangunkan (menunggu jaringan, input, timer) | Menunggu |
| `D` | Tidur yang tidak bisa diganggu, biasanya menunggu disk | Menunggu |
| `T` | Dihentikan sementara (oleh sinyal STOP atau Ctrl+Z) | (tidak ada di model) |
| `Z` | Zombie: sudah selesai, belum dibereskan induknya | Selesai |
| `I` | Thread kernel yang menganggur | Menunggu |

Huruf tambahan setelahnya memberi keterangan: `s` pemimpin sesi, `l` punya banyak thread, `+` berjalan di latar depan terminal, `<` prioritas tinggi, `N` prioritas rendah (nice positif).

### Load average

Perintah `uptime` dan baris pertama `top` menampilkan **load average**: rata-rata jumlah proses yang berstatus R atau D selama 1, 5 dan 15 menit terakhir. Bandingkan angka ini dengan jumlah CPU.

```text
 17:05:12 up 12 days,  3:41,  2 users,  load average: 6.12, 3.40, 1.85
```

Di server Sinar Jaya yang punya 4 CPU, load 1 menit 6,12 berarti rata-rata ada lebih banyak proses yang ingin bekerja daripada CPU yang tersedia; sebagian harus antre. Urutan 1,85 → 3,40 → 6,12 (dari 15 menit ke 1 menit) menunjukkan beban sedang naik, cocok dengan laporan yang mulai pukul 17.00.

<div class="misi" data-id="mg05-4" data-dec="0" data-h="873244444" markdown="1">

Server dengan **satu** CPU. Berapa proses yang bisa berstatus *Berjalan* pada saat yang sama?

<div class="petunjuk" markdown="1">Coba dispatch dua proses berturut-turut di simulator.</div>

</div>

<div class="misi" data-id="mg05-5" data-goal="ps-io" markdown="1">

Bawa satu proses melewati **Berjalan → Menunggu → Siap** (misalnya proses yang mencetak struk).

</div>

<div class="misi" data-id="mg05-6" data-goal="ps-done3" markdown="1">

Selesaikan **tiga** proses sampai status *Selesai*.

</div>

<div class="misi" data-id="mg05-7" data-pilihan="R|S|Z|T" data-h="4127999362" markdown="1">

Proses database sedang diam menunggu permintaan berikutnya dari aplikasi kasir melalui jaringan. Huruf STAT-nya di `ps`?

<div class="petunjuk" markdown="1">Menunggu jaringan adalah tidur yang bisa dibangunkan.</div>

</div>

<div class="misi" data-id="mg05-8" data-dec="0" data-h="839689206" markdown="1">

Pada tabel perjalanan proses kasir budi di atas, berapa milidetik total proses kasir berada di status **Siap** (antre CPU)?

<div class="petunjuk" markdown="1">Jumlahkan rentang waktu saat kolom kasir berstatus Siap: dari 0 sampai 4, dan dari 9 sampai 12.</div>

</div>

<div class="misi" data-id="mg05-9" data-pilihan="Server santai; CPU lebih banyak menganggur|Lebih banyak proses ingin bekerja daripada CPU yang ada, dan beban sedang naik|Beban sedang turun karena angka 15 menit paling kecil" data-h="1420978043" markdown="1">

Server 4 CPU menampilkan `load average: 6.12, 3.40, 1.85`. Kesimpulan yang tepat?

<div class="petunjuk" markdown="1">Urutan angka adalah 1, 5, 15 menit. Bandingkan angka pertama dengan jumlah CPU.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">5.3</span> Induk, anak, dan pohon proses <span class="sub-progres"></span></summary>

Setiap proses di Linux dibuat oleh proses lain. Proses pembuat disebut **induk** (*parent*), proses yang dibuat disebut **anak** (*child*). Setiap proses punya **PID** (*process ID*) dan mencatat **PPID** (*parent process ID*), yaitu PID induknya. Proses pertama yang dijalankan kernel saat boot adalah `systemd` dengan PID 1; semua layanan seperti MariaDB, nginx dan SSH adalah keturunannya.

### Cara proses baru dibuat

Di tingkat konsep, Linux membuat proses baru dalam dua langkah:

1. **fork**: induk membuat salinan dirinya. Sekarang ada dua proses yang hampir identik, induk dan anak, dengan PID berbeda.
2. **exec**: anak mengganti isi dirinya dengan program lain.

Contoh: dewi mengetik `python3 laporan_harian.py` di terminal. Shell `bash` milik dewi melakukan fork, lalu anaknya melakukan exec menjadi `python3`. Karena itu PPID proses laporan adalah PID `bash` milik dewi. Server web memakai pola yang mirip: proses `nginx: master` membuat beberapa anak `nginx: worker` yang benar-benar melayani permintaan.

Mengapa ini penting bagi usaha? Pertama, dengan menelusuri PPID Anda bisa tahu **siapa** yang menjalankan proses berat: dari terminal SSH pengguna tertentu, dari jadwal otomatis (`cron`), atau dari layanan. Kedua, menghentikan induk bisa berdampak pada anak-anaknya. Ketiga, layanan yang dijalankan systemd bisa dihidupkan ulang otomatis bila berhenti, sedangkan program yang dijalankan manual dari terminal tidak.

### Zombie dan yatim

Saat anak selesai, ia tidak langsung hilang. Ia menyisakan catatan kecil berisi kode keluarnya (berhasil atau gagal), menunggu induk membacanya. Selama belum dibaca, anak berstatus **zombie** (`Z`, ditandai `<defunct>`). Zombie tidak memakai CPU dan hampir tidak memakai memori; ia hanya menempati satu baris di tabel proses.

Satu-dua zombie tidak berbahaya. Ribuan zombie menandakan program induk yang buruk (tidak pernah membereskan anaknya) dan lama-lama bisa menghabiskan jatah PID sehingga proses baru gagal dibuat. Zombie **tidak bisa dibunuh**, karena ia memang sudah mati. Yang harus diperbaiki atau dijalankan ulang adalah induknya. Bila induk berhenti, zombie diadopsi oleh systemd yang lalu membereskannya.

Kebalikannya adalah **proses yatim** (*orphan*): induknya berakhir lebih dulu ketika anak masih berjalan. Anak tidak ikut mati; ia diadopsi oleh systemd dan PPID-nya berubah.

### Di Linux

Keluaran `ps -eo pid,ppid,stat,nlwp,cmd` di server kelas (dipotong):

```text
    PID    PPID STAT NLWP CMD
      1       0 Ss      1 /sbin/init
    902       1 Ssl     9 /usr/sbin/mariadbd
   1310       1 Ss      1 nginx: master process /usr/sbin/nginx
   1311    1310 S       1 nginx: worker process
   2280       1 R       1 python3 laporan_harian.py
   2301    2280 Z       1 [gzip] <defunct>
```

`/sbin/init` adalah nama lain systemd. Perintah `pstree -p` menggambar hubungan yang sama sebagai pohon (dipotong):

```text
systemd(1)─┬─cron(820)
           ├─mariadbd(902)─┬─{mariadbd}(905)
           │               ├─{mariadbd}(906)
           │               └─...
           ├─nginx(1310)───nginx(1311)
           ├─python3(2280)───gzip(2301)
           └─sshd(1105)───sshd(3001)───sshd(3050)───bash(3051)───pstree(3120)
```

Nama dalam kurung kurawal, misalnya `{mariadbd}(905)`, adalah thread, bukan proses terpisah. Baris terakhir menunjukkan rantai sesi SSH: daemon `sshd` membuat proses untuk koneksi, yang menjalankan `bash`, yang menjalankan `pstree`.

### Contoh: siapa yang menjalankan laporan berat?

Perhatikan bahwa induk `laporan_harian.py` (PID 2280) adalah PID 1, bukan shell milik seseorang. Artinya laporan itu dijalankan oleh systemd, misalnya sebagai layanan atau timer terjadwal, atau dijalankan dari terminal yang sudah ditutup sehingga prosesnya menjadi yatim dan diadopsi PID 1. Untuk memastikan, periksa layanan pemilik proses dengan `systemctl status 2280`; perintah ini menerima PID dan menampilkan unit yang memuat proses itu. Jika ternyata laporan dijalankan manual oleh seseorang, rantai `pstree -p` akan menunjukkan `sshd───bash───python3`. Informasi ini menentukan kebijakan: pekerjaan terjadwal bisa dipindah jamnya, sedangkan pekerjaan manual perlu aturan bagi staf.

<div class="misi" data-id="mg05-10" data-dec="0" data-h="2998149653" markdown="1">

Pada keluaran `ps` di atas, proses mana yang zombie? Tulis PID-nya.

<div class="petunjuk" markdown="1">Cari huruf <code>Z</code> di kolom STAT.</div>

</div>

<div class="misi" data-id="mg05-11" data-dec="0" data-h="1482379388" markdown="1">

`nginx: worker process` adalah anak dari proses mana? Tulis PID induknya.

<div class="petunjuk" markdown="1">Kolom <code>PPID</code> = PID induk.</div>

</div>

<div class="misi" data-id="mg05-12" data-pilihan="Zombie hilang dan masalah selesai|Zombie tetap ada; yang perlu diperbaiki atau dijalankan ulang adalah induknya, PID 2280|Server harus di-restart karena zombie memakan CPU" data-h="1206359867" markdown="1">

Staf TI menjalankan `sudo kill -9 2301` untuk membuang zombie tadi. Apa yang terjadi, dan apa yang seharusnya dilakukan?

<div class="petunjuk" markdown="1">Zombie sudah mati; ia hanya menunggu induknya membaca kode keluarnya.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">5.4</span> Thread: banyak jalur kerja dalam satu proses <span class="sub-progres"></span></summary>

Bayangkan database Sinar Jaya harus melayani 3 kasir, 1 staf gudang dan 1 laporan sekaligus. Jika database hanya punya satu jalur kerja, permintaan kasir kedua harus menunggu permintaan pertama selesai, termasuk saat permintaan pertama sedang menunggu disk. Solusinya adalah **thread**: jalur eksekusi di dalam satu proses. Satu proses bisa punya banyak thread yang bekerja bergantian atau, di server multi-CPU, benar-benar bersamaan.

Semua thread dalam satu proses **berbagi** memori dan berkas yang dibuka proses itu. Setiap thread hanya punya miliknya sendiri: posisi instruksi, register, *stack* (catatan pemanggilan fungsi), dan status. Di Linux, setiap thread dijadwalkan kernel secara terpisah, seperti proses kecil. Karena itu Linux menyebut thread sebagai **LWP** (*light-weight process*).

### Proses atau thread?

| Aspek | Banyak proses | Banyak thread dalam satu proses |
|---|---|---|
| Memori | Terpisah, masing-masing punya sendiri | Dipakai bersama |
| Biaya membuat | Lebih mahal | Lebih murah |
| Berbagi data | Harus lewat mekanisme khusus (berkas, soket) | Langsung, karena memorinya sama |
| Jika satu rusak (*crash*) | Yang lain tetap hidup | Seluruh proses ikut berhenti |
| Risiko data bersama | Kecil | Besar: perlu penguncian (bab 7) |

Perangkat lunak bisnis memilih model sesuai kebutuhannya. MariaDB dan MySQL memakai satu proses dengan banyak thread: secara bawaan satu thread untuk setiap koneksi klien, ditambah thread latar untuk menulis data ke disk. Nginx memakai beberapa proses *worker* yang masing-masing melayani banyak koneksi; bila satu worker rusak, master membuat penggantinya dan pelanggan lain tidak terganggu. PHP-FPM menjalankan sekumpulan proses PHP yang siap melayani permintaan. Aplikasi ERP berbasis Java biasanya satu proses JVM dengan puluhan sampai ratusan thread.

### Konkuren dan paralel

Dua istilah ini sering tertukar. **Konkuren** (*concurrent*) berarti beberapa pekerjaan sedang berlangsung dalam rentang waktu yang sama, walaupun bisa jadi bergantian di satu CPU. **Paralel** (*parallel*) berarti benar-benar dikerjakan pada saat yang sama di CPU yang berbeda. MariaDB dengan 9 thread di server 4 CPU menjalankan 9 thread secara konkuren, tetapi paling banyak 4 yang berjalan paralel pada satu saat.

### Thread dan batas koneksi

Karena MariaDB secara bawaan membuat satu thread untuk setiap koneksi, jumlah koneksi menentukan jumlah thread, dan setiap thread memakai sedikit memori. MariaDB membatasi jumlah koneksi dengan pengaturan `max_connections` (bawaannya 151). Bagi usaha kecil angka itu jauh di atas kebutuhan 3 kasir. Masalah muncul ketika aplikasi membuka koneksi baru untuk setiap permintaan tanpa menutupnya: thread menumpuk, memori habis, dan kasir mendapat pesan *Too many connections*. Saat memetakan kasus Anda, catat berapa pengguna yang terhubung bersamaan pada jam sibuk; angka itu memperkirakan jumlah thread database.

Harga dari berbagi memori adalah risiko. Jika dua thread mengubah data yang sama pada saat yang sama, hasilnya bisa salah: stok berkurang satu padahal terjual dua. Masalah ini disebut *race condition*; Anda akan membuatnya sendiri di bab 6, lalu mencegahnya di bab 7.

### Di Linux

`ps -eLf` menampilkan satu baris per thread. Kolom `LWP` adalah nomor thread, `NLWP` adalah jumlah thread proses itu:

```text
UID          PID    PPID     LWP  C NLWP STIME TTY          TIME CMD
mysql        902       1     902  0    9 08:01 ?        00:00:01 /usr/sbin/mariadbd
mysql        902       1     905  0    9 08:01 ?        00:00:00 /usr/sbin/mariadbd
mysql        902       1     906  0    9 08:01 ?        00:00:00 /usr/sbin/mariadbd
mysql        902       1     907  0    9 08:01 ?        00:00:03 /usr/sbin/mariadbd
...
```

Baris pertama (LWP sama dengan PID) adalah thread utama. Cara lain melihat jumlah thread:

```bash
grep Threads /proc/902/status
top -H -p 902
```

Perintah pertama mencetak `Threads:	9`. Perintah kedua membuka `top` dalam mode thread (`-H`) hanya untuk PID 902, sehingga Anda bisa melihat thread mana yang sedang sibuk. Tekan `q` untuk keluar. Di aktivitas kelas LK4 Anda memakai perintah-perintah ini untuk memetakan proses dan thread aplikasi kasus Anda.

<div class="misi" data-id="mg05-13" data-dec="0" data-h="1007465396" markdown="1">

Berapa thread yang dimiliki proses MariaDB pada keluaran `ps -eLf` di atas?

<div class="petunjuk" markdown="1">Kolom <code>NLWP</code> = jumlah thread (light-weight process).</div>

</div>

<div class="misi" data-id="mg05-14" data-dec="0" data-h="822911587" markdown="1">

MariaDB punya 9 thread dan server punya 4 CPU. Paling banyak berapa thread MariaDB yang bisa berjalan **paralel** pada saat yang sama?

<div class="petunjuk" markdown="1">Paralel berarti benar-benar bersamaan; dibatasi jumlah CPU.</div>

</div>

<div class="misi" data-id="mg05-15" data-pilihan="Seluruh proses MariaDB berhenti, semua kasir terputus|Hanya koneksi kasir itu yang terputus, kasir lain aman|Tidak ada akibat karena thread terpisah dari proses" data-h="973720385" markdown="1">

Sebuah *bug* membuat thread MariaDB yang melayani kasir-2 rusak (*crash*) dan mengakhiri proses. Apa akibatnya?

<div class="petunjuk" markdown="1">Thread berbagi satu proses. Bandingkan dengan model banyak proses seperti nginx worker.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">5.5</span> Latar depan, latar belakang, dan layanan <span class="sub-progres"></span></summary>

Saat Anda mengetik perintah di terminal, perintah itu berjalan di **latar depan** (*foreground*): terminal menunggu sampai perintah selesai dan Anda tidak bisa mengetik perintah lain. Jika perintah diakhiri `&`, ia berjalan di **latar belakang** (*background*) dan terminal langsung bisa dipakai lagi.

```text
$ ./laporan.sh &
[1] 3120
$ jobs
[1]+  Running                 ./laporan.sh &
```

`[1]` adalah nomor *job* di shell itu dan `3120` adalah PID-nya. Beberapa kendali yang berguna:

| Tindakan | Akibat |
|---|---|
| `Ctrl+C` | Menghentikan perintah latar depan (mengirim sinyal INT) |
| `Ctrl+Z` | Membekukan perintah latar depan (status `T`) |
| `bg` | Melanjutkan job yang dibekukan di latar belakang |
| `fg` | Membawa job ke latar depan |
| `jobs` | Menampilkan job di shell ini |

### Jebakan: menutup terminal

Job latar belakang tetap milik sesi terminal. Bila sesi SSH ditutup, shell mengirim sinyal HUP (*hang up*) ke job-nya dan sebagian besar program akan berhenti. Kejadian yang sering terjadi di usaha kecil: staf menjalankan laporan bulanan lewat SSH dengan `&`, menutup laptop, dan keesokan paginya laporan tidak ada. `nohup ./laporan.sh &` mencegah hal itu, tetapi untuk pekerjaan rutin cara yang benar adalah menjadikannya layanan atau jadwal yang diatur systemd atau `cron`.

### Daemon dan systemd

**Daemon** adalah proses latar belakang yang tidak terikat ke terminal, biasanya berjalan sejak server menyala sampai dimatikan. Namanya sering berakhiran `d`: `sshd`, `mariadbd`, `systemd`. Di Ubuntu Server, daemon dikelola sebagai **layanan** (*service*) oleh **systemd**. Setiap layanan dijelaskan oleh berkas *unit* yang menyebut program yang dijalankan, pengguna yang menjalankannya, dan apa yang dilakukan bila ia berhenti.

| Perintah | Fungsi |
|---|---|
| `systemctl status mariadb` | Melihat keadaan layanan |
| `sudo systemctl start` / `stop` / `restart` | Menyalakan, menghentikan, menyalakan ulang |
| `sudo systemctl reload nginx` | Membaca ulang konfigurasi tanpa memutus layanan |
| `sudo systemctl enable mariadb` | Menyala otomatis saat boot |
| `journalctl -u mariadb` | Membaca log layanan |

Keluaran `systemctl status mariadb` di server kelas:

```text
● mariadb.service - MariaDB 10.11.13 database server
     Loaded: loaded (/usr/lib/systemd/system/mariadb.service; enabled; preset: enabled)
     Active: active (running) since Mon 2026-12-14 08:01:22 WIB; 3 days ago
       Docs: man:mariadbd(8)
             https://mariadb.com/kb/en/library/systemd/
   Main PID: 902 (mariadbd)
     Status: "Taking your SQL requests now..."
      Tasks: 9 (limit: 4558)
     Memory: 182.4M (peak: 201.7M)
        CPU: 6min 12.384s
     CGroup: /system.slice/mariadb.service
             └─902 /usr/sbin/mariadbd
```

Cara membacanya: `enabled` berarti layanan menyala otomatis saat boot. `active (running)` berarti sedang berjalan. `Main PID` adalah proses utamanya. `Tasks` menghitung semua proses dan thread milik layanan, sehingga angkanya sama dengan NLWP yang Anda lihat di `ps`. `CPU` adalah total waktu CPU yang sudah dipakai sejak layanan menyala. `CGroup` adalah kelompok proses milik layanan; di Modul 4 Anda akan membatasi CPU dan memori lewat kelompok ini.

### Menjadwalkan pekerjaan latar

Pekerjaan rutin seperti laporan harian dan backup sebaiknya dijalankan oleh penjadwal, bukan oleh orang. Cara paling sederhana adalah `cron`. Baris berikut di `crontab -e` menjalankan laporan setiap hari pukul 21.00 (kolom: menit, jam, tanggal, bulan, hari):

```text
0 21 * * * /opt/sinarjaya/laporan.sh
```

Alternatif modern adalah *timer* systemd, yang mencatat hasil setiap eksekusi di `journalctl` dan bisa dibatasi CPU-nya seperti layanan lain. Keduanya menjawab pertanyaan bisnis yang sama: **kapan** pekerjaan berat dijalankan agar tidak berebut CPU dengan pelanggan. Pertanyaan itu akan Anda hitung secara kuantitatif di bab 6.

Bandingkan dengan kasus lain: di lembaga bimbel, LMS dan database adalah layanan yang harus menyala terus. Unggah tugas massal malam hari ditangani oleh worker layanan web, bukan oleh terminal siapa pun.

<div class="misi" data-id="mg05-16" data-dec="0" data-h="3754612698" markdown="1">

Pada keluaran `systemctl status mariadb` di atas, berapa PID proses utama MariaDB?

<div class="petunjuk" markdown="1">Baris <code>Main PID</code>.</div>

</div>

<div class="misi" data-id="mg05-17" data-pilihan="Rekap tetap jalan karena memakai &amp;|Rekap kemungkinan ikut berhenti; jadikan pekerjaan terjadwal (cron atau timer systemd)|Rekap pindah otomatis menjadi layanan systemd" data-h="1549523308" markdown="1">

Staf keuangan distributor menjalankan `./rekap_piutang.sh &` lewat SSH, lalu menutup laptop dan pulang. Apa yang paling mungkin terjadi, dan apa sarannya?

<div class="petunjuk" markdown="1">Menutup sesi mengirim sinyal HUP ke job di sesi itu.</div>

</div>

<div class="misi" data-id="mg05-18" data-pilihan="active (running)|enabled|Tasks: 9" data-h="49525662" markdown="1">

Pemilik bertanya: "Kalau server mati lampu lalu menyala lagi, apakah database ikut menyala sendiri?" Bagian mana dari keluaran `systemctl status` yang menjawabnya?

<div class="petunjuk" markdown="1">Satu bagian menjelaskan keadaan sekarang, satu bagian menjelaskan perilaku saat boot.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">5.6</span> Sinyal: mengendalikan proses yang sedang berjalan <span class="sub-progres"></span></summary>

**Sinyal** (*signal*) adalah pesan singkat yang dikirim ke proses, oleh kernel atau oleh pengguna, untuk memberi tahu ada kejadian. Sebagian sinyal bisa ditangkap program sehingga program sempat bereaksi dengan rapi; sebagian lain langsung dijalankan kernel tanpa bisa ditolak.

| Sinyal | No. | Arti | Bisa ditangkap? | Contoh bisnis |
|---|---|---|---|---|
| SIGHUP | 1 | "Sambungan putus" atau "baca ulang konfigurasi" | Ya | Nginx membaca ulang konfigurasi tanpa memutus pelanggan |
| SIGINT | 2 | Interupsi dari keyboard (`Ctrl+C`) | Ya | Membatalkan perintah yang salah ketik |
| SIGKILL | 9 | Matikan seketika | Tidak | Laporan macet yang tidak merespons TERM |
| SIGTERM | 15 | Mohon berhenti dengan rapi | Ya | Menghentikan aplikasi: simpan data, tutup berkas, lalu keluar |
| SIGCONT | 18 | Lanjutkan yang dibekukan | Ya, tetapi proses tetap dilanjutkan | Laporan dilanjutkan setelah jam sibuk |
| SIGSTOP | 19 | Bekukan sementara | Tidak | Laporan berat dibekukan saat antrean kasir panjang |

Nomor di atas berlaku untuk Linux di server x86 dan ARM pada umumnya; tetap lebih aman menulis nama sinyal daripada nomornya.

### Mengirim sinyal

Perintah `kill` mengirim sinyal ke PID. Tanpa pilihan, yang dikirim adalah TERM. `pkill` dan `killall` memilih proses berdasarkan nama. Pengguna biasa hanya bisa mengirim sinyal ke prosesnya sendiri; untuk proses pengguna lain atau layanan dibutuhkan `sudo`. Latihan LK4 memakai proses aman `sleep`:

```text
$ sleep 600 &
[1] 4211
$ ps -o pid,stat,cmd -p 4211
    PID STAT CMD
   4211 S    sleep 600
$ kill -STOP 4211
[1]+  Stopped                 sleep 600
$ ps -o pid,stat,cmd -p 4211
    PID STAT CMD
   4211 T    sleep 600
$ kill -CONT 4211
$ kill -TERM 4211
[1]+  Terminated              sleep 600
```

### Akibat bisnis dari setiap sinyal

Urutan yang aman untuk menghentikan proses adalah **TERM dulu, tunggu, baru KILL**. TERM memberi kesempatan program menyimpan pekerjaannya. KILL menghentikan seketika: transaksi yang setengah jalan dibatalkan, berkas sementara tertinggal, dan database harus memulihkan diri dari log saat dinyalakan lagi, yang bisa memakan waktu di jam buka toko. `systemctl stop` sudah mengikuti urutan ini: ia mengirim TERM, menunggu (bawaan 90 detik), lalu mengirim KILL bila layanan belum berhenti.

STOP dan CONT terdengar ideal untuk "menunda laporan saat kasir ramai", tetapi ada risiko: proses yang dibekukan tetap memegang semua sumber dayanya, termasuk memori dan kunci data. Jika laporan sedang memegang kunci tabel stok saat dibekukan, semua kasir yang butuh stok ikut menunggu. Hubungan ini akan Anda lihat lagi di bab 7.

HUP dipakai banyak layanan untuk membaca ulang konfigurasi. `sudo systemctl reload nginx` mengirim HUP ke master nginx: worker lama menyelesaikan permintaan yang sedang dilayani, worker baru memakai konfigurasi baru, dan pelanggan tidak merasakan gangguan. Bandingkan dengan `restart`, yang memutus semua koneksi sebentar.

### Ringkasan keputusan

| Situasi | Tindakan yang dianjurkan | Yang perlu diwaspadai |
|---|---|---|
| Laporan berat memperlambat kasir, laporan masih dibutuhkan hari ini | Turunkan prioritasnya (bab 6) atau `kill -STOP`, lalu `kill -CONT` setelah jam sibuk | Proses yang dibekukan tetap memegang memori dan kunci |
| Proses macet, tidak merespons | `kill -TERM`, tunggu, lalu `kill -KILL` | Pekerjaan yang belum tersimpan hilang |
| Layanan perlu dimatikan untuk perawatan | `sudo systemctl stop nama` | Pelanggan terputus; lakukan di luar jam buka |
| Konfigurasi layanan diubah | `sudo systemctl reload nama` bila didukung | Tidak semua layanan mendukung reload |
| Banyak zombie | Perbaiki atau jalankan ulang induknya | Membunuh zombie tidak berpengaruh |

Tabel ini juga menjadi pola jawaban yang baik untuk laporan AFL-2: tindakan, alasan, dan risikonya bagi layanan.

<div class="misi" data-id="mg05-19" data-pilihan="SIGTERM|SIGSTOP|SIGKILL" data-h="3176926234" markdown="1">

Anda ingin **menghentikan sementara** laporan berat tanpa membunuhnya, lalu melanjutkannya setelah jam sibuk. Sinyal apa?

<div class="petunjuk" markdown="1">Pasangannya adalah SIGCONT untuk melanjutkan.</div>

</div>

<div class="misi" data-id="mg05-20" data-pilihan="Langsung kill -9 agar cepat|Restart seluruh server|Kirim TERM, tunggu beberapa saat, baru KILL bila tetap tidak berhenti" data-h="623071462" markdown="1">

Proses rekap BPJS di klinik macet dan membuat aplikasi pendaftaran pasien lambat. Urutan tindakan yang paling aman?

<div class="petunjuk" markdown="1">Sinyal mana yang memberi kesempatan program menyimpan pekerjaannya?</div>

</div>

<div class="misi" data-id="mg05-21" data-h="3258892019,4136468802,873244444" markdown="1">

Admin hotel mengubah konfigurasi nginx dan ingin menerapkannya **tanpa memutus** tamu yang sedang memesan kamar. Sinyal apa yang dikirim `systemctl reload nginx` ke master nginx? Tulis namanya.

<div class="petunjuk" markdown="1">Sinyal ini aslinya berarti "sambungan putus", tetapi daemon memakainya untuk membaca ulang konfigurasi.</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Program adalah berkas pasif di disk; proses adalah program yang sedang berjalan, dengan PID, memori, status dan pemilik sendiri. SO mencatatnya di PCB.
- Satu CPU hanya menjalankan satu proses pada satu waktu. Proses lain berstatus Siap (antre CPU) atau Menunggu (disk, jaringan, printer).
- Di `ps`, STAT `R` berarti berjalan atau siap, `S` dan `D` menunggu, `T` dibekukan, `Z` zombie. Load average dibandingkan dengan jumlah CPU.
- Setiap proses punya induk (PPID). Proses baru dibuat lewat fork lalu exec. `pstree -p` menampilkan pohonnya, dengan systemd (PID 1) di akarnya.
- Zombie tidak bisa dibunuh; perbaiki induknya. Proses yatim diadopsi systemd.
- Thread berbagi memori dalam satu proses: murah dan cepat berbagi data, tetapi satu thread rusak menjatuhkan seluruh proses dan data bersama perlu dikunci.
- DBMS memakai banyak thread; nginx dan PHP-FPM memakai beberapa proses worker. `ps -eLf` (NLWP), `top -H` dan `/proc/PID/status` menampilkan thread.
- Pekerjaan rutin sebaiknya dijalankan sebagai layanan atau jadwal systemd/cron, bukan dari terminal SSH dengan `&`.
- Hentikan proses dengan TERM dulu, KILL hanya bila perlu. STOP membekukan proses beserta semua sumber daya yang dipegangnya. HUP dipakai untuk membaca ulang konfigurasi.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Proses (*process*) | Program yang sedang dijalankan |
| PCB (*process control block*) | Catatan SO tentang satu proses: PID, status, memori, berkas, prioritas |
| PID / PPID | Nomor proses / nomor proses induknya |
| Pergantian konteks (*context switch*) | Menyimpan keadaan satu proses dan memuat proses lain ke CPU |
| Load average | Rata-rata jumlah proses berstatus R atau D dalam 1, 5, 15 menit |
| fork / exec | Menyalin proses / mengganti isi proses dengan program lain |
| Zombie | Proses yang sudah selesai tetapi kode keluarnya belum dibaca induk |
| Thread (LWP) | Jalur eksekusi dalam proses; berbagi memori dengan thread lain di proses yang sama |
| Konkuren / paralel | Berlangsung dalam rentang waktu yang sama / benar-benar bersamaan di CPU berbeda |
| Daemon | Proses latar belakang tanpa terminal, biasanya dikelola sebagai layanan systemd |
| Sinyal (*signal*) | Pesan singkat ke proses: TERM, KILL, STOP, CONT, HUP, INT |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

- R2 OSTEP (gratis), bab 4 *The Abstraction: The Process* dan bab 5 *Interlude: Process API* (wajib; bagian kode C boleh dilewati).
- R2 OSTEP, bab 26 *Concurrency: An Introduction*, bagian awal tentang thread (wajib).
- R6 Shotts, *The Linux Command Line* (gratis), bab 10 "Processes": `ps`, `top`, job control, sinyal (wajib).
- R3 Ubuntu Server documentation: bagian tentang layanan dan systemd (pendalaman).
- R4 Silberschatz dkk., bab 3 "Processes" dan bab 4 "Threads & Concurrency" (pendalaman).
- R1 Tomsho, bagian tentang proses dan thread pada SO (pendalaman, sudut pandang praktik TI).

</details>


<div class="kode-selesai" data-week="5"></div>

## Di kelas

<details class="sub kelas" markdown="1">
<summary>LK4: Proses dan thread aplikasi bisnis</summary>

<span class="lbl kind">Aktivitas kelas</span> Memetakan proses dan thread yang melayani aplikasi kasus.

1. Di server kelas, lihat layanan DBMS dan web: `ps -eLf | grep -E 'mysql|mariadb|postgres|nginx|apache'` (kolom LWP dan NLWP = thread).
2. Lihat hubungan induk-anak: `pstree -p`. Pantau thread aktif: `top -H` lalu tekan `q`.
3. Kirim sinyal ke proses latihan milik Anda: `sleep 600 &`, lalu `kill -STOP`, `kill -CONT`, `kill -TERM` dan amati statusnya dengan `ps -o pid,stat,cmd`.
4. Tentukan untuk kasus Anda: proses mana yang melayani pelanggan langsung dan mana yang bekerja di belakang layar.

**Hasilnya:** Peta proses/thread aplikasi kasus + keluaran yang mendukung.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](../tugas/afl-2.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan
