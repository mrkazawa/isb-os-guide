# Minggu 7 · Kunci dan saling tunggu: sinkronisasi dan deadlock

<span class="lbl wk">Mg 7</span> <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen proses (proses, thread, penjadwalan CPU, sinkronisasi, deadlock) pada beban kerja aplikasi kasus bisnisnya melalui perhitungan, simulasi dan eksperimen di Linux, hingga menghasilkan rekomendasi kebijakan bagi organisasi yang didukung data.">CPMK-1.2</span> [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](../tugas/afl-2.md)

<div class="hook" markdown="1">
Minggu lalu Anda membuat stok Sinar Jaya hilang: dua kasir menjual dua sak semen, tetapi stok hanya turun satu. Solusinya terdengar mudah: pasang kunci. Tetapi kunci punya harga, karena kasir harus antre, dan bisa menimbulkan masalah baru: dua transaksi saling menunggu selamanya sampai kasir harus mengulang transaksi pelanggan. Bab ini membahas cara mengunci yang benar, mengukur harganya, lalu membuat dan mencegah *deadlock*.
</div>

<div class="tw" style="--c1:37.1%;--c2:43.3%;--c3:19.6%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 7.1–7.6, jalankan simulatornya dan selesaikan 19 misi.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 7<br>• Praktik: uji race dengan flock, bandingkan hasil dan waktu<br>• Check-in AFL-2: umpan balik tertulis | Menindaklanjuti umpan balik check-in pada draf AFL-2 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menjelaskan critical section dan tiga syarat solusi yang baik, lalu menunjukkannya pada transaksi stok.
- Menggunakan penguncian berkas dengan `flock` dan menjelaskan penguncian baris pada transaksi database.
- Menghitung harga penguncian (waktu tunggu, batas throughput) dan menimbangnya dengan kebenaran data.
- Menganalisis deadlock dengan empat syarat Coffman dan graf alokasi sumber daya.
- Membandingkan pencegahan, penghindaran, serta deteksi dan pemulihan deadlock, dan menyatakan batas setiap kebijakan.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Misi terbuka berurutan; jawaban salah membuka petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">7.1</span> Critical section dan mutual exclusion <span class="sub-progres"></span></summary>

Ingat tiga langkah kasir di bab 6: baca stok, kurangi, tulis. Masalahnya bukan pada langkah mana pun, tetapi pada kemungkinan kasir lain menyusup di antara langkah-langkah itu. Bagian program yang memakai data bersama dan tidak boleh dikerjakan lebih dari satu pihak pada saat yang sama disebut **critical section** (bagian kritis). Jaminan bahwa hanya satu pihak yang berada di critical section pada satu waktu disebut **mutual exclusion** (saling meniadakan).

Tidak semua bagian transaksi termasuk critical section. Menghitung total belanja memakai data milik transaksi itu sendiri, sehingga aman dikerjakan bersamaan. Mencetak struk memakai printer kasir masing-masing. Yang kritis hanya bagian yang menyentuh data bersama: membaca dan mengubah stok, nomor faktur berikutnya, saldo kas, atau status kamar hotel. Menentukan batas critical section dengan tepat penting, karena makin besar bagian yang dikunci, makin lama kasir lain menunggu.

Setiap kasus usaha punya critical section sendiri. Temukan yang ada di kasus Anda:

| Usaha | Data bersama | Critical section | Akibat bila tanpa kunci |
|---|---|---|---|
| Toko bangunan | Stok barang | Baca-kurangi-tulis stok | Stok sistem lebih besar dari stok fisik |
| Klinik pratama | Nomor antrean | Ambil nomor terakhir, tambah 1, simpan | Dua pasien mendapat nomor yang sama |
| Kafe | Stok bahan (susu, kopi) | Potong bahan saat pesanan dibuat | Pesanan online diterima padahal bahan habis |
| Bimbel | Kuota kelas | Periksa sisa kursi, daftarkan siswa | Kelas berisi 22 siswa padahal kuota 20 |
| Distributor | Plafon kredit pelanggan | Periksa sisa plafon, catat pesanan | Dua sales melampaui plafon yang sama |
| Hotel | Status kamar | Periksa kamar kosong, tandai terisi | Satu kamar dijual ke dua tamu |

### Tiga syarat solusi yang baik

Buku SO menyebut tiga syarat yang harus dipenuhi solusi critical section. Terjemahannya bagi usaha:

| Syarat | Arti | Pelanggaran yang terasa di toko |
|---|---|---|
| **Mutual exclusion** | Paling banyak satu pihak di critical section | Stok hilang karena dua kasir menulis bersamaan |
| **Progress** (kemajuan) | Jika critical section kosong dan ada yang ingin masuk, salah satu harus bisa masuk | Semua kasir macet padahal tidak ada yang sedang memakai stok |
| **Bounded waiting** (tunggu terbatas) | Setiap pihak pasti mendapat giliran setelah sejumlah giliran pihak lain | Kasir-3 terus kalah cepat dan pelanggannya menunggu tanpa batas |

### Operasi atomik

Tujuan penguncian adalah membuat baca-kurangi-tulis bersifat **atomik** (*atomic*): dari sudut pandang pihak lain, ketiga langkah itu terjadi sekaligus atau tidak sama sekali, tanpa keadaan setengah jadi yang bisa diintip. Perangkat keras menyediakan beberapa instruksi atomik kecil, dan SO serta database membangun kunci di atasnya. Anda tidak perlu tahu instruksinya; yang perlu Anda tahu adalah alat mana yang tersedia dan kapan memakainya.

### Coba: kasir dengan kunci

Di simulator, nyalakan **Pakai kunci (flock)**. Sekarang setiap kasir punya lima langkah: ambil kunci, baca, kurangi, tulis, lepas kunci. Coba lagi urutan yang minggu lalu membuat stok hilang: jalankan "ambil kunci" Kasir A, lalu coba langkah Kasir B. Kasir B tidak bisa maju sampai A melepas kunci. Tekan juga **Jalankan acak 1000 kali** dengan dan tanpa kunci, lalu bandingkan jumlah penjualan yang hilang.

<div class="w" data-widget="race"></div>

Dengan kunci, urutan kebetulan tidak lagi menentukan hasil. Penjadwal tetap bebas menyela kasir A di tengah critical section, tetapi kasir B yang mendapat CPU hanya bisa menunggu kunci, bukan membaca stok yang belum selesai diubah.

<div class="misi" data-id="mg07-1" data-goal="race-lock-ok" markdown="1">

Dengan kunci menyala, selesaikan kedua kasir dan dapatkan **stok akhir yang benar**.

</div>

<div class="misi" data-id="mg07-2" data-pilihan="Mencetak struk|Membaca stok, menguranginya, lalu menulis stok|Menghitung total belanja" data-h="1587276599" markdown="1">

Bagian mana yang menjadi *critical section* pada kasir?

<div class="petunjuk" markdown="1">Critical section adalah bagian yang menyentuh data bersama.</div>

</div>

<div class="misi" data-id="mg07-3" data-pilihan="Mutual exclusion|Progress|Bounded waiting" data-h="4090201605" markdown="1">

Pada jam sibuk, Kasir-1 dan Kasir-2 terus bergantian mendapat kunci stok, sedangkan Kasir-3 selalu kalah dan pelanggannya menunggu lama sekali. Syarat mana yang dilanggar?

<div class="petunjuk" markdown="1">Data stok tetap benar dan kunci tidak pernah menganggur. Yang bermasalah adalah jaminan giliran.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">7.2</span> Kunci dan flock di Linux <span class="sub-progres"></span></summary>

**Kunci** (*lock*) adalah penanda kepemilikan sementara atas data bersama. Pihak yang ingin masuk critical section harus **mengambil** kunci (*acquire*); setelah selesai ia **melepas** kunci (*release*). Kunci untuk mutual exclusion sering disebut **mutex** (*mutual exclusion lock*). Jika kunci sedang dipegang pihak lain, ada dua cara menunggu:

- **Tidur** (*blocking*): proses masuk status Menunggu (`S` di `ps`) dan dibangunkan ketika kunci dilepas. CPU bebas dipakai proses lain. Ini cara yang dipakai aplikasi biasa.
- **Berputar** (*spinning*): proses terus memeriksa "sudah lepas belum?" sambil memakai CPU. Hanya masuk akal bila critical section sangat singkat, misalnya di dalam kernel.

### `flock`: kunci berkas dari skrip

Untuk skrip shell, Linux menyediakan perintah `flock`. Pola yang dianjurkan di manual `flock` adalah membuka berkas kunci pada nomor *file descriptor* tertentu, lalu menguncinya:

```bash
#!/bin/bash
for i in $(seq "$1"); do
  (
    flock -x 9                    # ambil kunci eksklusif, tunggu bila dipegang
    stok=$(cat stok.txt)
    stok=$((stok - 1))
    echo "$stok" > stok.txt
  ) 9>stok.lock                   # kunci dilepas saat blok ini selesai
done
```

Inilah bentuk `kasir-flock.sh` di aktivitas Uji kunci. Berkas `stok.lock` hanya berfungsi sebagai "gagang pintu"; isinya tidak penting.

| Pilihan `flock` | Arti | Kapan dipakai |
|---|---|---|
| `-x` | Kunci eksklusif (bawaan): satu pemegang | Mengubah stok |
| `-s` | Kunci bersama: banyak pembaca boleh bersamaan, penulis harus menunggu | Laporan yang hanya membaca stok |
| `-n` | Jangan menunggu; langsung gagal bila kunci dipegang | Pekerjaan yang lebih baik dilewati daripada antre, misalnya backup kedua yang terjadwal bertabrakan |
| `-w 5` | Tunggu paling lama 5 detik, lalu gagal | Batas waktu agar tidak menunggu selamanya |

Contoh pemakaian `-n` untuk mencegah dua laporan berjalan bersamaan bila jadwal cron bertabrakan:

```bash
flock -n /var/lock/laporan.lock /opt/sinarjaya/laporan.sh || echo "Laporan masih berjalan, dilewati"
```

Bila `flock -w` menyerah karena batas waktunya habis, ia keluar dengan kode status bukan nol dan perintah di belakangnya tidak dijalankan. Skrip harus memeriksa kode status itu, misalnya mencatat kegagalan ke log dan mencoba lagi nanti, bukan diam-diam melewatkan penjualan.

### Siapa yang memegang kunci?

Ketika kasir "macet menunggu", pertanyaan pertama adalah siapa yang memegang kunci. Perintah `lslocks` menampilkan kunci berkas yang sedang aktif beserta PID pemegangnya:

```text
COMMAND           PID  TYPE SIZE MODE  M START END PATH
bash             5120 FLOCK   0B WRITE 0     0   0 /home/ani/stok.lock
```

Dengan PID itu Anda bisa memakai alat dari bab 5: `ps -o pid,stat,cmd -p 5120` untuk melihat apakah pemegangnya masih bekerja, tertidur, atau dibekukan (`T`).

### Dua sifat penting

Pertama, kunci `flock` **dilepas otomatis** ketika proses pemegangnya berakhir, termasuk bila proses itu dibunuh atau rusak. Ini kelebihan dibanding cara lama "buat berkas penanda, hapus setelah selesai": jika program mati sebelum menghapus penanda, semua kasir terkunci sampai ada orang yang menghapusnya.

Kedua, kunci `flock` bersifat **advisory** (sukarela): ia hanya menghalangi program yang juga memakai `flock` pada berkas kunci yang sama. Skrip lain yang langsung menulis `stok.txt` tanpa `flock` tetap bisa menyusup. Artinya penguncian adalah **kebijakan bersama**: semua program yang menyentuh stok harus mengikuti aturan yang sama. Dalam rekomendasi AFL-2, sebutkan program mana saja yang wajib mengikuti aturan itu.

Kembali ke peringatan di bab 5: jika proses yang sedang memegang kunci dibekukan dengan `kill -STOP`, kuncinya tetap dipegang dan semua kasir menunggu sampai proses itu dilanjutkan.

<div class="misi" data-id="mg07-4" data-pilihan="Data stok jadi salah|Laporan tidak bisa dibuat|Kasir harus antre sehingga sedikit lebih lambat" data-h="3150191014" markdown="1">

Apa *harga* dari memakai kunci?

<div class="petunjuk" markdown="1">Lihat tombol "menunggu kunci" di simulator saat satu kasir memegang kunci.</div>

</div>

<div class="misi" data-id="mg07-5" data-pilihan="Backup kedua langsung gagal dan tidak berjalan|Backup kedua menunggu sampai backup pertama selesai, lalu berjalan|Kedua backup berjalan bersamaan" data-h="2864554037" markdown="1">

Backup dijadwalkan dengan `flock -n /var/lock/backup.lock backup.sh`. Backup pertama belum selesai ketika jadwal berikutnya tiba. Apa yang terjadi pada backup kedua?

<div class="petunjuk" markdown="1">Pilihan <code>-n</code> berarti tidak menunggu.</div>

</div>

<div class="misi" data-id="mg07-6" data-pilihan="Aman, karena kasir-flock.sh sudah memakai kunci|Tidak aman, karena flock hanya menghalangi program yang juga memakai flock pada berkas kunci yang sama|Aman, karena kernel menolak semua penulisan ke stok.txt selama kunci dipegang" data-h="188019533" markdown="1">

Kasir memakai `kasir-flock.sh`, tetapi staf gudang memakai skrip lama `terima_barang.sh` yang menulis `stok.txt` tanpa `flock`. Apakah stok aman?

<div class="petunjuk" markdown="1">Kunci flock bersifat advisory (sukarela).</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">7.3</span> Kunci di database: transaksi dan penguncian baris <span class="sub-progres"></span></summary>

Kebanyakan aplikasi bisnis tidak menyimpan stok di berkas teks, tetapi di database. Masalahnya tetap sama. Jika aplikasi membaca stok dengan `SELECT`, menghitung sisanya di program, lalu menulis angka hasil hitungannya dengan `UPDATE`, dua kasir bisa membaca angka yang sama dan lost update terjadi lagi. Database menyediakan alat yang lebih baik daripada `flock`: **transaksi** dan **kunci baris**.

### Transaksi dan ACID

**Transaksi** (*transaction*) adalah sekumpulan perintah database yang diperlakukan sebagai satu kesatuan: semuanya berhasil (`COMMIT`) atau semuanya dibatalkan (`ROLLBACK`). Sifat yang dijamin database biasanya diringkas sebagai **ACID**:

| Sifat | Arti | Contoh penjualan semen |
|---|---|---|
| *Atomicity* | Semua atau tidak sama sekali | Stok berkurang **dan** penjualan tercatat, atau tidak keduanya |
| *Consistency* | Aturan data tetap terpenuhi | Stok tidak boleh negatif |
| *Isolation* | Transaksi yang berjalan bersamaan tidak saling mengacaukan | Kasir A dan B tidak saling menimpa |
| *Durability* | Yang sudah di-commit tidak hilang | Listrik padam setelah commit, data tetap ada |

### Dua cara aman mengurangi stok

Cara pertama: biarkan database menghitung, dalam satu perintah. Database mengunci baris itu selama perintah berjalan, sehingga baca-kurangi-tulis menjadi atomik.

```sql
UPDATE barang SET stok = stok - 1 WHERE id = 17 AND stok >= 1;
```

Jika hasilnya "0 rows affected", stok sudah habis dan aplikasi menolak penjualan. Tidak ada lost update dan tidak ada overselling.

Cara kedua: kunci baris secara eksplisit di dalam transaksi, bila aplikasi perlu memeriksa beberapa hal sebelum mengubah:

```sql
START TRANSACTION;
SELECT stok FROM barang WHERE id = 17 FOR UPDATE;   -- baris 17 dikunci
UPDATE barang SET stok = stok - 1 WHERE id = 17;
INSERT INTO penjualan (barang_id, jumlah) VALUES (17, 1);
COMMIT;                                              -- kunci dilepas
```

### Ukuran kunci (granularitas)

Mesin penyimpanan InnoDB, bawaan MariaDB dan MySQL, mengunci **per baris**. Kasir yang menjual semen (baris 17) tidak menghalangi kasir yang menjual cat (baris 42). Mesin lama seperti MyISAM, atau perintah `LOCK TABLES`, mengunci **seluruh tabel**: semua kasir menunggu, apa pun barangnya. Makin kecil ukuran kunci, makin banyak transaksi yang bisa berjalan bersamaan, dengan harga pengelolaan kunci yang lebih rumit.

Transaksi yang harus menunggu kunci baris tidak menunggu selamanya. InnoDB membatalkan penantian setelah `innodb_lock_wait_timeout` detik (bawaannya 50) dengan pesan:

```text
ERROR 1205 (HY000): Lock wait timeout exceeded; try restarting transaction
```

Bagi kasir, 50 detik adalah waktu yang sangat lama. Pesan ini biasanya tanda ada transaksi yang memegang kunci terlalu lama, misalnya laporan yang membuka transaksi lalu lupa di-commit.

### Pesimis atau optimis

Cara di atas disebut **penguncian pesimis** (*pessimistic locking*): kunci diambil dulu karena tabrakan dianggap mungkin terjadi. Banyak aplikasi web dan ERP juga memakai **penguncian optimis** (*optimistic locking*) untuk data yang diubah lewat formulir. Setiap baris punya kolom versi. Aplikasi membaca data beserta versinya tanpa mengunci, lalu saat menyimpan memakai syarat "hanya ubah bila versinya masih sama". Jika orang lain sudah menyimpan lebih dulu, versi berubah, penyimpanan ditolak, dan pengguna diminta memuat ulang.

| Cara | Cocok untuk | Harga |
|---|---|---|
| Pesimis (kunci dulu) | Data yang sering diperebutkan dan transaksi singkat: stok kasir | Pihak lain menunggu |
| Optimis (periksa versi saat simpan) | Data yang jarang diperebutkan dan diedit lama oleh manusia: data pelanggan, harga khusus | Sesekali pengguna harus mengulang isian |

Alasan memilih optimis untuk formulir sederhana: Anda tidak ingin kunci dipegang selama staf keuangan mengetik dan pergi makan siang.

<div class="misi" data-id="mg07-7" data-pilihan="Baca stok dengan SELECT, hitung sisa di aplikasi, lalu UPDATE stok = angka hasil hitungan|Satu perintah UPDATE yang menyuruh database sendiri mengurangi stok 1 bila stok masih ada|Kunci seluruh tabel barang dengan LOCK TABLES setiap transaksi" data-h="1655548575" markdown="1">

Cara mana yang mencegah lost update **dan** paling sedikit membuat kasir lain menunggu?

<div class="petunjuk" markdown="1">Satu cara masih rawan race, satu cara membuat semua kasir antre walaupun barangnya berbeda.</div>

</div>

<div class="misi" data-id="mg07-8" data-pilihan="Tidak, keduanya berjalan bersamaan karena barisnya berbeda|Ya, kasir 2 menunggu sampai kasir 1 commit|Tidak, karena InnoDB tidak memakai kunci" data-h="3757079229" markdown="1">

Dengan InnoDB, kasir 1 menjual semen (baris 17) dan kasir 2 menjual cat (baris 42) pada saat yang sama. Apakah kasir 2 harus menunggu?

<div class="petunjuk" markdown="1">InnoDB mengunci per baris.</div>

</div>

<div class="misi" data-id="mg07-9" data-pilihan="Consistency|Durability|Atomicity" data-h="26962556" markdown="1">

Saat penjualan dicatat, server mati setelah stok dikurangi tetapi sebelum baris penjualan ditulis. Setelah menyala, database membatalkan pengurangan stok itu. Sifat ACID mana yang bekerja?

<div class="petunjuk" markdown="1">Semua atau tidak sama sekali.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">7.4</span> Harga penguncian <span class="sub-progres"></span></summary>

Kunci membuat data benar, tetapi tidak gratis. Ada tiga harga yang perlu dinyatakan dalam setiap rekomendasi.

### Harga 1: pekerjaan menjadi berurutan

Selama satu pihak memegang kunci, pihak lain yang butuh kunci yang sama menunggu. Bagian yang dikunci menjadi berurutan (*serialized*): menambah CPU atau kasir tidak mempercepatnya. Jika setiap transaksi memegang kunci stok selama 20 milidetik dan semua transaksi butuh kunci yang sama, paling banyak 1000 ÷ 20 = 50 transaksi per detik bisa melewati kunci itu. Bagi Sinar Jaya dengan 3 kasir, angka itu jauh di atas kebutuhan. Bagi toko online saat promo, angka itu bisa menjadi batas penjualan.

### Harga 2: kunci yang dipegang terlalu lama

Batas tadi turun drastis bila critical section ikut memuat pekerjaan lambat. Misalnya program kasir mengambil kunci stok, lalu mencetak struk (200 md) sebelum melepas kunci. Kunci dipegang 220 md per transaksi, sehingga batasnya menjadi 1000 ÷ 220 ≈ 4,5 transaksi per detik, dan semua kasir menunggu printer kasir lain. Lebih buruk lagi bila kunci dipegang sambil menunggu manusia, misalnya menunggu pelanggan memilih metode pembayaran. Aturannya: **ambil kunci sesingkat mungkin, lepas sebelum I/O lambat atau interaksi manusia**.

### Harga 3: biaya mengambil kunci itu sendiri

Mengambil dan melepas kunci juga butuh waktu. Pada `kasir-flock.sh`, setiap penjualan membuka berkas kunci dan menjalankan perintah `flock` sebagai proses baru, sehingga 2000 penjualan terasa lebih lambat. Contoh hasil Uji kunci di server kelas (stok awal 5000, dua kasir × 1000 penjualan, seharusnya stok akhir 3000):

| Percobaan | Tanpa kunci: stok akhir | Tanpa kunci: waktu (s) | Dengan kunci: stok akhir | Dengan kunci: waktu (s) |
|---|---|---|---|---|
| 1 | 3412 | 4,2 | 3000 | 6,9 |
| 2 | 3388 | 4,1 | 3000 | 7,0 |
| 3 | 3501 | 4,3 | 3000 | 6,8 |
| 4 | 3297 | 4,2 | 3000 | 7,1 |
| 5 | 3446 | 4,2 | 3000 | 6,9 |
| **Rata-rata** | | **4,20** | **3000** | **6,94** |

Cara menulis trade-off-nya: "Tanpa kunci rata-rata 408,8 dari 2000 penjualan hilang (20,4%). Dengan kunci tidak ada yang hilang, dan waktu naik dari 4,20 menjadi 6,94 detik untuk 2000 penjualan, atau sekitar 1,4 milidetik tambahan per penjualan. Bagi kasir yang melayani satu pelanggan per menit, tambahan itu tidak terasa." Kalimat seperti ini memuat bukti uji, harga, dan dampak pada layanan.

### Satu kunci besar atau banyak kunci kecil

| Pilihan | Contoh | Kelebihan | Kekurangan |
|---|---|---|---|
| Satu kunci untuk seluruh stok | `stok.lock` untuk semua barang | Sederhana, mudah diperiksa | Kasir yang menjual barang berbeda pun saling menunggu |
| Satu kunci per barang | Kunci baris InnoDB | Kasir hanya menunggu bila barangnya sama | Lebih banyak kunci; risiko deadlock bila satu transaksi mengunci beberapa barang |

Pilihan kedua membuka jalan ke masalah berikutnya di bab ini: begitu satu transaksi memegang lebih dari satu kunci, deadlock menjadi mungkin.

### Semaphore: kunci yang menghitung

Kadang sumber daya boleh dipakai beberapa pihak sekaligus, tetapi dibatasi: paling banyak 3 ekspor laporan bersamaan, atau paling banyak 20 koneksi database. Alat untuk itu adalah **semaphore**, kunci yang berupa penghitung. Setiap pihak yang masuk mengurangi penghitung; jika penghitung nol, pihak berikutnya menunggu. Mutex adalah semaphore dengan nilai awal 1.

<div class="misi" data-id="mg07-10" data-dec="0" data-h="2212577440" markdown="1">

Setiap transaksi memegang kunci stok selama 20 milidetik, dan semua transaksi butuh kunci yang sama. Paling banyak berapa transaksi per **detik** yang bisa diproses?

<div class="petunjuk" markdown="1">1 detik = 1000 milidetik.</div>

</div>

<div class="misi" data-id="mg07-11" data-dec="1" data-h="2703290406" markdown="1">

Program diubah sehingga struk (200 md) dicetak **sebelum** kunci dilepas, jadi kunci dipegang 220 md. Berapa batas transaksi per detik sekarang? Tulis 1 desimal.

<div class="petunjuk" markdown="1">1000 ÷ 220.</div>

</div>

<div class="misi" data-id="mg07-12" data-dec="1" data-h="1295939348" markdown="1">

Dari tabel Uji kunci, berapa persen waktu bertambah dengan kunci? Pakai rata-rata 4,20 dan 6,94, tulis 1 desimal.

<div class="petunjuk" markdown="1">(6,94 − 4,20) ÷ 4,20 × 100.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">7.5</span> Deadlock: empat syarat dan graf alokasi <span class="sub-progres"></span></summary>

Sekarang aplikasi Sinar Jaya memakai dua kunci: **Stok** dan **Pesanan** (daftar pesanan pelanggan proyek). Transaksi T1 (penjualan dari pesanan) mengunci Stok dulu, lalu butuh Pesanan untuk menandai pesanan terkirim. Transaksi T2 (pembatalan pesanan) mengunci Pesanan dulu, lalu butuh Stok untuk mengembalikan barang. Jika keduanya berjalan bersamaan, T1 memegang Stok dan menunggu Pesanan, sementara T2 memegang Pesanan dan menunggu Stok. Tidak ada yang bisa maju, dan tidak ada yang akan melepas. Keadaan ini disebut **deadlock** (kebuntuan).

Deadlock berbeda dengan sekadar lambat. Antrean panjang di kasir akhirnya habis; deadlock tidak pernah selesai dengan sendirinya. Seseorang atau sesuatu harus membatalkan salah satu transaksi.

### Empat syarat Coffman

Deadlock hanya bisa terjadi bila **keempat** syarat berikut terpenuhi sekaligus (Coffman dkk., 1971):

| Syarat | Arti | Pada T1 dan T2 |
|---|---|---|
| **Saling eksklusif** (*mutual exclusion*) | Sumber daya hanya bisa dipegang satu pihak | Kunci Stok dan Pesanan eksklusif |
| **Memegang sambil menunggu** (*hold and wait*) | Pihak yang memegang sumber daya meminta sumber daya lain tanpa melepas yang dipegang | T1 memegang Stok sambil meminta Pesanan |
| **Tidak bisa direbut** (*no preemption*) | Sumber daya tidak bisa diambil paksa; hanya dilepas oleh pemegangnya | Kunci T2 tidak bisa diambil T1 |
| **Menunggu melingkar** (*circular wait*) | Ada lingkaran: setiap pihak menunggu pihak berikutnya | T1 menunggu T2, T2 menunggu T1 |

Karena keempatnya harus terpenuhi, cukup patahkan **satu** syarat untuk mencegah deadlock. Itulah dasar semua strategi pencegahan di subbab berikutnya.

Pola "A memegang X menunggu Y, B memegang Y menunggu X" muncul di banyak usaha:

| Usaha | Transaksi A | Transaksi B |
|---|---|---|
| Kafe | Pesanan online: kunci stok bahan, lalu kunci pesanan | Kasir membatalkan pesanan: kunci pesanan, lalu kunci stok bahan |
| Hotel | Check-in: kunci kamar, lalu kunci tagihan | Pindah kamar: kunci tagihan, lalu kunci kamar |
| Distributor | Pesanan sales: kunci plafon pelanggan, lalu kunci stok | Retur barang: kunci stok, lalu kunci plafon pelanggan |
| Klinik | Resep: kunci stok obat, lalu kunci rekam medis | Koreksi rekam medis: kunci rekam medis, lalu kunci stok obat |

Deadlock jarang terjadi saat sepi, karena kedua transaksi jarang berjalan pada detik yang sama. Itulah sebabnya ia sering lolos dari uji coba dan baru muncul di jam sibuk.

### Graf alokasi sumber daya

Deadlock paling mudah dilihat dengan **graf alokasi sumber daya** (*resource-allocation graph*). Transaksi digambar sebagai lingkaran, sumber daya sebagai kotak. Panah dari sumber daya ke transaksi berarti "dipegang oleh"; panah dari transaksi ke sumber daya berarti "sedang meminta". Graf T1 dan T2:

```text
   T1 ───meminta───▶ [Pesanan]
   ▲                     │
   │ dipegang            │ dipegang
   │                     ▼
[Stok] ◀───meminta───   T2
```

Ikuti panahnya: T1 → Pesanan → T2 → Stok → T1. Graf ini punya **siklus**. Jika setiap sumber daya hanya punya satu unit (seperti kunci), siklus berarti deadlock. Jika sumber daya punya beberapa unit, misalnya 3 printer struk yang setara, siklus belum tentu deadlock, karena unit lain mungkin dilepas oleh pihak di luar siklus.

Versi yang lebih ringkas adalah **graf tunggu** (*wait-for graph*): kotak sumber daya dihapus, tinggal panah "T1 menunggu T2" dan "T2 menunggu T1". Database memakai graf seperti ini untuk mendeteksi deadlock secara otomatis.

Buat deadlock sendiri di simulator: T1 mengunci Stok, T2 mengunci Pesanan, lalu masing-masing meminta yang dipegang lawannya. Perhatikan panah putus-putus (menunggu) membentuk lingkaran. Anda juga bisa menambah T3 dan Pembayaran untuk membuat lingkaran tiga transaksi.

<div class="w" data-widget="deadlock"></div>

Di aktivitas kelas "Graf", Anda menggambar graf seperti ini untuk transaksi kasus Anda sendiri dan menunjukkan keempat syarat padanya.

<div class="misi" data-id="mg07-13" data-goal="dl-cycle" markdown="1">

Buat **deadlock** di simulator: T1 mengunci Stok, T2 mengunci Pesanan, lalu masing-masing meminta yang dipegang lawannya.

</div>

<div class="misi" data-id="mg07-14" data-pilihan="Deadlock: T1, T2 dan T3 saling menunggu melingkar|Tidak deadlock: T2 akan selesai dan melepas Tagihan|Deadlock hanya antara T1 dan T2" data-h="385953239" markdown="1">

Sistem hotel: Kamar dipegang T1, Tagihan dipegang T2, Deposit dipegang T3. T1 meminta Tagihan, T2 meminta Deposit, T3 meminta Kamar. Setiap sumber daya hanya satu. Apa kesimpulannya?

<div class="petunjuk" markdown="1">Gambar graf tunggu: T1 menunggu pemegang Tagihan, dan seterusnya. Apakah kembali ke T1?</div>

</div>

<div class="misi" data-id="mg07-15" data-pilihan="Saling eksklusif|Memegang sambil menunggu|Tidak bisa direbut|Menunggu melingkar" data-h="31431056" markdown="1">

Aturan baru di distributor: "transaksi harus meminta **semua** kunci yang dibutuhkannya sekaligus di awal; jika salah satu tidak tersedia, jangan pegang apa pun dan coba lagi nanti". Syarat deadlock mana yang dipatahkan?

<div class="petunjuk" markdown="1">Dengan aturan ini, tidak ada transaksi yang memegang sesuatu sambil menunggu yang lain.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">7.6</span> Menangani deadlock: cegah, hindari, atau deteksi dan pulihkan <span class="sub-progres"></span></summary>

Ada empat sikap terhadap deadlock. Pilihan yang tepat bergantung pada seberapa sering deadlock terjadi, seberapa mahal akibatnya, dan seberapa besar kendali Anda atas aplikasi.

| Strategi | Cara | Contoh | Harga |
|---|---|---|---|
| **Pencegahan** (*prevention*) | Patahkan salah satu syarat sejak desain | Urutan penguncian tetap | Aturan harus dipatuhi semua program |
| **Penghindaran** (*avoidance*) | Sebelum memberi sumber daya, periksa apakah keadaan tetap aman | Algoritme Banker | Kebutuhan maksimum harus diketahui di awal |
| **Deteksi dan pemulihan** (*detection and recovery*) | Biarkan terjadi, deteksi siklus, batalkan satu korban | Database InnoDB | Satu transaksi dibatalkan dan harus diulang |
| **Abaikan** | Anggap jarang terjadi; tangani manual | Kebanyakan SO umum untuk program pengguna | Bila terjadi, perlu restart atau campur tangan admin |

### Pencegahan: mematahkan satu syarat

- **Saling eksklusif** biasanya tidak bisa dipatahkan untuk data yang diubah. Untuk data yang hanya dibaca, kunci bersama (`flock -s`) menghindari eksklusivitas.
- **Memegang sambil menunggu**: minta semua kunci sekaligus di awal. Harganya, kunci dipegang lebih lama daripada perlu.
- **Tidak bisa direbut**: pakai batas waktu (`flock -w`, `innodb_lock_wait_timeout`). Transaksi yang menunggu terlalu lama menyerah, melepas semua kuncinya, dan mencoba lagi.
- **Menunggu melingkar**: tetapkan **urutan penguncian** yang sama untuk semua transaksi, misalnya selalu Stok → Pesanan → Pembayaran. Jika semua mengunci Stok dulu, transaksi yang memegang Pesanan pasti sudah memegang Stok, sehingga lingkaran tidak mungkin terbentuk. Ini cara yang paling praktis dan paling murah.

Nyalakan **Aturan: kunci selalu berurutan** di simulator di atas, lalu coba lagi membuat deadlock. Simulator menolak permintaan yang melanggar urutan.

### Penghindaran: algoritme Banker

Penghindaran memberi sumber daya hanya bila setelahnya sistem masih dalam **keadaan aman** (*safe state*), yaitu masih ada urutan yang memungkinkan semua pihak selesai. Algoritme yang terkenal adalah **algoritme Banker**, dinamai dari bank yang tidak akan memberi kredit bila sisa dananya tidak cukup untuk memenuhi kebutuhan maksimum nasabah. Syaratnya berat: setiap transaksi harus menyatakan kebutuhan maksimumnya di awal. Karena itu algoritme ini jarang dipakai di aplikasi bisnis; cukup pahami gagasannya.

### Deteksi dan pemulihan di database

InnoDB memeriksa graf tunggu setiap kali transaksi harus menunggu kunci. Jika ada siklus, InnoDB memilih satu transaksi sebagai **korban**, biasanya yang paling sedikit mengubah data, lalu membatalkannya (*rollback*) dan melepas kuncinya. Aplikasi korban menerima pesan:

```text
ERROR 1213 (40001): Deadlock found when trying to get lock; try restarting transaction
```

Transaksi lain jalan terus. Tugas aplikasi adalah **mengulang** transaksi korban, sebaiknya otomatis setelah jeda singkat, sehingga kasir hanya merasakan jeda kecil. Aplikasi yang tidak menangani pesan ini akan menampilkan galat dan kasir harus mengulang transaksi secara manual. Tombol "Batalkan (rollback)" di simulator meniru pemulihan ini.

### Masalah serupa: livelock dan starvation

Batas waktu dan pengulangan bisa menimbulkan **livelock**: dua transaksi terus menyerah dan mencoba lagi pada saat yang sama, sehingga keduanya sibuk tetapi tidak ada yang selesai, seperti dua orang yang saling memberi jalan di lorong sempit. Jeda acak sebelum mengulang mengatasinya. Pemilihan korban yang selalu sama bisa menimbulkan **starvation**: transaksi yang sama terus dibatalkan.

### Batas kebijakan

Urutan penguncian tidak berlaku bila Anda tidak bisa mengubah aplikasinya (aplikasi pihak ketiga), atau bila sumber daya yang dikunci baru diketahui saat transaksi berjalan. Untuk kasus terakhir, urutkan berdasarkan kunci data: pesanan berisi semen, cat dan paku dikunci menurut nomor barang dari kecil ke besar. Untuk aplikasi pihak ketiga, andalkan deteksi database dan pastikan aplikasi mengulang transaksi korban.

Contoh susunan kebijakan untuk Sinar Jaya, dalam bentuk yang bisa Anda tiru di laporan:

| Kebijakan | Syarat yang dipatahkan | Bukti | Tidak berlaku bila |
|---|---|---|---|
| Semua transaksi mengunci Stok → Pesanan → Pembayaran | Menunggu melingkar | Uji di simulator: dengan aturan, T1 dan T2 selesai tanpa deadlock | Aplikasi kasir dari vendor tidak bisa diubah |
| Batas tunggu kunci 5 detik, lalu ulangi | Tidak bisa direbut | Kasir tidak pernah menunggu lebih dari 5 detik | Batas terlalu pendek untuk transaksi besar, sehingga terus diulang (livelock) |
| Aplikasi mengulang otomatis bila ERROR 1213 | (pemulihan) | Deadlock yang tersisa tidak terlihat oleh kasir | Transaksi yang sudah mencetak struk sebelum gagal |

<div class="misi" data-id="mg07-16" data-pilihan="Saling eksklusif|Memegang sambil menunggu|Tidak bisa direbut|Menunggu melingkar" data-h="2684740229" markdown="1">

Aturan "semua transaksi mengunci dengan urutan yang sama" mematahkan syarat deadlock yang mana?

<div class="petunjuk" markdown="1">Jika semua mengunci Stok dulu baru Pesanan, bisakah terbentuk lingkaran?</div>

</div>

<div class="misi" data-id="mg07-17" data-goal="dl-order-ok" markdown="1">

Nyalakan aturan urutan penguncian di simulator. Selesaikan T1 dan T2 sampai keduanya memegang semua yang diminta dan selesai.

</div>

<div class="misi" data-id="mg07-18" data-pilihan="Matikan deteksi deadlock di database|Ulangi transaksi itu secara otomatis setelah jeda singkat|Restart server database" data-h="2946838659" markdown="1">

Aplikasi kafe kadang menerima `ERROR 1213 ... Deadlock found` saat pesanan online dan kasir mengubah stok bahan bersamaan. Apa tindakan yang benar di aplikasi?

<div class="petunjuk" markdown="1">Database sudah membatalkan satu korban dan transaksi lain jalan terus.</div>

</div>

<div class="misi" data-id="mg07-19" data-pilihan="Urutkan barang menurut nomor barang dan kunci dari yang terkecil|Kunci barang sesuai urutan dimasukkan ke keranjang|Jangan pakai kunci agar tidak ada deadlock" data-h="1103944585" markdown="1">

Pesanan proyek distributor berisi banyak barang, dan setiap barang harus dikunci. Dua sales memasukkan barang yang sama dengan urutan berbeda. Aturan penguncian mana yang mencegah deadlock?

<div class="petunjuk" markdown="1">Urutan harus sama untuk semua transaksi, apa pun urutan input pengguna.</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Critical section adalah bagian yang menyentuh data bersama; hanya boleh dimasuki satu pihak pada satu waktu (mutual exclusion), tanpa macet (progress) dan tanpa menunggu tanpa batas (bounded waiting).
- Kunci membuat baca-kurangi-tulis atomik. `flock -x` mengunci eksklusif, `-s` bersama, `-n` tanpa menunggu, `-w` dengan batas waktu. Kunci flock lepas otomatis saat proses berakhir, tetapi bersifat advisory.
- Di database, pakai `UPDATE ... SET stok = stok - 1 WHERE ... AND stok >= 1` atau `SELECT ... FOR UPDATE` dalam transaksi. InnoDB mengunci per baris.
- Harga kunci: bagian yang dikunci menjadi berurutan, batas throughput = 1000 ÷ lama memegang kunci (md), dan biaya mengambil kunci. Lepas kunci sebelum I/O lambat atau interaksi manusia.
- Laporkan uji kunci sebagai trade-off: penjualan hilang tanpa kunci vs tambahan waktu dengan kunci, lalu dampaknya pada kasir.
- Deadlock butuh empat syarat sekaligus: saling eksklusif, memegang sambil menunggu, tidak bisa direbut, menunggu melingkar. Siklus pada graf alokasi dengan sumber daya satu unit berarti deadlock.
- Urutan penguncian yang sama mematahkan menunggu melingkar dan merupakan pencegahan paling praktis. Batas waktu mematahkan "tidak bisa direbut".
- InnoDB mendeteksi deadlock dan membatalkan satu korban (ERROR 1213); aplikasi harus mengulang transaksi itu.
- Setiap kebijakan punya batas: aplikasi pihak ketiga, sumber daya yang baru diketahui saat berjalan, livelock dan starvation.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Critical section | Bagian program yang memakai data bersama dan tidak boleh dikerjakan bersamaan |
| Mutual exclusion | Jaminan hanya satu pihak di critical section pada satu waktu |
| Atomik (*atomic*) | Terjadi sekaligus atau tidak sama sekali, tanpa keadaan setengah jadi |
| Kunci, mutex (*lock*) | Penanda kepemilikan sementara: ambil sebelum masuk, lepas setelah keluar |
| `flock` | Perintah Linux untuk mengunci berkas dari skrip; bersifat advisory |
| Transaksi, ACID | Kumpulan perintah database yang berhasil atau batal bersama |
| Kunci baris (*row lock*) | Kunci database pada satu baris, bukan seluruh tabel |
| Semaphore | Kunci berupa penghitung yang mengizinkan N pihak sekaligus |
| Deadlock | Sekelompok pihak saling menunggu sumber daya yang dipegang pihak lain dalam kelompok itu |
| Syarat Coffman | Saling eksklusif, memegang sambil menunggu, tidak bisa direbut, menunggu melingkar |
| Graf alokasi sumber daya | Graf transaksi dan sumber daya; siklus menandakan deadlock (sumber daya satu unit) |
| Rollback | Membatalkan transaksi dan mengembalikan data ke keadaan sebelumnya |
| Livelock | Pihak-pihak terus bereaksi satu sama lain tanpa ada yang maju |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

- R2 OSTEP (gratis), bab 28 *Locks*, bagian awal tentang gagasan dasar dan tujuan kunci (wajib; bagian implementasi perangkat keras boleh dilewati).
- R2 OSTEP, bab 32 *Common Concurrency Problems*: bagian deadlock, empat syarat dan pencegahannya (wajib).
- R2 OSTEP, bab 31 *Semaphores* (pendalaman).
- R4 Silberschatz dkk., bab 6 "Synchronization Tools" dan bab 8 "Deadlocks" (pendalaman, termasuk algoritme Banker).
- R5 Stallings, bab 5 "Concurrency: Mutual Exclusion and Synchronization" dan bab 6 "Concurrency: Deadlock and Starvation" (pendalaman).

</details>


<div class="kode-selesai" data-week="7"></div>

## Di kelas

<details class="sub kelas" markdown="1">
<summary>Uji kunci: Race dengan penguncian</summary>

<span class="lbl kind">Uji</span> Menguji solusi dan mengukur harganya.

1. Jalankan versi dengan kunci: `./kasir-flock.sh 1000 & ./kasir-flock.sh 1000 & wait` (memakai `flock`).
2. Bandingkan stok akhir dan lama eksekusi (`time`) dengan versi tanpa kunci.
3. Tulis trade-off: data benar vs lebih lambat. Apa artinya bagi kasir di jam sibuk?

**Hasilnya:** Tabel sebelum–sesudah (stok akhir dan waktu).

</details>

<details class="sub kelas" markdown="1">
<summary>Graf: Graf alokasi sumber daya</summary>

<span class="lbl kind">Latihan</span> Mengenali deadlock pada transaksi kasus.

1. Gambar graf: transaksi A mengunci *stok* lalu menunggu *pesanan*; transaksi B mengunci *pesanan* lalu menunggu *stok*.
2. Tunjukkan empat kondisi deadlock pada graf.
3. Usulkan satu pencegahan (mis. urutan penguncian yang sama), gambar ulang grafnya, dan tulis kapan pencegahan itu tidak berlaku.

**Hasilnya:** Dua graf + penjelasan.

</details>

<details class="sub kelas" markdown="1">
<summary>Check-in: Hitungan, eksperimen dan draf rekomendasi</summary>

<span class="lbl kind">Check-in</span> Mendapat umpan balik sebelum dinilai.

1. Unggah hitungan, hasil eksperimen dan draf rekomendasi.
2. Dosen memberi umpan balik tertulis memakai rubrik AFL-2.

**Hasilnya:** Draf + catatan tindak lanjut.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](../tugas/afl-2.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan
- <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan
