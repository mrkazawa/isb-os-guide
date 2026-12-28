/* Modul 3 (memori, penyimpanan, hak akses).
 * Widgets: paging, meminfo, pagerep, capacity, perms.
 * Pure functions at the top (exported for node tests); DOM code runs only when window.Ebook exists. */
(function () {
  "use strict";

  /* ================================================================ pure logic */

  /* ---------- paging */
  var PG_TABLE0 = [5, 2, 7, null, 0, null, 3, 1];   // null = page ada di swap
  var PG_FREE0 = [4, 6];
  function pgNew() { return { pt: PG_TABLE0.slice(), free: PG_FREE0.slice(), fifo: [], n: 0, faults: 0, segv: 0 }; }
  /* Translate one virtual address. Mutates st (page table, free frames, FIFO of faulted pages, counters). */
  function pgTranslate(st, addr, size) {
    var r = { addr: addr, size: size, page: Math.floor(addr / size), offset: addr % size,
      fault: false, segv: false, frame: null, phys: null, loadFrame: null, evicted: null };
    if (r.page >= st.pt.length) { r.segv = true; st.segv++; return r; }
    if (st.pt[r.page] === null) {
      r.fault = true; st.faults++;
      var f;
      if (st.free.length) {
        st.free.sort(function (a, b) { return a - b; });
        f = st.free.shift();
      } else {
        var v = st.fifo.length ? st.fifo.shift() : st.pt.findIndex(function (x, i) { return x !== null && i !== r.page; });
        f = st.pt[v]; st.pt[v] = null; r.evicted = { page: v, frame: f };
      }
      st.pt[r.page] = f; st.fifo.push(r.page); r.loadFrame = f;
    }
    st.n++;
    r.frame = st.pt[r.page];
    r.phys = r.frame * size + r.offset;
    return r;
  }

  /* ---------- meminfo */
  var FREE_COLS = ["total", "used", "free", "shared", "buff/cache", "available"];
  var MEM = {
    normal: { mem: [3936, 1474, 812, 24, 1914, 2462], swap: [2047, 0, 2047] },
    berat: { mem: [3936, 3818, 92, 24, 234, 118], swap: [2047, 1290, 757] }
  };
  var VM_COLS = ["r", "b", "swpd", "free", "buff", "cache", "si", "so", "bi", "bo", "in", "cs", "us", "sy", "id", "wa", "st", "gu"];
  var VM = {
    normal: [1, 0, 0, 831488, 98304, 1861632, 0, 0, 12, 40, 250, 480, 5, 2, 92, 1, 0, 0],
    berat: [6, 3, 1320960, 94208, 4096, 235520, 1840, 2610, 2100, 2900, 900, 1500, 35, 25, 5, 35, 0, 0]
  };
  function memDiag(scn) {
    var m = MEM[scn];
    var avail = m.mem[5] / m.mem[0] * 100, swap = m.swap[1] / m.swap[0] * 100;
    var ok = avail >= 20 && swap < 10;
    return { availPct: avail, swapPct: swap, ok: ok,
      verdict: ok ? "RAM cukup" : "RAM kurang: aplikasi lambat karena swap" };
  }

  /* ---------- page replacement */
  function prParse(s) {
    var t = String(s).trim().split(/[\s,;]+/).filter(Boolean);
    if (!t.length) return { err: "Tulis minimal satu nomor page." };
    if (t.length > 30) return { err: "Maksimal 30 referensi." };
    for (var i = 0; i < t.length; i++) if (!/^\d{1,2}$/.test(t[i])) return { err: "\"" + t[i] + "\" bukan nomor page (pakai angka 0–99)." };
    return { refs: t.map(Number) };
  }
  /* Frames are fixed slots so each grid row is one physical frame. */
  function prSim(refs, nf, algo) {
    var slots = [], loadT = {}, lastU = {}, steps = [], faults = 0;
    for (var i = 0; i < refs.length; i++) {
      var p = refs[i], idx = slots.indexOf(p), victim = null, slot;
      if (idx >= 0) { slot = idx; lastU[p] = i; }
      else {
        faults++;
        if (slots.length < nf) { slot = slots.length; slots.push(p); }
        else {
          var best = 0;
          for (var k = 1; k < slots.length; k++) {
            var a = slots[k], b = slots[best];
            if (algo === "FIFO") { if (loadT[a] < loadT[b]) best = k; }
            else if (algo === "LRU") { if (lastU[a] < lastU[b]) best = k; }
            else {
              var na = nextUse(refs, i, a), nb = nextUse(refs, i, b);
              if (na > nb || (na === nb && loadT[a] < loadT[b])) best = k;
            }
          }
          slot = best; victim = slots[best]; slots[best] = p;
        }
        loadT[p] = i; lastU[p] = i;
      }
      steps.push({ ref: p, hit: idx >= 0, slot: slot, victim: victim, frames: slots.slice() });
    }
    return { steps: steps, faults: faults, hits: refs.length - faults };
  }
  function nextUse(refs, i, p) {
    for (var j = i + 1; j < refs.length; j++) if (refs[j] === p) return j;
    return Infinity;
  }
  function prCurve(refs, algo) {
    var c = [];
    for (var f = 1; f <= 6; f++) c.push(prSim(refs, f, algo).faults);
    return c;
  }
  /* Index i (0-based, frames i+1 -> i+2) where faults rise, or -1. */
  function prBelady(curve) {
    for (var i = 0; i + 1 < curve.length; i++) if (curve[i + 1] > curve[i]) return i;
    return -1;
  }

  /* ---------- capacity */
  var DISKS = [250, 500, 1000, 2000, 4000];
  function capModel(p) {
    var out = { data: [], backup: [], need: [] };
    for (var m = 0; m <= 12; m++) {
      var d = p.d0 + m * p.g * p.c;
      var b = p.h * d * p.k / 100;
      var n = (d + b) / (1 - p.r / 100);
      out.data.push(rnd(d)); out.backup.push(rnd(b)); out.need.push(rnd(n));
    }
    out.disk = capRecommend(out.need[12]);
    return out;
  }
  function capRecommend(need) {
    for (var i = 0; i < DISKS.length; i++) if (DISKS[i] >= need) return DISKS[i];
    return null;
  }
  function rnd(x) { return Math.round(x * 1e6) / 1e6; }

  /* ---------- permissions */
  var USERS = { ani: "kasir", budi: "gudang", citra: "keuangan", dewi: "keuangan" };
  var GROUPS = ["kasir", "gudang", "keuangan"];
  var FILES0 = [
    { name: "penjualan.csv", owner: "dewi", group: "kasir", mode: 436 },   // 664
    { name: "stok.csv", owner: "dewi", group: "gudang", mode: 432 },       // 660
    { name: "keuangan.csv", owner: "dewi", group: "keuangan", mode: 420 }, // 644
    { name: "gaji.csv", owner: "citra", group: "keuangan", mode: 438 }     // 666
  ];
  var CHECKS = [
    ["ani", "penjualan.csv", "baca", true], ["ani", "penjualan.csv", "tulis", true],
    ["ani", "keuangan.csv", "baca", false], ["budi", "stok.csv", "tulis", true],
    ["budi", "penjualan.csv", "baca", false], ["citra", "keuangan.csv", "baca", true],
    ["citra", "gaji.csv", "tulis", true], ["ani", "gaji.csv", "baca", false],
    ["ani", "gaji.csv", "tulis", false],
    ["dewi", "keuangan.csv", "baca", true]
  ];
  function permFiles0() { return FILES0.map(function (f) { return { name: f.name, owner: f.owner, group: f.group, mode: f.mode }; }); }
  function octStr(mode) { return ("00" + mode.toString(8)).slice(-3); }
  function triad(mode, who) { // who 0 pemilik, 1 grup, 2 lainnya
    var b = (mode >> (6 - 3 * who)) & 7;
    return (b & 4 ? "r" : "-") + (b & 2 ? "w" : "-") + (b & 1 ? "x" : "-");
  }
  function modeStr(mode) { return "-" + triad(mode, 0) + triad(mode, 1) + triad(mode, 2); }
  function findFile(files, name) { for (var i = 0; i < files.length; i++) if (files[i].name === name) return files[i]; return null; }
  /* Linux rule: owner bits if owner; else group bits if member; else other bits. Root not modelled. */
  function permAccess(files, user, fname, act) {
    var f = findFile(files, fname), ug = USERS[user], who, why = [];
    if (f.owner === user) { who = 0; why.push(user + " adalah pemilik " + f.name + ", jadi yang dipakai bit pemilik."); }
    else {
      why.push(user + " bukan pemilik " + f.name + " (pemilik: " + f.owner + ").");
      if (ug === f.group) { who = 1; why.push(user + " anggota grup " + ug + " = grup file, jadi yang dipakai bit grup."); }
      else { who = 2; why.push(user + " ada di grup " + ug + ", bukan grup file (" + f.group + "), jadi yang dipakai bit lainnya."); }
    }
    var bits = triad(f.mode, who);
    var allowed = act === "baca" ? bits[0] === "r" : bits[1] === "w";
    why.push("Bit " + ["pemilik", "grup", "lainnya"][who] + " = " + bits + ": " + (act === "baca" ? "r" : "w") +
      (allowed ? " ada, jadi " : " tidak ada, jadi ") + act + " " + (allowed ? "diizinkan." : "ditolak."));
    return { allowed: allowed, who: who, bits: bits, why: why };
  }
  function permRunChecks(files) {
    return CHECKS.map(function (c) {
      var r = permAccess(files, c[0], c[1], c[2]);
      return { user: c[0], file: c[1], act: c[2], expect: c[3], got: r.allowed, pass: r.allowed === c[3] };
    });
  }

  /* ---------- shared helpers */
  function fmt1(x) { return (Math.round(x * 10) / 10).toFixed(1).replace(".", ","); }
  function niceStep(max, n) {
    if (!(max > 0)) return 1;
    var raw = max / n, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }
  function dodge(items, gap, lo, hi) { // items {y}: spread labels vertically
    items.sort(function (a, b) { return a.y - b.y; });
    for (var i = 1; i < items.length; i++) if (items[i].y - items[i - 1].y < gap) items[i].y = items[i - 1].y + gap;
    var over = items.length ? items[items.length - 1].y - hi : 0;
    if (over > 0) items.forEach(function (it) { it.y -= over; });
    if (items.length && items[0].y < lo) { var d = lo - items[0].y; items.forEach(function (it) { it.y += d; }); }
    return items;
  }

  var api = {
    pgNew: pgNew, pgTranslate: pgTranslate, MEM: MEM, VM: VM, memDiag: memDiag,
    prParse: prParse, prSim: prSim, prCurve: prCurve, prBelady: prBelady,
    capModel: capModel, capRecommend: capRecommend, DISKS: DISKS,
    USERS: USERS, CHECKS: CHECKS, permFiles0: permFiles0, permAccess: permAccess, permRunChecks: permRunChecks,
    modeStr: modeStr, octStr: octStr, fmt1: fmt1
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  /* ================================================================ DOM */
  if (typeof window === "undefined" || !window.Ebook) return;
  var Ebook = window.Ebook;
  var NS = "http://www.w3.org/2000/svg";
  var uid = 0;

  function reduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function $(root, r) { return root.querySelector('[data-r="' + r + '"]'); }
  function S(tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function tween(ms, fn, done) {
    var stopped = false, t0 = null;
    function end() { if (stopped) return; stopped = true; fn(1); if (done) done(); }
    if (ms <= 0 || reduced()) { end(); return { stop: function () {} }; }
    function f(ts) {
      if (stopped) return;
      if (t0 === null) t0 = ts;
      var t = Math.min(1, (ts - t0) / ms);
      if (t >= 1) { end(); return; }
      fn(ease(t)); requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
    return { stop: end };
  }

  var CSS = [
    ".m3 .m3-svg text{fill:var(--w-ink);font-size:13px}",
    ".m3 .m3-svg text.m3-mut{fill:var(--w-ink2);font-size:11px}",
    ".m3 .m3-svg text.m3-big{font-size:18px;font-weight:700}",
    ".m3 .m3-svg text.m3-swapt{fill:var(--cpl2-viz);font-weight:700}",
    ".m3 .m3-svg text.m3-badt{fill:var(--w-bad);font-weight:700}",
    ".m3 .m3-svg text.m3-okt{fill:var(--w-ok);font-weight:700}",
    ".m3 .m3-svg text.m3-warnt{fill:var(--task-viz);font-weight:700}",
    ".m3 .m3-cell{fill:var(--md-default-bg-color);stroke:var(--w-line);stroke-width:1;transition:fill .35s,stroke .35s}",
    ".m3 .m3-cell.free{stroke-dasharray:4 3}",
    ".m3 .m3-cell.on{fill:var(--w-accent-bg);stroke:var(--cpl3-viz);stroke-width:2}",
    ".m3 .m3-cell.ok{fill:var(--w-ok-bg);stroke:var(--w-ok);stroke-width:2}",
    ".m3 .m3-cell.bad{fill:var(--w-bad-bg);stroke:var(--w-bad);stroke-width:2}",
    ".m3 .m3-frame{fill:none;stroke:var(--w-line);stroke-width:1}",
    ".m3 .m3-arrow{fill:none;stroke:var(--cpl3-viz);stroke-width:2.2;transition:opacity .3s}",
    ".m3 .m3-mov rect{fill:var(--cpl2-viz)}",
    ".m3 .m3-mov text{fill:#fff;font-weight:700;font-size:12px}",
    ".m3 .m3-counter{font-size:1.1rem;font-weight:700;font-variant-numeric:tabular-nums}",
    ".m3 ol.m3-steps{margin:.3rem 0 0 1.1rem;padding:0}",
    ".m3 ol.m3-steps li{margin:.15rem 0}",
    ".m3 ol.m3-steps li.bad{color:var(--w-bad)}",
    ".m3 ol.m3-steps li.ok{color:var(--w-ok)}",
    ".m3 .m3-pop{animation:m3pop .35s ease-out}",
    "@keyframes m3pop{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}",
    /* meminfo */
    ".m3 .m3-col{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px}",
    ".m3 .m3-col.seen{color:var(--cpl9-viz)}",
    ".m3 .m3-col.act{background:var(--cpl3-viz);color:#fff;border-radius:3px;text-decoration:none}",
    ".m3 .m3-col:focus-visible{outline:2px solid var(--cpl3-viz);outline-offset:1px}",
    ".m3 .m3-dim{opacity:.6}",
    ".m3 .m3-term{transition:opacity .25s}",
    ".m3 .m3-term.fade{opacity:.15}",
    ".m3 .m3-bar{height:.75rem;border-radius:1rem;background:var(--w-line);overflow:hidden;margin:.2rem 0 .5rem}",
    ".m3 .m3-bar span{display:block;height:100%;border-radius:1rem;transition:width .6s ease}",
    ".m3 .m3-seg .w-btn{margin-right:.25rem}",
    /* pagerep grid */
    ".m3 .m3-scroll{overflow-x:auto}",
    ".m3 table.m3-grid{border-collapse:collapse;margin:.4rem 0;font-variant-numeric:tabular-nums;display:table}",
    ".m3 table.m3-grid th,.m3 table.m3-grid td{border:1px solid var(--w-line);min-width:1.75rem;width:1.75rem;height:1.55rem;text-align:center;padding:0;vertical-align:middle;transition:background .25s}",
    ".m3 table.m3-grid th.lab{width:auto;padding:0 .45rem;text-align:left;white-space:nowrap;font-weight:600;color:var(--w-ink2)}",
    ".m3 table.m3-grid th.cur{background:var(--cpl3-viz);color:#fff}",
    ".m3 table.m3-grid td.cur{background:var(--w-accent-bg)}",
    ".m3 table.m3-grid td.hit{background:var(--w-ok-bg);color:var(--w-ok);font-weight:700}",
    ".m3 table.m3-grid td.flt{background:var(--w-bad-bg);color:var(--w-bad);font-weight:700}",
    ".m3 table.m3-grid td.vic{color:var(--task-viz);text-decoration:line-through;font-weight:700}",
    ".m3 table.m3-grid td.kel{color:var(--task-viz);font-weight:700}",
    ".m3 table.m3-grid .fut{color:transparent}",
    ".m3 table.m3-grid th.fut{color:var(--w-ink2)}",
    ".m3 table.m3-grid td.st-f{color:var(--w-bad);font-weight:700}",
    ".m3 table.m3-grid td.st-h{color:var(--w-ok);font-weight:700}",
    ".m3 table.m3-tab{border-collapse:collapse;display:table;font-variant-numeric:tabular-nums}",
    ".m3 table.m3-tab th,.m3 table.m3-tab td{border:1px solid var(--w-line);padding:.15rem .5rem;text-align:center}",
    ".m3 table.m3-tab td.now{background:var(--w-accent-bg);font-weight:700}",
    /* capacity */
    ".m3 .m3-inp{display:grid;grid-template-columns:minmax(11rem,1.3fr) 5.2rem minmax(6rem,1.4fr);gap:.3rem .6rem;align-items:center}",
    ".m3 .m3-inp input[type=range]{width:100%}",
    ".m3 .m3-inp input[type=number]{width:5.2rem}",
    ".m3 .m3-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr));gap:.5rem;margin:.4rem 0}",
    ".m3 .m3-kpi div{border:1px solid var(--w-line);border-radius:.45rem;padding:.35rem .55rem;background:var(--md-default-bg-color)}",
    ".m3 .m3-kpi b{display:block;font-size:1rem;font-variant-numeric:tabular-nums}",
    /* perms */
    ".m3 table.m3-perm{border-collapse:collapse;display:table;font-variant-numeric:tabular-nums}",
    ".m3 table.m3-perm th,.m3 table.m3-perm td{border:1px solid var(--w-line);padding:.2rem .4rem;text-align:center;vertical-align:middle;white-space:nowrap;transition:background .3s}",
    ".m3 table.m3-perm td.l{text-align:left}",
    ".m3 table.m3-perm td.hl{background:var(--w-accent-bg)}",
    ".m3 table.m3-perm td.chg{background:var(--w-warn-bg)}",
    ".m3 .m3-tri label{display:inline-flex;align-items:center;gap:.05rem;margin:0 .12rem;cursor:pointer;font-family:var(--md-code-font-family,monospace)}",
    ".m3 .m3-why{margin:.3rem 0 0 1.1rem;padding:0}",
    ".m3 .m3-res{font-weight:700;display:inline-block;margin-top:.3rem}",
    "@media (prefers-reduced-motion: reduce){.m3 *{transition:none!important;animation:none!important}}"
  ].join("\n");
  function prep(el) {
    if (!document.getElementById("m3-css")) {
      var s = document.createElement("style"); s.id = "m3-css"; s.textContent = CSS; document.head.appendChild(s);
    }
    el.classList.add("m3");
  }

  /* ================================================================ 1. paging */
  Ebook.widget("paging", function (el) {
    prep(el);
    var st = pgNew(), disp = { pt: st.pt.slice() }, cnt = { n: 0, f: 0 }, activeTw = null, id = ++uid;
    el.innerHTML =
      '<div class="w-title">Paging: dari alamat virtual ke alamat fisik</div>' +
      '<div class="w-row">' +
      '<label>Ukuran page <select data-r="size"><option value="1024">1 KB (1024 byte)</option><option value="4096" selected>4 KB (4096 byte)</option></select></label>' +
      '<label>Alamat virtual <input class="w-in" data-r="addr" type="text" inputmode="numeric" value="9000" size="8" aria-label="Alamat virtual (desimal)"></label>' +
      '<span class="w-note" data-r="hex"></span></div>' +
      '<div class="w-row">' +
      '<button class="w-btn" type="button" data-r="go">Terjemahkan</button>' +
      '<button class="w-btn sek" type="button" data-r="next" disabled>Lanjut</button>' +
      '<label>Tampilan <select data-r="mode"><option value="auto">Animasi</option><option value="step">Langkah demi langkah</option><option value="instant">Langsung</option></select></label>' +
      '<button class="w-btn sek" type="button" data-r="reset">Reset</button></div>' +
      '<p class="w-note" data-r="range"></p>' +
      '<div data-r="svg"></div>' +
      '<div class="w-grid2"><div class="w-panel"><strong>Langkah terjemahan</strong><ol class="m3-steps" data-r="steps"><li class="w-note">Tulis alamat, lalu tekan Terjemahkan.</li></ol></div>' +
      '<div class="w-panel"><div class="w-row"><div>Jumlah terjemahan<div class="m3-counter" data-r="cn">0</div></div>' +
      '<div>Jumlah page fault<div class="m3-counter" data-r="cf">0</div></div></div>' +
      '<p class="w-note" data-r="freeinfo"></p>' +
      '<p class="w-note">Page yang tertulis <b>swap</b> belum ada di RAM. Mengaksesnya memicu page fault.</p></div></div>';
    if (reduced()) $(el, "mode").value = "instant";
    var size = function () { return parseInt($(el, "size").value, 10); };

    /* ---- drawing */
    var svg = S("svg", { viewBox: "0 0 780 326", class: "m3-svg", role: "img", "aria-label": "Alamat virtual, tabel page, RAM, dan disk swap" });
    $(el, "svg").appendChild(svg);
    var defs = S("defs", {}, svg);
    var mk = S("marker", { id: "m3ah" + id, viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0,0L10,5L0,10z", style: "fill:var(--cpl3-viz)" }, mk);

    S("text", { x: 10, y: 18 }, svg, "Alamat virtual");
    var pageBox = S("rect", { x: 10, y: 28, width: 100, height: 44, rx: 5, class: "m3-cell" }, svg);
    var offBox = S("rect", { x: 114, y: 28, width: 116, height: 44, rx: 5, class: "m3-cell" }, svg);
    S("text", { x: 60, y: 42, "text-anchor": "middle", class: "m3-mut" }, svg, "nomor page");
    S("text", { x: 172, y: 42, "text-anchor": "middle", class: "m3-mut" }, svg, "offset");
    var tPage = S("text", { x: 60, y: 64, "text-anchor": "middle", class: "m3-big" }, svg, "?");
    var tOff = S("text", { x: 172, y: 64, "text-anchor": "middle", class: "m3-big" }, svg, "?");
    var tSplit = S("text", { x: 10, y: 122 }, svg, "");

    S("rect", { x: 10, y: 140, width: 220, height: 140, rx: 6, class: "m3-cell" }, svg);
    S("text", { x: 22, y: 162 }, svg, "Disk (swap)");
    S("text", { x: 218, y: 162, "text-anchor": "end", class: "m3-mut" }, svg, "lambat");
    var diskG = S("g", {}, svg);

    S("text", { x: 290, y: 14 }, svg, "Tabel page proses");
    S("text", { x: 318, y: 32, "text-anchor": "middle", class: "m3-mut" }, svg, "page");
    S("text", { x: 394, y: 32, "text-anchor": "middle", class: "m3-mut" }, svg, "lokasi");
    S("text", { x: 560, y: 14 }, svg, "RAM fisik (8 frame)");
    S("text", { x: 585, y: 32, "text-anchor": "middle", class: "m3-mut" }, svg, "frame");
    S("text", { x: 687, y: 32, "text-anchor": "middle", class: "m3-mut" }, svg, "isi");
    var rowP = [], rowF = [], tRowF = [], ramN = [], ramC = [], tRam = [];
    for (var i = 0; i < 8; i++) {
      var y = 38 + i * 30;
      rowP.push(S("rect", { x: 290, y: y, width: 56, height: 26, rx: 4, class: "m3-cell" }, svg));
      S("text", { x: 318, y: y + 18, "text-anchor": "middle" }, svg, String(i));
      rowF.push(S("rect", { x: 348, y: y, width: 92, height: 26, rx: 4, class: "m3-cell" }, svg));
      tRowF.push(S("text", { x: 394, y: y + 18, "text-anchor": "middle" }, svg, ""));
      ramN.push(S("rect", { x: 560, y: y, width: 50, height: 26, rx: 4, class: "m3-cell" }, svg));
      S("text", { x: 585, y: y + 18, "text-anchor": "middle" }, svg, String(i));
      ramC.push(S("rect", { x: 612, y: y, width: 150, height: 26, rx: 4, class: "m3-cell" }, svg));
      tRam.push(S("text", { x: 687, y: y + 18, "text-anchor": "middle" }, svg, ""));
    }
    var ar1 = S("path", { class: "m3-arrow", "marker-end": "url(#m3ah" + id + ")", d: "M0,0", opacity: 0 }, svg);
    var ar2 = S("path", { class: "m3-arrow", "marker-end": "url(#m3ah" + id + ")", d: "M0,0", opacity: 0 }, svg);
    var tStat = S("text", { x: 290, y: 312 }, svg, "");
    var mov = S("g", { class: "m3-mov", opacity: 0 }, svg);
    S("rect", { x: -32, y: -12, width: 64, height: 24, rx: 5 }, mov);
    var tMov = S("text", { x: 0, y: 5, "text-anchor": "middle" }, mov, "");

    function cls(e, c, on) { e.classList.toggle(c, on); }
    function swapPages() { var a = []; disp.pt.forEach(function (f, p) { if (f === null) a.push(p); }); return a; }
    function slotXY(k) { return { x: 22 + (k % 3) * 68, y: 176 + Math.floor(k / 3) * 32 }; }
    function draw() {
      var owner = [null, null, null, null, null, null, null, null];
      disp.pt.forEach(function (f, p) { if (f !== null) owner[f] = p; });
      for (var p = 0; p < 8; p++) {
        var f = disp.pt[p];
        tRowF[p].textContent = f === null ? "swap" : "frame " + f;
        tRowF[p].setAttribute("class", f === null ? "m3-swapt" : "");
        tRam[p].textContent = owner[p] === null ? "kosong" : "page " + owner[p];
        tRam[p].setAttribute("class", owner[p] === null ? "m3-mut" : "");
        cls(ramC[p], "free", owner[p] === null);
      }
      while (diskG.firstChild) diskG.removeChild(diskG.firstChild);
      swapPages().forEach(function (pg, k) {
        var s = slotXY(k);
        S("rect", { x: s.x, y: s.y, width: 60, height: 24, rx: 4, class: "m3-cell" }, diskG);
        S("text", { x: s.x + 30, y: s.y + 17, "text-anchor": "middle", class: "m3-swapt" }, diskG, "page " + pg);
      });
      var fr = []; owner.forEach(function (o, f) { if (o === null) fr.push(f); });
      $(el, "freeinfo").textContent = "Frame kosong di RAM: " + (fr.length ? fr.join(", ") : "tidak ada (RAM penuh)") + ".";
      $(el, "cn").textContent = cnt.n; $(el, "cf").textContent = cnt.f;
    }
    function clearHi() {
      [pageBox, offBox].concat(rowP, rowF, ramN, ramC).forEach(function (e) { e.classList.remove("on", "ok", "bad"); });
      ar1.setAttribute("opacity", 0); ar2.setAttribute("opacity", 0);
      mov.setAttribute("opacity", 0); tStat.textContent = ""; tSplit.textContent = "";
    }
    function status(t, c) { tStat.textContent = t; tStat.setAttribute("class", c || ""); }
    var stepsOl = $(el, "steps");
    function addStep(t, c) {
      var li = document.createElement("li"); li.textContent = t; li.className = (c || "") + " m3-pop"; stepsOl.appendChild(li);
    }
    function rowY(i) { return 38 + i * 30 + 13; }
    function stopTw() { if (activeTw) { var t = activeTw; activeTw = null; t.stop(); } }

    /* ---- phases: logical state is already updated; phases only update the picture */
    function phases(r) {
      var P = [], sz = r.size;
      P.push(function () {
        clearHi(); stepsOl.innerHTML = "";
        tPage.textContent = r.page; tOff.textContent = r.offset;
        cls(pageBox, "on", true); cls(offBox, "on", true);
        tSplit.textContent = r.addr + " = " + r.page + " × " + sz + " + " + r.offset;
        addStep("Nomor page = " + r.addr + " ÷ " + sz + " = " + r.page + " (dibulatkan ke bawah). Offset = sisa bagi = " + r.offset + ".");
      });
      if (r.segv) {
        P.push(function () {
          pageBox.classList.remove("on"); cls(pageBox, "bad", true);
          status("Segmentation fault", "m3-badt");
          addStep("Page " + r.page + " tidak ada di tabel page (hanya page 0–7). Segmentation fault: alamat di luar ruang alamat proses. OS menghentikan program.", "bad");
          Ebook.goal("pg-segv");
        });
        return P;
      }
      P.push(function () {
        ar1.setAttribute("d", "M60,72 V88 H258 V" + rowY(r.page) + " H286"); ar1.setAttribute("opacity", 1);
        cls(rowP[r.page], r.fault ? "bad" : "on", true); cls(rowF[r.page], r.fault ? "bad" : "on", true);
        if (r.fault) {
          cnt.f++; draw();
          status("PAGE FAULT: page " + r.page + " belum ada di RAM", "m3-badt");
          addStep("Tabel page: page " + r.page + " tercatat swap, belum ada di RAM. PAGE FAULT: program berhenti sebentar, OS mengambil page dari disk.", "bad");
          Ebook.goal("pg-fault");
        } else addStep("Tabel page: page " + r.page + " ada di frame " + r.frame + ".");
      });
      if (r.fault && r.evicted) {
        P.push(function () {
          var ev = r.evicted;
          disp.pt[ev.page] = null; draw(); cls(ramC[ev.frame], "bad", true);
          addStep("RAM penuh. FIFO: page " + ev.page + " (paling lama dimuat lewat page fault) dikeluarkan dari frame " + ev.frame + " ke swap.", "bad");
        });
      }
      if (r.fault) {
        P.push(function () {
          var k = swapPages().indexOf(r.page), s = slotXY(Math.max(k, 0));
          var x0 = s.x + 30, y0 = s.y + 12, x1 = 687, y1 = rowY(r.loadFrame), cx = 470, cy = 318;
          tMov.textContent = "page " + r.page; mov.setAttribute("opacity", 1);
          activeTw = tween(1000, function (t) {
            var u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
            mov.setAttribute("transform", "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ")");
          }, function () {
            activeTw = null; mov.setAttribute("opacity", 0);
            disp.pt[r.page] = r.loadFrame; draw();
            rowP[r.page].classList.remove("bad"); rowF[r.page].classList.remove("bad");
            cls(rowP[r.page], "on", true); cls(rowF[r.page], "on", true);
            ramC[r.loadFrame].classList.remove("bad");
            addStep("OS memuat page " + r.page + " dari swap ke frame " + r.loadFrame +
              (r.evicted ? " (frame yang baru dikosongkan)" : " (frame kosong dengan nomor terkecil)") + ". Tabel page diperbarui: page " + r.page + " → frame " + r.loadFrame + ".");
          });
          return 1100;
        });
      }
      P.push(function () {
        stopTw();
        ar2.setAttribute("d", "M442," + rowY(r.page) + " C500," + rowY(r.page) + " 500," + rowY(r.frame) + " 558," + rowY(r.frame));
        ar2.setAttribute("opacity", 1);
        cls(ramN[r.frame], "ok", true); cls(ramC[r.frame], "ok", true);
        cnt.n++; draw();
        status("Alamat fisik = " + r.frame + " × " + sz + " + " + r.offset + " = " + r.phys + " (0x" + r.phys.toString(16).toUpperCase() + ")", "m3-okt");
        addStep("Alamat fisik = frame × ukuran page + offset = " + r.frame + " × " + sz + " + " + r.offset + " = " + r.phys + ".", "ok");
      });
      return P;
    }

    /* ---- phase runner: auto (timed), step (Lanjut button), instant */
    var queue = [], timer = null;
    function nextBtn() { $(el, "next").disabled = !queue.length; }
    function runOne() {
      timer = null;
      if (!queue.length) { nextBtn(); return; }
      stopTw();
      var dur = queue.shift()() || 0;
      nextBtn();
      if ($(el, "mode").value === "auto" && queue.length) timer = setTimeout(runOne, Math.max(900, dur));
    }
    function flush() {
      if (timer) { clearTimeout(timer); timer = null; }
      stopTw();
      while (queue.length) queue.shift()();
      stopTw(); nextBtn();
    }
    function translate() {
      flush();
      var raw = $(el, "addr").value.trim();
      if (!/^\d{1,9}$/.test(raw)) { stepsOl.innerHTML = '<li class="bad">Tulis alamat sebagai bilangan bulat positif, contoh 9000.</li>'; return; }
      var r = pgTranslate(st, parseInt(raw, 10), size());
      queue = phases(r);
      if ($(el, "mode").value === "instant") flush(); else runOne();
    }
    function updAddr() {
      var raw = $(el, "addr").value.trim(), sz = size();
      $(el, "hex").textContent = /^\d{1,9}$/.test(raw) ? "= 0x" + parseInt(raw, 10).toString(16).toUpperCase() : "";
      $(el, "range").textContent = "Ruang alamat proses: 8 page × " + sz + " byte = " + (8 * sz) + " byte (alamat 0 sampai " + (8 * sz - 1) + ").";
    }
    $(el, "go").onclick = translate;
    $(el, "next").onclick = function () { if (queue.length) runOne(); };
    $(el, "addr").oninput = updAddr;
    $(el, "addr").onkeydown = function (e) { if (e.key === "Enter") translate(); };
    $(el, "size").onchange = updAddr;
    $(el, "mode").onchange = function () { if ($(el, "mode").value !== "step" && queue.length) { if ($(el, "mode").value === "instant") flush(); else if (!timer) runOne(); } };
    $(el, "reset").onclick = function () {
      queue = []; if (timer) { clearTimeout(timer); timer = null; } stopTw();
      st = pgNew(); disp.pt = st.pt.slice(); cnt.n = 0; cnt.f = 0;
      clearHi(); tPage.textContent = "?"; tOff.textContent = "?";
      stepsOl.innerHTML = '<li class="w-note">Tabel page kembali ke awal. Tulis alamat, lalu tekan Terjemahkan.</li>';
      draw(); nextBtn();
    };
    updAddr(); draw();
  });

  /* ================================================================ 2. meminfo */
  var MI_INFO = {
    "f:total": ["Total RAM yang terpasang dan bisa dipakai OS.", "Batas fisik server. Kalau sering penuh, pilihannya tambah RAM atau kurangi aplikasi.", "MB"],
    "f:used": ["RAM yang tidak tersedia untuk aplikasi baru: total − available (Ubuntu 24.04).", "Naik saat banyak pengguna. Angka ini sendirian belum berarti masalah.", "MB"],
    "f:free": ["RAM yang benar-benar kosong, tidak dipakai apa pun.", "Linux sengaja memakai RAM kosong untuk cache, jadi free kecil itu wajar. Jangan panik hanya karena angka ini.", "MB"],
    "f:shared": ["RAM yang dipakai bersama oleh beberapa proses.", "Biasanya kecil dan jarang jadi masalah.", "MB"],
    "f:buff/cache": ["RAM yang dipakai OS untuk menyimpan salinan file dari disk supaya dibaca lebih cepat.", "Membuat aplikasi terasa cepat. Bisa dilepas kapan saja kalau aplikasi butuh RAM.", "MB"],
    "f:available": ["Memori yang masih bisa dipakai aplikasi baru tanpa swap (RAM kosong + cache yang bisa dilepas).", "Angka paling penting. Kalau mendekati 0, server mulai lambat dan aplikasi bisa dimatikan paksa.", "MB"],
    "f:swap": ["Swap: bagian disk yang dipakai sebagai cadangan RAM. Kolomnya: total, used (terpakai), free (sisa).", "Swap terpakai besar = RAM kurang. Disk jauh lebih lambat dari RAM, jadi aplikasi melambat.", "MB"],
    "v:r": ["Jumlah proses yang siap jalan dan sedang antre menunggu CPU.", "Kalau lebih besar dari jumlah core CPU, ada antrean: transaksi pelanggan menunggu.", "proses"],
    "v:b": ["Jumlah proses yang tertahan (blocked), biasanya menunggu disk.", "Lebih dari 0 terus-menerus = disk atau swap jadi hambatan.", "proses"],
    "v:swpd": ["Jumlah swap yang terpakai, dalam KB.", "Sama dengan Swap used di free -m. Besar = RAM sedang atau pernah kurang.", "KB"],
    "v:free": ["RAM kosong, dalam KB (sama dengan kolom free di free -m).", "Kecil itu wajar selama cache masih besar dan si/so tetap 0.", "KB"],
    "v:buff": ["RAM untuk buffer data sistem file, dalam KB.", "Bagian dari buff/cache. Dilepas otomatis kalau aplikasi butuh RAM.", "KB"],
    "v:cache": ["RAM untuk cache isi file, dalam KB.", "Cache besar membuat baca file cepat. Kalau menyusut drastis, RAM sedang diperebutkan.", "KB"],
    "v:si": ["Swap in: data dipindah dari swap ke RAM, KB per detik.", "Lebih dari 0 terus-menerus = tanda RAM kurang. Aplikasi menunggu disk.", "KB/detik"],
    "v:so": ["Swap out: data dipindah dari RAM ke swap, KB per detik.", "Tanda RAM kurang: OS terpaksa memindahkan data ke disk.", "KB/detik"],
    "v:bi": ["Blok yang dibaca dari disk per detik.", "Tinggi = disk sibuk membaca, misalnya karena swap atau laporan besar.", "blok/detik"],
    "v:bo": ["Blok yang ditulis ke disk per detik.", "Tinggi = disk sibuk menulis: log, backup, atau swap.", "blok/detik"],
    "v:in": ["Interupsi per detik, dari jaringan, disk, dan timer.", "Naik saat lalu lintas tinggi. Lihat sebagai tren, bukan angka tunggal.", "per detik"],
    "v:cs": ["Context switch per detik: CPU berganti dari satu proses ke proses lain.", "Sangat tinggi = terlalu banyak proses berebut CPU.", "per detik"],
    "v:us": ["Persen waktu CPU untuk program pengguna (aplikasi).", "Tinggi = aplikasi bekerja keras. Wajar saat jam sibuk.", "%"],
    "v:sy": ["Persen waktu CPU untuk kernel (OS).", "Tinggi = OS sibuk mengurus swap dan I/O, bukan melayani pelanggan.", "%"],
    "v:id": ["Persen waktu CPU menganggur.", "Rendah terus = CPU penuh.", "%"],
    "v:wa": ["Persen waktu CPU menunggu disk (I/O wait).", "Tinggi = CPU menganggur karena menunggu disk. Pada beban berat, penyebabnya swap.", "%"],
    "v:st": ["Persen waktu yang diambil hypervisor (server virtual/cloud).", "Tinggi = mesin fisik penyedia cloud sedang sibuk. Hubungi penyedia atau naik paket.", "%"],
    "v:gu": ["Persen waktu CPU untuk menjalankan mesin virtual tamu.", "Hanya terisi di server yang menjadi host VM. Di server toko nilainya 0.", "%"]
  };
  var MI_TOTAL = Object.keys(MI_INFO).length;

  Ebook.widget("meminfo", function (el) {
    prep(el);
    var scn = "normal", seen = {}, act = null, goalDone = false;
    el.innerHTML =
      '<div class="w-title">Membaca memori server: free -m dan vmstat</div>' +
      '<div class="w-row m3-seg">Skenario: <button type="button" class="w-btn" data-s="normal">Normal</button><button type="button" class="w-btn sek" data-s="berat">Beban berat</button></div>' +
      '<p class="w-note">Klik nama kolom (bergaris titik) untuk melihat artinya.</p>' +
      '<div class="w-out m3-term" data-r="term"></div>' +
      '<div class="w-grid2"><div class="w-panel" data-r="info"></div><div class="w-panel" data-r="diag"></div></div>';
    var term = $(el, "term");

    function btn(key, label) { return '<button type="button" class="m3-col' + (seen[key] ? " seen" : "") + (act === key ? " act" : "") + '" data-k="' + esc(key) + '">' + esc(label) + "</button>"; }
    function pad(n) { return n > 0 ? new Array(n + 1).join(" ") : ""; }
    function render() {
      var m = MEM[scn], h = '<span class="m3-dim">$ free -m</span>\n' + pad(6);
      FREE_COLS.forEach(function (c) { h += pad(12 - c.length) + btn("f:" + c, c); });
      h += "\nMem:  ";
      m.mem.forEach(function (v) { h += pad(12 - String(v).length) + v; });
      h += "\n" + btn("f:swap", "Swap:") + " ";
      m.swap.forEach(function (v) { h += pad(12 - String(v).length) + v; });
      h += '\n\n<span class="m3-dim">$ vmstat 1</span>\n';
      var w = VM_COLS.map(function (c, i) { return Math.max(c.length, String(VM.normal[i]).length, String(VM.berat[i]).length) + 1; });
      var groups = [["procs", 0, 2], ["memory", 2, 6], ["swap", 6, 8], ["io", 8, 10], ["system", 10, 12], ["cpu", 12, 18]], g = "";
      groups.forEach(function (gr) {
        var W = 0; for (var i = gr[1]; i < gr[2]; i++) W += w[i];
        if (gr[0] === "procs") { g += gr[0] + pad(W - gr[0].length); return; }
        var d = W - gr[0].length - 1, l = Math.floor(d / 2);
        g += " " + new Array(l + 1).join("-") + gr[0] + new Array(d - l + 1).join("-");
      });
      h += '<span class="m3-dim">' + g + "</span>\n";
      VM_COLS.forEach(function (c, i) { h += pad(w[i] - c.length) + btn("v:" + c, c); });
      h += "\n";
      VM[scn].forEach(function (v, i) { h += pad(w[i] - String(v).length) + v; });
      term.innerHTML = h;
      renderInfo(); renderDiag();
    }
    function valueOf(key) {
      if (key === "f:swap") return "total " + MEM[scn].swap[0] + ", used " + MEM[scn].swap[1] + ", free " + MEM[scn].swap[2] + " MB";
      var c = key.slice(2), i;
      if (key[0] === "f") { i = FREE_COLS.indexOf(c); return MEM[scn].mem[i] + " " + MI_INFO[key][2]; }
      i = VM_COLS.indexOf(c); return VM[scn][i] + " " + MI_INFO[key][2];
    }
    function renderInfo() {
      var box = $(el, "info"), n = Object.keys(seen).length;
      var head = "<strong>Penjelasan kolom</strong>";
      var foot = '<p class="w-note">Kolom yang sudah dibuka: ' + n + " dari " + MI_TOTAL + (n >= 6 ? " ✓" : " (buka minimal 6)") + "</p>";
      if (!act) { box.innerHTML = head + '<p class="w-note">Belum ada kolom yang dipilih. Mulai dari <b>available</b>.</p>' + foot; return; }
      var inf = MI_INFO[act], name = act === "f:swap" ? "Swap" : act.slice(2);
      box.innerHTML = head + '<p class="m3-pop"><b>' + esc(name) + "</b> (" + (act[0] === "f" ? "free -m" : "vmstat") + "): " + esc(inf[0]) + "</p>" +
        "<p><b>Untuk server bisnis:</b> " + esc(inf[1]) + "</p>" +
        "<p>Nilai sekarang (" + (scn === "normal" ? "Normal" : "Beban berat") + "): <b>" + esc(valueOf(act)) + "</b></p>" + foot;
    }
    function renderDiag() {
      var d = memDiag(scn), box = $(el, "diag");
      if (!box.firstChild) {
        box.innerHTML = "<strong>Diagnosis</strong>" +
          '<div>RAM available: <b data-r="ap"></b> dari total</div><div class="m3-bar"><span data-r="ab" style="width:0;background:var(--cpl3-viz)"></span></div>' +
          '<div>Swap terpakai: <b data-r="sp"></b></div><div class="m3-bar"><span data-r="sb" style="width:0;background:var(--cpl2-viz)"></span></div>' +
          '<p data-r="vd"></p>';
      }
      $(box, "ap").textContent = fmt1(d.availPct) + "%";
      $(box, "sp").textContent = fmt1(d.swapPct) + "%";
      var ab = $(box, "ab"), sb = $(box, "sb");
      requestAnimationFrame(function () { ab.style.width = d.availPct.toFixed(1) + "%"; sb.style.width = d.swapPct.toFixed(1) + "%"; });
      var vd = $(box, "vd");
      vd.className = d.ok ? "w-ok" : "w-bad";
      vd.textContent = d.verdict + (d.ok ? ". Swap tidak terpakai, si/so = 0." : ". available tinggal " + MEM[scn].mem[5] + " MB, swap aktif (si/so > 0), CPU banyak menunggu disk (wa tinggi).");
    }
    el.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".m3-col") : null;
      if (b && el.contains(b)) {
        act = b.dataset.k; seen[act] = true; render();
        var nb = term.querySelector('[data-k="' + act + '"]'); if (nb) nb.focus();
        if (!goalDone && Object.keys(seen).length >= 6) { goalDone = true; Ebook.goal("mem-explored"); }
        return;
      }
      var s = e.target.closest ? e.target.closest("[data-s]") : null;
      if (s && el.contains(s) && s.dataset.s !== scn) {
        scn = s.dataset.s;
        el.querySelectorAll("[data-s]").forEach(function (x) { x.className = "w-btn" + (x.dataset.s === scn ? "" : " sek"); });
        if (reduced()) { render(); return; }
        term.classList.add("fade");
        setTimeout(function () { render(); term.classList.remove("fade"); }, 220);
      }
    });
    render();
  });

  /* ================================================================ 3. pagerep */
  var PR_DEF = "7 0 1 2 0 3 0 4 2 3 0 3 2", PR_BEL = "1 2 3 4 1 2 5 1 2 3 4 5";
  var PR_COL = { FIFO: "var(--cpl3-viz)", LRU: "var(--cpl2-viz)", OPT: "var(--cpl9-viz)" };
  var PR_WHY = { FIFO: "paling lama masuk", LRU: "paling lama tidak dipakai", OPT: "dipakai paling lambat di masa depan (atau tidak dipakai lagi)" };

  function prChart(curves, nf, bel) {
    var W = 640, H = 250, L = 46, R = 96, T = 30, B = 42, iw = W - L - R, ih = H - T - B;
    var max = 1; ["FIFO", "LRU", "OPT"].forEach(function (a) { curves[a].forEach(function (v) { if (v > max) max = v; }); });
    var step = niceStep(max, 5), top = Math.ceil(max / step) * step;
    function x(i) { return L + i * iw / 5; }
    function y(v) { return T + ih * (1 - v / top); }
    var s = '<svg class="m3-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Grafik page fault terhadap jumlah frame">';
    s += '<rect x="' + (x(nf - 1) - 16) + '" y="' + T + '" width="32" height="' + ih + '" rx="4" style="fill:var(--cpl3-viz);fill-opacity:.1"/>';
    for (var v = 0; v <= top + 1e-9; v += step) {
      s += '<line x1="' + L + '" x2="' + (L + iw) + '" y1="' + y(v) + '" y2="' + y(v) + '" style="stroke:var(--w-line)"/>';
      s += '<text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="m3-mut">' + v + "</text>";
    }
    for (var i = 0; i < 6; i++) s += '<text x="' + x(i) + '" y="' + (T + ih + 16) + '" text-anchor="middle" class="m3-mut">' + (i + 1) + "</text>";
    s += '<text x="' + (L + iw / 2) + '" y="' + (H - 6) + '" text-anchor="middle" class="m3-mut">Jumlah frame</text>';
    s += '<text x="12" y="' + (T + ih / 2) + '" text-anchor="middle" class="m3-mut" transform="rotate(-90 12 ' + (T + ih / 2) + ')">Page fault</text>';
    var labs = [];
    ["OPT", "LRU", "FIFO"].forEach(function (a) {
      var c = curves[a], col = PR_COL[a];
      s += '<polyline fill="none" style="stroke:' + col + ';stroke-width:2.5" points="' + c.map(function (v, i) { return x(i) + "," + y(v); }).join(" ") + '"/>';
      c.forEach(function (v, i) {
        var tt = "<title>" + a + ", " + (i + 1) + " frame: " + v + " fault</title>";
        if (a === "FIFO") s += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="4.5" style="fill:' + col + '">' + tt + "</circle>";
        else if (a === "LRU") s += '<rect x="' + (x(i) - 4) + '" y="' + (y(v) - 4) + '" width="8" height="8" style="fill:' + col + '">' + tt + "</rect>";
        else s += '<path d="M' + x(i) + "," + (y(v) - 5) + " l5,5 l-5,5 l-5,-5z" + '" style="fill:' + col + '">' + tt + "</path>";
      });
      labs.push({ a: a, y: y(c[5]) });
    });
    dodge(labs, 14, T, T + ih).forEach(function (l) {
      s += '<text x="' + (x(5) + 10) + '" y="' + (l.y + 4) + '" style="fill:' + PR_COL[l.a] + ';font-weight:700">' + l.a + "</text>";
    });
    if (bel >= 0) {
      var bx = x(bel + 1), by = y(curves.FIFO[bel + 1]);
      s += '<circle cx="' + bx + '" cy="' + by + '" r="11" style="fill:none;stroke:var(--task-viz);stroke-width:2;stroke-dasharray:4 3"/>';
      s += '<text x="' + L + '" y="16" class="m3-warnt">Anomali Belady: frame bertambah, fault malah naik (' + (bel + 1) + "→" + (bel + 2) + " frame: " + curves.FIFO[bel] + "→" + curves.FIFO[bel + 1] + ")</text>";
    }
    return s + "</svg>";
  }

  Ebook.widget("pagerep", function (el) {
    prep(el);
    var refs = prParse(PR_DEF).refs, nf = 3, algo = "FIFO", sim = null, cur = -1, timer = null, runs = {}, goals = {};
    el.innerHTML =
      '<div class="w-title">Penggantian halaman: FIFO, LRU, OPT</div>' +
      '<div class="w-row"><label>Urutan referensi page <input class="w-in" data-r="refs" type="text" size="34" value="' + PR_DEF + '"></label>' +
      '<button type="button" class="w-btn sek" data-r="p1">Contoh kelas</button><button type="button" class="w-btn sek" data-r="p2">Anomali Belady</button></div>' +
      '<div class="w-row"><label>Jumlah frame <input type="range" min="1" max="6" step="1" value="3" data-r="nf"></label><b data-r="nfv">3</b>' +
      '<span class="m3-seg" style="margin-left:.8rem">Algoritma: <button type="button" class="w-btn" data-a="FIFO">FIFO</button><button type="button" class="w-btn sek" data-a="LRU">LRU</button><button type="button" class="w-btn sek" data-a="OPT">OPT</button></span></div>' +
      '<div class="w-row"><button type="button" class="w-btn" data-r="play">Putar</button><button type="button" class="w-btn sek" data-r="step">Langkah</button>' +
      '<button type="button" class="w-btn sek" data-r="all">Tampilkan semua</button><button type="button" class="w-btn sek" data-r="rew">Ulang</button></div>' +
      '<p class="w-bad" data-r="err" hidden></p>' +
      '<div class="m3-scroll" data-r="grid"></div>' +
      '<p data-r="say"></p>' +
      '<div class="w-row" data-r="res"></div>' +
      '<p class="w-note">F = page fault (page harus diambil dari disk), H = hit (page sudah di RAM). Hit ratio = hit ÷ jumlah referensi × 100%.</p>' +
      '<div class="w-panel"><strong>Page fault untuk 1–6 frame (urutan referensi ini)</strong><div data-r="chart"></div><div class="m3-scroll" data-r="tab"></div><p data-r="bel"></p></div>';

    function stop() { if (timer) { clearInterval(timer); timer = null; } $(el, "play").textContent = cur >= sim.steps.length - 1 ? "Putar ulang" : "Putar"; }
    function compute() { sim = prSim(refs, nf, algo); }
    function renderGrid(anim) {
      var n = sim.steps.length, h = '<table class="m3-grid"><tr><th class="lab">Referensi</th>';
      sim.steps.forEach(function (s, i) { h += '<th class="' + (i === cur ? "cur" : i > cur ? "fut" : "") + '">' + s.ref + "</th>"; });
      h += "</tr>";
      var vic = cur >= 1 && sim.steps[cur].victim !== null ? sim.steps[cur].slot : -1;
      for (var f = 0; f < nf; f++) {
        h += '<tr><th class="lab">Frame ' + (f + 1) + "</th>";
        for (var i = 0; i < n; i++) {
          var s = sim.steps[i], c = [];
          if (i > cur) { h += '<td class="fut"></td>'; continue; }
          var v = s.frames[f];
          if (s.slot === f) c.push(s.hit ? "hit" : "flt");
          else if (i === cur) c.push("cur");
          if (i === cur - 1 && f === vic) c.push("vic");
          if (i === cur && anim) c.push("m3-pop");
          h += '<td class="' + c.join(" ") + '">' + (v === undefined ? "" : v) + "</td>";
        }
        h += "</tr>";
      }
      h += '<tr><th class="lab">Status</th>';
      sim.steps.forEach(function (s, i) { h += i > cur ? '<td class="fut"></td>' : '<td class="' + (s.hit ? "st-h" : "st-f") + '">' + (s.hit ? "H" : "F") + "</td>"; });
      h += '</tr><tr><th class="lab">Keluar</th>';
      sim.steps.forEach(function (s, i) { h += '<td class="kel">' + (i <= cur && s.victim !== null ? s.victim : "") + "</td>"; });
      h += "</tr></table>";
      $(el, "grid").innerHTML = h;
      var say = $(el, "say");
      if (cur < 0) say.textContent = "Tekan Putar atau Langkah untuk memulai.";
      else {
        var s = sim.steps[cur], t = "Langkah " + (cur + 1) + ": referensi page " + s.ref + " → ";
        if (s.hit) t += "hit, sudah ada di frame " + (s.slot + 1) + ".";
        else if (s.victim === null) t += "page fault, masuk ke frame " + (s.slot + 1) + " yang masih kosong.";
        else t += "page fault. Frame penuh, " + algo + " memilih page " + s.victim + " untuk keluar (" + PR_WHY[algo] + "), diganti page " + s.ref + " di frame " + (s.slot + 1) + ".";
        say.textContent = t;
      }
      var shown = cur + 1, fa = 0;
      for (var k = 0; k < shown; k++) if (!sim.steps[k].hit) fa++;
      var hi = shown - fa;
      $(el, "res").innerHTML = (shown < n ? '<span class="w-note">Langkah ' + shown + " dari " + n + "</span>" : '<span class="w-ok">Selesai: ' + algo + ", " + nf + " frame</span>") +
        " <span>Page fault: <b>" + fa + "</b></span> <span>Hit: <b>" + hi + "</b></span> <span>Hit ratio: <b>" + (shown ? fmt1(hi / shown * 100) : "0,0") + "%</b></span>";
      if (shown === n && n > 0) {
        var key = refs.join(" ") + "|" + nf;
        runs[key + "|" + algo] = true;
        if (!goals.cmp && runs[key + "|FIFO"] && runs[key + "|LRU"]) { goals.cmp = true; Ebook.goal("pr-compare"); }
      }
    }
    function renderChart() {
      var curves = { FIFO: prCurve(refs, "FIFO"), LRU: prCurve(refs, "LRU"), OPT: prCurve(refs, "OPT") }, bel = prBelady(curves.FIFO);
      $(el, "chart").innerHTML = prChart(curves, nf, bel);
      var t = '<table class="m3-tab"><tr><th>Frame</th>';
      for (var f = 1; f <= 6; f++) t += "<th>" + f + "</th>";
      t += "</tr>";
      ["FIFO", "LRU", "OPT"].forEach(function (a) {
        t += '<tr><th style="color:' + PR_COL[a] + '">' + a + "</th>";
        curves[a].forEach(function (v, i) { t += '<td class="' + (i + 1 === nf && a === algo ? "now" : "") + '">' + v + "</td>"; });
        t += "</tr>";
      });
      $(el, "tab").innerHTML = t + "</table>";
      var b = $(el, "bel");
      if (bel >= 0) {
        b.className = "w-warn";
        b.textContent = "Anomali Belady: dengan FIFO, menambah frame dari " + (bel + 1) + " ke " + (bel + 2) + " justru menaikkan page fault dari " + curves.FIFO[bel] + " ke " + curves.FIFO[bel + 1] + ". LRU dan OPT tidak mengalami ini.";
        if (!goals.bel) { goals.bel = true; Ebook.goal("pr-belady"); }
      } else { b.className = "w-note"; b.textContent = "Tidak ada anomali Belady untuk urutan ini: kurva FIFO tidak pernah naik saat frame bertambah."; }
    }
    function tick() {
      if (cur >= sim.steps.length - 1) { stop(); return; }
      cur++; renderGrid(true);
      if (cur >= sim.steps.length - 1) stop();
    }
    function play() {
      if (timer) { stop(); return; }
      if (cur >= sim.steps.length - 1) cur = -1;
      if (reduced()) { cur = sim.steps.length - 1; renderGrid(false); stop(); return; }
      $(el, "play").textContent = "Jeda";
      tick(); if (cur < sim.steps.length - 1) timer = setInterval(tick, 800);
    }
    function changed(autoplay) {
      if (timer) { clearInterval(timer); timer = null; }
      compute(); renderChart();
      if (autoplay && !reduced()) { cur = -1; renderGrid(false); play(); }
      else { cur = sim.steps.length - 1; renderGrid(false); stop(); }
    }
    var tmo = null;
    $(el, "refs").oninput = function () {
      clearTimeout(tmo);
      tmo = setTimeout(function () {
        var p = prParse($(el, "refs").value), err = $(el, "err");
        if (p.err) { err.hidden = false; err.textContent = p.err; return; }
        err.hidden = true; refs = p.refs; changed(false);
      }, 350);
    };
    function preset(v) { $(el, "refs").value = v; $(el, "err").hidden = true; refs = prParse(v).refs; changed(true); }
    $(el, "p1").onclick = function () { preset(PR_DEF); };
    $(el, "p2").onclick = function () { preset(PR_BEL); };
    $(el, "nf").oninput = function () { nf = parseInt(this.value, 10); $(el, "nfv").textContent = nf; changed(true); };
    el.querySelectorAll("[data-a]").forEach(function (b) {
      b.onclick = function () {
        algo = b.dataset.a;
        el.querySelectorAll("[data-a]").forEach(function (x) { x.className = "w-btn" + (x.dataset.a === algo ? "" : " sek"); });
        changed(true);
      };
    });
    $(el, "play").onclick = play;
    $(el, "step").onclick = function () { if (timer) { clearInterval(timer); timer = null; } if (cur >= sim.steps.length - 1) cur = -1; tick(); stop(); };
    $(el, "all").onclick = function () { if (timer) { clearInterval(timer); timer = null; } cur = sim.steps.length - 1; renderGrid(false); stop(); };
    $(el, "rew").onclick = function () { if (timer) { clearInterval(timer); timer = null; } cur = -1; renderGrid(false); stop(); };
    changed(false);
  });

  /* ================================================================ 4. capacity */
  var CAP_IN = [
    { k: "d0", lab: "Data sekarang (GB)", min: 0, max: 1000, step: 1, v: 11 },
    { k: "g", lab: "Pertumbuhan per bulan per cabang (GB)", min: 0, max: 50, step: 0.5, v: 3 },
    { k: "c", lab: "Jumlah cabang", min: 1, max: 10, step: 1, v: 2 },
    { k: "h", lab: "Backup harian yang disimpan (hari)", min: 0, max: 30, step: 1, v: 7 },
    { k: "k", lab: "Rasio kompresi backup (% dari ukuran asli)", min: 10, max: 100, step: 5, v: 50 },
    { k: "r", lab: "Ruang kosong cadangan (%)", min: 0, max: 50, step: 5, v: 20 }
  ];
  var CAP_SER = [["data", "Data", "var(--cpl3-viz)"], ["backup", "Backup", "var(--cpl2-viz)"], ["need", "Kebutuhan disk", "var(--cpmk-viz)"]];
  function n1(x) { return (Math.round(x * 10) / 10).toFixed(1).replace(".", ","); }
  function nG(x) { return String(Math.round(x * 100) / 100).replace(".", ","); }

  Ebook.widget("capacity", function (el) {
    prep(el);
    var p = {}, changedK = {}, goalDone = false, shown = null, tw = null;
    CAP_IN.forEach(function (d) { p[d.k] = d.v; });
    var rows = CAP_IN.map(function (d) {
      return '<label for="m3c' + d.k + (uid + 1) + '">' + d.lab + "</label>" +
        '<input type="number" id="m3c' + d.k + (uid + 1) + '" data-n="' + d.k + '" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '" value="' + d.v + '">' +
        '<input type="range" data-s="' + d.k + '" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '" value="' + d.v + '" aria-label="' + d.lab + '">';
    }).join("");
    uid++;
    el.innerHTML =
      '<div class="w-title">Kebutuhan penyimpanan 12 bulan</div>' +
      '<div class="m3-inp">' + rows + "</div>" +
      '<div class="w-row"><label><input type="checkbox" data-r="same"> Backup disimpan di disk yang sama</label></div>' +
      '<p data-r="same-note"></p>' +
      '<div data-r="chart"></div>' +
      '<div class="m3-kpi" data-r="kpi"></div>' +
      '<div class="w-panel"><strong>Hitungan bulan ke-12</strong><div data-r="calc"></div></div>' +
      '<p data-r="rec"></p>';

    function chart(m, disk) {
      var W = 640, H = 260, L = 50, R = 128, T = 16, B = 38, iw = W - L - R, ih = H - T - B;
      var max = Math.max(1, m.need[12], disk || 0);
      var step = niceStep(max, 5), top = Math.ceil(max / step) * step;
      function x(i) { return L + i * iw / 12; }
      function y(v) { return T + ih * (1 - v / top); }
      var s = '<svg class="m3-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Grafik data, backup, dan kebutuhan disk per bulan">';
      for (var v = 0; v <= top + 1e-9; v += step) {
        s += '<line x1="' + L + '" x2="' + (L + iw) + '" y1="' + y(v) + '" y2="' + y(v) + '" style="stroke:var(--w-line)"/>';
        s += '<text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="m3-mut">' + Math.round(v) + "</text>";
      }
      for (var i = 0; i <= 12; i += 2) s += '<text x="' + x(i) + '" y="' + (T + ih + 15) + '" text-anchor="middle" class="m3-mut">' + i + "</text>";
      s += '<text x="' + (L + iw / 2) + '" y="' + (H - 5) + '" text-anchor="middle" class="m3-mut">Bulan ke-</text>';
      s += '<text x="' + (L - 6) + '" y="10" text-anchor="end" class="m3-mut">GB</text>';
      var labs = [];
      if (disk) {
        s += '<line x1="' + L + '" x2="' + (L + iw) + '" y1="' + y(disk) + '" y2="' + y(disk) + '" style="stroke:var(--w-ink2);stroke-width:1.5;stroke-dasharray:6 4"/>';
        labs.push({ t: "Disk " + disk + " GB", c: "var(--w-ink2)", y: y(disk) });
      }
      CAP_SER.forEach(function (sr) {
        var a = m[sr[0]];
        s += '<polyline fill="none" style="stroke:' + sr[2] + ';stroke-width:2.5" points="' + a.map(function (v, i) { return x(i).toFixed(1) + "," + y(v).toFixed(1); }).join(" ") + '"/>';
        s += '<circle cx="' + x(12) + '" cy="' + y(a[12]) + '" r="4" style="fill:' + sr[2] + '"/>';
        labs.push({ t: sr[1] + " " + n1(a[12]), c: sr[2], y: y(a[12]) });
      });
      dodge(labs, 14, T + 4, T + ih).forEach(function (l) {
        s += '<text x="' + (x(12) + 8) + '" y="' + (l.y + 4) + '" style="fill:' + l.c + ';font-weight:700;font-size:12px">' + l.t + "</text>";
      });
      return s + "</svg>";
    }
    function update(fromUser) {
      var m = capModel(p), disk = m.disk, from = shown;
      if (tw) tw.stop();
      if (!from || reduced()) { shown = m; $(el, "chart").innerHTML = chart(m, disk); }
      else {
        tw = tween(350, function (t) {
          var cur = {};
          CAP_SER.forEach(function (sr) { cur[sr[0]] = m[sr[0]].map(function (v, i) { return from[sr[0]][i] + (v - from[sr[0]][i]) * t; }); });
          shown = cur; $(el, "chart").innerHTML = chart(cur, disk);
        }, function () { tw = null; shown = m; });
      }
      var d12 = m.data[12], b12 = m.backup[12], n12 = m.need[12];
      $(el, "kpi").innerHTML = "<div>Data bulan 12<b>" + n1(d12) + " GB</b></div><div>Backup bulan 12<b>" + n1(b12) + " GB</b></div>" +
        "<div>Kebutuhan disk bulan 12<b>" + n1(n12) + " GB</b></div><div>Disk standar<b>" + (disk ? disk + " GB" : "> 4000 GB") + "</b></div>";
      $(el, "calc").innerHTML =
        "<p>Data = " + nG(p.d0) + " + 12 × " + nG(p.g) + " × " + p.c + " = <b>" + n1(d12) + " GB</b></p>" +
        "<p>Backup = " + p.h + " hari × " + n1(d12) + " × " + p.k + "% = <b>" + n1(b12) + " GB</b></p>" +
        "<p>Kebutuhan = (" + n1(d12) + " + " + n1(b12) + ") ÷ (1 − " + p.r + "%) = <b>" + n1(n12) + " GB</b></p>";
      var rec = $(el, "rec");
      if (disk) {
        rec.className = "w-ok";
        rec.textContent = "Disk standar terkecil yang cukup: " + disk + " GB (pilihan: " + DISKS.join(", ") + " GB). Bulan ke-12 terisi " + n1(d12 + b12) + " GB = " + n1((d12 + b12) / disk * 100) + "% disk.";
      } else {
        rec.className = "w-bad";
        rec.textContent = "Kebutuhan " + n1(n12) + " GB melebihi disk terbesar (4000 GB): perlu beberapa disk atau storage server.";
      }
      if (fromUser && !goalDone && Object.keys(changedK).length >= 2) { goalDone = true; Ebook.goal("cap-checked"); }
    }
    function setVal(k, v, src) {
      var d = CAP_IN.filter(function (x) { return x.k === k; })[0];
      if (isNaN(v)) return;
      v = Math.min(d.max, Math.max(d.min, v));
      p[k] = v; changedK[k] = true;
      if (src !== "n") el.querySelector('[data-n="' + k + '"]').value = v;
      if (src !== "s") el.querySelector('[data-s="' + k + '"]').value = v;
      update(true);
    }
    el.querySelectorAll("[data-n]").forEach(function (inp) {
      inp.oninput = function () { if (inp.value !== "") setVal(inp.dataset.n, parseFloat(inp.value), "n"); };
      inp.onchange = function () { setVal(inp.dataset.n, parseFloat(inp.value), ""); };
    });
    el.querySelectorAll("[data-s]").forEach(function (inp) { inp.oninput = function () { setVal(inp.dataset.s, parseFloat(inp.value), "s"); }; });
    $(el, "same").onchange = function () {
      var n = $(el, "same-note");
      if (this.checked) { n.className = "w-warn"; n.textContent = "Jika disk rusak, data dan backup hilang bersama. Simpan juga salinan backup di tempat lain (disk lain, NAS, atau cloud)."; }
      else { n.className = "w-note"; n.textContent = "Backup di disk/lokasi terpisah: kalau disk utama rusak, data masih bisa dipulihkan."; }
    };
    $(el, "same").onchange.call($(el, "same"));
    update(false);
  });

  /* ================================================================ 5. perms */
  Ebook.widget("perms", function (el) {
    prep(el);
    var files = permFiles0(), tests = 0, goalT = false, goalA = false, runTimer = null;
    var users = Object.keys(USERS);
    var who = ["pemilik", "grup", "lainnya"];
    var h = '<div class="w-title">Hak akses per peran: /srv/kasus/data</div>' +
      '<p class="w-note">Pengguna: ani (grup kasir), budi (grup gudang), citra (grup keuangan), dewi (pemilik usaha, grup keuangan).</p>' +
      '<div class="w-panel"><strong>A. Atur hak akses file</strong><div class="m3-scroll"><table class="m3-perm"><tr><th>File</th><th>Pemilik</th><th>Grup</th><th>pemilik</th><th>grup</th><th>lainnya</th><th>Oktal</th></tr>';
    files.forEach(function (f, i) {
      h += '<tr data-f="' + i + '"><td class="l"><code>' + f.name + "</code></td><td>" + f.owner + '</td><td><select data-g="' + i + '" aria-label="Grup ' + f.name + '">' +
        GROUPS.map(function (g) { return "<option>" + g + "</option>"; }).join("") + "</select></td>";
      for (var w = 0; w < 3; w++) {
        h += '<td class="m3-tri" data-t="' + i + "-" + w + '">';
        ["r", "w", "x"].forEach(function (L, j) {
          h += '<label><input type="checkbox" data-b="' + i + "," + (8 - 3 * w - j) + '" aria-label="' + f.name + " " + who[w] + " " + L + '">' + L + "</label>";
        });
        h += "</td>";
      }
      h += '<td><b data-o="' + i + '"></b></td></tr>';
    });
    h += '</table></div><div class="w-out" data-r="ls"></div><div class="w-row"><button type="button" class="w-btn sek" data-r="reset">Reset ke kondisi awal</button></div></div>' +
      '<div class="w-grid2" style="margin-top:.8rem">' +
      '<div class="w-panel"><strong>B. Uji akses</strong><div class="w-row">' +
      '<select data-r="u" aria-label="Pengguna">' + users.map(function (u) { return "<option>" + u + "</option>"; }).join("") + "</select>" +
      '<select data-r="a" aria-label="Aksi"><option>baca</option><option>tulis</option></select>' +
      '<select data-r="f" aria-label="File">' + files.map(function (f) { return "<option>" + f.name + "</option>"; }).join("") + "</select>" +
      '<button type="button" class="w-btn" data-r="test">Uji</button></div><div data-r="out"><p class="w-note">Pilih pengguna, aksi, dan file, lalu tekan Uji.</p></div><p class="w-note" data-r="tc"></p></div>' +
      '<div class="w-panel"><strong>C. Uji wajib</strong><p class="w-note">' + CHECKS.length + ' aturan dari kasus. Ubah hak akses di panel A sampai semua lulus.</p>' +
      '<button type="button" class="w-btn" data-r="run">Jalankan uji wajib</button><div class="m3-scroll" data-r="checks"></div><p data-r="sum"></p></div></div>';
    el.innerHTML = h;

    function syncControls() {
      files.forEach(function (f, i) {
        el.querySelector('[data-g="' + i + '"]').value = f.group;
        el.querySelectorAll('[data-b^="' + i + ',"]').forEach(function (cb) { cb.checked = !!(f.mode & (1 << parseInt(cb.dataset.b.split(",")[1], 10))); });
      });
      renderA();
    }
    function renderA() {
      var lines = ['<span class="m3-dim">$ ls -l /srv/kasus/data</span>'], cmds = [];
      files.forEach(function (f, i) {
        var o = FILES0[i];
        var ob = el.querySelector('[data-o="' + i + '"]'); ob.textContent = octStr(f.mode);
        ob.parentNode.classList.toggle("chg", f.mode !== o.mode);
        el.querySelector('[data-g="' + i + '"]').parentNode.classList.toggle("chg", f.group !== o.group);
        lines.push(modeStr(f.mode) + " 1 " + (f.owner + "     ").slice(0, 6) + (f.group + "         ").slice(0, 9) + f.name);
        if (f.group !== o.group) cmds.push("chgrp " + f.group + " " + f.name);
        if (f.mode !== o.mode) cmds.push("chmod " + octStr(f.mode) + " " + f.name);
      });
      lines.push("");
      lines.push('<span class="m3-dim"># perintah dari perubahan Anda:</span>');
      if (!cmds.length) lines.push('<span class="m3-dim">(belum ada perubahan)</span>');
      cmds.forEach(function (c) { lines.push("$ " + esc(c)); });
      $(el, "ls").innerHTML = lines.join("\n");
    }
    el.addEventListener("change", function (e) {
      var t = e.target;
      if (t.dataset.b) {
        var a = t.dataset.b.split(","), i = +a[0], bit = 1 << +a[1];
        files[i].mode = t.checked ? files[i].mode | bit : files[i].mode & ~bit;
        renderA();
      } else if (t.dataset.g !== undefined) { files[+t.dataset.g].group = t.value; renderA(); }
    });
    function flash(fi, w) {
      var td = el.querySelector('[data-t="' + fi + "-" + w + '"]');
      el.querySelectorAll("td.hl").forEach(function (x) { x.classList.remove("hl"); });
      td.classList.add("hl");
      setTimeout(function () { td.classList.remove("hl"); }, 1800);
    }
    $(el, "test").onclick = function () {
      var u = $(el, "u").value, a = $(el, "a").value, fn = $(el, "f").value, r = permAccess(files, u, fn, a);
      var fi = files.indexOf(findFile(files, fn));
      flash(fi, r.who);
      $(el, "out").innerHTML = '<span class="m3-res m3-pop ' + (r.allowed ? "w-ok" : "w-bad") + '">' + esc(u) + " " + a + " " + esc(fn) + ": " + (r.allowed ? "Diizinkan" : "Ditolak") + "</span>" +
        '<ol class="m3-why">' + r.why.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>";
      tests++;
      $(el, "tc").textContent = "Uji manual: " + tests + (tests >= 3 ? " ✓" : " (lakukan minimal 3)");
      if (!goalT && tests >= 3) { goalT = true; Ebook.goal("perm-tested"); }
    };
    $(el, "run").onclick = function () {
      if (runTimer) clearInterval(runTimer);
      var res = permRunChecks(files), box = $(el, "checks"), sum = $(el, "sum"), k = 0;
      box.innerHTML = '<table class="m3-tab"><tr><th>No</th><th>Uji</th><th>Harus</th><th>Hasil</th><th></th></tr>' +
        res.map(function (r, i) {
          return '<tr data-c="' + i + '" style="visibility:hidden"><td>' + (i + 1) + '</td><td style="text-align:left">' + r.user + " " + r.act + " " + r.file + "</td><td>" +
            (r.expect ? "diizinkan" : "ditolak") + "</td><td>" + (r.got ? "diizinkan" : "ditolak") + '</td><td class="' + (r.pass ? "w-ok" : "w-bad") + '">' + (r.pass ? "lulus" : "gagal") + "</td></tr>";
        }).join("") + "</table>";
      sum.textContent = ""; sum.className = "";
      function show() {
        var tr = box.querySelector('[data-c="' + k + '"]'); if (tr) { tr.style.visibility = ""; tr.classList.add("m3-pop"); }
        k++;
        if (k >= res.length) {
          if (runTimer) { clearInterval(runTimer); runTimer = null; }
          var pass = res.filter(function (r) { return r.pass; }).length;
          if (pass === res.length) {
            sum.className = "w-ok"; sum.textContent = "Semua " + res.length + " uji lulus. Setiap peran hanya bisa membuka file yang dibutuhkan.";
            if (!goalA) { goalA = true; Ebook.goal("perm-all-pass"); }
          } else {
            sum.className = "w-bad";
            sum.textContent = pass + " dari " + res.length + " lulus. Uji yang gagal: nomor " + res.map(function (r, i) { return r.pass ? null : i + 1; }).filter(function (x) { return x !== null; }).join(", ") + ". Perbaiki di panel A, lalu jalankan lagi.";
          }
          return true;
        }
        return false;
      }
      if (reduced()) { while (!show()) { /* reveal all */ } }
      else runTimer = setInterval(show, 130);
    };
    $(el, "reset").onclick = function () {
      files = permFiles0(); syncControls();
      $(el, "checks").innerHTML = ""; $(el, "sum").textContent = ""; $(el, "sum").className = "";
    };
    syncControls();
  });
})();
