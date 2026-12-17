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

## Keterkaitan dengan indikator CPL

Tugas ini menilai 3 indikator CPL. Diagram di bawah menunjukkan aktivitas mana melatih kriteria mana, dan kriteria itu mengukur indikator apa. Tabel sesudahnya menjelaskan alasannya dan di mana buktinya dinilai.

<figure class="viz-fig"><svg class="viz" viewBox="0 0 1000 410" role="img" aria-label="Aktivitas minggu belajar → kriteria rubrik AFL-3 → indikator CPL. Setiap pita adalah satu tautan aktivitas–kriteria; arahkan kursor ke pita untuk membaca alasannya. Tinggi kriteria = jumlah aktivitas yang melatihnya." xmlns="http://www.w3.org/2000/svg"><path class="lk c3" d="M282.0,4.0 C403.0,4.0 403.0,28.0 524.0,28.0 L524.0,58.0 C403.0,58.0 403.0,34.0 282.0,34.0 Z"><title>Kuis 3 → K3a: Konsep paging dan swap dipakai untuk menafsirkan kolom `si`/`so` di LK6; tafsiran itu dinilai di K3a.</title></path><path class="lk c3" d="M282.0,46.0 C403.0,46.0 403.0,58.0 524.0,58.0 L524.0,88.0 C403.0,88.0 403.0,76.0 282.0,76.0 Z"><title>LK6 → K3a: Data pemantauan dan tafsirannya adalah bahan langsung analisis memori yang dinilai.</title></path><path class="lk c9" d="M282.0,88.0 C403.0,88.0 403.0,292.0 524.0,292.0 L524.0,322.0 C403.0,322.0 403.0,118.0 282.0,118.0 Z"><title>Cek AI → K3c: Ini persis perilaku yang dinilai di K3c: jawaban AI diuji dengan man page dan hasil perintah, lalu dicatat.</title></path><path class="lk c3" d="M282.0,130.0 C403.0,130.0 403.0,88.0 524.0,88.0 L524.0,118.0 C403.0,118.0 403.0,160.0 282.0,160.0 Z"><title>Simulasi → K3a: Simulasi penggantian halaman disebut langsung dalam kriteria K3a.</title></path><path class="lk c3" d="M282.0,172.0 C403.0,172.0 403.0,118.0 524.0,118.0 L524.0,148.0 C403.0,148.0 403.0,202.0 282.0,202.0 Z"><title>LK7 → K3a: Perkiraan kebutuhan penyimpanan 1 tahun ditarik dari data Anda.</title></path><path class="lk c3" d="M282.0,202.0 C403.0,202.0 403.0,190.0 524.0,190.0 L524.0,220.0 C403.0,220.0 403.0,232.0 282.0,232.0 Z"><title>LK7 → K3b: Backup diuji dengan pemulihan nyata, bukan diasumsikan berhasil.</title></path><path class="lk c9" d="M282.0,232.0 C403.0,232.0 403.0,322.0 524.0,322.0 L524.0,352.0 C403.0,352.0 403.0,262.0 282.0,262.0 Z"><title>LK7 → K3c: Setiap opsi perintah dirujuk ke sumber resmi.</title></path><path class="lk c3" d="M282.0,274.0 C403.0,274.0 403.0,220.0 524.0,220.0 L524.0,250.0 C403.0,250.0 403.0,304.0 282.0,304.0 Z"><title>LK8 → K3b: Akses berlebih ditemukan, diuji positif dan negatif, diperbaiki dan diuji ulang: jenjang B untuk K3b.</title></path><path class="lk c3" d="M282.0,316.0 C403.0,316.0 403.0,148.0 524.0,148.0 L524.0,178.0 C403.0,178.0 403.0,346.0 282.0,346.0 Z"><title>Check-in → K3a: Umpan balik pada kesimpulan kapasitas.</title></path><path class="lk c3" d="M282.0,346.0 C403.0,346.0 403.0,250.0 524.0,250.0 L524.0,280.0 C403.0,280.0 403.0,376.0 282.0,376.0 Z"><title>Check-in → K3b: Umpan balik pada temuan dan uji hak akses.</title></path><path class="lk c9" d="M282.0,376.0 C403.0,376.0 403.0,352.0 524.0,352.0 L524.0,382.0 C403.0,382.0 403.0,406.0 282.0,406.0 Z"><title>Check-in → K3c: Umpan balik pada sumber dan log verifikasi AI.</title></path><path class="lk c3" d="M536.0,28.0 C657.0,28.0 657.0,28.0 778.0,28.0 L778.0,178.0 C657.0,178.0 657.0,178.0 536.0,178.0 Z"><title>K3a mengukur CPL-3.2 Ketajaman analisis; dilatih 5 aktivitas</title></path><path class="lk c3" d="M536.0,190.0 C657.0,190.0 657.0,190.0 778.0,190.0 L778.0,280.0 C657.0,280.0 657.0,280.0 536.0,280.0 Z"><title>K3b mengukur CPL-3.3 Kekritisan kajian; dilatih 3 aktivitas</title></path><path class="lk c9" d="M536.0,292.0 C657.0,292.0 657.0,292.0 778.0,292.0 L778.0,382.0 C657.0,382.0 657.0,382.0 536.0,382.0 Z"><title>K3c mengukur CPL-9.1 Ketrampilan belajar sepanjang hayat; dilatih 3 aktivitas</title></path><rect class="nd neut" x="270.0" y="4.0" width="12" height="30.0" rx="3"><title>Paging dan swap: Mengecek pemahaman sebelum kelas, lalu memperbaiki konsep yang keliru.</title></rect><text class="tl" x="262.0" y="17.0" text-anchor="end">Mg 9 · Kuis 3</text><text class="ts" x="262.0" y="31.0" text-anchor="end">Paging dan swap</text><rect class="nd neut" x="270.0" y="46.0" width="12" height="30.0" rx="3"><title>Memori saat aplikasi diberi beban: Membaca pemakaian memori dan tanda kekurangan memori.</title></rect><text class="tl" x="262.0" y="59.0" text-anchor="end">Mg 9 · LK6</text><text class="ts" x="262.0" y="73.0" text-anchor="end">Memori saat aplikasi diberi beban</text><rect class="nd neut" x="270.0" y="88.0" width="12" height="30.0" rx="3"><title>Menguji jawaban AI tentang memori: Membiasakan memeriksa jawaban AI dengan sumber resmi dan hasil perintah.</title></rect><text class="tl" x="262.0" y="101.0" text-anchor="end">Mg 9 · Cek AI</text><text class="ts" x="262.0" y="115.0" text-anchor="end">Menguji jawaban AI tentang memori</text><rect class="nd neut" x="270.0" y="130.0" width="12" height="30.0" rx="3"><title>Penggantian halaman FIFO dan LRU: Memperkirakan dampak jumlah frame (RAM) pada page fault.</title></rect><text class="tl" x="262.0" y="143.0" text-anchor="end">Mg 10 · Simulasi</text><text class="ts" x="262.0" y="157.0" text-anchor="end">Penggantian halaman FIFO dan LRU</text><rect class="nd neut" x="270.0" y="172.0" width="12" height="90.0" rx="3"><title>Penyimpanan, backup dan pemulihan: Mengukur kapasitas dan menguji backup.</title></rect><text class="tl" x="262.0" y="215.0" text-anchor="end">Mg 10 · LK7</text><text class="ts" x="262.0" y="229.0" text-anchor="end">Penyimpanan, backup dan pemulihan</text><rect class="nd neut" x="270.0" y="274.0" width="12" height="30.0" rx="3"><title>Hak akses per peran organisasi: Memetakan peran usaha ke pengguna, grup dan izin, lalu menemukan akses berlebih.</title></rect><text class="tl" x="262.0" y="287.0" text-anchor="end">Mg 11 · LK8</text><text class="ts" x="262.0" y="301.0" text-anchor="end">Hak akses per peran organisasi</text><rect class="nd neut" x="270.0" y="316.0" width="12" height="90.0" rx="3"><title>Analisis kapasitas dan temuan hak akses: Mendapat umpan balik sebelum dinilai.</title></rect><text class="tl" x="262.0" y="359.0" text-anchor="end">Mg 11 · Check-in</text><text class="ts" x="262.0" y="373.0" text-anchor="end">Analisis kapasitas dan temuan hak aks…</text><rect class="nd c3" x="524.0" y="28.0" width="12" height="150.0" rx="3"><title>Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)</title></rect><text class="tl" x="544.0" y="101.0" text-anchor="start">K3a · 40%</text><text class="ts" x="544.0" y="115.0" text-anchor="start">Ketepatan analisis memori dan kapasitas…</text><rect class="nd c3" x="524.0" y="190.0" width="12" height="90.0" rx="3"><title>Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)</title></rect><text class="tl" x="544.0" y="233.0" text-anchor="start">K3b · 40%</text><text class="ts" x="544.0" y="247.0" text-anchor="start">Kedalaman telaah kritis organisasi dan…</text><rect class="nd c9" x="524.0" y="292.0" width="12" height="90.0" rx="3"><title>Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)</title></rect><text class="tl" x="544.0" y="335.0" text-anchor="start">K3c · 20%</text><text class="ts" x="544.0" y="349.0" text-anchor="start">Literasi digital dan strategi belajar (…</text><rect class="nd c3" x="778.0" y="28.0" width="12" height="150.0" rx="3"><title>Ketajaman analisis</title></rect><text class="tl" x="798.0" y="101.0" text-anchor="start">CPL-3.2</text><text class="ts" x="798.0" y="115.0" text-anchor="start">Ketajaman analisis</text><rect class="nd c3" x="778.0" y="190.0" width="12" height="90.0" rx="3"><title>Kekritisan kajian</title></rect><text class="tl" x="798.0" y="233.0" text-anchor="start">CPL-3.3</text><text class="ts" x="798.0" y="247.0" text-anchor="start">Kekritisan kajian</text><rect class="nd c9" x="778.0" y="292.0" width="12" height="90.0" rx="3"><title>Ketrampilan belajar sepanjang hayat</title></rect><text class="tl" x="798.0" y="335.0" text-anchor="start">CPL-9.1</text><text class="ts" x="798.0" y="349.0" text-anchor="start">Belajar sepanjang hayat</text></svg><figcaption>Aktivitas minggu belajar → kriteria rubrik AFL-3 → indikator CPL. Setiap pita adalah satu tautan aktivitas–kriteria; arahkan kursor ke pita untuk membaca alasannya. Tinggi kriteria = jumlah aktivitas yang melatihnya.</figcaption></figure>

| Indikator CPL | Kriteria (bobot) | Mengapa kriteria ini mengukur indikator | Bukti yang dinilai | Dilatih di |
|---|---|---|---|---|
| <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Ketajaman analisis<br>bagian dari <span class="lbl cpl c3" title="Analytical &amp; Critical thinking">CPL-3</span> | <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span> **40%** Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus) | Ketajaman analisis berarti menarik kebutuhan kapasitas dari data pemantauan dan simulasi usaha Anda sendiri, bukan dari angka umum. | Bagian 1–2 laporan: data `free`/`vmstat`/`df`, tabel page fault, perkiraan kebutuhan 1 tahun. | <span class="lbl wk">Mg 9</span> Kuis 3<br><span class="lbl wk">Mg 9</span> LK6<br><span class="lbl wk">Mg 10</span> Simulasi<br><span class="lbl wk">Mg 10</span> LK7<br><span class="lbl wk">Mg 11</span> Check-in |
| <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kekritisan kajian<br>bagian dari <span class="lbl cpl c3" title="Analytical &amp; Critical thinking">CPL-3</span> | <span class="lbl krit c3" title="Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)">K3b</span> **40%** Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege) | Kekritisan kajian berarti menguji hak akses dan backup, bukan hanya mengklaimnya, lalu mengkritisi risiko yang masih tersisa. | Bagian 2–3 laporan: bukti pemulihan backup, matriks peran, uji positif/negatif sebelum–sesudah, hasil uji silang, risiko sisa. | <span class="lbl wk">Mg 10</span> LK7<br><span class="lbl wk">Mg 11</span> LK8<br><span class="lbl wk">Mg 11</span> Check-in |
| <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Ketrampilan belajar sepanjang hayat<br>bagian dari <span class="lbl cpl c9" title="Learning skills &amp; Lifelong learning">CPL-9</span> | <span class="lbl krit c9" title="Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)">K3c</span> **20%** Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi) | Literasi digital (bagian indikator 9.1) adalah kemampuan memeriksa sumber dan jawaban AI dengan sumber resmi dan hasil perintah, lalu mencatatnya. | Bagian 5 laporan: daftar sumber terverifikasi dan log verifikasi jawaban AI. | <span class="lbl wk">Mg 9</span> Cek AI<br><span class="lbl wk">Mg 10</span> LK7<br><span class="lbl wk">Mg 11</span> Check-in |

## Aktivitas yang membangun tugas ini

Dikerjakan di minggu belajar. Setiap aktivitas menyebut indikator yang dilatihnya dan bagaimana. Hasilnya menjadi bahan laporan.

| Minggu | Aktivitas | Jenis | Melatih |
|---|---|---|---|
| <span class="lbl wk">Mg 9</span> | Kuis 3: Paging dan swap | <span class="lbl kind">Kuis daring + koreksi</span> | <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span><span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> |
| <span class="lbl wk">Mg 9</span> | LK6: Memori saat aplikasi diberi beban | <span class="lbl kind">Lembar kerja</span> | <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span><span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> |
| <span class="lbl wk">Mg 9</span> | Cek AI: Menguji jawaban AI tentang memori | <span class="lbl kind">Latihan literasi</span> | <span class="lbl krit c9" title="Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)">K3c</span><span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> |
| <span class="lbl wk">Mg 10</span> | Simulasi: Penggantian halaman FIFO dan LRU | <span class="lbl kind">Latihan</span> | <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span><span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> |
| <span class="lbl wk">Mg 10</span> | LK7: Penyimpanan, backup dan pemulihan | <span class="lbl kind">Lembar kerja</span> | <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span><span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> <span class="lbl krit c3" title="Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)">K3b</span><span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> <span class="lbl krit c9" title="Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)">K3c</span><span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> |
| <span class="lbl wk">Mg 11</span> | LK8: Hak akses per peran organisasi | <span class="lbl kind">Lembar kerja</span> | <span class="lbl krit c3" title="Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)">K3b</span><span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> |
| <span class="lbl wk">Mg 11</span> | Check-in: Analisis kapasitas dan temuan hak akses | <span class="lbl kind">Check-in</span> | <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span><span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> <span class="lbl krit c3" title="Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)">K3b</span><span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> <span class="lbl krit c9" title="Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)">K3c</span><span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> |
| <span class="lbl wk">Mg 12</span> | Uji silang: Rekan menguji hak akses Anda | <span class="lbl kind">Bagian asesmen</span> | bagian asesmen |

??? note "Minggu 9 · Kuis 3: Paging dan swap"
    <span class="lbl wk">Mg 9</span> <span class="lbl kind">Kuis daring + koreksi</span> Mengecek pemahaman sebelum kelas, lalu memperbaiki konsep yang keliru.

    1. Kerjakan kuis di e-Learn sebelum kelas.
    2. Untuk setiap jawaban salah, tulis tanda apa di `vmstat` atau `free` yang akan menunjukkan konsep itu.

    **Bukti:** Catatan koreksi (kuis tidak masuk nilai akhir).

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Konsep paging dan swap dipakai untuk menafsirkan kolom `si`/`so` di LK6; tafsiran itu dinilai di K3a.

??? note "Minggu 9 · LK6: Memori saat aplikasi diberi beban"
    <span class="lbl wk">Mg 9</span> <span class="lbl kind">Lembar kerja</span> Membaca pemakaian memori dan tanda kekurangan memori.

    1. Catat kondisi awal: `free -h`, `vmstat 1 5`, `grep -E 'MemTotal|MemAvailable|SwapTotal' /proc/meminfo`.
    2. Jalankan `beban-memori.sh` (skrip dosen) dan ulangi pengamatan. Perhatikan kolom `si`/`so` di `vmstat`.
    3. Lihat proses terbesar: `ps -eo pid,rss,cmd --sort=-rss | head`.

    **Bukti:** Tabel sebelum–sesudah beban + tafsiran.

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Data pemantauan dan tafsirannya adalah bahan langsung analisis memori yang dinilai.

??? note "Minggu 9 · Cek AI: Menguji jawaban AI tentang memori"
    <span class="lbl wk">Mg 9</span> <span class="lbl kind">Latihan literasi</span> Membiasakan memeriksa jawaban AI dengan sumber resmi dan hasil perintah.

    1. Tanyakan ke AI: "Apa arti kolom available pada perintah free di Linux?"
    2. Bandingkan jawabannya dengan `man free` dan keluaran `free -h` di server.
    3. Catat di log: jawaban AI, sumber pembanding, benar/salah/kurang tepat, dan apa yang Anda pakai.

    **Bukti:** Satu entri log verifikasi AI.

    **Indikator yang dilatih:**

    - <span class="lbl krit c9" title="Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)">K3c</span> <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Ini persis perilaku yang dinilai di K3c: jawaban AI diuji dengan man page dan hasil perintah, lalu dicatat.

??? note "Minggu 10 · Simulasi: Penggantian halaman FIFO dan LRU"
    <span class="lbl wk">Mg 10</span> <span class="lbl kind">Latihan</span> Memperkirakan dampak jumlah frame (RAM) pada page fault.

    1. Susun reference string dari pola akses aplikasi kasus (atau pakai yang diberikan dosen).
    2. Hitung page fault FIFO dan LRU dengan 3, 4 dan 5 frame secara manual.
    3. Cocokkan dengan simulator OSTEP: `python3 paging-policy.py -p LRU -a 1,2,3,4,1,2,5 -C 3 -c`.
    4. Tulis: berapa frame yang cukup, dan apa artinya bagi kebutuhan RAM kasus.

    **Bukti:** Tabel page fault + keluaran simulator + kesimpulan.

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Simulasi penggantian halaman disebut langsung dalam kriteria K3a.

??? note "Minggu 10 · LK7: Penyimpanan, backup dan pemulihan"
    <span class="lbl wk">Mg 10</span> <span class="lbl kind">Lembar kerja</span> Mengukur kapasitas dan menguji backup.

    1. Ukur: `df -h` dan `du -sh /srv/kasus/*` (folder data kasus Anda).
    2. Perkirakan pertumbuhan: ukuran data per bulan × 12 + ruang cadangan.
    3. Backup: `tar -czf backup-$(date +%F).tar.gz -C /srv/kasus data`.
    4. Pulihkan ke folder lain dan bandingkan: `mkdir -p ~/pulih && tar -xzf backup-*.tar.gz -C ~/pulih && diff -r /srv/kasus/data ~/pulih/data`.
    5. Catat sumber resmi untuk setiap opsi perintah yang Anda pakai (`man tar`, `man df`).

    **Bukti:** Tabel kapasitas, perkiraan 1 tahun, bukti backup dan pemulihan berhasil, daftar sumber.

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Perkiraan kebutuhan penyimpanan 1 tahun ditarik dari data Anda.
    - <span class="lbl krit c3" title="Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)">K3b</span> <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Backup diuji dengan pemulihan nyata, bukan diasumsikan berhasil.
    - <span class="lbl krit c9" title="Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)">K3c</span> <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Setiap opsi perintah dirujuk ke sumber resmi.

??? note "Minggu 11 · LK8: Hak akses per peran organisasi"
    <span class="lbl wk">Mg 11</span> <span class="lbl kind">Lembar kerja</span> Memetakan peran usaha ke pengguna, grup dan izin, lalu menemukan akses berlebih.

    1. Buat matriks peran × data: pemilik, kasir, gudang, akuntan × data penjualan, stok, keuangan (baca/tulis/tidak).
    2. Di VM Anda, buat grup dan pengguna sesuai peran: `sudo groupadd kasir`, `sudo useradd -m -G kasir ani`.
    3. Periksa izin data yang ada: `ls -l /srv/kasus/data`, `getfacl` bila perlu. Tandai akses yang melebihi matriks.
    4. Uji positif dan negatif: `sudo -u ani cat /srv/kasus/data/keuangan.csv` harus ditolak, `sudo -u ani cat .../penjualan.csv` harus berhasil.
    5. Perbaiki dengan `chown`, `chgrp`, `chmod` (least privilege), lalu uji ulang.

    **Bukti:** Matriks, daftar temuan, hasil uji positif/negatif sebelum dan sesudah perbaikan.

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)">K3b</span> <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Akses berlebih ditemukan, diuji positif dan negatif, diperbaiki dan diuji ulang: jenjang B untuk K3b.

??? note "Minggu 11 · Check-in: Analisis kapasitas dan temuan hak akses"
    <span class="lbl wk">Mg 11</span> <span class="lbl kind">Check-in</span> Mendapat umpan balik sebelum dinilai.

    1. Unggah analisis kapasitas, temuan hak akses dan log verifikasi.
    2. Dosen memberi umpan balik tertulis memakai rubrik AFL-3.

    **Bukti:** Draf + catatan tindak lanjut.

    **Indikator yang dilatih:**

    - <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Umpan balik pada kesimpulan kapasitas.
    - <span class="lbl krit c3" title="Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)">K3b</span> <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Umpan balik pada temuan dan uji hak akses.
    - <span class="lbl krit c9" title="Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)">K3c</span> <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Umpan balik pada sumber dan log verifikasi AI.

??? note "Minggu 12 · Uji silang: Rekan menguji hak akses Anda"
    <span class="lbl wk">Mg 12</span> <span class="lbl kind">Bagian asesmen</span> Membuktikan rekomendasi least privilege benar-benar bekerja.

    1. Tukar skenario dengan rekan: rekan mencoba membuka data yang seharusnya ditolak.
    2. Catat celah yang ditemukan rekan dan perbaikannya.

    **Bukti:** Catatan uji silang (masuk laporan, dinilai di K3b).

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

| Bagian | Halaman |
|---|---|
| 1. Analisis memori | 1,5 |
| 2. Analisis penyimpanan, organisasi data dan backup | 1,5 |
| 3. Analisis hak akses dan uji | 1,5 |
| 4. Rekomendasi | 1 |
| 5. Sumber dan log verifikasi AI | 0,5 |
| Lampiran penggunaan AI dan hasil pendeteksi AI | – |

## Yang dikumpulkan

- Laporan PDF maks. 6 halaman (tanpa lampiran)
- Tautan video maks. 5 menit
- LK6–LK8 dan log verifikasi AI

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

### <span class="lbl krit c3" title="Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)">K3a</span> <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Ketajaman analisis · 40%

Ketepatan analisis memori dan kapasitas (perilaku memori virtual, simulasi penggantian halaman, tafsiran free/vmstat/df, kebutuhan RAM dan penyimpanan kasus)

| Nilai | Deskripsi |
|---|---|
| <span class="lbl band D">D</span> 45–54,99 | Analisis sebagian besar salah atau tidak memakai data kasus. |
| <span class="lbl band C">C</span> 55–69,99 | Sebagian analisis benar, atau keluaran alat tidak ditafsirkan dengan benar. |
| <span class="lbl band B">B</span> **70–84,99 (mastery)** | **Simulasi dan tafsiran keluaran alat benar, dan kebutuhan kapasitas kasus disimpulkan dari data.** |
| <span class="lbl band A">A</span> 85–100 | Seperti B, ditambah dampak kekurangan kapasitas pada layanan bisnis dianalisis beserta pilihan biayanya. |

### <span class="lbl krit c3" title="Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)">K3b</span> <span class="lbl ind c3" title="Kekritisan kajian">CPL-3.3</span> Kekritisan kajian · 40%

Kedalaman telaah kritis organisasi dan proteksi data bisnis (backup, hak akses per peran organisasi, uji akses, rekomendasi least privilege)

| Nilai | Deskripsi |
|---|---|
| <span class="lbl band D">D</span> 45–54,99 | Hak akses tidak dianalisis atau akses berlebih tidak dikenali. |
| <span class="lbl band C">C</span> 55–69,99 | Akses berlebih dikenali, tetapi tidak diuji atau rekomendasinya tidak lengkap untuk semua peran. |
| <span class="lbl band B">B</span> **70–84,99 (mastery)** | **Hak akses semua peran dianalisis dan diuji positif dan negatif, dan rekomendasi least privilege terbukti benar.** |
| <span class="lbl band A">A</span> 85–100 | Seperti B, ditambah risiko sisa (mis. backup, akun bersama) dikritisi beserta usulan perbaikannya. |

### <span class="lbl krit c9" title="Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)">K3c</span> <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Ketrampilan belajar sepanjang hayat · 20%

Literasi digital dan strategi belajar (sumber terverifikasi seperti man page dan dokumentasi resmi, verifikasi jawaban AI, sitasi)

| Nilai | Deskripsi |
|---|---|
| <span class="lbl band D">D</span> 45–54,99 | Tidak ada sumber, atau jawaban AI dipakai tanpa verifikasi. |
| <span class="lbl band C">C</span> 55–69,99 | Sumber dicantumkan, tetapi verifikasi jawaban AI atau sitasi tidak konsisten. |
| <span class="lbl band B">B</span> **70–84,99 (mastery)** | **Setiap klaim teknis bersumber terverifikasi; jawaban AI yang dipakai dicatat dan diuji di sistem.** |
| <span class="lbl band A">A</span> 85–100 | Seperti B, ditambah contoh jawaban AI/online yang keliru beserta cara menemukannya. |

## Cek sebelum mengumpulkan

- [ ] Kesimpulan kapasitas diambil dari data Anda, bukan perkiraan umum.
- [ ] Pemulihan backup benar-benar diuji.
- [ ] Semua peran diuji positif dan negatif.
- [ ] Setiap klaim teknis punya sumber terverifikasi.
- [ ] Umpan balik check-in dan uji silang sudah ditindaklanjuti.
- [ ] Lampiran AI ada dan hasil pendeteksi AI ≤ 30%.
