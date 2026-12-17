# Minggu 10 · Berapa RAM dan disk yang dibutuhkan tahun depan?

<span class="lbl wk">Mg 10</span> <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen memori dan sistem berkas (memori virtual, kapasitas, organisasi dan proteksi data) pada sistem informasi kasus bisnisnya dengan alat pemantauan Linux dan sumber terverifikasi, hingga menghasilkan rekomendasi kapasitas dan hak akses yang teruji.">CPMK-1.3</span> [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](../tugas/afl-3.md)

<div class="hook" markdown="1">
Sinar Jaya akan membuka cabang kedua. Pemilik bertanya tiga hal: "Perlu tambah RAM berapa?", "Disk 500 GB cukup sampai tahun depan?", dan "Kalau server rusak, data kita kembali atau tidak?" Menjawab "kira-kira cukup" tidak boleh, karena salah hitung berarti kasir berhenti melayani atau data setahun hilang. Bab ini memberi Anda cara menghitungnya dari data: dari cara SO memilih page yang dikeluarkan dari RAM, sampai cara menguji bahwa backup benar-benar bisa dipulihkan.
</div>

<div class="tw" style="--c1:33.1%;--c2:39.5%;--c3:27.3%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 10.1–10.6, jalankan simulatornya dan selesaikan 22 misi.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 10<br>• Praktik (LK7): df, du, backup dengan tar dan uji pemulihan<br>• Mencatat sumber resmi setiap opsi perintah | Tidak ada tugas baru: perkiraan kapasitas dan bukti pemulihan dari sesi menjadi bagian 1–3 AFL-3 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menghitung page fault dengan algoritma penggantian halaman FIFO, LRU dan OPT, serta menjelaskan working set, thrashing dan anomali Belady.
- Menjelaskan organisasi sistem berkas Linux: berkas, direktori, metadata dan inode, pohon direktori, dan mount point.
- Membaca keluaran `lsblk`, `df` dan `du` untuk mengukur pemakaian dan pertumbuhan penyimpanan.
- Menghitung kebutuhan RAM dan disk 12 bulan dari data pertumbuhan, backup dan ruang cadangan.
- Membedakan backup full, inkremental dan diferensial, menerapkan aturan 3-2-1, dan menilai strategi backup dengan RPO dan RTO.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Misi terbuka berurutan; jawaban salah membuka petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">10.1</span> Penggantian halaman: FIFO, LRU, dan OPT <span class="sub-progres"></span></summary>

Di bab 9 Anda melihat bahwa ketika RAM penuh dan terjadi page fault, SO harus mengeluarkan satu page dari RAM untuk memberi tempat. Page mana yang dikeluarkan ditentukan oleh **algoritma penggantian halaman** (*page replacement algorithm*). Pilihan yang buruk berarti page yang sebentar lagi dibutuhkan malah dikeluarkan, sehingga terjadi page fault lagi, dan setiap page fault berat berarti menunggu disk.

Untuk mempelajarinya, akses memori sebuah proses ditulis sebagai deretan nomor page yang disebut **reference string**. Misalnya `1 2 3 1 4 1 2` berarti proses mengakses page 1, lalu 2, lalu 3, lalu 1 lagi, dan seterusnya. Setiap akses ke page yang sudah ada di RAM disebut **hit**; akses ke page yang belum ada adalah **page fault**.

### Tiga algoritma

| Algoritma | Page yang dikeluarkan | Kelebihan | Kekurangan |
|---|---|---|---|
| **FIFO** (*first in, first out*) | Yang paling lama berada di RAM | Sangat sederhana | Bisa mengeluarkan page yang paling sering dipakai |
| **LRU** (*least recently used*) | Yang paling lama tidak dipakai | Mengikuti kebiasaan program: yang baru dipakai cenderung dipakai lagi | Perlu mencatat waktu pemakaian setiap page |
| **OPT** (optimal) | Yang paling lama tidak akan dipakai lagi | Page fault paling sedikit yang mungkin | Perlu tahu masa depan, jadi tidak bisa diterapkan |

OPT tidak mungkin dipakai SO sungguhan, karena SO tidak tahu akses berikutnya. Gunanya sebagai **patokan**: jika LRU menghasilkan 9 page fault dan OPT 7, Anda tahu tidak ada algoritma yang bisa lebih baik dari 7 untuk string itu. Linux sendiri memakai pendekatan LRU yang disederhanakan: page dibagi ke daftar *active* dan *inactive*, dan page di daftar *inactive* yang menjadi calon dikeluarkan. Kedua daftar itu terlihat sebagai baris `Active` dan `Inactive` di `/proc/meminfo`.

### Contoh terhitung: FIFO dengan 3 frame

Reference string `1 2 3 1 4 1 2`, RAM berisi 3 frame:

| Akses ke | 1 | 2 | 3 | 1 | 4 | 1 | 2 |
|---|---|---|---|---|---|---|---|
| Frame A | 1 | 1 | 1 | 1 | **4** | 4 | 4 |
| Frame B | | 2 | 2 | 2 | 2 | **1** | 1 |
| Frame C | | | 3 | 3 | 3 | 3 | **2** |
| Hasil | fault | fault | fault | hit | fault | fault | fault |

Tiga fault pertama tidak bisa dihindari karena RAM masih kosong. Pada akses ke-5 (page 4), FIFO mengeluarkan page 1 karena page 1 yang paling dulu masuk, padahal page 1 baru saja dipakai dan langsung dibutuhkan lagi. Hasilnya 6 fault dan 1 hit. LRU akan mengeluarkan page yang paling lama tidak dipakai, sehingga hasilnya berbeda. Hitunglah sendiri di misi pertama.

### Mengapa ini penting bagi usaha

Algoritma yang dipakai kernel tidak bisa Anda ganti, tetapi pelajarannya bisa dipakai. Pola akses aplikasi bisnis biasanya punya **lokalitas**: data yang baru dipakai akan dipakai lagi (stok barang terlaris, pasien yang sedang dilayani, kamar yang sedang check-in). Selama RAM cukup untuk menampung data yang sedang aktif, LRU bekerja baik dan page fault jarang. Masalah muncul ketika data aktif lebih besar daripada RAM, topik subbab berikutnya.

Simulator di bawah memakai reference string contoh kelas. Pilih algoritma dan jumlah frame, lalu putar langkah demi langkah. Jumlah fault hanya menghitung langkah yang sudah tampil, jadi putar sampai habis atau tekan **Tampilkan semua** sebelum membaca hasilnya.

<div class="w" data-widget="pagerep"></div>

<div class="misi" data-id="mg10-1" data-dec="0" data-h="806133968" markdown="1">

Hitung dengan tangan: reference string `1 2 3 1 4 1 2`, 3 frame, algoritma **LRU**. Berapa page fault?

<div class="petunjuk" markdown="1">Sama dengan FIFO sampai akses ke-4. Pada akses page 4, page mana yang paling lama tidak dipakai: 1 (dipakai di akses ke-4), 2, atau 3? Lanjutkan dengan cara yang sama untuk akses page 2 terakhir.</div>

</div>

<div class="misi" data-id="mg10-2" data-dec="0" data-h="468396612" markdown="1">

Di simulator, pakai string contoh kelas dan 3 frame. Berapa page fault dengan **FIFO**?

<div class="petunjuk" markdown="1">Pastikan semua langkah sudah tampil (Tampilkan semua) sebelum membaca jumlahnya.</div>

</div>

<div class="misi" data-id="mg10-3" data-dec="0" data-h="1007465396" markdown="1">

String dan jumlah frame yang sama, algoritma **LRU**. Berapa page fault?

<div class="petunjuk" markdown="1">Ganti algoritma ke LRU, lalu tampilkan semua langkah.</div>

</div>

<div class="misi" data-id="mg10-4" data-dec="0" data-h="839689206" markdown="1">

String dan jumlah frame yang sama, algoritma **OPT**. Berapa page fault? Inilah batas terbaik yang mungkin.

<div class="petunjuk" markdown="1">Ganti algoritma ke OPT, lalu tampilkan semua langkah.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">10.2</span> Working set, thrashing, dan kebutuhan RAM <span class="sub-progres"></span></summary>

Lebih banyak frame (lebih banyak RAM) biasanya berarti lebih sedikit page fault. Biasanya, tetapi tidak selalu, dan tidak tanpa batas. Subbab ini menjelaskan berapa RAM yang sebenarnya dibutuhkan sebuah beban kerja.

### Working set

**Working set** adalah kumpulan page yang dipakai proses dalam rentang waktu terakhir tertentu. Misalnya dengan jendela 5 akses terakhir, jika proses baru saja mengakses `5 1 5 5 8`, working set-nya adalah {1, 5, 8}: tiga page. Selama semua page di working set ada di RAM, proses berjalan hampir tanpa page fault. Working set berubah mengikuti pekerjaan: aplikasi kasir di jam biasa punya working set kecil, tetapi saat laporan akhir bulan membaca seluruh transaksi sebulan, working set-nya membengkak.

### Thrashing

Jika jumlah working set semua proses yang aktif lebih besar daripada RAM, setiap proses terus kehilangan page yang masih ia butuhkan. Page dikeluarkan, sebentar kemudian diminta lagi, dikeluarkan lagi. Keadaan ini disebut **thrashing**. Server menghabiskan hampir seluruh waktunya untuk memindahkan page antara RAM dan swap, dan hampir tidak ada pekerjaan berguna yang selesai.

Di `vmstat`, thrashing terlihat sebagai `si` dan `so` yang besar di setiap baris, `wa` tinggi, `us` rendah, dan kolom `b` lebih dari 0. Ini persis skenario beban berat di bab 9. Bagi usaha, thrashing terasa sebagai server yang "hang" walaupun tidak mati. Menambah CPU tidak menolong; yang menolong adalah menambah RAM atau mengurangi pekerjaan yang berjalan bersamaan.

### Kurva fault dan anomali Belady

Jika jumlah page fault digambar untuk 1, 2, 3, ... frame, biasanya kurvanya turun tajam lalu mendatar. Titik ketika kurva mulai datar menunjukkan RAM yang cukup untuk working set: menambah RAM setelah titik itu tidak lagi menurunkan page fault, jadi uangnya terbuang.

Ada satu keanehan. Untuk FIFO, menambah frame kadang malah **menambah** page fault. Ini disebut **anomali Belady**. Contoh klasiknya string `1 2 3 4 1 2 5 1 2 3 4 5`: FIFO dengan 3 frame menghasilkan 9 fault, dengan 4 frame 10 fault. LRU dan OPT tidak pernah mengalami anomali ini. Pelajarannya bagi analis: hasil simulasi satu konfigurasi tidak boleh langsung digeneralisasi, dan algoritma yang terlihat masuk akal belum tentu berperilaku wajar.

### Memperkirakan kebutuhan RAM

Untuk server sungguhan Anda tidak menghitung reference string, tetapi mengukur. Langkahnya:

1. Ukur pemakaian memori pada **jam tersibuk**: `used` di `free -m` (di Ubuntu 24.04 = total − available), dan pastikan swap tidak bergerak saat itu.
2. Perkirakan pertumbuhan beban: cabang baru, kasir tambahan, data lebih besar.
3. Sisakan ruang cadangan agar cache tetap punya tempat dan lonjakan tidak langsung memicu swap.

Rumusnya: **kebutuhan RAM = puncak terukur × (1 + pertumbuhan) ÷ (1 − cadangan)**.

Contoh Sinar Jaya: puncak terukur 2,4 GB, cabang kedua diperkirakan menambah beban 50%, cadangan 25%. Kebutuhan = 2,4 × 1,5 ÷ 0,75 = 4,8 GB. Modul RAM dijual dalam ukuran tertentu (misalnya 4, 8, 16 GB), jadi rekomendasinya 8 GB. Server sekarang 4 GB tidak cukup untuk tahun depan.

Coba sekarang di simulator: bandingkan FIFO dan LRU pada string yang sama, lalu muat contoh anomali Belady.

<div class="misi" data-id="mg10-5" data-goal="pr-compare" markdown="1">

Jalankan FIFO dan LRU pada string dan jumlah frame yang sama, lalu lihat grafik fault terhadap jumlah frame.

</div>

<div class="misi" data-id="mg10-6" data-goal="pr-belady" markdown="1">

Tekan contoh **Anomali Belady** dan temukan di grafik saat frame bertambah tetapi fault FIFO malah naik.

</div>

<div class="misi" data-id="mg10-7" data-dec="0" data-h="468396612" markdown="1">

Pada string anomali Belady, FIFO dengan **4 frame** menghasilkan berapa page fault?

<div class="petunjuk" markdown="1">Bandingkan dengan 3 frame (9 fault). Itulah anomalinya.</div>

</div>

<div class="misi" data-id="mg10-8" data-dec="0" data-h="906799682" markdown="1">

Pada string contoh kelas `7 0 1 2 0 3 0 4 2 3 0 3 2`, berapa ukuran working set (jumlah page berbeda) dalam jendela **5 akses terakhir**?

<div class="petunjuk" markdown="1">Ambil 5 angka paling kanan, lalu hitung berapa nomor page yang berbeda.</div>

</div>

<div class="misi" data-id="mg10-9" data-dec="1" data-h="2921399453" markdown="1">

Sebuah klinik mengukur puncak pemakaian RAM 2,4 GB. Beban diperkirakan naik 50% dan ingin disisakan cadangan 25%. Berapa GB kebutuhan RAM?

<div class="petunjuk" markdown="1">2,4 × (1 + 0,5) ÷ (1 − 0,25).</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">10.3</span> Sistem berkas: berkas, direktori, dan metadata <span class="sub-progres"></span></summary>

Setelah memori, sekarang penyimpanan permanen. Disk hanyalah deretan blok bernomor. Agar manusia dan aplikasi bisa bekerja dengan "berkas penjualan Desember", SO memakai **sistem berkas** (*file system*): aturan dan struktur data yang mengatur bagaimana berkas disimpan, dinamai, dicari, dan dilindungi di atas blok-blok itu.

### Berkas dan metadata

Sebuah **berkas** (*file*) terdiri dari dua bagian: **isi** (data, misalnya baris-baris CSV) dan **metadata** (data tentang data): ukuran, pemilik, grup, izin, waktu diubah, dan letak blok isinya di disk. Di sistem berkas Linux seperti ext4, metadata satu berkas disimpan dalam struktur bernama **inode** (*index node*). Setiap inode punya nomor unik dalam sistem berkasnya.

Yang menarik: nama berkas **tidak** disimpan di inode. **Direktori** (*directory*) adalah berkas khusus yang isinya daftar pasangan "nama → nomor inode". Akibatnya, memindahkan berkas di dalam disk yang sama hanya mengubah daftar di direktori, sehingga selesai seketika walaupun berkasnya berukuran puluhan GB. Menghapus berkas hanya menghapus namanya; blok datanya baru dibebaskan setelah tidak ada lagi nama yang menunjuk ke inode itu dan tidak ada proses yang masih membukanya. Inilah sebabnya berkas log yang dihapus saat masih dipakai program tidak langsung mengosongkan disk, kasus yang akan Anda temui di Modul 4.

### Di Linux: melihat metadata

```bash
stat -c 'inode %i | %s byte | %U:%G | izin %a | diubah %y | %n' /srv/kasus/data/penjualan.csv
```

```text
inode 393246 | 18432 byte | dewi:kasir | izin 664 | diubah 2026-12-16 20:14:58.902114220 +0700 | /srv/kasus/data/penjualan.csv
```

Opsi `-c` memilih isi yang ditampilkan: `%i` nomor inode, `%s` ukuran, `%U:%G` pemilik dan grup, `%a` izin dalam angka oktal (topik bab 11), `%y` waktu terakhir diubah. Semua ini metadata; tidak ada satu byte pun isi berkas yang dibaca.

Jumlah inode di ext4 ditetapkan saat sistem berkas dibuat. Jika usaha menyimpan jutaan berkas kecil (misalnya hasil pindai dokumen pasien atau foto struk), inode bisa habis lebih dulu daripada ruang disk. Gejalanya membingungkan: pesan *No space left on device* padahal `df -h` masih menunjukkan ruang kosong.

```text
$ df -h /data
Filesystem      Size  Used Avail Use% Mounted on
/dev/sdb1        98G   41G   52G  45% /data
$ df -i /data
Filesystem      Inodes   IUsed IFree IUse% Mounted on
/dev/sdb1      6553600 6553600     0  100% /data
```

### Jenis sistem berkas

| Sistem berkas | Dipakai di | Catatan untuk analis |
|---|---|---|
| ext4 | Bawaan Ubuntu | Matang dan stabil; bisa diperkecil saat tidak dipakai; inode tetap |
| XFS | Bawaan keluarga Red Hat, banyak di server data | Kuat untuk berkas besar dan akses paralel; tidak bisa diperkecil |
| exFAT / NTFS | Flashdisk dan disk eksternal yang dipakai juga di Windows | exFAT tidak menyimpan pemilik dan izin Linux |

ext4 dan XFS sama-sama memakai **journaling**: sebelum mengubah struktur sistem berkas, perubahan yang direncanakan ditulis dulu ke area *journal*. Jika listrik padam di tengah penulisan, saat menyala kembali sistem berkas cukup membaca journal untuk kembali konsisten, tanpa memeriksa seluruh disk berjam-jam. Journaling melindungi **struktur** sistem berkas dari kerusakan, bukan melindungi **data Anda** dari terhapus, ransomware, atau disk rusak. Itu tugas backup.

<div class="misi" data-id="mg10-10" data-pilihan="Disk rusak sehingga ukurannya salah terbaca|Inode habis karena terlalu banyak berkas kecil|Swap terlalu kecil" data-h="2145677428" markdown="1">

Klinik menyimpan hasil pindai berkas pasien sebagai jutaan berkas kecil. Aplikasi gagal menyimpan dengan pesan *No space left on device*, padahal `df -h` menunjukkan 45% terpakai. Keluaran `df -i` di atas menunjukkan apa?

<div class="petunjuk" markdown="1">Bandingkan kolom IUse% di `df -i` dengan Use% di `df -h`.</div>

</div>

<div class="misi" data-id="mg10-11" data-pilihan="Tidak perlu, karena journal ext4 menjamin data tidak hilang|Tetap perlu, karena journaling hanya menjaga struktur sistem berkas tetap konsisten|Tidak perlu jika memakai XFS" data-h="2472102545" markdown="1">

Teknisi berpendapat Sinar Jaya tidak perlu backup karena server memakai ext4 yang ber-*journal*. Penilaian Anda?

<div class="petunjuk" markdown="1">Apa yang dilindungi journal ketika listrik padam, dan apa yang tidak dilindunginya (berkas terhapus, disk rusak)?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">10.4</span> Pohon direktori, disk, dan mount point <span class="sub-progres"></span></summary>

Windows memberi huruf untuk setiap disk (C:, D:). Linux memakai **satu pohon direktori** yang berakar di `/`. Disk dan partisi tambahan "ditempelkan" ke salah satu direktori di pohon itu; direktori tersebut disebut **mount point**. Bagi aplikasi, `/srv/kasus/data` hanyalah sebuah jalur; ia tidak perlu tahu bahwa jalur itu ada di disk kedua.

### Direktori penting

| Direktori | Isi | Contoh di Sinar Jaya |
|---|---|---|
| `/etc` | Konfigurasi sistem dan layanan | `/etc/mysql/`, `/etc/passwd` |
| `/var` | Data yang terus berubah: log, database, antrean | `/var/log/`, `/var/lib/mysql/` (isi database MariaDB) |
| `/home` | Direktori pribadi pengguna | `/home/dewi`, `/home/ani` |
| `/srv` | Data yang dilayani server untuk usaha | `/srv/kasus/data` (CSV penjualan, stok) |
| `/opt` | Aplikasi tambahan di luar paket bawaan | `/opt/sinarjaya/pos` |
| `/tmp` | Berkas sementara, boleh hilang | Berkas ekspor sementara |
| `/boot` | Kernel dan berkas untuk menyalakan sistem | Jangan diisi data usaha |

Susunan ini mengikuti standar FHS (*Filesystem Hierarchy Standard*) yang dipakai hampir semua distribusi Linux. Mengetahuinya penting untuk tiga keputusan: apa yang harus di-backup (data di `/srv` dan `/var/lib/mysql`, konfigurasi di `/etc`), apa yang tidak perlu (`/tmp`, `/proc`), dan disk mana yang harus diawasi.

### Organisasi data usaha

Pohon direktori juga keputusan organisasi, bukan hanya teknis. Susunan folder data usaha menentukan seberapa mudah hak akses diatur (bab 11), apa yang di-backup, dan berapa lama data disimpan. Contoh susunan untuk Sinar Jaya:

```text
/srv/kasus/
├── data/          data aktif: penjualan.csv, stok.csv, keuangan.csv, gaji.csv
├── arsip/2025/    data tahun lalu, hanya dibaca, cukup di-backup sekali
├── laporan/       hasil laporan harian, bisa dibuat ulang dari data
└── backup/        sebaiknya TIDAK di disk ini (lihat di bawah)
```

Tiga prinsip yang bisa Anda pakai untuk kasus apa pun. Pisahkan data menurut **siapa yang boleh mengaksesnya**, sehingga satu folder cukup diberi satu grup. Pisahkan data **aktif** dari **arsip**, karena arsip tidak berubah dan tidak perlu di-backup setiap malam. Bedakan data **asli** dari data **turunan** (laporan, ekspor) yang bisa dibuat ulang; yang asli wajib di-backup, yang turunan boleh tidak. Klinik akan memisahkan rekam medis dari data antrean; hotel memisahkan data tamu (berisi nomor KTP) dari data okupansi kamar.

### Di Linux: lsblk, df, du

```bash
lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINTS
```

```text
NAME     SIZE TYPE FSTYPE MOUNTPOINTS
sda       40G disk
├─sda1     1M part
├─sda2     2G part ext4   /boot
└─sda3    38G part ext4   /
sdb      200G disk
└─sdb1   200G part xfs    /srv
```

`lsblk` menunjukkan **struktur**: dua disk, partisinya, jenis sistem berkasnya, dan di mana masing-masing ditempelkan. Disk kedua (`sdb`) berisi XFS dan dipasang di `/srv`. Pemasangan permanen diatur di berkas `/etc/fstab`.

```bash
grep /srv /etc/fstab
findmnt /srv
```

```text
UUID=3c1e9a52-7d0b-4f6e-9a51-2b8f0c4d7e11  /srv  xfs  defaults  0  0
TARGET SOURCE    FSTYPE OPTIONS
/srv   /dev/sdb1 xfs    rw,relatime,attr2,inode64,logbufs=8,logbsize=32k,noquota
```

Baris `fstab` berarti: sistem berkas dengan UUID itu dipasang di `/srv` sebagai XFS setiap kali server menyala. UUID dipakai, bukan nama `/dev/sdb1`, karena urutan nama disk bisa berubah ketika disk ditambah. `findmnt` memastikan pemasangan itu benar-benar aktif sekarang.

Mengapa data usaha ditaruh di disk terpisah? Pertama, jika log atau data memenuhi disk, sistem operasi di `/` tetap punya ruang untuk bekerja; server yang disk akarnya penuh bisa gagal menjalankan layanan apa pun, termasuk login. Kedua, disk data bisa diperbesar atau dipindah ke server baru tanpa memasang ulang SO. Ketiga, kapasitas bisa dipantau per kebutuhan: `df` langsung menunjukkan berapa persen ruang data usaha yang terpakai. Untuk kasus Anda, catat di laporan disk mana berisi apa, karena itu dasar analisis kapasitas dan backup.

```bash
df -h -x tmpfs
```

```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda3        38G   21G   15G  59% /
/dev/sda2       2.0G  182M  1.7G  10% /boot
/dev/sdb1       200G   60G  140G  30% /srv
```

`df` menunjukkan **pemakaian** per sistem berkas. Perhatikan baris `/`: 21 + 15 = 36, bukan 38. ext4 menyisakan sekitar 5% ruang yang hanya boleh dipakai root, agar sistem masih bisa bekerja ketika pengguna biasa sudah memenuhi disk. Opsi `-x tmpfs` menyembunyikan sistem berkas sementara di RAM yang tidak relevan untuk kapasitas.

```bash
sudo du -sh /srv/kasus/*
```

```text
48G	/srv/kasus/backup
11G	/srv/kasus/data
1.2G	/srv/kasus/laporan
```

`du` menghitung ukuran **per direktori**, sehingga Anda tahu siapa yang memakan ruang. Di sini ditemukan masalah: backup (48G) disimpan di disk yang sama dengan data (keduanya di `/srv`, disk `sdb`). Untuk memperkirakan pertumbuhan, ukur dengan `du` yang sama secara berkala, misalnya setiap awal bulan, lalu catat di tabel.

<div class="misi" data-id="mg10-12" data-dec="0" data-h="2498929796" markdown="1">

Bulan lalu `du -sh /srv/kasus/data` menunjukkan 9,5G, hari ini 11G. Jika pertumbuhannya tetap, berapa GB data itu 12 bulan dari sekarang?

<div class="petunjuk" markdown="1">Pertumbuhan per bulan = 11 − 9,5. Data 12 bulan lagi = 11 + 12 × pertumbuhan per bulan.</div>

</div>

<div class="misi" data-id="mg10-13" data-pilihan="Aman, karena backup sudah ada|Berisiko: jika disk rusak, data dan backup hilang bersama|Lebih cepat dipulihkan, jadi paling disarankan" data-h="404819552" markdown="1">

Dari keluaran `du` di atas, backup disimpan di disk yang sama dengan data. Penilaian Anda?

<div class="petunjuk" markdown="1">Lihat `lsblk`: `/srv/kasus/backup` dan `/srv/kasus/data` ada di disk mana?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">10.5</span> Memperkirakan kapasitas penyimpanan <span class="sub-progres"></span></summary>

Kebutuhan disk satu tahun bukan sekadar "data sekarang ditambah sedikit". Ada tiga komponen yang harus dihitung terpisah, karena masing-masing tumbuh dengan cara berbeda.

### Tiga komponen

1. **Data usaha bulan ke-12** = data sekarang + 12 × pertumbuhan per bulan per cabang × jumlah cabang. Pertumbuhan diambil dari pengukuran `du` berkala, bukan tebakan.
2. **Backup yang disimpan** = jumlah salinan yang disimpan × ukuran data × rasio kompresi. Menyimpan 7 backup harian berarti 7 salinan. Rasio kompresi tergantung jenis data: CSV dan dump database biasanya mengecil banyak dengan `gzip`, sedangkan foto dan PDF hampir tidak mengecil. Ukur rasio sebenarnya dengan membandingkan ukuran arsip `.tar.gz` dengan `du` datanya.
3. **Ruang kosong cadangan**. Disk yang hampir penuh melambat, ext4 menyisakan 5% untuk root, dan pertumbuhan jarang persis sesuai rencana. Cadangan dinyatakan sebagai persen disk yang harus tetap kosong.

Rumusnya: **kebutuhan disk = (data bulan ke-12 + backup) ÷ (1 − cadangan)**.

### Contoh terhitung: Sinar Jaya dengan dua cabang

Data sekarang 40 GB, pertumbuhan 3 GB per bulan per cabang, 2 cabang, 7 backup harian disimpan, kompresi 50%, cadangan 20%.

| Komponen | Hitungan | Hasil |
|---|---|---|
| Data bulan ke-12 | 40 + 12 × 3 × 2 | 112 GB |
| Backup | 7 × 112 × 50% | 392 GB |
| Kebutuhan | (112 + 392) ÷ (1 − 0,20) | 630 GB |
| Disk standar | ukuran terkecil yang ≥ 630 GB dari 250/500/1000/2000/4000 | 1000 GB |

Jawaban untuk pemilik: disk 500 GB **tidak cukup**. Perhatikan juga bahwa backup memakan ruang lebih banyak daripada datanya sendiri; ini normal. Simulator di bawah menjumlahkan data dan backup agar Anda melihat total ruang yang harus dibeli. Dalam rekomendasi, pisahkan keduanya: disk data di server dan disk atau lokasi backup di tempat lain, alasannya di subbab berikutnya.

### Dampak bagi usaha jika salah hitung

Jika disk data penuh, database tidak bisa menulis transaksi baru: kasir tidak bisa menyimpan penjualan, klinik tidak bisa mendaftarkan pasien, hotel tidak bisa mencatat check-in. Jika disk backup penuh, backup malam gagal diam-diam dan baru ketahuan saat dibutuhkan. Karena itu analisis kapasitas yang baik menyebut juga **kapan** disk sekarang akan penuh, bukan hanya angka akhir tahun.

Hitungannya sederhana: **sisa ruang ÷ pertumbuhan per bulan**. Misalnya `/srv` Sinar Jaya masih punya 140 GB kosong dan isinya (data ditambah backup) bertambah 10 GB per bulan setelah cabang kedua buka. Disk itu penuh dalam sekitar 14 bulan, jadi pembelian disk baru bisa dijadwalkan, bukan dilakukan mendadak saat kasir sudah berhenti.

Isi simulator dengan angka bawaan dulu dan cocokkan dengan tabel di atas, lalu ganti dengan perkiraan usaha kasus Anda.

<div class="w" data-widget="capacity"></div>

<div class="misi" data-id="mg10-14" data-dec="0" data-h="245295322" markdown="1">

Dengan angka bawaan, berapa GB disk yang dibutuhkan pada bulan ke-12 (termasuk ruang cadangan)?

<div class="petunjuk" markdown="1">Lihat kotak "Kebutuhan disk bulan 12" atau bagian Hitungan di simulator.</div>

</div>

<div class="misi" data-id="mg10-15" data-dec="0" data-h="580373188" markdown="1">

Disk standar terkecil yang cukup berapa GB?

<div class="petunjuk" markdown="1">Pilih ukuran terkecil dari 250/500/1000/2000/4000 yang tidak lebih kecil dari kebutuhan.</div>

</div>

<div class="misi" data-id="mg10-16" data-dec="1" data-h="1009095303" markdown="1">

Hitung untuk sebuah lembaga bimbingan belajar: data sekarang 20 GB, tumbuh 2 GB per bulan, 1 cabang, 14 backup harian disimpan, kompresi 40%, cadangan 25%. Berapa GB kebutuhan disk bulan ke-12? (Anda boleh memeriksanya di simulator.)

<div class="petunjuk" markdown="1">Data = 20 + 12 × 2 × 1 = 44. Backup = 14 × 44 × 0,40. Kebutuhan = (data + backup) ÷ 0,75.</div>

</div>

<div class="misi" data-id="mg10-17" data-goal="cap-checked" markdown="1">

Ganti paling sedikit dua angka di simulator dengan perkiraan usaha kasus Anda (misalnya jumlah cabang dan pertumbuhan per bulan).

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">10.6</span> Backup dan pemulihan: RPO, RTO, dan aturan 3-2-1 <span class="sub-progres"></span></summary>

**Backup** adalah salinan data yang disimpan terpisah agar data bisa dikembalikan setelah terhapus, rusak, atau hilang. **Pemulihan** (*restore*) adalah proses mengembalikannya. Yang bernilai bagi usaha bukan backup-nya, melainkan pemulihannya: backup yang belum pernah dicoba dipulihkan belum terbukti berguna.

### Jenis backup

| Jenis | Yang disalin | Ruang yang dipakai | Pemulihan |
|---|---|---|---|
| **Full** | Seluruh data | Terbesar | Paling mudah: cukup satu set |
| **Inkremental** | Perubahan sejak backup **terakhir** (apa pun jenisnya) | Terkecil | Full terakhir + **semua** inkremental sesudahnya, berurutan |
| **Diferensial** | Perubahan sejak **full** terakhir | Sedang, makin besar setiap hari | Full terakhir + diferensial terakhir saja |

Pola yang umum di usaha kecil: full setiap Minggu malam, lalu inkremental atau diferensial setiap malam hari kerja. Inkremental hemat ruang tetapi rantainya panjang: jika satu set di tengah rusak, set sesudahnya tidak bisa dipakai. Diferensial lebih boros ruang tetapi pemulihannya hanya butuh dua set.

### RPO dan RTO: bahasa pemilik usaha

Dua pertanyaan menentukan strategi backup, dan keduanya pertanyaan bisnis, bukan teknis:

- **RPO** (*recovery point objective*): berapa lama data terakhir yang **boleh hilang**? Jika backup dibuat setiap pukul 23.00 dan server rusak pukul 15.00, transaksi 16 jam terakhir hilang. Toko yang masih punya nota kertas mungkin bisa menerima RPO 24 jam; kafe dengan pesanan online yang sudah dibayar pelanggan tidak.
- **RTO** (*recovery time objective*): berapa lama layanan **boleh berhenti** sampai pulih? Hotel yang check-in-nya macet di sore hari mungkin hanya bisa menerima 2 jam.

RPO menentukan seberapa sering backup dibuat. RTO menentukan seberapa cepat pemulihan harus bisa dilakukan: jenis backup, kecepatan media, dan apakah prosedurnya sudah dilatih.

### Aturan 3-2-1

Aturan praktis yang banyak dipakai: simpan **3** salinan data (data asli + 2 backup), di **2** jenis media berbeda, dengan **1** salinan di luar lokasi. Backup di disk yang sama dengan data tidak melindungi dari disk rusak. Disk eksternal di toko tidak melindungi dari kebakaran, banjir, pencurian, atau ransomware yang ikut mengenkripsi disk yang tersambung. Salinan di luar lokasi (cloud atau disk yang dibawa pulang pemilik) melindungi dari semua itu, tetapi memulihkannya biasanya lebih lambat.

### Di Linux: backup dan uji pulih dengan tar

Dokumentasi Ubuntu Server memakai `tar` untuk backup sederhana dengan skrip. Langkah di aktivitas kelas:

```bash
tar -czf backup-$(date +%F).tar.gz -C /srv/kasus data
tar -tzf backup-2026-12-16.tar.gz | head -3
mkdir -p ~/pulih && tar -xzf backup-2026-12-16.tar.gz -C ~/pulih
diff -r /srv/kasus/data ~/pulih/data && echo "Pemulihan identik"
```

Opsi `-c` membuat arsip, `-x` mengekstrak, `-t` menampilkan isi, `-z` memakai kompresi gzip, `-f` menyebut nama berkas arsip, dan `-C` pindah ke direktori itu dulu. `diff -r` membandingkan dua pohon direktori; jika tidak ada perbedaan, ia tidak menampilkan apa-apa dan pesan "Pemulihan identik" muncul. Pemulihan dilakukan ke folder **lain**, bukan menimpa data asli, agar uji tidak merusak data yang sedang dipakai. `diff` hanya membandingkan isi; pemulihan sungguhan dijalankan dengan `sudo` agar pemilik dan izin berkas ikut kembali. Backup inkremental dengan `tar` memakai opsi `--listed-incremental` (lihat `man tar`).

### Apa yang di-backup

Backup harus mencakup semua yang dibutuhkan untuk menjalankan usaha lagi, bukan hanya folder yang terlihat. Untuk Sinar Jaya: data di `/srv/kasus`, isi database, dan konfigurasi di `/etc`. Database perlu perlakuan khusus. Menyalin folder `/var/lib/mysql` saat MariaDB sedang berjalan bisa menghasilkan salinan yang setengah jadi, karena database terus menulis. Cara yang aman adalah membuat *dump* (ekspor isi database ke berkas) dengan alat bawaan seperti `mariadb-dump`, lalu mem-backup berkas dump itu. Jadwalkan juga **uji pulih berkala**, misalnya sebulan sekali, dan catat hasilnya: tanggal, set yang dipulihkan, waktu yang dibutuhkan, dan hasil `diff`. Catatan seperti itulah bukti backup di laporan AFL-3.

### Coba: strategi backup

Simulator berikut memodelkan satu minggu backup Sinar Jaya. Pilih strategi, lokasi salinan, jenis kejadian, dan waktunya. Bacalah data yang hilang (RPO nyata), set backup yang harus dipulihkan, dan perkiraan waktu pulih (RTO nyata).

<div class="w" data-widget="backup"></div>

<div class="misi" data-id="mg10-18" data-goal="bk-compare" markdown="1">

Dengan kejadian bawaan (disk server rusak, Kamis 15.00), tampilkan ketiga strategi satu per satu dan bandingkan waktu pulih serta ruang backup per minggu.

</div>

<div class="misi" data-id="mg10-19" data-dec="0" data-h="4079919314" markdown="1">

Pada kejadian bawaan, strategi **Full Minggu + diferensial harian** membutuhkan berapa **menit** untuk pulih?

<div class="petunjuk" markdown="1">Lihat bagian Hitungan: data yang dibaca ÷ kecepatan, ditambah 15 menit per set.</div>

</div>

<div class="misi" data-id="mg10-20" data-goal="bk-lost" markdown="1">

Temukan kombinasi lokasi salinan dan kejadian yang membuat backup **ikut hilang** bersama data.

</div>

<div class="misi" data-id="mg10-21" data-goal="bk-321" markdown="1">

Pilih kejadian **bencana di toko** dan atur lokasi salinan sampai data tetap bisa dipulihkan.

</div>

<div class="misi" data-id="mg10-22" data-pilihan="Backup gagal karena diff tidak mencetak apa-apa|Isi hasil pemulihan sama persis dengan data asli|diff belum selesai berjalan" data-h="3798369006" markdown="1">

Saat uji pulih, `diff -r /srv/kasus/data ~/pulih/data` tidak menampilkan apa pun dan pesan "Pemulihan identik" muncul. Apa artinya?

<div class="petunjuk" markdown="1">Apa yang dicetak `diff` jika kedua direktori tidak punya perbedaan, dan kapan perintah setelah `&&` dijalankan?</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Saat RAM penuh, algoritma penggantian halaman memilih page yang dikeluarkan. FIFO mengeluarkan yang paling lama masuk, LRU yang paling lama tidak dipakai, OPT (patokan teoretis) yang paling lama tidak akan dipakai lagi.
- Working set adalah page yang sedang aktif dipakai. Jika jumlah working set melebihi RAM, terjadi thrashing: `si`/`so` dan `wa` tinggi, layanan seperti macet.
- Kurva fault terhadap jumlah frame biasanya turun lalu datar. Anomali Belady: dengan FIFO, menambah frame bisa menambah fault.
- Kebutuhan RAM = puncak terukur × (1 + pertumbuhan) ÷ (1 − cadangan), lalu dibulatkan ke ukuran modul yang tersedia.
- Sistem berkas menyimpan isi dan metadata. Metadata ada di inode; direktori adalah daftar nama → inode. Inode bisa habis sebelum ruang disk habis.
- Linux punya satu pohon direktori; disk ditempelkan di mount point. `lsblk` menunjukkan struktur, `df` pemakaian per sistem berkas, `du` pemakaian per direktori.
- Kebutuhan disk = (data bulan ke-12 + backup yang disimpan) ÷ (1 − cadangan). Pertumbuhan diambil dari pengukuran berkala.
- Full, inkremental dan diferensial berbeda dalam ruang dan lamanya pemulihan. RPO (data yang boleh hilang) dan RTO (waktu henti yang boleh) adalah keputusan pemilik usaha.
- Aturan 3-2-1: tiga salinan, dua media, satu di luar lokasi. Backup baru terbukti setelah diuji pulih ke folder lain dan dibandingkan dengan `diff -r`.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Reference string | Deretan nomor page yang diakses proses, dipakai untuk simulasi |
| FIFO / LRU / OPT | Keluarkan yang paling lama masuk / paling lama tidak dipakai / paling lama tidak akan dipakai |
| Working set | Kumpulan page yang dipakai proses dalam rentang waktu terakhir |
| Thrashing | Keadaan ketika SO sibuk memindahkan page dan hampir tidak ada pekerjaan berguna |
| Anomali Belady | Fault bertambah walaupun frame ditambah (terjadi pada FIFO) |
| Sistem berkas (*file system*) | Aturan dan struktur untuk menyimpan, menamai dan melindungi berkas di disk |
| Metadata / inode | Data tentang berkas / struktur yang menyimpan metadata satu berkas |
| Journaling | Mencatat perubahan struktur ke journal dulu agar sistem berkas cepat konsisten setelah crash |
| Mount point | Direktori tempat sebuah sistem berkas ditempelkan ke pohon direktori |
| FHS | Standar susunan direktori Linux (`/etc`, `/var`, `/home`, `/srv`, ...) |
| Backup full / inkremental / diferensial | Salin semua / perubahan sejak backup terakhir / perubahan sejak full terakhir |
| RPO | Batas data yang boleh hilang, diukur dalam waktu |
| RTO | Batas lamanya layanan boleh berhenti sampai pulih |
| Aturan 3-2-1 | Tiga salinan, dua jenis media, satu di luar lokasi |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

- **Wajib.** R2 OSTEP (gratis), bab 22 "Beyond Physical Memory: Policies": FIFO, LRU, optimal, anomali Belady, dan thrashing.
- **Wajib.** R2 OSTEP, bab 39 "Interlude: Files and Directories": berkas, direktori, inode, dan mount, tanpa perlu membaca kode C.
- **Wajib.** R6 Shotts, *The Linux Command Line* (PDF gratis), bab 15 "Storage Media" (`mount`, `df`, sistem berkas) dan bab 18 "Archiving and Backup" (`tar`, `gzip`, `rsync`).
- **Wajib.** R3 Ubuntu Server documentation, bagian "Backups and version control", halaman "Backup with shell scripts": backup dan pemulihan dengan `tar`.
- **Pendalaman.** R6 Shotts, bab 3 "Exploring the System": tur pohon direktori Linux.
- **Pendalaman.** R2 OSTEP, bab 40 "File System Implementation" dan bab 42 "Crash Consistency: FSCK and Journaling".
- **Pendalaman.** R4 Silberschatz dkk., bab 10 "Virtual Memory" (penggantian halaman, working set, thrashing), bab 13 "File-System Interface" dan bab 14 "File-System Implementation".
- **Pendalaman.** R1 Tomsho, *Guide to Operating Systems*: bagian sistem berkas, manajemen disk, dan backup dari sudut pandang praktik TI.

</details>


<div class="kode-selesai" data-week="10"></div>

## Di kelas

<details class="sub kelas" markdown="1">
<summary>Simulasi: Penggantian halaman FIFO dan LRU</summary>

<span class="lbl kind">Latihan</span> Memperkirakan dampak jumlah frame (RAM) pada page fault.

1. Susun reference string dari pola akses aplikasi kasus (atau pakai yang diberikan dosen).
2. Hitung page fault FIFO dan LRU dengan 3, 4 dan 5 frame secara manual.
3. Cocokkan dengan simulator OSTEP: `python3 paging-policy.py -p LRU -a 1,2,3,4,1,2,5 -C 3 -c`.
4. Tulis: berapa frame yang cukup, dan apa artinya bagi kebutuhan RAM kasus.

**Hasilnya:** Tabel page fault + keluaran simulator + kesimpulan.

</details>

<details class="sub kelas" markdown="1">
<summary>LK7: Penyimpanan, backup dan pemulihan</summary>

<span class="lbl kind">Aktivitas kelas</span> Mengukur kapasitas dan menguji backup.

1. Ukur: `df -h` dan `du -sh /srv/kasus/*` (folder data kasus Anda).
2. Perkirakan pertumbuhan: ukuran data per bulan × 12 + ruang cadangan.
3. Backup: `tar -czf backup-$(date +%F).tar.gz -C /srv/kasus data`.
4. Pulihkan ke folder lain dan bandingkan: `mkdir -p ~/pulih && tar -xzf backup-*.tar.gz -C ~/pulih && diff -r /srv/kasus/data ~/pulih/data`.
5. Catat sumber resmi untuk setiap opsi perintah yang Anda pakai (`man tar`, `man df`).

**Hasilnya:** Tabel kapasitas, perkiraan 1 tahun, bukti backup dan pemulihan berhasil, daftar sumber.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](../tugas/afl-3.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas
- <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian proteksi data
- <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Literasi digital
