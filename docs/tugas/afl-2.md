# AFL-2 · Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja

- **Sub-CPMK:** **Menganalisis** · Mahasiswa mampu menganalisis manajemen proses (proses, thread, penjadwalan CPU, sinkronisasi, deadlock) pada beban kerja aplikasi kasus bisnisnya melalui perhitungan, simulasi dan eksperimen di Linux, hingga menghasilkan rekomendasi kebijakan bagi organisasi yang didukung data.
- **Bobot:** 25% nilai akhir
- **Indikator CPL yang dinilai:** 3.2 Ketajaman analisis (50%), 3.3 Kekritisan kajian (50%)
- **Lama pengerjaan:** Minggu 5–8 · check-in minggu 7 · dikumpulkan minggu 8
- **Bentuk:** Individu, berbasis kasus
- **Level AI:** 2 · AI-Assisted Idea Generation and Structuring
- **Luaran (CEdX):** Presentasi (ppt, poster, dll.); Laporan yang berisi usulan solusi yang didukung konsep hasil analisis

## Situasi

Saat jam sibuk, kasir di usaha Anda terasa lambat dan stok kadang tidak cocok. Pemilik usaha meminta analisis dan rekomendasi: pekerjaan apa yang didahulukan, kapan laporan dan backup dijalankan, dan bagaimana mencegah data stok rusak.

Pertanyaan yang harus Anda jawab:

- Proses dan thread apa yang melayani pekerjaan usaha saya?
- Kebijakan penjadwalan mana yang memberi waktu respons terbaik untuk transaksi pelanggan?
- Kapan data bersama (stok) bisa rusak, dan bagaimana mencegahnya?
- Apa risiko deadlock di aplikasi saya, dan kebijakan apa yang saya sarankan?

## Keterkaitan dengan indikator CPL

Tugas ini menilai 2 indikator CPL. Untuk setiap indikator: kriteria rubriknya, mengapa kriteria itu mengukur indikator tersebut, bagian hasil kerja yang dinilai, dan aktivitas yang melatihnya sebelum dinilai.

| Indikator CPL | Kriteria (bobot) | Mengapa kriteria ini mengukur indikator | Bukti yang dinilai | Dilatih di |
|---|---|---|---|---|
| **3.2** Ketajaman analisis (CPL 3) | `K2a` Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen) (**50%**) | Ketajaman analisis berarti memecah beban kerja usaha menjadi proses dan job mix, menghitung metriknya dengan benar, lalu mencocokkan teori, simulator dan Linux. | Bagian 1–2 laporan: peta proses, tabel hitungan, keluaran simulator, hasil eksperimen `nice`. | LK4 (mg 5), Kuis 2 (mg 6), LK5 (mg 6), Check-in (mg 7) |
| **3.3** Kekritisan kajian (CPL 3) | `K2b` Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan) (**50%**) | Kekritisan kajian berarti tidak berhenti pada temuan: membuktikan masalah dengan uji, menguji solusinya, menimbang trade-off, dan menyatakan batas rekomendasi. | Bagian 3–4 laporan: uji race tanpa/dengan kunci, graf deadlock, rekomendasi kebijakan dengan trade-off dan dampak. | Uji race (mg 6), Uji kunci (mg 7), Graf (mg 7), Check-in (mg 7) |

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Setiap aktivitas menyebut indikator yang dilatihnya dan bagaimana. Hasilnya menjadi bahan laporan.

| Minggu | Aktivitas | Jenis | Indikator yang dilatih |
|---|---|---|---|
| 5 | LK4: Proses dan thread aplikasi bisnis | Lembar kerja | K2a (3.2) |
| 6 | Kuis 2: Menghitung Gantt chart | Kuis daring + koreksi | K2a (3.2) |
| 6 | LK5: Hitung, simulator dan Linux | Lembar kerja | K2a (3.2) |
| 6 | Uji race: Dua kasir, satu stok | Uji | K2b (3.3) |
| 7 | Uji kunci: Race dengan penguncian | Uji | K2b (3.3) |
| 7 | Graf: Graf alokasi sumber daya | Latihan | K2b (3.3) |
| 7 | Check-in: Hitungan, eksperimen dan draf rekomendasi | Check-in | K2a (3.2), K2b (3.3) |

??? note "Minggu 5 · LK4: Proses dan thread aplikasi bisnis"
    *Lembar kerja.* Memetakan proses dan thread yang melayani aplikasi kasus.

    1. Di server kelas, lihat layanan DBMS dan web: `ps -eLf | grep -E 'mysql|mariadb|postgres|nginx|apache'` (kolom LWP dan NLWP = thread).
    2. Lihat hubungan induk-anak: `pstree -p`. Pantau thread aktif: `top -H` lalu tekan `q`.
    3. Kirim sinyal ke proses latihan milik Anda: `sleep 600 &`, lalu `kill -STOP`, `kill -CONT`, `kill -TERM` dan amati statusnya dengan `ps -o pid,stat,cmd`.
    4. Tentukan untuk kasus Anda: proses mana yang melayani pelanggan langsung dan mana yang bekerja di belakang layar.

    **Bukti:** Peta proses/thread aplikasi kasus + keluaran yang mendukung.

    **Indikator yang dilatih:**

    - `K2a` 3.2 Ketajaman analisis: Memilah proses yang melayani pelanggan dari proses latar belakang adalah langkah pertama analisis beban kerja yang dinilai.

??? note "Minggu 6 · Kuis 2: Menghitung Gantt chart"
    *Kuis daring + koreksi.* Latihan menghitung waktu tunggu dan waktu respons, lalu menemukan letak kesalahan.

    1. Kerjakan kuis di e-Learn sebelum sesi sinkron.
    2. Untuk setiap hitungan yang salah, tunjukkan langkah yang keliru di Gantt chart Anda dan hitung ulang.

    **Bukti:** Catatan koreksi (kuis tidak masuk nilai akhir).

    **Indikator yang dilatih:**

    - `K2a` 3.2 Ketajaman analisis: Kesesuaian hitungan adalah bagian rubrik K2a; menemukan sendiri langkah yang keliru melatih ketelitian itu.

??? note "Minggu 6 · LK5: Hitung, simulator dan Linux"
    *Lembar kerja.* Membandingkan hasil hitungan, simulator dan eksperimen untuk job mix kasus.

    1. Susun job mix kasus Anda (4–5 pekerjaan), misalnya transaksi kasir, laporan harian, backup, sinkron stok: lama eksekusi, waktu datang, prioritas.
    2. Hitung waktu tunggu dan waktu respons rata-rata untuk FCFS, SJF, RR (quantum 2 dan 4) dan Priority dengan Gantt chart.
    3. Cocokkan FCFS, SJF dan RR dengan simulator OSTEP: `python3 scheduler.py -p RR -q 2 -l 3,8,2,6 -c` (semua job datang di waktu 0; sesuaikan hitungan Anda).
    4. Eksperimen Linux: jalankan `laporan.sh` (beban CPU) bersamaan dengan `transaksi.sh`, ukur dengan `time`. Ulangi dengan `nice -n 19 ./laporan.sh`. Catat 3 kali percobaan.
    5. Jelaskan setiap perbedaan antara hitungan, simulator dan Linux.

    **Bukti:** Tabel hitungan, keluaran simulator, tabel waktu eksperimen dengan dan tanpa `nice`.

    **Indikator yang dilatih:**

    - `K2a` 3.2 Ketajaman analisis: Ini adalah analisis penjadwalan yang dinilai, dalam versi latihan: hitung, cocokkan, dan jelaskan perbedaannya (jenjang A).

??? note "Minggu 6 · Uji race: Dua kasir, satu stok"
    *Uji.* Membuktikan race condition pada data bersama.

    1. Jalankan `./kasir.sh 1000 & ./kasir.sh 1000 & wait` (skrip dosen: setiap kasir mengurangi stok 1 sebanyak 1000 kali).
    2. Bandingkan stok akhir dengan seharusnya (stok awal − 2000). Ulangi 5 kali.
    3. Jelaskan baris mana yang menjadi critical section dan mengapa hasilnya berbeda.

    **Bukti:** Tabel 5 percobaan + penjelasan penyebab.

    **Indikator yang dilatih:**

    - `K2b` 3.3 Kekritisan kajian: Masalah dibuktikan dengan uji, bukan diasumsikan: syarat pertama jenjang B untuk K2b.

??? note "Minggu 7 · Uji kunci: Race dengan penguncian"
    *Uji.* Menguji solusi dan mengukur harganya.

    1. Jalankan versi dengan kunci: `./kasir-flock.sh 1000 & ./kasir-flock.sh 1000 & wait` (memakai `flock`).
    2. Bandingkan stok akhir dan lama eksekusi (`time`) dengan versi tanpa kunci.
    3. Tulis trade-off: data benar vs lebih lambat. Apa artinya bagi kasir di jam sibuk?

    **Bukti:** Tabel sebelum–sesudah (stok akhir dan waktu).

    **Indikator yang dilatih:**

    - `K2b` 3.3 Kekritisan kajian: Solusi diuji ulang dan trade-off dinyatakan dengan angka: inti kekritisan kajian.

??? note "Minggu 7 · Graf: Graf alokasi sumber daya"
    *Latihan.* Mengenali deadlock pada transaksi kasus.

    1. Gambar graf: transaksi A mengunci *stok* lalu menunggu *pesanan*; transaksi B mengunci *pesanan* lalu menunggu *stok*.
    2. Tunjukkan empat kondisi deadlock pada graf.
    3. Usulkan satu pencegahan (mis. urutan penguncian yang sama), gambar ulang grafnya, dan tulis kapan pencegahan itu tidak berlaku.

    **Bukti:** Dua graf + penjelasan.

    **Indikator yang dilatih:**

    - `K2b` 3.3 Kekritisan kajian: Membandingkan sebelum–sesudah pencegahan dan menyatakan batasnya adalah jenjang A untuk K2b.

??? note "Minggu 7 · Check-in: Hitungan, eksperimen dan draf rekomendasi"
    *Check-in.* Mendapat umpan balik sebelum dinilai.

    1. Unggah hitungan, hasil eksperimen dan draf rekomendasi.
    2. Dosen memberi umpan balik tertulis memakai rubrik AFL-2.

    **Bukti:** Draf + catatan tindak lanjut.

    **Indikator yang dilatih:**

    - `K2a` 3.2 Ketajaman analisis: Umpan balik pada hitungan dan eksperimen sebelum dinilai.
    - `K2b` 3.3 Kekritisan kajian: Umpan balik pada rekomendasi: apakah sudah ada data, trade-off dan dampak.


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
| 1. Peta proses dan thread | 0,5 |
| 2. Analisis penjadwalan (hitung, simulator, Linux) | 2 |
| 3. Uji race dan analisis deadlock | 1,5 |
| 4. Rekomendasi kebijakan dan dampaknya | 1,5 |
| 5. Sumber | 0,5 |
| Lampiran penggunaan AI dan hasil pendeteksi AI | – |

## Yang dikumpulkan

- Laporan PDF maks. 6 halaman (tanpa lampiran)
- Tautan video maks. 5 menit
- LK4, LK5, hasil uji race dan uji kunci

## Penggunaan AI

**Level 2 · AI-Assisted Idea Generation and Structuring.** AI boleh untuk curah gagasan, kerangka dan mencari sumber. Teks atau konten buatan AI tidak boleh masuk ke hasil akhir.

Yang dinilai adalah analisis dan kajian kritis Anda (3.2, 3.3). AI boleh memberi titik awal, tetapi setiap hitungan, uji dan rekomendasi harus Anda buat dan buktikan sendiri.

**Boleh:**

- Curah gagasan: kebijakan apa saja yang mungkin untuk job mix Anda.
- Menyusun kerangka laporan dan mencari sumber yang relevan.

**Tidak boleh:**

- Memasukkan teks, hitungan atau tabel buatan AI ke laporan.
- Meminta AI menghitung Gantt chart atau menuliskan rekomendasi untuk Anda.
- Memakai AI untuk merapikan bahasa (itu level 3, tidak diizinkan di tugas ini).

**Wajib** (Pedoman Gen AI UC, [rincian](../ai.md)):

- Cantumkan **lampiran penggunaan AI** di akhir laporan: alat, tujuan, perintah (prompt) utama, bagian yang terpengaruh, dan cara Anda memverifikasi hasilnya. Tulis "Tidak memakai AI" bila tidak memakai.
- Periksa laporan dengan pendeteksi AI (mis. ZeroGPT) sebelum mengumpulkan, dan lampirkan tangkapan layar hasilnya.
- Konten teks hasil AI **maksimal 30%**. Di atas 30% laporan ditolak. Laporan yang ditolak boleh direvisi dalam tenggang waktu dari dosen dan tetap dinilai penuh dengan rubrik. Revisi yang terlambat dikenai sanksi keterlambatan.
- Video harus memakai suara dan rekaman layar Anda sendiri. Suara, wajah atau avatar buatan AI tidak diterima.
- Keluaran perintah, angka dan bukti harus berasal dari perintah yang benar-benar Anda jalankan. Data buatan AI dianggap pemalsuan.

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
- [ ] Lampiran AI ada dan hasil pendeteksi AI ≤ 30%.
