/* Simulator modul minggu 1-2 (dan bab terkait): layers, syscall, vmhost, procstate,
 * scheduler, race, deadlock. Vanilla JS, tanpa pustaka. Fungsi murni diekspor untuk tes node. */
(function () {
  "use strict";

  /* =================================================================== pure functions */

  function rupiah(n) {
    n = Math.round(n);
    var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (n < 0 ? "-" : "") + "Rp " + s;
  }
  function dec1(x) { return (Math.round(x * 10) / 10).toFixed(1).replace(".", ","); }

  /* ---------- layers */
  var OS_BOX = [["proses", "Proses"], ["memori", "Memori"], ["berkas", "Berkas"], ["io", "Perangkat I/O"], ["jaringan", "Jaringan"]];
  var HW_BOX = [["cpu", "CPU"], ["ram", "RAM"], ["disk", "Disk"], ["nic", "Kartu jaringan"], ["printer", "Printer"]];
  var LAYER_ACTIONS = [
    { k: "buka", label: "Buka aplikasi POS", hops: [
      ["user", "Kasir mengklik ikon aplikasi POS."],
      ["app", "Peluncur meminta SO menjalankan program POS (system call execve)."],
      ["os.proses", "Manajer proses membuat proses baru untuk POS."],
      ["os.memori", "Manajer memori menyiapkan ruang di RAM."],
      ["os.berkas", "Manajer berkas mencari berkas program POS di disk."],
      ["hw.disk", "Disk membaca berkas program."],
      ["hw.ram", "Isi program disalin ke RAM."],
      ["hw.cpu", "CPU mulai menjalankan instruksi program POS."],
      ["app", "SO melapor: proses berjalan. Jendela POS muncul."],
      ["user", "Kasir siap melayani pembeli."]] },
    { k: "simpan", label: "Simpan transaksi", hops: [
      ["user", "Kasir menekan tombol Simpan."],
      ["app", "Aplikasi meminta SO menulis ke berkas (system call write)."],
      ["os.berkas", "Manajer berkas menentukan di mana data disimpan."],
      ["os.memori", "Manajer memori menampung data sementara di cache RAM."],
      ["hw.ram", "Data transaksi ditaruh di RAM dulu."],
      ["hw.disk", "Data ditulis permanen ke disk."],
      ["app", "SO melapor: berhasil. Aplikasi menampilkan \"Transaksi tersimpan\"."],
      ["user", "Kasir melihat konfirmasi."]] },
    { k: "cetak", label: "Cetak struk", hops: [
      ["user", "Kasir menekan tombol Cetak struk."],
      ["app", "Aplikasi meminta SO mengirim data ke printer (system call write ke perangkat)."],
      ["os.io", "Manajer perangkat I/O memakai driver printer dan mengantrekan pekerjaan cetak."],
      ["hw.printer", "Printer mencetak struk."],
      ["app", "SO melapor: cetak selesai."],
      ["user", "Pembeli menerima struk."]] },
    { k: "email", label: "Kirim laporan ke pemilik (email)", hops: [
      ["user", "Kasir menekan Kirim laporan ke pemilik."],
      ["app", "Aplikasi meminta SO membaca berkas laporan (system call read)."],
      ["os.berkas", "Manajer berkas menemukan berkas laporan."],
      ["hw.disk", "Disk membaca isi laporan."],
      ["os.jaringan", "Aplikasi meminta SO mengirim data (system call sendto). Manajer jaringan memecahnya jadi paket."],
      ["hw.nic", "Kartu jaringan mengirim paket ke server email."],
      ["app", "SO melapor: terkirim."],
      ["user", "Pemilik menerima email laporan."]] }
  ];
  /* OS managers and hardware used by an action, in canonical box order */
  function layerUsed(k) {
    var a = LAYER_ACTIONS.filter(function (x) { return x.k === k; })[0];
    var ids = a.hops.map(function (h) { return h[0]; });
    return {
      os: OS_BOX.filter(function (b) { return ids.indexOf("os." + b[0]) >= 0; }).map(function (b) { return b[1]; }),
      hw: HW_BOX.filter(function (b) { return ids.indexOf("hw." + b[0]) >= 0; }).map(function (b) { return b[1]; })
    };
  }

  /* ---------- syscall */
  var SC_OPS = [
    { k: "hitung", label: "Hitung total", sc: null },
    { k: "buka", label: "Buka berkas", sc: "openat" },
    { k: "baca", label: "Baca berkas", sc: "read" },
    { k: "tulis", label: "Tulis berkas", sc: "write" },
    { k: "tutup", label: "Tutup berkas", sc: "close" },
    { k: "memori", label: "Minta memori", sc: "mmap" },
    { k: "kirim", label: "Kirim ke jaringan", sc: "sendto" },
    { k: "layar", label: "Tampilkan ke layar", sc: "write" }
  ];
  var SC_PRESET = ["memori", "buka", "baca", "hitung", "hitung", "tulis", "tulis", "tutup"];
  var SC_MAX = 12, SC_USER_COST = 1, SC_SYS_COST = 5;
  function scOp(k) { return SC_OPS.filter(function (o) { return o.k === k; })[0]; }
  function syscallStats(keys) {
    var calls = {}, sc = 0;
    keys.forEach(function (k) { var o = scOp(k); if (o.sc) { sc++; calls[o.sc] = (calls[o.sc] || 0) + 1; } });
    var table = Object.keys(calls).map(function (n) { return { name: n, calls: calls[n], pct: sc ? calls[n] / sc * 100 : 0 }; });
    table.sort(function (a, b) { return b.calls - a.calls || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0); });
    var user = keys.length - sc;
    return { ops: keys.length, syscalls: sc, user: user, switches: 2 * sc, time: user * SC_USER_COST + sc * SC_SYS_COST, table: table };
  }
  function pad(s, n, right) { s = String(s); while (s.length < n) s = right ? s + " " : " " + s; return s; }
  function straceText(st) {
    var line = "------ --------- ----------------";
    var out = ["% time     calls syscall", line];
    st.table.forEach(function (r) { out.push(pad(r.pct.toFixed(2), 6) + " " + pad(r.calls, 9) + " " + r.name); });
    out.push(line);
    out.push(pad(st.syscalls ? "100.00" : "0.00", 6) + " " + pad(st.syscalls, 9) + " total");
    return out.join("\n");
  }

  /* ---------- vmhost */
  var HOST = { cpu: 8, ram: 32, disk: 500 };
  function vmTotals(vms) {
    return vms.reduce(function (t, v) { t.cpu += v.cpu; t.ram += v.ram; t.disk += v.disk; return t; }, { cpu: 0, ram: 0, disk: 0 });
  }
  function vmStatus(t) {
    return {
      cpu: t.cpu <= HOST.cpu ? "ok" : t.cpu <= 2 * HOST.cpu ? "warn" : "bad",
      ram: t.ram <= HOST.ram ? "ok" : "bad",
      disk: t.disk <= HOST.disk ? "ok" : "bad"
    };
  }
  function costOwn(price, months, monthly) { return price / Math.max(1, months) + monthly; }
  function costCloud(vms, p) {
    return vms.reduce(function (s, v) { return s + v.cpu * p.cpu + v.ram * p.ram + v.disk * p.disk; }, 0);
  }

  /* ---------- scheduler
   * jobs: [{name, arrive, burst, prio}], algo: FCFS | SJF | RR | PRI. Unit-by-unit simulation.
   * Tie-breaks: earlier arrival, then table order. RR: arrivals at t join before the job preempted at t. */
  function schedule(jobs, algo, q) {
    q = Math.max(1, q || 2);
    var n = jobs.length, rem = jobs.map(function (j) { return j.burst; });
    var first = jobs.map(function () { return -1; }), fin = first.slice(), added = jobs.map(function () { return false; });
    var order = jobs.map(function (j, i) { return i; }).sort(function (a, b) { return jobs[a].arrive - jobs[b].arrive || a - b; });
    var timeline = [], ready = [], queue = [], t = 0, done = 0, cur = -1, qleft = 0, guard = 0;
    function key(i) { return algo === "SJF" ? jobs[i].burst : algo === "PRI" ? jobs[i].prio : jobs[i].arrive; }
    while (done < n && guard++ < 5000) {
      order.forEach(function (i) { if (!added[i] && jobs[i].arrive <= t) { added[i] = true; queue.push(i); } });
      if (algo === "RR") {
        if (cur >= 0 && qleft <= 0) { queue.push(cur); cur = -1; }
        if (cur < 0 && queue.length) { cur = queue.shift(); qleft = q; }
      } else if (cur < 0 && queue.length) {
        var best = 0;
        for (var k = 1; k < queue.length; k++) {
          var a = queue[k], b = queue[best];
          if (key(a) < key(b) || (key(a) === key(b) && (jobs[a].arrive < jobs[b].arrive || (jobs[a].arrive === jobs[b].arrive && a < b)))) best = k;
        }
        cur = queue.splice(best, 1)[0];
      }
      ready.push(queue.slice());
      if (cur < 0) { timeline.push(-1); t++; continue; }
      if (first[cur] < 0) first[cur] = t;
      timeline.push(cur); rem[cur]--; qleft--; t++;
      if (rem[cur] === 0) { fin[cur] = t; done++; cur = -1; }
    }
    var rows = jobs.map(function (j, i) {
      var tat = fin[i] - j.arrive;
      return { name: j.name, arrive: j.arrive, burst: j.burst, start: first[i], finish: fin[i], tat: tat, wait: tat - j.burst, resp: first[i] - j.arrive };
    });
    function avg(f, list) { list = list || rows; return list.length ? list.reduce(function (s, r) { return s + r[f]; }, 0) / list.length : null; }
    var kasir = rows.filter(function (r) { return isKasir(r.name); });
    return {
      timeline: timeline, ready: ready, rows: rows,
      avgTat: avg("tat"), avgWait: avg("wait"), avgResp: avg("resp"),
      kasirResp: avg("resp", kasir), kasirCount: kasir.length, otherCount: rows.length - kasir.length
    };
  }
  function isKasir(name) { return /^kasir/i.test(String(name).trim()); }
  var SCHED_DEFAULT = [
    { name: "Kasir-1", arrive: 0, burst: 2, prio: 1 },
    { name: "Laporan", arrive: 0, burst: 6, prio: 3 },
    { name: "Kasir-2", arrive: 1, burst: 2, prio: 1 },
    { name: "Backup", arrive: 2, burst: 4, prio: 4 },
    { name: "Kasir-3", arrive: 5, burst: 1, prio: 1 }
  ];
  var ALGOS = [["FCFS", "FCFS (datang duluan, dilayani duluan)"], ["SJF", "SJF (pekerjaan terpendek dulu)"], ["RR", "Round Robin (bergiliran)"], ["PRI", "Prioritas (angka kecil dulu)"]];

  /* ---------- race */
  var RACE_STEPS = { plain: ["baca", "kurangi", "tulis"], lock: ["kunci", "baca", "kurangi", "tulis", "lepas"] };
  var RACE_LABEL = { kunci: "ambil kunci (flock)", baca: "baca stok ke variabel lokal", kurangi: "kurangi lokal 1", tulis: "tulis lokal ke stok", lepas: "lepas kunci" };
  function raceNew(start, lock) {
    return { start: start, stok: start, lock: !!lock, holder: null, th: { A: { pc: 0, local: null }, B: { pc: 0, local: null } } };
  }
  function raceSteps(s) { return s.lock ? RACE_STEPS.lock : RACE_STEPS.plain; }
  function raceFinished(s, t) { return s.th[t].pc >= raceSteps(s).length; }
  function raceBlocked(s, t) { var st = raceSteps(s), p = s.th[t].pc; return p < st.length && st[p] === "kunci" && s.holder && s.holder !== t; }
  function raceCanStep(s, t) { return !raceFinished(s, t) && !raceBlocked(s, t); }
  function raceStep(s, t) {
    var x = s.th[t], k = raceSteps(s)[x.pc], msg;
    if (k === "kunci") { s.holder = t; msg = "ambil kunci"; }
    else if (k === "baca") { x.local = s.stok; msg = "baca stok, lokal = " + x.local; }
    else if (k === "kurangi") { x.local -= 1; msg = "kurangi, lokal = " + x.local; }
    else if (k === "tulis") { s.stok = x.local; msg = "tulis stok = " + s.stok; }
    else { s.holder = null; msg = "lepas kunci"; }
    x.pc++;
    return { kind: k, msg: msg };
  }
  function raceAllDone(s) { return raceFinished(s, "A") && raceFinished(s, "B"); }
  function mulberry32(a) {
    return function () {
      a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function raceRandom(runs, start, lock, rnd) {
    var lost = 0;
    for (var i = 0; i < runs; i++) {
      var s = raceNew(start, lock), g = 0;
      while (!raceAllDone(s) && g++ < 50) {
        var c = ["A", "B"].filter(function (t) { return raceCanStep(s, t); });
        raceStep(s, c[Math.floor(rnd() * c.length)]);
      }
      if (s.stok !== start - 2) lost++;
    }
    return lost;
  }

  /* ---------- deadlock */
  /* waitFor: {T: T' or null}; returns the cycle as a list of transactions, or null */
  function findCycle(waitFor) {
    var keys = Object.keys(waitFor);
    for (var i = 0; i < keys.length; i++) {
      var path = [], x = keys[i];
      while (x && path.indexOf(x) < 0) { path.push(x); x = waitFor[x] || null; }
      if (x) return path.slice(path.indexOf(x));
    }
    return null;
  }
  function dlNew(three, rule) {
    var R = three ? ["Stok", "Pesanan", "Pembayaran"] : ["Stok", "Pesanan"];
    var T = three ? ["T1", "T2", "T3"] : ["T1", "T2"];
    var s = { R: R, T: T, rule: !!rule, holder: {}, queue: {}, wait: {}, held: {}, req: {}, state: {}, full: {}, closer: null };
    R.forEach(function (r) { s.holder[r] = null; s.queue[r] = []; });
    T.forEach(function (t) { s.wait[t] = null; s.held[t] = []; s.req[t] = []; s.state[t] = "aktif"; s.full[t] = false; });
    return s;
  }
  function dlWaitFor(s) {
    var w = {};
    s.T.forEach(function (t) { w[t] = s.wait[t] ? s.holder[s.wait[t]] : null; });
    return w;
  }
  function dlCycle(s) { return findCycle(dlWaitFor(s)); }
  function dlCheckFull(s) {
    s.T.forEach(function (t) {
      if (s.req[t].length >= 2 && s.req[t].every(function (r) { return s.held[t].indexOf(r) >= 0; })) s.full[t] = true;
    });
  }
  function dlLock(s, t, r) {
    if (s.state[t] !== "aktif") return { kind: "refuse", msg: t + " sudah " + s.state[t] + ". Tekan Reset untuk mulai lagi." };
    if (s.wait[t]) return { kind: "refuse", msg: t + " sedang menunggu " + s.wait[t] + ", jadi tidak bisa melakukan apa pun." };
    if (s.held[t].indexOf(r) >= 0) return { kind: "refuse", msg: t + " sudah memegang kunci " + r + "." };
    if (s.rule) {
      var idx = s.R.indexOf(r);
      var later = s.held[t].filter(function (h) { return s.R.indexOf(h) > idx; });
      if (later.length) return { kind: "refuse", msg: "Ditolak oleh aturan urutan: " + t + " sudah memegang " + later.join(", ") + ", jadi tidak boleh meminta " + r + " sesudahnya. Urutan wajib: " + s.R.join(" → ") + "." };
    }
    if (s.req[t].indexOf(r) < 0) s.req[t].push(r);
    if (!s.holder[r]) {
      s.holder[r] = t; s.held[t].push(r); dlCheckFull(s);
      return { kind: "grant", msg: t + " mengunci " + r + "." };
    }
    s.wait[t] = r; s.queue[r].push(t);
    var cyc = dlCycle(s);
    if (cyc) s.closer = t;
    return { kind: "wait", msg: t + " ingin " + r + ", tetapi " + r + " dipegang " + s.holder[r] + ". " + t + " menunggu.", cycle: cyc };
  }
  function dlRelease(s, t, aborted) {
    var msgs = [];
    if (s.wait[t]) {
      var q = s.queue[s.wait[t]]; q.splice(q.indexOf(t), 1); s.wait[t] = null;
    }
    s.held[t].slice().forEach(function (r) {
      s.holder[r] = null;
      if (s.queue[r].length) {
        var nx = s.queue[r].shift();
        s.holder[r] = nx; s.held[nx].push(r); s.wait[nx] = null;
        msgs.push(r + " dilepas " + t + " dan langsung diberikan ke " + nx + " yang menunggu.");
      } else msgs.push(r + " dilepas " + t + ".");
    });
    s.held[t] = [];
    s.state[t] = aborted ? "dibatalkan" : "selesai";
    if (s.closer === t) s.closer = null;
    dlCheckFull(s);
    return msgs;
  }
  function dlCycleText(c) {
    return c.map(function (t, i) { return t + " menunggu " + c[(i + 1) % c.length]; }).join(", ");
  }

  var api = {
    rupiah: rupiah, dec1: dec1, LAYER_ACTIONS: LAYER_ACTIONS, layerUsed: layerUsed,
    SC_PRESET: SC_PRESET, syscallStats: syscallStats, straceText: straceText,
    vmTotals: vmTotals, vmStatus: vmStatus, costOwn: costOwn, costCloud: costCloud,
    schedule: schedule, SCHED_DEFAULT: SCHED_DEFAULT, isKasir: isKasir,
    raceNew: raceNew, raceStep: raceStep, raceCanStep: raceCanStep, raceAllDone: raceAllDone, raceRandom: raceRandom, mulberry32: mulberry32,
    findCycle: findCycle, dlNew: dlNew, dlLock: dlLock, dlRelease: dlRelease, dlCycle: dlCycle, dlCycleText: dlCycleText
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window === "undefined" || typeof document === "undefined" || !window.Ebook) return;

  /* =================================================================== DOM helpers */
  var Ebook = window.Ebook, NS = "http://www.w3.org/2000/svg", uid = 0;
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function txtEl(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; }
  function btn(label, cls) { var b = mk("button", cls || "w-btn"); b.type = "button"; b.textContent = label; return b; }
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function T(x, y, text, size, style, parent, anchor) {
    var e = S("text", { x: x, y: y, "font-size": size || 13, "text-anchor": anchor || "middle", style: "fill:var(--w-ink);" + (style || "") }, parent);
    e.textContent = text; return e;
  }
  function svgRoot(w, h) { return S("svg", { viewBox: "0 0 " + w + " " + h, width: "100%", role: "img" }); }
  function clear(e) { while (e.firstChild) e.removeChild(e.firstChild); }
  function reduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function arrowDefs(svg, id, color) {
    var d = S("defs", {}, svg);
    var m = S("marker", { id: id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, d);
    S("path", { d: "M0,0 L10,5 L0,10 z", style: "fill:" + color }, m);
  }
  function title(el, text) { el.appendChild(txtEl("div", "w-title", text)); }
  function msgBox(cls, text) { var d = mk("div", cls); d.textContent = text; return d; }
  function setMsg(box, cls, text) { clear(box); if (text) box.appendChild(msgBox(cls, text)); }
  function numIn(val, min, max, step) {
    var i = mk("input", "m12-num"); i.type = "number"; i.value = val; i.min = min; i.max = max; if (step) i.step = step; return i;
  }
  function clampInt(v, min, max, dflt) { v = parseInt(v, 10); if (isNaN(v)) v = dflt; return Math.max(min, Math.min(max, v)); }

  function injectCss() {
    if (document.getElementById("m12-css")) return;
    var s = document.createElement("style"); s.id = "m12-css";
    s.textContent = [
      ".md-typeset .m12 svg text{font-family:var(--md-text-font-family,sans-serif)}",
      ".md-typeset .m12-tok{transition:transform .55s ease}",
      ".md-typeset .m12-fade{transition:fill .3s,fill-opacity .3s,stroke .3s,opacity .3s}",
      ".md-typeset .m12-log{margin:.3rem 0;padding-left:1.5rem;max-height:14rem;overflow:auto}",
      ".md-typeset .m12-log li{margin:.1rem 0}",
      ".md-typeset .m12-plain{list-style:none;padding-left:0}",
      ".md-typeset .m12-chips{display:flex;flex-wrap:wrap;gap:.3rem;min-height:1.7rem;align-items:center}",
      ".md-typeset .m12-chip{font:inherit;border:1px solid var(--w-line);border-radius:1rem;padding:.05rem .6rem;background:var(--md-default-bg-color);color:var(--w-ink);cursor:pointer}",
      ".md-typeset .m12-chip.sc{border-color:var(--cpl2-viz)}",
      ".md-typeset .m12-chip:hover{background:var(--w-bad-bg)}",
      ".md-typeset .m12-t{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;margin:.3rem 0}",
      ".md-typeset .m12-t th,.md-typeset .m12-t td{border:1px solid var(--w-line);padding:.2rem .45rem;text-align:right}",
      ".md-typeset .m12-t th:first-child,.md-typeset .m12-t td:first-child{text-align:left}",
      ".md-typeset .m12-t tfoot td{font-weight:700}",
      ".md-typeset .m12-t input{width:100%}",
      ".md-typeset .m12-bar{position:relative;height:1.1rem;border-radius:.3rem;background:var(--w-line);overflow:hidden;margin:.15rem 0 .55rem}",
      ".md-typeset .m12-bar>span{position:absolute;left:0;top:0;bottom:0;border-radius:.3rem;transition:width .3s,background-color .3s}",
      ".md-typeset .m12-bar>i{position:absolute;top:0;bottom:0;width:3px;margin-left:-1px;background:var(--w-ink)}",
      ".md-typeset .m12-big{font-size:2.4rem;font-weight:800;font-variant-numeric:tabular-nums;display:inline-block;transition:transform .25s,color .25s;line-height:1.1}",
      ".md-typeset .m12-pop{transform:scale(1.35);color:var(--task-viz)}",
      ".md-typeset .m12-steps{list-style:none;margin:.3rem 0;padding:0}",
      ".md-typeset .m12-steps li{padding:.2rem .5rem;border-radius:.3rem;margin:.12rem 0;color:var(--w-ink2);border:1px solid transparent}",
      ".md-typeset .m12-steps li.now{background:var(--w-accent-bg);color:var(--w-ink);font-weight:700;border-color:var(--w-accent)}",
      ".md-typeset .m12-steps li.done{color:var(--w-ink)}",
      ".md-typeset .m12-steps li.done::before{content:'\\2713  '}",
      ".md-typeset .m12 label{display:inline-flex;align-items:center;gap:.3rem;cursor:pointer}",
      ".md-typeset .m12-vm{display:grid;grid-template-columns:auto 1fr 4.5rem;gap:.15rem .55rem;align-items:center}",
      ".md-typeset .m12-vm input[type=range]{width:100%}",
      ".md-typeset .m12-num{width:4.6rem}",
      ".md-typeset .m12-wide{width:9rem}",
      ".md-typeset .m12-msg{min-height:1.7rem;margin:.35rem 0}",
      ".md-typeset .m12-msg>div{margin:.15rem 0}",
      ".md-typeset .m12-kv{font-variant-numeric:tabular-nums}",
      ".md-typeset .m12-kv b{font-size:.9rem}",
      ".md-typeset .m12-center{text-align:center}",
      ".md-typeset .m12-tokbtn{cursor:pointer}",
      "@media (prefers-reduced-motion: reduce){.md-typeset .m12 *{transition:none!important;animation:none!important}}"
    ].join("\n");
    document.head.appendChild(s);
  }
  function widget(name, fn) {
    Ebook.widget(name, function (el) { injectCss(); el.classList.add("m12"); fn(el); });
  }

  /* =================================================================== 1. layers */
  widget("layers", function (el) {
    title(el, "Satu klik kasir, lewat lapisan mana saja?");
    var row = mk("div", "w-row");
    var sel = mk("select");
    LAYER_ACTIONS.forEach(function (a) { var o = mk("option"); o.value = a.k; o.textContent = a.label; sel.appendChild(o); });
    var bRun = btn("Jalankan"), bStep = btn("Langkah", "w-btn sek");
    row.appendChild(txtEl("span", null, "Aksi:")); row.appendChild(sel); row.appendChild(bRun); row.appendChild(bStep);
    el.appendChild(row);

    var W = 700, svg = svgRoot(W, 380), boxes = {}, pos = {};
    function band(y, h, label) {
      S("rect", { x: 10, y: y, width: W - 20, height: h, rx: 10, style: "fill:var(--md-default-bg-color);stroke:var(--w-line)" }, svg);
      T(24, y + 22, label, 14, "font-weight:700", svg, "start");
    }
    band(8, 54, "Pengguna (kasir)"); pos.user = [W / 2, 35];
    band(76, 54, "Aplikasi POS"); pos.app = [W / 2, 103];
    band(144, 106, "Sistem operasi");
    band(262, 108, "Perangkat keras");
    function row5(list, prefix, y, color) {
      var bw = 122, gap = 9, x0 = (W - (5 * bw + 4 * gap)) / 2;
      list.forEach(function (b, i) {
        var x = x0 + i * (bw + gap), id = prefix + "." + b[0];
        var r = S("rect", { x: x, y: y, width: bw, height: 54, rx: 8, "class": "m12-fade", style: "fill:" + color + ";fill-opacity:0;stroke:var(--w-line);stroke-width:1.5" }, svg);
        T(x + bw / 2 + 8, y + 32, b[1], 12.5, "", svg);
        boxes[id] = { rect: r, color: color }; pos[id] = [x + 13, y + 27];
      });
    }
    row5(OS_BOX, "os", 180, "var(--cpl9-viz)");
    row5(HW_BOX, "hw", 300, "var(--cpl2-viz)");
    var tok = S("g", { "class": "m12-tok" }, svg);
    S("circle", { r: 10, style: "fill:var(--task-viz);stroke:var(--md-default-bg-color);stroke-width:2.5" }, tok);
    el.appendChild(svg);

    var info = mk("div", "w-note"), log = mk("ol", "m12-log"), msg = mk("div", "m12-msg");
    el.appendChild(info); el.appendChild(log); el.appendChild(msg);

    var ran = {}, idx = -1, timer = null;
    function act() { return LAYER_ACTIONS.filter(function (a) { return a.k === sel.value; })[0]; }
    function moveTok(p) { tok.style.transform = "translate(" + p[0] + "px," + p[1] + "px)"; }
    function paint() {
      var a = act(), lit = {};
      for (var i = 0; i <= idx && i < a.hops.length; i++) lit[a.hops[i][0]] = true;
      var cur = idx >= 0 ? a.hops[idx][0] : null;
      Object.keys(boxes).forEach(function (id) {
        var b = boxes[id];
        b.rect.style.fillOpacity = id === cur ? 0.55 : lit[id] ? 0.22 : 0;
        b.rect.style.stroke = lit[id] ? b.color : "var(--w-line)";
        b.rect.style.strokeWidth = id === cur ? 3 : 1.5;
      });
      moveTok(idx >= 0 ? pos[cur] : pos.user);
      clear(log);
      for (var j = 0; j <= idx; j++) log.appendChild(txtEl("li", null, a.hops[j][1]));
      if (idx === a.hops.length - 1) {
        var u = layerUsed(a.k);
        setMsg(msg, "w-ok", "Selesai. SO yang bekerja: " + u.os.join(", ") + ". Perangkat keras: " + u.hw.join(", ") + ".");
      } else setMsg(msg, "", "");
      var n = Object.keys(ran).length;
      info.textContent = "Aksi yang sudah dicoba: " + n + " dari 4." + (idx < 0 ? " Tekan Jalankan atau Langkah." : "");
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function advance() {
      var a = act();
      if (idx >= a.hops.length - 1) { stop(); return; }
      idx++;
      if (idx === a.hops.length - 1) {
        stop(); ran[a.k] = true;
        if (Object.keys(ran).length >= 4) Ebook.goal("layers-all");
      }
      paint();
    }
    bRun.onclick = function () {
      stop(); idx = -1;
      if (reduced()) { idx = act().hops.length - 2; advance(); return; }
      paint(); advance(); timer = setInterval(advance, 1000);
    };
    bStep.onclick = function () {
      stop();
      if (idx >= act().hops.length - 1) idx = -1;
      advance();
    };
    sel.onchange = function () { stop(); idx = -1; paint(); };
    paint();
  });

  /* =================================================================== 2. syscall */
  widget("syscall", function (el) {
    title(el, "Mode pengguna vs mode kernel");
    var seq = el.dataset.preset ? SC_PRESET.slice() : [];
    el.appendChild(txtEl("div", "w-note", "Klik operasi untuk menambah urutan (maks " + SC_MAX + "). Klik operasi di urutan untuk menghapusnya."));
    var pal = mk("div", "w-row");
    SC_OPS.forEach(function (o) {
      var b = btn(o.label + (o.sc ? " (" + o.sc + ")" : ""), "w-btn sek");
      b.onclick = function () { if (seq.length >= SC_MAX) { setMsg(msg, "w-warn", "Urutan sudah " + SC_MAX + " operasi."); return; } seq.push(o.k); rebuild(); };
      pal.appendChild(b);
    });
    el.appendChild(pal);
    var row2 = mk("div", "w-row"), preset = mk("select");
    [["", "Pilih program contoh..."], ["simpan", "Program simpan_transaksi.py"]].forEach(function (p) { var o = mk("option"); o.value = p[0]; o.textContent = p[1]; preset.appendChild(o); });
    var bClr = btn("Hapus urutan", "w-btn sek"), bRun = btn("Jalankan"), bStep = btn("Langkah", "w-btn sek"), bNow = btn("Langsung", "w-btn sek");
    [preset, bClr, bRun, bStep, bNow].forEach(function (x) { row2.appendChild(x); });
    el.appendChild(row2);
    var chips = mk("div", "m12-chips"); el.appendChild(chips);
    var W = 680, YU = 50, YK = 138, svg = svgRoot(W, 190); el.appendChild(svg);
    var live = mk("div", "m12-kv"), msg = mk("div", "m12-msg"), res = mk("div");
    el.appendChild(live); el.appendChild(msg); el.appendChild(res);

    var g = null, pts = [], segLen = [], total = 0, opEnd = [], pos = 0, target = 0, raf = 0, last = 0, marker, trail, opRects = [], kLane;

    function layout() {
      clear(svg);
      kLane = S("rect", { x: 112, y: YK - 30, width: W - 122, height: 60, rx: 8, "class": "m12-fade", style: "fill:var(--cpl2-viz);fill-opacity:.07;stroke:var(--cpl2-viz)" }, svg);
      S("rect", { x: 112, y: YU - 30, width: W - 122, height: 60, rx: 8, style: "fill:var(--cpl3-viz);fill-opacity:.07;stroke:var(--cpl3-viz)" }, svg);
      T(8, YU - 2, "Mode", 12, "", svg, "start"); T(8, YU + 13, "pengguna", 12, "font-weight:700", svg, "start");
      T(8, YK - 2, "Mode", 12, "", svg, "start"); T(8, YK + 13, "kernel", 12, "font-weight:700", svg, "start");
      S("line", { x1: 112, x2: W - 10, y1: (YU + YK) / 2, y2: (YU + YK) / 2, style: "stroke:var(--w-ink2);stroke-dasharray:5 4" }, svg);
      T(W - 14, (YU + YK) / 2 - 5, "batas mode (perpindahan)", 10.5, "fill:var(--w-ink2)", svg, "end");
      var n = seq.length, step = n ? Math.min(80, (W - 150) / n) : 80, x0 = 130;
      pts = [[x0 - 10, YU]]; opEnd = []; opRects = [];
      seq.forEach(function (k, i) {
        var o = scOp(k), cx = x0 + step * (i + 0.5), bw = step - 6, y = o.sc ? YK : YU;
        var r = S("rect", { x: cx - bw / 2, y: y - 13, width: bw, height: 26, rx: 5, "class": "m12-fade",
          style: "fill:" + (o.sc ? "var(--cpl2-viz)" : "var(--cpl3-viz)") + ";fill-opacity:.15;stroke:" + (o.sc ? "var(--cpl2-viz)" : "var(--cpl3-viz)") }, svg);
        T(cx, y + 4, o.sc || "hitung", step < 50 ? 9.5 : 11, "", svg);
        opRects.push(r);
        if (o.sc) { var d = step * 0.3; pts.push([cx - d, YU]); pts.push([cx, YK]); pts.push([cx + d, YU]); }
        else pts.push([cx, YU]);
        opEnd.push(pts.length - 1);
      });
      if (n) pts.push([x0 + step * n, YU]);
      segLen = [0]; total = 0;
      for (var i = 1; i < pts.length; i++) { total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segLen.push(total); }
      opEnd = opEnd.map(function (pi) { return segLen[pi]; });
      var ptsStr = pts.map(function (p) { return p.join(","); }).join(" ");
      S("polyline", { points: ptsStr, style: "fill:none;stroke:var(--w-ink2);stroke-opacity:.35;stroke-width:2;stroke-dasharray:3 4" }, svg);
      trail = S("polyline", { points: ptsStr, style: "fill:none;stroke:var(--task-viz);stroke-width:3;stroke-dasharray:" + total + " " + (total + 10) + ";stroke-dashoffset:" + total }, svg);
      marker = S("circle", { r: 8, cx: pts[0][0], cy: pts[0][1], style: "fill:var(--task-viz);stroke:var(--md-default-bg-color);stroke-width:2" }, svg);
      if (!n) T(W / 2 + 50, YU + 5, "Urutan masih kosong", 13, "fill:var(--w-ink2)", svg);
    }
    function at(d) {
      for (var i = 1; i < pts.length; i++) if (d <= segLen[i] || i === pts.length - 1) {
        var L = segLen[i] - segLen[i - 1] || 1, f = Math.max(0, Math.min(1, (d - segLen[i - 1]) / L));
        return [pts[i - 1][0] + f * (pts[i][0] - pts[i - 1][0]), pts[i - 1][1] + f * (pts[i][1] - pts[i - 1][1])];
      }
      return pts[0];
    }
    function doneOps() { var c = 0; opEnd.forEach(function (e) { if (pos >= e - 0.01) c++; }); return c; }
    function draw() {
      var p = at(pos);
      marker.setAttribute("cx", p[0]); marker.setAttribute("cy", p[1]);
      trail.style.strokeDashoffset = total - pos;
      var k = doneOps();
      opRects.forEach(function (r, i) { r.style.fillOpacity = i < k ? 0.45 : 0.15; });
      kLane.style.fillOpacity = p[1] > (YU + YK) / 2 ? 0.25 : 0.07;
      var st = syscallStats(seq.slice(0, k));
      live.innerHTML = "Operasi: <b>" + k + "</b>/" + seq.length + " · System call: <b>" + st.syscalls + "</b> · Perpindahan mode: <b>" + st.switches + "</b> · Waktu: <b>" + st.time + "</b> satuan";
    }
    function finish() {
      var st = syscallStats(seq);
      clear(res);
      var p = mk("p");
      p.innerHTML = "<b>Hasil:</b> " + st.ops + " operasi, " + st.syscalls + " system call, " + st.switches + " perpindahan mode, perkiraan waktu " +
        st.user + "×" + SC_USER_COST + " + " + st.syscalls + "×" + SC_SYS_COST + " = <b>" + st.time + " satuan</b>.";
      res.appendChild(p);
      res.appendChild(txtEl("div", "w-note", "Ringkasan gaya strace -c (hitungan panggilan per system call):"));
      res.appendChild(txtEl("div", "w-out", "$ strace -c ./program\n" + straceText(st)));
      if (st.syscalls >= 3) Ebook.goal("sc-run");
      if (st.ops >= 3 && st.syscalls === 0) Ebook.goal("sc-user-only");
      if (st.ops) setMsg(msg, st.syscalls ? "w-ok" : "w-warn", st.syscalls ? "Setiap system call = 2 kali pindah mode (masuk kernel, keluar lagi). Itu sebabnya system call lebih mahal." : "Tidak ada system call: program hanya menghitung, tidak menyentuh berkas, layar, atau jaringan.");
    }
    function tick(ts) {
      var dt = last ? ts - last : 16; last = ts;
      pos = Math.min(target, pos + dt * 0.32);
      draw();
      if (pos < target) raf = requestAnimationFrame(tick);
      else { raf = 0; last = 0; if (pos >= total && seq.length) finish(); }
    }
    function go(t) {
      target = t; clear(res); setMsg(msg, "", "");
      if (reduced()) { pos = t; draw(); if (pos >= total && seq.length) finish(); return; }
      if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
    }
    function stopAnim() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }
    function rebuild() {
      stopAnim(); pos = 0; target = 0; clear(res); setMsg(msg, "", "");
      clear(chips);
      if (!seq.length) chips.appendChild(txtEl("span", "w-note", "(urutan kosong)"));
      seq.forEach(function (k, i) {
        var o = scOp(k), c = btn((i + 1) + ". " + o.label, "m12-chip" + (o.sc ? " sc" : ""));
        c.title = "Klik untuk menghapus";
        c.onclick = function () { seq.splice(i, 1); rebuild(); };
        chips.appendChild(c);
      });
      layout(); draw();
    }
    preset.onchange = function () { if (preset.value === "simpan") { seq = SC_PRESET.slice(); rebuild(); } preset.value = ""; };
    bClr.onclick = function () { seq = []; rebuild(); };
    bRun.onclick = function () {
      if (!seq.length) { setMsg(msg, "w-warn", "Tambahkan operasi dulu, atau pilih program contoh."); return; }
      stopAnim(); pos = 0; draw(); go(total);
    };
    bStep.onclick = function () {
      if (!seq.length) { setMsg(msg, "w-warn", "Tambahkan operasi dulu."); return; }
      stopAnim();
      if (pos >= total) { pos = 0; draw(); }
      var k = doneOps(); pos = k ? opEnd[k - 1] : 0;
      go(k >= opEnd.length - 1 ? total : opEnd[k]);
    };
    bNow.onclick = function () {
      if (!seq.length) { setMsg(msg, "w-warn", "Tambahkan operasi dulu."); return; }
      stopAnim(); pos = total; target = total; draw(); clear(res); finish();
    };
    rebuild();
  });

  /* =================================================================== 3. vmhost */
  widget("vmhost", function (el) {
    title(el, "Satu server fisik, banyak mesin virtual");
    el.appendChild(txtEl("div", "w-note", "Server fisik: " + HOST.cpu + " core CPU, " + HOST.ram + " GB RAM, " + HOST.disk + " GB disk. Geser slider untuk mengatur jatah tiap VM."));
    var vms = [{ name: "POS + database", cpu: 2, ram: 4, disk: 50 }, { name: "Laporan + backup", cpu: 1, ram: 2, disk: 20 }];
    var nextNo = 3;
    var list = mk("div", "w-grid2"); el.appendChild(list);
    var row = mk("div", "w-row"), bAdd = btn("Tambah VM"); row.appendChild(bAdd); el.appendChild(row);
    var bars = mk("div", "w-panel"), msg = mk("div", "m12-msg");
    el.appendChild(bars); el.appendChild(msg);

    var SL = [["cpu", "vCPU", 1, 8, 1, ""], ["ram", "RAM", 1, 32, 1, " GB"], ["disk", "Disk", 10, 300, 10, " GB"]];
    function drawList() {
      clear(list);
      vms.forEach(function (v, i) {
        var p = mk("div", "w-panel"), head = mk("div", "w-row"), nm = mk("input", "w-in");
        nm.value = v.name; nm.setAttribute("aria-label", "Nama VM"); nm.oninput = function () { v.name = nm.value; };
        var del = btn("Hapus", "w-btn sek"); del.disabled = vms.length <= 1;
        del.onclick = function () { vms.splice(i, 1); drawList(); update(); };
        head.appendChild(nm); head.appendChild(del); p.appendChild(head);
        var grid = mk("div", "m12-vm");
        SL.forEach(function (s) {
          var r = mk("input"); r.type = "range"; r.min = s[2]; r.max = s[3]; r.step = s[4]; r.value = v[s[0]];
          r.setAttribute("aria-label", s[1] + " " + v.name);
          var out = txtEl("span", "m12-kv", v[s[0]] + s[5]);
          r.oninput = function () { v[s[0]] = parseInt(r.value, 10); out.textContent = v[s[0]] + s[5]; update(); };
          grid.appendChild(txtEl("span", null, s[1])); grid.appendChild(r); grid.appendChild(out);
        });
        p.appendChild(grid); list.appendChild(p);
      });
      bAdd.disabled = vms.length >= 6;
    }
    bAdd.onclick = function () {
      if (vms.length >= 6) return;
      vms.push({ name: "VM " + nextNo++, cpu: 1, ram: 2, disk: 20 }); drawList(); update();
    };

    /* cost panel */
    var cp = mk("div", "w-panel"); el.appendChild(cp);
    cp.appendChild(txtEl("div", "w-title", "Biaya: membeli server baru vs cloud"));
    cp.appendChild(txtEl("div", "w-note", "Harga di bawah adalah angka contoh, ganti dengan harga resmi. Bila server sudah ada dan masih longgar, harga belinya tidak dihitung lagi: bandingkan biaya tambahannya saja."));
    var cg = mk("div", "w-grid2"); cp.appendChild(cg);
    function field(parent, label, val, suffix) {
      var r = mk("div", "w-row"), i = numIn(val, 0, 1e12); i.className = "w-in m12-wide";
      r.appendChild(txtEl("span", null, label)); r.appendChild(i); if (suffix) r.appendChild(txtEl("span", "w-note", suffix));
      parent.appendChild(r); i.oninput = update; return i;
    }
    var pOwn = mk("div"), pCloud = mk("div");
    pOwn.appendChild(txtEl("b", null, "Server sendiri"));
    var fPrice = field(pOwn, "Harga beli Rp", 60000000), fLife = field(pOwn, "Umur pakai", 48, "bulan"), fRun = field(pOwn, "Listrik + perawatan Rp", 1000000, "/bulan");
    pCloud.appendChild(txtEl("b", null, "Cloud (sewa per bulan)"));
    var fCpu = field(pCloud, "Per vCPU Rp", 150000), fRam = field(pCloud, "Per GB RAM Rp", 75000), fDisk = field(pCloud, "Per GB disk Rp", 1500);
    cg.appendChild(pOwn); cg.appendChild(pCloud);
    var costOut = mk("div"); cp.appendChild(costOut);

    function bar(label, used, cap, unit, status) {
      var scale = Math.max(cap, used) * 1.08, d = mk("div");
      var col = status === "ok" ? "var(--cpl9-viz)" : status === "warn" ? "var(--cpl2-viz)" : "var(--w-bad)";
      d.appendChild(mk("div", "m12-kv", label + ": <b>" + used + "</b> dari " + cap + unit + " fisik (" + Math.round(used / cap * 100) + "%)"));
      var b = mk("div", "m12-bar"), f = mk("span"), m = mk("i");
      f.style.width = (used / scale * 100) + "%"; f.style.backgroundColor = col; m.style.left = (cap / scale * 100) + "%";
      b.appendChild(f); b.appendChild(m); d.appendChild(b); return d;
    }
    function num(i) { var v = parseFloat(i.value); return isNaN(v) || v < 0 ? 0 : v; }
    function update() {
      var t = vmTotals(vms), st = vmStatus(t);
      clear(bars);
      bars.appendChild(txtEl("div", "w-title", "Jatah VM vs kapasitas fisik (garis hitam = batas fisik)"));
      bars.appendChild(bar("vCPU", t.cpu, HOST.cpu, " core", st.cpu));
      bars.appendChild(bar("RAM", t.ram, HOST.ram, " GB", st.ram));
      bars.appendChild(bar("Disk", t.disk, HOST.disk, " GB", st.disk));
      clear(msg);
      if (st.cpu === "warn") msg.appendChild(msgBox("w-warn", "Overcommit CPU (" + t.cpu + " vCPU untuk " + HOST.cpu + " core): masih jalan, tapi bisa lambat saat semua VM sibuk."));
      if (st.cpu === "bad") msg.appendChild(msgBox("w-bad", "vCPU " + t.cpu + " lebih dari 2× jumlah core: terlalu padat, semua VM akan lambat."));
      if (st.ram === "bad") msg.appendChild(msgBox("w-bad", "RAM " + t.ram + " GB > " + HOST.ram + " GB: VM tidak bisa dijalankan bersamaan / swap berat."));
      if (st.disk === "bad") msg.appendChild(msgBox("w-bad", "Disk " + t.disk + " GB > " + HOST.disk + " GB: tidak muat."));
      if (st.cpu === "ok" && st.ram === "ok" && st.disk === "ok") msg.appendChild(msgBox("w-ok", vms.length + " VM muat di satu server fisik."));
      if (t.ram > HOST.ram) Ebook.goal("vm-overram");
      if (vms.length >= 4 && t.ram <= HOST.ram && t.disk <= HOST.disk && t.cpu <= 2 * HOST.cpu) Ebook.goal("vm-fit4");
      var own = costOwn(num(fPrice), num(fLife), num(fRun));
      var cloud = costCloud(vms, { cpu: num(fCpu), ram: num(fRam), disk: num(fDisk) });
      var tb = mk("table", "m12-t");
      tb.innerHTML = "<thead><tr><th>Pilihan</th><th>Per bulan</th><th>Per 12 bulan</th></tr></thead><tbody>" +
        "<tr><td>Server sendiri (" + rupiah(num(fPrice)) + " ÷ " + Math.max(1, num(fLife)) + " bulan + " + rupiah(num(fRun)) + ")</td><td>" + rupiah(own) + "</td><td>" + rupiah(own * 12) + "</td></tr>" +
        "<tr><td>Cloud (" + t.cpu + " vCPU, " + t.ram + " GB RAM, " + t.disk + " GB disk)</td><td>" + rupiah(cloud) + "</td><td>" + rupiah(cloud * 12) + "</td></tr></tbody>";
      clear(costOut); costOut.appendChild(tb);
      var diff = Math.abs(own - cloud);
      costOut.appendChild(msgBox("w-ok", Math.round(own) === Math.round(cloud) ? "Biaya sama." :
        (cloud < own ? "Cloud lebih murah " : "Server sendiri lebih murah ") + rupiah(diff) + " per bulan (" + rupiah(diff * 12) + " per 12 bulan)."));
    }
    drawList(); update();
  });

  /* =================================================================== 4. procstate */
  widget("procstate", function (el) {
    title(el, "Status proses: siapa yang sedang memakai CPU?");
    var STATES = {
      baru: { label: "Baru (New)", stat: "–", x: 20, y: 20, w: 150, h: 72 },
      siap: { label: "Siap (Ready)", stat: "R", x: 150, y: 138, w: 160, h: 76 },
      jalan: { label: "Berjalan (Running)", stat: "R", x: 400, y: 138, w: 160, h: 76 },
      selesai: { label: "Selesai (Terminated)", stat: "Z", x: 510, y: 20, w: 160, h: 72 },
      tunggu: { label: "Menunggu (Waiting)", stat: "S", x: 275, y: 262, w: 160, h: 72 }
    };
    var NAME = { baru: "Baru", siap: "Siap", jalan: "Berjalan", selesai: "Selesai", tunggu: "Menunggu" };
    var COLORS = ["var(--cpl3-viz)", "var(--cpl2-viz)", "var(--cpl9-viz)", "var(--cpmk-viz)"];
    var W = 690, svg = svgRoot(W, 345), id = "m12p" + (++uid);
    arrowDefs(svg, id, "var(--w-ink2)"); arrowDefs(svg, id + "h", "var(--task-viz)");
    var rects = {};
    Object.keys(STATES).forEach(function (k) {
      var s = STATES[k];
      rects[k] = S("rect", { x: s.x, y: s.y, width: s.w, height: s.h, rx: 12, "class": "m12-fade", style: "fill:var(--md-default-bg-color);stroke:var(--w-line);stroke-width:1.5" }, svg);
      T(s.x + 10, s.y + 18, s.label, 12.5, "font-weight:700", svg, "start");
      T(s.x + s.w - 8, s.y + 18, "STAT " + s.stat, 10.5, "fill:var(--w-ink2)", svg, "end");
    });
    var ARROWS = {
      admit: { d: "M110,92 L180,138", lx: 162, ly: 112, t: "diterima", a: "start" },
      dispatch: { d: "M310,160 L400,160", lx: 355, ly: 153, t: "dispatch", a: "middle" },
      timer: { d: "M400,194 L310,194", lx: 355, ly: 210, t: "interupsi timer", a: "middle" },
      io: { d: "M470,214 L410,262", lx: 450, ly: 250, t: "minta I/O", a: "start" },
      iodone: { d: "M300,262 L240,214", lx: 262, ly: 250, t: "I/O selesai", a: "end" },
      exit: { d: "M520,138 L575,92", lx: 552, ly: 128, t: "exit", a: "start" }
    };
    var arrows = {};
    Object.keys(ARROWS).forEach(function (k) {
      var a = ARROWS[k];
      arrows[k] = S("path", { d: a.d, "marker-end": "url(#" + id + ")", "class": "m12-fade", style: "fill:none;stroke:var(--w-ink2);stroke-width:1.8" }, svg);
      T(a.lx, a.ly, a.t, 11, "fill:var(--w-ink2)", svg, a.a);
    });
    var tokLayer = S("g", {}, svg);
    el.appendChild(svg);

    var row = mk("div", "w-row"), sel = mk("select");
    sel.setAttribute("aria-label", "Pilih proses");
    var bNew = btn("Buat proses"), bReset = btn("Reset", "w-btn sek");
    row.appendChild(bNew); row.appendChild(txtEl("span", null, "Proses:")); row.appendChild(sel);
    var actions = [["Dispatch", "dispatch"], ["Interupsi timer", "timer"], ["Minta I/O", "io"], ["I/O selesai", "iodone"], ["Selesai", "exit"]];
    var row2 = mk("div", "w-row"), abtn = {};
    actions.forEach(function (a) { var b = btn(a[0], "w-btn sek"); b.onclick = function () { doAct(a[1]); }; abtn[a[1]] = b; row2.appendChild(b); });
    row2.appendChild(bReset);
    el.appendChild(row); el.appendChild(row2);
    var msg = mk("div", "m12-msg"), info = mk("div", "w-note"), log = mk("ol", "m12-log m12-plain");
    el.appendChild(msg); el.appendChild(info);
    el.appendChild(txtEl("div", "w-note", "Catatan kejadian (terbaru di atas):")); el.appendChild(log);
    info.textContent = "Kolom STAT di ps: R = Berjalan atau Siap, S = Menunggu (tidur), Z = zombie (sudah selesai, menunggu induknya membaca status keluar).";

    var procs = [], seqNo = 0, events = [], lastArrow = null, doneCount = 0;
    function find(n) { return procs.filter(function (p) { return p.name === n; })[0]; }
    function addLog(t) { events.unshift(t); if (events.length > 8) events.pop(); }
    function render() {
      var by = {};
      procs.slice().sort(function (a, b) { return a.at - b.at; }).forEach(function (p) { (by[p.st] = by[p.st] || []).push(p); });
      Object.keys(STATES).forEach(function (k) {
        var s = STATES[k], list = by[k] || [];
        rects[k].style.stroke = k === "jalan" && list.length ? "var(--task-viz)" : "var(--w-line)";
        rects[k].style.strokeWidth = k === "jalan" && list.length ? 3 : 1.5;
        list.forEach(function (p, i) { p.tx = s.x + s.w / 2 + (i - (list.length - 1) / 2) * 34; p.ty = s.y + s.h / 2 + 11; });
      });
      procs.forEach(function (p) {
        if (!p.g) {
          p.g = S("g", { "class": "m12-tok m12-tokbtn" });
          p.c = S("circle", { r: 14, style: "fill:" + p.color + ";stroke-width:2.5" }, p.g);
          var t = T(0, 4.5, p.name, 11.5, "fill:#fff;font-weight:700", p.g); t.style.pointerEvents = "none";
          p.g.addEventListener("click", function () { sel.value = p.name; render(); });
        }
        p.c.style.stroke = sel.value === p.name ? "var(--w-ink)" : "var(--md-default-bg-color)";
        p.g.style.transform = "translate(" + p.tx + "px," + p.ty + "px)";
        if (p.g.parentNode !== tokLayer) tokLayer.appendChild(p.g);
      });
      Object.keys(arrows).forEach(function (k) {
        arrows[k].style.stroke = k === lastArrow ? "var(--task-viz)" : "var(--w-ink2)";
        arrows[k].style.strokeWidth = k === lastArrow ? 3 : 1.8;
        arrows[k].setAttribute("marker-end", "url(#" + id + (k === lastArrow ? "h" : "") + ")");
      });
      clear(log); events.forEach(function (e) { log.appendChild(txtEl("li", null, e)); });
      var cur = sel.value;
      clear(sel);
      procs.forEach(function (p) { var o = mk("option"); o.value = p.name; o.textContent = p.name + " (" + NAME[p.st] + ")"; sel.appendChild(o); });
      if (cur && find(cur)) sel.value = cur;
      bNew.disabled = procs.length >= 4;
    }
    var clock = 0;
    function move(p, st, arrow) {
      var from = p.st; p.st = st; p.at = ++clock; lastArrow = arrow;
      addLog(p.name + ": " + NAME[from] + " → " + NAME[st] + " (" + ARROWS[arrow].t + ")");
    }
    bNew.onclick = function () {
      if (procs.length >= 4) { setMsg(msg, "w-warn", "Maksimal 4 proses di simulator ini. Tekan Reset untuk mulai lagi."); return; }
      var p = { name: "P" + (++seqNo), st: "baru", at: ++clock, color: COLORS[(seqNo - 1) % 4], io: false };
      procs.push(p); addLog(p.name + " dibuat (Baru)"); lastArrow = null;
      render(); sel.value = p.name; render();
      setMsg(msg, "", "");
      var admit = function () { if (p.st === "baru") { move(p, "siap", "admit"); render(); } };
      if (reduced()) admit(); else setTimeout(admit, 700);
    };
    function doAct(k) {
      var p = find(sel.value);
      if (!p) { setMsg(msg, "w-bad", "Belum ada proses. Tekan Buat proses dulu."); return; }
      var running = procs.filter(function (x) { return x.st === "jalan"; })[0], n = p.name, err = null;
      if (p.st === "baru") err = n + " masih Baru: tunggu sampai diterima ke Siap.";
      else if (k === "dispatch") {
        if (p.st !== "siap") err = n + " tidak sedang Siap (sekarang " + NAME[p.st] + "), jadi tidak bisa di-dispatch.";
        else if (running) err = "CPU sedang dipakai " + running.name + ": hanya satu proses yang bisa Berjalan.";
        else move(p, "jalan", "dispatch");
      } else if (k === "timer" || k === "io" || k === "exit") {
        var what = { timer: "diinterupsi timer", io: "meminta I/O", exit: "selesai" }[k];
        if (p.st !== "jalan") err = n + " tidak sedang Berjalan, jadi tidak bisa " + what + ".";
        else if (k === "timer") move(p, "siap", "timer");
        else if (k === "io") { move(p, "tunggu", "io"); p.io = true; }
        else { move(p, "selesai", "exit"); doneCount++; }
      } else if (k === "iodone") {
        if (p.st !== "tunggu") err = n + " tidak sedang Menunggu I/O, jadi tidak ada I/O yang selesai.";
        else { move(p, "siap", "iodone"); if (p.io) Ebook.goal("ps-io"); p.io = false; }
      }
      if (err) setMsg(msg, "w-bad", err);
      else {
        var tips = { dispatch: n + " sekarang memakai CPU.", timer: "Jatah waktu " + n + " habis, kembali antre di Siap.", io: n + " menunggu disk/printer/jaringan. CPU bebas untuk proses lain.", iodone: "I/O " + n + " selesai, " + n + " antre lagi di Siap.", exit: n + " selesai. Di ps tampil Z (zombie) sampai induknya membaca status keluar." };
        setMsg(msg, "w-ok", tips[k]);
        if (doneCount >= 3) Ebook.goal("ps-done3");
      }
      render();
    }
    sel.onchange = render;
    bReset.onclick = function () { procs = []; seqNo = 0; events = []; lastArrow = null; doneCount = 0; setMsg(msg, "", ""); clear(tokLayer); render(); };
    render();
  });

  /* =================================================================== 5. scheduler */
  widget("scheduler", function (el) {
    title(el, "Penjadwalan CPU: siapa duluan?");
    var jobs = SCHED_DEFAULT.map(function (j) { return { name: j.name, arrive: j.arrive, burst: j.burst, prio: j.prio }; });
    var ranSet = {}, result = null, shown = 0, timer = null, runAlgo = null, completed = false;
    var tabWrap = mk("div"); el.appendChild(tabWrap);
    var r1 = mk("div", "w-row"), bAdd = btn("Tambah pekerjaan", "w-btn sek"), bDef = btn("Kembalikan contoh", "w-btn sek");
    r1.appendChild(bAdd); r1.appendChild(bDef); el.appendChild(r1);
    var r2 = mk("div", "w-row"), algo = mk("select"), qIn = numIn(2, 1, 10);
    ALGOS.forEach(function (a) { var o = mk("option"); o.value = a[0]; o.textContent = a[1]; algo.appendChild(o); });
    if (el.dataset.algo && ALGOS.some(function (a) { return a[0] === el.dataset.algo; })) algo.value = el.dataset.algo;
    var qLab = mk("label"); qLab.appendChild(document.createTextNode("Quantum")); qLab.appendChild(qIn);
    r2.appendChild(txtEl("span", null, "Algoritma:")); r2.appendChild(algo); r2.appendChild(qLab);
    el.appendChild(r2);
    var r3 = mk("div", "w-row"), bPlay = btn("Jalankan"), bStep = btn("Langkah", "w-btn sek"), bNow = btn("Langsung", "w-btn sek"), speed = mk("select");
    [["900", "Lambat"], ["450", "Sedang"], ["160", "Cepat"]].forEach(function (s) { var o = mk("option"); o.value = s[0]; o.textContent = s[1]; speed.appendChild(o); });
    speed.value = "450";
    [bPlay, bStep, bNow, txtEl("span", null, "Kecepatan:"), speed].forEach(function (x) { r3.appendChild(x); });
    el.appendChild(r3);
    var W = 690, svg = svgRoot(W, 110); el.appendChild(svg);
    var qInfo = mk("div", "w-note"), msg = mk("div", "m12-msg"), met = mk("div");
    el.appendChild(qInfo); el.appendChild(met); el.appendChild(msg);

    function colorOf(i) {
      var name = jobs[i] ? jobs[i].name : "";
      if (isKasir(name)) {
        var k = 0; for (var j = 0; j < i; j++) if (isKasir(jobs[j].name)) k++;
        return { c: "var(--cpl3-viz)", o: [1, 0.72, 0.5, 0.86, 0.62][k % 5] };
      }
      var m = 0; for (var x = 0; x < i; x++) if (!isKasir(jobs[x].name)) m++;
      return { c: ["var(--cpl2-viz)", "var(--cpl9-viz)", "var(--cpmk-viz)", "var(--task-viz)"][m % 4], o: 1 };
    }
    function drawTable() {
      clear(tabWrap);
      var tb = mk("table", "m12-t");
      tb.innerHTML = "<thead><tr><th>Pekerjaan</th><th>Datang</th><th>Durasi</th><th>Prioritas</th><th></th></tr></thead>";
      var body = mk("tbody");
      jobs.forEach(function (j, i) {
        var tr = mk("tr"), td0 = mk("td"), nm = mk("input", "w-in"); nm.value = j.name; nm.setAttribute("aria-label", "Nama pekerjaan");
        nm.oninput = function () { j.name = nm.value.trim() || ("Job-" + (i + 1)); edited(); };
        td0.appendChild(nm); tr.appendChild(td0);
        [["arrive", 0, 50, "Datang"], ["burst", 1, 20, "Durasi"], ["prio", 1, 9, "Prioritas"]].forEach(function (f) {
          var td = mk("td"), inp = numIn(j[f[0]], f[1], f[2]); inp.setAttribute("aria-label", f[3]);
          inp.oninput = function () { j[f[0]] = clampInt(inp.value, f[1], f[2], f[1]); edited(); };
          inp.onchange = function () { inp.value = j[f[0]]; };
          td.appendChild(inp); tr.appendChild(td);
        });
        var tdd = mk("td"), del = btn("Hapus", "w-btn sek"); del.disabled = jobs.length <= 1;
        del.onclick = function () { jobs.splice(i, 1); drawTable(); edited(); };
        tdd.appendChild(del); tr.appendChild(tdd); body.appendChild(tr);
      });
      tb.appendChild(body); tabWrap.appendChild(tb);
      bAdd.disabled = jobs.length >= 8;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } bPlay.textContent = "Jalankan"; }
    function edited() { stop(); ranSet = {}; result = null; shown = 0; completed = false; setMsg(msg, "", ""); draw(); }
    function prepare() {
      runAlgo = algo.value;
      result = schedule(jobs, runAlgo, clampInt(qIn.value, 1, 10, 2));
      shown = 0; completed = false; setMsg(msg, "", "");
    }
    function draw() {
      clear(svg);
      var x0 = 52, x1 = W - 14, y = 26, h = 40;
      T(8, y + h / 2 + 5, "CPU", 13, "font-weight:700", svg, "start");
      if (!result) {
        S("rect", { x: x0, y: y, width: x1 - x0, height: h, rx: 6, style: "fill:none;stroke:var(--w-line);stroke-dasharray:4 4" }, svg);
        T((x0 + x1) / 2, y + h / 2 + 5, "Pilih algoritma, lalu tekan Jalankan atau Langsung", 12.5, "fill:var(--w-ink2)", svg);
        qInfo.textContent = ""; clear(met); return;
      }
      var tl = result.timeline, Tn = tl.length, u = (x1 - x0) / Math.max(Tn, 1);
      S("rect", { x: x0, y: y, width: x1 - x0, height: h, rx: 6, style: "fill:none;stroke:var(--w-line)" }, svg);
      var i = 0;
      while (i < shown) {
        var j = i; while (j < shown && tl[j] === tl[i]) j++;
        var bx = x0 + i * u, bw = (j - i) * u, id = tl[i];
        if (id < 0) {
          S("rect", { x: bx + 1, y: y + 1, width: bw - 2, height: h - 2, rx: 4, style: "fill:var(--w-line)" }, svg);
          if (bw > 26) T(bx + bw / 2, y + h / 2 + 4, "Idle", 11, "fill:var(--w-ink2)", svg);
        } else {
          var c = colorOf(id), name = result.rows[id].name;
          S("rect", { x: bx + 1, y: y + 1, width: bw - 2, height: h - 2, rx: 4, style: "fill:" + c.c + ";fill-opacity:" + c.o }, svg);
          var lab = name.length * 6.6 + 6 < bw ? name : (name.charAt(0) + (name.match(/\d+$/) || [""])[0]);
          if (lab.length * 6.6 < bw) T(bx + bw / 2, y + h / 2 + 4, lab, 11, "fill:#fff;font-weight:700", svg);
        }
        i = j;
      }
      var every = Tn <= 30 ? 1 : Tn <= 60 ? 5 : 10;
      for (var t = 0; t <= Tn; t++) {
        if (t % every && t !== Tn) continue;
        var x = x0 + t * u;
        S("line", { x1: x, x2: x, y1: y + h, y2: y + h + 5, style: "stroke:var(--w-ink2)" }, svg);
        T(x, y + h + 18, String(t), 10.5, "fill:var(--w-ink2)", svg);
      }
      if (shown < Tn) {
        var cx = x0 + shown * u;
        S("line", { x1: cx, x2: cx, y1: y - 8, y2: y + h + 6, style: "stroke:var(--task-viz);stroke-width:2.5" }, svg);
        T(cx, y - 11, "t=" + shown, 11, "fill:var(--task-viz);font-weight:700", svg);
      }
      var name2 = { FCFS: "FCFS", SJF: "SJF", RR: "Round Robin", PRI: "Prioritas" }[runAlgo] + (runAlgo === "RR" ? " (quantum " + clampInt(qIn.value, 1, 10, 2) + ")" : "");
      if (shown < Tn) {
        var rq = result.ready[shown].map(function (k) { return result.rows[k].name; });
        var run = tl[shown] >= 0 ? result.rows[tl[shown]].name : "tidak ada (Idle)";
        qInfo.textContent = name2 + " · waktu " + shown + ": berikutnya CPU dipakai " + run + " · antrean siap: " + (rq.length ? rq.join(", ") : "kosong");
      } else qInfo.textContent = name2 + " · selesai pada waktu " + Tn + ".";
      drawMetrics();
    }
    function drawMetrics() {
      clear(met);
      var tb = mk("table", "m12-t"), all = shown >= result.timeline.length;
      var h = "<thead><tr><th>Pekerjaan</th><th>Datang</th><th>Durasi</th><th>Mulai pertama</th><th>Selesai</th><th>Turnaround</th><th>Tunggu</th><th>Respons</th></tr></thead><tbody>";
      result.rows.forEach(function (r) {
        var f = r.finish <= shown, s = r.start >= 0 && r.start < shown;
        h += "<tr><td>" + escapeHtml(r.name) + "</td><td>" + r.arrive + "</td><td>" + r.burst + "</td><td>" + (s ? r.start : "–") + "</td><td>" + (f ? r.finish : "–") +
          "</td><td>" + (f ? r.tat : "–") + "</td><td>" + (f ? r.wait : "–") + "</td><td>" + (s ? r.resp : "–") + "</td></tr>";
      });
      h += "</tbody>";
      if (all) h += "<tfoot><tr><td colspan=\"5\">Rata-rata</td><td>" + dec1(result.avgTat) + "</td><td>" + dec1(result.avgWait) + "</td><td>" + dec1(result.avgResp) + "</td></tr></tfoot>";
      tb.innerHTML = h; met.appendChild(tb);
      met.appendChild(txtEl("div", "w-note", "Turnaround = selesai − datang · Tunggu = turnaround − durasi · Respons = mulai pertama − datang"));
      if (all && result.kasirCount) met.appendChild(mk("p", "m12-kv", "Rata-rata waktu respons <b>kasir</b> (" + result.kasirCount + " pekerjaan): <b>" + dec1(result.kasirResp) + "</b>"));
    }
    function complete() {
      if (completed) return; completed = true; stop();
      ranSet[runAlgo] = true;
      var n = Object.keys(ranSet).length;
      if (n >= 4) Ebook.goal("sched-all4");
      if (result.kasirCount && result.otherCount && result.kasirResp <= 1.0 + 1e-9) {
        Ebook.goal("sched-kasir1");
        setMsg(msg, "w-ok", "Kasir dilayani cepat: rata-rata respons kasir " + dec1(result.kasirResp) + ".");
      } else setMsg(msg, "w-note", "Algoritma yang sudah dicoba pada data ini: " + n + " dari 4 (" + Object.keys(ranSet).join(", ") + ").");
    }
    function tick() {
      if (!result) return stop();
      if (shown < result.timeline.length) shown++;
      draw();
      if (shown >= result.timeline.length) complete();
    }
    function fresh() { return !result || runAlgo !== algo.value || completed; }
    bPlay.onclick = function () {
      if (timer) { stop(); return; }
      if (fresh()) prepare();
      if (reduced()) { shown = result.timeline.length; draw(); complete(); return; }
      bPlay.textContent = "Jeda";
      draw(); timer = setInterval(tick, parseInt(speed.value, 10));
    };
    speed.onchange = function () { if (timer) { clearInterval(timer); timer = setInterval(tick, parseInt(speed.value, 10)); } };
    bStep.onclick = function () { stop(); if (fresh()) { prepare(); draw(); return; } tick(); };
    bNow.onclick = function () { stop(); if (fresh()) prepare(); shown = result.timeline.length; draw(); complete(); };
    algo.onchange = function () { stop(); result = null; completed = false; qLab.style.opacity = algo.value === "RR" ? 1 : 0.4; qIn.disabled = algo.value !== "RR"; setMsg(msg, "", ""); draw(); };
    qIn.oninput = function () { if (algo.value === "RR") { stop(); result = null; draw(); } };
    bAdd.onclick = function () {
      if (jobs.length >= 8) return;
      jobs.push({ name: "Job-" + (jobs.length + 1), arrive: 0, burst: 3, prio: 2 }); drawTable(); edited();
    };
    bDef.onclick = function () { jobs = SCHED_DEFAULT.map(function (j) { return { name: j.name, arrive: j.arrive, burst: j.burst, prio: j.prio }; }); drawTable(); edited(); };
    drawTable(); algo.onchange(); draw();
  });
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }

  /* =================================================================== 6. race */
  widget("race", function (el) {
    title(el, "Dua kasir, satu stok: siapa yang menang?");
    var r1 = mk("div", "w-row"), startIn = numIn(10, 5, 20), lockCb = mk("input"), bReset = btn("Reset", "w-btn sek");
    lockCb.type = "checkbox";
    var l1 = mk("label"); l1.appendChild(document.createTextNode("Stok awal")); l1.appendChild(startIn);
    var l2 = mk("label"); l2.appendChild(lockCb); l2.appendChild(document.createTextNode("Pakai kunci (flock)"));
    [l1, l2, bReset].forEach(function (x) { r1.appendChild(x); });
    el.appendChild(r1);
    el.appendChild(txtEl("div", "w-note", "Anda yang menjadi penjadwal: tekan Langkah berikut di kolom mana pun, dengan urutan bebas."));
    var grid = mk("div", "w-grid2"); grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(9rem, 1fr))";
    el.appendChild(grid);
    var cols = {}, centre = mk("div", "w-panel m12-center");
    function col(t) {
      var p = mk("div", "w-panel"), c = { p: p };
      p.appendChild(txtEl("div", "w-title", "Kasir " + t));
      c.steps = mk("ol", "m12-steps"); p.appendChild(c.steps);
      c.local = mk("div", "m12-kv"); p.appendChild(c.local);
      c.btn = btn("Langkah berikut"); c.btn.onclick = function () { stepT(t); };
      var rr = mk("div", "w-row"); rr.appendChild(c.btn); p.appendChild(rr);
      cols[t] = c; return p;
    }
    grid.appendChild(col("A"));
    centre.appendChild(txtEl("div", "w-title", "Stok bersama (di berkas)"));
    var big = txtEl("div", "m12-big", "10"); centre.appendChild(big);
    var lockInfo = mk("div", "w-note"); centre.appendChild(lockInfo);
    var hist = mk("ol", "m12-log"); hist.style.textAlign = "left"; centre.appendChild(hist);
    grid.appendChild(centre);
    grid.appendChild(col("B"));
    var msg = mk("div", "m12-msg"); el.appendChild(msg);
    var r2 = mk("div", "w-row"), bRand = btn("Jalankan acak 1000 kali", "w-btn sek"); r2.appendChild(bRand); el.appendChild(r2);
    var randOut = mk("div"); el.appendChild(randOut);

    var s, hlog, randSeed = 2026, finishedShown;
    function reset() {
      var st = clampInt(startIn.value, 5, 20, 10); startIn.value = st;
      s = raceNew(st, lockCb.checked); hlog = []; finishedShown = false; setMsg(msg, "", ""); render();
    }
    function render() {
      big.textContent = s.stok;
      ["A", "B"].forEach(function (t) {
        var c = cols[t], x = s.th[t], steps = raceSteps(s);
        clear(c.steps);
        steps.forEach(function (k, i) {
          var li = txtEl("li", i < x.pc ? "done" : i === x.pc ? "now" : "", (s.lock ? i : i + 1) + ". " + RACE_LABEL[k]);
          c.steps.appendChild(li);
        });
        c.local.innerHTML = "Variabel lokal: <b>" + (x.local === null ? "–" : x.local) + "</b>";
        var blocked = raceBlocked(s, t), fin = raceFinished(s, t);
        c.btn.disabled = blocked || fin;
        c.btn.textContent = fin ? "Selesai" : blocked ? "menunggu kunci" : "Langkah berikut";
      });
      lockInfo.textContent = s.lock ? "Kunci: " + (s.holder ? "dipegang Kasir " + s.holder : "bebas") : "Tanpa kunci";
      clear(hist); hlog.forEach(function (h) { hist.appendChild(txtEl("li", null, h)); });
    }
    function stepT(t) {
      if (!raceCanStep(s, t)) return;
      var r = raceStep(s, t);
      hlog.push("Kasir " + t + ": " + r.msg);
      if (r.kind === "tulis") {
        big.classList.add("m12-pop");
        setTimeout(function () { big.classList.remove("m12-pop"); }, reduced() ? 0 : 350);
      }
      render();
      if (raceAllDone(s) && !finishedShown) {
        finishedShown = true;
        var exp = s.start - 2;
        if (s.stok !== exp) {
          setMsg(msg, "w-bad", "Lost update: satu penjualan hilang. Seharusnya stok " + exp + ", tercatat " + s.stok + ". Dua barang terjual, tapi stok hanya berkurang 1.");
          Ebook.goal("race-lost");
        } else {
          setMsg(msg, "w-ok", "Stok benar: " + s.start + " − 2 = " + exp + "." + (s.lock ? " Kunci memaksa kasir kedua menunggu sampai kasir pertama selesai menulis." : " Kali ini beruntung: satu kasir selesai menulis sebelum yang lain membaca."));
          if (s.lock) Ebook.goal("race-lock-ok");
        }
      }
    }
    bRand.onclick = function () {
      var st = clampInt(startIn.value, 5, 20, 10), seed = randSeed++;
      var a = raceRandom(1000, st, false, mulberry32(seed)), b = raceRandom(1000, st, true, mulberry32(seed));
      clear(randOut);
      var tb = mk("table", "m12-t");
      tb.innerHTML = "<thead><tr><th>Percobaan acak (stok awal " + st + ")</th><th>Penjualan hilang</th><th>Persen</th></tr></thead><tbody>" +
        "<tr><td>Tanpa kunci</td><td>" + a + " dari 1000</td><td>" + (a / 10).toFixed(1).replace(".", ",") + "%</td></tr>" +
        "<tr><td>Dengan kunci (flock)</td><td>" + b + " dari 1000</td><td>" + (b / 10).toFixed(1).replace(".", ",") + "%</td></tr></tbody>";
      randOut.appendChild(tb);
      randOut.appendChild(txtEl("div", "w-note", "Setiap percobaan, urutan langkah Kasir A dan B dipilih acak, seperti penjadwal SO yang tidak bisa ditebak."));
    };
    startIn.onchange = reset; lockCb.onchange = reset; bReset.onclick = reset;
    reset();
  });

  /* =================================================================== 7. deadlock */
  widget("deadlock", function (el) {
    title(el, "Deadlock: dua transaksi saling menunggu");
    var r1 = mk("div", "w-row"), threeCb = mk("input"), ruleCb = mk("input"), bReset = btn("Reset", "w-btn sek");
    threeCb.type = "checkbox"; ruleCb.type = "checkbox";
    var l1 = mk("label"); l1.appendChild(threeCb); l1.appendChild(document.createTextNode("+ Pembayaran (tambah T3)"));
    var l2 = mk("label"); l2.appendChild(ruleCb); l2.appendChild(document.createTextNode("Aturan: kunci selalu berurutan Stok → Pesanan → Pembayaran"));
    [l1, l2, bReset].forEach(function (x) { r1.appendChild(x); });
    el.appendChild(r1);
    var ctrl = mk("div", "w-grid2"); ctrl.style.gridTemplateColumns = "repeat(auto-fit, minmax(11rem, 1fr))"; el.appendChild(ctrl);
    var W = 640, svg = svgRoot(W, 330), id = "m12d" + (++uid); el.appendChild(svg);
    var banner = mk("div", "m12-msg"), msg = mk("div", "m12-msg"), log = mk("ol", "m12-log");
    el.appendChild(banner); el.appendChild(msg);
    el.appendChild(txtEl("div", "w-note", "Panah dari sumber daya ke transaksi = sedang dipegang. Panah putus-putus dari transaksi ke sumber daya = sedang menunggu."));
    el.appendChild(log);
    var TC = { T1: "var(--cpl3-viz)", T2: "var(--cpl2-viz)", T3: "var(--cpmk-viz)" };
    var s, logs, ruleDone;

    function reset() { s = dlNew(threeCb.checked, ruleCb.checked); logs = []; ruleDone = false; setMsg(msg, "", ""); buildCtrl(); render(); }
    function addLog(t) { logs.push(t); }
    function buildCtrl() {
      clear(ctrl);
      s.T.forEach(function (t) {
        var p = mk("div", "w-panel"); p.appendChild(txtEl("div", "w-title", "Transaksi " + t));
        var st = mk("div", "w-note"); p.appendChild(st);
        var rr = mk("div", "w-row");
        s.R.forEach(function (r) {
          var b = btn("kunci " + r, "w-btn sek");
          b.onclick = function () {
            var res = dlLock(s, t, r);
            if (res.kind === "refuse") { setMsg(msg, "w-bad", res.msg); }
            else { setMsg(msg, res.kind === "grant" ? "w-ok" : "w-warn", res.msg); addLog(res.msg); if (res.cycle) Ebook.goal("dl-cycle"); }
            render();
          };
          rr.appendChild(b);
        });
        var f = btn("selesai & lepas semua");
        f.onclick = function () {
          if (s.state[t] !== "aktif") { setMsg(msg, "w-bad", t + " sudah " + s.state[t] + "."); return; }
          if (s.wait[t]) { setMsg(msg, "w-bad", t + " sedang menunggu " + s.wait[t] + ", jadi belum bisa selesai."); return; }
          var m = dlRelease(s, t, false);
          addLog(t + " selesai (commit)."); m.forEach(addLog);
          setMsg(msg, "w-ok", t + " selesai dan melepas semua kunci." + (m.length ? " " + m.join(" ") : ""));
          render();
        };
        rr.appendChild(f); p.appendChild(rr);
        p._st = st; p._btns = rr.querySelectorAll("button"); p._t = t;
        ctrl.appendChild(p);
      });
    }
    function edge(a, b, ra, rb, style, mark) {
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      var x1 = a[0] + dx / L * ra, y1 = a[1] + dy / L * ra, x2 = b[0] - dx / L * rb, y2 = b[1] - dy / L * rb;
      S("line", { x1: x1, y1: y1, x2: x2, y2: y2, "marker-end": "url(#" + mark + ")", style: style }, svg);
    }
    function render() {
      clear(svg);
      arrowDefs(svg, id, "var(--w-ink2)"); arrowDefs(svg, id + "b", "var(--w-bad)");
      var three = s.R.length === 3;
      var RP = { Stok: [320, three ? 60 : 90], Pesanan: [320, three ? 165 : 230], Pembayaran: [320, 270] };
      var TP = { T1: [100, three ? 110 : 160], T2: [540, three ? 110 : 160], T3: [100, 260] };
      var cyc = dlCycle(s), cycEdge = {};
      if (cyc) cyc.forEach(function (t) { cycEdge[t + ">" + s.wait[t]] = true; cycEdge[s.wait[t] + ">" + s.holder[s.wait[t]]] = true; });
      s.R.forEach(function (r) {
        var h = s.holder[r];
        if (h) edge(RP[r], TP[h], 32, 32, "stroke:" + (cycEdge[r + ">" + h] ? "var(--w-bad);stroke-width:3.5" : "var(--w-ink2);stroke-width:2"), cycEdge[r + ">" + h] ? id + "b" : id);
      });
      s.T.forEach(function (t) {
        var r = s.wait[t];
        if (r) edge(TP[t], RP[r], 32, 34, "stroke-dasharray:7 5;stroke:" + (cycEdge[t + ">" + r] ? "var(--w-bad);stroke-width:3.5" : "var(--w-ink2);stroke-width:2"), cycEdge[t + ">" + r] ? id + "b" : id);
      });
      s.R.forEach(function (r) {
        var p = RP[r], h = s.holder[r];
        S("rect", { x: p[0] - 50, y: p[1] - 26, width: 100, height: 52, rx: 10, style: "fill:var(--md-default-bg-color);stroke:" + (h ? TC[h] : "var(--w-line)") + ";stroke-width:2.5" }, svg);
        T(p[0], p[1] - 2, r, 13, "font-weight:700", svg);
        T(p[0], p[1] + 15, h ? "dipegang " + h : "bebas", 10.5, "fill:var(--w-ink2)", svg);
      });
      s.T.forEach(function (t) {
        var p = TP[t], st = s.state[t], waiting = !!s.wait[t], inCyc = cyc && cyc.indexOf(t) >= 0;
        S("circle", { cx: p[0], cy: p[1], r: 30, style: "fill:" + TC[t] + ";fill-opacity:" + (st === "aktif" ? 1 : 0.3) + ";stroke:" + (inCyc ? "var(--w-bad)" : "var(--md-default-bg-color)") + ";stroke-width:" + (inCyc ? 4 : 2) }, svg);
        T(p[0], p[1] + 5, t, 14, "fill:#fff;font-weight:700", svg);
        T(p[0], p[1] + 48, st !== "aktif" ? st : waiting ? "menunggu " + s.wait[t] : s.held[t].length ? "memegang " + s.held[t].join(", ") : "belum mengunci", 11, "fill:var(--w-ink2)", svg);
      });
      clear(banner);
      if (cyc) {
        var b = msgBox("w-bad", "DEADLOCK: " + dlCycleText(cyc) + ". Tidak ada yang bisa maju. ");
        b.style.fontWeight = "700";
        var victim = s.closer && cyc.indexOf(s.closer) >= 0 ? s.closer : cyc[cyc.length - 1];
        var ab = btn("Batalkan " + victim + " (rollback, seperti database)", "w-btn sek");
        ab.style.marginLeft = ".4rem";
        ab.onclick = function () {
          var m = dlRelease(s, victim, true);
          addLog(victim + " dibatalkan (rollback) untuk memutus deadlock."); m.forEach(addLog);
          setMsg(msg, "w-warn", victim + " dibatalkan. Di database nyata, transaksi korban harus diulang dari awal.");
          render();
        };
        b.appendChild(ab); banner.appendChild(b);
      }
      Array.prototype.forEach.call(ctrl.children, function (p) {
        var t = p._t, st = s.state[t];
        p._st.textContent = st !== "aktif" ? "Status: " + st : s.wait[t] ? "Status: menunggu " + s.wait[t] + " (tidak bisa apa-apa)" : "Memegang: " + (s.held[t].length ? s.held[t].join(", ") : "tidak ada");
        Array.prototype.forEach.call(p._btns, function (b) { b.disabled = st !== "aktif" || !!s.wait[t]; });
      });
      clear(log); logs.slice(-10).forEach(function (l) { log.appendChild(txtEl("li", null, l)); });
      if (s.rule && !ruleDone && s.full.T1 && s.full.T2 && s.state.T1 === "selesai" && s.state.T2 === "selesai") {
        ruleDone = true; Ebook.goal("dl-order-ok");
        setMsg(msg, "w-ok", "Dengan aturan urutan, T1 dan T2 sama-sama mendapat semua kuncinya dan selesai tanpa deadlock.");
      }
    }
    threeCb.onchange = reset; ruleCb.onchange = reset; bReset.onclick = reset;
    reset();
  });
})();
