# Minggu 3 · Satu server, banyak mesin: virtualisasi dan cloud

<span class="lbl wk">Mg 3</span> <span class="lbl sub" title="Mahasiswa mampu menjelaskan konsep dasar sistem operasi sebagai infrastruktur TI dalam sistem informasi organisasi (peran, struktur, layanan, jenis dan lisensi, virtualisasi dan cloud) untuk kasus bisnisnya berdasarkan pengamatan di Linux, dengan tepat dan didukung bukti.">CPMK-1.1</span> [<span class="lbl task" title="Profil Infrastruktur Sistem Informasi Kasus">AFL-1</span>](../tugas/afl-1.md)

<div class="hook" markdown="1">
Pemilik Sinar Jaya mau membuka toko online. Pilihannya: beli server kedua, menumpang di server yang ada, atau sewa cloud. Vendor A bilang "pakai VM saja", vendor B bilang "cloud lebih murah". Siapa yang benar? Minggu ini Anda mempelajari cara kerja mesin virtual dan cloud, lalu menghitungnya sendiri.
</div>

<div class="tw" style="--c1:35.7%;--c2:45.4%;--c3:18.8%;" markdown="1">

| Sebelum kelas (± 180 menit) | Di kelas (150 menit) | Setelah kelas |
|---|---|---|
| • Pelajari subbab 3.1–3.7, jalankan simulatornya dan selesaikan 20 misi.<br>• Masukkan kode selesai di e-Learn sebelum kelas. | • Kuis pembuka 10 menit dan tanya jawab atas Bab 3<br>• Praktik (LK3): membandingkan lscpu, free, df di mesin fisik dan VM<br>• Check-in AFL-1: umpan balik tertulis atas draf | Menindaklanjuti umpan balik check-in pada draf AFL-1 |

</div>

<div class="tujuan" markdown="1">
**Setelah mempelajari bab ini, Anda dapat:**

- Menjelaskan alasan bisnis virtualisasi dan membedakan hypervisor tipe 1 dan tipe 2.
- Menghitung pembagian vCPU, RAM dan disk pada satu server fisik, termasuk rasio overcommit, dan menjelaskan risikonya.
- Membedakan mesin virtual dan kontainer, serta memilih yang sesuai untuk situasi usaha.
- Membedakan IaaS, PaaS dan SaaS beserta pembagian tanggung jawab keamanannya.
- Membandingkan biaya server sendiri dan cloud (CapEx dan OpEx) dan membuktikan dari dalam Linux apakah sebuah server adalah mesin virtual.
</div>

<div class="progres"></div>

## Belajar mandiri sebelum kelas

Buka subbab satu per satu. Misi terbuka berurutan; jawaban salah membuka petunjuk.

<details class="sub" markdown="1">
<summary><span class="sub-no">3.1</span> Mengapa virtualisasi <span class="sub-progres"></span></summary>

Dulu setiap aplikasi penting mendapat server fisik sendiri: satu untuk kasir, satu untuk email, satu untuk situs web. Alasannya keamanan dan ketenangan: bila satu aplikasi bermasalah, yang lain tidak terganggu. Akibatnya, sebagian besar server menganggur hampir sepanjang hari, sementara pemilik tetap membayar listrik, ruang dan perawatannya.

**Virtualisasi** (*virtualization*) memecahkan masalah itu. Satu server fisik dibagi menjadi beberapa **mesin virtual** (*virtual machine*, VM): komputer tiruan yang masing-masing punya CPU virtual, memori, disk dan SO sendiri. Bagi SO di dalamnya, VM terlihat seperti komputer sungguhan. Bab 1 sudah memperlihatkan contohnya: server `kasir-srv` ternyata VM, dan Linux di dalamnya bekerja seperti biasa.

### Istilah dasar

| Istilah | Arti | Di Sinar Jaya |
|---|---|---|
| **Host** | komputer fisik yang menjalankan VM | server Dell di gudang |
| **Guest** | SO yang berjalan di dalam VM | Ubuntu Server di VM `kasir-srv` |
| **Hypervisor** | perangkat lunak yang membuat VM dan membagi sumber daya host | Proxmox VE (berbasis KVM) di server Dell |
| **vCPU** | CPU virtual yang dilihat guest; dijadwalkan hypervisor ke inti CPU fisik | `kasir-srv` mendapat 4 vCPU |
| **Snapshot** | salinan keadaan VM pada satu titik waktu yang bisa dikembalikan | diambil sebelum memasang pembaruan aplikasi kasir |

### Lima alasan bisnis

1. **Konsolidasi.** Beberapa beban kerja berbagi satu server, sehingga lebih sedikit perangkat keras, listrik dan ruang.
2. **Isolasi.** Setiap VM punya SO sendiri. Aplikasi toko online yang dibobol tidak otomatis membuka akses ke VM kasir.
3. **Snapshot dan pemulihan.** Sebelum memperbarui aplikasi, ambil snapshot. Bila pembaruan gagal, kembalikan VM ke keadaan sebelumnya dalam hitungan menit.
4. **Lingkungan uji.** Buat salinan VM untuk mencoba versi baru tanpa mengganggu kasir yang sedang bekerja.
5. **Pindah dengan mudah.** VM adalah sekumpulan berkas. Saat server lama diganti, VM bisa dipindah ke server baru, bahkan ke cloud.

Virtualisasi juga punya harga. Hypervisor sendiri memakai sedikit CPU dan memori. Semua VM bergantung pada satu host: bila host rusak, semua VM ikut mati. Karena itu konsolidasi harus diimbangi backup dan rencana pemulihan. Lisensi pun perlu dihitung ulang, karena sebagian vendor menghitung lisensi per VM dan sebagian per inti fisik host.

Perhatikan bahwa virtualisasi adalah kelanjutan langsung dari ide di bab 1. SO membagi satu komputer kepada banyak **proses** sehingga setiap proses merasa punya CPU dan memori sendiri. Hypervisor membagi satu komputer kepada banyak **SO** sehingga setiap SO merasa punya komputer sendiri. Pengelola sumber daya yang sama, hanya satu lapisan lebih rendah.

### Contoh pada kartu kasus

Hotel kecil bisa menjalankan aplikasi reservasi, server berkas resepsionis dan perekam CCTV sebagai tiga VM di satu server. Lembaga bimbingan belajar bisa memisahkan VM LMS yang sibuk saat ujian dari VM keuangan yang berisi data pembayaran. Pikirkan beban kerja apa saja di kasus Anda yang layak dipisah dan mana yang bisa digabung.

<div class="misi" data-id="mg03-1" data-dec="0" data-h="2363723106" markdown="1">

Tiga server fisik di distributor makanan masing-masing rata-rata memakai 15% CPU. Bila ketiganya dijadikan VM di satu server yang kemampuannya sama dengan masing-masing server lama, kira-kira berapa persen CPU server itu terpakai rata-rata? (Abaikan beban hypervisor.)

<div class="petunjuk" markdown="1">Pemakaian ketiga beban kerja dijumlahkan pada satu server.</div>

</div>

<div class="misi" data-id="mg03-2" data-pilihan="Snapshot|Konsolidasi|Pindah ke server baru" data-h="715361165" markdown="1">

Vendor akan memasang pembaruan aplikasi reservasi hotel malam ini. Manajer takut pembaruan gagal dan hotel tidak bisa check-in besok pagi. Fitur virtualisasi mana yang paling membantu?

<div class="petunjuk" markdown="1">Cari fitur yang memungkinkan VM dikembalikan ke keadaan sebelum pembaruan.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">3.2</span> Hypervisor tipe 1 dan tipe 2 <span class="sub-progres"></span></summary>

**Hypervisor** (disebut juga *virtual machine monitor*) adalah perangkat lunak yang membuat VM, membagi CPU, memori, disk dan jaringan fisik ke setiap VM, dan menjaga agar satu VM tidak bisa mengintip atau merusak VM lain. Perannya mirip SO, tetapi "aplikasi" yang dikelolanya adalah SO lain. Ada dua cara menempatkannya.

### Dua tipe

**Hypervisor tipe 1** (*bare-metal*) dipasang langsung di atas perangkat keras, menggantikan SO biasa. Tidak ada lapisan perantara, sehingga kinerjanya tinggi dan cocok untuk server. Contoh: VMware ESXi, Microsoft Hyper-V, Xen, dan KVM. KVM adalah bagian dari kernel Linux yang mengubah Linux menjadi hypervisor; Proxmox VE adalah produk yang dibangun di atasnya.

**Hypervisor tipe 2** (*hosted*) berjalan sebagai aplikasi di atas SO biasa. Laptop Windows Anda bisa menjalankan Oracle VirtualBox atau VMware Workstation, lalu di dalamnya menjalankan Ubuntu. Setiap permintaan VM harus melewati SO host, sehingga lebih lambat, tetapi mudah dipasang dan cocok untuk belajar dan menguji.

```text
   Tipe 1 (bare-metal)                 Tipe 2 (hosted)
 +-------+-------+-------+          +-------+-------+
 | VM 1  | VM 2  | VM 3  |          | VM 1  | VM 2  |   aplikasi
 +-------+-------+-------+          +-------+-------+   lain
 |      Hypervisor       |          |   Hypervisor  |  (browser)
 +-----------------------+          +---------------+-----------+
 |   Perangkat keras     |          |      SO host (Windows)    |
 +-----------------------+          +---------------------------+
                                    |      Perangkat keras      |
                                    +---------------------------+
```

| | Tipe 1 | Tipe 2 |
|---|---|---|
| Dipasang di | langsung di perangkat keras | di atas SO host |
| Kinerja | tinggi | lebih rendah |
| Contoh | VMware ESXi, Hyper-V, KVM/Proxmox VE, Xen | VirtualBox, VMware Workstation |
| Pemakaian khas | server usaha, pusat data, cloud | laptop untuk belajar, uji coba, demo |
| Bila SO host bermasalah | tidak ada SO host | semua VM ikut terganggu |

### Bantuan dari prosesor

Prosesor modern punya fitur khusus untuk virtualisasi: **Intel VT-x** dan **AMD-V**. Fitur ini membuat guest bisa menjalankan sebagian besar instruksinya langsung di CPU, sementara instruksi yang sensitif dialihkan ke hypervisor. Tanpa fitur ini, VM berjalan sangat lambat. Di banyak laptop fitur ini harus diaktifkan dulu di pengaturan firmware (UEFI). `lscpu` di mesin fisik menampilkannya pada baris `Virtualization`.

### Pertimbangan biaya dan lisensi

Hypervisor juga punya lisensi. KVM dan Proxmox VE open source (Proxmox menjual langganan dukungan), Hyper-V termasuk dalam Windows Server, dan VMware dijual komersial. Setelah VMware diakuisisi Broadcom pada akhir 2023, model lisensinya beralih ke langganan, dan banyak organisasi harus menghitung ulang biayanya. Pelajarannya bagi analis: biaya lisensi bisa berubah karena keputusan vendor, jadi pertimbangkan juga kemudahan berpindah ke produk lain.

Ingat pula aturan Windows Server dari bab 2: edisi Standard hanya mencakup dua VM Windows per server yang core-nya berlisensi. Usaha yang berencana menjalankan banyak VM Windows harus menghitung edisi Datacenter.

### Pilihan realistis untuk usaha kecil

Untuk usaha seperti di kartu kasus Anda, pola yang paling sering ditemui ada tiga. Pertama, satu server fisik dengan hypervisor tipe 1 open source (misalnya Proxmox VE) yang menjalankan dua sampai lima VM. Kedua, Windows Server dengan peran Hyper-V bila aplikasi utamanya memang Windows. Ketiga, tidak memiliki hypervisor sama sekali dan menyewa VM di cloud, karena hypervisor penyedia cloud yang bekerja. Hypervisor tipe 2 hampir tidak pernah dipakai untuk melayani pelanggan; tempatnya di laptop untuk belajar dan menguji.

<div class="misi" data-id="mg03-3" data-pilihan="Hypervisor|SO di dalam VM|Aplikasi POS" data-h="585645452" markdown="1">

Siapa yang membagi CPU dan RAM fisik ke setiap VM?

<div class="petunjuk" markdown="1">SO di dalam VM hanya melihat sumber daya virtual yang sudah diberikan kepadanya.</div>

</div>

<div class="misi" data-id="mg03-4" data-pilihan="Tipe 1, karena berjalan di laptop|Tipe 2, karena berjalan sebagai aplikasi di atas Windows|Bukan hypervisor" data-h="4214115671" markdown="1">

Anda memasang VirtualBox di laptop Windows untuk mencoba Ubuntu Server sebelum LK3. Jenis hypervisor apa yang Anda pakai?

<div class="petunjuk" markdown="1">Perhatikan apa yang berada di bawah VirtualBox: perangkat keras langsung, atau SO host?</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">3.3</span> Membagi satu server: vCPU, RAM, disk dan overcommit <span class="sub-progres"></span></summary>

Hypervisor bisa membuat VM sebanyak yang Anda mau, tetapi sumber daya fisik tetap terbatas. Cara setiap sumber daya dibagi berbeda, dan perbedaan ini menentukan apa yang aman dan apa yang berbahaya.

### CPU: bisa dibagi lebih dari yang ada

vCPU tidak terikat pada satu inti fisik. Hypervisor menjadwalkan vCPU ke inti fisik bergantian, persis seperti SO menjadwalkan proses ke CPU (Modul 2). Karena sebagian besar VM tidak sibuk terus, hypervisor boleh membagikan lebih banyak vCPU daripada inti fisik yang ada. Ini disebut **overcommit**.

**Rasio overcommit** = total vCPU semua VM ÷ inti fisik. Host 8 inti dengan VM berjumlah 12 vCPU punya rasio 12 ÷ 8 = 1,5 : 1. Selama VM tidak sibuk bersamaan, semuanya lancar. Saat semuanya sibuk, misalnya akhir bulan ketika laporan, kasir dan toko online bekerja bersamaan, setiap VM harus menunggu giliran dan semuanya melambat.

Dari dalam VM, waktu menunggu itu terlihat di kolom `st` (*steal*) pada `top`: persentase waktu vCPU siap bekerja tetapi inti fisiknya sedang dipakai VM lain. Di bab 1, `st` server kasir bernilai 0,0, artinya tidak ada perebutan.

### RAM: jauh lebih berbahaya

Memori berbeda. Data di RAM tidak bisa "menunggu giliran" seperti pekerjaan di CPU; data itu harus ada di suatu tempat. Bila total RAM yang dipakai VM melebihi RAM fisik, hypervisor terpaksa memindahkan sebagian ke disk (*swap*) yang ribuan kali lebih lambat, atau menghentikan VM. Aturan praktis untuk usaha kecil: **jangan overcommit RAM**. Jumlah RAM semua VM, ditambah sedikit untuk hypervisor, harus muat di RAM fisik.

### Disk: muat secara total

Disk VM berupa berkas di disk host. Hypervisor bisa membuat disk "tipis" (*thin provisioning*) yang baru memakai ruang saat diisi, sehingga di atas kertas bisa dibagikan lebih dari kapasitas fisik. Bahayanya, bila semua VM benar-benar terisi, disk host penuh dan semua VM berhenti menulis sekaligus. Untuk usaha kecil, pastikan total disk VM muat di disk fisik.

| Sumber daya | Boleh overcommit? | Bila berlebih |
|---|---|---|
| vCPU | ya, dengan rasio wajar | semua VM melambat saat sibuk bersamaan; `st` naik |
| RAM | sebaiknya tidak | swap di host, VM sangat lambat atau dihentikan |
| Disk | hanya dengan pemantauan ketat | disk host penuh, semua VM gagal menulis |

### Contoh: berapa sisa ruang di server Sinar Jaya?

Host Sinar Jaya punya 8 inti, 32 GB RAM dan 500 GB disk. Dua VM yang sudah berjalan memakai total 3 vCPU, 6 GB RAM dan 70 GB disk. Sisanya tanpa overcommit: 5 inti, 26 GB RAM dan 430 GB disk. Bila toko online butuh VM baru 2 vCPU, 8 GB RAM dan 100 GB disk, semuanya muat dan rasio vCPU tetap di bawah 1 : 1. Saat menentukan ukuran VM, mulailah dari kebutuhan nyata aplikasinya, misalnya kolom `available` di `free -h` pada VM lama, bukan dari angka bulat yang terasa aman. VM yang terlalu besar menghabiskan jatah VM lain; di cloud, ia juga menambah tagihan setiap bulan.

### Coba: satu server, banyak mesin

Simulator ini memakai host 8 inti, 32 GB RAM dan 500 GB disk, dengan dua VM awal milik Sinar Jaya. Atur vCPU, RAM dan disk setiap VM, perhatikan batang pemakaian dan peringatannya. Simulator ini tidak punya tombol reset; muat ulang halaman (F5) untuk kembali ke keadaan awal.

<div class="w" data-widget="vmhost"></div>

<div class="misi" data-id="mg03-5" data-goal="vm-overram" markdown="1">

Tambah atau besarkan VM sampai **RAM yang dibagikan melebihi RAM fisik**. Baca peringatannya.

</div>

<div class="misi" data-id="mg03-6" data-goal="vm-fit4" markdown="1">

Sekarang susun **empat VM** yang semuanya muat: RAM ≤ 32 GB, disk ≤ 500 GB, vCPU ≤ 16.

</div>

<div class="misi" data-id="mg03-7" data-dec="1" data-h="3896645433" markdown="1">

Host 8 inti fisik menjalankan VM dengan total 12 vCPU. Berapa rasio overcommit CPU-nya (tulis angka di depan ": 1")?

<div class="petunjuk" markdown="1">Total vCPU dibagi jumlah inti fisik.</div>

</div>

<div class="misi" data-id="mg03-8" data-pilihan="Karena RAM lebih mahal daripada CPU|Karena data di memori tidak bisa menunggu giliran; kelebihannya harus dipindah ke disk yang jauh lebih lambat|Karena hypervisor tidak bisa melihat RAM" data-h="1450610400" markdown="1">

Mengapa overcommit RAM jauh lebih berbahaya daripada overcommit vCPU?

<div class="petunjuk" markdown="1">Bandingkan apa yang terjadi pada pekerjaan CPU yang berlebih dengan data memori yang berlebih.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">3.4</span> Mesin virtual dan kontainer <span class="sub-progres"></span></summary>

Mesin virtual bukan satu-satunya cara memisahkan aplikasi. Cara yang makin sering dipakai adalah **kontainer** (*container*): paket berisi aplikasi beserta pustaka dan pengaturannya, yang berjalan sebagai proses terisolasi di atas kernel host.

### Perbedaan utamanya: berbagi kernel

Setiap VM membawa SO lengkap, termasuk kernelnya sendiri. Kontainer tidak: semua kontainer di satu host **memakai kernel host yang sama**. Kernel Linux memisahkan mereka dengan dua fitur. **Namespace** membatasi apa yang dilihat kontainer: proses, jaringan dan berkasnya sendiri saja. **Cgroup** (*control group*) membatasi berapa banyak CPU dan memori yang boleh dipakainya. Jadi kontainer adalah layanan SO, bukan hypervisor.

```text
      Mesin virtual                          Kontainer
 +----------+----------+            +----------+----------+
 | Aplikasi | Aplikasi |            | Aplikasi | Aplikasi |
 | Pustaka  | Pustaka  |            | Pustaka  | Pustaka  |
 | SO guest | SO guest |            +----------+----------+
 | (kernel) | (kernel) |            |  Mesin kontainer    |
 +----------+----------+            |  (mis. Docker)      |
 |      Hypervisor     |            +---------------------+
 +---------------------+            | SO host (satu kernel)|
 |   Perangkat keras   |            +---------------------+
 +---------------------+            |   Perangkat keras   |
                                    +---------------------+
```

| | Mesin virtual | Kontainer |
|---|---|---|
| Isi | SO lengkap + aplikasi | aplikasi + pustaka saja |
| Kernel | punya sendiri | berbagi kernel host |
| Ukuran | gigabyte | megabyte sampai ratusan megabyte |
| Waktu menyala | puluhan detik sampai menit (booting) | biasanya hitungan detik |
| SO yang bisa dijalankan | apa saja, mis. Windows di host Linux | harus cocok dengan kernel host (kontainer Linux di kernel Linux) |
| Isolasi | kuat: dipisah hypervisor | cukup kuat, tetapi satu kernel dipakai bersama |
| Contoh alat | Proxmox VE, Hyper-V, VirtualBox | Docker, Podman, LXD |

### Kapan memakai yang mana

Pilih **VM** bila aplikasi membutuhkan SO yang berbeda dari host (misalnya aplikasi akuntansi khusus Windows di server Linux), bila isolasi harus sekuat mungkin (misalnya memisahkan data keuangan dari layanan yang terbuka ke internet), atau bila aplikasinya lama dan dipasang dengan cara tradisional.

Pilih **kontainer** bila aplikasinya untuk Linux dan perlu dijalankan dalam banyak salinan, sering diperbarui, atau harus sama persis di laptop pengembang dan di server. Kafe dengan pesanan online, misalnya, bisa menjalankan aplikasi pesanan dalam beberapa kontainer dan menambah salinan saat jam makan siang.

### Di Linux: kontainer hanyalah proses

Bukti paling jelas bahwa kontainer berbagi kernel dapat dilihat dari host. Misalkan server kafe menjalankan aplikasi pesanan dalam kontainer Docker:

```text
$ docker ps
CONTAINER ID   IMAGE              COMMAND           CREATED      STATUS      PORTS                    NAMES
3f2a9c1d7b44   kafe/pesanan:1.4   "python app.py"   2 days ago   Up 2 days   0.0.0.0:8080->8080/tcp   pesanan-1

$ ps -ef | grep app.py
root        4120    4098  0 Feb07 ?        00:01:12 python app.py
```

Dari host, program di dalam kontainer tampak sebagai proses biasa dengan PID-nya sendiri, dijadwalkan oleh kernel yang sama. Di dalam kontainer, karena namespace, proses yang sama hanya melihat dirinya dan biasanya mengira PID-nya 1. Akibatnya bagi keamanan: celah di kernel host berpengaruh pada semua kontainer sekaligus, sedangkan VM punya kernel masing-masing. Karena itu pembaruan kernel host kontainer sama pentingnya dengan pembaruan aplikasi di dalamnya.

Keduanya sering dipakai bersama: kontainer berjalan **di dalam** VM. Inilah cara kerja kebanyakan layanan cloud, dan juga Docker Desktop di laptop Windows, yang diam-diam menjalankan VM Linux kecil karena kontainer Linux membutuhkan kernel Linux.

<div class="misi" data-id="mg03-9" data-pilihan="Kontainer Docker di server Linux|Mesin virtual Windows di hypervisor|Langsung di kernel Linux" data-h="3256413089" markdown="1">

Distributor membeli aplikasi piutang yang hanya berjalan di Windows. Server mereka adalah host Proxmox VE (Linux/KVM). Cara yang tepat menjalankannya?

<div class="petunjuk" markdown="1">Kontainer berbagi kernel host. Aplikasi Windows membutuhkan kernel apa?</div>

</div>

<div class="misi" data-id="mg03-10" data-pilihan="Lima VM, masing-masing dengan Ubuntu lengkap|Lima kontainer dari image yang sama|Lima server fisik" data-h="3082121139" markdown="1">

Bimbingan belajar ingin menjalankan lima salinan aplikasi web LMS (aplikasi Linux) saat ujian, dan mematikannya lagi setelah ujian selesai. Mana yang paling hemat sumber daya dan paling cepat dinyalakan?

<div class="petunjuk" markdown="1">Bandingkan ukuran dan waktu menyala pada tabel.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">3.5</span> Cloud: IaaS, PaaS, SaaS dan tanggung jawab bersama <span class="sub-progres"></span></summary>

**Komputasi awan** (*cloud computing*) adalah penyediaan sumber daya komputasi lewat jaringan, sesuai permintaan, dan dibayar sesuai pemakaian. Di balik cloud terdapat pusat data berisi ribuan server fisik yang dibagi dengan virtualisasi dan kontainer, persis seperti yang Anda pelajari di subbab sebelumnya, hanya dalam skala besar.

### Lima ciri cloud

Definisi yang paling sering dipakai berasal dari NIST (lembaga standar Amerika Serikat). Sebuah layanan disebut cloud bila punya lima ciri:

| Ciri | Arti | Contoh bagi usaha |
|---|---|---|
| Layanan mandiri sesuai permintaan | pelanggan membuat sendiri sumber daya tanpa menghubungi petugas | kafe membuat VM baru lewat situs penyedia dalam lima menit |
| Akses jaringan luas | dipakai lewat internet dari berbagai perangkat | pemilik membuka laporan dari ponsel |
| Penggabungan sumber daya | sumber daya fisik dibagi ke banyak pelanggan | VM Anda berbagi server fisik dengan pelanggan lain |
| Elastisitas cepat | kapasitas bisa ditambah dan dikurangi dengan cepat | menambah vCPU saat promo akhir tahun |
| Layanan terukur | pemakaian diukur dan ditagih | tagihan dihitung per jam atau per bulan |

### Tiga model layanan

Perbedaan model layanan adalah **seberapa banyak lapisan yang diurus penyedia**.

| Model | Yang Anda sewa | Contoh bisnis | Yang masih Anda urus |
|---|---|---|---|
| **IaaS** (*Infrastructure as a Service*) | VM, disk, jaringan | menyewa VM Ubuntu untuk aplikasi pesanan kafe | SO, pembaruan, aplikasi, data |
| **PaaS** (*Platform as a Service*) | platform siap pakai: basis data terkelola, tempat menjalankan aplikasi | basis data MariaDB terkelola untuk aplikasi stok | aplikasi dan data |
| **SaaS** (*Software as a Service*) | aplikasi jadi lewat browser | email dan dokumen kantor online, aplikasi akuntansi online, LMS online | data dan pengaturan pengguna |

Semakin ke bawah tabel, semakin sedikit urusan teknis Anda, tetapi juga semakin sedikit kendali. Dengan SaaS, Anda tidak bisa memilih SO atau versi basis datanya, dan bila penyedia menaikkan harga atau menghentikan layanan, memindahkan data bisa sulit.

### Model penempatan

Cloud juga dibedakan menurut pemiliknya: **cloud publik** (milik penyedia, dipakai banyak pelanggan), **cloud privat** (dipakai satu organisasi saja), dan **cloud hibrida** (gabungan, misalnya server kasir di toko dan toko online di cloud publik). Untuk usaha kecil di kartu kasus Anda, pilihan realistisnya biasanya cloud publik, server sendiri, atau hibrida.

### Tanggung jawab bersama

Kesalahan paling berbahaya tentang cloud: "sudah di cloud, berarti keamanannya urusan penyedia". Kenyataannya berlaku **model tanggung jawab bersama** (*shared responsibility model*): penyedia mengamankan lapisan yang ia kelola, pelanggan mengamankan sisanya.

| Lapisan | Server sendiri | IaaS | PaaS | SaaS |
|---|---|---|---|---|
| Data dan hak akses pengguna | usaha | usaha | usaha | usaha |
| Aplikasi | usaha | usaha | usaha | penyedia |
| Basis data dan runtime | usaha | usaha | penyedia | penyedia |
| SO dan pembaruannya | usaha | usaha | penyedia | penyedia |
| Virtualisasi, server fisik, gedung, listrik | usaha | penyedia | penyedia | penyedia |

Baris pertama selalu milik usaha. Kata sandi kasir yang lemah atau berkas pelanggan yang dibagikan ke publik tetap kesalahan usaha, di model mana pun. Bagi klinik dan hotel yang menyimpan data pribadi, UU Pelindungan Data Pribadi tetap menempatkan tanggung jawab pada usaha sebagai pengendali data, termasuk saat data disimpan di penyedia cloud.

<div class="misi" data-id="mg03-11" data-pilihan="IaaS|PaaS|SaaS" data-h="3138829121" markdown="1">

Lembaga bimbingan belajar memakai LMS online yang langsung dibuka siswa lewat browser; mereka tidak memasang server apa pun. Model layanan apa ini?

<div class="petunjuk" markdown="1">Yang disewa adalah aplikasi jadi.</div>

</div>

<div class="misi" data-id="mg03-12" data-pilihan="Penyedia cloud|Kafe, sebagai penyewa VM|Tidak ada, karena cloud otomatis aman" data-h="751715604" markdown="1">

Kafe menyewa VM Ubuntu (IaaS) untuk aplikasi pesanan. Siapa yang wajib memasang pembaruan keamanan SO di VM itu?

<div class="petunjuk" markdown="1">Lihat baris "SO dan pembaruannya" pada kolom IaaS.</div>

</div>

<div class="misi" data-id="mg03-13" data-pilihan="IaaS|PaaS|SaaS" data-h="1800914854" markdown="1">

Distributor menyewa basis data terkelola: penyedia mengurus SO, versi dan backup basis data, sedangkan distributor hanya membuat tabel dan menghubungkan aplikasi ERP miliknya. Model layanan apa ini?

<div class="petunjuk" markdown="1">Distributor masih membawa aplikasinya sendiri, tetapi tidak mengurus SO maupun basis datanya.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">3.6</span> Server sendiri atau cloud: CapEx, OpEx dan titik impas <span class="sub-progres"></span></summary>

Pertanyaan pemilik Sinar Jaya akhirnya adalah soal uang. Dua istilah akuntansi membantu menjelaskannya.

**Belanja modal** (*capital expenditure*, CapEx) adalah uang yang dikeluarkan di depan untuk aset yang dipakai bertahun-tahun, misalnya membeli server. Nilainya disusutkan selama umur pakainya. **Belanja operasional** (*operational expenditure*, OpEx) adalah biaya rutin yang dibayar selama dipakai, misalnya sewa cloud per bulan, listrik, dan jasa teknisi.

| | Server sendiri | Cloud (IaaS) |
|---|---|---|
| Jenis biaya utama | CapEx (beli di depan) + OpEx kecil (listrik, perawatan) | OpEx (sewa per bulan) |
| Uang di depan | besar | hampir nol |
| Biaya per bulan | tetap, walaupun server menganggur | naik turun sesuai sumber daya yang disewa |
| Menambah kapasitas | beli komponen atau server baru, perlu waktu | ubah ukuran VM dalam menit |
| Bila usaha berhenti | server tetap milik Anda, bisa dijual | hentikan sewa |

### Menghitung dengan simulator

Panel biaya di simulator `vmhost` memakai angka contoh berikut. Ganti dengan harga resmi penyedia pilihan Anda saat mengerjakan AFL-1.

- **Cloud:** Rp 150.000 per vCPU, Rp 75.000 per GB RAM, Rp 1.500 per GB disk, per bulan.
- **Server sendiri:** harga beli Rp 60.000.000 untuk umur 48 bulan, ditambah listrik dan perawatan Rp 1.000.000 per bulan.

Dengan dua VM awal (total 3 vCPU, 6 GB RAM, 70 GB disk), biaya cloud per bulan adalah 3 × 150.000 + 6 × 75.000 + 70 × 1.500. Biaya server sendiri per bulan adalah 60.000.000 ÷ 48 + 1.000.000. Hitung keduanya, lalu cocokkan dengan panel simulator.

### Titik impas

Perhatikan bentuk kedua biaya. Biaya server sendiri **tetap**: sama saja apakah servernya diisi dua VM atau enam. Biaya cloud **naik** setiap kali Anda menambah vCPU, RAM atau disk. Jadi untuk beban kecil, cloud cenderung lebih murah; untuk beban besar yang memakai server secara penuh dan terus-menerus, server sendiri cenderung lebih murah. Titik ketika keduanya sama disebut **titik impas** (*break-even point*).

### Faktor selain harga

Biaya bukan satu-satunya pertimbangan. Tulis juga faktor ini di AFL-1:

- **Ketergantungan internet.** Kasir yang memakai server di cloud berhenti total saat internet toko putus. Server di toko tetap melayani kasir walaupun internet mati.
- **Keterampilan dan waktu.** Server sendiri membutuhkan orang yang mengganti disk rusak, memasang UPS, dan menjaga ruangan.
- **Biaya tersembunyi cloud.** Transfer data keluar, alamat IP publik, backup dan snapshot sering ditagih terpisah.
- **Lokasi data.** Beberapa penyedia besar sudah punya pusat data di Jakarta. UU Pelindungan Data Pribadi juga mengatur transfer data pribadi ke luar wilayah Indonesia, jadi periksa lokasi penyimpanan untuk data pasien atau tamu.

<div class="misi" data-id="mg03-14" data-dec="0" data-h="2481781065" markdown="1">

Dengan dua VM awal dan harga contoh, berapa biaya **cloud** per bulan (Rupiah)?

<div class="petunjuk" markdown="1">Muat ulang halaman (F5) jika VM sudah Anda ubah. Lihat panel biaya, baris cloud per bulan, atau hitung 3 vCPU, 6 GB RAM dan 70 GB disk dengan harga contoh.</div>

</div>

<div class="misi" data-id="mg03-15" data-dec="0" data-h="2219215344" markdown="1">

Berapa biaya **server sendiri** per bulan?

<div class="petunjuk" markdown="1">Harga beli dibagi umur (bulan), ditambah listrik dan perawatan.</div>

</div>

<div class="misi" data-id="mg03-16" data-dec="0" data-h="3685844533" markdown="1">

Dengan dua VM awal, berapa Rupiah **per tahun** yang dihemat Sinar Jaya bila memilih cloud dibanding server sendiri?

<div class="petunjuk" markdown="1">Hitung selisih per bulan, lalu kalikan 12.</div>

</div>

<div class="misi" data-id="mg03-17" data-dec="0" data-h="3561198821" markdown="1">

Tahun depan toko online berkembang sehingga VM Sinar Jaya bertotal 8 vCPU, 24 GB RAM dan 300 GB disk. Berapa biaya cloud per bulan dengan harga contoh? (Setelah menghitung, bandingkan dengan biaya server sendiri.)

<div class="petunjuk" markdown="1">8 × 150.000 + 24 × 75.000 + 300 × 1.500.</div>

</div>

</details>

<details class="sub" markdown="1">
<summary><span class="sub-no">3.7</span> Mengenali mesin virtual dari dalam Linux <span class="sub-progres"></span></summary>

Di LK3 Anda membuktikan perbedaan mesin fisik dan VM dengan perintah. Kemampuan ini penting: vendor sering menyebut "server khusus" padahal yang Anda terima adalah VM, dan SO di dalamnya hanya melihat sumber daya yang dibagikan hypervisor.

### `systemd-detect-virt`

Perintah ini menebak jenis virtualisasi dari tanda-tanda yang ditinggalkan hypervisor:

| Keluaran | Artinya |
|---|---|
| `none` | tidak terdeteksi virtualisasi: mesin fisik |
| `kvm` atau `qemu` | VM di atas KVM/QEMU, misalnya Proxmox VE atau banyak penyedia cloud |
| `microsoft` | VM di Hyper-V atau Azure |
| `vmware` | VM di VMware |
| `oracle` | VM di VirtualBox |
| `amazon` | VM di AWS |
| `wsl` | Linux di dalam WSL pada Windows |
| `docker`, `lxc`, `podman` | kontainer |

Catatan untuk laptop Windows: Linux yang Anda jalankan lewat WSL2 sebenarnya berada di VM ringan buatan Hyper-V, sehingga hasilnya `wsl`, bukan `none`. Untuk memeriksa laptop Windows sendiri, buka Task Manager, tab Performance, bagian CPU: mesin fisik menampilkan baris *Virtualization: Enabled* (fitur VT-x/AMD-V aktif), sedangkan VM menampilkan *Virtual machine: Yes*.

### Membandingkan dua kondisi

Contoh berikut membandingkan PC lab berisi Ubuntu yang dipasang langsung (fisik) dengan VM `kasir-srv`:

```text
PC lab (fisik)                              kasir-srv (VM)
$ systemd-detect-virt                       $ systemd-detect-virt
none                                        kvm

$ lscpu                                     $ lscpu
CPU(s):               12                    CPU(s):               4
Model name:   AMD Ryzen 5 5500U ...         Model name:   Intel Xeon Processor (Icelake)
Thread(s) per core:   2                     Thread(s) per core:   1
Core(s) per socket:   6                     Core(s) per socket:   4
Virtualization:       AMD-V                 Hypervisor vendor:    KVM
                                            Virtualization type:  full
```

```text
$ free -h        (PC lab)
               total        used        free      shared  buff/cache   available
Mem:            15Gi       4.1Gi       5.9Gi       512Mi       5.0Gi        10Gi
Swap:          4.0Gi          0B       4.0Gi

$ df -h /        (kasir-srv)
Filesystem                         Size  Used Avail Use% Mounted on
/dev/mapper/ubuntu--vg-ubuntu--lv   38G   20G   16G  56% /
```

Tafsirannya: PC lab menampilkan baris `Virtualization: AMD-V`, artinya prosesornya **mampu menjadi host** VM. `kasir-srv` menampilkan `Hypervisor vendor: KVM`, artinya ia **adalah** VM. Nama model `Intel Xeon Processor (Icelake)` tanpa nomor seri juga khas CPU virtual. Jumlah CPU, memori dan disk di VM adalah jatah dari hypervisor, bukan kapasitas server fisiknya: dari dalam `kasir-srv` Anda tidak bisa melihat berapa inti yang dimiliki host. Pada `df -h`, ukuran 38G dikurangi Used dan Avail tidak persis nol karena sebagian kecil ruang dicadangkan sistem berkas untuk admin.

### `hostnamectl`: ringkasan dalam satu perintah

Perintah `hostnamectl` merangkum identitas yang Anda kumpulkan di LK1, termasuk jenis virtualisasi. Potongan keluarannya di `kasir-srv`:

```text
$ hostnamectl
 Static hostname: kasir-srv
  Virtualization: kvm
Operating System: Ubuntu 24.04.3 LTS
          Kernel: Linux 6.8.0-87-generic
    Architecture: x86-64
```

Satu perintah ini memuat nama host, jenis virtualisasi, distribusi dan kernel. Pakai sebagai pemeriksaan silang, tetapi tetap sertakan `systemd-detect-virt` dan `lscpu` di laporan karena LK3 memintanya.

### Dari tabel ke kalimat laporan

Kriteria bukti pengamatan Linux jenjang A meminta perbandingan dua kondisi. Tabel LK3 Anda sebaiknya diakhiri tafsiran seperti ini: "Server kasir adalah VM KVM dengan 4 vCPU dan 3,8 GiB RAM yang dibagikan hypervisor. Kapasitasnya bisa dinaikkan tanpa membeli perangkat keras selama host masih punya sisa, tetapi semua VM di host itu ikut berhenti bila host rusak, sehingga backup VM wajib."

<div class="misi" data-id="mg03-18" data-pilihan="Server berjalan di VM jenis KVM|Server sedang mati|Mesin fisik, bukan VM" data-h="4139844653" markdown="1">

Di PC lab, `systemd-detect-virt` menampilkan `none`. Artinya?

<div class="petunjuk" markdown="1">Perintah ini menyebut jenis virtualisasi. Jika tidak ada, ia menjawab none.</div>

</div>

<div class="misi" data-id="mg03-19" data-pilihan="Mesin ini adalah VM di KVM|Prosesor mesin ini mampu menjalankan VM sebagai host|Mesin ini adalah kontainer" data-h="3805218091" markdown="1">

`lscpu` di sebuah mesin menampilkan `Virtualization: AMD-V` dan tidak ada baris `Hypervisor vendor`. Apa kesimpulan yang benar?

<div class="petunjuk" markdown="1">Bedakan baris yang menunjukkan kemampuan prosesor dengan baris yang menunjukkan bahwa mesin ini berada di atas hypervisor.</div>

</div>

<div class="misi" data-id="mg03-20" data-h="766990729" markdown="1">

Anda menjalankan `systemd-detect-virt` di Ubuntu lewat WSL2 di laptop Windows. Apa keluaran yang Anda harapkan?

<div class="petunjuk" markdown="1">Lihat catatan untuk laptop Windows di subbab ini.</div>

</div>

</details>

<details class="sub akhir" markdown="1">
<summary>Rangkuman</summary>

- Virtualisasi membagi satu server fisik menjadi beberapa VM yang masing-masing punya SO sendiri: konsolidasi, isolasi, snapshot, lingkungan uji, dan perpindahan mudah. Harganya: semua VM bergantung pada satu host.
- Hypervisor tipe 1 dipasang langsung di perangkat keras (ESXi, Hyper-V, KVM/Proxmox VE); tipe 2 berjalan di atas SO host (VirtualBox, VMware Workstation).
- vCPU boleh overcommit dengan rasio wajar; RAM sebaiknya tidak; disk harus dipantau. Rasio overcommit = total vCPU ÷ inti fisik.
- Kontainer berbagi kernel host dan dipisah oleh namespace dan cgroup: ringan dan cepat, tetapi hanya untuk aplikasi yang cocok dengan kernel host. VM membawa kernel sendiri.
- Cloud: layanan mandiri, akses jaringan, sumber daya digabung, elastis, terukur. IaaS menyewakan VM, PaaS platform, SaaS aplikasi jadi.
- Tanggung jawab bersama: data dan hak akses pengguna selalu tanggung jawab usaha; di IaaS, SO juga tanggung jawab usaha.
- Server sendiri = CapEx dengan biaya bulanan tetap; cloud = OpEx yang naik sesuai sumber daya. Cloud cenderung murah untuk beban kecil, server sendiri untuk beban besar yang stabil. Pertimbangkan juga internet, keterampilan, biaya tersembunyi dan lokasi data.
- `systemd-detect-virt` dan baris `Hypervisor vendor` di `lscpu` membuktikan sebuah server adalah VM; bandingkan dengan mesin fisik untuk bukti yang kuat.

</details>

<details class="sub akhir" markdown="1">
<summary>Istilah penting</summary>

| Istilah | Arti |
|---|---|
| Virtualisasi | membagi satu komputer fisik menjadi beberapa komputer tiruan |
| Mesin virtual (VM) | komputer tiruan dengan CPU, memori, disk dan SO sendiri |
| Host / guest | komputer fisik / SO yang berjalan di dalam VM |
| Hypervisor | perangkat lunak yang membuat VM dan membagi sumber daya fisik |
| Tipe 1 / tipe 2 | hypervisor langsung di perangkat keras / di atas SO host |
| vCPU | CPU virtual yang dijadwalkan hypervisor ke inti fisik |
| Overcommit | membagikan sumber daya virtual melebihi kapasitas fisik |
| Steal time (`st`) | waktu vCPU menunggu karena inti fisik dipakai VM lain |
| Snapshot | salinan keadaan VM yang bisa dikembalikan |
| Kontainer | aplikasi terisolasi yang berbagi kernel host |
| Namespace / cgroup | fitur kernel untuk membatasi apa yang dilihat / berapa yang dipakai kontainer |
| IaaS / PaaS / SaaS | menyewa infrastruktur / platform / aplikasi jadi |
| Tanggung jawab bersama | pembagian kewajiban keamanan antara penyedia cloud dan pelanggan |
| CapEx / OpEx | belanja modal di depan / biaya operasional rutin |
| Titik impas | titik ketika biaya dua pilihan sama besar |

</details>

<details class="sub akhir" markdown="1">
<summary>Bacaan</summary>

- **Wajib.** R2 OSTEP, lampiran "Virtual Machine Monitors" (gratis di situs OSTEP): cara hypervisor menjalankan SO guest.
- **Wajib.** R3 Ubuntu Server documentation, bagian *Explanation › Virtualisation and containers*: "Introduction to virtualization" dan "Container tools overview".
- **Pendalaman.** R4 Silberschatz dkk., bab 18 "Virtual Machines": jenis hypervisor, kontainer dan dukungan perangkat keras.
- **Pendalaman.** R1 Tomsho, *Guide to Operating Systems*: bagian tentang virtualisasi dan cloud computing.
- **Sumber resmi untuk tugas.** NIST SP 800-145 "The NIST Definition of Cloud Computing"; halaman harga resmi penyedia cloud yang Anda pilih (cantumkan tanggal akses).

</details>


<div class="kode-selesai" data-week="3"></div>

## Di kelas

<details class="sub kelas" markdown="1">
<summary>LK3: Mesin fisik vs mesin virtual</summary>

<span class="lbl kind">Aktivitas kelas</span> Membuktikan perbedaan sumber daya yang dilihat SO di mesin fisik dan di VM.

1. Jalankan di laptop Anda (fisik) dan di VM/server kelas: `systemd-detect-virt`, `lscpu`, `free -h`, `df -h`.
2. Buat tabel: jumlah CPU, memori, disk, jenis virtualisasi pada keduanya.
3. Jelaskan siapa yang membagi sumber daya di VM (hypervisor) dan apa artinya bagi usaha: biaya, skala, pemeliharaan.

**Hasilnya:** Tabel perbandingan + tafsiran.

</details>

<details class="sub kelas" markdown="1">
<summary>Check-in: Draf profil infrastruktur</summary>

<span class="lbl kind">Check-in</span> Mendapat umpan balik sebelum dinilai.

1. Unggah draf (boleh belum lengkap) sebelum sesi.
2. Dosen memberi umpan balik tertulis memakai rubrik AFL-1.
3. Tulis daftar tindak lanjut: umpan balik apa, apa yang Anda ubah.

**Hasilnya:** Draf + catatan tindak lanjut umpan balik.

</details>


## Untuk tugas

Bab dan aktivitas minggu ini melatih kriteria berikut. Hasilnya dipakai langsung di laporan [<span class="lbl task" title="Profil Infrastruktur Sistem Informasi Kasus">AFL-1</span>](../tugas/afl-1.md); tidak ada tugas terpisah.

- <span class="lbl ind c3" title="Kualitas ide/gagasan">CPL-3.1</span> Penjelasan konsep SO
- <span class="lbl ind c3" title="Ketajaman analisis">CPL-3.2</span> Bukti pengamatan Linux
- <span class="lbl ind c2" title="Inisiatif dan Intensitas keterlibatan">CPL-2.1</span> Keterlibatan dalam eksplorasi
