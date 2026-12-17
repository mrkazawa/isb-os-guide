# AFL-2 · Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja

<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span> <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen proses (proses, thread, penjadwalan CPU, sinkronisasi, deadlock) pada beban kerja aplikasi kasus bisnisnya melalui perhitungan, simulasi dan eksperimen di Linux, hingga menghasilkan rekomendasi kebijakan bagi organisasi yang didukung data.">CPMK-1.2</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> <span class="lbl ai a2" title="AI-Assisted Idea Generation and Structuring">AI-2</span>

- **Sub-CPMK:** <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen proses (proses, thread, penjadwalan CPU, sinkronisasi, deadlock) pada beban kerja aplikasi kasus bisnisnya melalui perhitungan, simulasi dan eksperimen di Linux, hingga menghasilkan rekomendasi kebijakan bagi organisasi yang didukung data.">CPMK-1.2</span> <span class="lbl bloom b4">C4 Menganalisis</span> Mahasiswa mampu menganalisis manajemen proses (proses, thread, penjadwalan CPU, sinkronisasi, deadlock) pada beban kerja aplikasi kasus bisnisnya melalui perhitungan, simulasi dan eksperimen di Linux, hingga menghasilkan rekomendasi kebijakan bagi organisasi yang didukung data.
- **Bobot:** 25% nilai akhir
- **Indikator CPL yang dinilai:** <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> 50% <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> 50%
- **Lama pengerjaan:** Minggu 5–8 · check-in minggu 7 · dikumpulkan minggu 8
- **Bentuk:** Individu, berbasis kasus
- **Level AI:** <span class="lbl ai a2" title="AI-Assisted Idea Generation and Structuring">AI-2</span> AI-Assisted Idea Generation and Structuring
- **Luaran (CEdX):** Presentasi (ppt, poster, dll.); Laporan yang berisi usulan solusi yang didukung konsep hasil analisis

## Situasi

Saat jam sibuk, kasir di usaha Anda terasa lambat dan stok kadang tidak cocok. Pemilik usaha meminta analisis dan rekomendasi: pekerjaan apa yang didahulukan, kapan laporan dan backup dijalankan, dan bagaimana mencegah data stok rusak.

Pertanyaan yang harus Anda jawab:

- Proses dan thread apa yang melayani pekerjaan usaha saya?
- Kebijakan penjadwalan mana yang memberi waktu respons terbaik untuk transaksi pelanggan?
- Kapan data bersama (stok) bisa rusak, dan bagaimana mencegahnya?
- Apa risiko deadlock di aplikasi saya, dan kebijakan apa yang saya sarankan?

## Keterkaitan dengan indikator CPL

Tugas ini menilai 2 indikator CPL. Diagram di bawah menunjukkan aktivitas mana melatih kriteria mana, dan kriteria itu mengukur indikator apa. Tabel sesudahnya menjelaskan alasannya dan di mana buktinya dinilai.

<figure class="viz-fig"><svg class="viz" viewBox="0 0 1000 320" role="img" aria-label="Aktivitas minggu belajar → kriteria rubrik AFL-2 → indikator CPL. Setiap pita adalah satu tautan aktivitas–kriteria; arahkan kursor ke pita untuk membaca alasannya. Tinggi kriteria = jumlah aktivitas yang melatihnya." xmlns="http://www.w3.org/2000/svg"><path class="lk c3" d="M282.0,4.0 C403.0,4.0 403.0,34.0 524.0,34.0 L524.0,64.0 C403.0,64.0 403.0,34.0 282.0,34.0 Z"><title>LK4 → K2a: Memilah proses yang melayani pelanggan dari proses latar belakang adalah langkah pertama analisis beban kerja yang dinilai.</title></path><path class="lk c3" d="M282.0,46.0 C403.0,46.0 403.0,64.0 524.0,64.0 L524.0,94.0 C403.0,94.0 403.0,76.0 282.0,76.0 Z"><title>Kuis 2 → K2a: Kesesuaian hitungan adalah bagian rubrik K2a; menemukan sendiri langkah yang keliru melatih ketelitian itu.</title></path><path class="lk c3" d="M282.0,88.0 C403.0,88.0 403.0,94.0 524.0,94.0 L524.0,124.0 C403.0,124.0 403.0,118.0 282.0,118.0 Z"><title>LK5 → K2a: Ini adalah analisis penjadwalan yang dinilai, dalam versi latihan: hitung, cocokkan, dan jelaskan perbedaannya (jenjang A).</title></path><path class="lk c3" d="M282.0,130.0 C403.0,130.0 403.0,166.0 524.0,166.0 L524.0,196.0 C403.0,196.0 403.0,160.0 282.0,160.0 Z"><title>Uji race → K2b: Masalah dibuktikan dengan uji, bukan diasumsikan: syarat pertama jenjang B untuk K2b.</title></path><path class="lk c3" d="M282.0,172.0 C403.0,172.0 403.0,196.0 524.0,196.0 L524.0,226.0 C403.0,226.0 403.0,202.0 282.0,202.0 Z"><title>Uji kunci → K2b: Solusi diuji ulang dan trade-off dinyatakan dengan angka: inti kekritisan kajian.</title></path><path class="lk c3" d="M282.0,214.0 C403.0,214.0 403.0,226.0 524.0,226.0 L524.0,256.0 C403.0,256.0 403.0,244.0 282.0,244.0 Z"><title>Graf → K2b: Membandingkan sebelum–sesudah pencegahan dan menyatakan batasnya adalah jenjang A untuk K2b.</title></path><path class="lk c3" d="M282.0,256.0 C403.0,256.0 403.0,124.0 524.0,124.0 L524.0,154.0 C403.0,154.0 403.0,286.0 282.0,286.0 Z"><title>Check-in → K2a: Umpan balik pada hitungan dan eksperimen sebelum dinilai.</title></path><path class="lk c3" d="M282.0,286.0 C403.0,286.0 403.0,256.0 524.0,256.0 L524.0,286.0 C403.0,286.0 403.0,316.0 282.0,316.0 Z"><title>Check-in → K2b: Umpan balik pada rekomendasi: apakah sudah ada data, trade-off dan dampak.</title></path><path class="lk c3" d="M536.0,34.0 C657.0,34.0 657.0,34.0 778.0,34.0 L778.0,154.0 C657.0,154.0 657.0,154.0 536.0,154.0 Z"><title>K2a mengukur CPL-3.2 Ketajaman analisis; dilatih 4 aktivitas</title></path><path class="lk c3" d="M536.0,166.0 C657.0,166.0 657.0,166.0 778.0,166.0 L778.0,286.0 C657.0,286.0 657.0,286.0 536.0,286.0 Z"><title>K2b mengukur CPL-3.3 Kekritisan kajian; dilatih 4 aktivitas</title></path><rect class="nd neut" x="270.0" y="4.0" width="12" height="30.0" rx="3"><title>Proses dan thread aplikasi bisnis: Memetakan proses dan thread yang melayani aplikasi kasus.</title></rect><text class="tl" x="262.0" y="17.0" text-anchor="end">Mg 5 · LK4</text><text class="ts" x="262.0" y="31.0" text-anchor="end">Proses dan thread aplikasi bisnis</text><rect class="nd neut" x="270.0" y="46.0" width="12" height="30.0" rx="3"><title>Menghitung Gantt chart: Latihan menghitung waktu tunggu dan waktu respons, lalu menemukan letak kesalahan.</title></rect><text class="tl" x="262.0" y="59.0" text-anchor="end">Mg 6 · Kuis 2</text><text class="ts" x="262.0" y="73.0" text-anchor="end">Menghitung Gantt chart</text><rect class="nd neut" x="270.0" y="88.0" width="12" height="30.0" rx="3"><title>Hitung, simulator dan Linux: Membandingkan hasil hitungan, simulator dan eksperimen untuk job mix kasus.</title></rect><text class="tl" x="262.0" y="101.0" text-anchor="end">Mg 6 · LK5</text><text class="ts" x="262.0" y="115.0" text-anchor="end">Hitung, simulator dan Linux</text><rect class="nd neut" x="270.0" y="130.0" width="12" height="30.0" rx="3"><title>Dua kasir, satu stok: Membuktikan race condition pada data bersama.</title></rect><text class="tl" x="262.0" y="143.0" text-anchor="end">Mg 6 · Uji race</text><text class="ts" x="262.0" y="157.0" text-anchor="end">Dua kasir, satu stok</text><rect class="nd neut" x="270.0" y="172.0" width="12" height="30.0" rx="3"><title>Race dengan penguncian: Menguji solusi dan mengukur harganya.</title></rect><text class="tl" x="262.0" y="185.0" text-anchor="end">Mg 7 · Uji kunci</text><text class="ts" x="262.0" y="199.0" text-anchor="end">Race dengan penguncian</text><rect class="nd neut" x="270.0" y="214.0" width="12" height="30.0" rx="3"><title>Graf alokasi sumber daya: Mengenali deadlock pada transaksi kasus.</title></rect><text class="tl" x="262.0" y="227.0" text-anchor="end">Mg 7 · Graf</text><text class="ts" x="262.0" y="241.0" text-anchor="end">Graf alokasi sumber daya</text><rect class="nd neut" x="270.0" y="256.0" width="12" height="60.0" rx="3"><title>Hitungan, eksperimen dan draf rekomendasi: Mendapat umpan balik sebelum dinilai.</title></rect><text class="tl" x="262.0" y="284.0" text-anchor="end">Mg 7 · Check-in</text><text class="ts" x="262.0" y="298.0" text-anchor="end">Hitungan, eksperimen dan draf rekomen…</text><rect class="nd c3" x="524.0" y="34.0" width="12" height="120.0" rx="3"><title>Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)</title></rect><text class="tl" x="544.0" y="92.0" text-anchor="start">K2a · 50%</text><text class="ts" x="544.0" y="106.0" text-anchor="start">Ketepatan analisis proses, thread dan p…</text><rect class="nd c3" x="524.0" y="166.0" width="12" height="120.0" rx="3"><title>Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)</title></rect><text class="tl" x="544.0" y="224.0" text-anchor="start">K2b · 50%</text><text class="ts" x="544.0" y="238.0" text-anchor="start">Kedalaman telaah kritis konkurensi, dea…</text><rect class="nd c3" x="778.0" y="34.0" width="12" height="120.0" rx="3"><title>Ketajaman analisis</title></rect><text class="tl" x="798.0" y="92.0" text-anchor="start">CPL-3.2</text><text class="ts" x="798.0" y="106.0" text-anchor="start">Ketajaman analisis</text><rect class="nd c3" x="778.0" y="166.0" width="12" height="120.0" rx="3"><title>Kekritisan kajian</title></rect><text class="tl" x="798.0" y="224.0" text-anchor="start">CPL-3.3</text><text class="ts" x="798.0" y="238.0" text-anchor="start">Kekritisan kajian</text></svg><figcaption>Aktivitas minggu belajar → kriteria rubrik AFL-2 → indikator CPL. Setiap pita adalah satu tautan aktivitas–kriteria; arahkan kursor ke pita untuk membaca alasannya. Tinggi kriteria = jumlah aktivitas yang melatihnya.</figcaption></figure>

| Indikator CPL | Kriteria (bobot) | Mengapa kriteria ini mengukur indikator | Bukti yang dinilai | Dilatih di |
|---|---|---|---|---|
| <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Ketajaman analisis<br>bagian dari <span class="lbl cpl c3" title="Analytical &amp; Critical thinking">CPL-3</span> | <span class="lbl krit c3" title="Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)">K2a</span> **50%** Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen) | Ketajaman analisis berarti memecah beban kerja usaha menjadi proses dan job mix, menghitung metriknya dengan benar, lalu mencocokkan teori, simulator dan Linux. | Bagian 1–2 laporan: peta proses, tabel hitungan, keluaran simulator, hasil eksperimen `nice`. | <span class="lbl wk">Mg 5</span> LK4<br><span class="lbl wk">Mg 6</span> Kuis 2<br><span class="lbl wk">Mg 6</span> LK5<br><span class="lbl wk">Mg 7</span> Check-in |
| <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kekritisan kajian<br>bagian dari <span class="lbl cpl c3" title="Analytical &amp; Critical thinking">CPL-3</span> | <span class="lbl krit c3" title="Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)">K2b</span> **50%** Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan) | Kekritisan kajian berarti tidak berhenti pada temuan: membuktikan masalah dengan uji, menguji solusinya, menimbang trade-off, dan menyatakan batas rekomendasi. | Bagian 3–4 laporan: uji race tanpa/dengan kunci, graf deadlock, rekomendasi kebijakan dengan trade-off dan dampak. | <span class="lbl wk">Mg 6</span> Uji race<br><span class="lbl wk">Mg 7</span> Uji kunci<br><span class="lbl wk">Mg 7</span> Graf<br><span class="lbl wk">Mg 7</span> Check-in |

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Setiap aktivitas menyebut indikator yang dilatihnya dan bagaimana. Hasilnya menjadi bahan laporan.

| Minggu | Aktivitas | Jenis | Melatih |
|---|---|---|---|
| <span class="lbl wk">Mg 5</span> | LK4: Proses dan thread aplikasi bisnis | <span class="lbl kind">Lembar kerja</span> | <span class="lbl krit c3" title="Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)">K2a</span><span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> |
| <span class="lbl wk">Mg 6</span> | Kuis 2: Menghitung Gantt chart | <span class="lbl kind">Kuis daring + koreksi</span> | <span class="lbl krit c3" title="Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)">K2a</span><span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> |
| <span class="lbl wk">Mg 6</span> | LK5: Hitung, simulator dan Linux | <span class="lbl kind">Lembar kerja</span> | <span class="lbl krit c3" title="Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)">K2a</span><span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> |
| <span class="lbl wk">Mg 6</span> | Uji race: Dua kasir, satu stok | <span class="lbl kind">Uji</span> | <span class="lbl krit c3" title="Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)">K2b</span><span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> |
| <span class="lbl wk">Mg 7</span> | Uji kunci: Race dengan penguncian | <span class="lbl kind">Uji</span> | <span class="lbl krit c3" title="Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)">K2b</span><span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> |
| <span class="lbl wk">Mg 7</span> | Graf: Graf alokasi sumber daya | <span class="lbl kind">Latihan</span> | <span class="lbl krit c3" title="Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)">K2b</span><span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> |
| <span class="lbl wk">Mg 7</span> | Check-in: Hitungan, eksperimen dan draf rekomendasi | <span class="lbl kind">Check-in</span> | <span class="lbl krit c3" title="Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)">K2a</span><span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> <span class="lbl krit c3" title="Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)">K2b</span><span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> |

??? note "Minggu 5 · LK4: Proses dan thread aplikasi bisnis"
    <span class="lbl wk">Mg 5</span> <span class="lbl kind">Lembar kerja</span> Memetakan proses dan thread yang melayani aplikasi kasus.

    1. Di server kelas, lihat layanan DBMS dan web: `ps -eLf | grep -E 'mysql|mariadb|postgres|nginx|apache'` (kolom LWP dan NLWP = thread).
    2. Lihat hubungan induk-anak: `pstree -p`. Pantau thread aktif: `top -H` lalu tekan `q`.
    3. Kirim sinyal ke proses latihan milik Anda: `sleep 600 &`, lalu `kill -STOP`, `kill -CONT`, `kill -TERM` dan amati statusnya dengan `ps -o pid,stat,cmd`.
    4. Tentukan untuk kasus Anda: proses mana yang melayani pelanggan langsung dan mana yang bekerja di belakang layar.

    **Bukti:** Peta proses/thread aplikasi kasus + keluaran yang mendukung.

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)">K2a</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Memilah proses yang melayani pelanggan dari proses latar belakang adalah langkah pertama analisis beban kerja yang dinilai.

??? note "Minggu 6 · Kuis 2: Menghitung Gantt chart"
    <span class="lbl wk">Mg 6</span> <span class="lbl kind">Kuis daring + koreksi</span> Latihan menghitung waktu tunggu dan waktu respons, lalu menemukan letak kesalahan.

    1. Kerjakan kuis di e-Learn sebelum sesi sinkron.
    2. Untuk setiap hitungan yang salah, tunjukkan langkah yang keliru di Gantt chart Anda dan hitung ulang.

    **Bukti:** Catatan koreksi (kuis tidak masuk nilai akhir).

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)">K2a</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Kesesuaian hitungan adalah bagian rubrik K2a; menemukan sendiri langkah yang keliru melatih ketelitian itu.

??? note "Minggu 6 · LK5: Hitung, simulator dan Linux"
    <span class="lbl wk">Mg 6</span> <span class="lbl kind">Lembar kerja</span> Membandingkan hasil hitungan, simulator dan eksperimen untuk job mix kasus.

    1. Susun job mix kasus Anda (4–5 pekerjaan), misalnya transaksi kasir, laporan harian, backup, sinkron stok: lama eksekusi, waktu datang, prioritas.
    2. Hitung waktu tunggu dan waktu respons rata-rata untuk FCFS, SJF, RR (quantum 2 dan 4) dan Priority dengan Gantt chart.
    3. Cocokkan FCFS, SJF dan RR dengan simulator OSTEP: `python3 scheduler.py -p RR -q 2 -l 3,8,2,6 -c` (semua job datang di waktu 0; sesuaikan hitungan Anda).
    4. Eksperimen Linux: jalankan `laporan.sh` (beban CPU) bersamaan dengan `transaksi.sh`, ukur dengan `time`. Ulangi dengan `nice -n 19 ./laporan.sh`. Catat 3 kali percobaan.
    5. Jelaskan setiap perbedaan antara hitungan, simulator dan Linux.

    **Bukti:** Tabel hitungan, keluaran simulator, tabel waktu eksperimen dengan dan tanpa `nice`.

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)">K2a</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Ini adalah analisis penjadwalan yang dinilai, dalam versi latihan: hitung, cocokkan, dan jelaskan perbedaannya (jenjang A).

??? note "Minggu 6 · Uji race: Dua kasir, satu stok"
    <span class="lbl wk">Mg 6</span> <span class="lbl kind">Uji</span> Membuktikan race condition pada data bersama.

    1. Jalankan `./kasir.sh 1000 & ./kasir.sh 1000 & wait` (skrip dosen: setiap kasir mengurangi stok 1 sebanyak 1000 kali).
    2. Bandingkan stok akhir dengan seharusnya (stok awal − 2000). Ulangi 5 kali.
    3. Jelaskan baris mana yang menjadi critical section dan mengapa hasilnya berbeda.

    **Bukti:** Tabel 5 percobaan + penjelasan penyebab.

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)">K2b</span> <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Masalah dibuktikan dengan uji, bukan diasumsikan: syarat pertama jenjang B untuk K2b.

??? note "Minggu 7 · Uji kunci: Race dengan penguncian"
    <span class="lbl wk">Mg 7</span> <span class="lbl kind">Uji</span> Menguji solusi dan mengukur harganya.

    1. Jalankan versi dengan kunci: `./kasir-flock.sh 1000 & ./kasir-flock.sh 1000 & wait` (memakai `flock`).
    2. Bandingkan stok akhir dan lama eksekusi (`time`) dengan versi tanpa kunci.
    3. Tulis trade-off: data benar vs lebih lambat. Apa artinya bagi kasir di jam sibuk?

    **Bukti:** Tabel sebelum–sesudah (stok akhir dan waktu).

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)">K2b</span> <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Solusi diuji ulang dan trade-off dinyatakan dengan angka: inti kekritisan kajian.

??? note "Minggu 7 · Graf: Graf alokasi sumber daya"
    <span class="lbl wk">Mg 7</span> <span class="lbl kind">Latihan</span> Mengenali deadlock pada transaksi kasus.

    1. Gambar graf: transaksi A mengunci *stok* lalu menunggu *pesanan*; transaksi B mengunci *pesanan* lalu menunggu *stok*.
    2. Tunjukkan empat kondisi deadlock pada graf.
    3. Usulkan satu pencegahan (mis. urutan penguncian yang sama), gambar ulang grafnya, dan tulis kapan pencegahan itu tidak berlaku.

    **Bukti:** Dua graf + penjelasan.

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)">K2b</span> <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Membandingkan sebelum–sesudah pencegahan dan menyatakan batasnya adalah jenjang A untuk K2b.

??? note "Minggu 7 · Check-in: Hitungan, eksperimen dan draf rekomendasi"
    <span class="lbl wk">Mg 7</span> <span class="lbl kind">Check-in</span> Mendapat umpan balik sebelum dinilai.

    1. Unggah hitungan, hasil eksperimen dan draf rekomendasi.
    2. Dosen memberi umpan balik tertulis memakai rubrik AFL-2.

    **Bukti:** Draf + catatan tindak lanjut.

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)">K2a</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Umpan balik pada hitungan dan eksperimen sebelum dinilai.
    - <span class="lbl krit c3" title="Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)">K2b</span> <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Umpan balik pada rekomendasi: apakah sudah ada data, trade-off dan dampak.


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

<span class="lbl ai a2" title="AI-Assisted Idea Generation and Structuring">AI-2</span> **AI-Assisted Idea Generation and Structuring.** AI boleh untuk curah gagasan, kerangka dan mencari sumber. Teks atau konten buatan AI tidak boleh masuk ke hasil akhir.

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

Mastery = <span class="lbl band B">B</span> (nilai 70). Bobot di bawah adalah bobot kriteria dalam tugas ini.

### <span class="lbl krit c3" title="Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)">K2a</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Ketajaman analisis · 50%

Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)

| Nilai | Deskripsi |
|---|---|
| <span class="lbl band D">D</span> 45–54,99 | Perhitungan sebagian besar salah atau tidak memakai job mix kasus. |
| <span class="lbl band C">C</span> 55–69,99 | Perhitungan benar untuk sebagian algoritma, atau tidak dicocokkan dengan simulator/eksperimen. |
| <span class="lbl band B">B</span> **70–84,99 (mastery)** | **Perhitungan semua algoritma benar, cocok dengan simulator, dan eksperimen Linux ditafsirkan dengan benar.** |
| <span class="lbl band A">A</span> 85–100 | Seperti B, ditambah perbedaan antara teori, simulator dan Linux dijelaskan penyebabnya. |

### <span class="lbl krit c3" title="Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)">K2b</span> <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kekritisan kajian · 50%

Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)

| Nilai | Deskripsi |
|---|---|
| <span class="lbl band D">D</span> 45–54,99 | Race condition atau risiko deadlock tidak dikenali pada kasus; rekomendasi tidak ada. |
| <span class="lbl band C">C</span> 55–69,99 | Masalah dikenali, tetapi rekomendasi tidak didukung data atau tidak membahas trade-off. |
| <span class="lbl band B">B</span> **70–84,99 (mastery)** | **Masalah dibuktikan dengan uji, solusi diuji ulang, dan rekomendasi didukung data dengan trade-off dan dampaknya pada layanan.** |
| <span class="lbl band A">A</span> 85–100 | Seperti B, ditambah alternatif dibandingkan dan batasan rekomendasi (kapan tidak berlaku) dinyatakan. |

## Cek sebelum mengumpulkan

- [ ] Hitungan cocok dengan simulator; jika tidak, penyebabnya dijelaskan.
- [ ] Eksperimen diulang dan angkanya dilaporkan.
- [ ] Race condition dibuktikan, solusi diuji ulang.
- [ ] Setiap rekomendasi punya data, trade-off dan dampak pada layanan.
- [ ] Umpan balik check-in sudah ditindaklanjuti.
- [ ] Lampiran AI ada dan hasil pendeteksi AI ≤ 30%.
