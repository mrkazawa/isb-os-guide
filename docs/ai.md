# Penggunaan AI

Mata kuliah ini mengikuti **UC/GUI/REC/18 Pedoman Penggunaan Generative Artificial Intelligence (Gen AI), Universitas Ciputra, berlaku 24 Januari 2025**. Pedoman memakai lima level penggunaan Gen AI (Perkins dkk., 2024). Level bersifat kumulatif: level yang lebih tinggi juga mengizinkan semua yang ada di level di bawahnya.

<div class="tw wide" style="--c1:1%;--ws1:nowrap;--c2:21.6%;--c3:65.5%;--c4:12.8%;" markdown="1">

| Level | Nama | Artinya (ringkas) | Dipakai di |
|---|---|---|---|
| <span class="lbl ai a1" title="No AI">AI-1</span> | No AI | Tugas dikerjakan tanpa bantuan AI. | [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](tugas/alp.md) penanganan langsung minggu 16 |
| <span class="lbl ai a2" title="AI-Assisted Idea Generation and Structuring">AI-2</span> | AI-Assisted Idea Generation and Structuring | AI boleh untuk curah gagasan, kerangka dan mencari sumber. Teks atau konten buatan AI tidak boleh masuk ke hasil akhir. | [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](tugas/afl-2.md) [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](tugas/afl-3.md) [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](tugas/alp.md) |
| <span class="lbl ai a3" title="AI-Assisted Editing">AI-3</span> | AI-Assisted Editing | Seperti level 2, ditambah AI boleh memperbaiki tata bahasa dan kejelasan tulisan Anda sendiri tanpa mengubah maknanya. AI tidak membuat isi baru. | [<span class="lbl task" title="Profil Infrastruktur Sistem Informasi Kasus">AFL-1</span>](tugas/afl-1.md) |
| <span class="lbl ai a4" title="AI Task Completion, Human Evaluation">AI-4</span> | AI Task Completion, Human Evaluation | AI boleh mengerjakan bagian tertentu; Anda wajib menganalisis dan menilai hasil AI tersebut. | – |
| <span class="lbl ai a5" title="Full AI">AI-5</span> | Full AI | AI dipakai di seluruh proses sebagai kolaborator; Anda harus mampu menjelaskan seluruh karya. | – |

</div>

## Aturan untuk semua tugas

1. Cantumkan **lampiran penggunaan AI** di akhir laporan: alat, tujuan, perintah (prompt) utama, bagian yang terpengaruh, dan cara Anda memverifikasi hasilnya. Tulis "Tidak memakai AI" bila tidak memakai.
2. Periksa laporan dengan pendeteksi AI (mis. ZeroGPT) sebelum mengumpulkan, dan lampirkan tangkapan layar hasilnya.
3. Konten teks hasil AI **maksimal 30%**. Di atas 30% laporan ditolak. Laporan yang ditolak boleh direvisi dalam tenggang waktu dari dosen dan tetap dinilai penuh dengan rubrik. Revisi yang terlambat dikenai sanksi keterlambatan.
4. Video harus memakai suara dan rekaman layar Anda sendiri. Suara, wajah atau avatar buatan AI tidak diterima.
5. Keluaran perintah, angka dan bukti harus berasal dari perintah yang benar-benar Anda jalankan. Data buatan AI dianggap pemalsuan.

## Level per tugas dan alasannya

<div class="tw" style="--c1:1%;--ws1:nowrap;--c2:24.6%;--c3:75.4%;" markdown="1">

| Tugas | Level | Alasan |
|---|---|---|
| [<span class="lbl task" title="Profil Infrastruktur Sistem Informasi Kasus">AFL-1</span>](tugas/afl-1.md) | <span class="lbl ai a3" title="AI-Assisted Editing">AI-3</span> AI-Assisted Editing | Tugas ini menilai penjelasan konsep dengan kata sendiri (kriteria Penjelasan konsep SO). Jika AI yang menulis penjelasan, yang dinilai bukan pemahaman Anda. AI cukup membantu bahasanya. |
| [<span class="lbl task" title="Analisis Manajemen Proses dan Rekomendasi Kebijakan Beban Kerja">AFL-2</span>](tugas/afl-2.md) | <span class="lbl ai a2" title="AI-Assisted Idea Generation and Structuring">AI-2</span> AI-Assisted Idea Generation and Structuring | Yang dinilai adalah analisis dan kajian kritis Anda (3.2, 3.3). AI boleh memberi titik awal, tetapi setiap hitungan, uji dan rekomendasi harus Anda buat dan buktikan sendiri. |
| [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](tugas/afl-3.md) | <span class="lbl ai a2" title="AI-Assisted Idea Generation and Structuring">AI-2</span> AI-Assisted Idea Generation and Structuring | Tugas ini juga menilai literasi digital (9.1): cara Anda memeriksa jawaban AI adalah bagian yang dinilai, jadi setiap pemakaian AI harus tercatat beserta verifikasinya. |
| [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](tugas/alp.md) | <span class="lbl ai a2" title="AI-Assisted Idea Generation and Structuring">AI-2</span> AI-Assisted Idea Generation and Structuring | ALP menilai kemampuan Anda menerapkan prinsip SO secara mandiri (3.1, 2.1). Karena itu penanganan langsung dilakukan tanpa AI. Selama latihan AI boleh dipakai sebagai sumber, dan cara Anda memverifikasinya dinilai di 9.1. |

</div>

## Lampiran penggunaan AI

Tempel tabel ini di akhir setiap laporan.

<div class="tw wide" style="--c1:1%;--ws1:nowrap;--c2:23.7%;--c3:20.7%;--c4:19.1%;--c5:36.5%;" markdown="1">

| Alat | Tujuan | Perintah (prompt) utama | Bagian laporan yang terpengaruh | Cara memverifikasi |
|---|---|---|---|---|
| mis. ChatGPT | mencari arti kolom `available` di `free` | "Apa arti kolom available ..." | tidak ada (hanya pemahaman) | dibandingkan dengan `man free` dan keluaran `free -h`: jawaban benar |

</div>

Hubungan dengan penilaian: memverifikasi jawaban AI adalah bagian dari literasi digital, indikator <span class="lbl ind c9" title="Ketrampilan belajar sepanjang hayat">CPL-9.1</span> Ketrampilan belajar sepanjang hayat, yang dinilai di [<span class="lbl task" title="Analisis Kapasitas Memori, Penyimpanan dan Hak Akses Data">AFL-3</span>](tugas/afl-3.md) dan [<span class="lbl task alp" title="Penanganan Insiden Sumber Daya pada Server Kasus">ALP</span>](tugas/alp.md).
