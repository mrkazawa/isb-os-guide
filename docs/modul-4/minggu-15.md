# Minggu 15 · Disk penuh dan akses salah

<span class="lbl wk">Mg 15</span> <span class="lbl sub" title="Mahasiswa mampu menerapkan prinsip kerja sistem operasi dalam pengelolaan sumber daya komputer (CPU, memori, penyimpanan, akses) untuk menangani insiden layanan server kasus bisnisnya secara mandiri, dengan bukti data sebelum–sesudah dan laporan dampak bagi organisasi.">CPMK-1.4</span> [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](../tugas/alp.md)

<div class="hook" markdown="1">
Akuntan tidak bisa membuat laporan bulanan: "No space left on device". Disk penuh oleh log yang tidak pernah dirotasi. Menghapus log menyelesaikannya hari ini, tetapi bulan depan disk penuh lagi. Di minggu yang sama, staf gudang yang sudah keluar ternyata masih bisa masuk ke server. Minggu ini Anda belajar membedakan **memadamkan** dan **mencegah** untuk penyimpanan dan akses, lalu berlatih menghadapi insiden yang tidak Anda ketahui jenisnya.
</div>

<div class="tw" style="--c1:37.9%;--c2:42.1%;--c3:20.0%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 15.1–15.6, jalankan simulatornya dan selesaikan 19 misi.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 15<br>• Tukar skenario: menangani insiden buatan rekan di VM<br>• Check-in ALP: umpan balik tertulis | Menindaklanjuti umpan balik check-in pada laporan ALP |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menelusuri penyebab disk penuh dari `df` ke berkas penyebab dengan `du` dan `find`, termasuk berkas terhapus yang masih terbuka.
- Membaca dan menyusun konfigurasi `logrotate` serta membatasi ukuran journal secara permanen.
- Merancang backup sebagai pencegahan dengan konsep RPO, RTO dan aturan 3-2-1, lalu menguji pemulihannya.
- Mengelola siklus hidup akun pengguna (buat, grup, hak sudo, kunci dan kedaluwarsa) dengan prinsip *least privilege*.
- Mendiagnosis insiden yang belum dikenal secara sistematis per sumber daya.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Misi terbuka berurutan; jawaban salah membuka petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">15.1</span> Disk penuh: dari df ke berkas penyebab <span class="sub-progres"></span></summary>

Disk yang penuh tidak membuat server lambat sedikit demi sedikit. Ia membuat operasi tulis gagal seketika: kasir tidak bisa menyimpan struk, database berhenti menerima transaksi, laporan gagal dibuat, dan log berhenti mencatat sehingga Anda kehilangan bukti. SO tidak menghapus apa pun sendiri. Selama ada program yang terus menulis tanpa ada yang membersihkan, disk pasti penuh suatu hari.

Penyebabnya di usaha kecil hampir selalu salah satu dari empat: log yang tidak dirotasi, backup lokal tanpa retensi, berkas unggahan atau laporan yang menumpuk (misalnya PDF laporan harian bertahun-tahun atau tugas siswa di LMS bimbel), dan berkas sementara yang lupa dihapus. Mengetahui empat tersangka ini mempercepat penelusuran, tetapi tetap buktikan dengan angka sebelum menghapus apa pun.

### Langkah 1: sistem berkas mana yang penuh

```bash
df -h
```

```text
Filesystem      Size  Used Avail Use% Mounted on
tmpfs           394M  1.3M  393M   1% /run
/dev/sda2        39G   37G     0 100% /
/dev/sda1       1.1G  6.2M  1.1G   1% /boot/efi
```

Partisi `/` penuh. Perhatikan `Avail` 0 walaupun `Used` 37G dari 39G: sisa ruangnya adalah cadangan root yang dibahas minggu lalu.

### Langkah 2: folder mana yang besar

`du` (*disk usage*) menghitung ukuran folder. Telusuri dari atas ke bawah, satu tingkat setiap kali, dan selalu ikuti folder terbesar.

```bash
sudo du -xh --max-depth=1 / | sort -h
```

```text
16K     /lost+found
7.0M    /etc
180M    /boot
300M    /home
1.2G    /opt
4.1G    /usr
6.2G    /srv
25G     /var
37G     /
```

```bash
sudo du -xh --max-depth=1 /var | sort -h
```

```text
900M    /var/cache
1.6G    /var/log
5.6G    /var/lib
17G     /var/backups
25G     /var
```

| Opsi | Arti |
|---|---|
| `-x` | Tetap di satu sistem berkas (tidak ikut menghitung disk lain yang terpasang) |
| `-h` | Ukuran mudah dibaca (K, M, G) |
| `--max-depth=1` | Hanya satu tingkat folder di bawahnya |
| `sort -h` | Urutkan dari kecil ke besar sesuai satuan |

Jalankan dengan `sudo`, karena tanpa hak root beberapa folder tidak bisa dibaca dan totalnya keliru. Di Sinar Jaya, penyebabnya ternyata `/var/backups/toko`: skrip backup lokal menulis satu arsip setiap malam sejak awal November dan tidak pernah menghapus yang lama. Ironisnya, backup yang seharusnya melindungi data justru menghentikan kasir.

Untuk mencari berkas tunggal yang besar di mana pun, pakai `find`:

```bash
sudo find / -xdev -type f -size +1G -exec ls -lh {} \;
```

Alat interaktif `ncdu` (pasang dengan `sudo apt install ncdu`, jalankan `sudo ncdu -x /`) menampilkan hal yang sama sebagai daftar yang bisa ditelusuri dengan panah, berguna bila foldernya bertingkat-tingkat.

### Jebakan: df penuh, du tidak

Kadang `df` menunjukkan 100% tetapi jumlah `du` jauh lebih kecil. Penyebab paling umum: berkas besar sudah dihapus dengan `rm`, tetapi masih **dibuka** oleh proses yang berjalan. Sistem berkas baru membebaskan ruang setelah tidak ada proses yang memegangnya. Berkas seperti ini bisa dicari:

```bash
sudo lsof +L1
```

```text
COMMAND  PID USER   FD   TYPE DEVICE   SIZE/OFF NLINK   NODE NAME
pos     1312  pos    5w   REG    8,2 7516192768     0 524311 /var/log/app/debug.log (deleted)
```

Ruang 7 GB itu baru kembali setelah layanan `pos` di-restart. Karena itu, untuk mengosongkan log yang **sedang ditulis**, lebih aman memotong isinya daripada menghapus berkasnya: `sudo truncate -s 0 /var/log/app/debug.log`. Berkasnya tetap ada, proses tetap menulis ke berkas yang sama, dan ruangnya langsung kembali.

### Sebelum menghapus, tanyakan dulu

Berkas besar belum tentu sampah. Arsip backup, berkas database (`/var/lib/mysql`) atau laporan pajak bisa sangat besar dan sangat penting. Sebelum menghapus, jawab tiga pertanyaan: berkas ini milik layanan apa (`ls -l` menunjukkan pemilik), apakah masih dipakai (`lsof` atau log layanan), dan apakah ada salinannya. Menghapus berkas database untuk "melegakan disk" adalah cara tercepat mengubah insiden ringan menjadi bencana. Bila ragu, pindahkan dulu ke disk lain atau mampatkan dengan `gzip`, lalu laporkan kepada pemilik.

<div class="misi" data-id="mg15-1" data-pilihan="/var/cache|/var/log|/var/lib|/var/backups" data-h="2561179859" markdown="1">

Berdasarkan keluaran `du` untuk `/var` di atas, folder mana yang ditelusuri berikutnya?

<div class="petunjuk" markdown="1">Selalu ikuti folder terbesar satu tingkat demi satu tingkat.</div>

</div>

<div class="misi" data-id="mg15-2" data-pilihan="du salah hitung karena tidak memakai sudo|Ada berkas besar yang sudah dihapus tetapi masih dibuka oleh proses|Disk rusak dan harus diganti" data-h="2500775573" markdown="1">

Server klinik: `df -h` menunjukkan `/` 100% (37G terpakai), tetapi `sudo du -xh --max-depth=1 /` hanya berjumlah 30G. Kemarin staf menghapus berkas log besar dengan `rm`. Penjelasan yang paling mungkin?

<div class="petunjuk" markdown="1">Ruang berkas baru dibebaskan ketika tidak ada lagi proses yang membukanya. Perintah mana yang mencari berkas seperti itu?</div>

</div>

<div class="misi" data-id="mg15-3" data-pilihan="sudo rm /var/log/app/debug.log|sudo truncate -s 0 /var/log/app/debug.log|sudo chmod 000 /var/log/app/debug.log" data-h="707871685" markdown="1">

Log debug sebesar 9 GB masih terus ditulis oleh aplikasi kasir. Cara mana yang **langsung** membebaskan ruangnya tanpa me-restart kasir?

<div class="petunjuk" markdown="1">Menghapus berkas yang masih dibuka tidak langsung membebaskan ruang.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">15.2</span> Log dan rotasi: logrotate dan batas journal <span class="sub-progres"></span></summary>

Log adalah bukti, jadi tidak boleh dimatikan. Tetapi log juga tumbuh tanpa batas. Jalan tengahnya adalah **rotasi log** (*log rotation*): log yang sedang dipakai secara berkala diganti berkas baru, yang lama diberi nomor, dimampatkan, dan yang terlalu tua dihapus. Hasilnya, ruang yang dipakai log punya batas atas yang bisa dihitung.

### logrotate

Di Ubuntu, rotasi berkas log dikerjakan `logrotate`, yang dijalankan sekali sehari oleh `logrotate.timer`. Aturan umumnya di `/etc/logrotate.conf`, dan setiap aplikasi menaruh aturannya sendiri di `/etc/logrotate.d/`. Contoh untuk log aplikasi kasir Sinar Jaya:

```text
/var/log/app/*.log {
    daily
    maxsize 500M
    rotate 7
    compress
    missingok
    notifempty
    copytruncate
}
```

| Baris | Arti |
|---|---|
| `/var/log/app/*.log` | Berkas yang diatur: semua `.log` di folder itu |
| `daily` | Rotasi setiap hari (alternatif: `weekly`, `monthly`) |
| `maxsize 500M` | Rotasi lebih awal bila berkas melewati 500 MB, saat logrotate dijalankan |
| `rotate 7` | Simpan 7 berkas lama; yang ke-8 dihapus |
| `compress` | Mampatkan berkas lama dengan gzip (`debug.log.1.gz`) |
| `missingok` | Jangan anggap kesalahan bila berkas tidak ada |
| `notifempty` | Jangan rotasi berkas kosong |
| `copytruncate` | Salin isi lalu kosongkan berkas asli, agar aplikasi tetap menulis ke berkas yang sama |

`copytruncate` dipakai untuk aplikasi yang tidak bisa diminta membuka ulang berkas lognya. Risikonya kecil: baris yang ditulis tepat di antara penyalinan dan pengosongan bisa hilang. Aplikasi yang mendukung sinyal pembuka ulang (misalnya nginx) memakai `create` dan perintah `postrotate` sebagai gantinya. Karena logrotate bawaan hanya berjalan sekali sehari, `maxsize` baru bermakna bila log tumbuh pelan; untuk log yang bisa membengkak gigabyte dalam beberapa jam, jadwal logrotate dibuat lebih sering.

### Di Linux

```bash
sudo logrotate -d /etc/logrotate.d/app
sudo logrotate -f /etc/logrotate.d/app
ls -lh /var/log/app
systemctl list-timers logrotate.timer
```

Opsi `-d` (*debug*) hanya menampilkan apa yang **akan** dilakukan tanpa mengubah apa pun: pakai untuk menguji aturan baru. Opsi `-f` memaksa rotasi sekarang juga, berguna saat disk sudah penuh.

Begini isi folder log setelah beberapa hari dengan aturan di atas: `debug.log` (hari ini, belum dimampatkan), `debug.log.1.gz` (kemarin), `debug.log.2.gz` (dua hari lalu), dan seterusnya sampai `debug.log.7.gz`. Pada rotasi berikutnya, `debug.log.7.gz` dihapus, setiap nomor naik satu, dan log hari ini menjadi `debug.log.1.gz`. Jumlah berkas tidak pernah bertambah, sehingga ruangnya bisa dihitung di depan.

Berapa lama log perlu disimpan adalah keputusan bisnis, bukan teknis. Log transaksi kasir mungkin perlu disimpan cukup lama untuk mencocokkan selisih kas; log akses ke data pasien klinik mungkin perlu disimpan lebih lama untuk audit. Tanyakan kepada pemilik, lalu terjemahkan menjadi angka `rotate`.

### Batas journal

Journal systemd punya mekanisme sendiri. Secara bawaan ia boleh memakai sampai 10% ukuran sistem berkas (maksimal 4 GB).

```bash
journalctl --disk-usage
sudo journalctl --vacuum-size=200M
```

```text
Archived and active journals take up 1.4G in the file system.
Vacuuming done, freed 1.2G of archived journals from /var/log/journal/8c1d0e2f5a7b4c3d9e6f1a2b3c4d5e6f.
```

`--vacuum-size` (atau `--vacuum-time=2weeks`) membersihkan **sekali**. Agar batasnya permanen, tulis drop-in konfigurasi journald, lalu nyalakan ulang layanannya:

```text
[Journal]
SystemMaxUse=500M
```

```bash
sudo mkdir -p /etc/systemd/journald.conf.d
sudo nano /etc/systemd/journald.conf.d/batas.conf
sudo systemctl restart systemd-journald
```

### Coba: laporan gagal dibuat

Tangani insiden disk di simulator. Coba bandingkan ketiga tindakan: vacuum journal, hapus berkas, dan rotasi log. Perhatikan mana yang cukup, mana yang membuat disk penuh lagi.

<div class="w" data-widget="incident" data-scenario="disk"></div>

<div class="misi" data-id="mg15-4" data-goal="inc-disk-verified" markdown="1">

Tangani insiden disk sampai laporan bisa dibuat lagi **dan** terverifikasi.

<div class="petunjuk" markdown="1">Telusuri dengan df lalu du di /var. Bebaskan ruang dengan cara yang juga mencegah penuh lagi.</div>

</div>

<div class="misi" data-id="mg15-5" data-pilihan="sudo rm /var/log/app/debug.log|sudo logrotate -f /etc/logrotate.d/app|sudo journalctl --vacuum-size=200M" data-h="3930459401" markdown="1">

Tindakan mana yang membebaskan ruang **dan** mencegah disk penuh lagi?

<div class="petunjuk" markdown="1">Satu tindakan hanya membersihkan sekali, satu tidak cukup besar, satu memasang aturan yang terus berlaku.</div>

</div>

<div class="misi" data-id="mg15-6" data-dec="0" data-h="1066562610" markdown="1">

Dengan aturan di atas, misalkan berkas log aktif paling besar 500 MB dan setiap berkas lama termampat menjadi 10% ukurannya (50 MB). Berapa **MB** ruang maksimal yang dipakai satu berkas log beserta 7 salinan lamanya?

<div class="petunjuk" markdown="1">Berkas aktif ditambah 7 berkas termampat.</div>

</div>

<div class="misi" data-id="mg15-7" data-pilihan="Menjalankan journalctl --vacuum-size=500M setiap kali disk hampir penuh|Menulis SystemMaxUse=500M di konfigurasi journald lalu menyalakan ulang systemd-journald|Menghapus folder /var/log/journal" data-h="2772645064" markdown="1">

Pemilik kafe ingin journal **tidak pernah** melebihi 500 MB. Cara mana yang tepat?

<div class="petunjuk" markdown="1">Bedakan pembersihan sekali jalan dan batas yang terus berlaku.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">15.3</span> Backup sebagai pencegahan <span class="sub-progres"></span></summary>

Rotasi log mencegah disk penuh. **Backup** mencegah jenis kerugian lain: data hilang karena disk rusak, terhapus tidak sengaja, diserang ransomware, atau server dicuri. Backup adalah salinan data di tempat lain yang bisa dipakai untuk **memulihkan** (*restore*) keadaan sebelumnya. Kata kuncinya memulihkan: backup yang belum pernah diuji pulih belum terbukti berguna.

### Dua pertanyaan bisnis: RPO dan RTO

| Istilah | Pertanyaan bisnis | Contoh Sinar Jaya |
|---|---|---|
| **RPO** (*recovery point objective*) | Paling banyak berapa lama data yang boleh hilang? | Transaksi 1 hari boleh diketik ulang dari struk kertas: RPO 24 jam |
| **RTO** (*recovery time objective*) | Paling lama berapa lama layanan boleh mati sampai pulih? | Kasir harus pulih dalam 2 jam |

RPO menentukan **seberapa sering** backup dibuat; RTO menentukan **seberapa cepat** pemulihan harus bisa dilakukan. Bila backup dibuat setiap malam pukul 23.00 dan disk rusak pukul 16.00 keesokan harinya, data 17 jam terakhir hilang. Klinik yang menyimpan rekam medis mungkin tidak sanggup kehilangan 17 jam, sehingga butuh backup lebih sering atau replikasi database.

### Aturan 3-2-1

Pedoman yang banyak dipakai: simpan **3** salinan data (data asli dan 2 backup), di **2** jenis media berbeda, dengan **1** salinan di luar lokasi (*off-site*). Kasus disk penuh di subbab pertama melanggar aturan ini: backup ditaruh di disk yang sama dengan data. Bila disk itu rusak, data dan backup hilang bersamaan.

| Jenis backup | Isi | Kelebihan | Kekurangan |
|---|---|---|---|
| Penuh (*full*) | Semua data setiap kali | Pemulihan paling sederhana | Paling besar dan lama |
| Inkremental | Perubahan sejak backup terakhir apa pun | Kecil dan cepat | Pemulihan butuh rantai lengkap |
| Diferensial | Perubahan sejak backup penuh terakhir | Pemulihan butuh 2 bagian saja | Makin besar sampai backup penuh berikutnya |

### Apa yang di-backup

| Perlu di-backup | Alasan | Tidak perlu |
|---|---|---|
| Data usaha (`/srv/kasus/data`, laporan) | Tidak bisa dibuat ulang | Cache (`/var/cache`) |
| Database, sebagai *dump* yang konsisten | Menyalin berkas database yang sedang berjalan bisa menghasilkan salinan rusak | Berkas sementara (`/tmp`) |
| Konfigurasi (`/etc`, berkas unit, aturan logrotate) | Mempercepat membangun ulang server | Program dari paket (`/usr`), bisa dipasang ulang |
| Daftar paket terpasang | Membangun ulang server yang sama | Log lama yang sudah melewati masa simpan |

Memilih isi backup dengan cermat membuat backup lebih kecil, lebih cepat, dan lebih mudah diuji.

Salinan cermin yang selalu disamakan (misalnya sinkronisasi folder ke cloud) **bukan** backup yang cukup: bila berkas terhapus atau terenkripsi ransomware, salinannya ikut berubah. Backup perlu menyimpan beberapa versi lama.

### Di Linux

```bash
sudo tar -czf /mnt/backup/toko-$(date +%F).tar.gz /srv/kasus/data /etc
sudo mariadb-dump --all-databases --single-transaction | gzip > db-$(date +%F).sql.gz
rsync -a /mnt/backup/ backup@nas-gudang:/backup/sinar-jaya/
sudo find /mnt/backup -name 'toko-*.tar.gz' -mtime +14 -delete
```

Baris pertama mengarsipkan data dan konfigurasi ke disk backup yang terpisah (`/mnt/backup`). Baris kedua membuat salinan database yang konsisten. Baris ketiga menyalin ke perangkat lain di lokasi berbeda. Baris keempat menghapus arsip yang lebih tua dari 14 hari: inilah **retensi**, aturan berapa lama backup disimpan, yang tidak ada di skrip Sinar Jaya sehingga disk penuh. Jalankan semuanya terjadwal di luar jam sibuk (minggu lalu Anda melihat akibatnya bila tidak).

Uji pulih secara berkala, ke folder percobaan, bukan ke data asli:

```bash
mkdir -p /tmp/uji-pulih
tar -xzf /mnt/backup/toko-2026-12-16.tar.gz -C /tmp/uji-pulih
ls -l /tmp/uji-pulih/srv/kasus/data
```

Catat berapa menit pemulihan itu berlangsung: angka itulah bukti apakah RTO bisa dipenuhi.

### Backup juga perlu dipantau

Backup yang dijadwalkan dengan *timer* systemd (seperti `backup-harian.timer` di bab 13) bisa gagal diam-diam: disk backup penuh, NAS mati, kata sandi database berubah. Karena itu periksa hasilnya secara rutin, bukan hanya jadwalnya. `systemctl list-timers` menunjukkan kapan backup terakhir berjalan, `systemctl status backup-harian.service` menunjukkan apakah hasil terakhirnya berhasil, dan `ls -lt /mnt/backup | head` menunjukkan arsip terbaru beserta ukurannya. Arsip yang tiba-tiba jauh lebih kecil dari biasanya patut dicurigai. Baris `Persistent=true` di timer membuat backup yang terlewat karena server mati dijalankan segera setelah server menyala lagi.

<div class="misi" data-id="mg15-8" data-dec="0" data-h="451618993" markdown="1">

Backup server distributor dibuat setiap malam pukul 23.00. Disk server rusak pukul 16.00 keesokan harinya. Berapa **jam** data paling banyak yang hilang?

<div class="petunjuk" markdown="1">Hitung dari backup terakhir yang berhasil sampai saat kerusakan.</div>

</div>

<div class="misi" data-id="mg15-9" data-pilihan="Data di server, backup di folder lain pada disk yang sama, dan salinan di flashdisk yang selalu dicolok di server|Data di server, backup harian di NAS kantor, dan salinan mingguan di layanan penyimpanan cloud|Data di server dan satu backup di cloud yang selalu disinkronkan otomatis" data-h="2622667759" markdown="1">

Rancangan mana yang memenuhi aturan 3-2-1 untuk hotel kecil?

<div class="petunjuk" markdown="1">Hitung jumlah salinan, jenis media, dan apakah ada salinan di luar lokasi.</div>

</div>

<div class="misi" data-id="mg15-10" data-dec="1" data-h="3252891780" markdown="1">

Arsip backup harian Sinar Jaya berukuran 0,4 GB. Dengan retensi 14 hari (14 arsip disimpan), berapa **GB** ruang disk backup yang dibutuhkan?

<div class="petunjuk" markdown="1">Jumlah arsip dikali ukuran satu arsip.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">15.4</span> Akun pengguna: siklus hidup dari masuk sampai keluar <span class="sub-progres"></span></summary>

Di modul 3 Anda mengatur izin berkas untuk pemilik, grup dan lainnya. Izin itu hanya aman bila **akun** dan **grup** dikelola dengan benar sepanjang masa kerja seseorang. Insiden akses yang paling sering di usaha kecil bukan peretasan canggih, melainkan akun mantan karyawan yang masih aktif, atau karyawan pindah bagian yang masih membawa hak lamanya.

Siklus hidup akun punya tiga peristiwa: **masuk** (*joiner*), **pindah** (*mover*) dan **keluar** (*leaver*).

| Peristiwa | Yang dilakukan | Perintah |
|---|---|---|
| Masuk | Buat akun pribadi, masukkan ke grup sesuai peran | `sudo adduser eko`, `sudo usermod -aG kasir eko` |
| Pindah | Tambah grup baru, **cabut** grup lama | `sudo usermod -aG gudang eko`, `sudo gpasswd -d eko kasir` |
| Keluar | Kunci akun, hentikan sesi, alihkan berkas | `sudo usermod -L -e 1 eko`, `sudo pkill -KILL -u eko` |

### Membuat akun dan grup

```bash
sudo adduser eko
sudo usermod -aG kasir eko
id eko
getent group kasir
```

```text
uid=1005(eko) gid=1005(eko) groups=1005(eko),1101(kasir)
kasir:x:1101:ani,eko
```

`adduser` di Ubuntu membuat akun, folder rumah dan menanyakan kata sandi secara interaktif. Alternatifnya, `useradd -m -s /bin/bash eko` lalu `passwd eko`. Prinsipnya **satu orang satu akun**: akun bersama seperti "kasir1" membuat log tidak bisa menunjukkan siapa yang melakukan apa.

### Merancang grup dari peran

Grup dirancang dari **peran** dalam usaha, bukan dari orang. Bila suatu hari ada akuntan baru, cukup masukkan ke grup keuangan; tidak perlu mengubah izin satu per satu berkas.

| Kasus | Peran | Grup | Data yang boleh dibuka |
|---|---|---|---|
| Toko bangunan | Kasir, staf gudang, akuntan | `kasir`, `gudang`, `keuangan` | Transaksi, stok, laba |
| Klinik | Perawat, apoteker, administrasi | `medis`, `apotek`, `admin` | Rekam medis, obat, tagihan |
| Hotel kecil | Resepsionis, keuangan | `resepsionis`, `keuangan` | Data tamu, tagihan |

Satu orang bisa punya beberapa peran (pemilik Sinar Jaya anggota `keuangan`), tetapi setiap tambahan grup sebaiknya punya alasan yang bisa dijelaskan.

Perhatikan huruf `a` pada `usermod -aG`. Tanpa `-a`, `usermod -G gudang eko` **mengganti** seluruh grup tambahan eko dengan gudang saja, sehingga hak kasirnya hilang tanpa peringatan. Perubahan grup baru berlaku saat pengguna login berikutnya; sesi yang sudah terbuka masih memakai daftar grup lama.

### Hak sudo secukupnya

Anggota grup `sudo` boleh menjalankan **semua** perintah sebagai root. Itu terlalu luas untuk staf yang hanya perlu satu tugas. Hak terbatas ditulis di `/etc/sudoers.d/` dengan `visudo`, yang memeriksa tata tulisnya sebelum menyimpan:

```bash
sudo visudo -f /etc/sudoers.d/gudang
sudo -l -U budi
```

```text
budi ALL=(root) /usr/bin/systemctl restart sinkron-stok
```

Dengan aturan itu Budi boleh me-restart sinkronisasi stok saat macet, dan tidak boleh yang lain. Inilah **least privilege**: setiap akun hanya mendapat hak yang dibutuhkan pekerjaannya.

### Saat karyawan keluar

| Perintah | Efek | Celah |
|---|---|---|
| `sudo passwd -l eko` | Mengunci kata sandi | Login dengan kunci SSH masih bisa |
| `sudo usermod -e 1 eko` atau `sudo chage -E 0 eko` | Akun kedaluwarsa: semua cara login ditolak | Proses yang sudah berjalan tetap hidup |
| `sudo pkill -KILL -u eko` | Mengakhiri semua proses dan sesi eko | |
| `sudo find / -xdev -user eko` | Mencari berkas milik eko untuk dialihkan dengan `chown` | |
| `sudo deluser --remove-home eko` | Menghapus akun dan folder rumah | Lakukan belakangan, setelah berkas dan log yang diperlukan diamankan |

Jangan langsung menghapus akun pada hari terakhir kerja: log dan berkas miliknya mungkin masih diperlukan untuk audit. Kunci dan kedaluwarsakan dulu, hapus setelah masa simpan yang ditetapkan pemilik. Periksa hasilnya dengan `sudo chage -l eko`.

<div class="misi" data-id="mg15-11" data-pilihan="Budi menjadi anggota gudang dan tetap anggota kasir|Budi menjadi anggota gudang saja; keanggotaan kasir hilang|Perintah ditolak karena Budi sudah punya grup" data-h="3306412197" markdown="1">

Budi anggota grup `kasir`. Admin menjalankan `sudo usermod -G gudang budi` (tanpa `-a`). Apa hasilnya?

<div class="petunjuk" markdown="1">Tanpa -a, opsi -G menggantikan seluruh daftar grup tambahan.</div>

</div>

<div class="misi" data-id="mg15-12" data-pilihan="sudo passwd -l eko|sudo usermod -e 1 eko|sudo gpasswd -d eko kasir" data-h="3242068911" markdown="1">

Eko keluar hari ini. Ia biasa masuk ke server memakai kunci SSH, bukan kata sandi. Perintah mana yang menutup **semua** cara login akunnya?

<div class="petunjuk" markdown="1">Mengunci kata sandi tidak memengaruhi login dengan kunci SSH. Cari yang membuat akunnya kedaluwarsa.</div>

</div>

<div class="misi" data-id="mg15-13" data-pilihan="Seketika, termasuk di sesi yang sedang terbuka|Saat Citra login berikutnya|Setelah server di-restart saja" data-h="3427722444" markdown="1">

Admin menjalankan `sudo usermod -aG keuangan citra` ketika Citra sedang login. Kapan Citra bisa memakai hak grup keuangan?

<div class="petunjuk" markdown="1">Daftar grup sebuah sesi ditetapkan saat login.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">15.5</span> Insiden akses: diagnosis dan perbaikan <span class="sub-progres"></span></summary>

Insiden akses datang dalam dua arah. **Terlalu terbuka**: orang yang tidak berhak bisa membaca atau mengubah data, misalnya kasir membaca data laba. Ini tidak terasa oleh siapa pun sampai ada yang menyadarinya, sehingga bisa berlangsung berbulan-bulan. **Terlalu tertutup**: orang yang berhak ditolak dengan pesan *Permission denied*, sehingga pekerjaannya terhenti. Keduanya diperiksa dengan alat yang sama.

### Alat diagnosis

| Pertanyaan | Perintah |
|---|---|
| Siapa pemilik, grup dan izin berkas? | `ls -l berkas` |
| Pengguna itu anggota grup apa? | `id ani` |
| Siapa saja anggota grup? | `getent group keuangan` |
| Izin setiap folder di sepanjang jalur? | `namei -l /jalur/berkas` |
| Benarkah pengguna itu bisa atau tidak bisa? | `sudo -u ani cat berkas` |
| Siapa memakai sudo, kapan? | `journalctl _COMM=sudo` atau `/var/log/auth.log` |

`namei -l` sering terlupakan, padahal penting: untuk membuka berkas, pengguna butuh izin `x` di **setiap** folder di jalurnya, bukan hanya izin `r` pada berkasnya.

```bash
namei -l /srv/kasus/laporan/2026-11.pdf
```

```text
f: /srv/kasus/laporan/2026-11.pdf
drwxr-xr-x root root     /
drwxr-xr-x root root     srv
drwxr-x--- root root     kasus
drwxrws--- dewi keuangan laporan
-rw-r----- dewi keuangan 2026-11.pdf
```

Citra anggota grup keuangan dan berkasnya boleh dibaca grup keuangan. Tetapi folder `/srv/kasus` milik `root:root` dengan izin `750`: Citra bukan root dan bukan anggota grup root, jadi ia termasuk "lainnya" yang tidak punya `x`. Ia berhenti di folder itu.

### Perbaikan yang mencegah

Perbaikan satu berkas (`chgrp keuangan`, `chmod 640`) menyelesaikan insiden hari ini. Agar berkas **baru** juga benar, atur foldernya. Folder bersama untuk satu bagian diberi grup bagian itu dan izin `2770`: angka `2` di depan adalah bit **setgid**, yang membuat setiap berkas baru di folder itu otomatis ikut grup folder (terlihat sebagai `s` pada `drwxrws---` di atas). Layanan yang menulis berkas data juga sebaiknya memakai `UMask=0027` di berkas unitnya, agar berkas barunya tidak terbaca pengguna lain.

```bash
sudo chgrp keuangan /srv/kasus/data/keuangan.csv
sudo chmod 640 /srv/kasus/data/keuangan.csv
sudo chmod 2770 /srv/kasus/laporan
```

### Verifikasi dua arah

Verifikasi insiden akses harus menguji dua hal: yang tidak berhak **ditolak**, dan yang berhak **tetap bisa**. Perbaikan yang membuat kasir ditolak tetapi akuntan juga ditolak hanya memindahkan insiden.

```bash
sudo -u ani cat /srv/kasus/data/keuangan.csv
sudo -u citra head -2 /srv/kasus/data/keuangan.csv
```

```text
cat: /srv/kasus/data/keuangan.csv: Permission denied
bulan,omzet,hpp,laba_kotor,biaya_operasional,laba_bersih
2026-09,412500000,301200000,111300000,52800000,58500000
```

Dampak insiden akses ditulis dalam bahasa kerahasiaan: data apa, terbuka untuk siapa, sejak kapan (lihat waktu perubahan berkas dengan `ls -l` dan log), dan apakah ada tanda data sudah dibaca atau disalin. Di klinik, data yang terbuka adalah rekam medis pasien; di hotel, salinan KTP tamu. Kebocoran seperti ini bisa berujung pada kewajiban hukum perlindungan data pribadi, sehingga pemilik usaha harus diberi tahu.

Untuk mengetahui sejak kapan sebuah berkas terbuka, `stat` menampilkan tiga waktu: *Modify* (isi terakhir diubah), *Change* (pemilik atau izin terakhir diubah) dan *Access* (terakhir dibaca, walaupun di banyak server angka ini hanya diperbarui sesekali). Waktu *Change* yang cocok dengan catatan `sudo` di `/var/log/auth.log` sering menunjukkan siapa yang mengubah izin dan kapan. Tulis temuan seperti ini dengan hati-hati: log menunjukkan akun, bukan orang, dan itulah alasan lain mengapa akun bersama berbahaya.

<div class="misi" data-id="mg15-14" data-dec="0" data-h="2158385173" markdown="1">

`ls -l` menampilkan `-rw-r----- 1 dewi keuangan 48213 Dec 17 08:12 keuangan.csv`. Berapa izin berkas itu dalam bentuk **oktal**?

<div class="petunjuk" markdown="1">rw- = 6, r-- = 4, --- = 0.</div>

</div>

<div class="misi" data-id="mg15-15" data-pilihan="Berkas 2026-11.pdf, karena izinnya 640|Folder /srv/kasus, karena Citra termasuk lainnya dan tidak punya izin x di sana|Folder laporan, karena bit setgid melarang pembacaan" data-h="348645795" markdown="1">

Berdasarkan keluaran `namei -l` di atas, di titik mana akses Citra terhalang?

<div class="petunjuk" markdown="1">Periksa setiap baris dari atas: apakah Citra pemilik, anggota grup, atau lainnya, dan apakah ia punya x.</div>

</div>

<div class="misi" data-id="mg15-16" data-pilihan="Cukup jalankan sudo -u ani cat dan pastikan ditolak|Jalankan sudo -u ani cat (harus ditolak) dan sudo -u citra cat (harus berhasil)|Cukup periksa ls -l dan pastikan izinnya 640" data-h="2146730695" markdown="1">

Setelah memperbaiki izin data keuangan, verifikasi mana yang lengkap?

<div class="petunjuk" markdown="1">Perbaikan akses bisa gagal dua arah.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">15.6</span> Insiden yang belum dikenal: diagnosis sistematis <span class="sub-progres"></span></summary>

Di minggu 16 Anda akan menerima insiden yang jenisnya tidak diberitahukan. Kunci menghadapinya bukan menghafal perintah, melainkan memeriksa **setiap sumber daya** secara berurutan sampai penyebabnya menyempit. Cara berpikir yang membantu: untuk setiap sumber daya, tanyakan tiga hal, yaitu **utilisasi** (seberapa terpakai), **saturasi** (apakah ada antrean) dan **kesalahan** (apakah ada pesan gagal).

| Sumber daya | Utilisasi | Saturasi | Kesalahan |
|---|---|---|---|
| CPU | `%Cpu(s)` us+sy, `%CPU` proses | Load average dibanding inti, `r` di vmstat | Jarang ada pesan |
| Memori | `available` di `free` | `si`/`so`, `kswapd0` sibuk | `Out of memory`, `oom-kill` di journal |
| Disk | `Use%` di `df` | `wa`, `b` di vmstat | `No space left on device` |
| Akses | | | `Permission denied`, atau data terlihat orang yang salah |

### Lima menit pertama

Jalankan urutan ini setiap kali, apa pun keluhannya. Simpan keluarannya sebagai data "sebelum".

```bash
uptime
systemctl --failed
journalctl -p err --since "30 min ago"
top -bn1 | head -15
free -m
vmstat 1 5
df -h
```

Bila keluhannya tentang data atau izin, tambahkan `ls -l`, `id` dan uji `sudo -u`. Setelah lima menit, bandingkan setiap angka dengan baseline dan tuliskan satu **dugaan** (*hipotesis*): "kasir lambat karena layanan X memakai CPU". Lalu uji dugaan itu dengan data tambahan sebelum bertindak.

### Pesan kesalahan adalah petunjuk terkuat

| Pesan atau gejala | Arahnya |
|---|---|
| `No space left on device` | Disk penuh (atau inode habis: cek `df -i`) |
| `Permission denied` | Izin berkas, folder di jalur, atau grup |
| `Killed`, `oom-kill`, `Out of memory` | Memori |
| Lambat, load tinggi, `id` kecil, `wa` kecil | CPU |
| Lambat, `wa` tinggi, `bi`/`bo` tinggi | Disk I/O |
| Lambat, `si`/`so` terus bergerak | Memori (thrashing) |
| Layanan `failed` | Baca `systemctl status` dan `journalctl -u` layanan itu |

### Contoh penalaran

Keluhan di server kafe: "Pesanan online sering gagal sejak siang." Lima menit pertama: load 0,8 pada 4 inti (normal), `free` available 2,1 GB (normal), `wa` 1% (normal), tidak ada layanan `failed`. Semua grafik tampak sehat, jadi dugaan CPU dan memori gugur. `journalctl -p err --since "30 min ago"` menampilkan baris dari layanan pesanan: gagal menulis berkas antrean, *Permission denied*. `ls -l` menunjukkan folder antrean berganti pemilik menjadi `root` sejak pukul 11.52, dan `/var/log/auth.log` mencatat `sudo chown` oleh akun teknisi pada jam yang sama. Akar masalahnya akses, bukan beban. Perbaikannya mengembalikan pemilik folder ke akun layanan, lalu verifikasi dengan pesanan uji dan log yang kembali bersih.

Pelajarannya: urutan yang sama untuk semua keluhan mencegah Anda terpaku pada dugaan pertama, dan pesan kesalahan di journal sering lebih cepat menunjuk arah daripada grafik.

### Disiplin saat menangani

Ubah **satu hal** setiap kali, lalu ukur ulang. Bila Anda mengubah tiga hal sekaligus dan masalah hilang, Anda tidak tahu mana yang menolong dan tidak bisa menjelaskannya dalam laporan. Catat setiap perintah dan jamnya. Batasi waktu: dalam penanganan 45 menit, sisihkan sekitar 10 menit untuk diagnosis, 15 menit untuk tindakan dan verifikasi, sisanya untuk pencegahan dan catatan laporan. Bila sebuah dugaan tidak terbukti setelah diuji, kembali ke tabel sumber daya dan periksa yang belum.

### Menyiapkan skenario untuk rekan

Pada aktivitas tukar skenario, Anda menyiapkan satu insiden di VM rekan, dengan persetujuannya, lalu rekan menanganinya. Pakai cara yang aman dan bisa dibatalkan, dan catat persis apa yang Anda ubah:

- CPU: jalankan beberapa `yes > /dev/null &` (satu proses memakan satu inti), lalu biarkan rekan menemukannya.
- Disk: `sudo fallocate -l 5G /srv/kasus/arsip-lama.bin` membuat berkas besar seketika.
- Akses: ubah grup atau izin satu berkas data, misalnya menjadi `644`.
- Memori: pakai pemicu `insiden memori` dari dosen di VM.

Jangan mengubah akun `sudo`, konfigurasi SSH atau jaringan: rekan bisa terkunci dari VM-nya sendiri.

### Coba: gladi insiden acak

Mode gladi: jenis insiden dirahasiakan, tidak ada tombol perintah dan petunjuk, waktu 30 menit. Inilah bentuk penanganan langsung minggu 16. Mulai dengan lima menit pertama di atas.

<div class="w" data-widget="incident" data-scenario="acak" data-mode="gladi"></div>

<div class="misi" data-id="mg15-17" data-pilihan="CPU, karena load selalu berarti CPU|Disk I/O, karena wa tinggi dan banyak proses tertahan menunggu disk|Memori, karena free kecil" data-h="1064559714" markdown="1">

Server bimbel lambat. `uptime` menunjukkan load 6,1 pada 4 inti, `vmstat` menunjukkan `id` 30, `wa` 45, `b` 5, `si`/`so` 0. Sumber daya mana yang paling dicurigai?

<div class="petunjuk" markdown="1">Load juga menghitung proses yang menunggu disk. Lihat wa dan b.</div>

</div>

<div class="misi" data-id="mg15-18" data-pilihan="Restart semua layanan agar bersih, lalu lihat apakah keluhan hilang|Jalankan urutan lima menit pertama, simpan keluarannya, lalu bandingkan dengan baseline|Tanyakan kepada AI perintah apa yang harus dijalankan" data-h="576687484" markdown="1">

Keluhan masuk: "Sistem error terus sejak tadi." Tidak jelas sumber dayanya. Apa langkah pertama yang tepat?

<div class="petunjuk" markdown="1">Restart menghapus bukti, dan penanganan langsung minggu 16 dilakukan tanpa AI.</div>

</div>

<div class="misi" data-id="mg15-19" data-goal="gladi-verified" markdown="1">

Selesaikan satu insiden acak di mode gladi sampai terverifikasi.

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Disk penuh membuat penulisan gagal seketika; telusuri dari `df -h` ke `du -xh --max-depth=1 | sort -h` sampai ke berkas penyebab, atau pakai `find -size`.
- Bila `df` penuh tetapi `du` kecil, cari berkas terhapus yang masih dibuka dengan `lsof +L1`; untuk log yang sedang ditulis, `truncate` lebih aman daripada `rm`.
- `logrotate` membatasi ruang log secara permanen (rotasi, kompresi, retensi); `journalctl --vacuum-size` hanya sekali jalan, `SystemMaxUse` batas permanen journal.
- Backup ditentukan oleh RPO (data yang boleh hilang) dan RTO (lama pemulihan); aturan 3-2-1 dan retensi mencegah backup ikut hilang atau memenuhi disk.
- Backup baru terbukti setelah diuji pulih.
- Siklus hidup akun: satu orang satu akun, grup sesuai peran (`usermod -aG`), sudo secukupnya, dan saat keluar akun dikunci serta dikedaluwarsakan.
- Insiden akses diperiksa dengan `ls -l`, `id`, `namei -l` dan `sudo -u`, diperbaiki dengan grup dan izin (termasuk setgid folder), dan diverifikasi dua arah.
- Insiden tak dikenal: periksa utilisasi, saturasi dan kesalahan tiap sumber daya, bandingkan dengan baseline, ubah satu hal setiap kali.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Rotasi log (*log rotation*) | Mengganti berkas log secara berkala, memampatkan dan menghapus yang lama |
| Retensi | Aturan berapa lama data, log atau backup disimpan |
| Backup | Salinan data di tempat lain yang bisa dipakai untuk memulihkan keadaan sebelumnya |
| Restore | Memulihkan data dari backup |
| RPO (*recovery point objective*) | Batas lama data yang boleh hilang |
| RTO (*recovery time objective*) | Batas lama layanan boleh mati sampai pulih |
| Aturan 3-2-1 | Tiga salinan, dua media, satu di luar lokasi |
| Siklus hidup akun | Masuk, pindah dan keluar, dengan perubahan akun dan grup pada setiap peristiwa |
| Least privilege | Setiap akun hanya mendapat hak yang dibutuhkan pekerjaannya |
| Setgid folder | Bit izin yang membuat berkas baru di folder ikut grup foldernya |
| Akun kedaluwarsa | Akun yang semua cara loginnya ditolak sejak tanggal tertentu |
| Hipotesis | Dugaan penyebab yang diuji dengan data sebelum bertindak |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

- **Wajib.** R6 Shotts, *The Linux Command Line*, bab 18 "Archiving and Backup" (`tar`, `rsync`) dan bab 9 "Permissions" (akun, grup, `sudo`). https://linuxcommand.org/tlcl.php
- **Wajib.** R3 Canonical, *Ubuntu Server documentation*, halaman How-to "User management" (bagian Security) dan "Backups and version control" (misalnya "Backup with shell scripts"). https://documentation.ubuntu.com/server/
- **Pendalaman.** R2 Arpaci-Dusseau, OSTEP, bab 39 "Files and Directories" (bagian `unlink` dan jumlah tautan, dasar mengapa menghapus nama berkas belum tentu membebaskan ruang) dan bab 55 "Access Control". https://pages.cs.wisc.edu/~remzi/OSTEP/
- **Pendalaman.** R4 Silberschatz dkk., bab 17 "Protection".
- **Pendalaman.** R1 Tomsho, *Guide to Operating Systems*, bagian akun pengguna, sistem berkas dan backup.
- Referensi perintah: `man du`, `man logrotate`, `man journald.conf`, `man usermod`, `man chage`, `man namei` di server Anda.

</details>


<div class="kode-selesai" data-week="15"></div>

## Di kelas

<details class="sub kelas" markdown="1">
<summary>Insiden disk/akses: Disk penuh dan akses salah</summary>

<span class="lbl kind">Latihan</span> Menangani insiden penyimpanan dan hak akses, lalu mencegahnya terulang.

1. Jalankan `insiden disk` dan `insiden akses` di VM.
2. Tangani dengan metode yang sama. Tambahkan pencegahan (mis. konfigurasi `logrotate`, perbaikan grup) dan uji.

**Hasilnya:** Data sebelum–sesudah + laporan + entri log belajar.

</details>

<details class="sub kelas" markdown="1">
<summary>Tukar skenario: Insiden buatan rekan</summary>

<span class="lbl kind">Latihan</span> Berlatih menangani insiden yang belum Anda kenal, tanpa petunjuk.

1. Rekan menyiapkan satu insiden di VM Anda tanpa memberi tahu jenisnya.
2. Tangani dalam 30 menit dengan metode tujuh langkah, lalu jelaskan singkat kepada rekan.
3. Catat langkah yang membuat Anda tersendat dan apa yang akan Anda lakukan berbeda.

**Hasilnya:** Catatan penanganan + refleksi di log belajar.

</details>

<details class="sub kelas" markdown="1">
<summary>Check-in: Laporan insiden dan log belajar</summary>

<span class="lbl kind">Check-in</span> Mendapat umpan balik sebelum asesmen.

1. Unggah laporan insiden yang sudah ada dan log belajar.
2. Dosen memberi umpan balik tertulis memakai rubrik ALP.

**Hasilnya:** Draf + catatan tindak lanjut.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](../tugas/alp.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Kualitas ide/gagasan">CPL-3.1</span> Penerapan mekanisme SO
- <span class="lbl ind c2" title="Inisiatif dan Intensitas keterlibatan">CPL-2.1</span> Inisiatif pada insiden baru
- <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Strategi belajar mandiri
