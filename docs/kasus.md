# Kartu kasus

Di minggu 1 setiap mahasiswa menerima satu kartu kasus: sebuah usaha nyata atau simulasi. Kasus yang sama dipakai di keempat tugas, sehingga hasil analisis menumpuk menjadi satu gambaran infrastruktur usaha itu.

Isi kartu:

- **Usaha dan peran pengguna**: siapa memakai sistem dan apa haknya.
- **Aplikasi bisnis**: aplikasi yang berjalan di server dan perangkat usaha.
- **Beban kerja**: pekerjaan yang bersaing memakai CPU, memori dan disk.
- **Data sensitif**: data yang harus dilindungi dengan hak akses.

## Contoh kartu

<div class="tw wide" style="--c1:1%;--ws1:nowrap;--c2:25.4%;--c3:22.0%;--c4:33.4%;--c5:19.3%;" markdown="1">

| Usaha | Peran pengguna | Aplikasi | Beban kerja | Data sensitif |
|---|---|---|---|---|
| Toko bangunan | Pemilik, kasir, staf gudang, akuntan | POS kasir, stok gudang, laporan penjualan | Transaksi kasir pendek dan sering; laporan harian berat; backup malam | Harga beli dan laba |
| Klinik pratama | Dokter, perawat, administrasi, apoteker | Rekam medis, antrean, apotek | Pendaftaran pasien pagi; rekap BPJS bulanan | Rekam medis pasien |
| Kafe dengan pesanan online | Pemilik, kasir, barista, kurir | POS, pesanan online, stok bahan | Lonjakan pesanan jam makan siang; laporan stok sore | Data pelanggan dan omzet |
| Lembaga bimbingan belajar | Admin, pengajar, keuangan, siswa | LMS, jadwal, pembayaran | Unggah tugas massal malam hari; ujian daring | Nilai siswa dan pembayaran |
| Distributor makanan | Sales, gudang, keuangan, manajer | ERP pesanan, gudang, piutang | Input pesanan sales pagi; rekap piutang; sinkron cabang | Piutang dan harga khusus pelanggan |
| Hotel kecil | Resepsionis, housekeeping, keuangan, manajer | Reservasi, kamar, tagihan | Check-in sore; laporan okupansi malam; backup | Data tamu (KTP) dan tagihan |

</div>

## Kasus dipakai di setiap tugas

<div class="tw" style="--c1:1%;--ws1:nowrap;--c2:100.0%;" markdown="1">

| Tugas | Yang dianalisis dari kasus |
|---|---|
| [<span class="lbl task" title="Profil Infrastruktur Sistem Informasi Kasus">AFL-1</span>](tugas/afl-1.md) | Komponen sistem informasi, pilihan SO, server sendiri vs VM vs cloud |
| [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](tugas/afl-2.md) | Proses aplikasi, job mix, data bersama (stok/antrean), kebijakan beban kerja |
| [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](tugas/afl-3.md) | Kebutuhan RAM dan disk, backup, hak akses per peran |
| [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](tugas/alp.md) | Insiden pada server kasus: keluhan staf → akar masalah → perbaikan → dampak |

</div>
