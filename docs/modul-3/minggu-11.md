# Minggu 11 · Siapa boleh membuka apa: hak akses per peran

<span class="lbl wk">Mg 11</span> <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen memori dan sistem berkas (memori virtual, kapasitas, organisasi dan proteksi data) pada sistem informasi kasus bisnisnya dengan alat pemantauan Linux dan sumber terverifikasi, hingga menghasilkan rekomendasi kapasitas dan hak akses yang teruji.">CPMK-1.3</span> [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](../tugas/afl-3.md)

<div class="hook" markdown="1">
Kasir baru Sinar Jaya iseng membuka folder bersama di server dan menemukan berkas **gaji.csv**. Ia bisa membacanya, bahkan mengubahnya. Tidak ada yang meretas; izin berkasnya saja yang salah, dan sudah salah sejak berbulan-bulan lalu tanpa ada yang tahu. Pemilik kini bertanya: siapa lagi yang bisa membuka apa? Bab ini mengajari Anda menjawabnya dengan bukti, memperbaiki izin seperti itu, dan membuktikan bahwa perbaikannya benar-benar bekerja.
</div>

<figure class="ilustrasi" markdown="1">
<img src="../assets/img/mg11/sampul.svg" alt="Kasir baru bisa membuka gaji.csv, dan pemilik ingin tahu siapa lagi yang bisa membuka apa" loading="lazy">
<figcaption markdown="span">Kasir baru bisa membuka gaji.csv, dan pemilik ingin tahu siapa lagi yang bisa membuka apa</figcaption>
</figure>

<div class="tw" style="--c1:36.6%;--c2:44.7%;--c3:18.7%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 11.1–11.7, jalankan simulatornya dan kerjakan 21 soal kuis.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 11<br>• Praktik di VM (LK8): grup, pengguna, chmod/chgrp, uji positif dan negatif<br>• Check-in AFL-3: umpan balik tertulis | Menindaklanjuti umpan balik check-in pada draf AFL-3 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Membedakan identifikasi, otentikasi dan otorisasi, serta menjelaskan akibat akun bersama bagi usaha.
- Membaca data pengguna dan grup di Linux (`/etc/passwd`, `/etc/group`, `id`) dan mengelolanya dengan `useradd`, `groupadd` dan `usermod`.
- Membaca dan menghitung izin berkas dan direktori dalam bentuk simbolik dan oktal, termasuk aturan pemilik, grup dan lainnya.
- Menyusun matriks peran × data dan menerjemahkannya menjadi pemilik, grup dan izin dengan prinsip least privilege.
- Menguji hak akses secara positif dan negatif dengan `sudo -u`, sebelum dan sesudah perbaikan, serta mengenali risiko yang masih tersisa.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Setiap kuis terbuka di jendela kecil; kuis berikutnya terbuka setelah yang sebelumnya selesai, dan jawaban salah memunculkan petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">11.1</span> Identifikasi, otentikasi, dan otorisasi <span class="sub-progres"></span></summary>

Setiap kali seseorang membuka data di server, SO menjawab tiga pertanyaan berurutan: **identifikasi** (*identification*), **otentikasi** (*authentication*), dan **otorisasi** (*authorization*). Kegagalan di masing-masing punya akibat dan perbaikan yang berbeda. Tahap keempat yang sering dilupakan adalah **pencatatan** (*accounting* atau *audit*), yang hanya berguna jika identifikasi dan otentikasi benar.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/tiga-tahap.svg" alt="Empat tahap akses, contohnya di Sinar Jaya, dan akibatnya jika gagal." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.1</b> Empat tahap akses, contohnya di Sinar Jaya, dan akibatnya jika gagal.</figcaption>
</figure>

Kasus di awal bab ini adalah kegagalan **otorisasi**: kasir itu sah sebagai dirinya sendiri, tetapi izin berkas memberinya akses yang bukan haknya.

### Faktor otentikasi

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/faktor-mfa.svg" alt="Tiga jenis faktor otentikasi. Otentikasi multifaktor (MFA) menggabungkan dua jenis atau lebih." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.2</b> Tiga jenis faktor otentikasi. **Otentikasi multifaktor** (MFA) menggabungkan dua jenis atau lebih.</figcaption>
</figure>

Untuk akses jarak jauh ke server usaha, MFA atau kunci SSH jauh lebih aman daripada kata sandi saja.

### Akun bersama: masalah yang paling sering

Banyak usaha kecil memakai satu akun untuk semua staf, misalnya `kasir` dengan kata sandi yang ditempel di monitor. Akibatnya log tidak bisa menunjuk kasir yang mana, staf yang sudah keluar masih tahu kata sandinya, dan kasir senior tidak bisa diberi hak berbeda dari kasir baru. Prinsipnya sederhana: **satu orang, satu akun**. Hak yang sama diberikan lewat grup, bukan lewat akun yang dipakai bersama.

### Di Linux: siapa saya, siapa yang masuk

Kata sandi pengguna Linux tidak disimpan dalam bentuk asli, melainkan sebagai **hash** (hasil fungsi satu arah) di `/etc/shadow`, yang hanya bisa dibaca root dan grup `shadow`:

```bash
whoami
ls -l /etc/shadow
```

```text
dewi
-rw-r----- 1 root shadow 1394 Dec 16 09:12 /etc/shadow
```

Riwayat masuk bisa dilihat dengan `last`, dan setiap pemakaian `sudo` tercatat di `/var/log/auth.log`. Itulah jejak audit yang akan Anda baca di subbab kelima.

### Siklus hidup akun

Akun bukan hanya dibuat, tetapi juga dirawat dan ditutup. Saat staf baru masuk, buat akunnya sendiri dan masukkan ke grup perannya. Saat staf pindah bagian, cabut grup lamanya, jangan hanya menambah grup baru; akses yang menumpuk dari jabatan-jabatan lama adalah sumber akses berlebih yang paling sering ditemukan. Saat staf keluar, kunci akunnya pada hari itu juga:

```bash
sudo usermod -L -e 1 budi
```

Opsi `-L` mengunci kata sandi, dan `-e 1` membuat akun kedaluwarsa sejak 2 Januari 1970 sehingga masuk dengan kunci SSH pun ditolak. Jangan memakai tanggal 0 (`chage -E 0`): manualnya memperingatkan bahwa 0 bisa ditafsirkan sebagai "tidak pernah kedaluwarsa". Akun dikunci, bukan langsung dihapus, agar berkas dan jejak lognya tetap bisa ditelusuri. Prosedur ini sebaiknya tertulis dalam proses keluarnya karyawan.

Untuk kasus Anda, daftar dulu siapa saja yang bekerja dengan sistem: klinik punya dokter, perawat, administrasi dan apoteker; hotel punya resepsionis, housekeeping, keuangan dan manajer. Setiap orang itu membutuhkan akun sendiri.

<div class="misi" data-id="mg11-1" data-pilihan="Identifikasi dan otentikasi: sistem mengira pelakunya ani, jadi log tidak bisa dipercaya|Otorisasi: izin berkas stok terlalu longgar|Tidak ada masalah selama perubahan stoknya benar" data-h="416376455" markdown="1">

Budi lupa kata sandinya, lalu memakai akun ani yang kata sandinya ditempel di meja kasir. Log mencatat "ani mengubah stok semen". Di tahap mana masalahnya?

<div class="petunjuk" markdown="1">Sistem mencatat siapa yang masuk berdasarkan nama pengguna dan kata sandi. Apakah orang yang mengetik benar-benar ani?</div>

</div>

<div class="misi" data-id="mg11-2" data-pilihan="Identifikasi|Otentikasi|Otorisasi" data-h="1052628158" markdown="1">

SO memeriksa apakah pengguna `ani`, yang sudah berhasil masuk, boleh membaca `keuangan.csv`. Ini tahap apa?

<div class="petunjuk" markdown="1">Identitas ani sudah terbukti. Yang diperiksa sekarang adalah haknya.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">11.2</span> Pengguna dan grup di Linux <span class="sub-progres"></span></summary>

Linux mengenali setiap pengguna dari nomor, bukan dari namanya. **UID** (*user ID*) adalah nomor pengguna, **GID** (*group ID*) nomor grup. **Grup** (*group*) adalah kumpulan pengguna yang diberi hak yang sama. Di usaha, grup biasanya sama dengan peran: `kasir`, `gudang`, `keuangan`.

### /etc/passwd dan /etc/group

```bash
grep -E '^(dewi|ani|budi|citra):' /etc/passwd
```

```text
dewi:x:1000:1000:Dewi Pemilik,,,:/home/dewi:/bin/bash
ani:x:1001:1004:Ani Kasir:/home/ani:/bin/bash
budi:x:1002:1005:Budi Gudang:/home/budi:/bin/bash
citra:x:1003:1006:Citra Keuangan:/home/citra:/bin/bash
```

Setiap baris berisi tujuh kolom yang dipisah titik dua:

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/passwd-ani.svg" alt="Tujuh kolom baris /etc/passwd, dengan baris milik ani sebagai contoh." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.3</b> Tujuh kolom baris `/etc/passwd`, dengan baris milik ani sebagai contoh.</figcaption>
</figure>

```bash
grep -E '^(kasir|gudang|keuangan|sudo):' /etc/group
```

```text
sudo:x:27:dewi
kasir:x:1001:ani
gudang:x:1002:budi
keuangan:x:1003:citra,dewi
```

Kolom terakhir `/etc/group` berisi anggota tambahan:

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/grup-anggota.svg" alt="Keanggotaan grup tambahan menurut keluaran /etc/group di atas. Dewi ada di dua grup." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.4</b> Keanggotaan grup tambahan menurut keluaran `/etc/group` di atas. Dewi ada di dua grup.</figcaption>
</figure>

Setiap pengguna punya satu **grup utama** (*primary group*, dari kolom GID di `/etc/passwd`, di Ubuntu biasanya grup pribadi bernama sama dengan penggunanya) dan boleh punya banyak **grup tambahan** (*supplementary groups*). Untuk hak akses, keduanya sama-sama dihitung.

### id: ringkasan satu pengguna

```bash
id dewi
```

```text
uid=1000(dewi) gid=1000(dewi) groups=1000(dewi),4(adm),24(cdrom),27(sudo),30(dip),46(plugdev),1003(keuangan)
```

### Membuat dan mengubah

```bash
sudo groupadd kasir
sudo useradd -m -s /bin/bash -G kasir ani
sudo passwd ani
sudo usermod -aG keuangan dewi
```

`-m` membuat direktori rumah, `-s` memilih shell, `-G` memberi grup tambahan. Perhatikan opsi `-aG` pada `usermod`: `-a` berarti *append* (tambahkan). Tanpa `-a`, `usermod -G keuangan dewi` **mengganti** seluruh daftar grup tambahan dewi menjadi hanya `keuangan`, sehingga dewi kehilangan grup `sudo` dan tidak bisa lagi mengelola server. Kesalahan kecil ini sering terjadi dan sulit diperbaiki jika dewi satu-satunya admin.

Satu hal lagi: keanggotaan grup dibaca saat pengguna masuk. Jika ani ditambahkan ke grup baru ketika sedang masuk, sesi lamanya belum punya hak grup itu; ani perlu keluar dan masuk lagi.

### Akun layanan

Tidak semua akun dipakai manusia. Setiap layanan sebaiknya berjalan sebagai pengguna sendiri dengan hak sekecil mungkin:

```bash
ps -o user,pid,cmd -p 902,1311,1312
```

```text
USER         PID CMD
mysql        902 /usr/sbin/mariadbd
www-data    1311 nginx: worker process
pos         1312 /opt/sinarjaya/pos --port 8080
```

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/akun-layanan.svg" alt="Setiap layanan berjalan sebagai pengguna sendiri. Inilah least privilege untuk program." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.5</b> Setiap layanan berjalan sebagai pengguna sendiri. Inilah least privilege untuk program.</figcaption>
</figure>

Jika akun manusia akhirnya dihapus dengan `userdel`, berkas miliknya tidak ikut terhapus. Di `ls -l` pemiliknya tampil sebagai angka UID, misalnya `1007`, karena nama itu sudah tidak ada di `/etc/passwd`. Berkas "tak bertuan" seperti ini perlu dipindahkan ke pemilik baru dengan `chown`, karena jika UID itu dipakai lagi untuk pengguna baru, pengguna baru itu otomatis menjadi pemilik berkas lama.

<div class="misi" data-id="mg11-3" data-dec="0" data-h="613928426" markdown="1">

Pada baris `budi:x:1002:1005:Budi Gudang:/home/budi:/bin/bash`, berapa **UID** budi?

<div class="petunjuk" markdown="1">Kolom ketiga dari kiri, setelah nama dan `x`.</div>

</div>

<div class="misi" data-id="mg11-4" data-pilihan="Dewi ditambahkan ke keuangan dan tetap di grup lain|Grup tambahan dewi diganti menjadi hanya keuangan, termasuk kehilangan sudo|Perintah ditolak karena opsi -a tidak ada" data-h="2192635854" markdown="1">

Seorang teknisi menjalankan `sudo usermod -G keuangan dewi` (tanpa `-a`). Apa akibatnya?

<div class="petunjuk" markdown="1">Baca lagi arti opsi `-a` pada `usermod`. Apa yang terjadi pada daftar grup lama jika opsi itu tidak dipakai?</div>

</div>

<div class="misi" data-id="mg11-5" data-pilihan="Izin berkas penjualan salah|Ani perlu keluar lalu masuk lagi agar keanggotaan grup baru terbaca|Grup kasir harus dibuat ulang" data-h="3192646172" markdown="1">

Ani baru saja ditambahkan ke grup `kasir` saat ia sedang masuk di server. Berkas penjualan berizin `660` milik grup `kasir`, tetapi ani masih ditolak. `id ani` sudah menampilkan grup kasir. Apa penyebab paling mungkin?

<div class="petunjuk" markdown="1">Kapan daftar grup sebuah sesi dibaca?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">11.3</span> Kepemilikan dan izin rwx <span class="sub-progres"></span></summary>

Setiap berkas dan direktori di Linux punya satu **pemilik** (*owner*), satu **grup**, dan tiga set izin: untuk pemilik, untuk anggota grup, dan untuk **lainnya** (*others*, semua pengguna selain keduanya). Setiap set berisi tiga izin: `r` (*read*, baca), `w` (*write*, tulis), `x` (*execute*, jalankan).

### Membaca ls -l

```bash
ls -l /srv/kasus/data
```

```text
total 40
-rw-rw-rw- 1 citra keuangan  2048 Dec 16 17:02 gaji.csv
-rw-r--r-- 1 dewi  keuangan  5120 Dec 16 20:30 keuangan.csv
-rw-rw-r-- 1 dewi  kasir    18432 Dec 16 20:14 penjualan.csv
-rw-rw---- 1 dewi  gudang    7168 Dec 16 19:45 stok.csv
```

Ambil baris `keuangan.csv`. Sembilan karakter setelah karakter jenis dibaca per tiga:

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/ls-l.svg" alt="Membaca baris keuangan.csv dari keluaran ls -l di atas." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.6</b> Membaca baris `keuangan.csv` dari keluaran `ls -l` di atas.</figcaption>
</figure>

Artinya **semua pengguna** di server bisa membaca data keuangan, termasuk kasir dan staf gudang. Ini temuan akses berlebih pertama.

### Angka oktal

Setiap izin punya nilai: `r` = 4, `w` = 2, `x` = 1. Jumlahkan per set:

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/oktal.svg" alt="Izin keuangan.csv dalam angka oktal." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.7</b> Izin `keuangan.csv` dalam angka oktal.</figcaption>
</figure>

Contoh lain:

| Simbolik | Pemilik | Grup | Lainnya | Oktal |
|---|---|---|---|---|
| `rw-r--r--` | 4+2 = 6 | 4 = 4 | 4 = 4 | 644 |
| `rw-rw----` | 6 | 6 | 0 | 660 |
| `rw-r-----` | 6 | 4 | 0 | 640 |
| `rwxr-x---` | 4+2+1 = 7 | 4+1 = 5 | 0 | 750 |

### Cara Linux memutuskan

Linux memeriksa **satu** set saja, dengan urutan tetap:

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/keputusan.svg" alt="Urutan pemeriksaan izin. Kotak menandai set yang dipakai di setiap cabang." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.8</b> Urutan pemeriksaan izin. Kotak menandai set yang dipakai di setiap cabang.</figcaption>
</figure>

Akibatnya ada kasus yang terlihat aneh: berkas `-r--rw----` milik dewi dengan grup keuangan tidak bisa ditulis oleh dewi, walaupun dewi anggota keuangan dan grup itu punya `w`. Dewi pemilik, jadi hanya `r--` yang berlaku.

### Contoh terhitung: siapa bisa membaca keuangan.csv?

Pakai baris `-rw-r--r-- 1 dewi keuangan keuangan.csv` dan keanggotaan grup dari subbab sebelumnya:

| Pengguna | Pemilik? | Anggota grup keuangan? | Set yang dipakai | Baca | Tulis |
|---|---|---|---|---|---|
| dewi | ya | (tidak dilihat) | pemilik `rw-` | bisa | bisa |
| citra | tidak | ya | grup `r--` | bisa | ditolak |
| ani | tidak | tidak | lainnya `r--` | **bisa** | ditolak |
| budi | tidak | tidak | lainnya `r--` | **bisa** | ditolak |

Dua baris terakhir adalah masalahnya. Perbaikannya bukan mengubah grup ani atau budi, melainkan mengosongkan set lainnya: `chmod 640`.

### Arti rwx pada direktori

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/rwx-direktori.svg" alt="Arti r, w, dan x pada berkas dan pada direktori." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.9</b> Arti `r`, `w`, dan `x` pada berkas dan pada direktori.</figcaption>
</figure>

Dua akibat penting bagi usaha. Pertama, tanpa `x` pada direktori, berkas di dalamnya tidak bisa dibuka walaupun berkasnya sendiri berizin `644`. Direktori adalah pagar pertama. Kedua, **menghapus berkas adalah izin direktori**, bukan izin berkas: pengguna dengan `w` dan `x` pada folder bisa menghapus `keuangan.csv` di dalamnya walaupun ia tidak bisa membacanya.

<div class="misi" data-id="mg11-6" data-dec="0" data-h="574210079" markdown="1">

Izin `r--r-----` dalam angka oktal?

<div class="petunjuk" markdown="1">r = 4, w = 2, x = 1. Jumlahkan per tiga karakter.</div>

</div>

<div class="misi" data-id="mg11-7" data-pilihan="rwxr-x---|rwxrwx---|rw-r-x---" data-h="2953440182" markdown="1">

`chmod 750 laporan.sh` menghasilkan izin apa?

<div class="petunjuk" markdown="1">7 = 4+2+1, 5 = 4+1, 0 = tidak ada.</div>

</div>

<div class="misi" data-id="mg11-8" data-pilihan="Bisa, karena grup keuangan punya w dan dewi anggotanya|Tidak bisa, karena dewi pemilik sehingga hanya set pemilik r-- yang berlaku|Bisa, karena pemilik selalu boleh menulis" data-h="786223098" markdown="1">

Berkas `laba.csv` berizin `-r--rw----`, pemilik dewi, grup keuangan. Dewi anggota grup keuangan. Bisakah dewi **menulis** ke berkas itu (tanpa sudo)?

<div class="petunjuk" markdown="1">Linux hanya memeriksa satu set. Set mana yang dipakai jika Anda pemilik berkas?</div>

</div>

<div class="misi" data-id="mg11-9" data-pilihan="Bisa, karena gaji2025.csv berizin 644|Tidak bisa, karena ani tidak punya x pada direktori rahasia|Bisa, tetapi hanya melihat namanya" data-h="805638567" markdown="1">

Direktori `rahasia` berizin `drwxr-x---`, pemilik dewi, grup keuangan. Di dalamnya ada `gaji2025.csv` berizin `-rw-r--r--`. Ani bukan anggota keuangan. Bisakah ani membaca `gaji2025.csv`?

<div class="petunjuk" markdown="1">Untuk ani, set mana yang berlaku pada direktori, dan apakah set itu punya x?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">11.4</span> Mengubah pemilik dan izin: chmod, chown, chgrp, umask <span class="sub-progres"></span></summary>

### chmod: dua cara menulis izin

**Bentuk oktal** menetapkan seluruh izin sekaligus: `chmod 640 keuangan.csv`. **Bentuk simbolik** mengubah sebagian: siapa (`u` pemilik, `g` grup, `o` lainnya, `a` semua), operasi (`+` tambah, `-` cabut, `=` tetapkan), dan izinnya.

| Perintah | Sebelum | Sesudah | Kegunaan |
|---|---|---|---|
| `chmod o-r keuangan.csv` | `rw-r--r--` (644) | `rw-r-----` (640) | Mencabut akses baca untuk lainnya |
| `chmod g+w penjualan.csv` | `rw-r-----` (640) | `rw-rw----` (660) | Kasir boleh menulis |
| `chmod u=rwx,g=rx,o= laporan.sh` | apa pun | `rwxr-x---` (750) | Skrip hanya untuk pemilik dan grup |
| `chmod -R o-rwx /srv/kasus/data` | campuran | lainnya kosong di semua isi | Menutup folder untuk lainnya, termasuk isinya |

Bentuk oktal cocok untuk laporan (jelas dan bisa diulang). Bentuk simbolik lebih aman untuk perubahan kecil karena tidak menyentuh bit lain. Hati-hati dengan `-R` (rekursif): `chmod -R 640` pada folder juga mencabut `x` dari direktori di dalamnya sehingga tidak bisa dimasuki lagi.

### chown dan chgrp

```bash
sudo chown citra gaji.csv
sudo chgrp keuangan keuangan.csv
sudo chown dewi:keuangan keuangan.csv
```

`chown` mengganti pemilik (dan grup sekaligus jika ditulis `pemilik:grup`); `chgrp` mengganti grup saja. Hanya root yang boleh mengganti pemilik berkas, karena itu ada `sudo`. Pemilik berkas boleh mengganti grup berkasnya ke grup tempat ia menjadi anggota.

### Contoh: memperbaiki folder data Sinar Jaya

Dari matriks di subbab berikutnya, perbaikan untuk keempat berkas cukup tiga perintah, karena pemilik dan grupnya sudah benar:

```bash
cd /srv/kasus/data
sudo chmod 660 penjualan.csv gaji.csv
sudo chmod 640 keuangan.csv
ls -l
```

```text
total 40
-rw-rw---- 1 citra keuangan  2048 Dec 16 17:02 gaji.csv
-rw-r----- 1 dewi  keuangan  5120 Dec 16 20:30 keuangan.csv
-rw-rw---- 1 dewi  kasir    18432 Dec 16 20:14 penjualan.csv
-rw-rw---- 1 dewi  gudang    7168 Dec 16 19:45 stok.csv
```

Perhatikan bahwa waktu di `ls -l` tidak berubah: `chmod` hanya mengubah metadata, bukan isi berkas. Simpan keluaran `ls -l` sebelum dan sesudah di laporan sebagai bukti perubahan, bersama hasil uji di subbab terakhir.

### umask: izin bawaan untuk berkas baru

Program biasanya meminta `666` untuk berkas dan `777` untuk direktori, lalu SO mencabut bit yang tertulis di **umask**. Dengan umask `027`, berkas baru menjadi `640` dan direktori `750`: lainnya tidak mendapat apa pun. Di Ubuntu 24.04, umask pengguna biasa yang masuk lewat terminal adalah `0002` dan umask root `0022`. Pada keduanya set lainnya tetap mendapat `r`; itu sebabnya berkas ekspor baru di folder bersama sering langsung bisa dibaca semua orang.

### Folder bersama dengan setgid

Ketika ani membuat berkas di folder penjualan, grup berkas itu adalah grup utama ani (`ani`), bukan `kasir`, sehingga kasir lain tidak bisa mengubahnya. Solusinya adalah bit **setgid** pada direktori: `sudo chmod 2770 /srv/kasus/penjualan`.

setgid hanya mengatur grup; izinnya tetap ditentukan umask. Dengan umask `0002`, berkas baru ani menjadi `rw-rw-r--` dan kasir lain bisa mengubahnya. Dengan umask `022` hasilnya `rw-r--r--`: kasir lain hanya bisa membaca. Bila hasilnya harus pasti, pasang ACL bawaan (`setfacl -d`, subbab berikutnya).

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/berkas-baru.svg" alt="Dua hal yang menentukan berkas baru: umask (izin) dan setgid pada direktori (grup)." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.10</b> Dua hal yang menentukan berkas baru: umask (izin) dan setgid pada direktori (grup).</figcaption>
</figure>

<div class="misi" data-id="mg11-10" data-dec="0" data-h="2512374744" markdown="1">

Tulis izin `rwxr-x--x` dalam angka oktal.

<div class="petunjuk" markdown="1">Pemilik rwx = 7, grup r-x = 5, lainnya --x = 1.</div>

</div>

<div class="misi" data-id="mg11-11" data-dec="0" data-h="2291914577" markdown="1">

Umask server klinik diatur `077`. Program membuat berkas rekam medis baru dengan meminta izin `666`. Izin akhir berkas itu dalam oktal?

<div class="petunjuk" markdown="1">Cabut bit umask per digit: angka umask 0 tidak mencabut apa pun, angka 7 mencabut r, w dan x.</div>

</div>

<div class="misi" data-id="mg11-12" data-dec="0" data-h="2428339554" markdown="1">

Berkas berizin `644` diubah dengan `chmod u+x,o-r`. Izin akhirnya dalam oktal?

<div class="petunjuk" markdown="1">Kerjakan per set. Grup: r ditambah w. Lainnya: r dicabut.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">11.5</span> Root, sudo, dan least privilege <span class="sub-progres"></span></summary>

### Root dan sudo

**Root** adalah akun administrator Linux (UID 0). Pemeriksaan izin baca dan tulis tidak berlaku untuk root: root bisa membaca `gaji.csv` apa pun izinnya. Karena itu Ubuntu tidak menyarankan masuk sebagai root. Pengguna yang dipercaya menjalankan satu perintah sebagai root dengan **sudo**:

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/sudo-alur.svg" alt="Alur sebuah perintah sudo. Setiap tindakan admin tercatat atas nama orangnya." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.11</b> Alur sebuah perintah `sudo`. Setiap tindakan admin tercatat atas nama orangnya.</figcaption>
</figure>

```bash
sudo grep 'COMMAND=' /var/log/auth.log | tail -1
```

```text
2026-12-16T20:41:07.512345+07:00 kasir-srv sudo:     dewi : TTY=pts/0 ; PWD=/srv/kasus/data ; USER=root ; COMMAND=/usr/bin/chmod 640 keuangan.csv
```

Baris ini menjawab pertanyaan audit: siapa (pengguna yang menjalankan `sudo`), kapan, di folder mana, sebagai siapa (root), dan perintah apa. Pengguna biasa bisa memeriksa haknya sendiri dengan `sudo -l`.

Menambahkan kasir ke grup `sudo` "supaya bisa memperbaiki printer sendiri" berarti memberinya akses ke seluruh data, termasuk gaji. Untuk kebutuhan sempit seperti itu, admin bisa memberi izin sudo khusus untuk satu perintah, atau mengerjakannya sendiri.

### Least privilege dan pemisahan tugas

**Least privilege** (hak minimum): setiap peran hanya mendapat akses yang dibutuhkan pekerjaannya, tidak lebih. Prinsip pendampingnya adalah **pemisahan tugas** (*separation of duties*): satu orang tidak memegang dua tugas yang seharusnya saling mengawasi, misalnya staf gudang yang mencatat barang masuk sekaligus menyetujui penyesuaian stok. Kedua prinsip ini mengurangi kerugian akibat kesalahan, kecurangan, dan akun yang dibobol.

### Hak di SO dan hak di aplikasi

Grup Linux adalah bentuk sederhana dari **kendali akses berbasis peran** (*role-based access control*, RBAC): hak diberikan kepada peran, lalu orang dimasukkan ke peran. Aplikasi bisnis biasanya punya pengaturan peran sendiri, misalnya hanya supervisor yang boleh membatalkan transaksi. Hak di aplikasi melindungi **fitur**; hak di SO melindungi **berkas dan data di server**, termasuk ketika seseorang tidak lewat aplikasi (folder bersama, SSH). Analisis Anda di AFL-3 berfokus pada lapisan SO.

### Matriks peran × data

Langkah pertama analisis hak akses adalah **matriks peran × data**: baris adalah data, kolom adalah peran, isinya hak yang dibutuhkan pekerjaan. Untuk Sinar Jaya:

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/matriks.svg" alt="Matriks peran × data Sinar Jaya." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.12</b> Matriks peran × data Sinar Jaya.</figcaption>
</figure>

Matriks lalu diterjemahkan ke Linux: setiap data diberi grup peran yang mengaksesnya, pemiliknya ditetapkan, dan set "lainnya" dikosongkan untuk data sensitif.

| Berkas | Pemilik:grup | Izin | Alasan |
|---|---|---|---|
| `penjualan.csv` | dewi:kasir | 660 | Pemilik dan kasir baca-tulis; selain itu ditolak |
| `stok.csv` | dewi:gudang | 660 | Pemilik dan gudang baca-tulis |
| `keuangan.csv` | dewi:keuangan | 640 | Keuangan hanya membaca |
| `gaji.csv` | citra:keuangan | 660 | Citra pemilik, dewi lewat grup keuangan |

Bandingkan dengan keluaran `ls -l` di subbab ketiga: `penjualan.csv` (664) dan `keuangan.csv` (644) bisa dibaca semua orang, dan `gaji.csv` (666) bahkan bisa ditulis semua orang. Tiga temuan akses berlebih.

<div class="misi" data-id="mg11-13" data-dec="0" data-h="2596262839" markdown="1">

Matriks menambahkan skrip `cek_stok.sh`: pemilik (dewi) boleh membaca, mengubah dan menjalankannya; grup gudang hanya boleh membaca dan menjalankannya; pengguna lain hanya boleh membacanya. Izin oktal yang tepat?

<div class="petunjuk" markdown="1">Tentukan rwx untuk pemilik, grup dan lainnya, lalu jumlahkan r = 4, w = 2, x = 1.</div>

</div>

<div class="misi" data-id="mg11-14" data-h="2500597458" markdown="1">

Pada baris `auth.log` di atas, siapa yang menjalankan `chmod 640 keuangan.csv`? Tulis nama penggunanya.

<div class="petunjuk" markdown="1">Nama pengguna ditulis setelah `sudo:` dan sebelum `: TTY=`. `USER=root` adalah akun yang dipakai untuk menjalankan perintah, bukan pelakunya.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">11.6</span> Data sensitif dan klasifikasi data <span class="sub-progres"></span></summary>

Menutup semua data membuat staf tidak bisa bekerja; membuka semuanya membuat data penting bocor. Cara yang dipakai organisasi adalah **klasifikasi data**: setiap jenis data diberi tingkat kerahasiaan, dan setiap tingkat punya aturan perlindungan bawaan.

### Tiga tingkat yang cukup untuk usaha kecil

| Tingkat | Contoh | Aturan bawaan di server |
|---|---|---|
| Publik | Daftar harga, jadwal kelas, menu kafe | Boleh dibaca semua staf; tetap hanya pemilik data yang menulis |
| Internal | Stok barang, jadwal shift, data antrean | Hanya grup peran terkait; set lainnya kosong |
| Rahasia | Gaji, laba, rekam medis, KTP tamu, nilai dan pembayaran siswa | Grup sekecil mungkin, set lainnya kosong, backup ikut dilindungi, akses diuji paling ketat |

Kolom "data sensitif" di kartu kasus Anda menunjukkan data yang hampir pasti masuk tingkat rahasia: harga beli dan laba untuk toko bangunan, rekam medis untuk klinik, data pelanggan dan omzet untuk kafe, nilai dan pembayaran siswa untuk bimbingan belajar, piutang dan harga khusus untuk distributor, data tamu (KTP) untuk hotel.

Klasifikasi juga menentukan hal di luar izin berkas: data rahasia tidak boleh dikirim lewat grup pesan, salinan ekspornya harus dihapus setelah dipakai, dan arsip backup-nya disimpan di tempat yang sama terlindunginya dengan data aslinya.

### Kewajiban hukum

Sebagian data rahasia adalah **data pribadi**. Di Indonesia, pelindungannya diatur Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP). Undang-undang ini antara lain menggolongkan data kesehatan dan data keuangan pribadi sebagai data pribadi yang bersifat spesifik, dan mewajibkan pihak yang mengelola data pribadi untuk melindunginya serta memberi tahu pemilik data jika terjadi kegagalan pelindungan. Anda tidak perlu menghafal pasalnya, tetapi rekomendasi untuk klinik atau hotel akan lebih kuat jika menyebut bahwa akses berlebih ke rekam medis atau KTP bukan hanya risiko bisnis, melainkan juga risiko hukum. Kutip dari naskah resmi di situs pemerintah, bukan dari ringkasan AI.

### Ketika dua peran butuh hak berbeda pada data yang sama

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/klinik-acl.svg" alt="Di klinik, dokter dan perawat butuh hak berbeda pada rekam medis yang sama." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.13</b> Di klinik, dokter dan perawat butuh hak berbeda pada rekam medis yang sama.</figcaption>
</figure>

Penyelesaiannya: direktori `rekam_medis` dimiliki grup `dokter` dengan izin `770` (set lainnya kosong), lalu perawat diberi pengecualian lewat ACL grup:

```bash
sudo chgrp dokter /srv/klinik/rekam_medis
sudo chmod 770 /srv/klinik/rekam_medis
sudo setfacl -R -m g:perawat:rX /srv/klinik/rekam_medis
sudo setfacl -R -d -m g:perawat:rX /srv/klinik/rekam_medis
```

Opsi `-R` memberi hak pada folder **dan** semua isinya. Bila ACL hanya dipasang pada folder, perawat melihat daftar berkas tetapi gagal membukanya. Perintah terakhir memasang ACL bawaan (`-d`) yang diwarisi berkas baru. Huruf `X` besar memberi `x` hanya pada direktori. Yang penting bagi analis: ketika matriks menunjukkan dua peran dengan hak berbeda pada data yang sama, catat itu sebagai kebutuhan ACL dan ujilah keduanya.

<div class="misi" data-id="mg11-15" data-pilihan="Publik, karena hanya resepsionis yang memakainya|Internal, cukup ditutup untuk tamu|Rahasia: grup sekecil mungkin, set lainnya kosong, backup ikut dilindungi" data-h="3946245318" markdown="1">

Hotel kecil menyimpan hasil pindai KTP tamu di server. Tingkat klasifikasi dan aturan yang tepat?

<div class="petunjuk" markdown="1">KTP berisi data pribadi. Lihat tabel klasifikasi dan bagian kewajiban hukum.</div>

</div>

<div class="misi" data-id="mg11-16" data-dec="0" data-h="2377859602" markdown="1">

Direktori `jadwal_praktik` harus bisa dimasuki, dibaca dan diubah isinya oleh pemilik dan grup `dokter`, sedangkan pengguna lain (perawat, resepsionis) hanya boleh memasukinya dan melihat isinya. Izin oktal direktori itu?

<div class="petunjuk" markdown="1">Tentukan rwx untuk pemilik, grup dan lainnya. Ingat, direktori butuh x untuk dimasuki dan w untuk mengubah isinya.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">11.7</span> Menguji hak akses: positif, negatif, dan risiko sisa <span class="sub-progres"></span></summary>

Mengubah izin belum membuktikan apa pun. Klaim "izin sudah aman" baru bernilai jika diuji dengan **uji positif** dan **uji negatif**.

<figure class="gbr" markdown="1">
<img src="../assets/img/mg11/uji-dua-arah.svg" alt="Dua jenis uji hak akses, dijalankan sebelum dan sesudah perbaikan." loading="lazy">
<figcaption markdown="span"><b>Gambar 11.14</b> Dua jenis uji hak akses, dijalankan sebelum dan sesudah perbaikan.</figcaption>
</figure>

### Di Linux: menguji sebagai orang lain

Admin bisa menjalankan perintah sebagai pengguna lain dengan `sudo -u`:

```bash
sudo -u ani cat /srv/kasus/data/keuangan.csv
sudo -u ani test -r /srv/kasus/data/gaji.csv && echo BISA || echo DITOLAK
sudo -u ani test -w /srv/kasus/data/gaji.csv && echo BISA || echo DITOLAK
sudo -u ani test -w /srv/kasus/data/penjualan.csv && echo BISA || echo DITOLAK
```

```text
cat: /srv/kasus/data/keuangan.csv: Permission denied
DITOLAK
DITOLAK
BISA
```

`test -w` memeriksa apakah pengguna itu boleh menulis tanpa benar-benar mengubah isi berkas, sehingga aman dipakai pada data asli. `test -r` memeriksa izin baca dengan cara yang sama. Untuk data rahasia seperti gaji, uji **keduanya**: berkas yang tidak bisa ditulis kasir belum tentu tidak bisa dibacanya.

### Tabel uji sebelum dan sesudah

Catat setiap uji dalam tabel yang sama sebelum dan sesudah perbaikan. Tabel inilah bukti utama di bagian 3 AFL-3.

| No | Pengguna | Aksi | Berkas | Harapan | Sebelum | Sesudah |
|---|---|---|---|---|---|---|
| 1 | ani | baca | keuangan.csv | ditolak | **bisa** (gagal) | ditolak (lulus) |
| 2 | ani | tulis | penjualan.csv | bisa | bisa (lulus) | bisa (lulus) |
| 3 | ani | baca | gaji.csv | ditolak | **bisa** (gagal) | ditolak (lulus) |
| 4 | ani | tulis | gaji.csv | ditolak | **bisa** (gagal) | ditolak (lulus) |
| 5 | budi | baca | penjualan.csv | ditolak | **bisa** (gagal) | ditolak (lulus) |

Di aktivitas kelas (LK8) urutannya: susun matriks, buat grup dan pengguna di VM, rekam `ls -l` dan jalankan semua uji (kolom "Sebelum"), perbaiki dengan `chown`, `chgrp` dan `chmod`, lalu jalankan uji yang **sama persis** lagi (kolom "Sesudah"). Setiap baris matriks minimal punya satu uji positif dan satu uji negatif. Uji yang gagal sesudah perbaikan bukan aib; tulis apa yang salah dan bagaimana Anda memperbaikinya, karena itu menunjukkan kajian yang kritis.

### ACL: pengecualian untuk satu orang

Kadang satu orang di luar grup butuh akses ke satu berkas, misalnya seorang konsultan pajak yang hanya perlu membaca `keuangan.csv`. Memasukkannya ke grup keuangan terlalu luas karena ia juga akan bisa membaca gaji. Untuk pengecualian seperti ini Linux punya **ACL** (*access control list*):

```bash
sudo setfacl -m u:eko:r keuangan.csv
getfacl -c keuangan.csv
```

```text
user::rw-
user:eko:r--
group::r--
mask::r--
other::---
```

Berkas yang punya ACL tampil dengan tanda `+` di `ls -l` (`-rw-r-----+`). Opsi `-c` menyembunyikan baris judul (nama berkas, pemilik, grup). Pakai ACL secukupnya: terlalu banyak pengecualian membuat hak akses sulit diaudit. Jika perintahnya belum ada, paketnya bernama `acl`.

### Risiko sisa

Izin berkas yang benar belum menutup semua celah. Jenjang A pada kriteria Kajian proteksi data meminta Anda mengkritisi risiko yang masih tersisa, misalnya:

- **Backup**: arsip `backup-*.tar.gz` berisi salinan `gaji.csv`. Jika arsipnya berizin `644`, semua orang bisa mengekstraknya.
- **Akun bersama** yang masih dipakai, atau akun staf yang sudah keluar tetapi belum dikunci.
- **Anggota grup sudo** yang terlalu banyak.
- **Salinan di luar server**: ekspor ke flashdisk, lampiran surel, laptop pribadi.

### Coba: hak akses per peran

Simulator berikut memakai empat pengguna dan empat berkas Sinar Jaya. Kondisi awalnya sengaja dibuat salah. Uji beberapa akses dulu di panel B, lalu perbaiki grup dan izin di panel A sampai sepuluh uji wajib di panel C lulus. Perhatikan perintah `chgrp` dan `chmod` yang disusun simulator dari perubahan Anda.

<div class="w" data-widget="perms"></div>

<div class="misi" data-id="mg11-17" data-pilihan="Ya, lewat izin lainnya (r--)|Tidak, karena ani bukan pemilik|Ya, karena ani anggota grup keuangan" data-h="801295241" markdown="1">

Pada kondisi awal, `keuangan.csv` berizin 644. Bisakah **ani** (kasir) membacanya, dan mengapa?

<div class="petunjuk" markdown="1">Ani bukan pemilik dan bukan anggota grup berkas itu. Izin mana yang berlaku?</div>

</div>

<div class="misi" data-id="mg11-18" data-goal="perm-tested" markdown="1">

Lakukan paling sedikit **tiga** uji akses manual di panel uji.

</div>

<div class="misi" data-id="mg11-19" data-goal="perm-all-pass" markdown="1">

Perbaiki pemilik, grup dan izin sampai **kesepuluh uji wajib lulus**.

</div>

<div class="misi" data-id="mg11-20" data-h="2173061914" markdown="1">

Pada keluaran `getfacl -c keuangan.csv` di atas, pengguna mana yang mendapat akses khusus lewat ACL? Tulis nama penggunanya.

<div class="petunjuk" markdown="1">Cari baris yang diawali `user:` dan berisi nama, bukan `user::` (pemilik).</div>

</div>

<div class="misi" data-id="mg11-21" data-pilihan="chmod 777 agar semua staf tidak terhambat|Grup per peran dan izin seminimal mungkin, diuji positif dan negatif|Satu akun bersama untuk semua staf" data-h="2679796853" markdown="1">

Rekomendasi hak akses yang benar untuk pemilik usaha?

<div class="petunjuk" markdown="1">Ingat least privilege, satu orang satu akun, dan bahwa klaim harus dibuktikan dengan uji.</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Identifikasi (siapa), otentikasi (buktinya), otorisasi (boleh apa), lalu pencatatan. Akun bersama merusak identifikasi dan membuat log tidak bisa dipercaya: satu orang, satu akun.
- Linux mengenali pengguna dari UID dan grup dari GID. `/etc/passwd`, `/etc/group` dan `id` menunjukkan siapa anggota apa. `usermod -aG` menambah grup; tanpa `-a`, daftar grup diganti.
- Setiap berkas punya pemilik, grup dan tiga set izin rwx. Linux memeriksa satu set saja: pemilik, lalu grup, lalu lainnya.
- Oktal: r = 4, w = 2, x = 1, dijumlahkan per set. Pada direktori, `x` berarti boleh masuk, dan `w` berarti boleh membuat dan menghapus berkas di dalamnya.
- `chmod` (oktal atau simbolik), `chown` dan `chgrp` mengubah izin dan kepemilikan. umask menentukan izin berkas baru dan setgid menentukan grupnya, jadi folder bersama membutuhkan keduanya atau ACL bawaan.
- Root melewati pemeriksaan izin; sudo mencatat tindakan admin atas nama orangnya di `auth.log`. Setiap anggota grup sudo setara root.
- Least privilege diterapkan lewat matriks peran × data, lalu diterjemahkan menjadi grup, pemilik dan izin.
- Klasifikasi data (publik, internal, rahasia) menentukan aturan bawaan. Data pribadi seperti rekam medis dan KTP juga dilindungi UU PDP. Dua peran dengan hak berbeda pada data yang sama ditangani dengan ACL.
- Perbaikan dibuktikan dengan uji positif dan negatif (`sudo -u`, `test -r`, `test -w`) sebelum dan sesudah. ACL dipakai untuk pengecualian. Risiko sisa (backup, akun bersama, sudo, salinan di luar server) tetap dicatat.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Identifikasi / otentikasi / otorisasi | Mengaku siapa / membuktikan identitas / menentukan hak |
| MFA | Otentikasi dengan dua faktor atau lebih (diketahui, dimiliki, melekat) |
| UID / GID | Nomor pengguna / nomor grup |
| Grup utama / grup tambahan | Grup di kolom GID `/etc/passwd` / grup lain tempat pengguna menjadi anggota |
| Izin rwx | Baca, tulis, jalankan (pada direktori: lihat daftar, ubah isi folder, masuk) |
| Oktal | Penulisan izin dengan angka: r = 4, w = 2, x = 1 per set |
| umask | Bit izin yang dicabut dari berkas dan direktori baru |
| setgid pada direktori | Berkas baru di direktori itu mewarisi grup direktori |
| Root / sudo | Akun administrator / menjalankan satu perintah sebagai root dengan pencatatan |
| Least privilege | Setiap peran hanya mendapat hak yang dibutuhkan pekerjaannya |
| Pemisahan tugas | Tugas yang saling mengawasi tidak dipegang satu orang |
| Matriks peran × data | Tabel hak setiap peran terhadap setiap data, disusun dari proses bisnis |
| Uji positif / negatif | Membuktikan akses yang seharusnya bisa / yang seharusnya ditolak |
| ACL | Daftar hak tambahan per pengguna atau grup pada satu berkas |
| Klasifikasi data | Pengelompokan data menurut tingkat kerahasiaan (publik, internal, rahasia) |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

Bab ini sudah cukup untuk kuis, aktivitas kelas dan tugas. Hanya satu bacaan singkat yang wajib; sisanya untuk yang ingin tahu lebih jauh.

- **Wajib, singkat.** R3 Ubuntu Server documentation, halaman "User management": pengguna, grup, sudo dan kebijakan kata sandi. https://documentation.ubuntu.com/server/how-to/security/user-management/
- **Opsional.** R6 Shotts, *The Linux Command Line* (PDF gratis), bab 9 "Permissions": pemilik, grup, rwx, `chmod`, `umask`, `su`, `sudo`, `chown`, `chgrp`.
- **Opsional.** R2 OSTEP (gratis), bab 55 "Access Control": ACL, kemampuan (*capabilities*), dan kendali akses berbasis peran.
- **Opsional.** R2 OSTEP, bab 53 "Introduction to Operating System Security" dan bab 54 "Authentication".
- **Opsional.** R4 Silberschatz dkk., bab 16 "Security" dan bab 17 "Protection".
- **Opsional.** R1 Tomsho, *Guide to Operating Systems*: bagian akun pengguna, grup, dan izin berkas dari sudut pandang praktik TI.
- **Opsional.** Man page di server: `man chmod`, `man useradd`, `man usermod`, `man sudo`, `man getfacl`.

</details>


<div class="kode-selesai" data-week="11"></div>



## Di kelas

<details class="sub kelas" markdown="1">
<summary>LK8: Hak akses per peran organisasi</summary>

<span class="lbl kind">Aktivitas kelas</span> Memetakan peran usaha ke pengguna, grup dan izin, lalu menemukan akses berlebih.

1. Buat matriks peran × data: pemilik, kasir, gudang, akuntan × data penjualan, stok, keuangan (baca/tulis/tidak).
2. Di VM Anda, buat grup dan pengguna sesuai peran: `sudo groupadd kasir`, `sudo useradd -m -G kasir ani`.
3. Periksa izin data yang ada: `ls -l /srv/kasus/data`, `getfacl` bila perlu. Tandai akses yang melebihi matriks.
4. Uji positif dan negatif: `sudo -u ani cat /srv/kasus/data/keuangan.csv` harus ditolak, `sudo -u ani cat .../penjualan.csv` harus berhasil.
5. Perbaiki dengan `chown`, `chgrp`, `chmod` (least privilege), lalu uji ulang.

**Hasilnya:** Matriks, daftar temuan, hasil uji positif/negatif sebelum dan sesudah perbaikan.

</details>

<details class="sub kelas" markdown="1">
<summary>Check-in: Analisis kapasitas dan temuan hak akses</summary>

<span class="lbl kind">Check-in</span> Mendapat umpan balik sebelum dinilai.

1. Unggah analisis kapasitas, temuan hak akses dan log verifikasi.
2. Dosen memberi umpan balik tertulis memakai rubrik AFL-3.

**Hasilnya:** Draf + catatan tindak lanjut.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](../tugas/afl-3.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas
- <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian proteksi data
- <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Literasi digital
