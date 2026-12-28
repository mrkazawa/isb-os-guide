/* Modul 4 (ALP): server kasus untuk latihan penanganan insiden, dan rubrik penilaian diri/rekan.
 *   <div class="w" data-widget="incident" data-scenario="baseline|cpu|mem|disk|akses|acak" data-mode="latihan|gladi" [data-seed="7"]></div>
 *   <div class="w" data-widget="rubric" data-task="afl-1|afl-2|afl-3|alp" data-src="../../assets/data/rubrik.json"></div>
 * Goals: baseline-saved, inc-<cpu|mem|disk|akses>-fixed, inc-<..>-verified, inc-report, gladi-verified, rubric-done.
 * The simulation (createSim) and rubric scoring are pure functions, exported for node tests. */
(function () {
  "use strict";

  // =================================================================== helpers
  function rng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0; var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function pad(s, w) { s = String(s); while (s.length < w) s = " " + s; return s; }
  function rpad(s, w) { s = String(s); while (s.length < w) s += " "; return s; }
  function z2(n) { return (n < 10 ? "0" : "") + n; }
  function hms(sec) { sec = Math.floor(((sec % 86400) + 86400) % 86400); return z2(Math.floor(sec / 3600)) + ":" + z2(Math.floor(sec / 60) % 60) + ":" + z2(sec % 60); }
  function hm(sec) { return hms(sec).slice(0, 5).replace(":", "."); }
  function idn(x, d) { return Number(x).toFixed(d).replace(".", ","); }
  function ribu(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function words(s) { return String(s || "").trim().split(/\s+/).filter(Boolean).length; }
  // GiB -> df/du style (rounded up, like coreutils)
  function hum(g) {
    if (g <= 0) return "0";
    if (g >= 10) return Math.ceil(g) + "G";
    if (g >= 1) return (Math.ceil(g * 10) / 10).toFixed(1) + "G";
    var m = g * 1024;
    if (m >= 10) return Math.ceil(m) + "M";
    if (m >= 1) return (Math.ceil(m * 10) / 10).toFixed(1) + "M";
    return Math.max(4, Math.ceil(m * 1024 / 4) * 4) + "K";
  }
  function humMi(x) { return x >= 1024 ? (x / 1024).toFixed(1) + "Gi" : Math.round(x) + "Mi"; }
  function tokenize(s) {
    var out = [], re = /"([^"]*)"|'([^']*)'|(\S+)/g, m;
    while ((m = re.exec(s))) out.push(m[1] != null ? m[1] : (m[2] != null ? m[2] : m[3]));
    return out;
  }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function modeStr(m, dir) {
    var s = dir ? "d" : "-", f = "rwxrwxrwx";
    for (var i = 0; i < 9; i++) s += (m & (256 >> i)) ? f[i] : "-";
    return s;
  }
  // chmod mode: octal (640) or symbolic (o-r, go-rwx, u=rw,g=r,o=). Returns the new mode or null.
  function parseChmod(spec, cur) {
    if (/^[0-7]{3,4}$/.test(spec)) return parseInt(spec, 8) & 511;
    var m = cur, parts = spec.split(",");
    for (var i = 0; i < parts.length; i++) {
      var p = /^([ugoa]*)([+\-=])([rwx]*)$/.exec(parts[i]);
      if (!p) return null;
      var who = p[1] || "a", bits = 0, mask = 0;
      if (who.indexOf("a") >= 0) who = "ugo";
      ["u", "g", "o"].forEach(function (w, k) {
        if (who.indexOf(w) < 0) return;
        var sh = 6 - 3 * k;
        mask |= 7 << sh;
        if (p[3].indexOf("r") >= 0) bits |= 4 << sh;
        if (p[3].indexOf("w") >= 0) bits |= 2 << sh;
        if (p[3].indexOf("x") >= 0) bits |= 1 << sh;
      });
      if (p[2] === "+") m |= bits; else if (p[2] === "-") m &= ~bits; else m = (m & ~mask) | bits;
    }
    return m & 511;
  }

  // =================================================================== scenario data
  var METODE = ["Keluhan pengguna", "Data (ukur dulu)", "Akar masalah", "Prinsip SO", "Tindakan",
                "Verifikasi sebelum–sesudah", "Dampak dan pencegahan"];
  var KINDS = ["cpu", "mem", "disk", "akses"];
  var PRINSIP = [
    { id: "cpu", t: "Penjadwalan dan prioritas CPU" },
    { id: "mem", t: "Batas memori layanan" },
    { id: "disk", t: "Pengelolaan ruang penyimpanan" },
    { id: "akses", t: "Hak akses dan least privilege" }
  ];
  var SC = {
    baseline: {
      clock: 10 * 3600 + 5 * 60, judul: "Kondisi normal", who: "Tim TI", role: "catatan", av: "TI",
      msg: "Tidak ada keluhan. Rekam kondisi normal server sebagai pembanding sebelum insiden terjadi.",
      msgG: "Tidak ada keluhan.", causes: [], verify: []
    },
    cpu: {
      clock: 17 * 3600 + 4 * 60 + 10, judul: "Kasir lambat saat laporan harian berjalan", who: "Ani", role: "kasir", av: "A",
      msg: "Aplikasi kasir lambat sekali setiap laporan harian jalan (jam 17.00). Satu transaksi bisa 3 detik, antrean pembeli memanjang.",
      msgG: "Aplikasi kasir lambat sekali. Antrean pembeli memanjang.",
      causes: [
        { t: "laporan.service memakai hampir semua CPU, dengan prioritas yang sama dengan kasir", ok: true },
        { t: "RAM server habis", why: "free -m menunjukkan RAM sekitar 45% dan swap tidak terpakai. Bukan memori." },
        { t: "Disk server penuh", why: "df -h: partisi / sekitar 55%. Masih lega." },
        { t: "Aplikasi kasir rusak dan perlu dipasang ulang", why: "Kasir normal sebelum 17.00 dan lambat hanya saat laporan jalan. Lihat ps: siapa pemakai CPU terbesar?" },
        { t: "Database rusak", why: "mariadbd memakai CPU wajar. Pemakai CPU terbesar adalah proses lain." }
      ],
      p: "cpu",
      pWhy: "Penjadwal CPU membagi waktu prosesor menurut bobot (CPUWeight) dan batas (CPUQuota). Laporan tidak mendesak, jadi bobotnya diturunkan atau dibatasi agar kasir didahulukan.",
      pWrong: "Sumber daya yang habis di sini adalah waktu CPU. Lihat baris %Cpu(s) dan kolom %CPU di top.",
      verify: ["top", "ps", "vmstat", "uptime"],
      hint: "Turunkan bobot layanan laporan (CPUWeight) atau batasi CPU-nya (CPUQuota). Laporan ditunggu pemilik pukul 18.00, dan kasir jangan dimatikan.",
      prevOk: "CPUQuota/CPUWeight pada laporan.service tersimpan permanen, jadi laporan besok jam 17.00 tetap dibatasi.",
      prevNo: "Belum ada. Pengaturan pada laporan.service harus tersimpan (CPUWeight atau CPUQuota tanpa --runtime) agar besok laporan tidak mengganggu kasir lagi.",
      prevHint: "Saran: sudo systemctl set-property laporan.service CPUWeight=20"
    },
    mem: {
      clock: 13 * 3600 + 20 * 60 + 5, judul: "Aplikasi kasir mati sendiri", who: "Ani", role: "kasir", av: "A",
      msg: "Aplikasi kasir mati sendiri tadi siang, harus dibuka ulang. Dua transaksi hilang.",
      msgG: "Aplikasi kasir tiba-tiba tertutup. Sudah dua kali hari ini.",
      causes: [
        { t: "sinkron-stok terus menambah memori (bocor) sampai RAM dan swap habis, lalu kernel (OOM killer) mematikan kasir", ok: true },
        { t: "Aplikasi kasir sendiri yang boros memori", why: "pos stabil sekitar 800 MiB. Lihat ps --sort=-%mem: proses mana yang terus membesar?" },
        { t: "CPU server terlalu sibuk", why: "CPU naik karena kswapd0 sibuk memindahkan halaman ke swap. Itu gejala, bukan penyebab." },
        { t: "Kasir menutup aplikasi tanpa sengaja", why: "journalctl -k mencatat 'Out of memory: Killed process ... (pos)'. Kernel yang mematikannya." },
        { t: "Disk server penuh", why: "df -h normal, sekitar 55%." }
      ],
      p: "mem",
      pWhy: "Jika RAM dan swap habis, OOM killer di kernel mematikan proses, dan korbannya belum tentu penyebabnya. Batas memori per layanan (cgroup: MemoryMax dan MemorySwapMax) mengurung kebocoran di layanannya sendiri.",
      pWrong: "Lihat free -m dan journalctl -k: yang habis adalah memori.",
      verify: ["free", "vmstat", "top", "ps"],
      hint: "Pertolongan pertama: restart sinkron-stok. Pencegahan: batasi memorinya dengan MemoryMax dan MemorySwapMax.",
      prevOk: "MemoryMax pada sinkron-stok.service: kebocoran tidak bisa lagi menghabiskan RAM server. Vendor tetap perlu memperbaiki kebocorannya.",
      prevNo: "Belum ada. Restart hanya menunda: kebocoran kembali dalam sekitar 1 menit.",
      prevHint: "Saran: sudo systemctl set-property sinkron-stok.service MemoryMax=512M MemorySwapMax=0"
    },
    disk: {
      clock: 8 * 3600 + 15 * 60 + 20, judul: "Laporan bulanan gagal dibuat", who: "Citra", role: "akuntan", av: "C",
      msg: "Laporan bulanan gagal dibuat, muncul error 'No space left on device'. Hari ini batas kirim ke kantor pajak.",
      msgG: "Laporan bulanan gagal dibuat terus. Hari ini batas kirim ke kantor pajak.",
      causes: [
        { t: "/var/log/app/debug.log membengkak sampai 13G sehingga partisi / penuh", ok: true },
        { t: "Jurnal systemd terlalu besar", why: "journalctl --disk-usage: 1,4G. Besar, tetapi bukan penyebab utama. Lihat du di /var/log." },
        { t: "Folder laporan tidak boleh ditulis Citra", why: "Pesan errornya 'No space left on device', bukan 'Permission denied'." },
        { t: "RAM server habis", why: "free -m normal, sekitar 45%." },
        { t: "Database laporan rusak", why: "Database bisa dibaca. Yang gagal adalah menulis file karena ruang habis." }
      ],
      p: "disk",
      pWhy: "Sistem berkas punya kapasitas tetap dan SO tidak menghapus apa pun sendiri. Log harus dirotasi, dikompres dan dibatasi (logrotate) agar ruang tidak habis.",
      pWrong: "Pesannya 'No space left on device'. Lihat df -h.",
      verify: ["df", "du"],
      hint: "Dua langkah: kosongkan log yang masih ditulis (truncate), lalu pastikan rotasinya berjalan (logrotate) agar tidak penuh lagi. Rotasi menyalin berkas dulu, jadi gagal selama disk penuh.",
      prevOk: "logrotate aktif untuk /var/log/app: debug.log dirotasi dan dikompres, tidak bisa membengkak lagi.",
      prevNo: "Belum ada. Aplikasi terus menulis log debug, jadi disk akan penuh lagi tanpa rotasi.",
      prevHint: "Saran: setelah ruang kembali, sudo logrotate -f /etc/logrotate.d/app"
    },
    akses: {
      clock: 10 * 3600 + 30 * 60 + 40, judul: "Kasir bisa membuka data keuangan", who: "Dewi", role: "pemilik", av: "D",
      msg: "Kasir bisa membuka file keuangan. Ani tadi menyebut angka laba bulan lalu. Itu data rahasia.",
      msgG: "Kenapa kasir tahu angka laba toko? Itu harusnya rahasia.",
      causes: [
        { t: "keuangan.csv berizin 644 (semua pengguna boleh membaca) dan grupnya bukan keuangan", ok: true },
        { t: "Ani anggota grup keuangan", why: "id ani: grupnya hanya ani dan kasir." },
        { t: "Kata sandi Dewi bocor ke Ani", why: "Tidak perlu kata sandi: izin r untuk others membuat semua akun bisa membaca." },
        { t: "Ani punya hak sudo", why: "id ani tidak memuat grup sudo." },
        { t: "Server diserang dari luar", why: "Yang membaca adalah akun ani di server sendiri. Lihat ls -l." }
      ],
      p: "akses",
      pWhy: "Setiap file punya pemilik, grup dan izin rwx. Least privilege: hanya grup keuangan yang boleh membaca data keuangan, pengguna lain tidak.",
      pWrong: "Grafik server normal. Masalahnya siapa yang boleh membaca file.",
      verify: ["ani-denied"],
      hint: "Ganti grup file ke keuangan (chgrp), cabut izin baca untuk others (chmod 640), lalu uji dengan sudo -u ani cat.",
      prevOk: "File kini milik grup keuangan dengan izin tanpa akses others. Staf keuangan baru cukup dimasukkan ke grup keuangan.",
      prevNo: "Belum ada. Atur akses lewat grup keuangan, bukan lewat akun pribadi.",
      prevHint: "Saran: sudo chgrp keuangan /srv/kasus/data/keuangan.csv"
    }
  };

  var MEM_TOTAL = 3936, SWAP_TOTAL = 2047, RAM_CAP = 3820, OTHER_MEM = 380, MARIA_MEM = 450, POS_MEM = 800,
      SYNC_MEM = 160, SYNC_CAP = 3800, SYNC_LEAK = 30, OOM_SWAP = 1500;
  var DISK_USABLE = 35.95, FIXED_GB = 5.79, VARNL_GB = 6.9, LOGOTHER_GB = 0.03, APPLOG_GB = 0.12;
  var USERS = {
    root: { uid: 0, g: ["root"] }, it: { uid: 1000, g: ["it", "adm", "sudo"] },
    ani: { uid: 1001, g: ["ani", "kasir"] }, budi: { uid: 1002, g: ["budi", "gudang"] },
    citra: { uid: 1003, g: ["citra", "keuangan"] }, dewi: { uid: 1004, g: ["dewi", "keuangan"] },
    pos: { uid: 998, g: ["pos"] }, stok: { uid: 997, g: ["stok"] }, laporan: { uid: 996, g: ["laporan"] },
    mysql: { uid: 110, g: ["mysql"] }, "www-data": { uid: 33, g: ["www-data"] }
  };
  var GIDS = { root: 0, adm: 4, sudo: 27, "www-data": 33, mysql: 116, laporan: 996, stok: 997, pos: 998,
               it: 1000, ani: 1001, budi: 1002, citra: 1003, dewi: 1004, kasir: 1101, gudang: 1102, keuangan: 1103 };
  var UNITS = {
    pos: { desc: "Aplikasi kasir (POS)", file: "/etc/systemd/system/pos.service", exe: "/opt/pos/bin/pos --port 8080" },
    mariadb: { desc: "MariaDB 10.11.8 database server", file: "/usr/lib/systemd/system/mariadb.service", exe: "/usr/sbin/mariadbd" },
    laporan: { desc: "Laporan harian penjualan", file: "/etc/systemd/system/laporan.service", exe: "/opt/laporan/bin/laporan-harian --semua-cabang" },
    "sinkron-stok": { desc: "Sinkronisasi stok gudang-kasir", file: "/etc/systemd/system/sinkron-stok.service", exe: "/opt/sinkron/bin/sinkron-stok --interval 30" },
    nginx: { desc: "A high performance web server and a reverse proxy server", file: "/usr/lib/systemd/system/nginx.service", exe: "nginx: master process /usr/sbin/nginx" }
  };
  var FILE_TXT = {
    "/srv/kasus/data/keuangan.csv": ["bulan,omzet,hpp,laba_kotor,biaya_operasional,laba_bersih",
      "2026-09,412500000,301200000,111300000,52800000,58500000",
      "2026-10,398750000,292100000,106650000,53100000,53550000",
      "2026-11,441900000,318400000,123500000,54600000,68900000"],
    "/srv/kasus/data/stok.csv": ["kode,nama,stok,lokasi", "SMN-40,Semen 40 kg,312,Gudang A", "BTA-RNG,Bata ringan,4120,Gudang B",
      "CAT-5KG,Cat tembok 5 kg,86,Gudang A", "PIP-3/4,Pipa PVC 3/4,240,Gudang B"],
    "/srv/kasus/data/transaksi.csv": ["waktu,kasir,no_struk,total", "2026-12-17 08:05:11,ani,S-118201,245000",
      "2026-12-17 08:07:40,ani,S-118202,1260000", "2026-12-17 08:09:02,ani,S-118203,87500"],
    "/etc/logrotate.d/app": ["/var/log/app/*.log {", "    daily", "    maxsize 500M", "    rotate 7", "    compress",
      "    missingok", "    notifempty", "    copytruncate", "}"]
  };
  var DIAG_CHIPS = ["top -bn1 | head -15", "ps -eo pid,ni,%cpu,%mem,cmd --sort=-%cpu | head", "free -m", "vmstat 1 5", "df -h",
    "du -xh --max-depth=1 /var | sort -h", "journalctl -k --grep=oom | tail -5", "journalctl -u pos --since \"10 min ago\" | tail",
    "systemctl status pos", "ls -l /srv/kasus/data", "id ani", "sudo -u ani cat /srv/kasus/data/keuangan.csv"];
  var ACT_CHIPS = ["sudo renice +15 -p 2280", "sudo systemctl set-property laporan.service CPUQuota=30%", "sudo systemctl set-property laporan.service CPUWeight=20", "sudo kill 2280",
    "sudo kill 1312", "sudo systemctl restart sinkron-stok", "sudo systemctl set-property sinkron-stok.service MemoryMax=512M MemorySwapMax=0",
    "sudo journalctl --vacuum-size=200M", "sudo truncate -s 0 /var/log/app/debug.log", "sudo logrotate -f /etc/logrotate.d/app", "sudo rm /var/log/app/debug.log",
    "sudo chmod 640 /srv/kasus/data/keuangan.csv", "sudo chgrp keuangan /srv/kasus/data/keuangan.csv",
    "sudo chmod 777 /srv/kasus/data/keuangan.csv", "sudo systemctl restart pos"];
  var EXTRA_CMDS = ["ps -eo pid,ni,%cpu,%mem,cmd --sort=-%mem | head", "ps aux --sort=-%cpu | head", "free -h", "uptime", "nproc",
    "sudo du -xh --max-depth=1 /var/log | sort -h", "ls -lh /var/log/app", "journalctl --disk-usage", "journalctl -u laporan | tail",
    "journalctl -u sinkron-stok | tail", "systemctl status laporan", "systemctl status sinkron-stok", "systemctl list-units --type=service --state=running",
    "id citra", "id dewi", "getent group keuangan", "sudo -u citra cat /srv/kasus/data/keuangan.csv", "cat /etc/logrotate.d/app",
    "sudo logrotate -d /etc/logrotate.d/app", "help", "clear"];

  // =================================================================== simulation

  function createSim(o) {
    o = o || {};
    var seed = (o.seed >>> 0) || 12345;
    var R = rng(seed), RN = rng(seed ^ 0x5bd1e995);
    var mode = o.mode === "gladi" ? "gladi" : "latihan";
    var scen = o.scenario;
    if (mode === "gladi" || scen === "acak") scen = KINDS[Math.floor(R() * KINDS.length)];
    if (!SC[scen]) scen = "baseline";
    var D = SC[scen];
    var akses = scen === "akses";
    var S = {
      scen: scen, mode: mode, t: 0,
      pos: { pid: 1312, up: true, nice: 0, weight: 100, quota: null, memMax: null, ramp: POS_MEM,
             since: scen === "mem" ? 13 * 3600 + 15 * 60 + 31 : 8 * 3600 + 2 * 60 + 11, restartAt: 0, down: null, downAt: 0 },
      maria: { pid: 902, up: true, since: 8 * 3600 + 1 * 60 + 40, downAt: 0 },
      lap: { pid: 2280, up: scen === "cpu", nice: 0, weight: 100, quota: null, progress: 10, since: 17 * 3600, state: scen === "cpu" ? "running" : "idle", downAt: 0 },
      sync: { pid: 2417, up: true, rss: scen === "mem" ? 2900 : SYNC_MEM, leak: scen === "mem", memMax: null, memHigh: null, swapMax: null,
              since: 8 * 3600 + 2 * 60 + 30, restartAt: 0, down: null, downAt: 0, kills: 0 },
      persist: {}, swap: 0, nextPid: 3105,
      dsk: { srv: scen === "disk" ? 8.93 : 5.4, journal: 1.4, debug: 0.08, gz: 0.02, debugMode: scen === "disk", rotate: scen !== "disk" },
      files: {
        "/srv/kasus/data/keuangan.csv": { o: "dewi", g: akses ? "dewi" : "keuangan", m: akses ? 420 : 416, size: 48213, mt: "Dec 17 08:12" },
        "/srv/kasus/data/stok.csv": { o: "budi", g: "gudang", m: 436, size: 912337, mt: "Dec 16 16:58" },
        "/srv/kasus/data/transaksi.csv": { o: "pos", g: "kasir", m: 432, size: 1404211, mt: "Dec 17 " + hm(D.clock).replace(".", ":") }
      },
      logs: [], st: [true, false, false, false, false, false, false], missData: false,
      acted: false, diagCount: 0, firstCmdT: null, fixedT: null, fixedNow: false, verifyT: null, allT: null,
      cause: null, principle: null, impact: "", before: null, after: null, actions: [], pen: {}, warned: {},
      oomCount: 0, ended: false, ev: { goals: [], notes: [] }
    };
    if (scen === "disk") S.dsk.debug = DISK_USABLE - (FIXED_GB + S.dsk.srv + VARNL_GB + LOGOTHER_GB + APPLOG_GB + S.dsk.journal + S.dsk.gz);
    S.swap = swapTarget();
    var causes = shuffle(D.causes || [], R);
    seedLogs();

    // ---------------------------------------------------------------- model
    function clock() { return D.clock + S.t; }
    function posRss() { return S.pos.up ? Math.min(POS_MEM, S.pos.ramp) : 0; }
    function memUsed() { return OTHER_MEM + (S.maria.up ? MARIA_MEM : 0) + posRss() + (S.sync.up ? S.sync.rss : 0); }
    function swapTarget() { return clamp(memUsed() - RAM_CAP, 0, SWAP_TOTAL); }
    function ramUsed() { return clamp(memUsed() - S.swap, 0, RAM_CAP); }
    function ramPct() { return ramUsed() / MEM_TOTAL * 100; }
    function syncRes() { return S.sync.up ? Math.max(120, S.sync.rss - S.swap * 0.92) : 0; }
    function diskUsed() { var d = S.dsk; return FIXED_GB + d.srv + VARNL_GB + LOGOTHER_GB + APPLOG_GB + d.journal + d.debug + d.gz; }
    function diskFree() { return Math.max(0, DISK_USABLE - diskUsed()); }
    function diskPct() { return Math.min(100, diskUsed() / DISK_USABLE * 100); }
    function diskFull() { return diskFree() < 0.005; }
    function swapping() { return S.swap > 200 && ramPct() > 90; }
    function lapUse() { if (!S.lap.up) return 0; return Math.min(340, S.lap.quota != null ? S.lap.quota : 9999); }
    function ratio() {
      // kasir dan laporan ada di dua cgroup: hanya bobot cgroup yang dibandingkan, nice proses tidak berpengaruh
      var wl = Math.pow(S.lap.weight / 100, 2.5), wp = Math.pow(S.pos.weight / 100, 2.5);
      return Math.min(1, wl / wp);
    }
    function respModel() {
      if (!S.pos.up || !S.maria.up) return null;
      var r = 118, U = lapUse();
      if (U > 0) { var b = 170 + 0.05 * U, p = clamp((U - 200) / 140, 0, 1); r = b + (2400 - b) * p * ratio(); }
      if (S.pos.quota != null && S.pos.quota < 40) r *= 40 / Math.max(5, S.pos.quota);
      if (swapping()) r = Math.max(r, 1450); else if (ramPct() > 85) r = Math.max(r, 420);
      if (S.pos.ramp < POS_MEM) r = Math.max(r, 600);
      if (diskFull()) r = Math.max(r, 640);
      return r;
    }
    function baseProcs() {
      var resp = respModel(), L = [];
      var posCpu = 36 * (resp ? clamp(300 / resp, 0.3, 1) : 1) + (S.dsk.debugMode ? 8 : 0);
      if (S.pos.up) L.push({ pid: S.pos.pid, user: "pos", ni: S.pos.nice, cpu: posCpu, res: posRss(), cmd: UNITS.pos.exe, comm: "pos", time: "131:03.20", virt: 4821340, shr: 41232 });
      if (S.maria.up) L.push({ pid: 902, user: "mysql", ni: 0, cpu: 30, res: MARIA_MEM, cmd: UNITS.mariadb.exe, comm: "mariadbd", time: "88:41.07", virt: 1622340, shr: 23810 });
      if (S.sync.up) L.push({ pid: S.sync.pid, user: "stok", ni: 0, cpu: 4, res: syncRes(), cmd: UNITS["sinkron-stok"].exe, comm: "sinkron-stok", time: "12:09.55", virt: Math.round(S.sync.rss * 1100 + 300000), shr: 9120 });
      L.push({ pid: 845, user: "www-data", ni: 0, cpu: 2, res: 14, cmd: "nginx: worker process", comm: "nginx", time: "3:12.40", virt: 56420, shr: 7310 });
      L.push({ pid: 412, user: "root", ni: 0, cpu: S.dsk.debugMode ? 3 : 1, res: 58, cmd: "/usr/lib/systemd/systemd-journald", comm: "systemd-journal", time: "4:51.02", virt: 82140, shr: 50100 });
      if (swapping()) L.push({ pid: 67, user: "root", ni: 0, cpu: 17, res: 0, cmd: "[kswapd0]", comm: "kswapd0", time: "21:40.13", virt: 0, shr: 0 });
      L.push({ pid: 1, user: "root", ni: 0, cpu: 0.3, res: 13, cmd: "/sbin/init", comm: "systemd", time: "0:41.88", virt: 22740, shr: 9480 });
      L.push({ pid: 688, user: "root", ni: 0, cpu: 0.1, res: 9, cmd: "sshd: /usr/sbin/sshd -D [listener] 0 of 10-100 startups", comm: "sshd", time: "0:02.10", virt: 12040, shr: 7900 });
      L.push({ pid: 3001, user: "it", ni: 0, cpu: 0, res: 5, cmd: "-bash", comm: "bash", time: "0:00.21", virt: 8780, shr: 3600 });
      var other = 0; L.forEach(function (p) { other += p.cpu; });
      if (S.lap.up) {
        var lu = Math.min(lapUse(), 392 - other);
        L.push({ pid: S.lap.pid, user: "laporan", ni: S.lap.nice, cpu: lu, res: 310, cmd: UNITS.laporan.exe, comm: "laporan-harian", time: "13:27.61", virt: 912400, shr: 12060 });
      }
      return L;
    }
    function cpuModel() {
      var s = 0; baseProcs().forEach(function (p) { s += p.cpu; });
      return Math.min(98, s / 4 + 2);
    }
    function procs() {
      return baseProcs().map(function (p) {
        var q = {}; for (var k in p) q[k] = p[k];
        q.cpu = Math.max(0, p.cpu * (1 + (RN() - 0.5) * 0.16));
        q.mem = p.res / MEM_TOTAL * 100;
        return q;
      });
    }
    function load1() { var s = 0; baseProcs().forEach(function (p) { s += p.cpu; }); return s / 100 + (swapping() ? 2.1 : 0) + (diskFull() ? 0.4 : 0); }
    function metrics() {
      var nz = function (s) { return (RN() - 0.5) * 2 * s; };
      var r = respModel();
      return {
        cpu: clamp(cpuModel() + nz(1.5), 1, 99.5), ram: clamp(ramPct() + nz(0.4), 1, 99.6), swap: S.swap,
        disk: clamp(diskPct() + nz(0.04), 0, 100), resp: r == null ? null : Math.max(40, r * (1 + nz(0.06))),
        posUp: S.pos.up
      };
    }
    function keu() { return S.files["/srv/kasus/data/keuangan.csv"]; }
    function canRead(user, f) {
      if (user === "root") return true;
      var u = USERS[user]; if (!u) return false;
      if (f.o === user) return !!(f.m & 256);
      if (u.g.indexOf(f.g) >= 0) return !!(f.m & 32);
      return !!(f.m & 4);
    }

    function isFixed() {
      switch (scen) {
        case "cpu": var r = respModel(); return S.lap.up && r != null && r < 300;
        case "mem":
          var lim = S.sync.memMax != null ? S.sync.memMax : S.sync.memHigh;
          return lim != null && lim >= 256 && lim <= 1536 && S.pos.up && S.maria.up;
        case "disk": return diskPct() < 90 && S.pos.up && S.maria.up;
        case "akses": var f = keu(); return !canRead("ani", f) && canRead("citra", f) && canRead("dewi", f) && !(f.m & 2);
      }
      return false;
    }
    function healthy() { return isFixed() && (scen !== "mem" || ramPct() < 85); }
    function prevention() {
      switch (scen) {
        case "cpu": return (S.lap.quota != null && S.lap.quota <= 200 && S.persist.lapQuota) ||
                           (S.lap.weight <= 50 && S.persist.lapWeight) || (S.pos.weight >= 500 && S.persist.posWeight);
        case "mem": return !!S.persist.syncMem && isFixedMemLimit();
        case "disk": return S.dsk.rotate;
        case "akses": return keu().g === "keuangan" && isFixed();
      }
      return false;
    }
    function isFixedMemLimit() { var lim = S.sync.memMax != null ? S.sync.memMax : S.sync.memHigh; return lim != null && lim >= 256 && lim <= 1536; }

    // ---------------------------------------------------------------- events, logs, penalties
    function note(type, text) { if (type === "hint" && mode === "gladi") return; S.ev.notes.push({ type: type, text: text }); }
    function goal(g) { S.ev.goals.push(g); }
    function once(key, type, text) { if (S.warned[key]) return; S.warned[key] = true; note(type, text); }
    function penalty(key, label, v, cap) {
      var p = S.pen[key] || (S.pen[key] = { label: label, v: 0 });
      p.v = Math.min(cap || v, p.v + v);
    }
    function log(src, unit, msg, t) { S.logs.push({ t: t == null ? clock() : t, src: src, unit: unit, msg: msg }); if (S.logs.length > 500) S.logs.splice(0, S.logs.length - 500); }
    function sysd(unit, msg, t) { log("systemd[1]", unit, msg, t); }
    function seedLogs() {
      var c = D.clock;
      sysd("mariadb", "Started mariadb.service - MariaDB 10.11.8 database server.", 8 * 3600 + 101);
      sysd("pos", "Started pos.service - Aplikasi kasir (POS).", 8 * 3600 + 131);
      if (scen === "cpu") {
        sysd("laporan", "Started laporan.service - Laporan harian penjualan.", 17 * 3600);
        log("laporan-harian[2280]", "laporan", "mulai laporan harian 8 cabang", 17 * 3600 + 1);
        for (var i = 0; i < 8; i++) log("pos[1312]", "pos", "WARN POST /api/transaksi selesai " + (2280 + Math.round(R() * 260)) + " ms (batas 500 ms)", 17 * 3600 + 20 + i * 28);
      } else if (scen === "mem") {
        [[12 * 3600 + 41 * 60 + 7, 1098, 1187], [13 * 3600 + 15 * 60 + 11, 1187, 1312]].forEach(function (e) {
          kernelOom(e[1], 4680 * 256, e[0]);
          sysd("pos", "pos.service: A process of this unit has been killed by the OOM killer.", e[0]);
          sysd("pos", "pos.service: Main process exited, code=killed, status=9/KILL", e[0]);
          sysd("pos", "pos.service: Failed with result 'oom-kill'.", e[0]);
          sysd("pos", "pos.service: Scheduled restart job, restart counter is at " + (e[1] === 1098 ? 1 : 2) + ".", e[0] + 20);
          sysd("pos", "Started pos.service - Aplikasi kasir (POS).", e[0] + 20);
        });
        for (var j = 0; j < 6; j++) log("pos[1312]", "pos", "WARN POST /api/transaksi selesai " + (1300 + Math.round(R() * 500)) + " ms (batas 500 ms)", c - 280 + j * 45);
        for (var k = 0; k < 5; k++) log("sinkron-stok[2417]", "sinkron-stok", "cache item: " + (31000 + k * 1800) + " entri (tidak pernah dikosongkan)", c - 600 + k * 120);
      } else if (scen === "disk") {
        for (var a = 0; a < 6; a++) log("pos[1312]", "pos", "ERROR simpan struk gagal: write /var/lib/pos/antrian/struk-" + (118230 + a) + ".json: no space left on device", c - 300 + a * 50);
        sysd("laporan", "Started laporan.service - Laporan harian penjualan.", c - 140);
        log("laporan-harian[2290]", "laporan", "laporan bulanan 2026-11: gagal menulis /srv/kasus/laporan/2026-11.pdf: No space left on device", c - 132);
        sysd("laporan", "laporan.service: Main process exited, code=exited, status=1/FAILURE", c - 132);
        sysd("laporan", "laporan.service: Failed with result 'exit-code'.", c - 132);
      } else {
        for (var b = 0; b < 6; b++) log("pos[1312]", "pos", "INFO POST /api/transaksi selesai " + (105 + Math.round(R() * 30)) + " ms", c - 300 + b * 50);
      }
      for (var s = 0; s < 4; s++) if (scen !== "mem") log("sinkron-stok[2417]", "sinkron-stok", "sinkron 412 item gudang -> kasir selesai", c - 240 + s * 60);
      S.logs.sort(function (x, y) { return x.t - y.t; });
    }
    function kernelOom(pid, rssK, t) {
      log("kernel", "kernel", "sinkron-stok invoked oom-killer: gfp_mask=0x140cca(GFP_HIGHUSER_MOVABLE|__GFP_COMP), order=0, oom_score_adj=-900", t);
      log("kernel", "kernel", "oom-kill:constraint=CONSTRAINT_NONE,nodemask=(null),cpuset=/,mems_allowed=0,global_oom,task_memcg=/system.slice/pos.service,task=pos,pid=" + pid + ",uid=998", t);
      log("kernel", "kernel", "Out of memory: Killed process " + pid + " (pos) total-vm:4821340kB, anon-rss:" + rssK + "kB, file-rss:0kB, shmem-rss:0kB, UID:998 pgtables:3120kB oom_score_adj:0", t);
    }

    // ---------------------------------------------------------------- service state changes
    function posDown(reason) {
      if (!S.pos.up) return;
      S.pos.up = false; S.pos.down = reason; S.pos.downAt = clock();
      var auto = reason === "oom" || reason === "kill9" || reason === "cgroup";
      S.pos.restartAt = auto ? S.t + 20 : 0;
      if (reason === "oom" || reason === "cgroup") {
        sysd("pos", "pos.service: A process of this unit has been killed by the OOM killer.");
        sysd("pos", "pos.service: Main process exited, code=killed, status=9/KILL");
        sysd("pos", "pos.service: Failed with result 'oom-kill'.");
      } else if (reason === "kill9") {
        sysd("pos", "pos.service: Main process exited, code=killed, status=9/KILL");
        sysd("pos", "pos.service: Failed with result 'signal'.");
      } else {
        sysd("pos", "Stopping pos.service - Aplikasi kasir (POS)...");
        sysd("pos", "pos.service: Deactivated successfully.");
        sysd("pos", "Stopped pos.service - Aplikasi kasir (POS).");
      }
      S.swap = Math.min(S.swap, swapTarget());
    }
    function posUp() {
      if (S.pos.down) S.pos.pid = S.nextPid++;
      S.pos.up = true; S.pos.down = null; S.pos.ramp = 300; S.pos.nice = 0; S.pos.since = clock(); S.pos.restartAt = 0;
      sysd("pos", "Started pos.service - Aplikasi kasir (POS).");
    }
    function syncDown(reason) {
      if (!S.sync.up) return;
      S.sync.up = false; S.sync.down = reason; S.sync.downAt = clock();
      if (reason === "cgroup") {
        S.sync.kills++;
        log("kernel", "kernel", "Memory cgroup out of memory: Killed process " + S.sync.pid + " (sinkron-stok) total-vm:" + Math.round(S.sync.rss * 1100 + 300000) + "kB, anon-rss:" + Math.round(Math.min(S.sync.rss, S.sync.memMax) * 1024) + "kB, file-rss:0kB, shmem-rss:0kB, UID:997 pgtables:1204kB oom_score_adj:-900");
        sysd("sinkron-stok", "sinkron-stok.service: A process of this unit has been killed by the OOM killer.");
        sysd("sinkron-stok", "sinkron-stok.service: Failed with result 'oom-kill'.");
      } else if (reason === "kill") {
        sysd("sinkron-stok", "sinkron-stok.service: Main process exited, code=killed, status=15/TERM");
      }
      S.sync.restartAt = reason === "stop" ? 0 : S.t + 5;
      S.swap = Math.min(S.swap, swapTarget());
    }
    function syncUp() {
      S.sync.pid = S.nextPid++; S.sync.up = true; S.sync.down = null; S.sync.rss = SYNC_MEM; S.sync.since = clock(); S.sync.restartAt = 0;
      if (S.sync.kills <= 1 || S.sync.kills % 5 === 0) sysd("sinkron-stok", "Started sinkron-stok.service - Sinkronisasi stok gudang-kasir.");
    }
    function lapDown(reason) {
      if (!S.lap.up) return;
      S.lap.up = false; S.lap.state = reason; S.lap.downAt = clock();
      if (reason === "killed") {
        sysd("laporan", "laporan.service: Main process exited, code=killed, status=15/TERM");
        sysd("laporan", "laporan.service: Failed with result 'signal'.");
      } else if (reason === "done") {
        log("laporan-harian[" + S.lap.pid + "]", "laporan", "laporan harian selesai: /srv/kasus/laporan/harian-2026-12-17.pdf");
        sysd("laporan", "laporan.service: Deactivated successfully.");
      }
    }
    function lapUp() {
      S.lap.pid = S.lap.state === "idle" && scen === "cpu" ? 2280 : S.nextPid++;
      S.lap.up = true; S.lap.state = "running"; S.lap.nice = 0; S.lap.progress = 0; S.lap.since = clock();
      sysd("laporan", "Started laporan.service - Laporan harian penjualan.");
    }
    function enforceLimits() {
      var lim = S.sync.memMax;
      if (S.sync.up && lim != null && S.sync.rss > lim) syncDown("cgroup");
      if (S.sync.up && S.sync.memHigh != null && S.sync.rss > S.sync.memHigh) S.sync.rss = S.sync.memHigh;
      if (S.pos.up && S.pos.memMax != null && posRss() > S.pos.memMax) {
        log("kernel", "kernel", "Memory cgroup out of memory: Killed process " + S.pos.pid + " (pos) total-vm:4821340kB, anon-rss:" + Math.round(posRss() * 1024) + "kB, file-rss:0kB, shmem-rss:0kB, UID:998 pgtables:3120kB oom_score_adj:0");
        posDown("cgroup");
        once("posmem", "bad", "MemoryMax pos terlalu kecil: kernel mematikan kasir di dalam batasnya sendiri.");
        penalty("posmem", "Batas memori kasir terlalu kecil (kasir mati)", 10, 10);
      }
    }

    // ---------------------------------------------------------------- tick (1 simulated second)
    function tick() {
      if (S.ended) return;
      S.t += 1;
      if (!S.pos.up && S.pos.restartAt && S.t >= S.pos.restartAt) {
        sysd("pos", "pos.service: Scheduled restart job, restart counter is at " + (S.oomCount + 2) + ".");
        posUp();
      }
      if (S.pos.up && S.pos.ramp < POS_MEM) S.pos.ramp = Math.min(POS_MEM, S.pos.ramp + 50);
      if (!S.sync.up && S.sync.restartAt && S.t >= S.sync.restartAt) syncUp();
      if (S.sync.up && S.sync.leak) S.sync.rss = Math.min(SYNC_CAP, S.sync.rss + SYNC_LEAK);
      enforceLimits();
      var tg = swapTarget();
      S.swap = tg >= S.swap ? tg : Math.max(tg, S.swap - 20);
      if (S.swap >= OOM_SWAP && S.pos.up) {
        S.oomCount++;
        kernelOom(S.pos.pid, Math.round(posRss() * 1024), clock());
        posDown("oom");
        S.swap = swapTarget();
        note("bad", hms(clock()) + " OOM killer mematikan kasir (pos). Transaksi yang sedang berjalan hilang.");
      }
      if (S.lap.up) {
        S.lap.progress += lapUse() / 340 * 100 / 2400;
        if (S.t % 60 === 0) log("laporan-harian[" + S.lap.pid + "]", "laporan", "memproses cabang " + Math.min(8, 1 + Math.floor(S.lap.progress / 12.5)) + "/8");
        if (S.lap.progress >= 100) lapDown("done");
      }
      var d = S.dsk;
      if (d.debugMode && S.pos.up) d.debug += Math.min(0.02, diskFree());
      if (d.rotate && d.debug > 0.5) { d.gz = Math.max(d.gz, Math.min(0.9, d.gz + d.debug * 0.05)); d.debug = 0; }
      if (S.t % 15 === 0 && S.pos.up) {
        var r = respModel();
        if (diskFull()) log("pos[" + S.pos.pid + "]", "pos", "ERROR simpan struk gagal: write /var/lib/pos/antrian/struk-" + (118300 + S.t) + ".json: no space left on device");
        else if (r != null && r > 500) log("pos[" + S.pos.pid + "]", "pos", "WARN POST /api/transaksi selesai " + Math.round(r * (1 + (RN() - 0.5) * 0.1)) + " ms (batas 500 ms)");
        else if (S.t % 60 === 0 && r != null) log("pos[" + S.pos.pid + "]", "pos", "INFO POST /api/transaksi selesai " + Math.round(r) + " ms");
      }
      if (S.t % 30 === 0 && S.sync.up) log("sinkron-stok[" + S.sync.pid + "]", "sinkron-stok", S.sync.leak ? "cache item: " + (40000 + Math.round(S.sync.rss * 12)) + " entri (tidak pernah dikosongkan)" : "sinkron 412 item gudang -> kasir selesai");
      if (scen === "disk" && S.fixedT != null && !d.rotate && diskPct() > 85) once("refill", "warn", "Disk naik lagi ke " + Math.round(diskPct()) + "%: debug.log tumbuh kembali karena tidak ada rotasi.");
      if (scen === "mem" && S.warned.restartSync && !isFixedMemLimit() && ramPct() > 93) once("leakback", "warn", "RAM kembali di atas 93%: kebocoran sinkron-stok kembali. Restart hanya menunda.");
      checkState();
    }

    function checkState() {
      var fx = isFixed();
      S.fixedNow = fx;
      if (fx && S.fixedT == null) {
        S.fixedT = S.t; S.st[4] = true;
        if (scen !== "baseline") goal("inc-" + scen + "-fixed");
        note("ok", "Tindakan berhasil: gejala hilang. Sekarang ukur ulang untuk membuktikannya (verifikasi).");
      }
      if (S.allT == null && S.st.every(Boolean)) {
        S.allT = S.t; goal("inc-report");
        note("ok", "Ketujuh langkah selesai. Salin laporannya untuk laporan ALP dan log belajar.");
      }
    }

    // ---------------------------------------------------------------- command outputs
    function R0(lines, err, kind) { return { lines: lines || [], err: !!err, kind: kind || "none", acted: false, vkey: null }; }
    function diag(lines, vkey) { var r = R0(lines, false, "diag"); r.vkey = vkey; return r; }
    function act(lines) { var r = R0(lines, false, "act"); r.acted = true; return r; }
    function jdate(t) { return "Dec 17 " + hms(t); }
    function ago(t) {
      var s = Math.max(0, clock() - t);
      if (s < 60) return s + "s ago";
      if (s < 3600) return Math.floor(s / 60) + "min ago";
      return Math.floor(s / 3600) + "h " + Math.floor(s / 60) % 60 + "min ago";
    }

    function outTop() {
      var P = procs().sort(function (a, b) { return b.cpu - a.cpu; });
      var tot = 0, niced = 0; P.forEach(function (p) { tot += p.cpu; if (p.ni > 0) niced += p.cpu; });
      var us = Math.min(96, (tot - niced) / 4), ni = Math.min(96 - us, niced / 4), sy = 2.6, wa = swapping() ? 14.2 : (S.dsk.debugMode ? 2.1 : 0.3);
      var id = Math.max(0, 100 - us - ni - sy - wa - 0.2);
      var l = load1(), used = ramUsed(), avail = MEM_TOTAL - used, cache = Math.max(60, Math.round(avail * 0.78)), free = Math.max(20, avail - Math.round(avail * 0.7));
      var run = P.filter(function (p) { return p.cpu > 60; }).length + 1;
      var L = [
        "top - " + hms(clock()) + " up 12 days,  3:41,  1 user,  load average: " + l.toFixed(2) + ", " + (l * 0.92).toFixed(2) + ", " + (l * 0.61).toFixed(2),
        "Tasks: 143 total,   " + run + " running, " + (143 - run) + " sleeping,   0 stopped,   0 zombie",
        "%Cpu(s): " + pad(us.toFixed(1), 4) + " us, " + pad(sy.toFixed(1), 4) + " sy, " + pad(ni.toFixed(1), 4) + " ni, " + pad(id.toFixed(1), 4) + " id, " + pad(wa.toFixed(1), 4) + " wa,  0.0 hi,  0.2 si,  0.0 st",
        "MiB Mem :   3936.0 total, " + pad(free.toFixed(1), 8) + " free, " + pad(used.toFixed(1), 8) + " used, " + pad(cache.toFixed(1), 8) + " buff/cache",
        "MiB Swap:   2047.0 total, " + pad((SWAP_TOTAL - S.swap).toFixed(1), 8) + " free, " + pad(S.swap.toFixed(1), 8) + " used. " + pad(avail.toFixed(1), 8) + " avail Mem",
        "",
        "    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND"
      ];
      P.forEach(function (p) {
        L.push(pad(p.pid, 7) + " " + rpad(p.user, 9) + pad(20 + p.ni, 3) + " " + pad(p.ni, 3) + " " + pad(p.virt, 7) + " " +
          pad(Math.round(p.res * 1024), 6) + " " + pad(p.shr, 6) + " " + (p.cpu > 50 ? "R" : (p.comm === "kswapd0" ? "R" : "S")) + " " +
          pad(p.cpu.toFixed(1), 5) + " " + pad(p.mem.toFixed(1), 5) + " " + pad(p.time, 9) + " " + p.comm);
      });
      return L;
    }
    var PSCOL = {
      pid: ["PID", 7, function (p) { return p.pid; }], ni: ["NI", 3, function (p) { return p.ni; }],
      "%cpu": ["%CPU", 4, function (p) { return p.cpu < 100 ? p.cpu.toFixed(1) : Math.round(p.cpu); }],
      "%mem": ["%MEM", 4, function (p) { return p.mem.toFixed(1); }], user: ["USER", -8, function (p) { return p.user; }],
      rss: ["RSS", 7, function (p) { return Math.round(p.res * 1024); }], comm: ["COMMAND", 0, function (p) { return p.comm; }],
      cmd: ["CMD", 0, function (p) { return p.cmd; }], args: ["COMMAND", 0, function (p) { return p.cmd; }],
      stat: ["STAT", -4, function (p) { return p.cpu > 50 ? "R" : "S" + (p.ni > 0 ? "N" : ""); }]
    };
    PSCOL.pcpu = PSCOL["%cpu"]; PSCOL.pmem = PSCOL["%mem"];
    function outPs(args) {
      var P = procs(), j = args.join(" "), sm = /--sort[= ](-?)([%\w]+)/.exec(j);
      if (sm) {
        var key = sm[2] === "pcpu" ? "%cpu" : sm[2] === "pmem" ? "%mem" : sm[2], dir = sm[1] ? -1 : 1;
        var f = key === "%cpu" ? "cpu" : key === "%mem" || key === "rss" ? "mem" : key === "pid" ? "pid" : key === "ni" ? "ni" : null;
        if (!f) return R0(["error: unknown sort specifier"], true);
        P.sort(function (a, b) { return dir * (a[f] - b[f]); });
      } else P.sort(function (a, b) { return a.pid - b.pid; });
      if (/\baux\b/.test(j) && !/-[eo]/.test(j.replace(/--sort\S*/, ""))) {
        var L = ["USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND"];
        P.forEach(function (p) {
          L.push(rpad(p.user, 10) + pad(p.pid, 7) + " " + pad(p.cpu < 100 ? p.cpu.toFixed(1) : Math.round(p.cpu), 4) + " " + pad(p.mem.toFixed(1), 4) + " " +
            pad(p.virt, 6) + " " + pad(Math.round(p.res * 1024), 5) + " ?        " + rpad(p.cpu > 50 ? "R" : "Ss", 4) + " 08:02 " + pad(p.time.split(".")[0], 6) + " " + p.cmd);
        });
        return diag(L, "ps");
      }
      var om = /-(?:e?o|o)\s+(\S+)/.exec(j) || /-eo(\S+)/.exec(j);
      var cols = om ? om[1].split(",") : ["pid", "tty", "time", "cmd"];
      if (!om) return diag(["    PID TTY          TIME CMD", "   3001 pts/0    00:00:00 bash", "   " + (3100 + S.t % 90) + " pts/0    00:00:00 ps"], "ps");
      for (var i = 0; i < cols.length; i++) if (!PSCOL[cols[i]]) return R0(["error: unknown user-defined format specifier \"" + cols[i] + "\"", "", "Usage:", " ps [options]"], true);
      var fmt = function (c, v) { var w = PSCOL[c][1]; return w > 0 ? pad(v, w) : w < 0 ? rpad(v, -w) : String(v); };
      var out = [cols.map(function (c) { return fmt(c, PSCOL[c][0]); }).join(" ")];
      P.forEach(function (p) { out.push(cols.map(function (c) { return fmt(c, PSCOL[c][2](p)); }).join(" ")); });
      return diag(out, "ps");
    }
    function outFree(args) {
      var h = args.indexOf("-h") >= 0, m = args.indexOf("-m") >= 0, g = args.indexOf("-g") >= 0;
      var used = ramUsed(), avail = MEM_TOTAL - used, cache = Math.max(60, Math.round(avail * 0.78)), free = Math.max(20, avail - Math.round(avail * 0.7));
      var f = function (x) { return h ? humMi(x) : m ? Math.round(x) : g ? Math.floor(x / 1024) : Math.round(x * 1024); };
      var row = function (lab, a) { return rpad(lab, 7) + a.map(function (x) { return pad(f(x), 12); }).join(""); };
      return diag(["               total        used        free      shared  buff/cache   available",
        row("Mem:", [MEM_TOTAL, used, free, 45, cache, avail]), row("Swap:", [SWAP_TOTAL, S.swap, SWAP_TOTAL - S.swap])], "free");
    }
    function outVmstat(args) {
      var nums = args.filter(function (a) { return /^\d+$/.test(a); }).map(Number);
      var n = nums.length >= 2 ? Math.min(10, nums[1]) : nums.length === 1 ? 5 : 1;
      var L = ["procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------",
               " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu"];
      for (var i = 0; i < n; i++) {
        var c = cpuModel() + (RN() - 0.5) * 3, sw = swapping(), used = ramUsed(), avail = MEM_TOTAL - used;
        var cache = Math.max(60, avail * 0.78), free = Math.max(20, avail * 0.3), wa = sw ? 14 : S.dsk.debugMode ? 2 : 0;
        var us = Math.round(clamp(c - 3, 0, 97)), sy = 3, id = Math.max(0, 100 - us - sy - wa);
        L.push(pad(Math.max(0, Math.round(load1() + (RN() - 0.5))), 2) + " " + pad(sw ? 2 : 0, 2) + " " + pad(Math.round(S.swap * 1024), 6) + " " +
          pad(Math.round(free * 1024), 6) + " " + pad(10240, 6) + " " + pad(Math.round(cache * 1024), 6) + " " +
          pad(sw ? 600 + Math.round(RN() * 400) : 0, 4) + " " + pad(sw ? 1100 + Math.round(RN() * 500) : 0, 4) + " " +
          pad(sw ? 2400 : 12 + Math.round(RN() * 20), 5) + " " + pad(S.dsk.debugMode ? 5100 : 40 + Math.round(RN() * 30), 5) + " " +
          pad(900 + Math.round(RN() * 200), 4) + " " + pad(1800 + Math.round(RN() * 300), 4) + " " + pad(us, 2) + " " + pad(sy, 2) + " " + pad(id, 2) + " " + pad(wa, 2) + "  0  0");
      }
      if (nums.length === 1) L.push("^C");
      return diag(L, "vmstat");
    }
    function outDf(args) {
      var h = args.join(" ").indexOf("h") >= 0, u = diskUsed(), av = diskFree(), pct = Math.ceil(u / (u + av) * 100 - 1e-9);
      var row = function (fs, size, used, avl, p, mnt) { return rpad(fs, 34) + pad(size, 5) + " " + pad(used, 5) + " " + pad(avl, 5) + " " + pad(p + "%", 4) + " " + mnt; };
      var k = function (g) { return Math.round(g * 1048576); };
      if (h) return diag(["Filesystem                         Size  Used Avail Use% Mounted on",
        row("tmpfs", "394M", "1.3M", "393M", 1, "/run"), row("/dev/mapper/ubuntu--vg-ubuntu--lv", "38G", hum(u), hum(av), pct, "/"),
        row("tmpfs", "2.0G", "0", "2.0G", 0, "/dev/shm"), row("tmpfs", "5.0M", "0", "5.0M", 0, "/run/lock"),
        row("/dev/vda2", "2.0G", "182M", "1.7G", 10, "/boot"), row("tmpfs", "394M", "12K", "394M", 1, "/run/user/1000")], "df");
      return diag(["Filesystem                        1K-blocks     Used Available Use% Mounted on",
        rpad("tmpfs", 34) + pad(403112, 9) + " " + pad(1324, 8) + " " + pad(401788, 9) + "   1% /run",
        rpad("/dev/mapper/ubuntu--vg-ubuntu--lv", 34) + pad(39101552, 9) + " " + pad(k(u), 8) + " " + pad(k(av), 9) + " " + pad(pct + "%", 4) + " /",
        rpad("/dev/vda2", 34) + pad(1992552, 9) + " " + pad(186368, 8) + " " + pad(1684944, 9) + "  10% /boot"], "df");
    }
    function duTree() {
      var d = S.dsk, logApp = d.debug + d.gz + APPLOG_GB, log = logApp + d.journal + LOGOTHER_GB;
      var varT = log + VARNL_GB + 0.00002;
      return {
        "/": [["/boot", 0.18], ["/etc", 0.0068], ["/home", 0.3], ["/opt", 1.2], ["/root", 0.00004], ["/srv", d.srv], ["/tmp", 0.00006], ["/usr", 4.1], ["/var", varT]],
        "/var": [["/var/backups", 0.4], ["/var/cache", 0.9], ["/var/lib", 5.6], ["/var/log", log], ["/var/mail", 0.000004], ["/var/opt", 0.000004], ["/var/spool", 0.00003], ["/var/tmp", 0.00005]],
        "/var/log": [["/var/log/apt", 0.0004], ["/var/log/app", logApp], ["/var/log/journal", d.journal], ["/var/log/mysql", 0.008], ["/var/log/nginx", 0.012], ["/var/log/installer", 0.0011]],
        "/var/log/app": [],
        "/srv": [["/srv/kasus", d.srv]], "/srv/kasus": [["/srv/kasus/data", 0.0024], ["/srv/kasus/laporan", d.srv - 0.0024]]
      };
    }
    function dirSize(path) {
      var T = duTree(), d = S.dsk;
      if (path === "/") return diskUsed();
      if (path === "/var/log/app") return d.debug + d.gz + APPLOG_GB;
      var found = null;
      Object.keys(T).forEach(function (k) { T[k].forEach(function (e) { if (e[0] === path) found = e[1]; }); });
      return found;
    }
    function outDu(args, root) {
      var h = args.some(function (a) { return /^-\w*h/.test(a); });
      var sOnly = args.some(function (a) { return /^-\w*s/.test(a); });
      var dm = /--max-depth=(\d+)/.exec(args.join(" ")) || /^-d$/.test(args[0]) && [0, args[1]];
      var paths = args.filter(function (a) { return a[0] === "/" ; });
      if (!paths.length) paths = ["/home/it"];
      var fmt = function (g) { return h ? hum(g) : String(Math.ceil(g * 1048576)); };
      var L = [], T = duTree(), d = S.dsk;
      if (!root) {
        L.push("du: cannot read directory '/var/cache/private': Permission denied");
        L.push("du: cannot read directory '/var/lib/mysql': Permission denied");
      }
      paths.forEach(function (p0) {
        var p = p0.replace(/\/+$/, "") || "/";
        if (p === "/home/it") { L.push(fmt(0.00003) + "\t."); return; }
        if (/^\/var\/log\/app\/\*$/.test(p)) {
          L.push(fmt(APPLOG_GB) + "\t/var/log/app/app.log");
          if (d.debug > 0 || !S.warned.rmdebug) L.push(fmt(d.debug) + "\t/var/log/app/debug.log");
          L.push(fmt(d.gz) + "\t/var/log/app/debug.log.1.gz");
          return;
        }
        var size = dirSize(p);
        if (size == null) { L.push("du: cannot access '" + p0 + "': No such file or directory"); return; }
        if (!root && /^\/var\/lib/.test(p)) size -= 2.6;
        if (dm && !sOnly && T[p]) T[p].forEach(function (e) { var s = e[1]; if (!root && e[0] === "/var/lib") s -= 2.6; if (!root && (e[0] === "/var" || e[0] === "/var/cache")) s -= e[0] === "/var" ? 2.7 : 0.1; L.push(fmt(s) + "\t" + e[0]); });
        if (!root && p === "/var") size -= 2.7; else if (!root && p === "/") size -= 2.7;
        L.push(fmt(size) + "\t" + p);
      });
      return diag(L, "du");
    }
    function filterSince(entries, args) {
      var j = args.join(" "), m = /--since[= ](\d+)\s*min(?:ute)?s?\s+ago/.exec(j), m2 = /--since[= ](\d\d):(\d\d)/.exec(j);
      var from = m ? clock() - Number(m[1]) * 60 : m2 ? Number(m2[1]) * 3600 + Number(m2[2]) * 60 : -1;
      return entries.filter(function (e) { return e.t >= from; });
    }
    function outJournal(args, root) {
      var j = args.join(" ");
      if (/--vacuum-(size|time)/.test(j)) {
        if (!root) return R0(["Failed to remove archived journal files: Permission denied"], true);
        var before = S.dsk.journal, sm = /--vacuum-size=(\d+)([KMG])?/.exec(j), target = 0.2;
        if (sm) target = Number(sm[1]) / (sm[2] === "G" ? 1 : sm[2] === "K" ? 1048576 : 1024);
        else target = 0.4;
        S.dsk.journal = Math.max(0.05, Math.min(before, target));
        var freed = before - S.dsk.journal;
        var fr = freed >= 1 ? freed.toFixed(1) + "G" : freed > 0 ? Math.round(freed * 1024) + "M" : "0B";
        var r = act(["Vacuuming done, freed " + fr + " of archived journals from /var/log/journal/8c1d0e2f5a7b4c3d9e6f1a2b3c4d5e6f.",
          "Vacuuming done, freed 0B of archived journals from /run/log/journal."]);
        if (scen === "disk" && freed > 0.5) note("hint", "Jurnal hanya membebaskan " + idn(freed, 1) + "G. Cek df -h: cukupkah? Cari pemakan ruang terbesar dengan du.");
        return r;
      }
      if (/--disk-usage/.test(j)) return diag(["Archived and active journals take up " + hum(S.dsk.journal) + " in the file system."], "journal");
      var E = S.logs.slice();
      var um = /(?:-u|--unit)[= ]?([\w\-.]+)/.exec(j);
      if (/(^|\s)(-k|--dmesg)(\s|$)/.test(j)) E = E.filter(function (e) { return e.unit === "kernel"; });
      else if (um) { var u = um[1].replace(/\.service$/, ""); E = E.filter(function (e) { return e.unit === u; }); }
      E = filterSince(E, args);
      var gm = /(?:--grep[= ]|-g\s+)(\S+)/.exec(j);
      if (gm) { var re = new RegExp(gm[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); E = E.filter(function (e) { return re.test(e.msg); }); }
      var nm = /(?:^|\s)-n\s*(\d+)/.exec(j); if (nm) E = E.slice(-Number(nm[1]));
      var L = E.map(function (e) { return jdate(e.t) + " kasir-srv " + e.src + ": " + e.msg; });
      if (!L.length) L = ["-- No entries --"];
      if (/(^|\s)-f(\s|$)/.test(j)) { L = L.slice(-10); L.push("^C"); }
      return diag(L, "journal");
    }
    function unitName(s) { return String(s || "").replace(/\.service$/, ""); }
    function unitLogs(u) { return S.logs.filter(function (e) { return e.unit === u; }).slice(-4).map(function (e) { return jdate(e.t) + " kasir-srv " + e.src + ": " + e.msg; }); }
    function since(t) { return "since Thu 2026-12-17 " + hms(t) + " WIB; " + ago(t); }
    function memLine(rss, max, peak, swapMax) {
      var m = function (x) { return x >= 1024 ? (x / 1024).toFixed(1) + "G" : x.toFixed(1) + "M"; };
      return "     Memory: " + m(rss) + (max != null ? " (max: " + m(max) + (swapMax != null ? " swap max: " + (swapMax === 0 ? "0B" : m(swapMax)) : "") + " available: " + m(Math.max(0, max - rss)) + " peak: " + m(Math.max(rss, peak)) + ")" : " (peak: " + m(peak) + ")");
    }
    function dropIns(u, props) {
      var keys = Object.keys(props).filter(function (k) { return props[k] != null; });
      if (!keys.length) return [];
      return ["    Drop-In: /etc/systemd/system.control/" + u + ".service.d", "             └─" + keys.sort().map(function (k) { return "50-" + k + ".conf"; }).join(", ")];
    }
    function outStatus(u) {
      u = unitName(u);
      if (!u) return diag(["● kasir-srv", "    State: running", "    Units: 241 loaded (incl. loaded aliases)", "     Jobs: 0 queued", "   Failed: 0 units", "    Since: Fri 2026-12-05 14:23:51 WIB; 12 days ago"], "status");
      var U = UNITS[u];
      if (!U) return R0(["Unit " + u + ".service could not be found."], true);
      var L = [], loaded = "     Loaded: loaded (" + U.file + "; " + (u === "laporan" ? "static" : "enabled; preset: enabled") + ")";
      if (u === "pos") {
        var p = S.pos;
        L.push((p.up ? "● " : p.down === "term" ? "○ " : "× ") + "pos.service - " + U.desc, loaded);
        L = L.concat(dropIns(u, { CPUWeight: p.weight !== 100 ? p.weight : null, CPUQuota: p.quota, MemoryMax: p.memMax }));
        if (p.up) {
          L.push("     Active: active (running) " + since(p.since), "   Main PID: " + p.pid + " (pos)", "      Tasks: 38 (limit: 4558)",
            memLine(posRss(), p.memMax, POS_MEM), "        CPU: 2h 11min 3.204s", "     CGroup: /system.slice/pos.service", "             └─" + p.pid + " " + U.exe);
        } else if (p.down === "term") {
          L.push("     Active: inactive (dead) " + since(p.downAt), "   Duration: 9h 2min", "    Process: " + p.pid + " ExecStart=" + U.exe + " (code=killed, signal=TERM)");
        } else {
          L.push("     Active: activating (auto-restart) (Result: " + (p.down === "kill9" ? "signal" : "oom-kill") + ") " + since(p.downAt),
            "    Process: " + p.pid + " ExecStart=" + U.exe + " (code=killed, signal=KILL)");
        }
      } else if (u === "laporan") {
        var l = S.lap;
        L.push((l.up ? "● " : l.state === "killed" ? "× " : "○ ") + "laporan.service - " + U.desc, loaded);
        L = L.concat(dropIns(u, { CPUQuota: l.quota != null ? l.quota + "%" : null, CPUWeight: l.weight !== 100 ? l.weight : null }));
        if (l.up) L.push("     Active: active (running) " + since(l.since), "TriggeredBy: ● laporan.timer", "   Main PID: " + l.pid + " (laporan-harian)",
          "     Status: \"memproses cabang " + Math.min(8, 1 + Math.floor(l.progress / 12.5)) + " dari 8 (" + Math.floor(l.progress) + "%)\"", "      Tasks: 4 (limit: 4558)",
          memLine(310, null, 322), "        CPU: 13min 27.611s", "     CGroup: /system.slice/laporan.service", "             └─" + l.pid + " " + U.exe);
        else if (l.state === "killed") L.push("     Active: failed (Result: signal) " + since(l.downAt), "TriggeredBy: ● laporan.timer", "    Process: " + l.pid + " ExecStart=" + U.exe + " (code=killed, signal=TERM)");
        else if (l.state === "done") L.push("     Active: inactive (dead) " + since(l.downAt), "TriggeredBy: ● laporan.timer");
        else if (scen === "disk") L.push("     Active: failed (Result: exit-code) " + since(D.clock - 132), "TriggeredBy: ● laporan.timer");
        else L.push("     Active: inactive (dead)", "TriggeredBy: ● laporan.timer");
      } else if (u === "sinkron-stok") {
        var s = S.sync;
        L.push((s.up ? "● " : "× ") + "sinkron-stok.service - " + U.desc, loaded);
        L = L.concat(dropIns(u, { MemoryMax: s.memMax != null ? s.memMax + "M" : null, MemoryHigh: s.memHigh != null ? s.memHigh + "M" : null, MemorySwapMax: s.swapMax }));
        if (s.up) L.push("     Active: active (running) " + since(s.since), "   Main PID: " + s.pid + " (sinkron-stok)", "      Tasks: 6 (limit: 4558)",
          memLine(s.rss, s.memMax, s.rss, s.swapMax), "        CPU: 12min 9.551s", "     CGroup: /system.slice/sinkron-stok.service", "             └─" + s.pid + " " + U.exe);
        else if (s.down === "stop") L.push("     Active: inactive (dead) " + since(s.downAt));
        else L.push("     Active: activating (auto-restart) (Result: " + (s.down === "cgroup" ? "oom-kill" : "signal") + ") " + since(s.downAt));
      } else if (u === "mariadb") {
        L.push((S.maria.up ? "● " : "○ ") + "mariadb.service - " + U.desc, loaded);
        if (S.maria.up) L.push("     Active: active (running) " + since(S.maria.since), '     Status: "Taking your SQL requests now..."', "   Main PID: 902 (mariadbd)", memLine(MARIA_MEM, null, 470), "     CGroup: /system.slice/mariadb.service", "             └─902 /usr/sbin/mariadbd");
        else L.push("     Active: inactive (dead) " + since(S.maria.downAt));
      } else {
        L.push("● nginx.service - " + U.desc, loaded, "     Active: active (running) since Fri 2026-12-05 14:24:02 WIB; 1 week 5 days ago", "   Main PID: 844 (nginx)",
          "     CGroup: /system.slice/nginx.service", "             ├─844 \"nginx: master process /usr/sbin/nginx -g daemon on; master_process on;\"", "             └─845 \"nginx: worker process\"");
      }
      var lg = unitLogs(u);
      if (lg.length) L = L.concat([""], lg);
      return diag(L, "status");
    }
    function outListUnits() {
      var rows = [["cron.service", "Regular background program processing daemon"]];
      if (S.lap.up) rows.push(["laporan.service", UNITS.laporan.desc]);
      if (S.maria.up) rows.push(["mariadb.service", UNITS.mariadb.desc]);
      rows.push(["nginx.service", UNITS.nginx.desc]);
      if (S.pos.up) rows.push(["pos.service", UNITS.pos.desc]);
      if (S.sync.up) rows.push(["sinkron-stok.service", UNITS["sinkron-stok"].desc]);
      rows.push(["ssh.service", "OpenBSD Secure Shell server"], ["systemd-journald.service", "Journal Service"]);
      var L = ["  UNIT                     LOAD   ACTIVE SUB     DESCRIPTION"];
      rows.forEach(function (r) { L.push("  " + rpad(r[0], 25) + "loaded active running " + r[1]); });
      L.push("", "LOAD   = Reflects whether the unit definition was properly loaded.", "ACTIVE = The high-level unit activation state, i.e. generalization of SUB.",
        "SUB    = The low-level unit activation state, values depend on unit type.", "", rows.length + " loaded units listed.");
      return diag(L, "status");
    }
    function parseMem(v) {
      var m = /^(\d+(?:\.\d+)?)([KMGT]?)$/i.exec(v); if (!m) return v === "infinity" ? Infinity : null;
      var x = Number(m[1]), u = m[2].toUpperCase();
      return u === "G" ? x * 1024 : u === "M" ? x : u === "K" ? x / 1024 : u === "T" ? x * 1048576 : x / 1048576;
    }
    function setProperty(args, root) {
      var runtime = args.indexOf("--runtime") >= 0; args = args.filter(function (a) { return a !== "--runtime"; });
      var u = unitName(args[0]), props = args.slice(1);
      if (!args[0]) return R0(["Too few arguments."], true);
      if (!root) return R0(["Failed to set unit properties on " + u + ".service: Access denied"], true);
      if (!UNITS[u]) return R0(["Failed to set unit properties on " + u + ".service: Unit " + u + ".service not found."], true);
      if (!props.length) return R0(["Too few arguments."], true);
      var L = [];
      for (var i = 0; i < props.length; i++) {
        var kv = /^(\w+)=(.*)$/.exec(props[i]);
        if (!kv) return R0(["Failed to set unit properties on " + u + ".service: Not an assignment: " + props[i]], true);
        var k = kv[1], v = kv[2];
        if (k === "CPUQuota") {
          var q = /^(\d+)%$/.exec(v); if (!q && v !== "") return R0(["Failed to parse CPU quota '" + v + "'."], true);
          var qv = v === "" ? null : Number(q[1]);
          if (u === "laporan") { S.lap.quota = qv; S.persist.lapQuota = !runtime; } else if (u === "pos") S.pos.quota = qv;
        } else if (k === "CPUWeight") {
          var w = Number(v); if (!(w >= 1 && w <= 10000)) return R0(["Failed to parse CPU weight '" + v + "'."], true);
          if (u === "laporan") { S.lap.weight = w; S.persist.lapWeight = !runtime; } else if (u === "pos") { S.pos.weight = w; S.persist.posWeight = !runtime; }
        } else if (k === "MemoryMax" || k === "MemoryHigh") {
          var mm = parseMem(v); if (mm == null) return R0(["Failed to parse " + k + " value '" + v + "'."], true);
          if (mm === Infinity) mm = null;
          if (u === "sinkron-stok") {
            if (k === "MemoryMax") S.sync.memMax = mm; else S.sync.memHigh = mm;
            S.persist.syncMem = !runtime && mm != null;
            if (mm != null && mm < 256) note("warn", "Batas " + Math.round(mm) + "M terlalu kecil: sinkron-stok butuh sekitar 160M untuk bekerja normal, jadi akan terus dimatikan dan sinkron stok tidak pernah selesai.");
            if (k === "MemoryHigh" && mm != null) note("hint", "MemoryHigh memperlambat layanan saat melewati batas. MemoryMax adalah batas keras.");
          } else if (u === "pos") { if (k === "MemoryMax") S.pos.memMax = mm; }
        } else if (k === "MemorySwapMax") {
          var sx = parseMem(v); if (sx == null) return R0(["Failed to parse " + k + " value '" + v + "'."], true);
          if (u === "sinkron-stok") S.sync.swapMax = sx === Infinity ? null : sx;
        } else {
          return R0(["Failed to set unit properties on " + u + ".service: Cannot set property " + k + ", or unknown property."], true);
        }
      }
      var r = act(L);
      if (runtime) note("hint", "--runtime: pengaturan hilang setelah reboot. Tanpa --runtime systemd menyimpannya di /etc/systemd/system.control/.");
      if (u === "laporan" && scen === "cpu" && S.lap.quota != null && S.lap.quota < 230) note("warn", "Kasir aman, tetapi dengan kuota " + S.lap.quota + "% laporan baru selesai setelah pukul 18.00, padahal pemilik menunggunya jam itu.");
      if (u === "laporan" && scen === "cpu" && S.lap.quota != null && S.lap.quota < 230) note("hint", "Bandingkan dengan CPUWeight=20. Untuk mencabut kuota: CPUQuota= (nilai kosong).");
      if (u === "sinkron-stok" && S.sync.memMax != null && S.sync.swapMax == null) note("hint", "MemoryMax hanya menghitung RAM. Di server nyata kelebihannya bisa pindah ke swap dulu; pasangkan dengan MemorySwapMax=0.");
      enforceLimits();
      if (u === "sinkron-stok" && S.sync.down === "cgroup") note("info", "Kernel langsung mematikan sinkron-stok karena melewati batas; systemd menghidupkannya lagi 5 detik kemudian dengan memori kecil.");
      return r;
    }
    function svcAction(verb, u, root) {
      u = unitName(u);
      if (!u) return R0(["Too few arguments."], true);
      if (!root) return R0(["Failed to " + verb + " " + u + ".service: Access denied", "See system logs and 'systemctl status " + u + ".service' for details."], true);
      if (!UNITS[u]) return R0(["Failed to " + verb + " " + u + ".service: Unit " + u + ".service not found."], true);
      var r = act([]);
      if (u === "pos") {
        if (verb === "stop") { posDown("term"); penalty("pos", "Mematikan aplikasi kasir", 20, 40); note("bad", "Kasir dimatikan. Pembeli tidak bisa membayar sampai pos dinyalakan lagi."); }
        else if (verb === "start") { if (!S.pos.up) posUp(); }
        else { if (S.pos.up) { posDown("term"); S.pos.down = "restart"; } posUp(); note("info", "Restart kasir memutus transaksi yang sedang berjalan selama beberapa detik."); }
      } else if (u === "laporan") {
        if (verb === "stop") { if (S.lap.up) { lapDown("killed"); lapStopped(); } }
        else if (verb === "start") { if (!S.lap.up) lapUp(); }
        else { var had = S.lap.up ? Math.floor(S.lap.progress) : 0; if (S.lap.up) lapDown("restart"); lapUp(); if (had) note("warn", "Laporan mulai dari awal: " + had + "% pekerjaannya hilang."); }
      } else if (u === "sinkron-stok") {
        if (verb === "stop") { syncDown("stop"); note("warn", "Sinkron stok berhenti: stok di kasir tidak diperbarui dari gudang."); }
        else { if (S.sync.up && verb === "start") return r; if (S.sync.up) syncDown("stop"); syncUp();
          if (scen === "mem" && !isFixedMemLimit()) { S.warned.restartSync = true; note("hint", "RAM turun. Tetapi kebocorannya masih ada: pantau free -m semenit lagi. Apa yang mencegahnya berulang?"); } }
      } else if (u === "mariadb") {
        if (verb === "stop") { if (S.maria.up) { S.maria.up = false; S.maria.downAt = clock(); penalty("db", "Mematikan database", 15, 15); note("bad", "Database mati: kasir tidak bisa menyimpan transaksi."); } }
        else { S.maria.up = true; S.maria.since = clock(); if (verb === "restart") note("warn", "Database di-restart di jam buka: transaksi gagal beberapa detik."); }
      }
      return r;
    }
    function lapStopped() {
      penalty("lap", "Mematikan laporan (laporan pemilik tidak jadi)", 10, 10);
      if (scen === "cpu") note("warn", "Kasir cepat lagi, tetapi laporan pemilik tidak jadi: masalah bisnis baru. Lebih baik turunkan bobotnya (CPUWeight).");
    }
    function outSystemctl(args, root) {
      var a = args.filter(function (x) { return !/^--(no-pager|full|now)$/.test(x) && x !== "-l"; });
      var verb = a[0];
      if (!verb || verb === "list-units") return outListUnits();
      if (verb === "status") return outStatus(a[1]);
      if (verb === "is-active") { var u = unitName(a[1]); var up = u === "pos" ? S.pos.up : u === "laporan" ? S.lap.up : u === "sinkron-stok" ? S.sync.up : u === "mariadb" ? S.maria.up : !!UNITS[u]; return diag([up ? "active" : "inactive"], "status"); }
      if (verb === "set-property") return setProperty(a.slice(1), root);
      if (verb === "start" || verb === "stop" || verb === "restart" || verb === "reload") return svcAction(verb === "reload" ? "restart" : verb, a[1], root);
      if (verb === "daemon-reload") return root ? R0([]) : R0(["Failed to reload daemon: Access denied"], true);
      if (verb === "cat" && unitName(a[1]) === "sinkron-stok") return diag(["# /etc/systemd/system/sinkron-stok.service", "[Unit]", "Description=" + UNITS["sinkron-stok"].desc, "", "[Service]", "User=stok",
        "ExecStart=" + UNITS["sinkron-stok"].exe, "Restart=always", "RestartSec=5", "# dipasang vendor agar sinkron tidak pernah dimatikan OOM killer", "OOMScoreAdjust=-900", "", "[Install]", "WantedBy=multi-user.target"], "status");
      if (verb === "cat" && UNITS[unitName(a[1])]) return diag(["# " + UNITS[unitName(a[1])].file, "[Unit]", "Description=" + UNITS[unitName(a[1])].desc, "", "[Service]", "ExecStart=" + UNITS[unitName(a[1])].exe, "Restart=on-failure", "RestartSec=20"], "status");
      return R0(["Unknown command verb '" + verb + "'."], true);
    }
    function procByPid(pid) {
      if (S.pos.up && pid === S.pos.pid) return "pos";
      if (S.lap.up && pid === S.lap.pid) return "laporan";
      if (S.sync.up && pid === S.sync.pid) return "sync";
      if (S.maria.up && pid === 902) return "maria";
      if (pid === 845 || pid === 844) return "nginx";
      if (pid === 1 || pid === 412 || pid === 688 || pid === 3001 || (pid === 67 && swapping())) return "sys";
      return null;
    }
    function killOne(pid, sig, root, L) {
      var who = procByPid(pid);
      if (!who) { L.push("bash: kill: (" + pid + ") - No such process"); return false; }
      if (!root && who !== "sys") { L.push("bash: kill: (" + pid + ") - Operation not permitted"); return false; }
      if (who === "sys") { if (!root || pid !== 3001) L.push("bash: kill: (" + pid + ") - Operation not permitted"); return false; }
      if (sig === "HUP") return true;
      if (who === "pos") {
        posDown(sig === "KILL" ? "kill9" : "term");
        penalty("pos", "Mematikan aplikasi kasir", 20, 40);
        note("bad", sig === "KILL" ? "Kasir dimatikan paksa. systemd menghidupkannya lagi 20 detik kemudian; transaksi yang berjalan hilang."
          : "Kasir mati total. Pembeli tidak bisa membayar. Hidupkan lagi: sudo systemctl restart pos");
      } else if (who === "laporan") { lapDown("killed"); lapStopped(); }
      else if (who === "sync") { syncDown("kill"); note("info", "sinkron-stok dimatikan; systemd (Restart=always) menghidupkannya lagi 5 detik kemudian."); if (scen === "mem") S.warned.restartSync = true; }
      else if (who === "maria") { S.maria.up = false; S.maria.downAt = clock(); penalty("db", "Mematikan database", 15, 15); note("bad", "Database mati: kasir tidak bisa menyimpan transaksi. Hidupkan lagi: sudo systemctl restart mariadb"); }
      else if (who === "nginx") note("info", "nginx master langsung membuat worker baru.");
      return true;
    }
    function sigOf(a) {
      var s = a.replace(/^-/, "").replace(/^SIG/i, "").toUpperCase();
      return s === "9" || s === "KILL" ? "KILL" : s === "1" || s === "HUP" ? "HUP" : "TERM";
    }
    function outKill(c, args, root) {
      var sig = "TERM", L = [], any = false, targets = [];
      for (var i = 0; i < args.length; i++) {
        if (args[i] === "-s" || args[i] === "-n") { sig = sigOf(args[++i] || ""); continue; }
        if (/^-/.test(args[i])) { sig = sigOf(args[i]); continue; }
        targets.push(args[i]);
      }
      if (!targets.length) return R0([c === "kill" ? "kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]" : "Usage: " + c + " [options] <pattern>"], true);
      if (c === "kill") targets.forEach(function (t) { if (!/^\d+$/.test(t)) L.push("bash: kill: " + t + ": arguments must be process or job IDs"); else if (killOne(Number(t), sig, root, L)) any = true; });
      else {
        var map = [["pos", "pos"], ["laporan-harian", "laporan"], ["sinkron-stok", "sync"], ["mariadbd", "maria"], ["nginx", "nginx"]];
        targets.forEach(function (t) {
          var hit = map.filter(function (m) { return c === "killall" ? m[0] === t : m[0].indexOf(t) >= 0; });
          var pids = hit.map(function (m) { return m[1] === "pos" ? (S.pos.up ? S.pos.pid : 0) : m[1] === "laporan" ? (S.lap.up ? S.lap.pid : 0) : m[1] === "sync" ? (S.sync.up ? S.sync.pid : 0) : m[1] === "maria" ? (S.maria.up ? 902 : 0) : 845; }).filter(Boolean);
          if (!pids.length) { if (c === "killall") L.push(t + ": no process found"); return; }
          pids.forEach(function (p) { var LL = []; if (killOne(p, sig, root, LL)) any = true; else if (c === "killall") L.push(t + "(" + p + "): Operation not permitted"); else L.push(c + ": killing pid " + p + " failed: Operation not permitted"); });
        });
      }
      var r = any ? act(L) : R0(L, L.length > 0);
      return r;
    }
    function outRenice(args, root) {
      var n = null, pid = null;
      for (var i = 0; i < args.length; i++) {
        var a = args[i];
        if (a === "-n") { n = Number(args[++i]); continue; }
        if (a === "-p") { pid = Number(args[++i]); continue; }
        if (/^[+-]?\d+$/.test(a)) { if (n == null) n = Number(a); else if (pid == null) pid = Number(a); }
      }
      if (n == null || isNaN(n) || pid == null || isNaN(pid)) return R0(["renice: bad value", "Try 'renice --help' for more information."], true);
      n = clamp(n, -20, 19);
      var who = procByPid(pid);
      if (!who) return R0(["renice: failed to get priority for " + pid + " (process ID): No such process"], true);
      var ref = who === "pos" ? S.pos : who === "laporan" ? S.lap : null;
      var old = ref ? ref.nice : 0;
      if (!root && (who !== "sys" || n < old)) return R0(["renice: failed to set priority for " + pid + " (process ID): Permission denied"], true);
      if (ref) ref.nice = n;
      var r = act([pid + " (process ID) old priority " + old + ", new priority " + n]);
      if ((who === "laporan" || who === "pos") && scen === "cpu") note("hint", "Nice berubah, tetapi respons kasir tetap. Nice hanya membandingkan proses dalam cgroup yang sama, sedangkan pos.service dan laporan.service ada di dua cgroup. Untuk layanan pakai CPUWeight atau CPUQuota.");
      return r;
    }
    function fileArg(p) { return p && p[0] !== "/" ? null : p; }
    function outRm(c, args, root) {
      var paths = args.filter(function (a) { return !/^-/.test(a); }), j = args.join(" ");
      if (c === "truncate") paths = paths.filter(function (p) { return p !== "0" && !/^-s/.test(p); });
      if (!paths.length) return R0([c + ": missing operand"], true);
      if (/(^|\s)-\w*r/.test(j) && paths.some(function (p) { return p === "/" || p === "/*"; })) return R0(["rm: it is dangerous to operate recursively on '/'", "rm: use --no-preserve-root to override this failsafe"], true);
      var L = [], did = false;
      paths.forEach(function (p) {
        var d = S.dsk;
        if (p === "/var/log/app/debug.log" || p === "/var/log/app/debug.log.1.gz" || p === "/var/log/app/app.log" || p === "/var/log/app/*") {
          if (!root) { L.push(c === "rm" ? "rm: cannot remove '" + p + "': Permission denied" : "truncate: cannot open '" + p + "' for writing: Permission denied"); return; }
          did = true;
          if (p === "/var/log/app/debug.log.1.gz") { d.gz = 0; return; }
          if (p === "/var/log/app/app.log" || p === "/var/log/app/*") note("warn", "app.log juga terhapus: catatan transaksi untuk audit ikut hilang.");
          if (p !== "/var/log/app/app.log") {
            d.debug = 0;
            if (c === "rm") { S.warned.rmdebug = true; note("warn", "debug.log terhapus dan ruang kembali. Risiko: aplikasi terus menulis log debug, jadi disk akan penuh lagi tanpa rotasi. Di server nyata, ruang baru benar-benar kembali setelah aplikasi yang membuka file itu di-restart."); }
            else note("info", "File dikosongkan tanpa dihapus: aman untuk aplikasi yang masih menulis. Isi log lama hilang, dan tanpa rotasi file akan membesar lagi.");
            if (c === "truncate" && scen === "disk") note("hint", "Sekarang ada ruang: uji rotasinya dengan logrotate -f.");
          }
          return;
        }
        if (/^\/srv\/kasus\/data\//.test(p)) {
          if (!root) { L.push(c + ": cannot remove '" + p + "': Permission denied"); return; }
          if (S.files[p]) { penalty("data", "Mencoba menghapus data usaha", 10, 10); note("bad", "Simulator menolak menghapus data usaha. Di server nyata data ini hilang dan tidak ada yang diperbaiki."); return; }
        }
        L.push(c === "rm" ? "rm: cannot remove '" + p + "': No such file or directory" : "truncate: cannot open '" + p + "' for writing: No such file or directory");
      });
      return did ? act(L) : R0(L, L.length > 0);
    }
    function outLogrotate(args, root) {
      var conf = args.filter(function (a) { return !/^-/.test(a); })[0];
      if (!conf) return R0(["logrotate 3.21.0 - Copyright (C) 1995-2001 Red Hat, Inc.", "Usage: logrotate [OPTION...] <configfile>"], true);
      if (conf !== "/etc/logrotate.d/app" && conf !== "/etc/logrotate.conf") return R0(["error: cannot stat " + conf + ": No such file or directory"], true);
      if (args.indexOf("-d") >= 0) return diag(["reading config file " + conf, "Handling 1 logs", "rotating pattern: /var/log/app/*.log  forced from command line (7 rotations)",
        "considering log /var/log/app/debug.log", "  log needs rotating", "(debug mode: tidak ada yang diubah)"], "logrotate");
      if (!root) return R0(["error: error creating output file /var/lib/logrotate/status.tmp: Permission denied"], true);
      var d = S.dsk;
      if (diskFree() < d.debug) {
        note("warn", "Rotasi gagal: copytruncate menyalin log dulu, dan tidak ada ruang untuk salinan " + d.debug.toFixed(1).replace(".", ",") + " GB. Karena itu pula rotasi harian selalu gagal sejak log ini lebih besar daripada sisa ruang.");
        note("hint", "Kosongkan log dulu (truncate), lalu jalankan logrotate lagi.");
        return R0(["error: error writing to /var/log/app/debug.log.1: No space left on device"], true);
      }
      d.gz = Math.min(0.9, d.gz + d.debug * 0.05); d.debug = 0; d.rotate = true;
      var r = act([]);
      note("hint", "Tidak ada pesan berarti berhasil. debug.log dirotasi dan dikompres; jadwal logrotate (maxsize 500M) menjaganya tetap kecil. Periksa dengan df -h.");
      return r;
    }
    function outChmod(c, args, root) {
      var a = args.filter(function (x) { return !/^-[Rvcf]+$/.test(x); });
      if (a.length < 2) return R0([c + ": missing operand"], true);
      var spec = a[0], paths = a.slice(1), L = [], did = false;
      paths.forEach(function (p) {
        var f = S.files[p];
        if (!f) { L.push(c + ": cannot access '" + p + "': No such file or directory"); return; }
        if (!root) { L.push(c === "chmod" ? "chmod: changing permissions of '" + p + "': Operation not permitted" : c + ": changing " + (c === "chgrp" ? "group" : "ownership") + " of '" + p + "': Operation not permitted"); return; }
        if (c === "chmod") {
          var m = parseChmod(spec, f.m);
          if (m == null) { L.push("chmod: invalid mode: '" + spec + "'"); return; }
          f.m = m; did = true;
          if (m & 2) { penalty("777", "Izin tulis untuk semua pengguna (chmod 777)", 25, 25); note("bad", "Bahaya: sekarang semua akun bisa membaca DAN mengubah " + p.split("/").pop() + ". Data keuangan bisa dipalsukan."); }
        } else if (c === "chgrp") {
          if (GIDS[spec] == null) { L.push("chgrp: invalid group: '" + spec + "'"); return; }
          f.g = spec; did = true;
        } else {
          var og = spec.split(":"), u = og[0], g = og[1];
          if (u && !USERS[u]) { L.push("chown: invalid user: '" + spec + "'"); return; }
          if (g && GIDS[g] == null) { L.push("chown: invalid group: '" + spec + "'"); return; }
          if (u) f.o = u; if (g) f.g = g; did = true;
        }
      });
      if (did && scen === "akses") {
        var k = keu();
        if (!canRead("citra", k) && !S.warned.citra) { S.warned.citra = true; penalty("citra", "Staf keuangan ikut terkunci", 5, 5); note("warn", "Citra (keuangan) sekarang juga tidak bisa membuka keuangan.csv. Masalah bisnis baru: akuntan tidak bisa bekerja. Cek grup file."); }
        else if (canRead("citra", k)) S.warned.citra = false;
        if (k.g !== "keuangan" && k.g !== "dewi" && k.g !== "citra") once("grp-" + k.g, "warn", "Grup " + k.g + " sekarang bisa membaca data keuangan. Pastikan grup itu memang berhak.");
      }
      return did ? act(L) : R0(L, true);
    }
    function lsLong(p, h) {
      var size = function (b) { return h ? (b <= 0 ? "0" : b >= 1073741824 ? hum(b / 1073741824) : b >= 1048576 ? Math.ceil(b / 1048576) + "M" : Math.ceil(b / 1024) + "K") : String(b); };
      if (p === "/srv/kasus/data") {
        var L = ["total 2316"];
        L.push("drwxr-x--- 2 citra keuangan " + pad(size(4096), 9) + " Dec 16 18:30 arsip");
        ["keuangan.csv", "stok.csv", "transaksi.csv"].forEach(function (n) {
          var f = S.files["/srv/kasus/data/" + n];
          L.push(modeStr(f.m) + " 1 " + rpad(f.o, 5) + " " + rpad(f.g, 8) + " " + pad(size(f.size), 9) + " " + f.mt + " " + n);
        });
        return L;
      }
      if (p === "/var/log/app") {
        var d = S.dsk, gb = function (g) { return Math.round(g * 1073741824); };
        var L2 = ["total " + (h ? hum(d.debug + d.gz + APPLOG_GB) : Math.round((d.debug + d.gz + APPLOG_GB) * 1048576))];
        L2.push("-rw-r--r-- 1 pos pos " + pad(size(gb(APPLOG_GB)), 11) + " Dec 17 " + hms(clock()).slice(0, 5) + " app.log");
        if (!(S.warned.rmdebug && d.debug === 0)) L2.push("-rw-r--r-- 1 pos pos " + pad(size(gb(d.debug)), 11) + " Dec 17 " + hms(clock()).slice(0, 5) + " debug.log");
        if (d.gz > 0) L2.push("-rw-r--r-- 1 pos pos " + pad(size(gb(d.gz)), 11) + " Dec " + (d.rotate && scen === "disk" ? "17 " + hms(clock()).slice(0, 5) : "16 00:00") + " debug.log.1.gz");
        return L2;
      }
      if (p === "/srv/kasus") return ["total 8", "drwxr-xr-x 3 root  root     4096 Dec 16 18:30 data", "drwxrwx--- 2 citra keuangan 4096 Dec 17 08:13 laporan"];
      if (p === "/etc/logrotate.d") return ["total 16", "-rw-r--r-- 1 root root 142 Dec  1 09:12 app", "-rw-r--r-- 1 root root 120 Feb 12  2024 apt", "-rw-r--r-- 1 root root 329 Mar 31  2024 nginx", "-rw-r--r-- 1 root root 145 Apr  8  2024 rsyslog"];
      var f = S.files[p];
      if (f) return [modeStr(f.m) + " 1 " + f.o + " " + f.g + " " + size(f.size) + " " + f.mt + " " + p];
      return null;
    }
    function outLs(args) {
      var flags = args.filter(function (a) { return /^-/.test(a); }).join(""), paths = args.filter(function (a) { return !/^-/.test(a); });
      if (!paths.length) paths = ["."];
      var L = [];
      paths.forEach(function (p0) {
        var p = p0.replace(/\/+$/, "") || "/";
        if (p === ".") { if (flags.indexOf("l") >= 0) L.push("total 0"); return; }
        var r = lsLong(p, flags.indexOf("h") >= 0);
        if (!r) { L.push("ls: cannot access '" + p0 + "': No such file or directory"); return; }
        if (paths.length > 1) L.push(p + ":");
        if (flags.indexOf("l") >= 0) L = L.concat(r);
        else L.push(r.filter(function (x) { return !/^total/.test(x); }).map(function (x) { return x.split(" ").pop().split("/").pop(); }).join("  "));
      });
      return diag(L, "ls");
    }
    function outId(args) {
      var u = args.filter(function (a) { return !/^-/.test(a); })[0] || "it";
      var U = USERS[u];
      if (!U) return R0(["id: '" + u + "': no such user"], true);
      if (args.indexOf("-nG") >= 0 || args.indexOf("-Gn") >= 0) return diag([U.g.join(" ")], "id");
      return diag(["uid=" + U.uid + "(" + u + ") gid=" + GIDS[U.g[0]] + "(" + U.g[0] + ") groups=" + U.g.map(function (g) { return GIDS[g] + "(" + g + ")"; }).join(",")], "id");
    }
    function outCat(c, args, user) {
      var paths = args.filter(function (a) { return !/^-/.test(a) && !/^\d+$/.test(a); });
      if (!paths.length) return R0(["(menunggu masukan; di server tekan Ctrl+D)"], false);
      var L = [], err = false, denied = false;
      paths.forEach(function (p) {
        if (p === "/var/log/app/debug.log") {
          for (var i = 0; i < 6; i++) L.push("DEBUG " + hms(clock() - 6 + i) + ".113 cache hit sku=SMN-40 lokasi=Gudang A stok=312 req=" + (88120 + i));
          return;
        }
        var f = S.files[p], txt = FILE_TXT[p];
        if (!txt) { L.push(c + ": " + p + ": No such file or directory"); err = true; return; }
        if (f && !canRead(user, f)) { L.push(c + ": " + p + ": Permission denied"); err = true; denied = true; return; }
        L = L.concat(c === "tail" ? txt.slice(-10) : txt);
      });
      var r = R0(L, err, "diag");
      r.vkey = denied && user === "ani" && paths.indexOf("/srv/kasus/data/keuangan.csv") >= 0 ? "ani-denied" : "cat";
      if (user === "ani" && !denied && paths.indexOf("/srv/kasus/data/keuangan.csv") >= 0 && scen === "akses") r.vkey = "ani-read";
      return r;
    }
    function helpLines() {
      return ["Perintah yang dikenal simulator:",
        "  Ukur    : top, ps, free, vmstat, uptime, nproc, df, du, journalctl, dmesg,",
        "            systemctl status|list-units|cat, ls -l, id, groups, getent group, cat, tail",
        "  Ubah    : renice, kill, pkill, killall, systemctl start|stop|restart|set-property,",
        "            journalctl --vacuum-size=, logrotate, rm, truncate, chmod, chgrp, chown",
        "  Lainnya : sudo, sudo -u <pengguna>, | head, | tail, | grep, | sort -h, | wc -l, clear"];
    }
    function base(t, user) {
      var root = user === "root", c = t[0], a = t.slice(1);
      switch (c) {
        case "top": case "htop": return diag(outTop(), "top");
        case "ps": return outPs(a);
        case "free": return outFree(a);
        case "vmstat": return outVmstat(a);
        case "uptime": var l = load1(); return diag([" " + hms(clock()) + " up 12 days,  3:41,  1 user,  load average: " + l.toFixed(2) + ", " + (l * 0.92).toFixed(2) + ", " + (l * 0.61).toFixed(2)], "uptime");
        case "nproc": return diag(["4"], "nproc");
        case "df": return outDf(a);
        case "du": return outDu(a, root);
        case "journalctl": return outJournal(a, root);
        case "dmesg":
          if (!root) return R0(["dmesg: read kernel buffer failed: Operation not permitted"], true);
          return diag(S.logs.filter(function (e) { return e.unit === "kernel"; }).map(function (e) { return "[" + (1036800 + e.t - 8 * 3600).toFixed(6) + "] " + e.msg; }).concat(S.logs.some(function (e) { return e.unit === "kernel"; }) ? [] : ["[    0.000000] Linux version 6.8.0-49-generic (buildd@lcy02-amd64-103)"]), "journal");
        case "systemctl": return outSystemctl(a, root);
        case "service": return a[1] === "status" ? outStatus(a[0]) : svcAction(a[1], a[0], root);
        case "ls": return outLs(a);
        case "id": return outId(a);
        case "groups": var g = USERS[a[0] || user]; return g ? diag([(a[0] ? a[0] + " : " : "") + g.g.join(" ")], "id") : R0(["groups: '" + a[0] + "': no such user"], true);
        case "getent":
          if (a[0] === "group" && a[1]) { if (GIDS[a[1]] == null) return R0([], true); var mem = Object.keys(USERS).filter(function (u) { return USERS[u].g.indexOf(a[1]) > 0; }); return diag([a[1] + ":x:" + GIDS[a[1]] + ":" + mem.join(",")], "id"); }
          if (a[0] === "passwd" && a[1] && USERS[a[1]]) return diag([a[1] + ":x:" + USERS[a[1]].uid + ":" + GIDS[USERS[a[1]].g[0]] + "::/home/" + a[1] + ":/bin/bash"], "id");
          return R0([], true);
        case "cat": case "head": case "tail": case "less": case "more": return outCat(c, a, user === "root" ? "root" : user);
        case "whoami": return diag([user], "id");
        case "hostname": return diag(["kasir-srv"], "id");
        case "renice": return outRenice(a, root);
        case "kill": case "pkill": case "killall": return outKill(c, a, root);
        case "rm": case "truncate": return outRm(c, a, root);
        case "logrotate": return outLogrotate(a, root);
        case "chmod": case "chgrp": case "chown": return outChmod(c, a, root);
        case "help": return R0(helpLines());
        case "clear": var r = R0([]); r.clear = true; return r;
        case "cd": return R0([]);
        case "pwd": return R0(["/home/it"]);
        case "exit": case "logout": return R0(["(simulator: sesi tetap terbuka)"]);
        case "nice": return R0(["nice: perintah ini menjalankan program BARU dengan prioritas tertentu. Untuk proses yang sudah jalan, pakai renice."], true);
      }
      var r2 = R0(["bash: " + c + ": command not found"], true); r2.unknown = true; return r2;
    }
    var NEEDS_ROOT = { renice: 1, kill: 1, pkill: 1, killall: 1, rm: 1, truncate: 1, logrotate: 1, chmod: 1, chgrp: 1, chown: 1, dmesg: 1 };
    function sortH(lines, rev) {
      var v = function (l) { var m = /^\s*([\d.]+)([KMGT]?)/.exec(l); if (!m) return -1; return Number(m[1]) * ({ "": 1, K: 1024, M: 1048576, G: 1073741824, T: 1099511627776 })[m[2]]; };
      var err = lines.filter(function (l) { return v(l) < 0; }), ok = lines.filter(function (l) { return v(l) >= 0; });
      ok.sort(function (a, b) { return v(a) - v(b); }); if (rev) ok.reverse();
      return err.concat(ok);
    }
    function pipe(res, seg) {
      var t = tokenize(seg), c = t[0], a = t.slice(1), L = res.lines;
      if (c === "head" || c === "tail") {
        var n = 10;
        for (var i = 0; i < a.length; i++) { if (/^-\d+$/.test(a[i])) n = -Number(a[i]); else if (a[i] === "-n") n = Number(a[++i]); }
        res.lines = c === "head" ? L.slice(0, n) : (n ? L.slice(-n) : []);
      } else if (c === "grep") {
        var fl = a.filter(function (x) { return /^-/.test(x); }).join(""), pat = a.filter(function (x) { return !/^-/.test(x); })[0] || "", re;
        try { re = new RegExp(pat, fl.indexOf("i") >= 0 ? "i" : ""); } catch (e) { re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")); }
        res.lines = L.filter(function (l) { return fl.indexOf("v") >= 0 ? !re.test(l) : re.test(l); });
      } else if (c === "sort") {
        var f = a.join("");
        res.lines = f.indexOf("h") >= 0 ? sortH(L, f.indexOf("r") >= 0) : L.slice().sort();
        if (f.indexOf("h") < 0 && f.indexOf("r") >= 0) res.lines.reverse();
      } else if (c === "wc") res.lines = [String(L.length)];
      else if (c === "less" || c === "more" || c === "cat") { /* pass through */ }
      else { res.lines = ["bash: " + c + ": command not found"]; res.err = true; res.unknown = true; }
    }
    function execLine(line) {
      var segs = line.split("|").map(function (s) { return s.trim(); });
      var t = tokenize(segs[0]), user = "it";
      if (t[0] === "sudo") {
        t.shift(); user = "root";
        if (t[0] === "-u" || t[0] === "-iu") { user = t[1]; t = t.slice(2); if (!USERS[user]) return R0(["sudo: unknown user " + user, "sudo: error initializing audit plugin sudoers_audit"], true); }
        if (!t.length) return R0(["usage: sudo -h | -K | -k | -V", "usage: sudo [-u user] command"], true);
      }
      var res = base(t, user);
      if (user === "it" && res.err && NEEDS_ROOT[t[0]] && !res.unknown) res.needRoot = true;
      for (var i = 1; i < segs.length; i++) if (segs[i]) pipe(res, segs[i]);
      return res;
    }

    // ---------------------------------------------------------------- public API
    function snapM(m) {
      return "CPU " + Math.round(m.cpu) + "%, RAM " + Math.round(m.ram) + "% (swap " + Math.round(m.swap) + " MiB), disk / " + Math.round(m.disk) + "%, respons kasir " + fmtResp(m.resp);
    }
    function snap(cmd, lines) { return { c: clock(), m: snapM(metrics()), cmd: cmd, lines: lines.slice(0, 12) }; }
    function run(line) {
      line = String(line == null ? "" : line).replace(/\s+/g, " ").trim();
      if (!line) return null;
      if (S.ended) return { cmd: line, out: "Sesi sudah selesai. Mulai ulang untuk mencoba lagi.", err: true, kind: "none", notes: [], goals: [] };
      if (S.firstCmdT == null) S.firstCmdT = S.t;
      var res;
      try { res = execLine(line); } catch (e) { res = R0(["bash: kesalahan simulator: " + e.message], true); }
      if (res.needRoot) note("hint", "Perintah ini mengubah sistem milik pengguna lain: butuh sudo di depannya.");
      if (res.unknown) note("hint", "Perintah tidak dikenal. Coba salah satu: top, ps, free, df, du, journalctl, systemctl status, ls -l, id. Ketik help untuk daftar lengkap.");
      if (res.kind === "diag") {
        S.diagCount++;
        if (!S.acted && scen !== "baseline") { if (!S.st[1]) note("ok", "Data dulu, baru tindakan. Langkah 2 selesai."); S.st[1] = true; if (!S.before) S.before = snap(line, res.lines); }
        var v = res.vkey === "ani-denied" ? "ani-denied" : res.vkey;
        if (scen !== "baseline" && S.fixedT != null && D.verify.indexOf(v) >= 0 && healthy() && !S.st[5]) {
          S.st[5] = true; S.verifyT = S.t; S.after = snap(line, res.lines);
          goal("inc-" + scen + "-verified");
          if (mode === "gladi") goal("gladi-verified");
          note("ok", "Terbukti: data sesudah menunjukkan layanan sehat. Langkah 6 selesai.");
        }
        if (res.vkey === "ani-read") once("aniread", "info", "Ani bisa membaca data keuangan: ini bukti masalahnya.");
      }
      if (res.acted) {
        if (!S.acted && scen !== "baseline" && !S.st[1]) { S.missData = true; note("bad", "Anda bertindak sebelum mengukur. Langkah Data hilang: tidak ada data 'sebelum' untuk dibandingkan."); }
        S.acted = true;
        S.actions.push({ c: clock(), cmd: line });
        if (scen === "baseline") once("basefix", "info", "Server sedang normal. Tindakan di server sehat hanya menambah risiko.");
      }
      checkState();
      var ev = drain();
      return { cmd: line, out: res.lines.join("\n"), err: res.err, kind: res.kind, clear: !!res.clear, notes: ev.notes, goals: ev.goals };
    }
    function drain() { var e = S.ev; S.ev = { goals: [], notes: [] }; return e; }
    function canPickCause() { return mode !== "gladi" || S.diagCount >= 2; }
    function pickCause(i) {
      if (!canPickCause()) return { ok: false, locked: true, text: "Jalankan minimal 2 perintah pengukuran dulu." };
      var c = causes[i]; if (!c) return { ok: false, text: "" };
      if (c.ok) {
        S.cause = c.t; S.st[2] = true;
        if (D.hint) note("hint", D.hint);
        checkState();
        return { ok: true, text: "Tepat. " + (mode === "gladi" ? "" : "Data Anda mendukung kesimpulan ini.") };
      }
      penalty("cause", "Tebakan akar masalah yang keliru", 3, 9);
      return { ok: false, text: mode === "gladi" ? "Belum tepat. Kumpulkan data lagi." : "Belum tepat. " + c.why };
    }
    function pickPrinciple(id) {
      var p = PRINSIP.filter(function (x) { return x.id === id; })[0]; if (!p) return { ok: false, text: "" };
      if (id === D.p) { S.principle = p.t; S.st[3] = true; checkState(); return { ok: true, text: "Tepat. " + D.pWhy }; }
      return { ok: false, text: mode === "gladi" ? "Belum tepat." : "Belum tepat. " + D.pWrong };
    }
    function setImpact(txt) { S.impact = String(txt || ""); S.st[6] = words(S.impact) >= 15; checkState(); return drain(); }
    function complaint() { return mode === "gladi" ? D.msgG : D.msg; }
    function score() {
      var n = S.st.filter(Boolean).length, items = [{ label: "Langkah metode (" + n + "/7)", v: n * 10, max: 70 }];
      var tv = 0, mins = null;
      if (S.fixedT != null) {
        var st = S.firstCmdT != null ? S.firstCmdT : 0, en = S.allT != null ? S.allT : S.t;
        mins = (en - st) / 60; tv = Math.round(clamp(15 * (25 - mins) / 20, 0, 15));
      }
      items.push({ label: "Waktu" + (mins != null ? " (" + idn(mins, 1) + " menit)" : " (belum tertangani)"), v: tv, max: 15 });
      items.push({ label: "Pencegahan", v: prevention() ? 15 : 0, max: 15 });
      Object.keys(S.pen).forEach(function (k) { items.push({ label: S.pen[k].label, v: -S.pen[k].v, pen: true }); });
      var total = 0; items.forEach(function (x) { total += x.v; });
      return { total: clamp(Math.round(total), 0, 100), items: items };
    }
    function report() {
      var L = [], c = clock(), ind = function (s) { return "   " + s; };
      L.push("LAPORAN INSIDEN: " + (mode === "gladi" && !S.st[2] ? "(jenis insiden belum ditentukan)" : D.judul));
      L.push("Server: kasir-srv (Ubuntu 24.04 LTS, 4 vCPU, RAM 3,8 GiB, disk 40 GB), toko bangunan");
      L.push("Waktu : " + hm(D.clock) + " sampai " + hm(c) + " (" + Math.max(1, Math.round(S.t / 60)) + " menit)");
      L.push("");
      L.push("1. Keluhan pengguna");
      L.push(ind(D.who + " (" + D.role + "), " + hm(D.clock) + ": \"" + complaint() + "\""));
      L.push("2. Data sebelum" + (S.before ? " (diukur " + hm(S.before.c) + ")" : ""));
      if (S.before) { L.push(ind(S.before.m)); L.push(ind("$ " + S.before.cmd)); S.before.lines.forEach(function (x) { L.push(ind(x)); }); }
      else L.push(ind(S.missData ? "Tidak ada: tindakan dilakukan sebelum mengukur." : "(belum ada: jalankan perintah pengukuran)"));
      L.push("3. Akar masalah");
      L.push(ind(S.cause || "(belum ditetapkan)"));
      L.push("4. Prinsip SO");
      L.push(ind(S.principle ? S.principle + ". " + D.pWhy : "(belum ditetapkan)"));
      L.push("5. Tindakan");
      if (S.actions.length) S.actions.forEach(function (a) { L.push(ind(hm(a.c) + "  " + a.cmd)); }); else L.push(ind("(belum ada)"));
      L.push("6. Data sesudah" + (S.after ? " (diukur " + hm(S.after.c) + ")" : ""));
      if (S.after) { L.push(ind(S.after.m)); L.push(ind("$ " + S.after.cmd)); S.after.lines.forEach(function (x) { L.push(ind(x)); }); }
      else L.push(ind("(belum ada: ukur ulang setelah tindakan)"));
      L.push("7. Dampak bagi usaha dan pencegahan");
      L.push(ind(S.impact.trim() || "(tulis dampaknya bagi usaha)"));
      L.push(ind("Pencegahan: " + (prevention() ? D.prevOk : D.prevNo + (mode === "gladi" ? "" : " " + D.prevHint))));
      return L.join("\n");
    }
    function end() { S.ended = true; }

    return {
      scenario: scen, mode: mode, D: D, S: S, causes: causes.map(function (c) { return c.t; }),
      tick: function () { tick(); return drain(); }, run: run, metrics: metrics, clock: clock,
      isFixed: isFixed, healthy: healthy, prevention: prevention, steps: function () { return S.st.slice(); },
      missData: function () { return S.missData; }, canPickCause: canPickCause, pickCause: pickCause,
      pickPrinciple: pickPrinciple, setImpact: setImpact, complaint: complaint, score: score, report: report, end: end,
      model: { cpu: cpuModel, ram: ramPct, disk: diskPct, resp: respModel, swap: function () { return S.swap; }, canRead: canRead }
    };
  }
  function fmtResp(r) { return r == null ? "habis waktu" : ribu(r) + " ms"; }

  // =================================================================== rubric logic
  var BAND = { D: 50, C: 62, B: 77, A: 92 };
  var BANDS = ["D", "C", "B", "A"];
  function rubricScore(kriteria, sel) {
    var sum = 0, wsum = 0, n = 0, below = [];
    kriteria.forEach(function (k, i) {
      wsum += Number(k.w) || 0;
      var b = sel[i];
      if (b && BAND[b] != null) { sum += (Number(k.w) || 0) * BAND[b]; n++; if (b === "D" || b === "C") below.push(i); }
    });
    var total = wsum ? sum / wsum : 0;
    var complete = n === kriteria.length && n > 0;
    return { total: total, complete: complete, n: n, below: below, mastery: complete && total >= 70 };
  }
  function indLabel(ind) { return "CPL-" + ind; }
  function rubricFeedback(R, sel, notes, mode, nama) {
    var s = rubricScore(R.kriteria, sel), L = [];
    L.push("UMPAN BALIK " + R.nama + " - " + (mode === "rekan" ? "penilaian rekan untuk: " + (nama || "(nama rekan)") : "penilaian diri"));
    L.push("Perkiraan nilai: " + idn(s.total, 1) + (s.complete ? (s.mastery ? " (Mastery tercapai)" : " (belum mastery: di bawah 70)") : " (belum semua kriteria dinilai)"));
    L.push("");
    R.kriteria.forEach(function (k, i) {
      var b = sel[i];
      L.push((i + 1) + ". " + (k.nama || k.aspek) + " (" + indLabel(k.ind) + ", bobot " + k.w + "%): " + (b || "-"));
      L.push("   Bukti: " + ((notes[i] || "").trim() || "-"));
      var next = !b ? "Pilih jenjang dulu." : b === "A" ? "Pertahankan." : b === "B" ? "Agar A: " + k.A : "Agar B: " + k.B;
      L.push("   Langkah berikutnya: " + next);
    });
    return L.join("\n");
  }

  var api = { createSim: createSim, parseChmod: parseChmod, modeStr: modeStr, rubricScore: rubricScore, rubricFeedback: rubricFeedback,
              BAND: BAND, METODE: METODE, SC: SC, PRINSIP: PRINSIP, KINDS: KINDS, hum: hum, tokenize: tokenize };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window === "undefined" || !window.Ebook || typeof document === "undefined") return;

  // =================================================================== DOM
  var Ebook = window.Ebook;
  var CSS = [
    ".md-typeset .m4 .m4-top{display:flex;flex-wrap:wrap;gap:.6rem;align-items:stretch}",
    ".md-typeset .m4 .m4-card{flex:1 1 20rem;display:flex;gap:.65rem;align-items:flex-start;background:var(--md-default-bg-color);border:1px solid var(--w-line);border-radius:.5rem;padding:.55rem .7rem}",
    ".md-typeset .m4 .m4-av{flex:0 0 2rem;height:2rem;border-radius:50%;background:var(--cpl2-viz);color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:.76rem}",
    ".md-typeset .m4 .m4-who{font-weight:700}.md-typeset .m4 .m4-sub{color:var(--w-ink2);font-size:.72rem;font-weight:400}",
    ".md-typeset .m4 .m4-msg{font-size:.84rem;margin-top:.1rem;line-height:1.45}",
    ".md-typeset .m4 .m4-clock{flex:0 0 auto;display:flex;flex-direction:column;justify-content:center;gap:.15rem;background:var(--md-default-bg-color);border:1px solid var(--w-line);border-radius:.5rem;padding:.45rem .7rem;font-variant-numeric:tabular-nums;font-size:.72rem;color:var(--w-ink2)}",
    ".md-typeset .m4 .m4-clock b{font-size:.95rem;color:var(--w-ink)}.md-typeset .m4 .m4-clock b.bad{color:var(--w-bad)}",
    ".md-typeset .m4 .m4-dash{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:.5rem;margin:.6rem 0}",
    ".md-typeset .m4 .m4-met{background:var(--md-default-bg-color);border:1px solid var(--w-line);border-radius:.45rem;padding:.4rem .55rem .3rem}",
    ".md-typeset .m4 .m4-lab{font-size:.72rem;color:var(--w-ink2);font-weight:600;display:flex;justify-content:space-between;gap:.3rem}",
    ".md-typeset .m4 .m4-val{font-size:1.05rem;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.3}.md-typeset .m4 .m4-val.bad{color:var(--w-bad)}",
    ".md-typeset .m4 svg.m4-spark{width:100%;height:2.3rem;display:block;overflow:visible}",
    ".md-typeset .m4 .m4-steps{display:flex;flex-wrap:wrap;gap:.35rem;list-style:none;margin:.4rem 0 .6rem;padding:0}",
    ".md-typeset .m4 .m4-steps li{display:flex;gap:.3rem;align-items:center;border:1px solid var(--w-line);border-radius:1rem;padding:.1rem .55rem .1rem .15rem;font-size:.72rem;margin:0;background:var(--md-default-bg-color);color:var(--w-ink2)}",
    ".md-typeset .m4 .m4-steps li b{display:inline-flex;width:1.15rem;height:1.15rem;border-radius:50%;align-items:center;justify-content:center;background:var(--w-line);color:var(--w-ink);font-size:.72rem}",
    ".md-typeset .m4 .m4-steps li.ok{background:var(--w-ok-bg);border-color:var(--w-ok);color:var(--w-ok);font-weight:600}.md-typeset .m4 .m4-steps li.ok b{background:var(--w-ok);color:var(--md-default-bg-color)}",
    ".md-typeset .m4 .m4-steps li.miss{background:var(--w-bad-bg);border-color:var(--w-bad);color:var(--w-bad)}",
    ".md-typeset .m4 .m4-log{max-height:22rem;min-height:9rem;overflow:auto;margin:0;border-radius:.4rem .4rem 0 0}",
    ".md-typeset .m4 .m4-log .p{color:var(--cpl9-viz)}.md-typeset .m4 .m4-log .e{color:var(--cpl2-viz)}.md-typeset .m4 .m4-log .c{color:#fff;font-weight:600}",
    ".md-typeset .m4 .m4-cmd{display:flex;align-items:center;gap:.45rem;background:#11151c;border-top:1px solid #2a313c;border-radius:0 0 .4rem .4rem;padding:.35rem .7rem;font-family:var(--md-code-font-family,monospace);font-size:.76rem}",
    ".md-typeset .m4 .m4-cmd:focus-within{box-shadow:0 0 0 2px var(--w-accent)}",
    ".md-typeset .m4 .m4-cmd span{color:var(--cpl9-viz);white-space:nowrap}",
    ".md-typeset .m4 .m4-cmd input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:#e8edf3;font:inherit}",
    ".md-typeset .m4 .m4-chips{display:flex;flex-wrap:wrap;gap:.3rem;align-items:center;margin:.4rem 0}",
    ".md-typeset .m4 .m4-chips > span{font-size:.72rem;color:var(--w-ink2);font-weight:700;margin-right:.1rem}",
    ".md-typeset .m4 .m4-chip{font-family:var(--md-code-font-family,monospace);font-size:.72rem;font-weight:500;padding:.1rem .45rem}",
    ".md-typeset .m4 details.m4-act{border:0;margin:.2rem 0;padding:0;background:transparent}",
    ".md-typeset .m4 details.m4-act summary{cursor:pointer;font-size:.72rem;font-weight:700;color:var(--w-ink2);padding:0}",
    ".md-typeset .m4 details.m4-act summary::before,.md-typeset .m4 details.m4-act summary::after{display:none}",
    ".md-typeset .m4 .m4-feed{display:flex;flex-direction:column;gap:.3rem;margin:.5rem 0;min-height:1rem}",
    ".md-typeset .m4 .m4-feed p{margin:0;font-size:.76rem}",
    ".md-typeset .m4 .m4-an label{display:block;font-weight:700;font-size:.76rem;margin:.55rem 0 .2rem}",
    ".md-typeset .m4 .m4-an select,.md-typeset .m4 textarea,.md-typeset .m4r textarea{width:100%;box-sizing:border-box}",
    ".md-typeset .m4 textarea,.md-typeset .m4r textarea{font:inherit;color:var(--w-ink);background:var(--md-default-bg-color);border:1px solid var(--w-line);border-radius:.35rem;padding:.35rem .45rem;min-height:4.5rem;resize:vertical}",
    ".md-typeset .m4 .m4-fb{font-size:.72rem;margin-top:.25rem}",
    ".md-typeset .m4 .m4-rep{font-family:var(--md-code-font-family,monospace);font-size:.72rem;white-space:pre-wrap;word-break:break-word;max-height:24rem;overflow:auto;margin:.3rem 0;padding:.5rem .6rem;border:1px solid var(--w-line);border-radius:.4rem;background:var(--w-bg)}",
    ".md-typeset .m4 .m4-score{font-size:1.6rem;font-weight:800;font-variant-numeric:tabular-nums}",
    ".md-typeset .m4 table.m4-tab{width:100%;border-collapse:collapse;font-size:.72rem;margin:.3rem 0;display:table}",
    ".md-typeset .m4 table.m4-tab td{padding:.15rem .3rem;border-top:1px solid var(--w-line);vertical-align:top}.md-typeset .m4 table.m4-tab td:last-child{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}",
    ".md-typeset .m4 .m4-start{text-align:center;padding:1.2rem .8rem}",
    ".md-typeset .m4r .m4-k{margin:.7rem 0}",
    ".md-typeset .m4r .m4-kh{display:flex;flex-wrap:wrap;gap:.4rem;align-items:baseline;margin-bottom:.2rem}",
    ".md-typeset .m4r .m4-kh strong{font-size:.8rem}",
    ".md-typeset .m4r .m4-bands{display:grid;grid-template-columns:repeat(auto-fit,minmax(8.5rem,1fr));gap:.4rem;margin:.4rem 0}",
    ".md-typeset .m4r .m4-band{font:inherit;font-size:.72rem;text-align:left;color:var(--w-ink);background:var(--md-default-bg-color);border:1px solid var(--w-line);border-radius:.45rem;padding:.4rem .5rem;cursor:pointer;line-height:1.4}",
    ".md-typeset .m4r .m4-band:hover{border-color:var(--w-accent)}",
    ".md-typeset .m4r .m4-band[aria-checked=true]{border-color:var(--w-accent);background:var(--w-accent-bg);box-shadow:0 0 0 1px var(--w-accent)}",
    ".md-typeset .m4r .m4-band .lbl{margin-bottom:.2rem}.md-typeset .m4r .m4-bv{float:right;color:var(--w-ink2);font-variant-numeric:tabular-nums}",
    ".md-typeset .m4r .m4-wc{font-size:.72rem;color:var(--w-ink2)}",
    ".md-typeset .m4r .m4-sum{position:sticky;bottom:.4rem;margin-top:.8rem}",
    ".md-typeset .m4r .m4-tot{font-size:1.3rem;font-weight:800;font-variant-numeric:tabular-nums}",
    ".md-typeset .m4 *:focus-visible,.md-typeset .m4r *:focus-visible{outline:2px solid var(--w-accent);outline-offset:1px}",
    "@media (prefers-reduced-motion: reduce){.md-typeset .m4 *{transition:none!important;animation:none!important}}"
  ].join("\n");
  function injectStyle() {
    if (document.getElementById("m4-style")) return;
    var s = document.createElement("style"); s.id = "m4-style"; s.textContent = CSS; document.head.appendChild(s);
  }
  function E(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function copyText(txt, btn) {
    var label = btn.textContent;
    var ok = function () { btn.textContent = "Tersalin"; setTimeout(function () { btn.textContent = label; }, 1600); };
    var fallback = function () {
      var ta = document.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); ok(); } catch (e) { btn.textContent = "Gagal menyalin"; }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
  }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var uid = 0;
  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }

  var METRICS = [
    { k: "cpu", lab: "CPU", col: "--cpl3-viz", max: 100, thr: 85, fmt: function (v) { return Math.round(v) + "%"; } },
    { k: "ram", lab: "RAM terpakai", col: "--cpmk-viz", max: 100, thr: 85, fmt: function (v) { return Math.round(v) + "%"; } },
    { k: "disk", lab: "Disk / terpakai", col: "--cpl2-viz", max: 100, thr: 90, fmt: function (v) { return Math.round(v) + "%"; } },
    { k: "resp", lab: "Waktu respons kasir", col: "--cpl9-viz", max: 3000, thr: 300, fmt: fmtResp }
  ];
  var HIST = 60;

  function mountIncident(el) {
    injectStyle();
    var myId = "m4i" + (++uid);
    var mode = el.dataset.mode === "gladi" ? "gladi" : "latihan";
    var reqScen = el.dataset.scenario || "baseline";
    var sim, timer = null, last = 0, frame = 0, visible = true, hist, ui, gladiEnd = 0, scoreOpen = false, rec = null, run = 0;
    el.classList.add("m4");

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && ui) renderDash(); }).observe(el);
    }

    function seed() { var s = parseInt(el.dataset.seed, 10); return isNaN(s) ? ((Date.now() ^ (uid * 2654435761)) >>> 0) + (run++) : s + (run++); }

    function startScreen() {
      stop(); el.innerHTML = "";
      el.appendChild(E("div", "w-title", "Gladi penanganan insiden"));
      var box = E("div", "w-panel m4-start");
      box.appendChild(E("p", null, "Satu insiden acak di server kasir-srv. Waktu 30 menit. Tanpa petunjuk dan tanpa tombol perintah: ketik sendiri."));
      box.appendChild(E("p", "w-note", "Ikuti tujuh langkah metode. Skor dihitung dari langkah, waktu, pencegahan, dan tindakan berbahaya."));
      var b = E("button", "w-btn", "Mulai gladi"); b.type = "button"; b.onclick = start;
      box.appendChild(b); el.appendChild(box);
    }

    function stop() { if (timer) clearInterval(timer); timer = null; }

    function start() {
      stop();
      sim = createSim({ scenario: reqScen, mode: mode, seed: seed() });
      hist = {}; METRICS.forEach(function (m) { hist[m.k] = []; });
      var m0 = sim.metrics(); for (var i = 0; i < HIST; i++) pushHist(i === HIST - 1 ? m0 : sim.metrics());
      scoreOpen = false; rec = null;
      gladiEnd = mode === "gladi" ? Date.now() + 30 * 60 * 1000 : 0;
      build();
      last = Date.now();
      timer = setInterval(loop, 1000);
    }
    function pushHist(m) { METRICS.forEach(function (d) { var a = hist[d.k]; a.push(m[d.k]); if (a.length > HIST) a.shift(); }); }

    function loop() {
      if (!document.body.contains(el)) { stop(); return; }
      var now = Date.now(), n = Math.min(180, Math.floor((now - last) / 1000));
      if (n <= 0) return;
      last += n * 1000;
      for (var i = 0; i < n; i++) {
        var ev = sim.tick(); applyEvents(ev);
        var m = sim.metrics(); pushHist(m);
        if (rec) recordTick(m);
      }
      frame++;
      if (visible && (!reduceMotion || frame % 3 === 0)) renderDash();
      renderClock();
      if (mode === "gladi" && now >= gladiEnd && !sim.S.ended) {
        sim.end(); feed("bad", "Waktu habis. Skor dihitung dari langkah yang sudah selesai.");
        if (ui.input) ui.input.disabled = true;
        openScore();
      }
      if (scoreOpen) renderScore();
      if (ui.rep) renderReport();
    }

    function applyEvents(ev) {
      if (!ev) return;
      (ev.notes || []).forEach(function (n) { feed(n.type, n.text); });
      (ev.goals || []).forEach(function (g) { Ebook.goal(g); if (g === "inc-report") openScore(); });
      renderSteps();
    }
    function feed(type, text) {
      if (!ui || !ui.feed) return;
      var cls = type === "ok" ? "w-ok" : type === "bad" ? "w-bad" : type === "warn" ? "w-warn" : "w-note";
      var p = E("p", cls, (type === "hint" ? "Petunjuk: " : "") + text);
      ui.feed.insertBefore(p, ui.feed.firstChild);
      while (ui.feed.children.length > 4) ui.feed.removeChild(ui.feed.lastChild);
    }

    // ------------------------------------------------------------ layout
    function build() {
      el.innerHTML = ""; ui = {};
      var D = sim.D, base = sim.scenario === "baseline";
      el.appendChild(E("div", "w-title", base ? "Server kasir-srv: rekam kondisi normal" : (mode === "gladi" ? "Gladi: insiden di server kasir-srv" : "Server kasir-srv: tangani keluhan")));
      var top = E("div", "m4-top");
      var card = E("div", "m4-card"); card.setAttribute("role", "note");
      card.appendChild(E("div", "m4-av", D.av));
      var cb = E("div");
      var who = E("div", "m4-who", D.who + " "); who.appendChild(E("span", "m4-sub", "(" + D.role + ") · " + hm(D.clock)));
      cb.appendChild(who); cb.appendChild(E("div", "m4-msg", base ? D.msg : "“" + sim.complaint() + "”"));
      card.appendChild(cb); top.appendChild(card);
      var ck = E("div", "m4-clock");
      ck.appendChild(E("span", null, "Jam server")); ui.clock = E("b", null, ""); ck.appendChild(ui.clock);
      if (mode === "gladi") { ck.appendChild(E("span", null, "Sisa waktu")); ui.left = E("b", null, ""); ck.appendChild(ui.left); }
      top.appendChild(ck); el.appendChild(top);

      var dash = E("div", "m4-dash"); ui.met = {};
      METRICS.forEach(function (d) {
        var c = E("div", "m4-met");
        var lab = E("div", "m4-lab"); lab.appendChild(E("span", null, d.lab)); var sub = E("span", null, ""); lab.appendChild(sub); c.appendChild(lab);
        var val = E("div", "m4-val", "–"); c.appendChild(val);
        var svg = svgEl("svg", { viewBox: "0 0 120 30", preserveAspectRatio: "none", "class": "m4-spark", "aria-hidden": "true" });
        var ty = 30 - d.thr / d.max * 28;
        svg.appendChild(svgEl("line", { x1: 0, x2: 120, y1: ty, y2: ty, style: "stroke:var(--w-ink2);stroke-width:1;stroke-dasharray:3 3;opacity:.55", "vector-effect": "non-scaling-stroke" }));
        var area = svgEl("path", { style: "fill:var(" + d.col + ");opacity:.14" });
        var line = svgEl("polyline", { style: "fill:none;stroke:var(" + d.col + ");stroke-width:1.6;stroke-linejoin:round", "vector-effect": "non-scaling-stroke" });
        svg.appendChild(area); svg.appendChild(line); c.appendChild(svg);
        ui.met[d.k] = { val: val, sub: sub, area: area, line: line };
        dash.appendChild(c);
      });
      el.appendChild(dash);

      if (!base) { ui.steps = E("ol", "m4-steps"); ui.steps.setAttribute("aria-label", "Tujuh langkah metode"); el.appendChild(ui.steps); }

      // terminal
      ui.log = E("div", "w-out m4-log"); ui.log.setAttribute("role", "log"); ui.log.setAttribute("aria-live", "polite"); ui.log.tabIndex = 0;
      addLog(null, "kasir-srv · Ubuntu 24.04 LTS · 4 vCPU · RAM 3,8 GiB · disk 40 GB\nAnda masuk sebagai it (staf TI, boleh sudo). Ketik help untuk daftar perintah.", false);
      el.appendChild(ui.log);
      var cmd = E("div", "m4-cmd"); cmd.appendChild(E("span", null, "it@kasir-srv:~$"));
      var inp = E("input"); inp.type = "text"; inp.setAttribute("list", myId + "-dl"); inp.autocomplete = "off"; inp.spellcheck = false;
      inp.setAttribute("aria-label", "Perintah terminal"); inp.setAttribute("autocapitalize", "off");
      inp.placeholder = mode === "gladi" ? "ketik perintah…" : "ketik perintah, atau klik salah satu tombol di bawah";
      var dl = E("datalist"); dl.id = myId + "-dl";
      DIAG_CHIPS.concat(ACT_CHIPS, EXTRA_CMDS).forEach(function (c) { var o = E("option"); o.value = c; dl.appendChild(o); });
      cmd.appendChild(inp); cmd.appendChild(dl); el.appendChild(cmd); ui.input = inp;
      var hi = [], hp = 0;
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); var v = inp.value; if (v.trim()) { hi.push(v); hp = hi.length; exec(v); } inp.value = ""; }
        else if (e.key === "ArrowUp" && hp > 0) { hp--; inp.value = hi[hp]; e.preventDefault(); }
        else if (e.key === "ArrowDown" && hp < hi.length) { hp++; inp.value = hi[hp] || ""; e.preventDefault(); }
      });
      if (mode !== "gladi") {
        var ch = E("div", "m4-chips"); ch.appendChild(E("span", null, "Ukur:"));
        DIAG_CHIPS.forEach(function (c) { ch.appendChild(chip(c)); });
        el.appendChild(ch);
        // Always visible: a closed <details> picks up the theme's admonition styling and looks empty.
        var ch2 = E("div", "m4-chips"); ch2.appendChild(E("span", null, "Tindakan (ada yang berbahaya bagi usaha):"));
        shuffle(ACT_CHIPS, rng(sim.S.t + 7 + uid)).forEach(function (c) { ch2.appendChild(chip(c)); });
        el.appendChild(ch2);
      }
      ui.feed = E("div", "m4-feed"); ui.feed.setAttribute("aria-live", "polite"); el.appendChild(ui.feed);
      if (sim.scenario === "akses" && mode !== "gladi") feed("hint", "Grafik server normal. Tidak semua insiden terlihat di grafik: periksa izin file.");

      if (base) buildBaseline(); else buildAnalysis();
      renderDash(); renderClock(); renderSteps();
    }
    function chip(c) {
      var b = E("button", "w-btn sek m4-chip", c); b.type = "button";
      b.onclick = function () { exec(c); };
      return b;
    }
    function addLog(cmd, out, err) {
      var box = E("div");
      if (cmd != null) { var l = E("div"); l.appendChild(E("span", "p", "it@kasir-srv:~$ ")); l.appendChild(E("span", "c", cmd)); box.appendChild(l); }
      if (out) box.appendChild(E("div", err ? "e" : null, out));
      ui.log.appendChild(box);
      while (ui.log.children.length > 80) ui.log.removeChild(ui.log.firstChild);
      ui.log.scrollTop = ui.log.scrollHeight;
    }
    function exec(c) {
      if (!sim) return;
      var r = sim.run(c); if (!r) return;
      if (r.clear) ui.log.innerHTML = "";
      else addLog(r.cmd, r.out, r.err);
      applyEvents(r);
      if (ui.causeSel) lockCause();
      renderDash(); if (ui.rep) renderReport(); if (scoreOpen) renderScore();
    }

    // ------------------------------------------------------------ analysis, report, score
    function buildAnalysis() {
      var g = E("div", "w-grid2");
      var an = E("div", "w-panel m4-an");
      an.appendChild(E("div", "w-title", "Analisis"));
      var l1 = E("label", null, "Langkah 3. Akar masalah"); l1.htmlFor = myId + "-c"; an.appendChild(l1);
      var s1 = E("select"); s1.id = myId + "-c";
      s1.appendChild(new Option("Pilih akar masalah…", ""));
      sim.causes.forEach(function (t, i) { s1.appendChild(new Option(t, String(i))); });
      var f1 = E("div", "m4-fb"); an.appendChild(s1); an.appendChild(f1);
      s1.onchange = function () {
        if (s1.value === "") return;
        var r = sim.pickCause(Number(s1.value));
        f1.className = "m4-fb " + (r.ok ? "w-ok" : "w-bad"); f1.textContent = r.text;
        if (r.ok) s1.disabled = true;
        applyEvents(sim.setImpact(ui.imp.value)); renderReport(); if (scoreOpen) renderScore();
      };
      ui.causeSel = s1; ui.causeFb = f1;
      var l2 = E("label", null, "Langkah 4. Prinsip SO yang dipakai"); l2.htmlFor = myId + "-p"; an.appendChild(l2);
      var s2 = E("select"); s2.id = myId + "-p";
      s2.appendChild(new Option("Pilih prinsip…", ""));
      PRINSIP.forEach(function (p) { s2.appendChild(new Option(p.t, p.id)); });
      var f2 = E("div", "m4-fb"); an.appendChild(s2); an.appendChild(f2);
      s2.onchange = function () {
        if (!s2.value) return;
        var r = sim.pickPrinciple(s2.value);
        f2.className = "m4-fb " + (r.ok ? "w-ok" : "w-bad"); f2.textContent = r.text;
        if (r.ok) s2.disabled = true;
        applyEvents(sim.setImpact(ui.imp.value)); renderReport(); if (scoreOpen) renderScore();
      };
      var l3 = E("label", null, "Langkah 7. Dampak bagi usaha"); l3.htmlFor = myId + "-d"; an.appendChild(l3);
      var ta = E("textarea"); ta.id = myId + "-d";
      ta.placeholder = "Tulis untuk pemilik usaha: siapa terdampak, berapa lama, risiko uang atau kepercayaan, dan apa yang mencegahnya terulang. Minimal 15 kata.";
      var wc = E("div", "w-note", "0/15 kata");
      ta.oninput = function () { var n = words(ta.value); wc.textContent = n + "/15 kata"; applyEvents(sim.setImpact(ta.value)); renderReport(); if (scoreOpen) renderScore(); };
      an.appendChild(ta); an.appendChild(wc); ui.imp = ta;
      g.appendChild(an);

      var rp = E("div", "w-panel");
      rp.appendChild(E("div", "w-title", "Laporan insiden (terisi otomatis)"));
      ui.rep = E("pre", "m4-rep"); rp.appendChild(ui.rep);
      var row = E("div", "w-row");
      var bc = E("button", "w-btn", "Salin laporan"); bc.type = "button"; bc.onclick = function () { copyText(sim.report(), bc); };
      var bs = E("button", "w-btn sek", "Selesai, hitung skor"); bs.type = "button"; bs.onclick = openScore;
      var br = E("button", "w-btn sek", "Mulai ulang"); br.type = "button";
      br.onclick = function () { if (mode === "gladi") startScreen(); else start(); };
      row.appendChild(bc); row.appendChild(bs); row.appendChild(br); rp.appendChild(row);
      rp.appendChild(E("p", "w-note", "Tempel laporan ini ke laporan ALP dan log belajar, lalu tambahkan bukti dari VM Anda sendiri."));
      ui.score = E("div"); rp.appendChild(ui.score);
      g.appendChild(rp);
      el.appendChild(g);
      lockCause(); renderReport();
    }
    function lockCause() {
      if (!ui.causeSel || ui.causeSel.disabled && sim.S.st[2]) return;
      var ok = sim.canPickCause();
      ui.causeSel.disabled = !ok;
      if (!ok) { ui.causeFb.className = "m4-fb w-note"; ui.causeFb.textContent = "Terbuka setelah 2 perintah pengukuran."; }
      else if (ui.causeFb.textContent === "Terbuka setelah 2 perintah pengukuran.") ui.causeFb.textContent = "";
    }
    function renderReport() { if (ui.rep) ui.rep.textContent = sim.report(); }
    function openScore() { scoreOpen = true; renderScore(); }
    function renderScore() {
      if (!ui.score) return;
      var s = sim.score(); ui.score.innerHTML = "";
      var p = E("div", "w-panel");
      var h = E("div", null); h.appendChild(E("span", "m4-score", s.total + "/100")); h.appendChild(document.createTextNode(" skor penanganan"));
      p.appendChild(h);
      var t = E("table", "m4-tab");
      s.items.forEach(function (it) {
        var tr = E("tr"); tr.appendChild(E("td", it.pen ? "w-bad" : null, it.label));
        tr.appendChild(E("td", null, (it.v > 0 ? "+" : "") + it.v + (it.max ? " / " + it.max : ""))); t.appendChild(tr);
      });
      p.appendChild(t);
      if (!sim.prevention() && sim.isFixed()) p.appendChild(E("p", "w-note", "Tambah 15 poin: terapkan pencegahan agar insiden tidak berulang, lalu uji."));
      ui.score.appendChild(p);
    }
    function renderSteps() {
      if (!ui || !ui.steps) return;
      var st = sim.steps(), miss = sim.missData();
      ui.steps.innerHTML = "";
      METODE.forEach(function (m, i) {
        var li = E("li", st[i] ? "ok" : (i === 1 && miss ? "miss" : null));
        li.appendChild(E("b", null, st[i] ? "✓" : String(i + 1)));
        li.appendChild(document.createTextNode(m));
        li.title = st[i] ? "Selesai" : (i === 1 && miss ? "Terlewat: Anda bertindak sebelum mengukur" : "Belum");
        ui.steps.appendChild(li);
      });
    }
    function renderClock() {
      if (!ui || !ui.clock) return;
      ui.clock.textContent = hms(sim.clock());
      if (ui.left) {
        var s = Math.max(0, Math.round((gladiEnd - Date.now()) / 1000));
        ui.left.textContent = z2(Math.floor(s / 60)) + ":" + z2(s % 60);
        ui.left.className = s < 300 ? "bad" : "";
      }
    }
    function renderDash() {
      if (!ui || !ui.met) return;
      var cur = sim.metrics();
      METRICS.forEach(function (d) {
        var u = ui.met[d.k], a = hist[d.k], v = a[a.length - 1];
        var bad = v == null || v > d.thr;
        u.val.textContent = d.fmt(v); u.val.className = "m4-val" + (bad ? " bad" : "");
        u.sub.textContent = d.k === "ram" ? "swap " + Math.round(cur.swap) + " MiB" : d.k === "resp" ? "batas 300 ms" : "batas " + d.thr + "%";
        var pts = a.map(function (x, i) { var y = x == null ? d.max : Math.min(d.max, x); return (i * 120 / (HIST - 1)).toFixed(1) + "," + (30 - y / d.max * 28).toFixed(1); });
        u.line.setAttribute("points", pts.join(" "));
        u.area.setAttribute("d", "M0,30 L" + pts.join(" L") + " L120,30 Z");
      });
    }

    // ------------------------------------------------------------ baseline
    function buildBaseline() {
      var p = E("div", "w-panel");
      p.appendChild(E("div", "w-title", "Baseline: angka normal sebagai pembanding"));
      p.appendChild(E("p", "w-note", "Tanpa angka normal, Anda tidak bisa membuktikan sesuatu “lambat” atau “penuh”. Rekam 60 detik, lalu salin hasilnya ke lembar kerja."));
      var row = E("div", "w-row");
      var b = E("button", "w-btn", "Catat baseline (60 detik)"); b.type = "button";
      var st = E("span", "w-note", "");
      row.appendChild(b); row.appendChild(st); p.appendChild(row);
      var out = E("div"); p.appendChild(out);
      b.onclick = function () {
        b.disabled = true; out.innerHTML = "";
        rec = { left: 60, n: 0, sum: { cpu: 0, ram: 0, disk: 0, resp: 0, swap: 0 }, max: { cpu: 0, resp: 0 }, st: st, out: out, btn: b, t0: sim.clock() };
        st.textContent = "Merekam… 60 detik lagi";
      };
      el.appendChild(p);
    }
    function recordTick(m) {
      rec.n++; rec.left--;
      ["cpu", "ram", "disk", "swap"].forEach(function (k) { rec.sum[k] += m[k]; });
      rec.sum.resp += m.resp == null ? 5000 : m.resp;
      rec.max.cpu = Math.max(rec.max.cpu, m.cpu); rec.max.resp = Math.max(rec.max.resp, m.resp == null ? 5000 : m.resp);
      rec.st.textContent = rec.left > 0 ? "Merekam… " + rec.left + " detik lagi" : "";
      if (rec.left > 0) return;
      var n = rec.n, a = function (k) { return rec.sum[k] / n; };
      var rows = [["CPU", idn(a("cpu"), 1) + "%", "puncak " + idn(rec.max.cpu, 1) + "%"], ["RAM terpakai", idn(a("ram"), 1) + "%", "swap " + Math.round(a("swap")) + " MiB"],
        ["Disk / terpakai", idn(a("disk"), 1) + "%", ""], ["Waktu respons kasir", ribu(a("resp")) + " ms", "puncak " + ribu(rec.max.resp) + " ms"]];
      var t = E("table", "m4-tab");
      rows.forEach(function (r) { var tr = E("tr"); tr.appendChild(E("td", null, r[0])); tr.appendChild(E("td", null, r[1] + (r[2] ? " (" + r[2] + ")" : ""))); t.appendChild(tr); });
      rec.out.appendChild(E("p", "w-ok", "Baseline tersimpan: rata-rata 60 detik, " + hm(rec.t0) + "–" + hm(sim.clock()) + "."));
      rec.out.appendChild(t);
      var txt = "BASELINE kasir-srv (" + hm(rec.t0) + "-" + hm(sim.clock()) + ", rata-rata 60 detik)\n" + rows.map(function (r) { return "- " + r[0] + ": " + r[1] + (r[2] ? " (" + r[2] + ")" : ""); }).join("\n");
      var bc = E("button", "w-btn sek", "Salin baseline"); bc.type = "button"; bc.onclick = function () { copyText(txt, bc); };
      var row = E("div", "w-row"); row.appendChild(bc); rec.out.appendChild(row);
      rec.out.appendChild(E("p", "w-note", "Di VM kasus, rekam sendiri: vmstat 5 60 > baseline-vmstat.txt, df -h > baseline-df.txt, free -h > baseline-free.txt."));
      rec.btn.disabled = false; rec.btn.textContent = "Catat ulang (60 detik)";
      rec = null;
      Ebook.goal("baseline-saved");
    }

    if (mode === "gladi") startScreen(); else start();
  }

  // ------------------------------------------------------------ rubric widget
  function mountRubric(el) {
    injectStyle();
    el.classList.add("m4r");
    var task = el.dataset.task || "", src = el.dataset.src || "";
    el.innerHTML = ""; el.appendChild(E("p", "w-note", "Memuat rubrik…"));
    fetch(src).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(function (data) {
      var R = data[task];
      if (!R || !R.kriteria || !R.kriteria.length) throw new Error("rubrik '" + task + "' tidak ditemukan");
      buildRubric(el, task, R);
    }).catch(function (e) { el.innerHTML = ""; el.appendChild(E("p", "w-err", "Rubrik gagal dimuat: " + e.message)); });
  }
  function buildRubric(el, task, R) {
    var myId = "m4r" + (++uid), mode = "diri", st = load(mode), doneFired = false;
    function key(m) { return "isb-os-rubrik:" + task + ":" + m; }
    function load(m) { try { var o = JSON.parse(localStorage.getItem(key(m))); if (o && o.sel) return o; } catch (e) { /* ignore */ } return { sel: [], notes: [], nama: "" }; }
    function save() { try { localStorage.setItem(key(mode), JSON.stringify(st)); } catch (e) { /* private mode */ } }
    el.innerHTML = "";
    el.appendChild(E("div", "w-title", "Rubrik " + (R.nama || task.toUpperCase()) + ": nilai diri atau nilai rekan"));
    el.appendChild(E("p", "w-note", "Pilih jenjang yang paling cocok dengan bukti yang Anda lihat, bukan yang Anda harapkan. Tulis buktinya. Nilai di sini hanya perkiraan."));
    var row = E("div", "w-row");
    var lm = E("label", null, "Mode "); var sel = E("select"); sel.id = myId + "-m"; lm.htmlFor = sel.id;
    sel.appendChild(new Option("Nilai diri", "diri")); sel.appendChild(new Option("Nilai rekan", "rekan"));
    var nm = E("input", "w-in"); nm.type = "text"; nm.placeholder = "Nama rekan"; nm.setAttribute("aria-label", "Nama rekan"); nm.style.display = "none";
    row.appendChild(lm); row.appendChild(sel); row.appendChild(nm); el.appendChild(row);
    var list = E("div"); el.appendChild(list);
    var sum = E("div", "w-panel m4-sum"); el.appendChild(sum);
    sel.onchange = function () { mode = sel.value; st = load(mode); nm.style.display = mode === "rekan" ? "" : "none"; nm.value = st.nama || ""; draw(); };
    nm.oninput = function () { st.nama = nm.value; save(); summary(); };

    function hue(ind) { var c = String(ind).split(".")[0]; return c === "2" ? "c2" : c === "9" ? "c9" : "c3"; }
    function draw() {
      list.innerHTML = "";
      R.kriteria.forEach(function (k, i) {
        var box = E("div", "w-panel m4-k");
        var h = E("div", "m4-kh");
        h.appendChild(E("strong", null, (i + 1) + ". " + (k.nama || "Kriteria " + (i + 1))));
        h.appendChild(E("span", "lbl ind " + hue(k.ind), "CPL-" + k.ind));
        h.appendChild(E("span", "lbl kind", "Bobot " + k.w + "%"));
        box.appendChild(h);
        if (k.aspek) box.appendChild(E("div", "w-note", k.aspek));
        var g = E("div", "m4-bands"); g.setAttribute("role", "radiogroup"); g.setAttribute("aria-label", "Jenjang untuk " + (k.nama || "kriteria " + (i + 1)));
        var btns = [];
        BANDS.forEach(function (b) {
          var c = E("button", "m4-band"); c.type = "button"; c.setAttribute("role", "radio");
          c.setAttribute("aria-checked", st.sel[i] === b ? "true" : "false");
          c.appendChild(E("span", "lbl band " + b, b)); c.appendChild(E("span", "m4-bv", String(BAND[b])));
          c.appendChild(E("div", null, k[b] || ""));
          c.onclick = function () {
            st.sel[i] = b; save();
            btns.forEach(function (x) { x.setAttribute("aria-checked", x === c ? "true" : "false"); });
            summary();
          };
          btns.push(c); g.appendChild(c);
        });
        box.appendChild(g);
        var lt = E("label", null, "Bukti yang Anda lihat"); lt.style.fontWeight = "700"; lt.style.fontSize = ".68rem";
        var ta = E("textarea"); ta.id = myId + "-t" + i; lt.htmlFor = ta.id;
        ta.placeholder = "Contoh: halaman 3 hanya menyalin definisi, belum dikaitkan dengan toko. Minimal 5 kata.";
        ta.value = st.notes[i] || "";
        var wc = E("div", "m4-wc", words(ta.value) + "/5 kata");
        ta.oninput = function () { st.notes[i] = ta.value; save(); wc.textContent = words(ta.value) + "/5 kata"; summary(); };
        box.appendChild(lt); box.appendChild(ta); box.appendChild(wc);
        list.appendChild(box);
      });
      summary();
    }
    function summary() {
      var s = rubricScore(R.kriteria, st.sel);
      sum.innerHTML = "";
      var h = E("div"); h.appendChild(E("span", "m4-tot", idn(s.total, 1))); h.appendChild(document.createTextNode(" perkiraan nilai (" + s.n + "/" + R.kriteria.length + " kriteria dinilai)"));
      sum.appendChild(h);
      if (!s.complete) sum.appendChild(E("p", "w-note", "Pilih jenjang di semua kriteria."));
      else sum.appendChild(E("p", s.mastery ? "w-ok" : "w-bad", s.mastery ? "Mastery tercapai (nilai ≥ 70)." : "Belum mastery: nilai di bawah 70."));
      if (s.below.length) {
        var ul = E("ul");
        s.below.forEach(function (i) {
          var k = R.kriteria[i]; var li = E("li");
          li.appendChild(E("strong", null, (k.nama || "Kriteria " + (i + 1)) + " (sekarang " + st.sel[i] + "). "));
          li.appendChild(document.createTextNode("Untuk B: " + (k.B || "")));
          ul.appendChild(li);
        });
        sum.appendChild(E("p", "w-warn", "Di bawah B, perlu diperbaiki:")); sum.appendChild(ul);
      }
      var row = E("div", "w-row");
      var bc = E("button", "w-btn", "Salin umpan balik"); bc.type = "button";
      bc.onclick = function () { copyText(rubricFeedback(R, st.sel, st.notes, mode, st.nama), bc); };
      var bk = E("button", "w-btn sek", "Kosongkan"); bk.type = "button";
      bk.onclick = function () { st = { sel: [], notes: [], nama: st.nama }; save(); draw(); };
      row.appendChild(bc); row.appendChild(bk); sum.appendChild(row);
      var all = s.complete && R.kriteria.every(function (k, i) { return words(st.notes[i]) >= 5; });
      if (all && !doneFired) { doneFired = true; Ebook.goal("rubric-done"); }
    }
    draw();
  }

  Ebook.widget("incident", mountIncident);
  Ebook.widget("rubric", mountRubric);
})();
