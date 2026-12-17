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

## Materi ebook untuk tugas ini

Setiap bab berisi simulator dan misi yang dikerjakan di kelas. Angka dan bukti dari bab dan aktivitas kelasnya dipakai langsung di laporan.

- [Bab 5 · Proses: pekerja di balik aplikasi bisnis](../materi/mg-05.md) <span class="lbl wk">Mg 5</span> <span class="lbl mode-l">Luring</span>
- [Bab 6 · Siapa duluan? Penjadwalan CPU dan race condition](../materi/mg-06.md) <span class="lbl wk">Mg 6</span> <span class="lbl mode-d">Daring</span>
- [Bab 7 · Kunci dan saling tunggu: sinkronisasi dan deadlock](../materi/mg-07.md) <span class="lbl wk">Mg 7</span> <span class="lbl mode-l">Luring</span>
- [Bab 8 · Presentasi AFL-2 dan umpan balik rekan](../materi/mg-08.md) <span class="lbl wk">Mg 8</span> <span class="lbl mode-l">Luring</span>

## Keterkaitan dengan indikator CPL

Tugas ini menilai 2 indikator CPL. Diagram di bawah menunjukkan aktivitas mana melatih kriteria mana, dan kriteria itu mengukur indikator apa. Tabel sesudahnya menjelaskan alasannya dan di mana buktinya dinilai.

<figure class="viz-fig"><svg class="viz" viewBox="0 0 1000 404" role="img" aria-label="Aktivitas minggu belajar → kriteria rubrik AFL-2, masing-masing dengan indikator CPL yang diukurnya. Setiap pita adalah satu tautan aktivitas–kriteria; arahkan kursor ke pita untuk membaca alasannya. Tinggi kriteria = jumlah aktivitas yang melatihnya." xmlns="http://www.w3.org/2000/svg"><path class="lk c3" d="M282.0,4.0 C485.0,4.0 485.0,46.0 688.0,46.0 L688.0,76.0 C485.0,76.0 485.0,34.0 282.0,34.0 Z"><title>Bab 5 → Analisis penjadwalan: Membaca status proses adalah dasar memilah proses yang sibuk melayani pelanggan dari yang menunggu, langkah pertama analisis yang dinilai.</title></path><path class="lk c3" d="M282.0,46.0 C485.0,46.0 485.0,76.0 688.0,76.0 L688.0,106.0 C485.0,106.0 485.0,76.0 282.0,76.0 Z"><title>LK4 → Analisis penjadwalan: Memilah proses yang melayani pelanggan dari proses latar belakang adalah langkah pertama analisis beban kerja yang dinilai.</title></path><path class="lk c3" d="M282.0,88.0 C485.0,88.0 485.0,106.0 688.0,106.0 L688.0,136.0 C485.0,136.0 485.0,118.0 282.0,118.0 Z"><title>Bab 6 → Analisis penjadwalan: Kesesuaian hitungan adalah bagian rubrik kriteria ini; misi yang dicek otomatis melatih ketelitian itu sebelum Anda menghitung job mix sendiri.</title></path><path class="lk c3" d="M282.0,130.0 C485.0,130.0 485.0,136.0 688.0,136.0 L688.0,166.0 C485.0,166.0 485.0,160.0 282.0,160.0 Z"><title>LK5 → Analisis penjadwalan: Ini adalah analisis penjadwalan yang dinilai, dalam versi latihan: hitung, cocokkan, dan jelaskan perbedaannya (jenjang A).</title></path><path class="lk c3" d="M282.0,172.0 C485.0,172.0 485.0,208.0 688.0,208.0 L688.0,238.0 C485.0,238.0 485.0,202.0 282.0,202.0 Z"><title>Uji race → Kajian konkurensi dan kebijakan: Masalah dibuktikan dengan uji, bukan diasumsikan: syarat pertama jenjang B kriteria ini.</title></path><path class="lk c3" d="M282.0,214.0 C485.0,214.0 485.0,238.0 688.0,238.0 L688.0,268.0 C485.0,268.0 485.0,244.0 282.0,244.0 Z"><title>Bab 7 → Kajian konkurensi dan kebijakan: Anda membuktikan masalah lalu menguji pencegahannya: pola kajian yang dinilai di kriteria ini.</title></path><path class="lk c3" d="M282.0,256.0 C485.0,256.0 485.0,268.0 688.0,268.0 L688.0,298.0 C485.0,298.0 485.0,286.0 282.0,286.0 Z"><title>Uji kunci → Kajian konkurensi dan kebijakan: Solusi diuji ulang dan trade-off dinyatakan dengan angka: inti kekritisan kajian.</title></path><path class="lk c3" d="M282.0,298.0 C485.0,298.0 485.0,298.0 688.0,298.0 L688.0,328.0 C485.0,328.0 485.0,328.0 282.0,328.0 Z"><title>Graf → Kajian konkurensi dan kebijakan: Membandingkan sebelum–sesudah pencegahan dan menyatakan batasnya adalah jenjang A kriteria ini.</title></path><path class="lk c3" d="M282.0,340.0 C485.0,340.0 485.0,166.0 688.0,166.0 L688.0,196.0 C485.0,196.0 485.0,370.0 282.0,370.0 Z"><title>Check-in → Analisis penjadwalan: Umpan balik pada hitungan dan eksperimen sebelum dinilai.</title></path><path class="lk c3" d="M282.0,370.0 C485.0,370.0 485.0,328.0 688.0,328.0 L688.0,358.0 C485.0,358.0 485.0,400.0 282.0,400.0 Z"><title>Check-in → Kajian konkurensi dan kebijakan: Umpan balik pada rekomendasi: apakah sudah ada data, trade-off dan dampak.</title></path><rect class="nd neut" x="270.0" y="4.0" width="12" height="30.0" rx="3"><title>Status proses dan kode STAT: Mengerti mengapa hanya satu proses yang berjalan per CPU dan apa arti R, S dan Z di `ps`.</title></rect><text class="tl" x="262.0" y="17.0" text-anchor="end">Mg 5 · Bab 5</text><text class="ts" x="262.0" y="31.0" text-anchor="end">Status proses dan kode STAT</text><rect class="nd neut" x="270.0" y="46.0" width="12" height="30.0" rx="3"><title>Proses dan thread aplikasi bisnis: Memetakan proses dan thread yang melayani aplikasi kasus.</title></rect><text class="tl" x="262.0" y="59.0" text-anchor="end">Mg 5 · LK4</text><text class="ts" x="262.0" y="73.0" text-anchor="end">Proses dan thread aplikasi bisnis</text><rect class="nd neut" x="270.0" y="88.0" width="12" height="30.0" rx="3"><title>Simulator penjadwalan: kasir vs laporan: Melihat efek FCFS, SJF, RR dan Priority pada waktu respons kasir sebelum menghitung sendiri.</title></rect><text class="tl" x="262.0" y="101.0" text-anchor="end">Mg 6 · Bab 6</text><text class="ts" x="262.0" y="115.0" text-anchor="end">Simulator penjadwalan: kasir vs lapor…</text><rect class="nd neut" x="270.0" y="130.0" width="12" height="30.0" rx="3"><title>Hitung, simulator dan Linux: Membandingkan hasil hitungan, simulator dan eksperimen untuk job mix kasus.</title></rect><text class="tl" x="262.0" y="143.0" text-anchor="end">Mg 6 · LK5</text><text class="ts" x="262.0" y="157.0" text-anchor="end">Hitung, simulator dan Linux</text><rect class="nd neut" x="270.0" y="172.0" width="12" height="30.0" rx="3"><title>Dua kasir, satu stok: Membuktikan race condition pada data bersama.</title></rect><text class="tl" x="262.0" y="185.0" text-anchor="end">Mg 6 · Uji race</text><text class="ts" x="262.0" y="199.0" text-anchor="end">Dua kasir, satu stok</text><rect class="nd neut" x="270.0" y="214.0" width="12" height="30.0" rx="3"><title>Lost update, kunci dan deadlock: Membuat sendiri lost update dan deadlock, lalu mencegahnya.</title></rect><text class="tl" x="262.0" y="227.0" text-anchor="end">Mg 7 · Bab 7</text><text class="ts" x="262.0" y="241.0" text-anchor="end">Lost update, kunci dan deadlock</text><rect class="nd neut" x="270.0" y="256.0" width="12" height="30.0" rx="3"><title>Race dengan penguncian: Menguji solusi dan mengukur harganya.</title></rect><text class="tl" x="262.0" y="269.0" text-anchor="end">Mg 7 · Uji kunci</text><text class="ts" x="262.0" y="283.0" text-anchor="end">Race dengan penguncian</text><rect class="nd neut" x="270.0" y="298.0" width="12" height="30.0" rx="3"><title>Graf alokasi sumber daya: Mengenali deadlock pada transaksi kasus.</title></rect><text class="tl" x="262.0" y="311.0" text-anchor="end">Mg 7 · Graf</text><text class="ts" x="262.0" y="325.0" text-anchor="end">Graf alokasi sumber daya</text><rect class="nd neut" x="270.0" y="340.0" width="12" height="60.0" rx="3"><title>Hitungan, eksperimen dan draf rekomendasi: Mendapat umpan balik sebelum dinilai.</title></rect><text class="tl" x="262.0" y="368.0" text-anchor="end">Mg 7 · Check-in</text><text class="ts" x="262.0" y="382.0" text-anchor="end">Hitungan, eksperimen dan draf rekomen…</text><rect class="nd c3" x="688.0" y="46.0" width="12" height="150.0" rx="3"><title>Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen)</title></rect><text class="tl" x="708.0" y="119.0" text-anchor="start">CPL-3.2 · Analisis penjadwalan</text><text class="ts" x="708.0" y="133.0" text-anchor="start">50% tugas · Ketajaman analisis</text><rect class="nd c3" x="688.0" y="208.0" width="12" height="150.0" rx="3"><title>Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan)</title></rect><text class="tl" x="708.0" y="281.0" text-anchor="start">CPL-3.3 · Kajian konkurensi dan kebijakan</text><text class="ts" x="708.0" y="295.0" text-anchor="start">50% tugas · Kekritisan kajian</text></svg><figcaption>Aktivitas minggu belajar → kriteria rubrik AFL-2, masing-masing dengan indikator CPL yang diukurnya. Setiap pita adalah satu tautan aktivitas–kriteria; arahkan kursor ke pita untuk membaca alasannya. Tinggi kriteria = jumlah aktivitas yang melatihnya.</figcaption></figure>

<div class="tw wide" style="--c1:1%;--ws1:nowrap;--c2:39.8%;--c3:35.1%;--c4:25.2%;--c5:1%;--ws5:nowrap;" markdown="1">

| Indikator CPL | Kriteria (bobot) | Mengapa kriteria ini mengukur indikator | Bukti yang dinilai | Dilatih di |
|---|---|---|---|---|
| <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span><br>Ketajaman analisis | **Analisis penjadwalan** (50%)<br>Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen) | Ketajaman analisis berarti memecah beban kerja usaha menjadi proses dan job mix, menghitung metriknya dengan benar, lalu mencocokkan teori, simulator dan Linux. | Bagian 1–2 laporan: peta proses, tabel hitungan, keluaran simulator, hasil eksperimen `nice`. | <span class="lbl wk">Mg 5</span> Bab 5<br><span class="lbl wk">Mg 5</span> LK4<br><span class="lbl wk">Mg 6</span> Bab 6<br><span class="lbl wk">Mg 6</span> LK5<br><span class="lbl wk">Mg 7</span> Check-in |
| <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span><br>Kekritisan kajian | **Kajian konkurensi dan kebijakan** (50%)<br>Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan) | Kekritisan kajian berarti tidak berhenti pada temuan: membuktikan masalah dengan uji, menguji solusinya, menimbang trade-off, dan menyatakan batas rekomendasi. | Bagian 3–4 laporan: uji race tanpa/dengan kunci, graf deadlock, rekomendasi kebijakan dengan trade-off dan dampak. | <span class="lbl wk">Mg 6</span> Uji race<br><span class="lbl wk">Mg 7</span> Bab 7<br><span class="lbl wk">Mg 7</span> Uji kunci<br><span class="lbl wk">Mg 7</span> Graf<br><span class="lbl wk">Mg 7</span> Check-in |

</div>

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Setiap aktivitas menyebut indikator yang dilatihnya dan bagaimana. Hasilnya menjadi bahan laporan.

<div class="tw wide" style="--c1:1%;--ws1:nowrap;--c2:49.8%;--c3:1%;--ws3:nowrap;--c4:50.2%;" markdown="1">

| Minggu | Aktivitas | Jenis | Melatih |
|---|---|---|---|
| <span class="lbl wk">Mg 5</span> | Bab 5: Status proses dan kode STAT | <span class="lbl kind">Misi ebook</span> | <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan |
| <span class="lbl wk">Mg 5</span> | LK4: Proses dan thread aplikasi bisnis | <span class="lbl kind">Aktivitas kelas</span> | <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan |
| <span class="lbl wk">Mg 6</span> | Bab 6: Simulator penjadwalan: kasir vs laporan | <span class="lbl kind">Misi ebook</span> | <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan |
| <span class="lbl wk">Mg 6</span> | LK5: Hitung, simulator dan Linux | <span class="lbl kind">Aktivitas kelas</span> | <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan |
| <span class="lbl wk">Mg 6</span> | Uji race: Dua kasir, satu stok | <span class="lbl kind">Uji</span> | <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan |
| <span class="lbl wk">Mg 7</span> | Bab 7: Lost update, kunci dan deadlock | <span class="lbl kind">Misi ebook</span> | <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan |
| <span class="lbl wk">Mg 7</span> | Uji kunci: Race dengan penguncian | <span class="lbl kind">Uji</span> | <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan |
| <span class="lbl wk">Mg 7</span> | Graf: Graf alokasi sumber daya | <span class="lbl kind">Latihan</span> | <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan |
| <span class="lbl wk">Mg 7</span> | Check-in: Hitungan, eksperimen dan draf rekomendasi | <span class="lbl kind">Check-in</span> | <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan<br><span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan |

</div>

??? note "Minggu 5 · Bab 5: Status proses dan kode STAT"
    <span class="lbl wk">Mg 5</span> <span class="lbl kind">Misi ebook</span> Mengerti mengapa hanya satu proses yang berjalan per CPU dan apa arti R, S dan Z di `ps`.

    1. Gerakkan proses di simulator status proses: dispatch, minta I/O, interupsi timer, selesai.
    2. Selesaikan misi bab 5; jawaban dicek otomatis.

    **Bukti:** Kode selesai bab 5 (tidak dinilai).

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan: Membaca status proses adalah dasar memilah proses yang sibuk melayani pelanggan dari yang menunggu, langkah pertama analisis yang dinilai.

??? note "Minggu 5 · LK4: Proses dan thread aplikasi bisnis"
    <span class="lbl wk">Mg 5</span> <span class="lbl kind">Aktivitas kelas</span> Memetakan proses dan thread yang melayani aplikasi kasus.

    1. Di server kelas, lihat layanan DBMS dan web: `ps -eLf | grep -E 'mysql|mariadb|postgres|nginx|apache'` (kolom LWP dan NLWP = thread).
    2. Lihat hubungan induk-anak: `pstree -p`. Pantau thread aktif: `top -H` lalu tekan `q`.
    3. Kirim sinyal ke proses latihan milik Anda: `sleep 600 &`, lalu `kill -STOP`, `kill -CONT`, `kill -TERM` dan amati statusnya dengan `ps -o pid,stat,cmd`.
    4. Tentukan untuk kasus Anda: proses mana yang melayani pelanggan langsung dan mana yang bekerja di belakang layar.

    **Bukti:** Peta proses/thread aplikasi kasus + keluaran yang mendukung.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan: Memilah proses yang melayani pelanggan dari proses latar belakang adalah langkah pertama analisis beban kerja yang dinilai.

??? note "Minggu 6 · Bab 6: Simulator penjadwalan: kasir vs laporan"
    <span class="lbl wk">Mg 6</span> <span class="lbl kind">Misi ebook</span> Melihat efek FCFS, SJF, RR dan Priority pada waktu respons kasir sebelum menghitung sendiri.

    1. Jalankan keempat algoritme pada job mix contoh di simulator; perhatikan Gantt chart-nya.
    2. Selesaikan misi bab 6: angka waktu tunggu dan respons dicek otomatis.
    3. Ganti job mix dengan pekerjaan usaha kasus Anda dan cari kebijakan yang paling cepat untuk kasir.

    **Bukti:** Kode selesai bab 6; job mix kasus Anda dipakai di bagian 2 AFL-2.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan: Kesesuaian hitungan adalah bagian rubrik kriteria ini; misi yang dicek otomatis melatih ketelitian itu sebelum Anda menghitung job mix sendiri.

??? note "Minggu 6 · LK5: Hitung, simulator dan Linux"
    <span class="lbl wk">Mg 6</span> <span class="lbl kind">Aktivitas kelas</span> Membandingkan hasil hitungan, simulator dan eksperimen untuk job mix kasus.

    1. Susun job mix kasus Anda (4–5 pekerjaan), misalnya transaksi kasir, laporan harian, backup, sinkron stok: lama eksekusi, waktu datang, prioritas.
    2. Hitung waktu tunggu dan waktu respons rata-rata untuk FCFS, SJF, RR (quantum 2 dan 4) dan Priority dengan Gantt chart.
    3. Cocokkan FCFS, SJF dan RR dengan simulator OSTEP: `python3 scheduler.py -p RR -q 2 -l 3,8,2,6 -c` (semua job datang di waktu 0; sesuaikan hitungan Anda).
    4. Eksperimen Linux: jalankan `laporan.sh` (beban CPU) bersamaan dengan `transaksi.sh`, ukur dengan `time`. Ulangi dengan `nice -n 19 ./laporan.sh`. Catat 3 kali percobaan.
    5. Jelaskan setiap perbedaan antara hitungan, simulator dan Linux.

    **Bukti:** Tabel hitungan, keluaran simulator, tabel waktu eksperimen dengan dan tanpa `nice`.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan: Ini adalah analisis penjadwalan yang dinilai, dalam versi latihan: hitung, cocokkan, dan jelaskan perbedaannya (jenjang A).

??? note "Minggu 6 · Uji race: Dua kasir, satu stok"
    <span class="lbl wk">Mg 6</span> <span class="lbl kind">Uji</span> Membuktikan race condition pada data bersama.

    1. Jalankan `./kasir.sh 1000 & ./kasir.sh 1000 & wait` (skrip dosen: setiap kasir mengurangi stok 1 sebanyak 1000 kali).
    2. Bandingkan stok akhir dengan seharusnya (stok awal − 2000). Ulangi 5 kali.
    3. Jelaskan baris mana yang menjadi critical section dan mengapa hasilnya berbeda.

    **Bukti:** Tabel 5 percobaan + penjelasan penyebab.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan: Masalah dibuktikan dengan uji, bukan diasumsikan: syarat pertama jenjang B kriteria ini.

??? note "Minggu 7 · Bab 7: Lost update, kunci dan deadlock"
    <span class="lbl wk">Mg 7</span> <span class="lbl kind">Misi ebook</span> Membuat sendiri lost update dan deadlock, lalu mencegahnya.

    1. Atur urutan langkah dua kasir di simulator race sampai satu penjualan hilang, lalu ulangi dengan kunci.
    2. Buat deadlock di simulator graf alokasi, lalu cegah dengan aturan urutan penguncian.
    3. Selesaikan misi bab 7; jawaban dicek otomatis.

    **Bukti:** Kode selesai bab 7 (tidak dinilai).

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan: Anda membuktikan masalah lalu menguji pencegahannya: pola kajian yang dinilai di kriteria ini.

??? note "Minggu 7 · Uji kunci: Race dengan penguncian"
    <span class="lbl wk">Mg 7</span> <span class="lbl kind">Uji</span> Menguji solusi dan mengukur harganya.

    1. Jalankan versi dengan kunci: `./kasir-flock.sh 1000 & ./kasir-flock.sh 1000 & wait` (memakai `flock`).
    2. Bandingkan stok akhir dan lama eksekusi (`time`) dengan versi tanpa kunci.
    3. Tulis trade-off: data benar vs lebih lambat. Apa artinya bagi kasir di jam sibuk?

    **Bukti:** Tabel sebelum–sesudah (stok akhir dan waktu).

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan: Solusi diuji ulang dan trade-off dinyatakan dengan angka: inti kekritisan kajian.

??? note "Minggu 7 · Graf: Graf alokasi sumber daya"
    <span class="lbl wk">Mg 7</span> <span class="lbl kind">Latihan</span> Mengenali deadlock pada transaksi kasus.

    1. Gambar graf: transaksi A mengunci *stok* lalu menunggu *pesanan*; transaksi B mengunci *pesanan* lalu menunggu *stok*.
    2. Tunjukkan empat kondisi deadlock pada graf.
    3. Usulkan satu pencegahan (mis. urutan penguncian yang sama), gambar ulang grafnya, dan tulis kapan pencegahan itu tidak berlaku.

    **Bukti:** Dua graf + penjelasan.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan: Membandingkan sebelum–sesudah pencegahan dan menyatakan batasnya adalah jenjang A kriteria ini.

??? note "Minggu 7 · Check-in: Hitungan, eksperimen dan draf rekomendasi"
    <span class="lbl wk">Mg 7</span> <span class="lbl kind">Check-in</span> Mendapat umpan balik sebelum dinilai.

    1. Unggah hitungan, hasil eksperimen dan draf rekomendasi.
    2. Dosen memberi umpan balik tertulis memakai rubrik AFL-2.

    **Bukti:** Draf + catatan tindak lanjut.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan: Umpan balik pada hitungan dan eksperimen sebelum dinilai.
    - <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan: Umpan balik pada rekomendasi: apakah sudah ada data, trade-off dan dampak.


## Langkah pengerjaan tugas

1. **Peta proses dan thread** aplikasi kasus, dengan bukti LK4.
2. **Analisis penjadwalan.** Job mix kasus, hitungan lima kebijakan, kecocokan dengan simulator, dan hasil eksperimen `nice`. Jelaskan setiap perbedaan antara teori, simulator dan Linux.
3. **Konkurensi.** Hasil uji race tanpa dan dengan kunci, dengan angka sebelum–sesudah.
4. **Deadlock.** Graf alokasi kasus, kondisi yang terpenuhi, dan pencegahannya.
5. **Rekomendasi kebijakan beban kerja** bagi pemilik usaha: urutan dan jadwal pekerjaan, prioritas, penguncian data. Setiap rekomendasi diberi data, trade-off, dampak pada layanan, dan batasan (kapan tidak berlaku).
6. **Video** maks. 5 menit: masalah, data utama, rekomendasi.

## Isi laporan

<div class="tw" style="--c1:100.0%;--c2:1%;--ws2:nowrap;" markdown="1">

| Bagian | Halaman |
|---|---|
| 1. Peta proses dan thread | 0,5 |
| 2. Analisis penjadwalan (hitung, simulator, Linux) | 2 |
| 3. Uji race dan analisis deadlock | 1,5 |
| 4. Rekomendasi kebijakan dan dampaknya | 1,5 |
| 5. Sumber | 0,5 |
| Lampiran penggunaan AI dan hasil pendeteksi AI | – |

</div>

## Yang dikumpulkan

- Laporan PDF maks. 6 halaman (tanpa lampiran)
- Tautan video maks. 5 menit
- Catatan tindak lanjut check-in (maks. 1 halaman)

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

### <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis penjadwalan · 50%

Mengukur indikator <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Ketajaman analisis. Ketepatan analisis proses, thread dan penjadwalan CPU pada beban kerja bisnis kasus (metrik waktu tunggu dan waktu respons, kesesuaian hitungan, simulator dan eksperimen).

<div class="tw" style="--c1:1%;--ws1:nowrap;--c2:100.0%;" markdown="1">

| Nilai | Deskripsi |
|---|---|
| <span class="lbl band D">D</span> 45–54,99 | Perhitungan sebagian besar salah atau tidak memakai job mix kasus. |
| <span class="lbl band C">C</span> 55–69,99 | Perhitungan benar untuk sebagian algoritma, atau tidak dicocokkan dengan simulator/eksperimen. |
| <span class="lbl band B">B</span> **70–84,99 (mastery)** | **Perhitungan semua algoritma benar, cocok dengan simulator, dan eksperimen Linux ditafsirkan dengan benar.** |
| <span class="lbl band A">A</span> 85–100 | Seperti B, ditambah perbedaan antara teori, simulator dan Linux dijelaskan penyebabnya. |

</div>

### <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian konkurensi dan kebijakan · 50%

Mengukur indikator <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kekritisan kajian. Kedalaman telaah kritis konkurensi, deadlock dan rekomendasi kebijakan beban kerja bagi organisasi (bukti uji, trade-off, dampak pada layanan).

<div class="tw" style="--c1:1%;--ws1:nowrap;--c2:100.0%;" markdown="1">

| Nilai | Deskripsi |
|---|---|
| <span class="lbl band D">D</span> 45–54,99 | Race condition atau risiko deadlock tidak dikenali pada kasus; rekomendasi tidak ada. |
| <span class="lbl band C">C</span> 55–69,99 | Masalah dikenali, tetapi rekomendasi tidak didukung data atau tidak membahas trade-off. |
| <span class="lbl band B">B</span> **70–84,99 (mastery)** | **Masalah dibuktikan dengan uji, solusi diuji ulang, dan rekomendasi didukung data dengan trade-off dan dampaknya pada layanan.** |
| <span class="lbl band A">A</span> 85–100 | Seperti B, ditambah alternatif dibandingkan dan batasan rekomendasi (kapan tidak berlaku) dinyatakan. |

</div>

## Cek sebelum mengumpulkan

- [ ] Hitungan cocok dengan simulator; jika tidak, penyebabnya dijelaskan.
- [ ] Eksperimen diulang dan angkanya dilaporkan.
- [ ] Race condition dibuktikan, solusi diuji ulang.
- [ ] Setiap rekomendasi punya data, trade-off dan dampak pada layanan.
- [ ] Umpan balik check-in sudah ditindaklanjuti.
- [ ] Lampiran AI ada dan hasil pendeteksi AI ≤ 30%.
