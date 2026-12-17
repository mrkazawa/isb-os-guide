# AFL-2 · Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja

- **Sub-CPMK:** **Menganalisis** · Mahasiswa mampu menganalisis manajemen proses (proses, thread, penjadwalan CPU, sinkronisasi, deadlock) pada beban kerja aplikasi kasus bisnisnya melalui perhitungan, simulasi dan eksperimen di Linux, hingga menghasilkan rekomendasi kebijakan bagi organisasi yang didukung data.
- **Bobot:** 25% nilai akhir
- **Lama pengerjaan:** Minggu 5–8 · check-in minggu 7 · dikumpulkan minggu 8
- **Bentuk:** Individu, berbasis kasus
- **Level AI:** AI-Assisted Idea Generation and Structuring
- **Luaran (CEdX):** Presentasi (ppt, poster, dll.); Laporan yang berisi usulan solusi yang didukung konsep hasil analisis

## Situasi

Saat jam sibuk, kasir di usaha Anda terasa lambat dan stok kadang tidak cocok. Pemilik usaha meminta analisis dan rekomendasi: pekerjaan apa yang didahulukan, kapan laporan dan backup dijalankan, dan bagaimana mencegah data stok rusak.

Pertanyaan yang harus Anda jawab:

- Proses dan thread apa yang melayani pekerjaan usaha saya?
- Kebijakan penjadwalan mana yang memberi waktu respons terbaik untuk transaksi pelanggan?
- Kapan data bersama (stok) bisa rusak, dan bagaimana mencegahnya?
- Apa risiko deadlock di aplikasi saya, dan kebijakan apa yang saya sarankan?

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Hasilnya menjadi bahan laporan.

| Minggu | Aktivitas | Jenis | Melatih |
|---|---|---|---|
| 5 | LK4: Proses dan thread aplikasi bisnis | Lembar kerja | K2a |
| 6 | Kuis 2: Menghitung Gantt chart | Kuis daring | K2a |
| 6 | LK5: Hitung, simulator dan Linux | Lembar kerja | K2a |
| 6 | Uji race: Dua kasir, satu stok | Uji | K2b |
| 7 | Uji kunci: Race dengan penguncian | Uji | K2b |
| 7 | Graf: Graf alokasi sumber daya | Latihan | K2b |
| 7 | Check-in: Hitungan, eksperimen dan draf rekomendasi | Check-in | K2b |

??? note "Minggu 5 · LK4: Proses dan thread aplikasi bisnis"
    *Lembar kerja.* Memetakan proses dan thread yang melayani aplikasi kasus.

    1. Di server kelas, lihat layanan DBMS dan web: `ps -eLf | grep -E 'mysql|mariadb|postgres|nginx|apache'` (kolom LWP dan NLWP = thread).
    2. Lihat hubungan induk-anak: `pstree -p`. Pantau thread aktif: `top -H` lalu tekan `q`.
    3. Kirim sinyal ke proses latihan milik Anda: `sleep 600 &`, lalu `kill -STOP`, `kill -CONT`, `kill -TERM` dan amati statusnya dengan `ps -o pid,stat,cmd`.
    4. Tentukan untuk kasus Anda: proses mana yang melayani pelanggan langsung dan mana yang bekerja di belakang layar.

    **Bukti:** Peta proses/thread aplikasi kasus + keluaran yang mendukung.

    **Melatih:** `K2a`

??? note "Minggu 6 · Kuis 2: Menghitung Gantt chart"
    *Kuis daring.* Latihan menghitung waktu tunggu dan waktu respons.

    1. Kerjakan kuis di e-Learn sebelum sesi sinkron.

    **Bukti:** Nilai kuis (latihan).

    **Melatih:** `K2a`

??? note "Minggu 6 · LK5: Hitung, simulator dan Linux"
    *Lembar kerja.* Membandingkan hasil hitungan, simulator dan eksperimen untuk job mix kasus.

    1. Susun job mix kasus Anda (4–5 pekerjaan), misalnya transaksi kasir, laporan harian, backup, sinkron stok: lama eksekusi, waktu datang, prioritas.
    2. Hitung waktu tunggu dan waktu respons rata-rata untuk FCFS, SJF, RR (quantum 2 dan 4) dan Priority dengan Gantt chart.
    3. Cocokkan FCFS, SJF dan RR dengan simulator OSTEP: `python3 scheduler.py -p RR -q 2 -l 3,8,2,6 -c` (semua job datang di waktu 0; sesuaikan hitungan Anda).
    4. Eksperimen Linux: jalankan `laporan.sh` (beban CPU) bersamaan dengan `transaksi.sh`, ukur dengan `time`. Ulangi dengan `nice -n 19 ./laporan.sh`. Catat 3 kali percobaan.

    **Bukti:** Tabel hitungan, keluaran simulator, tabel waktu eksperimen dengan dan tanpa `nice`.

    **Melatih:** `K2a`

??? note "Minggu 6 · Uji race: Dua kasir, satu stok"
    *Uji.* Membuktikan race condition pada data bersama.

    1. Jalankan `./kasir.sh 1000 & ./kasir.sh 1000 & wait` (skrip dosen: setiap kasir mengurangi stok 1 sebanyak 1000 kali).
    2. Bandingkan stok akhir dengan seharusnya (stok awal − 2000). Ulangi 5 kali.
    3. Jelaskan baris mana yang menjadi critical section dan mengapa hasilnya berbeda.

    **Bukti:** Tabel 5 percobaan + penjelasan penyebab.

    **Melatih:** `K2b`

??? note "Minggu 7 · Uji kunci: Race dengan penguncian"
    *Uji.* Menguji solusi dan mengukur harganya.

    1. Jalankan versi dengan kunci: `./kasir-flock.sh 1000 & ./kasir-flock.sh 1000 & wait` (memakai `flock`).
    2. Bandingkan stok akhir dan lama eksekusi (`time`) dengan versi tanpa kunci.
    3. Tulis trade-off: data benar vs lebih lambat. Apa artinya bagi kasir di jam sibuk?

    **Bukti:** Tabel sebelum–sesudah (stok akhir dan waktu).

    **Melatih:** `K2b`

??? note "Minggu 7 · Graf: Graf alokasi sumber daya"
    *Latihan.* Mengenali deadlock pada transaksi kasus.

    1. Gambar graf: transaksi A mengunci *stok* lalu menunggu *pesanan*; transaksi B mengunci *pesanan* lalu menunggu *stok*.
    2. Tunjukkan empat kondisi deadlock pada graf.
    3. Usulkan satu pencegahan (mis. urutan penguncian yang sama) dan gambar ulang grafnya.

    **Bukti:** Dua graf + penjelasan.

    **Melatih:** `K2b`

??? note "Minggu 7 · Check-in: Hitungan, eksperimen dan draf rekomendasi"
    *Check-in.* Mendapat umpan balik sebelum dinilai.

    1. Unggah hitungan, hasil eksperimen dan draf rekomendasi.
    2. Dosen memberi umpan balik tertulis memakai rubrik AFL-2.

    **Bukti:** Draf + catatan tindak lanjut.

    **Melatih:** `K2b`


## Langkah pengerjaan tugas

1. **Peta proses dan thread** aplikasi kasus, dengan bukti LK4.
2. **Analisis penjadwalan.** Job mix kasus, hitungan lima kebijakan, kecocokan dengan simulator, dan hasil eksperimen `nice`. Jelaskan setiap perbedaan antara teori, simulator dan Linux.
3. **Konkurensi.** Hasil uji race tanpa dan dengan kunci, dengan angka sebelum–sesudah.
4. **Deadlock.** Graf alokasi kasus, kondisi yang terpenuhi, dan pencegahannya.
5. **Rekomendasi kebijakan beban kerja** bagi pemilik usaha: urutan dan jadwal pekerjaan, prioritas, penguncian data. Setiap rekomendasi diberi data, trade-off, dampak pada layanan, dan batasan (kapan tidak berlaku).
6. **Video** maks. 5 menit: masalah, data utama, rekomendasi.

## Isi laporan

| Bagian | Halaman |
|---|---|
| Peta proses dan thread | 0,5 |
| Analisis penjadwalan (hitung, simulator, Linux) | 2 |
| Uji race dan analisis deadlock | 1,5 |
| Rekomendasi kebijakan dan dampaknya | 1,5 |
| Sumber | 0,5 |

## Yang dikumpulkan

- Laporan PDF maks. 6 halaman
- Tautan video maks. 5 menit
- LK4, LK5, hasil uji race dan uji kunci

## Penggunaan AI

**AI-Assisted Idea Generation and Structuring.** AI boleh membantu mencari ide dan menyusun kerangka. Hitungan, keluaran perintah dan angka harus hasil kerja Anda. Catat pemakaian AI dan cara Anda memverifikasinya.

## Rubrik penilaian

Mastery = B (nilai 70). Bobot di bawah adalah bobot kriteria dalam tugas ini.

### `K2a` 3.2 Ketajaman analisis · 50%

Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)

| Nilai | Deskripsi |
|---|---|
| D · 45–54,99 | Perhitungan sebagian besar salah atau tidak memakai job mix kasus. |
| C · 55–69,99 | Perhitungan benar untuk sebagian algoritma, atau tidak dicocokkan dengan simulator/eksperimen. |
| **B · 70–84,99 (mastery)** | **Perhitungan semua algoritma benar, cocok dengan simulator, dan eksperimen Linux ditafsirkan dengan benar.** |
| A · 85–100 | Seperti B, ditambah perbedaan antara teori, simulator dan Linux dijelaskan penyebabnya. |

### `K2b` 3.3 Kekritisan kajian · 50%

Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)

| Nilai | Deskripsi |
|---|---|
| D · 45–54,99 | Race condition atau risiko deadlock tidak dikenali pada kasus; rekomendasi tidak ada. |
| C · 55–69,99 | Masalah dikenali, tetapi rekomendasi tidak didukung data atau tidak membahas trade-off. |
| **B · 70–84,99 (mastery)** | **Masalah dibuktikan dengan uji, solusi diuji ulang, dan rekomendasi didukung data dengan trade-off dan dampaknya pada layanan.** |
| A · 85–100 | Seperti B, ditambah alternatif dibandingkan dan batasan rekomendasi (kapan tidak berlaku) dinyatakan. |

## Cek sebelum mengumpulkan

- [ ] Hitungan cocok dengan simulator; jika tidak, penyebabnya dijelaskan.
- [ ] Eksperimen diulang dan angkanya dilaporkan.
- [ ] Race condition dibuktikan, solusi diuji ulang.
- [ ] Setiap rekomendasi punya data, trade-off dan dampak pada layanan.
- [ ] Umpan balik check-in sudah ditindaklanjuti.
