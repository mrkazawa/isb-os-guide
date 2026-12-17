# AFL-3 · Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data

<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span> <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen memori dan sistem berkas (memori virtual, kapasitas, organisasi dan proteksi data) pada sistem informasi kasus bisnisnya dengan alat pemantauan Linux dan sumber terverifikasi, hingga menghasilkan rekomendasi kapasitas dan hak akses yang teruji.">CPMK-1.3</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> <span class="lbl ai a2" title="AI-Assisted Idea Generation and Structuring">AI-2</span>

- **Sub-CPMK:** <span class="lbl sub" title="Mahasiswa mampu menganalisis manajemen memori dan sistem berkas (memori virtual, kapasitas, organisasi dan proteksi data) pada sistem informasi kasus bisnisnya dengan alat pemantauan Linux dan sumber terverifikasi, hingga menghasilkan rekomendasi kapasitas dan hak akses yang teruji.">CPMK-1.3</span> <span class="lbl bloom b4">C4 Menganalisis</span> Mahasiswa mampu menganalisis manajemen memori dan sistem berkas (memori virtual, kapasitas, organisasi dan proteksi data) pada sistem informasi kasus bisnisnya dengan alat pemantauan Linux dan sumber terverifikasi, hingga menghasilkan rekomendasi kapasitas dan hak akses yang teruji.
- **Bobot:** 25% nilai akhir
- **Indikator CPL yang dinilai:** <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> 40% <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> 40% <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> 20%
- **Lama pengerjaan:** Minggu 9–12 · check-in minggu 11 · dikumpulkan minggu 12
- **Bentuk:** Individu, berbasis kasus
- **Level AI:** <span class="lbl ai a2" title="AI-Assisted Idea Generation and Structuring">AI-2</span> AI-Assisted Idea Generation and Structuring
- **Luaran (CEdX):** Presentasi (ppt, poster, dll.); Laporan hasil analisis dan usulan (swot, dll.)

## Situasi

Usaha Anda akan menambah cabang. Pemilik usaha bertanya: berapa RAM dan disk yang dibutuhkan server tahun depan, apakah data aman jika disk rusak, dan apakah setiap staf hanya bisa membuka data yang menjadi haknya.

Pertanyaan yang harus Anda jawab:

- Berapa memori yang dipakai aplikasi saya saat sibuk, dan kapan mulai kekurangan?
- Berapa kapasitas penyimpanan yang dibutuhkan dalam satu tahun?
- Apakah data bisa dipulihkan dari backup?
- Siapa bisa membuka apa? Adakah akses berlebih?

## Materi ebook untuk tugas ini

Setiap bab berisi simulator dan misi yang dikerjakan di kelas. Angka dan bukti dari bab dan aktivitas kelasnya dipakai langsung di laporan.

- [Bab 9 · RAM, swap, dan kenapa server tiba-tiba lambat](../materi/mg-09.md) <span class="lbl wk">Mg 9</span> <span class="lbl mode-l">Luring</span>
- [Bab 10 · Berapa RAM dan disk yang dibutuhkan tahun depan?](../materi/mg-10.md) <span class="lbl wk">Mg 10</span> <span class="lbl mode-d">Daring</span>
- [Bab 11 · Siapa boleh membuka apa: hak akses per peran](../materi/mg-11.md) <span class="lbl wk">Mg 11</span> <span class="lbl mode-l">Luring</span>
- [Bab 12 · Uji silang hak akses dan presentasi AFL-3](../materi/mg-12.md) <span class="lbl wk">Mg 12</span> <span class="lbl mode-l">Luring</span>

## Keterkaitan dengan indikator CPL

Tugas ini menilai 3 indikator CPL. Diagram di bawah menunjukkan aktivitas mana melatih kriteria mana, dan kriteria itu mengukur indikator apa. Tabel sesudahnya menjelaskan alasannya dan di mana buktinya dinilai.

<figure class="viz-fig"><svg class="viz" viewBox="0 0 1000 494" role="img" aria-label="Aktivitas minggu belajar → kriteria rubrik AFL-3, masing-masing dengan indikator CPL yang diukurnya. Setiap pita adalah satu tautan aktivitas–kriteria; arahkan kursor ke pita untuk membaca alasannya. Tinggi kriteria = jumlah aktivitas yang melatihnya." xmlns="http://www.w3.org/2000/svg"><path class="lk c3" d="M282.0,4.0 C485.0,4.0 485.0,40.0 688.0,40.0 L688.0,70.0 C485.0,70.0 485.0,34.0 282.0,34.0 Z"><title>Bab 9 → Analisis kapasitas: Konsep paging dan swap dipakai untuk menafsirkan kolom `si`/`so` di LK6; tafsiran itu dinilai di kriteria ini.</title></path><path class="lk c3" d="M282.0,46.0 C485.0,46.0 485.0,70.0 688.0,70.0 L688.0,100.0 C485.0,100.0 485.0,76.0 282.0,76.0 Z"><title>LK6 → Analisis kapasitas: Data pemantauan dan tafsirannya adalah bahan langsung analisis memori yang dinilai.</title></path><path class="lk c9" d="M282.0,88.0 C485.0,88.0 485.0,364.0 688.0,364.0 L688.0,394.0 C485.0,394.0 485.0,118.0 282.0,118.0 Z"><title>Cek AI → Literasi digital: Ini persis perilaku yang dinilai di kriteria ini: jawaban AI diuji dengan man page dan hasil perintah, lalu dicatat.</title></path><path class="lk c3" d="M282.0,130.0 C485.0,130.0 485.0,100.0 688.0,100.0 L688.0,130.0 C485.0,130.0 485.0,160.0 282.0,160.0 Z"><title>Simulasi → Analisis kapasitas: Simulasi penggantian halaman disebut langsung dalam kriteria ini.</title></path><path class="lk c3" d="M282.0,172.0 C485.0,172.0 485.0,130.0 688.0,130.0 L688.0,160.0 C485.0,160.0 485.0,202.0 282.0,202.0 Z"><title>Bab 10 → Analisis kapasitas: Simulasi penggantian halaman dan perkiraan kapasitas adalah isi kriteria ini.</title></path><path class="lk c3" d="M282.0,214.0 C485.0,214.0 485.0,160.0 688.0,160.0 L688.0,190.0 C485.0,190.0 485.0,244.0 282.0,244.0 Z"><title>LK7 → Analisis kapasitas: Perkiraan kebutuhan penyimpanan 1 tahun ditarik dari data Anda.</title></path><path class="lk c3" d="M282.0,244.0 C485.0,244.0 485.0,232.0 688.0,232.0 L688.0,262.0 C485.0,262.0 485.0,274.0 282.0,274.0 Z"><title>LK7 → Kajian proteksi data: Backup diuji dengan pemulihan nyata, bukan diasumsikan berhasil.</title></path><path class="lk c9" d="M282.0,274.0 C485.0,274.0 485.0,394.0 688.0,394.0 L688.0,424.0 C485.0,424.0 485.0,304.0 282.0,304.0 Z"><title>LK7 → Literasi digital: Setiap opsi perintah dirujuk ke sumber resmi.</title></path><path class="lk c3" d="M282.0,316.0 C485.0,316.0 485.0,262.0 688.0,262.0 L688.0,292.0 C485.0,292.0 485.0,346.0 282.0,346.0 Z"><title>Bab 11 → Kajian proteksi data: Uji positif dan negatif sebelum dan sesudah perbaikan adalah pola kajian yang dinilai di kriteria ini.</title></path><path class="lk c3" d="M282.0,358.0 C485.0,358.0 485.0,292.0 688.0,292.0 L688.0,322.0 C485.0,322.0 485.0,388.0 282.0,388.0 Z"><title>LK8 → Kajian proteksi data: Akses berlebih ditemukan, diuji positif dan negatif, diperbaiki dan diuji ulang: jenjang B kriteria ini.</title></path><path class="lk c3" d="M282.0,400.0 C485.0,400.0 485.0,190.0 688.0,190.0 L688.0,220.0 C485.0,220.0 485.0,430.0 282.0,430.0 Z"><title>Check-in → Analisis kapasitas: Umpan balik pada kesimpulan kapasitas.</title></path><path class="lk c3" d="M282.0,430.0 C485.0,430.0 485.0,322.0 688.0,322.0 L688.0,352.0 C485.0,352.0 485.0,460.0 282.0,460.0 Z"><title>Check-in → Kajian proteksi data: Umpan balik pada temuan dan uji hak akses.</title></path><path class="lk c9" d="M282.0,460.0 C485.0,460.0 485.0,424.0 688.0,424.0 L688.0,454.0 C485.0,454.0 485.0,490.0 282.0,490.0 Z"><title>Check-in → Literasi digital: Umpan balik pada sumber dan log verifikasi AI.</title></path><rect class="nd neut" x="270.0" y="4.0" width="12" height="30.0" rx="3"><title>Paging, page fault dan membaca free/vmstat: Mengerti dari mana swap dan page fault muncul, lalu membacanya di keluaran perintah.</title></rect><text class="tl" x="262.0" y="17.0" text-anchor="end">Mg 9 · Bab 9</text><text class="ts" x="262.0" y="31.0" text-anchor="end">Paging, page fault dan membaca free/v…</text><rect class="nd neut" x="270.0" y="46.0" width="12" height="30.0" rx="3"><title>Memori saat aplikasi diberi beban: Membaca pemakaian memori dan tanda kekurangan memori.</title></rect><text class="tl" x="262.0" y="59.0" text-anchor="end">Mg 9 · LK6</text><text class="ts" x="262.0" y="73.0" text-anchor="end">Memori saat aplikasi diberi beban</text><rect class="nd neut" x="270.0" y="88.0" width="12" height="30.0" rx="3"><title>Menguji jawaban AI tentang memori: Membiasakan memeriksa jawaban AI dengan sumber resmi dan hasil perintah.</title></rect><text class="tl" x="262.0" y="101.0" text-anchor="end">Mg 9 · Cek AI</text><text class="ts" x="262.0" y="115.0" text-anchor="end">Menguji jawaban AI tentang memori</text><rect class="nd neut" x="270.0" y="130.0" width="12" height="30.0" rx="3"><title>Penggantian halaman FIFO dan LRU: Memperkirakan dampak jumlah frame (RAM) pada page fault.</title></rect><text class="tl" x="262.0" y="143.0" text-anchor="end">Mg 10 · Simulasi</text><text class="ts" x="262.0" y="157.0" text-anchor="end">Penggantian halaman FIFO dan LRU</text><rect class="nd neut" x="270.0" y="172.0" width="12" height="30.0" rx="3"><title>Penggantian halaman dan kapasitas 12 bulan: Melihat efek jumlah frame pada page fault dan menghitung kebutuhan disk setahun.</title></rect><text class="tl" x="262.0" y="185.0" text-anchor="end">Mg 10 · Bab 10</text><text class="ts" x="262.0" y="199.0" text-anchor="end">Penggantian halaman dan kapasitas 12…</text><rect class="nd neut" x="270.0" y="214.0" width="12" height="90.0" rx="3"><title>Penyimpanan, backup dan pemulihan: Mengukur kapasitas dan menguji backup.</title></rect><text class="tl" x="262.0" y="257.0" text-anchor="end">Mg 10 · LK7</text><text class="ts" x="262.0" y="271.0" text-anchor="end">Penyimpanan, backup dan pemulihan</text><rect class="nd neut" x="270.0" y="316.0" width="12" height="30.0" rx="3"><title>Memperbaiki izin sampai semua uji lolos: Berlatih membaca rwx dan menerapkan least privilege tanpa takut merusak server.</title></rect><text class="tl" x="262.0" y="329.0" text-anchor="end">Mg 11 · Bab 11</text><text class="ts" x="262.0" y="343.0" text-anchor="end">Memperbaiki izin sampai semua uji lol…</text><rect class="nd neut" x="270.0" y="358.0" width="12" height="30.0" rx="3"><title>Hak akses per peran organisasi: Memetakan peran usaha ke pengguna, grup dan izin, lalu menemukan akses berlebih.</title></rect><text class="tl" x="262.0" y="371.0" text-anchor="end">Mg 11 · LK8</text><text class="ts" x="262.0" y="385.0" text-anchor="end">Hak akses per peran organisasi</text><rect class="nd neut" x="270.0" y="400.0" width="12" height="90.0" rx="3"><title>Analisis kapasitas dan temuan hak akses: Mendapat umpan balik sebelum dinilai.</title></rect><text class="tl" x="262.0" y="443.0" text-anchor="end">Mg 11 · Check-in</text><text class="ts" x="262.0" y="457.0" text-anchor="end">Analisis kapasitas dan temuan hak aks…</text><rect class="nd c3" x="688.0" y="40.0" width="12" height="180.0" rx="3"><title>Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)</title></rect><text class="tl" x="708.0" y="128.0" text-anchor="start">CPL-3.2 · Analisis kapasitas</text><text class="ts" x="708.0" y="142.0" text-anchor="start">40% tugas · Ketajaman analisis</text><rect class="nd c3" x="688.0" y="232.0" width="12" height="120.0" rx="3"><title>Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)</title></rect><text class="tl" x="708.0" y="290.0" text-anchor="start">CPL-3.3 · Kajian proteksi data</text><text class="ts" x="708.0" y="304.0" text-anchor="start">40% tugas · Kekritisan kajian</text><rect class="nd c9" x="688.0" y="364.0" width="12" height="90.0" rx="3"><title>Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)</title></rect><text class="tl" x="708.0" y="407.0" text-anchor="start">CPL-9.1 · Literasi digital</text><text class="ts" x="708.0" y="421.0" text-anchor="start">20% tugas · Belajar sepanjang hayat</text></svg><figcaption>Aktivitas minggu belajar → kriteria rubrik AFL-3, masing-masing dengan indikator CPL yang diukurnya. Setiap pita adalah satu tautan aktivitas–kriteria; arahkan kursor ke pita untuk membaca alasannya. Tinggi kriteria = jumlah aktivitas yang melatihnya.</figcaption></figure>

<div class="tw wide" style="--c1:10.2%;--c2:35.8%;--c3:30.3%;--c4:23.7%;--c5:1%;--ws5:nowrap;" markdown="1">

| Indikator CPL | Kriteria (bobot) | Mengapa kriteria ini mengukur indikator | Bukti yang dinilai | Dilatih di |
|---|---|---|---|---|
| <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span><br>Ketajaman analisis | **Analisis kapasitas** (40%)<br>Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus) | Ketajaman analisis berarti menarik kebutuhan kapasitas dari data pemantauan dan simulasi usaha Anda sendiri, bukan dari angka umum. | Bagian 1–2 laporan: data `free`/`vmstat`/`df`, tabel page fault, perkiraan kebutuhan 1 tahun. | <span class="lbl wk">Mg 9</span> Bab 9<br><span class="lbl wk">Mg 9</span> LK6<br><span class="lbl wk">Mg 10</span> Simulasi<br><span class="lbl wk">Mg 10</span> Bab 10<br><span class="lbl wk">Mg 10</span> LK7<br><span class="lbl wk">Mg 11</span> Check-in |
| <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span><br>Kekritisan kajian | **Kajian proteksi data** (40%)<br>Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege) | Kekritisan kajian berarti menguji hak akses dan backup, bukan hanya mengklaimnya, lalu mengkritisi risiko yang masih tersisa. | Bagian 2–3 laporan: bukti pemulihan backup, matriks peran, uji positif/negatif sebelum–sesudah, hasil uji silang, risiko sisa. | <span class="lbl wk">Mg 10</span> LK7<br><span class="lbl wk">Mg 11</span> Bab 11<br><span class="lbl wk">Mg 11</span> LK8<br><span class="lbl wk">Mg 11</span> Check-in |
| <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span><br>Ketrampilan belajar sepanjang hayat | **Literasi digital** (20%)<br>Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi) | Literasi digital (bagian indikator 9.1) adalah kemampuan memeriksa sumber dan jawaban AI dengan sumber resmi dan hasil perintah, lalu mencatatnya. | Bagian 5 laporan: daftar sumber terverifikasi dan log verifikasi jawaban AI. | <span class="lbl wk">Mg 9</span> Cek AI<br><span class="lbl wk">Mg 10</span> LK7<br><span class="lbl wk">Mg 11</span> Check-in |

</div>

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Setiap aktivitas menyebut indikator yang dilatihnya dan bagaimana. Hasilnya menjadi bahan laporan.

<div class="tw wide" style="--c1:1%;--ws1:nowrap;--c2:53.4%;--c3:1%;--ws3:nowrap;--c4:46.6%;" markdown="1">

| Minggu | Aktivitas | Jenis | Melatih |
|---|---|---|---|
| <span class="lbl wk">Mg 9</span> | Bab 9: Paging, page fault dan membaca free/vmstat | <span class="lbl kind">Misi ebook</span> | <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas |
| <span class="lbl wk">Mg 9</span> | LK6: Memori saat aplikasi diberi beban | <span class="lbl kind">Aktivitas kelas</span> | <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas |
| <span class="lbl wk">Mg 9</span> | Cek AI: Menguji jawaban AI tentang memori | <span class="lbl kind">Latihan literasi</span> | <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Literasi digital |
| <span class="lbl wk">Mg 10</span> | Simulasi: Penggantian halaman FIFO dan LRU | <span class="lbl kind">Latihan</span> | <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas |
| <span class="lbl wk">Mg 10</span> | Bab 10: Penggantian halaman dan kapasitas 12 bulan | <span class="lbl kind">Misi ebook</span> | <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas |
| <span class="lbl wk">Mg 10</span> | LK7: Penyimpanan, backup dan pemulihan | <span class="lbl kind">Aktivitas kelas</span> | <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas<br><span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian proteksi data<br><span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Literasi digital |
| <span class="lbl wk">Mg 11</span> | Bab 11: Memperbaiki izin sampai semua uji lolos | <span class="lbl kind">Misi ebook</span> | <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian proteksi data |
| <span class="lbl wk">Mg 11</span> | LK8: Hak akses per peran organisasi | <span class="lbl kind">Aktivitas kelas</span> | <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian proteksi data |
| <span class="lbl wk">Mg 11</span> | Check-in: Analisis kapasitas dan temuan hak akses | <span class="lbl kind">Check-in</span> | <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas<br><span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian proteksi data<br><span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Literasi digital |
| <span class="lbl wk">Mg 12</span> | Uji silang: Rekan menguji hak akses Anda | <span class="lbl kind">Bagian asesmen</span> | bagian asesmen |

</div>

??? note "Minggu 9 · Bab 9: Paging, page fault dan membaca free/vmstat"
    <span class="lbl wk">Mg 9</span> <span class="lbl kind">Misi ebook</span> Mengerti dari mana swap dan page fault muncul, lalu membacanya di keluaran perintah.

    1. Terjemahkan alamat di simulator paging sampai terjadi page fault dan segmentation fault.
    2. Buka penjelasan setiap kolom `free -m` dan `vmstat` di pembaca keluaran.
    3. Selesaikan misi bab 9; jawaban dicek otomatis.

    **Bukti:** Kode selesai bab 9 (tidak dinilai).

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas: Konsep paging dan swap dipakai untuk menafsirkan kolom `si`/`so` di LK6; tafsiran itu dinilai di kriteria ini.

??? note "Minggu 9 · LK6: Memori saat aplikasi diberi beban"
    <span class="lbl wk">Mg 9</span> <span class="lbl kind">Aktivitas kelas</span> Membaca pemakaian memori dan tanda kekurangan memori.

    1. Catat kondisi awal: `free -h`, `vmstat 1 5`, `grep -E 'MemTotal|MemAvailable|SwapTotal' /proc/meminfo`.
    2. Jalankan `beban-memori.sh` (skrip dosen) dan ulangi pengamatan. Perhatikan kolom `si`/`so` di `vmstat`.
    3. Lihat proses terbesar: `ps -eo pid,rss,cmd --sort=-rss | head`.

    **Bukti:** Tabel sebelum–sesudah beban + tafsiran.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas: Data pemantauan dan tafsirannya adalah bahan langsung analisis memori yang dinilai.

??? note "Minggu 9 · Cek AI: Menguji jawaban AI tentang memori"
    <span class="lbl wk">Mg 9</span> <span class="lbl kind">Latihan literasi</span> Membiasakan memeriksa jawaban AI dengan sumber resmi dan hasil perintah.

    1. Tanyakan ke AI: "Apa arti kolom available pada perintah free di Linux?"
    2. Bandingkan jawabannya dengan `man free` dan keluaran `free -h` di server.
    3. Catat di log: jawaban AI, sumber pembanding, benar/salah/kurang tepat, dan apa yang Anda pakai.

    **Bukti:** Satu entri log verifikasi AI.

    **Indikator yang dilatih:**

    - <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Literasi digital: Ini persis perilaku yang dinilai di kriteria ini: jawaban AI diuji dengan man page dan hasil perintah, lalu dicatat.

??? note "Minggu 10 · Simulasi: Penggantian halaman FIFO dan LRU"
    <span class="lbl wk">Mg 10</span> <span class="lbl kind">Latihan</span> Memperkirakan dampak jumlah frame (RAM) pada page fault.

    1. Susun reference string dari pola akses aplikasi kasus (atau pakai yang diberikan dosen).
    2. Hitung page fault FIFO dan LRU dengan 3, 4 dan 5 frame secara manual.
    3. Cocokkan dengan simulator OSTEP: `python3 paging-policy.py -p LRU -a 1,2,3,4,1,2,5 -C 3 -c`.
    4. Tulis: berapa frame yang cukup, dan apa artinya bagi kebutuhan RAM kasus.

    **Bukti:** Tabel page fault + keluaran simulator + kesimpulan.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas: Simulasi penggantian halaman disebut langsung dalam kriteria ini.

??? note "Minggu 10 · Bab 10: Penggantian halaman dan kapasitas 12 bulan"
    <span class="lbl wk">Mg 10</span> <span class="lbl kind">Misi ebook</span> Melihat efek jumlah frame pada page fault dan menghitung kebutuhan disk setahun.

    1. Bandingkan FIFO, LRU dan OPT di simulator; temukan anomali Belady.
    2. Isi kalkulator kapasitas dengan angka usaha kasus Anda.
    3. Selesaikan misi bab 10; jawaban dicek otomatis.

    **Bukti:** Kode selesai bab 10; angka kalkulator dipakai di bagian 2 AFL-3.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas: Simulasi penggantian halaman dan perkiraan kapasitas adalah isi kriteria ini.

??? note "Minggu 10 · LK7: Penyimpanan, backup dan pemulihan"
    <span class="lbl wk">Mg 10</span> <span class="lbl kind">Aktivitas kelas</span> Mengukur kapasitas dan menguji backup.

    1. Ukur: `df -h` dan `du -sh /srv/kasus/*` (folder data kasus Anda).
    2. Perkirakan pertumbuhan: ukuran data per bulan × 12 + ruang cadangan.
    3. Backup: `tar -czf backup-$(date +%F).tar.gz -C /srv/kasus data`.
    4. Pulihkan ke folder lain dan bandingkan: `mkdir -p ~/pulih && tar -xzf backup-*.tar.gz -C ~/pulih && diff -r /srv/kasus/data ~/pulih/data`.
    5. Catat sumber resmi untuk setiap opsi perintah yang Anda pakai (`man tar`, `man df`).

    **Bukti:** Tabel kapasitas, perkiraan 1 tahun, bukti backup dan pemulihan berhasil, daftar sumber.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas: Perkiraan kebutuhan penyimpanan 1 tahun ditarik dari data Anda.
    - <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian proteksi data: Backup diuji dengan pemulihan nyata, bukan diasumsikan berhasil.
    - <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Literasi digital: Setiap opsi perintah dirujuk ke sumber resmi.

??? note "Minggu 11 · Bab 11: Memperbaiki izin sampai semua uji lolos"
    <span class="lbl wk">Mg 11</span> <span class="lbl kind">Misi ebook</span> Berlatih membaca rwx dan menerapkan least privilege tanpa takut merusak server.

    1. Uji akses beberapa staf di simulator hak akses.
    2. Ubah pemilik, grup dan izin sampai sembilan uji wajib lolos.
    3. Selesaikan misi bab 11; jawaban dicek otomatis.

    **Bukti:** Kode selesai bab 11 (tidak dinilai).

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian proteksi data: Uji positif dan negatif sebelum dan sesudah perbaikan adalah pola kajian yang dinilai di kriteria ini.

??? note "Minggu 11 · LK8: Hak akses per peran organisasi"
    <span class="lbl wk">Mg 11</span> <span class="lbl kind">Aktivitas kelas</span> Memetakan peran usaha ke pengguna, grup dan izin, lalu menemukan akses berlebih.

    1. Buat matriks peran × data: pemilik, kasir, gudang, akuntan × data penjualan, stok, keuangan (baca/tulis/tidak).
    2. Di VM Anda, buat grup dan pengguna sesuai peran: `sudo groupadd kasir`, `sudo useradd -m -G kasir ani`.
    3. Periksa izin data yang ada: `ls -l /srv/kasus/data`, `getfacl` bila perlu. Tandai akses yang melebihi matriks.
    4. Uji positif dan negatif: `sudo -u ani cat /srv/kasus/data/keuangan.csv` harus ditolak, `sudo -u ani cat .../penjualan.csv` harus berhasil.
    5. Perbaiki dengan `chown`, `chgrp`, `chmod` (least privilege), lalu uji ulang.

    **Bukti:** Matriks, daftar temuan, hasil uji positif/negatif sebelum dan sesudah perbaikan.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian proteksi data: Akses berlebih ditemukan, diuji positif dan negatif, diperbaiki dan diuji ulang: jenjang B kriteria ini.

??? note "Minggu 11 · Check-in: Analisis kapasitas dan temuan hak akses"
    <span class="lbl wk">Mg 11</span> <span class="lbl kind">Check-in</span> Mendapat umpan balik sebelum dinilai.

    1. Unggah analisis kapasitas, temuan hak akses dan log verifikasi.
    2. Dosen memberi umpan balik tertulis memakai rubrik AFL-3.

    **Bukti:** Draf + catatan tindak lanjut.

    **Indikator yang dilatih:**

    - <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas: Umpan balik pada kesimpulan kapasitas.
    - <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian proteksi data: Umpan balik pada temuan dan uji hak akses.
    - <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Literasi digital: Umpan balik pada sumber dan log verifikasi AI.

??? note "Minggu 12 · Uji silang: Rekan menguji hak akses Anda"
    <span class="lbl wk">Mg 12</span> <span class="lbl kind">Bagian asesmen</span> Membuktikan rekomendasi least privilege benar-benar bekerja.

    1. Tukar skenario dengan rekan: rekan mencoba membuka data yang seharusnya ditolak.
    2. Catat celah yang ditemukan rekan dan perbaikannya.

    **Bukti:** Catatan uji silang (masuk laporan, dinilai di kriteria Kajian proteksi data).

    **Indikator yang dilatih:**

    - Bagian dari asesmen minggu 12, tidak dihitung sebagai latihan.


## Langkah pengerjaan tugas

1. **Memori.** Data pemantauan LK6 dan simulasi FIFO/LRU. Simpulkan kebutuhan RAM kasus dan tanda kekurangannya.
2. **Penyimpanan.** Ukuran data sekarang, pertumbuhan, dan kebutuhan 1 tahun (LK7).
3. **Organisasi data dan backup.** Struktur folder data kasus, cara backup, dan bukti pemulihan berhasil.
4. **Hak akses.** Matriks peran, temuan akses berlebih, uji positif dan negatif sebelum–sesudah, hasil uji silang.
5. **Rekomendasi** kapasitas dan hak akses bagi usaha, termasuk risiko sisa (mis. akun bersama, backup di disk yang sama) dan biayanya.
6. **Sumber terverifikasi** dan log verifikasi jawaban AI.
7. **Video** maks. 5 menit.

## Isi laporan

<div class="tw" style="--c1:100.0%;--c2:1%;--ws2:nowrap;" markdown="1">

| Bagian | Halaman |
|---|---|
| 1. Analisis memori | 1,5 |
| 2. Analisis penyimpanan, organisasi data dan backup | 1,5 |
| 3. Analisis hak akses dan uji | 1,5 |
| 4. Rekomendasi | 1 |
| 5. Sumber dan log verifikasi AI | 0,5 |
| Lampiran penggunaan AI dan hasil pendeteksi AI | – |

</div>

## Yang dikumpulkan

- Laporan PDF maks. 6 halaman (tanpa lampiran)
- Tautan video maks. 5 menit
- Log verifikasi AI dan catatan tindak lanjut check-in

## Penggunaan AI

<span class="lbl ai a2" title="AI-Assisted Idea Generation and Structuring">AI-2</span> **AI-Assisted Idea Generation and Structuring.** AI boleh untuk curah gagasan, kerangka dan mencari sumber. Teks atau konten buatan AI tidak boleh masuk ke hasil akhir.

Tugas ini juga menilai literasi digital (9.1): cara Anda memeriksa jawaban AI adalah bagian yang dinilai, jadi setiap pemakaian AI harus tercatat beserta verifikasinya.

**Boleh:**

- Bertanya ke AI untuk memahami konsep atau mencari sumber, lalu memverifikasinya.
- Menyusun kerangka laporan.

**Tidak boleh:**

- Memasukkan teks atau tabel buatan AI ke laporan.
- Memakai jawaban AI tanpa memverifikasinya dengan sumber resmi atau hasil perintah.
- Memakai AI untuk merapikan bahasa (level 3, tidak diizinkan di tugas ini).

**Wajib** (Pedoman Gen AI UC, [rincian](../ai.md)):

- Cantumkan **lampiran penggunaan AI** di akhir laporan: alat, tujuan, perintah (prompt) utama, bagian yang terpengaruh, dan cara Anda memverifikasi hasilnya. Tulis "Tidak memakai AI" bila tidak memakai.
- Periksa laporan dengan pendeteksi AI (mis. ZeroGPT) sebelum mengumpulkan, dan lampirkan tangkapan layar hasilnya.
- Konten teks hasil AI **maksimal 30%**. Di atas 30% laporan ditolak. Laporan yang ditolak boleh direvisi dalam tenggang waktu dari dosen dan tetap dinilai penuh dengan rubrik. Revisi yang terlambat dikenai sanksi keterlambatan.
- Video harus memakai suara dan rekaman layar Anda sendiri. Suara, wajah atau avatar buatan AI tidak diterima.
- Keluaran perintah, angka dan bukti harus berasal dari perintah yang benar-benar Anda jalankan. Data buatan AI dianggap pemalsuan.

## Rubrik penilaian

Mastery = <span class="lbl band B">B</span> (nilai 70). Bobot di bawah adalah bobot kriteria dalam tugas ini.

### <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Analisis kapasitas · 40%

Mengukur indikator <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Ketajaman analisis. Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus).

<div class="tw" style="--c1:1%;--ws1:nowrap;--c2:100.0%;" markdown="1">

| Nilai | Deskripsi |
|---|---|
| <span class="lbl band D">D</span> 45–54,99 | Analisis sebagian besar salah atau tidak memakai data kasus. |
| <span class="lbl band C">C</span> 55–69,99 | Sebagian analisis benar, atau keluaran alat tidak ditafsirkan dengan benar. |
| <span class="lbl band B">B</span> **70–84,99 (mastery)** | **Simulasi dan tafsiran keluaran alat benar, dan kebutuhan kapasitas kasus disimpulkan dari data.** |
| <span class="lbl band A">A</span> 85–100 | Seperti B, ditambah dampak kekurangan kapasitas pada layanan bisnis dianalisis beserta pilihan biayanya. |

</div>

### <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kajian proteksi data · 40%

Mengukur indikator <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kekritisan kajian. Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege).

<div class="tw" style="--c1:1%;--ws1:nowrap;--c2:100.0%;" markdown="1">

| Nilai | Deskripsi |
|---|---|
| <span class="lbl band D">D</span> 45–54,99 | Hak akses tidak dianalisis atau akses berlebih tidak dikenali. |
| <span class="lbl band C">C</span> 55–69,99 | Akses berlebih dikenali, tetapi tidak diuji atau rekomendasinya tidak lengkap untuk semua peran. |
| <span class="lbl band B">B</span> **70–84,99 (mastery)** | **Hak akses semua peran dianalisis dan diuji positif dan negatif, dan rekomendasi least privilege terbukti benar.** |
| <span class="lbl band A">A</span> 85–100 | Seperti B, ditambah risiko sisa (mis. backup, akun bersama) dikritisi beserta usulan perbaikannya. |

</div>

### <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Literasi digital · 20%

Mengukur indikator <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Ketrampilan belajar sepanjang hayat. Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi).

<div class="tw" style="--c1:1%;--ws1:nowrap;--c2:100.0%;" markdown="1">

| Nilai | Deskripsi |
|---|---|
| <span class="lbl band D">D</span> 45–54,99 | Tidak ada sumber, atau jawaban AI dipakai tanpa verifikasi. |
| <span class="lbl band C">C</span> 55–69,99 | Sumber dicantumkan, tetapi verifikasi jawaban AI atau sitasi tidak konsisten. |
| <span class="lbl band B">B</span> **70–84,99 (mastery)** | **Setiap klaim teknis bersumber terverifikasi; jawaban AI yang dipakai dicatat dan diuji di sistem.** |
| <span class="lbl band A">A</span> 85–100 | Seperti B, ditambah contoh jawaban AI/online yang keliru beserta cara menemukannya. |

</div>

## Cek sebelum mengumpulkan

- [ ] Kesimpulan kapasitas diambil dari data Anda, bukan perkiraan umum.
- [ ] Pemulihan backup benar-benar diuji.
- [ ] Semua peran diuji positif dan negatif.
- [ ] Setiap klaim teknis punya sumber terverifikasi.
- [ ] Umpan balik check-in dan uji silang sudah ditindaklanjuti.
- [ ] Lampiran AI ada dan hasil pendeteksi AI ≤ 30%.
