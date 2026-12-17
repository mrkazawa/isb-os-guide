# Minggu 13 · Server sehat itu seperti apa? Pemantauan dan metode insiden

<span class="lbl wk">Mg 13</span> <span class="lbl sub" title="Mahasiswa mampu menerapkan prinsip kerja sistem operasi dalam pengelolaan sumber daya komputer (CPU, memori, penyimpanan, akses) untuk menangani insiden layanan server kasus bisnisnya secara mandiri, dengan bukti data sebelum–sesudah dan laporan dampak bagi organisasi.">CPMK-1.4</span> [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](../tugas/alp.md)

<div class="hook" markdown="1">
Mulai minggu ini Anda adalah penjaga server usaha kasus Anda. Keluhan datang dalam bahasa bisnis: "kasir lambat", "laporan gagal", "kasir bisa buka data keuangan". Orang yang panik langsung mencoba-coba perintah: restart di sini, hapus berkas di sana, sambil berharap masalahnya hilang. Penjaga server yang baik **mengukur dulu**, karena hanya dengan angka ia tahu apa yang tidak normal, apa penyebabnya, dan apakah perbaikannya benar-benar berhasil.
</div>

<div class="tw" style="--c1:35.3%;--c2:40.1%;--c3:24.7%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 13.1–13.7, jalankan simulatornya dan selesaikan 21 misi.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 13<br>• Praktik di VM kasus: merekam baseline dan menangani insiden pertama<br>• Memulai log belajar ALP | Tidak ada tugas baru: laporan insiden pertama dari kelas menjadi bagian 2 ALP |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menjelaskan indikator layanan (waktu respons, ketersediaan, SLA) dan menghitung batas waktu henti dalam bahasa bisnis.
- Membedakan utilisasi CPU dan *load average*, lalu membaca keluaran `top` dan `uptime`.
- Membaca keluaran `free`, `vmstat` dan `df` untuk menilai memori, swap, ruang disk dan I/O wait.
- Mencari bukti di log dengan `journalctl` dan memeriksa status layanan dengan `systemctl`.
- Merekam baseline server dan menerapkan tujuh langkah penanganan insiden sampai laporan untuk pemilik usaha.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Misi terbuka berurutan; jawaban salah membuka petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">13.1</span> Server sehat dari sudut pandang bisnis <span class="sub-progres"></span></summary>

Pemilik Toko Bangunan Sinar Jaya tidak peduli berapa persen CPU servernya. Ia peduli apakah pembeli di depan kasir dilayani cepat, apakah laporan harian ada di mejanya pukul 18.00, dan apakah data keuangan tidak bocor. Karena itu penjaga server perlu dua bahasa: bahasa bisnis untuk menerima keluhan dan melapor, dan bahasa sistem operasi untuk mengukur dan memperbaiki.

Jembatan di antara keduanya disebut **indikator layanan** (*service indicator*): angka yang mengukur layanan dari sudut pandang pengguna. Tiga indikator paling umum adalah sebagai berikut.

| Indikator | Arti | Contoh di Sinar Jaya |
|---|---|---|
| **Waktu respons** (*response time*) | Lama satu permintaan dilayani, dari klik sampai hasil muncul | Simpan transaksi kasir sekitar 120 ms |
| **Ketersediaan** (*availability*) | Persentase waktu layanan dapat dipakai | Kasir bisa dipakai 99,5% jam buka |
| **Tingkat kesalahan** (*error rate*) | Persentase permintaan yang gagal | Struk gagal disimpan 0 dari 2.000 transaksi |

Indikator yang tepat bergantung pada usaha. Di klinik pratama, yang penting adalah pendaftaran pasien pagi tidak antre lama dan rekam medis selalu bisa dibuka. Di kafe dengan pesanan online, lonjakan jam makan siang menentukan: pesanan yang gagal masuk berarti omzet hilang. Di lembaga bimbingan belajar, LMS harus tersedia saat unggah tugas massal malam hari. Tentukan dua atau tiga indikator untuk kartu kasus Anda sendiri.

### Dari target ke SLA

Target untuk sebuah indikator disebut **SLO** (*service level objective*), misalnya "95% transaksi kasir selesai di bawah 500 ms". Bila target itu dijanjikan secara tertulis kepada pelanggan, lengkap dengan konsekuensinya, namanya **SLA** (*service level agreement*). Penyedia cloud dan vendor aplikasi kasir biasanya mencantumkan SLA ketersediaan di kontraknya. Di modul ini Anda cukup memahami konsepnya: SLA menerjemahkan persentase menjadi waktu henti yang masih boleh terjadi.

Hitungannya sederhana. Satu bulan 30 hari berisi 30 × 24 × 60 = 43.200 menit. Ketersediaan 99,5% berarti boleh tidak tersedia 0,5% dari waktu itu.

| Target ketersediaan | Waktu henti yang diizinkan per 30 hari |
|---|---|
| 99% | 432 menit (7,2 jam) |
| 99,5% | 216 menit (3,6 jam) |
| 99,9% | 43,2 menit |
| 99,99% | sekitar 4,3 menit |

Tambahan satu angka 9 terlihat kecil, tetapi memotong waktu henti menjadi sepersepuluh. Setiap angka 9 tambahan berarti biaya lebih besar: server cadangan, pemantauan, staf siaga. Inilah keputusan bisnis, bukan keputusan teknis semata.

### Dari indikator ke sumber daya

Indikator layanan memburuk karena ada sumber daya SO yang bermasalah. Hubungan inilah yang akan Anda telusuri sepanjang modul.

| Keluhan bisnis | Indikator yang memburuk | Sumber daya yang dicurigai |
|---|---|---|
| "Kasir lambat" | Waktu respons naik | CPU, memori (swap), I/O disk |
| "Aplikasi mati sendiri" | Ketersediaan turun | Memori (OOM killer), layanan gagal |
| "Laporan gagal dibuat" | Tingkat kesalahan naik | Ruang disk penuh |
| "Staf melihat data yang bukan haknya" | Kerahasiaan terlanggar | Hak akses berkas dan akun |

Perhatikan baris terakhir: tidak semua insiden terlihat di grafik CPU atau memori. Insiden akses tidak membuat server lambat sama sekali, tetapi dampak bisnisnya bisa paling besar.

<div class="misi" data-id="mg13-1" data-pilihan="Ketersediaan (availability)|Waktu respons (response time)|Tingkat kesalahan (error rate)" data-h="104942562" markdown="1">

Resepsionis klinik mengeluh: "Pendaftaran pasien bisa, tetapi setiap klik menunggu 4–5 detik, antrean jadi panjang." Indikator layanan mana yang memburuk?

<div class="petunjuk" markdown="1">Layanannya tetap bisa dipakai dan tidak gagal. Yang berubah adalah lamanya menunggu.</div>

</div>

<div class="misi" data-id="mg13-2" data-dec="0" data-h="3152350254" markdown="1">

LMS lembaga bimbingan belajar punya target ketersediaan 99,5% per bulan (30 hari). Berapa **menit** waktu henti yang masih diizinkan dalam sebulan?

<div class="petunjuk" markdown="1">30 × 24 × 60 = 43.200 menit. Waktu henti yang diizinkan = 0,5% dari angka itu.</div>

</div>

<div class="misi" data-id="mg13-3" data-dec="2" data-h="1650789442" markdown="1">

Server reservasi hotel kecil mati total selama 2 jam dalam satu bulan 30 hari. Berapa persen ketersediaannya bulan itu? Tulis dengan dua angka desimal.

<div class="petunjuk" markdown="1">Ketersediaan = (43.200 − 120) / 43.200 × 100.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.2</span> CPU: utilisasi dan load average <span class="sub-progres"></span></summary>

Di modul 2 Anda belajar bahwa penjadwal CPU membagi waktu prosesor di antara proses yang siap jalan. Saat memantau server, ada dua angka berbeda yang sering tertukar: seberapa sibuk CPU, dan berapa banyak proses yang antre.

**Utilisasi CPU** (*CPU utilization*) adalah persentase waktu CPU sedang mengerjakan sesuatu. `top` memecahnya menjadi beberapa kategori pada baris `%Cpu(s)`.

| Kode | Arti | Bila tinggi, artinya |
|---|---|---|
| `us` | Waktu menjalankan program pengguna | Aplikasi sedang bekerja keras |
| `sy` | Waktu di kernel (system call) | Banyak operasi berkas, jaringan atau proses baru |
| `ni` | Program pengguna berprioritas rendah (nice > 0) | Pekerjaan latar yang sudah diturunkan prioritasnya |
| `id` | Menganggur (*idle*) | Masih ada kapasitas |
| `wa` | Menganggur sambil menunggu I/O disk (*I/O wait*) | Disk menjadi hambatan |
| `st` | Dicuri hypervisor untuk VM lain (*steal*) | Host virtual terlalu padat |

Pada kolom `%CPU` per proses, 100% berarti satu inti penuh. Server dengan 4 inti bisa menunjukkan satu proses dengan `%CPU` 340, artinya proses itu memakai sekitar 3,4 inti sekaligus. Angka di baris `%Cpu(s)` adalah rata-rata semua inti, jadi maksimalnya 100%.

### Load average

**Load average** adalah rata-rata jumlah proses yang sedang berjalan atau menunggu giliran CPU, ditambah proses yang tertahan menunggu disk (status `D`), dalam 1, 5 dan 15 menit terakhir. Angka ini mengukur antrean, bukan persentase. Cara membacanya: bandingkan dengan jumlah inti (`nproc`).

```bash
uptime
nproc
```

```text
 10:21:40 up 12 days, 21:03,  1 user,  load average: 5.84, 4.97, 2.66
4
```

Pada server 4 inti, load 4 berarti semua inti terisi tanpa antrean. Load 5,84 berarti rata-rata ada sekitar 1,84 proses lebih banyak daripada inti yang tersedia, sehingga sebagian harus menunggu. Urutan tiga angkanya juga bercerita: 5,84 (1 menit) lebih besar daripada 2,66 (15 menit), jadi beban sedang **naik**. Bila urutannya terbalik, beban sedang turun.

### Membaca top

Berikut cuplikan `top` dari server kasir Sinar Jaya pada pukul 10.21, saat Ani mengeluh kasir lambat.

```text
top - 10:21:40 up 12 days, 21:03,  1 user,  load average: 5.84, 4.97, 2.66
Tasks: 151 total,   3 running, 148 sleeping,   0 stopped,   0 zombie
%Cpu(s): 41.2 us,  6.8 sy,  0.0 ni, 22.5 id, 29.1 wa,  0.0 hi,  0.4 si,  0.0 st
MiB Mem :   3936.0 total,    210.4 free,   1692.3 used,   2033.3 buff/cache
MiB Swap:   2047.0 total,   2047.0 free,      0.0 used.   2243.7 avail Mem

    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
   4120 root      20   0   10544   3712   2048 R  98.7   0.1  21:12.40 gzip
   1312 pos       20   0 4821340 819200  41232 S  41.5  20.3 131:03.20 pos
    902 mysql     20   0 1622340 460800  23810 S  22.1  11.4  88:41.07 mariadbd
   4118 root      20   0   11280   4224   3456 D   9.3   0.1   2:04.18 tar
```

Ada tiga temuan. Pertama, `gzip` memakai hampir satu inti penuh dan sudah berjalan 21 menit, padahal biasanya pukul 10.00 tidak ada proses ini. Kedua, `wa` 29,1%: CPU sering menganggur karena menunggu disk, dan `tar` berstatus `D` (menunggu disk). Ketiga, CPU masih 22,5% menganggur, jadi kasir lambat **bukan** hanya karena CPU habis, melainkan karena berebut disk dengan `tar`. Load 5,84 tetap tinggi karena proses berstatus `D` ikut dihitung. Insiden ini dipakai sebagai contoh lengkap di subbab metode.

### Di Linux

Untuk melihat proses terbesar tanpa layar interaktif, pakai `ps` yang diurutkan.

```bash
ps -eo pid,ni,%cpu,%mem,cmd --sort=-%cpu | head -5
```

Kolom `NI` adalah nilai *nice* (prioritas), yang akan Anda pakai di minggu 14.

<div class="misi" data-id="mg13-4" data-pilihan="gzip (PID 4120)|pos (PID 1312)|mariadbd (PID 902)|tar (PID 4118)" data-h="3730084450" markdown="1">

Pada cuplikan `top` di atas, proses mana yang memakai CPU paling besar dan tidak biasa ada di jam buka toko?

<div class="petunjuk" markdown="1">Lihat kolom %CPU dan TIME+. Aplikasi kasir dan database memang selalu berjalan.</div>

</div>

<div class="misi" data-id="mg13-5" data-pilihan="Server aman karena CPU masih 22,5% menganggur|Beban sedang naik dan ada proses yang antre atau menunggu disk melebihi jumlah inti|Load average tidak bermakna di server 4 inti" data-h="76364268" markdown="1">

Server 4 inti menunjukkan `load average: 5.84, 4.97, 2.66`. Kesimpulan mana yang benar?

<div class="petunjuk" markdown="1">Bandingkan angka 1 menit dengan jumlah inti, lalu bandingkan angka 1 menit dengan 15 menit.</div>

</div>

<div class="misi" data-id="mg13-6" data-dec="1" data-h="3175195536" markdown="1">

Di server distributor, `top` menunjukkan proses rekap piutang dengan `%CPU` 340. Kira-kira berapa **inti** CPU yang sedang dipakai proses itu?

<div class="petunjuk" markdown="1">Di kolom %CPU per proses, 100 berarti satu inti penuh.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.3</span> Memori dan disk: free, vmstat dan df <span class="sub-progres"></span></summary>

Modul 3 menjelaskan memori virtual, swap dan sistem berkas. Minggu ini Anda memakai pengetahuan itu untuk menilai kesehatan server dengan cepat.

### Memori dengan free

```bash
free -m
```

```text
               total        used        free      shared  buff/cache   available
Mem:            3936        1650         420          45        1866        2180
Swap:           2047           0        2047
```

Kolom yang menentukan adalah **available**: perkiraan memori yang masih bisa dipakai aplikasi baru tanpa swap, termasuk *page cache* yang bisa dibuang. Kolom `free` yang kecil itu normal karena Linux sengaja memakai RAM kosong sebagai cache disk. Kolom `used`, `free` dan `buff/cache` berjumlah `total` (1650 + 420 + 1866 = 3936).

Swap yang terpakai sedikit dan tidak berubah bukan masalah. Yang berbahaya adalah swap yang **terus bergerak**: halaman dipindah keluar-masuk disk tanpa henti. Itu disebut *thrashing*, dan waktu respons bisa naik sepuluh kali lipat.

### Gerak sistem dengan vmstat

`vmstat 5 3` mencetak keadaan sistem setiap 5 detik sebanyak 3 kali. Baris pertama adalah rata-rata sejak server menyala, bukan keadaan sekarang, jadi baca baris kedua dan seterusnya.

```text
procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 1  0      0 430080  48120 1862400    0    0    15    42  260  490  6  2 91  1  0
 3  2      0 215440  48120 2033880    0    0 48210  9120 2410 3980 41  7 23 29  0
 4  2      0 213900  48120 2034020    0    0 47960  9300 2390 4010 42  7 22 29  0
```

| Kolom | Arti | Tanda bahaya |
|---|---|---|
| `r` | Proses yang siap jalan (antre CPU) | Terus lebih besar dari jumlah inti |
| `b` | Proses yang tertahan menunggu I/O | Terus di atas 0 |
| `si`, `so` | KiB per detik dari/ke swap | Terus di atas 0: memori kurang |
| `bi`, `bo` | Blok dibaca dari/ditulis ke disk | Jauh di atas baseline |
| `wa` | Persentase CPU menunggu I/O | Di atas 10–20% |

Baris kedua dan ketiga di atas menunjukkan disk sibuk membaca (`bi` sekitar 48.000) dan `wa` 29%, sementara `si` dan `so` nol. Jadi masalahnya disk, bukan memori. Untuk melihat disk mana yang sibuk dan berapa lama antreannya, ada `iostat -x` dari paket `sysstat` (perlu dipasang dengan `sudo apt install sysstat`); kolom `%util` yang mendekati 100 berarti disk penuh pekerjaan.

### Ruang disk dengan df

```bash
df -h /
```

```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda2        39G   35G  2.1G  95% /
```

`Use%` di atas 90% adalah peringatan. Ketika mencapai 100%, aplikasi yang menulis akan gagal dengan pesan *No space left on device*: kasir tidak bisa menyimpan struk, database berhenti menulis, bahkan log tidak tercatat. Perhatikan bahwa 35G + 2,1G tidak sama dengan 39G. Sistem berkas ext4 menyisihkan sekitar 5% ruang sebagai **cadangan untuk root** (*reserved blocks*), agar layanan sistem masih bisa menulis ketika pengguna biasa sudah kehabisan ruang. Selain ruang, sistem berkas juga bisa kehabisan *inode* (jatah jumlah berkas): periksa dengan `df -i` bila ada jutaan berkas kecil.

Angka ruang disk paling berguna bila dilihat sebagai tren. Bila sisa ruang 7,0 GB dan log bertambah 0,5 GB per hari, disk penuh dalam 14 hari. Hitungan sederhana seperti ini memberi waktu pemilik usaha untuk memutuskan sebelum insiden terjadi.

<div class="misi" data-id="mg13-7" data-dec="1" data-h="1266652437" markdown="1">

Berdasarkan keluaran `free -m` di atas, berapa persen RAM yang masih **tersedia** (available) untuk aplikasi? Tulis dengan satu desimal.

<div class="petunjuk" markdown="1">Pakai kolom available, bukan free: 2180 / 3936 × 100.</div>

</div>

<div class="misi" data-id="mg13-8" data-pilihan="Memori kurang, karena kolom free kecil|Disk sibuk dan menjadi hambatan, karena bi dan wa tinggi sementara si dan so nol|CPU habis, karena r lebih dari 0" data-h="2013176653" markdown="1">

Baca baris kedua dan ketiga keluaran `vmstat` di atas. Apa kesimpulan yang paling tepat?

<div class="petunjuk" markdown="1">Abaikan baris pertama (rata-rata sejak menyala). Lihat kolom swap (si, so), io (bi, bo) dan wa.</div>

</div>

<div class="misi" data-id="mg13-9" data-pilihan="Ada berkas tersembunyi yang tidak dihitung df|Sistem berkas menyisihkan cadangan ruang untuk root|df membulatkan angka secara salah" data-h="3136407821" markdown="1">

Pada `df -h` di atas, Size 39G, Used 35G, Avail 2.1G. Mengapa Used + Avail tidak sama dengan Size?

<div class="petunjuk" markdown="1">Sekitar 5% ruang ext4 hanya boleh dipakai root.</div>

</div>

<div class="misi" data-id="mg13-10" data-dec="0" data-h="401286136" markdown="1">

Server kafe menunjukkan sisa ruang disk 7,0 GB. Log pesanan online bertambah 0,5 GB per hari. Dalam berapa **hari** disk penuh bila tidak ada tindakan?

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

```text
● pos.service - Aplikasi kasir (POS)
     Loaded: loaded (/etc/systemd/system/pos.service; enabled; preset: enabled)
     Active: active (running) since Thu 2026-12-17 08:02:11 WIB; 2h 19min ago
   Main PID: 1312 (pos)
      Tasks: 9 (limit: 4558)
     Memory: 812.4M (peak: 815.0M)
        CPU: 2h 11min 3.204s
     CGroup: /system.slice/pos.service
             └─1312 /opt/pos/bin/pos --port 8080

Dec 17 10:19:12 kasir-srv pos[1312]: WARN POST /api/transaksi selesai 2410 ms (batas 500 ms)
Dec 17 10:19:40 kasir-srv pos[1312]: WARN POST /api/transaksi selesai 2288 ms (batas 500 ms)
```

| Baris | Yang dibaca |
|---|---|
| `Loaded` | Lokasi berkas unit; `enabled` berarti otomatis jalan saat server menyala |
| `Active` | `active (running)`, `inactive (dead)` atau `failed`, beserta sejak kapan |
| `Main PID` | Nomor proses utama, untuk dicocokkan dengan `top` |
| `Memory`, `CPU` | Total pemakaian layanan (semua prosesnya) |
| Baris log di bawah | Catatan terakhir layanan ini |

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

Tingkat pesan (*priority*) ada delapan, dari 0 `emerg` sampai 7 `debug`; `err` adalah tingkat 3. Opsi `-p err` menampilkan tingkat 0 sampai 3. Selain journal, Ubuntu Server masih menulis beberapa berkas teks di `/var/log`, misalnya `/var/log/auth.log` untuk catatan login dan `sudo`. Log aplikasi buatan vendor sering ditulis ke foldernya sendiri, misalnya `/var/log/app/`.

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

Dalam 73 detik setelah backup dimulai, kasir mulai melambat. Urutan waktu seperti ini belum membuktikan sebab-akibat, tetapi memberi dugaan kuat yang bisa diuji.

Tiga kebiasaan membuat garis waktu bisa dipercaya. Pertama, catat jam keluhan dari pengguna, lalu cari log beberapa menit **sebelum** jam itu, karena penyebab hampir selalu mendahului keluhan. Kedua, pastikan jam server benar (`timedatectl` menampilkan zona waktu dan status sinkronisasi); jam yang meleset 10 menit akan menyesatkan seluruh analisis. Ketiga, simpan cuplikan log yang Anda pakai sebagai bukti, misalnya dengan `journalctl -u pos --since "10:00" > bukti-pos.txt`, sebab log lama bisa terhapus otomatis bila ruangnya dibatasi.

Kebiasaan yang sama berlaku di kasus lain. Di klinik, keluhan "rekam medis tidak bisa dibuka pukul 08.10" dicocokkan dengan `journalctl -u` layanan rekam medis dan database antara 08.00 dan 08.10. Di distributor, laporan "sinkron cabang gagal semalam" dicari dengan `journalctl -p err --since yesterday`.

<div class="misi" data-id="mg13-11" data-h="1590525609,1636029557" markdown="1">

Anda ingin melihat **pesan kernel** saja di journal, misalnya catatan OOM killer. Opsi apa yang ditambahkan pada `journalctl`? Tulis opsinya saja.

<div class="petunjuk" markdown="1">Opsinya satu huruf, huruf pertama dari kata kernel.</div>

</div>

<div class="misi" data-id="mg13-12" data-pilihan="Layanan dihentikan staf dengan systemctl stop|Kernel mematikan layanan karena memori server habis|Berkas unit layanan rusak sehingga tidak bisa dibaca" data-h="2745426330" markdown="1">

`systemctl status mariadb` di server klinik menampilkan `Active: failed (Result: oom-kill)`. Apa yang terjadi?

<div class="petunjuk" markdown="1">oom adalah singkatan out of memory.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.5</span> Baseline: merekam kondisi normal <span class="sub-progres"></span></summary>

"CPU 60%" itu tinggi atau normal? Tidak ada jawaban umum. Bagi server kasir yang biasanya 20%, angka 60% patut dicurigai. Bagi server laporan yang setiap malam bekerja keras, 60% mungkin biasa. **Baseline** adalah rekaman angka kondisi normal sebuah server pada waktu tertentu, yang dipakai sebagai pembanding ketika ada keluhan.

Tanpa baseline, penanganan insiden menjadi tebak-tebakan. Anda melihat `wa` 5% dan tidak tahu apakah itu baru atau sudah sejak dulu. Anda juga tidak bisa menulis bukti sebelum–sesudah yang meyakinkan, karena tidak tahu angka normal yang menjadi tujuan perbaikan.

### Apa yang direkam

| Sumber daya | Angka | Perintah |
|---|---|---|
| CPU | Rata-rata dan puncak utilisasi, load average | `vmstat`, `uptime` |
| Memori | Available, swap terpakai, `si`/`so` | `free -h`, `vmstat` |
| Disk | `Use%` tiap sistem berkas, `wa`, `bi`/`bo` | `df -h`, `vmstat` |
| Layanan | Status layanan penting, waktu respons | `systemctl`, skrip uji |
| Akses | Pemilik, grup dan izin berkas data penting | `ls -l`, `id` |

Rekam pada saat yang mewakili. Sinar Jaya punya dua pola: jam sibuk kasir (10.00–12.00) dan jam laporan (17.00). Baseline yang hanya diambil pukul 07.00 saat toko tutup akan membuat semua angka jam sibuk tampak tidak normal. Untuk kartu kasus Anda, lihat kolom pola beban di kartu: klinik sibuk pagi, hotel sibuk saat check-in sore, bimbel sibuk malam hari.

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

Dengan tabel ini, angka `wa` 29% dan respons 2.400 ms di subbab sebelumnya langsung terlihat sebagai penyimpangan besar. Baseline juga perlu diperbarui: setelah aplikasi diperbarui atau cabang bertambah, angka normal berubah.

### Dari baseline ke ambang peringatan

Baseline juga dipakai untuk menetapkan **ambang** (*threshold*): angka yang, bila terlewati, perlu diperiksa sebelum pengguna mengeluh. Aturan praktis yang mudah dijelaskan kepada pemilik: waspada bila sebuah angka dua kali lipat dari normalnya selama lebih dari beberapa menit, dan bertindak bila indikator layanan (misalnya respons kasir) melewati target SLO. Untuk ruang disk, ambangnya biasanya tetap, misalnya 80% waspada dan 90% bertindak, karena disk yang penuh tidak pulih sendiri.

Alat pemantauan seperti Munin atau Nagios (dibahas di dokumentasi Ubuntu Server) melakukan ini secara otomatis dan mengirim peringatan. Usaha kecil sering belum memakainya. Di modul ini Anda melakukannya secara manual agar paham apa yang sebenarnya diukur alat-alat itu.

### Coba: catat kondisi normal

Dasbor di bawah adalah server simulasi kasir-srv milik toko bangunan. Perhatikan grafiknya beberapa saat, lalu tekan **Catat baseline** dan tunggu 60 detik. Salin hasilnya ke catatan Anda.

<div class="w" data-widget="incident" data-scenario="baseline"></div>

<div class="misi" data-id="mg13-13" data-goal="baseline-saved" markdown="1">

Catat **baseline** server simulasi sampai hasil rata-rata 60 detiknya muncul.

</div>

<div class="misi" data-id="mg13-14" data-dec="0" data-h="367583803" markdown="1">

Seorang mahasiswa menjalankan `vmstat 10 360 > baseline-vmstat.txt`. Berapa **menit** lamanya rekaman itu?

<div class="petunjuk" markdown="1">10 detik × 360 kali, lalu ubah ke menit.</div>

</div>

<div class="misi" data-id="mg13-15" data-pilihan="Karena baris pertama adalah rata-rata sejak server menyala, bukan keadaan saat ini|Karena baris pertama selalu berisi nol|Karena baris pertama hanya mengukur CPU" data-h="1600976163" markdown="1">

Mengapa baris data pertama `vmstat` sebaiknya tidak dipakai saat menghitung rata-rata baseline?

<div class="petunjuk" markdown="1">Baca kembali penjelasan vmstat di subbab memori dan disk.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.6</span> Metode tujuh langkah <span class="sub-progres"></span></summary>

**Insiden** (*incident*) adalah kejadian yang mengganggu layanan atau mengancam data. Menangani insiden secara acak berisiko: Anda bisa memperbaiki gejala yang salah, merusak layanan lain, dan tidak punya bukti apa pun untuk dilaporkan. Modul ini memakai metode tujuh langkah yang sama untuk setiap insiden, dan laporan ALP Anda disusun mengikuti langkah-langkah ini.

| Langkah | Pertanyaan | Bukti yang dihasilkan |
|---|---|---|
| 1. Keluhan pengguna | Siapa mengeluh, kapan, apa kata-katanya? | Kutipan keluhan dan waktunya |
| 2. Data (ukur dulu) | Angka apa yang menyimpang dari baseline? | Keluaran perintah **sebelum** tindakan |
| 3. Akar masalah | Apa penyebab sebenarnya, bukan gejalanya? | Bukti yang mengaitkan penyebab dan gejala |
| 4. Prinsip SO | Mekanisme SO apa yang terlibat? | Penjelasan singkat dengan konsep kuliah |
| 5. Tindakan | Apa yang diubah, dengan perintah apa? | Perintah persis dan waktunya |
| 6. Verifikasi sebelum–sesudah | Apakah angka kembali ke normal? | Keluaran perintah yang sama **sesudah** tindakan |
| 7. Dampak dan pencegahan | Apa arti insiden ini bagi usaha, dan bagaimana agar tidak terulang? | Paragraf untuk pemilik dan pencegahan yang diuji |

Dua aturan utama. Pertama, jangan bertindak sebelum mengukur: tanpa data sebelum, langkah 6 tidak mungkin dilakukan. Kedua, verifikasi memakai **perintah yang sama** dengan pengukuran awal, supaya perbandingannya adil.

### Contoh lengkap: kasir lambat di pagi hari

**1. Keluhan.** Pukul 10.18, Ani (kasir): "Setiap simpan transaksi butuh 2–3 detik, antrean sampai pintu."

**2. Data.** Pukul 10.21, `uptime` menunjukkan load 5,84 pada server 4 inti (baseline 0,9). `top` menunjukkan `gzip` 98,7% CPU dan `tar` berstatus `D`; `wa` 29,1% (baseline 1%). `vmstat 5 3` menunjukkan `bi` sekitar 48.000 dengan `si`/`so` nol. Log `pos` mencatat transaksi 2.288–2.410 ms (baseline 120 ms). RAM dan disk normal.

**3. Akar masalah.** Journal menunjukkan `backup-harian.service` mulai pukul 10.00. Pemeriksaan jadwalnya:

```bash
systemctl list-timers backup-harian.timer
cat /etc/systemd/system/backup-harian.timer
```

```text
NEXT                        LEFT     LAST                        PASSED    UNIT                ACTIVATES
Fri 2026-12-18 10:00:00 WIB 23h left Thu 2026-12-17 10:00:02 WIB 21min ago backup-harian.timer backup-harian.service

[Unit]
Description=Jadwal backup harian

[Timer]
OnCalendar=*-*-* 10:00:00
Persistent=true

[Install]
WantedBy=timers.target
```

Jadwal backup yang seharusnya 22.00 tertulis 10.00. Teknisi mengubahnya saat uji coba minggu lalu dan lupa mengembalikannya. Backup membaca seluruh data dan memampatkannya, sehingga berebut disk dan CPU dengan kasir tepat di jam sibuk.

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

**7. Dampak dan pencegahan.** Kasir melambat sekitar 25 menit (10.00–10.25) pada jam sibuk; antrean memanjang, tidak ada transaksi yang hilang. Backup hari ini berjalan pukul 22.00. Pencegahan: jadwal backup dikembalikan ke 22.00 dan setiap perubahan jadwal server dicatat dan diperiksa orang kedua.

### Coba: insiden pertama

Kini giliran Anda dengan insiden yang berbeda. Dewi (pemilik) mengeluh kasir bisa membuka data keuangan. Ikuti ketujuh langkah di simulator; tombol perintah membantu Anda di mode latihan. Perhatikan bahwa grafik server tetap normal: insiden akses tidak terlihat di CPU atau memori.

<div class="w" data-widget="incident" data-scenario="akses"></div>

<div class="misi" data-id="mg13-16" data-pilihan="Langsung restart server|Ukur dulu dengan perintah pemantauan|Tanya AI apa perintah yang benar" data-h="1216089432" markdown="1">

Keluhan masuk. Langkah pertama yang benar setelah mencatat keluhan?

<div class="petunjuk" markdown="1">Tanpa data sebelum, Anda tidak bisa membuktikan perbaikan.</div>

</div>

<div class="misi" data-id="mg13-17" data-goal="inc-akses-fixed" markdown="1">

Perbaiki masalah aksesnya di simulator.

</div>

<div class="misi" data-id="mg13-18" data-goal="inc-akses-verified" markdown="1">

**Buktikan** perbaikannya dengan uji ulang setelah tindakan.

<div class="petunjuk" markdown="1">Coba lagi membaca berkas sebagai kasir. Sekarang harus ditolak.</div>

</div>

<div class="misi" data-id="mg13-19" data-goal="inc-report" markdown="1">

Nyalakan **ketujuh** langkah, termasuk menulis dampak bagi usaha, lalu salin laporan otomatisnya ke log belajar Anda sebagai contoh bentuk laporan.

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">13.7</span> Melapor kepada pemilik dan log belajar <span class="sub-progres"></span></summary>

Penanganan insiden belum selesai sebelum pemilik usaha memahami apa yang terjadi. Pemilik tidak membaca keluaran `top`; ia perlu tahu apa yang terganggu, berapa lama, berapa kerugiannya, apa yang sudah dilakukan dan apa yang perlu ia putuskan.

### Menulis untuk pemilik usaha

Bandingkan dua ringkasan untuk insiden backup di atas.

> **Kurang tepat:** "Load average 5,84 dan iowait 29% karena gzip dan tar dari backup-harian.service dengan OnCalendar 10:00. Sudah di-stop dan timer di-override ke 22:00."

> **Tepat:** "Pukul 10.00–10.25, kasir melambat dari normalnya 0,1 detik menjadi sekitar 2,4 detik per transaksi karena backup otomatis berjalan di jam sibuk. Tidak ada transaksi yang hilang. Backup sudah dipindah kembali ke pukul 22.00 dan kasir normal sejak 10.25. Saran: setiap perubahan jadwal server dicatat dan diperiksa ulang oleh orang kedua."

Ringkasan yang tepat memuat lima hal: **apa** yang terganggu (dalam bahasa layanan), **berapa lama** dan seberapa parah (dengan angka sebelum–sesudah yang dipahami awam), **penyebab** dalam satu kalimat, **apa yang sudah dilakukan**, dan **saran pencegahan** atau keputusan yang diminta. Detail teknis tetap ada di laporan per insiden (langkah 2–6) sebagai bukti, tetapi tidak di paragraf untuk pemilik.

Hubungkan dampak dengan uang, waktu, pelanggan atau kepercayaan. "Dua transaksi hilang" lebih jelas daripada "proses pos terminasi". "Data laba bisa dibaca semua kasir sejak awal bulan" lebih jelas daripada "izin 644".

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

Entri yang kuat memperlihatkan sumber, verifikasi dan refleksi. Rubrik ALP menilainya sebagai berikut: log yang tidak ada atau dibuat sekaligus di akhir mendapat D; log yang ada tetapi tidak berkala atau tanpa verifikasi mendapat C; log berkala dengan setiap jawaban AI diverifikasi dan refleksi yang menyebut apa yang akan diubah mendapat B; jenjang A menambahkan evaluasi strategi belajar, misalnya membandingkan apakah membaca `man` lebih efektif daripada bertanya AI untuk jenis masalah tertentu. Log yang ditulis dalam satu malam mudah dikenali dari tanggal dan gaya tulisannya.

<div class="misi" data-id="mg13-20" data-pilihan="Proses pos mendapat SIGKILL dari kernel pada 12.41 dan 13.15|Pukul 12.41 dan 13.15 aplikasi kasir tertutup sendiri, dua transaksi hilang; penyebabnya program sinkron stok yang memakan memori, kini sudah dibatasi|RAM 99% dan swap 1.500 MiB sehingga OOM killer aktif" data-h="1938147300" markdown="1">

Kalimat mana yang paling tepat untuk ringkasan kepada pemilik usaha?

<div class="petunjuk" markdown="1">Pemilik perlu tahu apa yang terganggu, kapan, kerugiannya, penyebab singkat, dan apa yang sudah dilakukan, tanpa istilah teknis.</div>

</div>

<div class="misi" data-id="mg13-21" data-pilihan="Mencari cara membatasi CPU. Sumber: AI. Berhasil.|Mencari cara membatasi CPU. AI menyarankan CPUQuota=30%. Saya uji di VM: respons turun dari 2.300 ke 170 ms, tetapi laporan selesai jauh lebih lama. Lain kali saya bandingkan juga CPUWeight.|Menulis semua entri log di akhir modul agar rapi dan lengkap" data-h="3719044815" markdown="1">

Entri log belajar mana yang memenuhi jenjang B kriteria Strategi belajar mandiri?

<div class="petunjuk" markdown="1">Jenjang B meminta sumber, verifikasi jawaban AI, dan refleksi apa yang akan diubah, diisi berkala.</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Indikator layanan (waktu respons, ketersediaan, tingkat kesalahan) menerjemahkan kesehatan server ke bahasa bisnis; SLA mengubah persentase ketersediaan menjadi waktu henti yang diizinkan.
- Utilisasi CPU mengukur seberapa sibuk CPU; load average mengukur antrean proses (termasuk yang menunggu disk) dan dibaca terhadap jumlah inti.
- `%CPU` per proses bisa melebihi 100 di server multi-inti; `wa` tinggi berarti disk menjadi hambatan.
- Di `free`, yang menentukan adalah kolom available; swap yang terus bergerak (`si`/`so`) menandakan memori kurang.
- `df -h` menunjukkan ruang tiap sistem berkas; 100% berarti penulisan gagal dengan *No space left on device*.
- `systemctl status` dan `journalctl` (`-u`, `-k`, `-p`, `--since`) memberi status layanan dan garis waktu kejadian.
- Baseline adalah angka normal pada jam yang mewakili; tanpa baseline tidak ada bukti sebelum–sesudah.
- Tujuh langkah: keluhan, data, akar masalah, prinsip SO, tindakan, verifikasi sebelum–sesudah, dampak dan pencegahan.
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
| Load average | Rata-rata jumlah proses yang berjalan, antre CPU atau menunggu disk dalam 1, 5, 15 menit |
| I/O wait (`wa`) | Persentase waktu CPU menganggur karena menunggu disk |
| Thrashing | Keadaan ketika halaman memori terus dipindah ke dan dari swap sehingga sistem sangat lambat |
| Unit systemd | Objek yang dikelola systemd, misalnya layanan (*service*) atau jadwal (*timer*) |
| Journal | Kumpulan log sistem yang dikelola `systemd-journald` dan dibaca dengan `journalctl` |
| Baseline | Rekaman angka kondisi normal server sebagai pembanding |
| Insiden (*incident*) | Kejadian yang mengganggu layanan atau mengancam data |
| Log belajar | Catatan berkala tentang masalah, sumber, verifikasi dan refleksi belajar |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

- **Wajib.** R6 Shotts, *The Linux Command Line*, bab 10 "Processes" (bagian `ps`, `top` dan sinyal). Gratis: https://linuxcommand.org/tlcl.php
- **Wajib.** R3 Canonical, *Ubuntu Server documentation*, bagian How-to, Observability (misalnya "Install Logwatch" untuk ringkasan log harian). https://documentation.ubuntu.com/server/
- **Pendalaman.** R2 Arpaci-Dusseau, OSTEP, bab 7 "CPU Scheduling" (bagian metrik *turnaround time* dan *response time*). https://pages.cs.wisc.edu/~remzi/OSTEP/
- **Pendalaman.** R1 Tomsho, *Guide to Operating Systems*, bagian pemeliharaan dan pemantauan kinerja sistem operasi.
- **Pendalaman.** R4 Silberschatz dkk., bab 20 "The Linux System" (proses dan manajemen sumber daya di Linux).
- Referensi perintah: `man top`, `man vmstat`, `man journalctl`, `man systemctl` di server Anda.

</details>


<div class="kode-selesai" data-week="13"></div>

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
2. Ikuti tujuh langkah metode. Simpan data sebelum dan sesudah.
3. Tulis laporan insiden 1 halaman.

**Hasilnya:** Laporan insiden 1 halaman + entri log belajar.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](../tugas/alp.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Kualitas ide/gagasan">CPL-3.1</span> Penerapan mekanisme SO
- <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Strategi belajar mandiri
