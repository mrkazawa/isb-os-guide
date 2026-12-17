# Minggu 9 · RAM, swap, dan kenapa server tiba-tiba lambat

<span class="lbl wk">Mg 9</span> <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen memori dan sistem berkas (memori virtual, kapasitas, organisasi dan proteksi data) pada sistem informasi kasus bisnisnya dengan alat pemantauan Linux dan sumber terverifikasi, hingga menghasilkan rekomendasi kapasitas dan hak akses yang teruji.">CPMK-1.3</span> [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](../tugas/afl-3.md)

<div class="hook" markdown="1">
Setiap akhir bulan, server Toko Bangunan Sinar Jaya tiba-tiba lambat padahal CPU santai. Kasir menunggu beberapa detik setiap kali menekan "Bayar", dan antrean pelanggan memanjang sampai pintu. Teknisi langganan berkata, "RAM-nya kurang, jadi swap. Tambah RAM saja, Bu." Pemilik ragu: apa itu swap, dan bagaimana tahu teknisi itu benar sebelum mengeluarkan uang? Bab ini mengajari Anda membaca tanda-tandanya sendiri, dari angka di layar server sampai keputusan untuk pemilik usaha.
</div>

<div class="tw" style="--c1:30.2%;--c2:44.8%;--c3:25.0%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 9.1–9.7, jalankan simulatornya dan selesaikan 19 misi.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 9<br>• Praktik di server kelas (LK6): free, vmstat, /proc/meminfo saat aplikasi diberi beban<br>• Cek AI: menguji jawaban AI tentang kolom available dengan man free | Tidak ada tugas baru: data memori dan log verifikasi AI dari kelas menjadi bagian 1 dan 5 AFL-3 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menjelaskan hierarki memori (register, cache, RAM, SSD, HDD) dan akibat perbedaan kecepatannya bagi layanan bisnis.
- Menjelaskan cara memori virtual dan paging memberi setiap proses ruang alamatnya sendiri.
- Menghitung nomor page, offset dan alamat fisik dari sebuah alamat virtual.
- Membedakan page fault, swap dan OOM, serta mengenali tandanya di log dan keluaran perintah.
- Membaca keluaran `free`, `vmstat`, `/proc/meminfo` dan `ps` untuk menilai apakah RAM server cukup, dan memverifikasi jawaban AI tentang memori dengan man page.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Misi terbuka berurutan; jawaban salah membuka petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">9.1</span> Hierarki memori: cepat, mahal, dan kecil <span class="sub-progres"></span></summary>

Setiap transaksi kasir melibatkan data yang berpindah-pindah: dari disk ke RAM, dari RAM ke CPU, lalu kembali lagi. Masalahnya, tidak ada satu jenis penyimpanan yang sekaligus cepat, besar, murah, dan tahan mati listrik. Karena itu komputer memakai beberapa tingkat penyimpanan yang disebut **hierarki memori** (*memory hierarchy*). Semakin dekat ke CPU, semakin cepat, semakin kecil, dan semakin mahal per gigabyte.

| Tingkat | Waktu akses (orde besaran) | Kapasitas umum | Hilang saat listrik padam? |
|---|---|---|---|
| Register CPU | kurang dari 1 ns | puluhan nilai | Ya |
| Cache CPU (L1, L2, L3) | 1–20 ns | KB sampai puluhan MB | Ya |
| RAM (memori utama) | sekitar 100 ns | 4–64 GB di server kecil | Ya |
| SSD (NVMe/SATA) | puluhan sampai ratusan µs | ratusan GB sampai beberapa TB | Tidak |
| HDD (piringan berputar) | 5–10 ms | beberapa TB | Tidak |

Satuan waktunya perlu dibaca dengan teliti: 1 ms (milidetik) = 1.000 µs (mikrodetik) = 1.000.000 ns (nanodetik). Selisih antartingkat bukan dua atau tiga kali, melainkan ratusan sampai ratusan ribu kali. Jika satu akses RAM (100 ns) dibayangkan sebagai **1 detik**, maka membaca SSD (sekitar 100 µs) setara dengan menunggu sekitar 17 menit, dan membaca HDD (10 ms) setara dengan menunggu lebih dari satu hari.

Analogi tokonya begini. Register dan cache adalah barang di tangan kasir. RAM adalah rak di belakang meja kasir. SSD adalah gudang di belakang toko. HDD adalah gudang di kota lain. Kasir yang harus ke gudang untuk setiap barang akan membuat antrean panjang, sebagus apa pun kasirnya. Itulah yang terjadi ketika data yang dibutuhkan aplikasi tidak muat di RAM.

### Mengapa ini urusan bisnis

Ada dua konsekuensi yang langsung terasa oleh usaha. Pertama, **RAM bersifat *volatile***: isinya hilang ketika listrik padam. Transaksi yang baru ada di RAM dan belum ditulis ke disk ikut hilang. Itulah sebabnya database seperti MariaDB menulis log transaksi ke disk sebelum mengatakan "tersimpan", dan itulah sebabnya UPS penting untuk server toko. Kedua, **kekurangan RAM membuat SO memakai disk sebagai perpanjangan RAM**, dan karena disk ribuan kali lebih lambat, layanan menjadi lambat walaupun CPU menganggur. Gejala di cerita pembuka bab ini persis seperti itu.

Harga juga mengikuti hierarki ini. Per gigabyte, RAM jauh lebih mahal daripada SSD, dan SSD lebih mahal daripada HDD. Keputusan kapasitas karenanya selalu berupa tawar-menawar: menambah RAM mahal tetapi mempercepat, menambah disk murah tetapi tidak menolong kecepatan. Periksa harga terkini di situs penjual resmi saat membuat rekomendasi; jangan memakai angka dari ingatan atau dari jawaban AI.

### Di Linux

Anda bisa melihat ukuran cache CPU dan jenis disk di server:

```bash
lscpu | grep -E 'L1d|L2|L3'
lsblk -d -o NAME,ROTA,SIZE,TYPE
```

```text
L1d:                    192 KiB (4 instances)
L2:                     5 MiB (4 instances)
L3:                     12 MiB (1 instance)
NAME ROTA  SIZE TYPE
sda     0   40G disk
sdb     1  200G disk
```

Kolom `ROTA` (*rotational*) bernilai 1 untuk disk berputar (HDD) dan 0 untuk SSD. Di mesin virtual nilai ini kadang tidak akurat, karena yang dilihat VM adalah disk virtual buatan hypervisor. Perhatikan juga bahwa cache L3 server ini hanya 12 MiB, sementara database toko bisa berukuran puluhan GB: sebagian besar data memang harus tinggal di RAM atau disk.

<div class="misi" data-id="mg09-1" data-dec="0" data-h="1692573508" markdown="1">

Akses RAM sekitar 100 ns dan akses HDD sekitar 10 ms. Berapa **kali** lebih lambat HDD dibanding RAM?

<div class="petunjuk" markdown="1">Samakan satuannya dulu: 10 ms = 10 × 1.000.000 ns. Lalu bagi dengan 100 ns.</div>

</div>

<div class="misi" data-id="mg09-2" data-pilihan="Transaksi yang sudah ditulis ke SSD|Transaksi yang baru ada di RAM dan belum ditulis ke disk|Berkas laporan bulan lalu di HDD" data-h="3488951654" markdown="1">

Listrik toko padam tiba-tiba dan server tidak memakai UPS. Data mana yang **paling mungkin hilang**?

<div class="petunjuk" markdown="1">Tingkat mana di hierarki yang isinya hilang ketika listrik padam?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">9.2</span> Ruang alamat dan memori virtual <span class="sub-progres"></span></summary>

Server Sinar Jaya menjalankan banyak program bersamaan: MariaDB, aplikasi POS, server web, laporan harian, sinkronisasi stok. Semuanya membutuhkan RAM, dan RAM-nya hanya satu. SO harus menjamin tiga hal: setiap proses mendapat memori, satu proses tidak bisa membaca atau merusak memori proses lain, dan program tidak perlu tahu di bagian RAM mana ia ditempatkan.

Jawabannya adalah **memori virtual** (*virtual memory*). Setiap proses diberi **ruang alamat** (*address space*) sendiri: deretan alamat yang dimulai dari 0 sampai batas tertentu, seolah-olah seluruh memori miliknya. Alamat yang dipakai program disebut **alamat virtual**. Alamat sebenarnya di keping RAM disebut **alamat fisik**. Perangkat keras khusus di CPU, **MMU** (*memory management unit*), menerjemahkan alamat virtual ke alamat fisik pada setiap akses, memakai tabel yang disiapkan SO.

### Isi ruang alamat sebuah proses

| Bagian | Isi | Contoh pada aplikasi POS |
|---|---|---|
| Kode (*text*) | Instruksi program | Fungsi hitung total, cetak struk |
| Data | Variabel global | Tarif pajak, nama toko |
| *Heap* | Memori yang diminta saat berjalan | Daftar barang di keranjang, hasil query |
| *Stack* | Data sementara pemanggilan fungsi | Variabel di dalam fungsi hitung diskon |

*Heap* bisa membesar selama program berjalan. Program yang terus meminta memori tetapi tidak pernah mengembalikannya disebut mengalami **kebocoran memori** (*memory leak*). Pemakaiannya naik pelan-pelan dari hari ke hari sampai RAM habis. Kasus seperti ini akan Anda tangani di Modul 4.

### Mengapa memori virtual menguntungkan usaha

Pertama, **isolasi**. Jika proses laporan berisi bug dan mencoba menulis ke alamat yang bukan miliknya, MMU menolak dan SO menghentikan proses itu dengan pesan *segmentation fault*. Proses POS tetap berjalan; kasir tidak terganggu. Kedua, **keamanan**. Proses milik kasir tidak bisa mengintip memori proses database yang berisi data gaji. Ketiga, **fleksibilitas**. Total ruang alamat semua proses boleh melebihi RAM fisik, karena tidak semua bagian ruang alamat dipakai sekaligus. Bagian yang jarang dipakai bisa disimpan sementara di disk.

Keuntungan ketiga itulah yang sering disalahpahami. "Proses ini memakai 1,8 GB" bisa berarti ruang alamatnya 1,8 GB, padahal yang benar-benar menempati RAM jauh lebih kecil.

### Di Linux: VSZ dan RSS

Perintah `ps` menampilkan dua ukuran memori untuk setiap proses:

```bash
ps -o pid,vsz,rss,cmd -p 902,1312
```

```text
    PID    VSZ   RSS CMD
    902 1834512 612340 /usr/sbin/mariadbd
   1312 1092800 248116 /opt/sinarjaya/pos --port 8080
```

**VSZ** (*virtual size*) adalah ukuran ruang alamat virtual dalam KiB: semua yang sudah dipesan proses, termasuk yang belum pernah dipakai. **RSS** (*resident set size*) adalah bagian yang benar-benar sedang berada di RAM, juga dalam KiB. Untuk perencanaan RAM, yang relevan adalah RSS. MariaDB di atas memesan sekitar 1,75 GiB ruang alamat, tetapi hanya sekitar 598 MiB yang menempati RAM.

RSS pun bukan angka yang bisa dijumlahkan begitu saja. Pustaka bersama (*shared library*) seperti pustaka C dipakai oleh banyak proses tetapi hanya ada satu salinan di RAM, sehingga ikut dihitung di RSS setiap proses. Jumlah RSS semua proses biasanya sedikit lebih besar daripada pemakaian RAM sebenarnya. Untuk perkiraan kasar di laporan, RSS proses-proses utama sudah memadai.

<div class="misi" data-id="mg09-3" data-pilihan="VSZ, karena mencakup seluruh ruang alamat|RSS, karena menunjukkan bagian yang benar-benar ada di RAM|Jumlah VSZ dan RSS" data-h="3956123471" markdown="1">

Anda ingin tahu berapa RAM yang benar-benar dipakai MariaDB untuk laporan kapasitas. Kolom `ps` mana yang dipakai?

<div class="petunjuk" markdown="1">Satu kolom menghitung semua yang dipesan, satu lagi menghitung yang sedang menempati RAM.</div>

</div>

<div class="misi" data-id="mg09-4" data-dec="0" data-h="702376595" markdown="1">

Dari keluaran `ps` di atas, berapa **MiB** RSS proses POS (PID 1312)? Bulatkan ke bilangan bulat.

<div class="petunjuk" markdown="1">RSS ditulis dalam KiB. 1 MiB = 1024 KiB, jadi bagi 248116 dengan 1024.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">9.3</span> Paging: page, frame, dan page table <span class="sub-progres"></span></summary>

Bagaimana MMU menerjemahkan alamat? Menerjemahkan setiap byte satu per satu terlalu mahal. Linux dan hampir semua SO modern memakai **paging**: ruang alamat virtual dipotong menjadi potongan berukuran sama yang disebut **page**, dan RAM fisik dipotong menjadi potongan berukuran sama yang disebut **frame**. Ukuran page dan frame sama, di server x86-64 biasanya 4 KB (4096 byte). SO cukup mencatat, untuk setiap page, di frame mana page itu berada. Catatan itu adalah **page table**, dan setiap proses punya page table sendiri.

Dengan paging, page-page milik satu proses tidak perlu berurutan di RAM. Page 0 boleh ada di frame 5, page 1 di frame 2. RAM bisa diisi penuh tanpa sisa celah, dan memindahkan satu page ke disk atau kembali ke RAM cukup dilakukan dengan mengubah satu baris page table.

### Rumus terjemahan alamat

Sebuah alamat virtual dibaca sebagai dua bagian: nomor page dan posisi di dalam page itu (**offset**).

- nomor page = alamat ÷ ukuran page, dibulatkan ke bawah;
- offset = sisa pembagian itu;
- alamat fisik = nomor frame × ukuran page + offset.

Offset tidak berubah ketika diterjemahkan; yang diganti hanya nomor page menjadi nomor frame. Itulah yang membuat terjemahan bisa dikerjakan perangkat keras dengan sangat cepat.

### Contoh terhitung

Proses POS mengakses alamat virtual **9000**, ukuran page 4096 byte. Page table proses itu: page 0 → frame 5, page 1 → frame 2, page 2 → frame 7, page 3 → di swap, page 4 → frame 0, dan seterusnya.

| Langkah | Hitungan | Hasil |
|---|---|---|
| Nomor page | 9000 ÷ 4096 = 2,19 → dibulatkan ke bawah | page 2 |
| Offset | 9000 − 2 × 4096 = 9000 − 8192 | 808 |
| Cari di page table | page 2 → frame 7 | frame 7 |
| Alamat fisik | 7 × 4096 + 808 = 28672 + 808 | 29480 |

Jika page yang dicari bertanda "di swap", terjemahan tidak bisa langsung selesai. Itulah **page fault**, topik subbab berikutnya. Jika nomor page lebih besar daripada isi page table (alamat di luar ruang alamat proses), MMU menolak dan proses dihentikan dengan *segmentation fault*.

Karena setiap akses memori butuh terjemahan, CPU menyimpan terjemahan yang baru dipakai di cache kecil bernama **TLB** (*translation lookaside buffer*). Anda tidak perlu mengatur TLB; cukup tahu bahwa ia membuat paging tidak memperlambat setiap akses.

### Di Linux

Ukuran page bisa dicek dengan:

```bash
getconf PAGESIZE
```

```text
4096
```

Coba simulator di bawah. Mulailah dengan alamat 9000 dan cocokkan hasilnya dengan tabel di atas, lalu coba alamat yang page-nya ada di swap dan alamat di luar ruang alamat.

<div class="w" data-widget="paging"></div>

<div class="misi" data-id="mg09-5" data-dec="0" data-h="923577301" markdown="1">

Ukuran page 4 KB. Alamat virtual **9000** ada di page nomor berapa?

<div class="petunjuk" markdown="1">9000 ÷ 4096, dibulatkan ke bawah.</div>

</div>

<div class="misi" data-id="mg09-6" data-dec="0" data-h="1117289944" markdown="1">

Alamat virtual 9000 menjadi alamat fisik berapa?

<div class="petunjuk" markdown="1">Lihat frame untuk page itu di page table, lalu frame × 4096 + offset.</div>

</div>

<div class="misi" data-id="mg09-7" data-goal="pg-fault" markdown="1">

Terjemahkan alamat yang page-nya ada di **swap** sehingga terjadi page fault.

</div>

<div class="misi" data-id="mg09-8" data-dec="0" data-h="1716920312" markdown="1">

Tekan **Reset** di simulator, lalu terjemahkan alamat **13000** (4 KB). Setelah page fault diselesaikan, alamat fisiknya berapa?

<div class="petunjuk" markdown="1">Page 3 ada di swap. SO memuatnya ke frame kosong terkecil, lalu hitung frame × 4096 + offset.</div>

</div>

<div class="misi" data-id="mg09-9" data-goal="pg-segv" markdown="1">

Coba alamat di **luar** ruang alamat proses. Apa yang terjadi?

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">9.4</span> Page fault, swap, dan OOM <span class="sub-progres"></span></summary>

**Page fault** terjadi ketika proses mengakses page yang tidak sedang berada di RAM. MMU menghentikan sebentar proses itu dan menyerahkan kendali ke SO. SO lalu mencari frame kosong, memuat page dari disk ke frame itu, memperbarui page table, dan menjalankan ulang instruksi yang tadi gagal. Proses tidak tahu apa-apa; ia hanya merasakan bahwa satu akses memori tadi sangat lama.

Ada dua jenis page fault. Page fault **ringan** (*minor*) terjadi ketika page sebenarnya sudah ada di RAM, misalnya bagian pustaka yang sedang dipakai proses lain, sehingga SO cukup memperbarui page table. Ini murah. Page fault **berat** (*major*) terjadi ketika page harus dibaca dari disk. Inilah yang mahal, karena melibatkan tingkat hierarki yang ribuan kali lebih lambat.

### Swap

Ketika RAM hampir penuh dan sebuah proses membutuhkan frame, SO memilih page yang jarang dipakai, menyalinnya ke area khusus di disk yang disebut **swap**, lalu memakai frame itu untuk kebutuhan baru. Memindahkan page ke swap disebut *swap out*; mengembalikannya ke RAM disebut *swap in*. Cara SO memilih page yang dikeluarkan adalah topik bab 10.

Swap adalah jaring pengaman, bukan RAM tambahan. Sedikit swap terpakai untuk page yang memang jarang disentuh (misalnya bagian program yang hanya dipakai saat mulai) tidak masalah. Yang berbahaya adalah **swap in dan swap out yang terus-menerus**: page dikeluarkan, sebentar kemudian dibutuhkan lagi, dikeluarkan lagi. Pada keadaan ini server sibuk memindahkan page, CPU banyak menunggu disk, dan kasir menunggu lama untuk setiap transaksi.

### Seberapa mahal page fault?

Misalkan akses RAM 100 ns dan satu page fault berat butuh 10 ms. Jika 1 dari 1.000 akses memori menghasilkan page fault, rata-rata waktu akses adalah:

0,999 × 100 ns + 0,001 × 10.000.000 ns = 99,9 + 10.000 = 10.099,9 ns.

Hanya 0,1% akses yang gagal, tetapi rata-ratanya menjadi sekitar 100 kali lebih lambat. Itulah sebabnya angka swap kecil di layar tidak boleh diremehkan jika terjadi terus-menerus.

### OOM: ketika RAM dan swap habis

Jika RAM dan swap sama-sama habis, kernel tidak punya tempat lagi. Linux lalu menjalankan **OOM killer** (*out of memory killer*): kernel memilih satu proses, biasanya yang memakai memori paling besar, dan menghentikannya secara paksa agar sistem tetap hidup. Bagi usaha, ini bisa berarti aplikasi POS atau database mati di tengah jam sibuk, dan transaksi yang sedang berjalan gagal. Jejaknya tercatat di log kernel:

```bash
journalctl -k -g "out of memory"
```

```text
Dec 16 17:42:09 kasir-srv kernel: Out of memory: Killed process 1312 (pos) total-vm:2215936kB, anon-rss:1203340kB, file-rss:1024kB, shmem-rss:0kB, UID:998 pgtables:2600kB oom_score_adj:0
```

Ruang swap di server bisa dilihat dengan:

```bash
swapon --show
```

```text
NAME      TYPE SIZE USED PRIO
/swap.img file   2G   0B   -2
```

Ubuntu Server memakai berkas `/swap.img` sebagai swap secara bawaan. `USED` 0B berarti saat ini tidak ada page yang dipindah ke disk.

### Bagaimana kekurangan memori terlihat oleh usaha

| Tahap | Yang terjadi di server | Yang dirasakan usaha |
|---|---|---|
| RAM cukup | Cache besar, swap tidak bergerak | Transaksi cepat |
| RAM mulai sempit | Cache mengecil, sesekali swap out | Laporan sedikit lebih lambat |
| RAM kurang | Swap in dan out terus-menerus | Kasir menunggu, antrean panjang |
| RAM dan swap habis | OOM killer menghentikan proses | Aplikasi mati, transaksi gagal |

Klinik dengan aplikasi rekam medis atau kafe dengan pesanan online mengalami pola yang sama: tahap ketiga biasanya muncul pada jam tersibuk (pendaftaran pasien pagi, jam makan siang). Untuk kasus Anda sendiri, catat kapan jam sibuknya, karena di jam itulah pengukuran memori paling berarti.

<div class="misi" data-id="mg09-10" data-dec="0" data-h="1748227631" markdown="1">

Akses RAM 100 ns, page fault berat 10 ms, dan 1 dari 1.000 akses menghasilkan page fault. Rata-rata waktu akses kira-kira berapa **kali** lebih lambat dibanding tanpa page fault? Bulatkan.

<div class="petunjuk" markdown="1">Rata-rata = 0,999 × 100 + 0,001 × 10.000.000 ns. Bagi hasilnya dengan 100 ns.</div>

</div>

<div class="misi" data-id="mg09-11" data-pilihan="CPU server terlalu lambat|RAM dan swap habis, kernel menghentikan proses POS|Disk penuh sehingga POS tidak bisa menulis" data-h="294427524" markdown="1">

Pemilik melapor aplikasi kasir mendadak tertutup pukul 17.42. Di log kernel ada baris `Out of memory: Killed process 1312 (pos)`. Apa penjelasan yang tepat?

<div class="petunjuk" markdown="1">Siapa yang menulis pesan itu dan dalam kondisi apa ia bertindak?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">9.5</span> Membaca pemakaian memori di Linux <span class="sub-progres"></span></summary>

Empat alat dipakai di aktivitas kelas minggu ini: `free`, `/proc/meminfo`, `vmstat`, dan `ps`. Keempatnya membaca sumber yang sama di kernel, hanya menyajikannya dengan cara berbeda.

### free: jangan tertipu kolom free

```bash
free -m
```

```text
               total        used        free      shared  buff/cache   available
Mem:            3936        1474         812          24        1914        2462
Swap:           2047           0        2047
```

Opsi `-m` menampilkan angka dalam MiB; `-h` memilih satuan yang mudah dibaca. Kolom yang penting:

| Kolom | Arti | Cara membacanya |
|---|---|---|
| `total` | RAM yang bisa dipakai SO | Kapasitas terpasang dikurangi bagian untuk kernel |
| `free` | RAM yang sama sekali tidak dipakai | Biasanya kecil, dan itu wajar |
| `buff/cache` | RAM yang dipakai untuk menyimpan salinan isi disk | Sebagian besar bisa dilepas jika aplikasi butuh |
| `available` | Perkiraan RAM yang bisa dipakai aplikasi baru tanpa swap | **Angka utama untuk menilai cukup atau tidak** |
| `used` | Di Ubuntu 24.04: total − available | Memori yang tidak bisa segera dilepas |
| Baris `Swap` | Total, terpakai, dan sisa swap | Terpakai besar dan terus naik berarti tanda bahaya |

Linux sengaja memakai RAM yang menganggur sebagai **cache** isi disk: berkas yang baru dibaca disimpan salinannya di RAM, sehingga pembacaan berikutnya secepat RAM. RAM yang menganggur adalah RAM yang terbuang. Karena itu `free` yang kecil bukan tanda kekurangan. Server di atas hanya punya 812 MiB `free`, tetapi 2462 MiB `available`, atau sekitar 63% dari total. Server ini sehat.

### /proc/meminfo: sumber aslinya

```bash
grep -E 'MemTotal|MemFree|MemAvailable|^Buffers|^Cached|SReclaimable|SwapTotal|SwapFree' /proc/meminfo
```

```text
MemTotal:        4030464 kB
MemFree:          831488 kB
MemAvailable:    2521088 kB
Buffers:           98304 kB
Cached:          1758208 kB
SwapTotal:       2096128 kB
SwapFree:        2096128 kB
SReclaimable:     103424 kB
```

`free` mengambil angkanya dari sini. Misalnya `available` = MemAvailable ÷ 1024 = 2521088 ÷ 1024 = 2462 MiB, dan `buff/cache` = Buffers + Cached + SReclaimable = 1959936 kB = 1914 MiB. Satuan "kB" di berkas ini sebenarnya berarti KiB (1024 byte).

### vmstat: memori yang bergerak

`free` adalah foto sesaat. `vmstat` menunjukkan gerakan, satu baris per interval:

```bash
vmstat 1 5
```

Perintah ini mencetak lima baris, satu per detik. Baris pertama berisi rata-rata sejak server menyala, jadi bacalah baris kedua dan seterusnya. Kolom yang paling penting untuk memori adalah `si` dan `so`: banyaknya data (KiB per detik) yang dibaca dari swap ke RAM dan ditulis dari RAM ke swap. Nilai 0 berarti swap diam. Nilai ratusan atau ribuan yang muncul terus di setiap baris berarti server sedang kekurangan RAM. Kolom pendukungnya: `wa` (persentase waktu CPU menunggu disk) naik, `us` turun, dan `b` (proses yang tertahan menunggu I/O) lebih dari 0. Di Ubuntu 24.04 `vmstat` juga punya kolom `gu` (waktu untuk mesin virtual tamu) di ujung kanan; untuk server toko nilainya 0.

### ps: siapa pemakai terbesar

```bash
ps -eo pid,rss,cmd --sort=-rss | head -5
```

```text
    PID   RSS CMD
    902 612340 /usr/sbin/mariadbd
   1312 248116 /opt/sinarjaya/pos --port 8080
   2280 131072 python3 laporan_harian.py
   2417  84220 /opt/sinarjaya/sinkron-stok
```

Urutan `--sort=-rss` (tanda minus berarti dari besar ke kecil) langsung menunjukkan proses mana yang perlu diperhatikan. Jika satu proses terus naik dari hari ke hari padahal bebannya sama, curigai kebocoran memori.

### Coba: pembaca keluaran

Simulator berikut menampilkan `free -m` dan `vmstat` untuk skenario normal dan beban berat. Klik setiap judul kolom untuk membaca artinya, lalu bandingkan kedua skenario. Satu catatan: simulator ini menghitung `used` dengan rumus lama (total − free − buff/cache), seperti `free` di Ubuntu 22.04. Di server kelas Ubuntu 24.04, `used` = total − available, sehingga angkanya berbeda. Kolom lain sama. Perbedaan seperti ini dibahas di subbab berikutnya.

<div class="w" data-widget="meminfo"></div>

<div class="misi" data-id="mg09-12" data-goal="mem-explored" markdown="1">

Buka penjelasan paling sedikit **enam** kolom berbeda.

</div>

<div class="misi" data-id="mg09-13" data-dec="0" data-h="1966483773" markdown="1">

Pada skenario **beban berat**, berapa MiB memori yang masih tersedia untuk aplikasi baru tanpa swap?

<div class="petunjuk" markdown="1">Kolom mana yang memperkirakan memori untuk aplikasi baru tanpa swap? Bukan kolom free.</div>

</div>

<div class="misi" data-id="mg09-14" data-pilihan="us dan sy|si dan so|in dan cs" data-h="1731512020" markdown="1">

Kolom `vmstat` mana yang menunjukkan data sedang dipindah dari dan ke swap?

<div class="petunjuk" markdown="1">Nama kedua kolom itu adalah singkatan swap in dan swap out.</div>

</div>

<div class="misi" data-id="mg09-15" data-dec="0" data-h="3115272329" markdown="1">

Pada keluaran `ps --sort=-rss` di atas, berapa **MiB** RAM yang ditempati `mariadbd`? Bulatkan ke bilangan bulat.

<div class="petunjuk" markdown="1">Kolom RSS dalam KiB. Bagi dengan 1024.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">9.6</span> Dari angka ke keputusan: apakah RAM perlu ditambah? <span class="sub-progres"></span></summary>

Di aktivitas kelas (LK6) Anda mengukur server dua kali: saat tenang dan saat aplikasi diberi beban oleh skrip dosen. Angka mentah belum berguna bagi pemilik usaha. Yang ia butuhkan adalah jawaban: cukup atau tidak, kapan mulai kurang, apa akibatnya bagi pelanggan, dan berapa biaya tiap pilihan. Subbab ini menunjukkan cara mengubah angka menjadi jawaban itu.

### Tabel sebelum dan sesudah beban

Bandingkan selalu kondisi yang sama dengan satuan yang sama. Contoh dari server Sinar Jaya (angka dari skenario simulator di atas):

| Indikator | Sumber | Kondisi tenang | Saat beban | Tafsiran |
|---|---|---|---|---|
| available | `free -m` | 2462 MiB (62,6% dari 3936) | 118 MiB (3,0%) | Hampir tidak ada ruang untuk aplikasi |
| Swap terpakai | `free -m` | 0 MiB | 1290 MiB (63,0% dari 2047) | Page aplikasi sudah dipindah ke disk |
| si / so | `vmstat 1 5` | 0 / 0 | 1840 / 2610 KiB/s | Swap bergerak terus: tanda RAM kurang |
| wa | `vmstat 1 5` | 1% | 35% | CPU banyak menunggu disk |
| Proses terbesar | `ps --sort=-rss` | mariadbd | mariadbd, laporan | Siapa yang menekan memori |

Patokan praktis yang dipakai di kelas ini: RAM dianggap **cukup** jika `available` minimal sekitar 20% dari total dan swap hampir tidak bergerak (`si`/`so` 0 atau sesekali). RAM dianggap **kurang** jika `available` di bawah 10% dan `si`/`so` tidak nol di hampir setiap baris. Ini patokan kerja, bukan aturan resmi; yang menentukan tetap dampak pada layanan, misalnya waktu respons kasir.

### Menulis tafsiran

Tafsiran yang baik menyebut angka, mekanismenya, dan akibat bisnisnya dalam beberapa kalimat. Contoh: "Saat laporan harian berjalan bersamaan dengan jam sibuk kasir, `available` turun dari 62,6% ke 3,0% dan swap bergerak 1840–2610 KiB/s setiap detik. Artinya page aplikasi POS terus dipindah ke disk dan diambil lagi, sehingga setiap transaksi menunggu disk (`wa` 35%). Pelanggan merasakannya sebagai kasir yang lambat pada pukul 17.00–18.00." Bandingkan dengan tafsiran lemah: "RAM penuh, perlu ditambah." Yang kedua tidak bisa diperiksa dan tidak membantu pemilik memilih.

### Pilihan untuk pemilik usaha

| Pilihan | Kapan tepat | Sifat biaya |
|---|---|---|
| Menambah RAM fisik | Kekurangan terjadi di jam sibuk biasa, bukan karena satu pekerjaan | Biaya modal sekali, server perlu dimatikan sebentar |
| Memindahkan pekerjaan berat ke luar jam sibuk | Kekurangan hanya muncul saat laporan atau backup berjalan | Hampir tanpa biaya, perlu perubahan jadwal |
| Membatasi memori satu layanan | Satu proses rakus atau bocor | Tanpa biaya, perlu diuji (Modul 4) |
| Menaikkan ukuran VM di cloud | Server berjalan di layanan cloud | Biaya bulanan naik |

Untuk kriteria Analisis kapasitas, jenjang A meminta dampak kekurangan pada layanan bisnis dan pilihan biayanya. Tabel seperti ini, diisi dengan angka kasus Anda sendiri, adalah bentuk yang diharapkan. Distributor makanan yang sibuk saat sales memasukkan pesanan pagi, atau bimbingan belajar yang sibuk saat siswa mengunggah tugas malam hari, akan punya jam sibuk dan pilihan yang berbeda dari Sinar Jaya.

<div class="misi" data-id="mg09-16" data-dec="1" data-h="3242306012" markdown="1">

Saat beban, `available` 118 MiB dari total 3936 MiB. Berapa **persen**? Tulis dengan satu angka desimal.

<div class="petunjuk" markdown="1">118 ÷ 3936 × 100.</div>

</div>

<div class="misi" data-id="mg09-17" data-pilihan="Segera membeli RAM dua kali lipat|Memindahkan laporan harian ke setelah toko tutup, lalu mengukur ulang|Mematikan swap agar server tidak memakai disk" data-h="3117663550" markdown="1">

Pengukuran menunjukkan RAM hanya kurang ketika `laporan_harian.py` berjalan pukul 17.00, bersamaan dengan jam sibuk kasir. Di luar itu `available` di atas 50%. Rekomendasi pertama yang paling masuk akal?

<div class="petunjuk" markdown="1">Kekurangan hanya muncul pada satu kejadian terjadwal. Pilihan mana yang menyelesaikannya dengan biaya paling kecil, dan bagaimana membuktikannya?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">9.7</span> Cek AI: memverifikasi jawaban tentang memori <span class="sub-progres"></span></summary>

Asisten AI dan forum internet sangat membantu untuk memahami keluaran perintah, tetapi jawabannya tidak selalu benar untuk versi sistem Anda. Di AFL-3, 20% nilai (kriteria Literasi digital) diberikan untuk kebiasaan ini: setiap jawaban AI atau sumber internet yang Anda pakai diuji dengan sumber resmi dan dengan hasil perintah di server, lalu dicatat.

### Tiga sumber pembanding

| Sumber | Contoh | Kekuatan |
|---|---|---|
| Man page di server | `man free`, `man vmstat`, `man 5 proc` | Sesuai versi program yang benar-benar terpasang |
| Dokumentasi resmi | Ubuntu Server documentation, dokumentasi kernel | Ditulis pembuat sistem, diperbarui per rilis |
| Hasil perintah | `free -m`, isi `/proc/meminfo` | Bukti langsung; bisa dihitung ulang |

Versi itu penting. Cek dengan `free -V`. Di Ubuntu 24.04 hasilnya `free from procps-ng 4.0.4`.

### Contoh: klaim yang terdengar benar

Banyak tutorial lama dan jawaban AI menyatakan, "Di keluaran `free`, used + free + buff/cache selalu sama dengan total." Ujilah dengan angka server Sinar Jaya di atas: 1474 + 812 + 1914 = 4200, padahal total 3936. Klaim itu tidak cocok. Penjelasan kolom *used* di `man free` versi 4.0.4 menyebutkan bahwa `used` dihitung sebagai total − available: 3936 − 2462 = 1474. Cocok. Klaim tadi benar untuk versi `free` yang lebih lama (misalnya di Ubuntu 22.04), dan itulah rumus yang dipakai simulator di subbab sebelumnya. Jadi statusnya **kurang tepat**: benar untuk versi lama, salah untuk server Anda.

Contoh kedua lebih berbahaya. Pertanyaan "bagaimana mengosongkan RAM Linux?" sering dijawab dengan saran menjalankan perintah pembuang cache (`echo 3 > /proc/sys/vm/drop_caches`) secara berkala. Setelah subbab sebelumnya Anda tahu cache adalah RAM yang bisa dilepas kapan saja, dan membuangnya hanya membuat pembacaan berikutnya lambat karena harus ke disk lagi. Angka `free` memang naik, tetapi masalah sebenarnya (proses yang memakai terlalu banyak memori) tidak tersentuh. Jawaban seperti ini dicatat sebagai **salah untuk tujuan itu**.

### Format log verifikasi

| Tanggal | Pertanyaan | Inti jawaban AI | Pembanding | Hasil uji | Status | Yang saya pakai |
|---|---|---|---|---|---|---|
| 9 Des | Arti kolom available? | Memori yang bisa dipakai aplikasi baru | `man free`, `free -m` | Definisi sama dengan man page | Benar | Definisi dari man page |
| 9 Des | Rumus used? | used + free + buff/cache = total | `man free`, `free -m` | 1474 + 812 + 1914 ≠ 3936 | Kurang tepat | Rumus man page 4.0.4 |

Kolom terakhir penting: yang Anda kutip di laporan adalah sumber resmi, bukan jawaban AI. Log ini menjadi bagian 5 AFL-3. Entri yang paling bernilai adalah entri yang menemukan kesalahan dan menjelaskan cara menemukannya, karena itulah pembeda jenjang A pada kriteria Literasi digital.

<div class="misi" data-id="mg09-18" data-dec="0" data-h="3152203159" markdown="1">

Pada keluaran `free -m` Sinar Jaya, sebuah jawaban AI menyatakan available = free + buff/cache. Hitung free + buff/cache, lalu kurangi dengan nilai available yang sebenarnya. Berapa MiB selisihnya?

<div class="petunjuk" markdown="1">812 + 1914, lalu dikurangi 2462. Selisih ini ada karena tidak semua cache bisa dilepas.</div>

</div>

<div class="misi" data-id="mg09-19" data-pilihan="Benar, karena RAM free bertambah setelah perintah dijalankan|Salah untuk tujuan itu: cache bisa dilepas sendiri, membuangnya justru memperlambat|Kurang tepat, cukup dijalankan sebulan sekali" data-h="291121417" markdown="1">

AI menyarankan menjadwalkan perintah pembuang cache setiap jam agar server kasir "lebih lega". Status apa yang Anda tulis di log verifikasi?

<div class="petunjuk" markdown="1">Ingat arti buff/cache dan available. Apa yang terjadi pada pembacaan berkas berikutnya setelah cache dibuang?</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Hierarki memori: register dan cache sangat cepat tetapi kecil, RAM cepat tetapi hilang saat listrik padam, SSD dan HDD besar dan permanen tetapi ribuan sampai ratusan ribu kali lebih lambat.
- Memori virtual memberi setiap proses ruang alamat sendiri. MMU menerjemahkan alamat virtual ke alamat fisik; proses terisolasi satu sama lain.
- VSZ adalah ukuran ruang alamat; RSS adalah bagian yang benar-benar di RAM. Perencanaan RAM memakai RSS.
- Paging memotong ruang alamat menjadi page dan RAM menjadi frame (4 KB). Page table mencatat page mana ada di frame mana. Alamat fisik = frame × ukuran page + offset.
- Page fault berat terjadi saat page harus dibaca dari disk. Sedikit page fault sudah cukup untuk memperlambat rata-rata akses puluhan kali.
- Swap adalah jaring pengaman. Swap in dan out yang terus-menerus (kolom `si`/`so` tidak nol) berarti RAM kurang. Jika RAM dan swap habis, OOM killer menghentikan proses.
- `free` kecil itu wajar; nilailah dari `available`. Di Ubuntu 24.04, `used` = total − available.
- Rekomendasi RAM ditarik dari tabel sebelum–sesudah beban: angka, mekanisme, akibat bagi pelanggan, lalu pilihan beserta sifat biayanya.
- Setiap jawaban AI tentang perintah Linux diuji dengan man page versi terpasang dan hasil perintah, lalu dicatat di log verifikasi.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Hierarki memori (*memory hierarchy*) | Susunan tingkat penyimpanan dari yang tercepat dan terkecil sampai yang terlambat dan terbesar |
| Memori virtual (*virtual memory*) | Teknik yang memberi setiap proses ruang alamat sendiri, diterjemahkan ke RAM fisik |
| Ruang alamat (*address space*) | Deretan alamat yang bisa dipakai satu proses |
| MMU | Perangkat keras di CPU yang menerjemahkan alamat virtual ke alamat fisik |
| Page / frame | Potongan ruang alamat virtual / potongan RAM fisik, berukuran sama |
| Page table | Tabel per proses yang mencatat frame tempat setiap page berada |
| Offset | Posisi di dalam satu page |
| TLB | Cache kecil di CPU untuk terjemahan alamat yang baru dipakai |
| Page fault | Akses ke page yang tidak ada di RAM; SO harus memuatnya |
| Swap | Area di disk untuk menampung page yang dikeluarkan dari RAM |
| OOM killer | Mekanisme kernel yang menghentikan proses ketika RAM dan swap habis |
| VSZ / RSS | Ukuran ruang alamat virtual / bagian proses yang ada di RAM |
| Cache halaman (*page cache*) | RAM yang menyimpan salinan isi disk dan bisa dilepas bila perlu |
| available | Perkiraan RAM yang bisa dipakai aplikasi baru tanpa swap |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

- **Wajib.** R2 OSTEP (gratis), bab 13 "The Abstraction: Address Spaces" dan bab 18 "Paging: Introduction": ruang alamat dan terjemahan alamat. Bagian kode C boleh dilewati.
- **Wajib.** R2 OSTEP, bab 21 "Beyond Physical Memory: Mechanisms": swap, page fault, dan apa yang terjadi ketika memori penuh.
- **Wajib.** Man page di server: `man free`, `man vmstat`, dan bagian `/proc/meminfo` di `man 5 proc`. Inilah sumber pembanding untuk log verifikasi.
- **Pendalaman.** R6 Shotts, *The Linux Command Line* (PDF gratis), bab 10 "Processes": membaca `ps` dan `top`.
- **Pendalaman.** R4 Silberschatz dkk., bab 9 "Main Memory" dan bab 10 "Virtual Memory".
- **Pendalaman.** R1 Tomsho, *Guide to Operating Systems*: bagian manajemen memori dan memori virtual dari sudut pandang praktik TI.
- **Pendalaman.** R5 Stallings: topik manajemen memori dan memori virtual.

</details>


<div class="kode-selesai" data-week="9"></div>

## Di kelas

<details class="sub kelas" markdown="1">
<summary>LK6: Memori saat aplikasi diberi beban</summary>

<span class="lbl kind">Aktivitas kelas</span> Membaca pemakaian memori dan tanda kekurangan memori.

1. Catat kondisi awal: `free -h`, `vmstat 1 5`, `grep -E 'MemTotal|MemAvailable|SwapTotal' /proc/meminfo`.
2. Jalankan `beban-memori.sh` (skrip dosen) dan ulangi pengamatan. Perhatikan kolom `si`/`so` di `vmstat`.
3. Lihat proses terbesar: `ps -eo pid,rss,cmd --sort=-rss | head`.

**Hasilnya:** Tabel sebelum–sesudah beban + tafsiran.

</details>

<details class="sub kelas" markdown="1">
<summary>Cek AI: Menguji jawaban AI tentang memori</summary>

<span class="lbl kind">Latihan literasi</span> Membiasakan memeriksa jawaban AI dengan sumber resmi dan hasil perintah.

1. Tanyakan ke AI: "Apa arti kolom available pada perintah free di Linux?"
2. Bandingkan jawabannya dengan `man free` dan keluaran `free -h` di server.
3. Catat di log: jawaban AI, sumber pembanding, benar/salah/kurang tepat, dan apa yang Anda pakai.

**Hasilnya:** Satu entri log verifikasi AI.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](../tugas/afl-3.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas
- <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Literasi digital
