# AFL-1 · Profil Infrastruktur Sistem Informasi Kasus

- **Sub-CPMK:** **Memaknai** · Mahasiswa mampu menjelaskan konsep dasar sistem operasi sebagai infrastruktur TI dalam sistem informasi organisasi (peran, struktur, layanan, jenis dan lisensi, virtualisasi dan cloud) untuk kasus bisnisnya berdasarkan pengamatan di Linux, dengan tepat dan didukung bukti.
- **Bobot:** 25% nilai akhir
- **Lama pengerjaan:** Minggu 1–4 · check-in minggu 3 · dikumpulkan minggu 4
- **Bentuk:** Individu, berbasis kasus
- **Level AI:** AI-Assisted Editing
- **Luaran (CEdX):** Laporan yang berisi data dan informasi faktual; Presentasi (ppt, poster, dll.)

## Situasi

Anda adalah analis sistem informasi untuk usaha di kartu kasus Anda. Pemilik usaha ingin tahu: di mana sistem operasi berada dalam sistem informasinya, apa kerjanya, dan pilihan apa yang masuk akal untuk usahanya.

Pertanyaan yang harus Anda jawab:

- Komponen apa saja yang membentuk sistem informasi usaha saya, dan di mana letak sistem operasinya?
- Layanan SO apa yang dipakai aplikasi bisnis saya saat bekerja? Buktinya apa?
- SO apa (dan lisensi apa) yang cocok untuk server dan perangkat usaha saya?
- Server sendiri, mesin virtual, atau cloud: apa implikasinya bagi usaha saya?

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Hasilnya menjadi bahan laporan.

| Minggu | Aktivitas | Jenis | Melatih |
|---|---|---|---|
| 1 | LK1: Mengamati SO yang sedang bekerja | Lembar kerja | K1a, K1b, K1c |
| 1 | Peta: Peta komponen sistem informasi kasus | Pendalaman | K1a |
| 2 | Kuis 1: Layanan SO dan system call | Kuis daring | K1a |
| 2 | LK2: Melacak system call satu aksi aplikasi | Lembar kerja | K1a, K1b, K1c |
| 3 | LK3: Mesin fisik vs mesin virtual | Lembar kerja | K1a, K1b, K1c |
| 3 | Check-in: Draf profil infrastruktur | Check-in | K1c |

??? note "Minggu 1 · LK1: Mengamati SO yang sedang bekerja"
    *Lembar kerja.* Membuktikan bahwa SO mengelola CPU, memori, proses dan perangkat.

    1. Masuk ke server kelas dengan akun Anda (`ssh nim@server-kelas`).
    2. Catat identitas sistem: `uname -a`, `cat /etc/os-release`, `lscpu`, `free -h`, `lsblk`.
    3. Lihat proses yang berjalan: `ps -ef | head -20`, lalu `pstree -p | head -30`. Tandai satu proses milik kernel dan satu milik pengguna.
    4. Tulis untuk setiap keluaran: sumber daya apa yang ditunjukkan dan siapa yang mengelolanya.

    **Bukti:** Tangkapan layar atau teks keluaran + tafsiran 1–2 kalimat per perintah.

    **Melatih:** `K1a`, `K1b`, `K1c`

??? note "Minggu 1 · Peta: Peta komponen sistem informasi kasus"
    *Pendalaman.* Menempatkan SO di antara pengguna, aplikasi, data dan perangkat keras usaha Anda.

    1. Gambar diagram 1 halaman: pengguna (peran) → aplikasi bisnis → data → SO → perangkat keras/jaringan.
    2. Beri label SO pada setiap perangkat (server, PC kasir, ponsel).
    3. Tandai bagian yang Anda buktikan di LK1.

    **Bukti:** Diagram 1 halaman.

    **Melatih:** `K1a`

??? note "Minggu 2 · Kuis 1: Layanan SO dan system call"
    *Kuis daring.* Mengecek pemahaman sebelum sesi daring.

    1. Kerjakan kuis di e-Learn sebelum sesi sinkron.

    **Bukti:** Nilai kuis (latihan, tidak masuk nilai akhir).

    **Melatih:** `K1a`

??? note "Minggu 2 · LK2: Melacak system call satu aksi aplikasi"
    *Lembar kerja.* Melihat layanan SO yang dipakai aplikasi saat melakukan satu aksi bisnis.

    1. Pilih satu aksi yang mirip aksi di kasus Anda, misalnya menyimpan transaksi ke berkas: `strace -c -f python3 simpan_transaksi.py` (skrip disediakan dosen).
    2. Ulangi dengan `strace -f -e trace=openat,read,write python3 simpan_transaksi.py` dan cari baris yang membuka dan menulis berkas data.
    3. Kelompokkan system call yang muncul: berkas, memori, proses, jaringan.
    4. Bandingkan biaya lisensi dan dukungan 2–3 SO server untuk kasus Anda (mis. Ubuntu Server LTS, Windows Server, RHEL). Sumber: situs resmi.

    **Bukti:** Ringkasan `strace -c`, 3 baris system call yang Anda jelaskan, tabel perbandingan SO.

    **Melatih:** `K1a`, `K1b`, `K1c`

??? note "Minggu 3 · LK3: Mesin fisik vs mesin virtual"
    *Lembar kerja.* Membuktikan perbedaan sumber daya yang dilihat SO di mesin fisik dan di VM.

    1. Jalankan di laptop Anda (fisik) dan di VM/server kelas: `systemd-detect-virt`, `lscpu`, `free -h`, `df -h`.
    2. Buat tabel: jumlah CPU, memori, disk, jenis virtualisasi pada keduanya.
    3. Jelaskan siapa yang membagi sumber daya di VM (hypervisor) dan apa artinya bagi usaha: biaya, skala, pemeliharaan.

    **Bukti:** Tabel perbandingan + tafsiran.

    **Melatih:** `K1a`, `K1b`, `K1c`

??? note "Minggu 3 · Check-in: Draf profil infrastruktur"
    *Check-in.* Mendapat umpan balik sebelum dinilai.

    1. Unggah draf (boleh belum lengkap) sebelum sesi.
    2. Dosen memberi umpan balik tertulis memakai rubrik AFL-1.

    **Bukti:** Draf + catatan tindak lanjut umpan balik.

    **Melatih:** `K1c`


## Langkah pengerjaan tugas

1. **Komponen sistem informasi.** Pakai peta dari minggu 1. Jelaskan peran SO di tiap perangkat dengan kata-kata Anda sendiri.
2. **Peran dan struktur SO.** Jelaskan kernel, mode kernel/pengguna, dan pengelolaan sumber daya. Setiap klaim diberi bukti dari LK1.
3. **Layanan dan system call.** Jelaskan layanan SO yang dipakai satu aksi bisnis kasus Anda, dengan bukti `strace` dari LK2.
4. **Pilihan SO.** Bandingkan 2–3 pilihan SO untuk server kasus: lisensi, biaya, dukungan, kecocokan dengan aplikasi. Sebutkan sumbernya.
5. **Virtualisasi dan cloud.** Bandingkan server sendiri, VM dan cloud (IaaS) untuk kasus Anda, dengan bukti LK3. Tutup dengan implikasinya bagi usaha.
6. **Video.** Rekam penjelasan maks. 5 menit: peta, satu bukti, dan pilihan yang Anda sarankan.

## Isi laporan

| Bagian | Halaman |
|---|---|
| Peta komponen sistem informasi kasus | 1 |
| Peran, struktur dan layanan SO, dengan bukti | 2 |
| Pilihan SO dan virtualisasi/cloud, dengan implikasinya bagi usaha | 1,5 |
| Sumber | 0,5 |

## Yang dikumpulkan

- Laporan PDF maks. 5 halaman
- Tautan video maks. 5 menit
- LK1–LK3

## Penggunaan AI

**AI-Assisted Editing.** AI hanya boleh merapikan bahasa tulisan Anda. Isi, penjelasan dan bukti harus dari Anda. Catat setiap pemakaian AI di akhir laporan.

## Rubrik penilaian

Mastery = B (nilai 70). Bobot di bawah adalah bobot kriteria dalam tugas ini.

### `K1a` 3.1 Kualitas ide/gagasan · 50%

Ketepatan penjelasan konsep dasar SO (peran, struktur, layanan dan system call, jenis dan lisensi SO, virtualisasi dan cloud) dalam konteks sistem informasi kasus bisnis

| Nilai | Deskripsi |
|---|---|
| D · 45–54,99 | Penjelasan banyak keliru atau hanya menyalin definisi tanpa kaitan dengan kasus. |
| C · 55–69,99 | Sebagian besar konsep benar, tetapi sedikitnya satu konsep inti keliru atau tidak dikaitkan dengan sistem informasi kasus. |
| **B · 70–84,99 (mastery)** | **Semua konsep inti dijelaskan dengan benar memakai kata-kata sendiri dan dikaitkan dengan sistem informasi kasus.** |
| A · 85–100 | Seperti B, ditambah alasan pilihan SO atau virtualisasi/cloud bagi organisasi dijelaskan dengan pertimbangan biaya, lisensi atau dukungan. |

### `K1b` 3.2 Ketajaman analisis · 30%

Akurasi bukti pengamatan dari sistem Linux yang mendukung setiap penjelasan

| Nilai | Deskripsi |
|---|---|
| D · 45–54,99 | Tidak ada bukti, atau bukti tidak berkaitan dengan klaim. |
| C · 55–69,99 | Bukti ada, tetapi sebagian tidak cocok dengan klaim atau tidak ditafsirkan. |
| **B · 70–84,99 (mastery)** | **Setiap klaim didukung keluaran perintah yang tepat dan ditafsirkan dengan benar.** |
| A · 85–100 | Seperti B, ditambah bukti dibandingkan pada dua kondisi (mis. mesin fisik dan mesin virtual) dan perbedaannya dijelaskan. |

### `K1c` 2.1 Inisiatif dan Intensitas keterlibatan · 20%

Inisiatif dan intensitas partisipasi dalam eksplorasi sistem Linux (lembar kerja dan diskusi kasus)

| Nilai | Deskripsi |
|---|---|
| D · 45–54,99 | Kurang dari separuh lembar kerja diselesaikan. |
| C · 55–69,99 | Lembar kerja belum lengkap, atau lengkap tetapi umpan balik check-in tidak ditindaklanjuti. |
| **B · 70–84,99 (mastery)** | **Semua lembar kerja lengkap tepat waktu dan umpan balik check-in ditindaklanjuti.** |
| A · 85–100 | Seperti B, ditambah eksplorasi di luar langkah wajib yang terdokumentasi (perintah atau pertanyaan baru yang diselidiki sendiri). |

## Cek sebelum mengumpulkan

- [ ] Setiap klaim punya bukti dari perintah yang Anda jalankan sendiri.
- [ ] Setiap bukti ditafsirkan, bukan hanya ditempel.
- [ ] Semua konsep dikaitkan dengan usaha di kartu kasus Anda.
- [ ] Pilihan SO/cloud diberi alasan biaya, lisensi atau dukungan.
- [ ] Umpan balik check-in sudah ditindaklanjuti.
