/* Modul 4, simulator sisi bisnis penanganan insiden.
 * Widgets: downtime (kerugian waktu henti dalam Rupiah dan apakah pencegahan sepadan), tiket (prioritas dari dampak x urgensi).
 * Pure functions at the top (exported for node tests); DOM code runs only when window.Ebook exists.
 * Goals: dt-own (calculator filled with the student's own case), tiket-ok (all tickets have the right priority). */
(function () {
  "use strict";

  /* ================================================================ pure logic */
  var DEF = { omzet: 12000000, laba: 20, batal: 40, menit: 120, staf: 5, upah: 25000, pulih: 620000, kali: 4, kali2: 1, cegah: 6000000 };
  /* loss of one outage; gross profit is lost, not revenue */
  function rugi(p) {
    var jam = p.menit / 60;
    var r = { laba: p.omzet * jam * p.batal / 100 * p.laba / 100, staf: p.staf * p.upah * jam, pulih: p.pulih };
    r.total = r.laba + r.staf + r.pulih;
    r.perJam = jam ? (r.laba + r.staf) / jam : 0;
    r.tahun = r.total * p.kali;
    r.tahunCegah = r.total * p.kali2 + p.cegah;
    r.untung = r.tahun - r.tahunCegah;
    return r;
  }
  function prioritas(d, u) {          // 3 = tinggi, 2 = sedang, 1 = rendah
    return d + u === 6 ? "Kritis" : d + u === 5 ? "Segera" : "Normal";
  }
  var TIKET = [
    ["08.40", "Akuntan", "Laporan penjualan bulan lalu gagal dibuat. Dipakai untuk rapat minggu depan.", "Normal", "Satu bagian terganggu dan tenggatnya masih minggu depan."],
    ["10.05", "Ani, kasir", "Semua kasir tidak bisa menyimpan transaksi. Pembeli mulai pergi.", "Kritis", "Semua pelanggan terkena dan kerugian bertambah setiap menit."],
    ["10.10", "Kasir-2", "Printer struk saya macet. Dua kasir lain masih bisa mencetak.", "Normal", "Hanya satu alat, dan ada cara lain untuk sementara."],
    ["11.20", "Staf gudang", "Barang masuk tidak bisa dicatat, padahal truk pemasok sedang menunggu dibongkar.", "Segera", "Hanya satu bagian, tetapi pekerjaannya berhenti sekarang."],
    ["13.15", "Dewi, pemilik", "Ternyata semua kasir bisa membuka berkas gaji.", "Kritis", "Data rahasia sedang terbuka. Server tetap cepat, tetapi setiap menit datanya bisa disalin."],
    ["15.00", "Pemantauan", "Disk server 88% dan naik 2% per hari. Semua layanan masih normal.", "Segera", "Bila penuh semua layanan berhenti, tetapi masih ada beberapa hari untuk bertindak."]
  ];
  function rp(n) { return (n < 0 ? "−" : "") + "Rp " + Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function lama(m) {
    var j = Math.floor(m / 60), s = m % 60;
    return (j ? j + " jam" : "") + (j && s ? " " : "") + (s || !j ? s + " menit" : "");
  }
  var api = { DEF: DEF, rugi: rugi, prioritas: prioritas, TIKET: TIKET, rp: rp, lama: lama };
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  /* ================================================================ DOM */
  if (typeof window === "undefined" || !window.Ebook) return;
  var Ebook = window.Ebook;
  function $(root, r) { return root.querySelector('[data-r="' + r + '"]'); }
  var CSS = [
    ".wb .wb-in{display:grid;grid-template-columns:minmax(0,1fr) 8.5rem;gap:.35rem .7rem;align-items:center}",
    ".wb .wb-in input{width:100%;box-sizing:border-box;text-align:right;font-variant-numeric:tabular-nums}",
    ".wb .wb-in b{grid-column:1/-1;margin-top:.2rem}",
    ".wb .wb-total{font-size:1.25rem;font-weight:700;font-variant-numeric:tabular-nums}",
    ".wb .wb-bar{display:flex;gap:2px;height:1.5rem;margin:.4rem 0}",
    ".wb .wb-bar span{border-radius:.25rem;min-width:0;transition:flex-grow .3s}",
    ".wb .wb-l{background:var(--cpl3-viz)}.wb .wb-s{background:var(--cpl2-viz)}.wb .wb-p{background:var(--task-viz)}.wb .wb-c{background:var(--w-ink2)}",
    ".wb .wb-leg{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:.2rem .5rem;align-items:center;font-variant-numeric:tabular-nums}",
    ".wb .wb-leg i{width:.8rem;height:.8rem;border-radius:.2rem}",
    ".wb .wb-th{display:grid;grid-template-columns:9rem minmax(0,1fr) auto;gap:.3rem .6rem;align-items:center;font-variant-numeric:tabular-nums}",
    ".wb .wb-th div{display:flex;gap:2px;height:1.1rem}.wb .wb-th div span{border-radius:.2rem}",
    ".wb .wb-kal{margin-top:.6rem}",
    ".wb .wb-t{border:1px solid var(--w-line);border-radius:.5rem;background:var(--md-default-bg-color);padding:.55rem .7rem;margin:.5rem 0}",
    ".wb .wb-t .w-row{margin:.35rem 0 0}.wb .wb-t small{color:var(--w-ink2);font-size:.76rem}",
    ".wb .wb-ket{margin-top:.35rem}",
    ".wb .w-grid2{grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))}.wb .w-grid2>*{min-width:0}",
    "@media (max-width:30rem){.wb .wb-in{grid-template-columns:1fr}.wb .wb-in input{margin-bottom:.3rem}.wb .wb-th{grid-template-columns:1fr auto}.wb .wb-th div{grid-column:1/-1;order:3}}",
    "@media (prefers-reduced-motion: reduce){.wb *{transition:none!important}}"
  ].join("\n");
  function prep(el) {
    if (!document.getElementById("wb-css")) {
      var s = document.createElement("style"); s.id = "wb-css"; s.textContent = CSS; document.head.appendChild(s);
    }
    el.classList.add("wb");
  }

  Ebook.widget("downtime", function (el) {
    prep(el);
    var F = [
      ["omzet", "Omzet per jam (Rp)"], ["laba", "Laba kotor (% dari omzet)"], ["batal", "Pembeli yang batal (%)"],
      ["menit", "Lama berhenti (menit)"], ["staf", "Staf yang menganggur (orang)"], ["upah", "Upah per orang per jam (Rp)"],
      ["pulih", "Biaya pemulihan (Rp)"],
      ["kali", "Kejadian per tahun sekarang"], ["kali2", "Kejadian per tahun setelah dicegah"], ["cegah", "Biaya pencegahan per tahun (Rp)"]
    ];
    function isi(list) {
      return list.map(function (f) {
        return '<label for="wb-' + f[0] + '">' + f[1] + '</label><input id="wb-' + f[0] + '" class="w-in" type="text" inputmode="numeric" data-k="' + f[0] + '">';
      }).join("");
    }
    el.innerHTML = '<div class="w-title">Kalkulator kerugian waktu henti</div>' +
      '<p class="w-note">Angka awal adalah contoh Sinar Jaya. Ganti dengan perkiraan untuk usaha Anda.</p>' +
      '<div class="w-grid2"><div class="w-panel wb-in"><b>Satu kejadian</b>' + isi(F.slice(0, 7)) + '</div><div class="w-panel"><b>Kerugian satu kejadian</b><div class="wb-total" data-r="tot"></div>' +
      '<div class="wb-bar" aria-hidden="true"><span class="wb-l" data-r="bl"></span><span class="wb-s" data-r="bs"></span><span class="wb-p" data-r="bp"></span></div>' +
      '<div class="wb-leg"><i class="wb-l"></i><span>Laba kotor yang hilang</span><span data-r="vl"></span>' +
      '<i class="wb-s"></i><span>Staf menganggur</span><span data-r="vs"></span>' +
      '<i class="wb-p"></i><span>Pemulihan</span><span data-r="vp"></span></div>' +
      '<p class="w-note" data-r="jam"></p></div></div>' +
      '<div class="w-panel" style="margin-top:.8rem"><b>Apakah pencegahannya sepadan?</b><div class="wb-in">' + isi(F.slice(7)) + '</div>' +
      '<div class="wb-th" style="margin-top:.8rem"><span>Tanpa pencegahan</span><div data-r="t1"></div><span data-r="u1"></span>' +
      '<span>Dengan pencegahan</span><div data-r="t2"></div><span data-r="u2"></span></div><p data-r="ver"></p></div>' +
      '<div class="wb-kal"><b>Kalimat untuk laporan</b><p data-r="kal"></p>' +
      '<div class="w-row"><button type="button" class="w-btn sek" data-r="salin">Salin kalimat</button><button type="button" class="w-btn sek" data-r="reset">Kembali ke contoh</button></div></div>';
    var inputs = el.querySelectorAll("input"), done = false;
    function num(k) {
      var v = parseInt(el.querySelector('[data-k="' + k + '"]').value.replace(/\D/g, ""), 10);
      if (isNaN(v)) v = 0;
      return k === "laba" || k === "batal" ? Math.min(v, 100) : Math.min(v, 1e12);
    }
    function grow(r, v) { var e = $(el, r); e.style.flex = v + " 1 0px"; e.hidden = !v; }
    function seg(r, parts, max) {
      $(el, r).innerHTML = parts.map(function (x) { return x[1] > 0 ? '<span class="' + x[0] + '" style="width:' + (max ? x[1] / max * 100 : 0) + '%"></span>' : ""; }).join("");
    }
    function draw() {
      var p = {}; Object.keys(DEF).forEach(function (k) { p[k] = num(k); });
      var r = rugi(p), max = Math.max(r.tahun, r.tahunCegah);
      $(el, "tot").textContent = rp(r.total);
      grow("bl", r.laba); grow("bs", r.staf); grow("bp", r.pulih);
      $(el, "vl").textContent = rp(r.laba); $(el, "vs").textContent = rp(r.staf); $(el, "vp").textContent = rp(r.pulih);
      $(el, "jam").textContent = p.menit ? "Selama layanan berhenti, kerugian bertambah " + rp(r.perJam) + " setiap jam, belum termasuk pemulihan." : "Isi lama berhenti dalam menit.";
      seg("t1", [["wb-l", r.tahun]], max);
      seg("t2", [["wb-l", r.total * p.kali2], ["wb-c", p.cegah]], max);
      $(el, "u1").textContent = rp(r.tahun) + "/tahun"; $(el, "u2").textContent = rp(r.tahunCegah) + "/tahun";
      var v = $(el, "ver");
      v.className = r.untung > 0 ? "w-ok" : "w-warn";
      v.textContent = r.untung > 0 ? "Sepadan: usaha menghemat " + rp(r.untung) + " per tahun. Warna abu-abu adalah biaya pencegahannya." :
        r.untung === 0 ? "Impas: biayanya sama dengan kerugian yang dicegah." :
        "Dari angka ini saja belum sepadan: pencegahannya " + rp(-r.untung) + " lebih mahal daripada kerugian yang dicegah. Pertimbangkan juga kerugian yang tidak terhitung.";
      $(el, "kal").textContent = "Bila layanan berhenti " + lama(p.menit) + ", perkiraan kerugiannya " + rp(r.total) + ", dengan asumsi omzet " + rp(p.omzet) +
        " per jam, laba kotor " + p.laba + "%, " + p.batal + "% pembeli batal, " + p.staf + " staf menganggur, dan biaya pemulihan " + rp(p.pulih) + ".";
      if (!done && p.menit && p.omzet && p.laba && p.omzet !== DEF.omzet && (p.laba !== DEF.laba || p.menit !== DEF.menit)) { done = true; Ebook.goal("dt-own"); }
    }
    function fmt(i) { var v = i.value.replace(/\D/g, ""); i.value = v ? rp(parseInt(v, 10)).slice(3) : ""; }
    function reset() { inputs.forEach(function (i) { i.value = String(DEF[i.dataset.k]); fmt(i); }); draw(); }
    inputs.forEach(function (i) {
      i.addEventListener("change", function () { fmt(i); draw(); });
      i.addEventListener("input", function () { if (i.dataset.k) { var keep = done; done = true; draw(); done = keep; } });  // the goal waits until the number is finished
    });
    $(el, "reset").onclick = reset;
    $(el, "salin").onclick = function () {
      var b = this, t = $(el, "kal").textContent;
      var say = function (x) { b.textContent = x; setTimeout(function () { b.textContent = "Salin kalimat"; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { say("Tersalin"); }, function () { say("Gagal menyalin"); });
      else say("Pilih teksnya lalu salin");
    };
    reset();
  });

  Ebook.widget("tiket", function (el) {
    prep(el);
    var OPT = '<option value="">pilih</option><option value="3">tinggi</option><option value="2">sedang</option><option value="1">rendah</option>';
    el.innerHTML = '<div class="w-title">Meja tiket Sinar Jaya</div><p class="w-note">Nilai dampak dan urgensi setiap tiket. Prioritasnya keluar dari matriks di atas.</p>' +
      TIKET.map(function (t, i) {
        return '<div class="wb-t"><small>' + t[0] + " · " + t[1] + "</small><div>" + t[2] + '</div><div class="w-row">' +
          '<label>Dampak <select data-d="' + i + '">' + OPT + "</select></label><label>Urgensi <select data-u=\"" + i + '">' + OPT + "</select></label>" +
          '<span class="prio" data-p="' + i + '" hidden></span></div><div class="wb-ket" data-k="' + i + '" hidden></div></div>';
      }).join("") + '<div class="w-row"><button type="button" class="w-btn" data-r="cek">Periksa</button><span data-r="info" role="status"></span></div>';
    function val(a, i) { return Number(el.querySelector("[data-" + a + '="' + i + '"]').value); }
    function show(i) {
      var d = val("d", i), u = val("u", i), s = el.querySelector('[data-p="' + i + '"]');
      s.hidden = !(d && u);
      el.querySelector('[data-k="' + i + '"]').hidden = true;
      if (d && u) { var p = prioritas(d, u); s.textContent = p; s.className = "prio " + p.toLowerCase(); }
    }
    TIKET.forEach(function (t, i) { ["d", "u"].forEach(function (a) { el.querySelector("[data-" + a + '="' + i + '"]').onchange = function () { show(i); }; }); });
    $(el, "cek").onclick = function () {
      var ok = 0, kosong = 0;
      TIKET.forEach(function (t, i) {
        var d = val("d", i), u = val("u", i), k = el.querySelector('[data-k="' + i + '"]');
        if (!d || !u) { kosong++; k.hidden = true; return; }
        var good = prioritas(d, u) === t[3];
        if (good) ok++;
        k.hidden = false; k.className = "wb-ket " + (good ? "w-ok" : "w-bad");
        k.textContent = good ? "Tepat. " + t[4] : "Belum tepat. Berapa banyak yang terkena, dan apakah kerugiannya bertambah sekarang juga?";
      });
      $(el, "info").textContent = kosong ? kosong + " tiket belum dinilai." : ok + " dari " + TIKET.length + " tiket tepat." + (ok === TIKET.length ? " Tangani yang Kritis lebih dulu." : "");
      if (ok === TIKET.length) Ebook.goal("tiket-ok");
    };
  });
})();
