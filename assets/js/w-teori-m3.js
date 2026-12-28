/* Modul 3, simulator teori tambahan.
 * Widget: backup (strategi backup full/inkremental/diferensial, lokasi salinan, RPO dan RTO).
 * Pure functions at the top (exported for node tests); DOM code runs only when window.Ebook exists.
 * Goals: bk-lost (backup ikut hilang), bk-321 (bencana di lokasi tetap bisa dipulihkan), bk-compare (3 strategi, kejadian sama). */
(function () {
  "use strict";

  /* ================================================================ pure logic */
  var BK = { full: 100, change: 5, local: 50, cloud: 25, perSet: 15, at: 23 };
  var DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  var STRAT = [
    ["full", "Full setiap malam"],
    ["inc", "Full Minggu + inkremental harian"],
    ["diff", "Full Minggu + diferensial harian"]
  ];
  var LOC = [
    ["same", "Disk yang sama dengan data"],
    ["ext", "Disk eksternal di toko"],
    ["cloud", "Disk eksternal + cloud (3-2-1)"]
  ];
  var EVT = [
    ["disk", "Disk server rusak"],
    ["site", "Bencana di toko (kebakaran, banjir, ransomware)"]
  ];

  /* Backup taken at 23.00 on day i (0 = Senin ... 6 = Minggu; -1 = Minggu lalu). */
  function bkType(strat, i) {
    if (strat === "full" || i === -1 || i === 6) return "F";
    return strat === "inc" ? "I" : "D";
  }
  function bkSize(strat, i) {
    var t = bkType(strat, i);
    if (t === "F") return BK.full;
    if (t === "I") return BK.change;
    return BK.change * (i + 1);          // diferensial: semua perubahan sejak full hari Minggu lalu
  }
  /* Space for one week of backups: Minggu lalu (full) + Senin..Sabtu. */
  function bkWeekly(strat) {
    var s = 0;
    for (var i = -1; i <= 5; i++) s += bkSize(strat, i);
    return s;
  }
  function bkChain(strat, last) {
    if (strat === "full") return [last];
    if (strat === "diff") return last === -1 ? [-1] : [-1, last];
    var c = [];
    for (var i = -1; i <= last; i++) c.push(i);
    return c;
  }
  /* p: {strat, loc, evt, day 0..6, hour 0..22, rpo jam, rto jam} */
  function bkRestore(p) {
    var last = p.day - 1;
    var r = { last: last, lostHours: p.hour + 24 - BK.at, chain: bkChain(p.strat, last), weekly: bkWeekly(p.strat) };
    r.ok = !(p.loc === "same" || (p.loc === "ext" && p.evt === "site"));
    r.why = p.loc === "same" ? "Backup ada di disk yang sama, jadi ikut hilang bersama data." :
      (!r.ok ? "Disk eksternal ada di toko yang sama, jadi ikut hilang atau ikut terenkripsi." :
        (p.evt === "site" ? "Toko tidak bisa dipakai, jadi data diunduh dari salinan cloud." : "Data dipulihkan dari disk eksternal di toko."));
    r.source = !r.ok ? null : (p.evt === "site" ? "cloud" : "ext");
    r.speed = r.source === "cloud" ? BK.cloud : BK.local;
    r.gb = r.chain.reduce(function (s, i) { return s + bkSize(p.strat, i); }, 0);
    r.readMin = Math.round(r.gb / r.speed * 60);
    r.minutes = r.readMin + BK.perSet * r.chain.length;
    r.rpoOk = r.ok && r.lostHours <= p.rpo;
    r.rtoOk = r.ok && r.minutes <= p.rto * 60;
    return r;
  }
  function dayName(i) { return i === -1 ? "Minggu lalu" : DAYS[i]; }
  function jamMenit(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return (h ? h + " jam" : "") + (h && m ? " " : "") + (m || !h ? m + " menit" : "");
  }
  function hh(h) { return (h < 10 ? "0" : "") + h + ".00"; }

  var api = { BK: BK, DAYS: DAYS, bkType: bkType, bkSize: bkSize, bkWeekly: bkWeekly, bkChain: bkChain,
    bkRestore: bkRestore, jamMenit: jamMenit };
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  /* ================================================================ DOM */
  if (typeof window === "undefined" || !window.Ebook) return;
  var Ebook = window.Ebook;

  function reduced() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function $(root, r) { return root.querySelector('[data-r="' + r + '"]'); }
  function opts(list, sel) {
    return list.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === sel ? " selected" : "") + ">" + o[1] + "</option>"; }).join("");
  }

  var CSS = [
    ".t3 .t3-svg text{fill:var(--w-ink);font-size:12px}",
    ".t3 .t3-svg text.t3-mut{fill:var(--w-ink2);font-size:11px}",
    ".t3 .t3-svg text.t3-in{fill:#fff;font-weight:700;font-size:12px}",
    ".t3 .t3-svg text.t3-badt{fill:var(--w-bad);font-weight:700}",
    ".t3 .t3-day{fill:var(--md-default-bg-color);stroke:var(--w-line);stroke-width:1}",
    ".t3 .t3-lost{fill:var(--w-bad-bg);stroke:none;transition:x .35s,width .35s}",
    ".t3 .t3-ev{stroke:var(--w-bad);stroke-width:2.5;transition:transform .35s}",
    ".t3 .t3-bk rect{stroke-width:1.5;transition:fill .3s,opacity .3s}",
    ".t3 .t3-bk.F rect{fill:var(--cpl3-viz);stroke:var(--cpl3-viz)}",
    ".t3 .t3-bk.I rect{fill:var(--cpl2-viz);stroke:var(--cpl2-viz)}",
    ".t3 .t3-bk.D rect{fill:var(--task-viz);stroke:var(--task-viz)}",
    ".t3 .t3-bk.off{opacity:.35}",
    ".t3 .t3-bk.use rect{stroke:var(--w-ink);stroke-width:2.5}",
    ".t3 .t3-bk.gone rect{fill:var(--w-bad-bg);stroke:var(--w-bad);stroke-dasharray:3 2}",
    ".t3 .t3-bk.gone text.t3-in{fill:var(--w-bad)}",
    ".t3 .t3-inp{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.3rem .6rem;align-items:center}",
    ".t3 .t3-inp select,.t3 .t3-inp input{width:100%;box-sizing:border-box}",
    ".t3 .t3-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(9rem,1fr));gap:.5rem;margin:.5rem 0}",
    ".t3 .t3-kpi div{border:1px solid var(--w-line);border-radius:.45rem;padding:.35rem .55rem;background:var(--md-default-bg-color)}",
    ".t3 .t3-kpi b{display:block;font-size:.95rem;font-variant-numeric:tabular-nums}",
    ".t3 .t3-kpi b.bad{color:var(--w-bad)}",
    ".t3 .t3-kpi b.ok{color:var(--w-ok)}",
    ".t3 .t3-leg span{display:inline-block;width:.8rem;height:.8rem;border-radius:.15rem;vertical-align:-.1rem;margin:0 .25rem 0 .6rem}",
    ".t3 .t3-pop{animation:t3pop .35s ease-out}",
    "@keyframes t3pop{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}",
    "@media (prefers-reduced-motion: reduce){.t3 *{transition:none!important;animation:none!important}}"
  ].join("\n");
  function prep(el) {
    if (!document.getElementById("t3-css")) {
      var s = document.createElement("style"); s.id = "t3-css"; s.textContent = CSS; document.head.appendChild(s);
    }
    el.classList.add("t3");
  }

  /* ================================================================ backup */
  Ebook.widget("backup", function (el) {
    prep(el);
    var p = { strat: "inc", loc: "ext", evt: "disk", day: 3, hour: 15, rpo: 24, rto: 4 };
    var seen = {}, goals = {};
    var hours = [];
    for (var h = 0; h <= 22; h++) hours.push([String(h), hh(h)]);
    el.innerHTML =
      '<div class="w-title">Strategi backup: apa yang masih bisa dipulihkan?</div>' +
      '<p class="w-note">Asumsi: data ' + BK.full + ' GB, berubah ' + BK.change + ' GB per hari, backup otomatis pukul 23.00. ' +
      'Membaca dari disk eksternal ' + BK.local + ' GB/jam, mengunduh dari cloud ' + BK.cloud + ' GB/jam, ditambah ' + BK.perSet +
      ' menit per set backup (mencari, memeriksa, menjalankan).</p>' +
      '<div class="w-grid2"><div class="w-panel"><strong>Rencana backup</strong><div class="t3-inp">' +
      '<label for="t3s">Strategi</label><select id="t3s" data-r="strat">' + opts(STRAT, p.strat) + '</select>' +
      '<label for="t3l">Lokasi salinan</label><select id="t3l" data-r="loc">' + opts(LOC, p.loc) + '</select>' +
      '<label for="t3o">Target RPO (jam)</label><input id="t3o" type="number" min="1" max="168" step="1" value="' + p.rpo + '" data-r="rpo">' +
      '<label for="t3t">Target RTO (jam)</label><input id="t3t" type="number" min="1" max="72" step="1" value="' + p.rto + '" data-r="rto">' +
      '</div></div><div class="w-panel"><strong>Kejadian</strong><div class="t3-inp">' +
      '<label for="t3e">Jenis</label><select id="t3e" data-r="evt">' + opts(EVT, p.evt) + '</select>' +
      '<label for="t3d">Hari</label><select id="t3d" data-r="day">' + opts(DAYS.map(function (d, i) { return [String(i), d]; }), String(p.day)) + '</select>' +
      '<label for="t3h">Pukul</label><select id="t3h" data-r="hour">' + opts(hours, String(p.hour)) + '</select>' +
      '</div></div></div>' +
      '<div data-r="svg"></div>' +
      '<p class="w-note t3-leg">Kotak:<span style="background:var(--cpl3-viz)"></span>F = full' +
      '<span style="background:var(--cpl2-viz)"></span>I = inkremental<span style="background:var(--task-viz)"></span>D = diferensial. ' +
      'Angka di bawah kotak = ukuran (GB). Garis tebal = set yang dipakai untuk pemulihan. Area merah = data yang hilang.</p>' +
      '<div class="t3-kpi" data-r="kpi"></div>' +
      '<div class="w-panel"><strong>Hitungan</strong><div data-r="calc"></div></div>' +
      '<p data-r="verdict"></p>';

    var W = 700, L = 74, T = 22, CW = (W - L - 8) / 7, BH = 64;
    function xAt(day, hour) { return L + day * CW + hour / 24 * CW; }
    function svg(r) {
      var s = '<svg class="t3-svg" viewBox="0 0 ' + W + ' 128" role="img" aria-label="Garis waktu satu minggu: backup, kejadian, dan data yang hilang">';
      // Minggu lalu
      s += '<text x="' + (L - 36) + '" y="' + (T - 8) + '" text-anchor="middle" class="t3-mut">Minggu lalu</text>';
      for (var d = 0; d < 7; d++) {
        s += '<rect class="t3-day" x="' + (L + d * CW) + '" y="' + T + '" width="' + CW + '" height="' + BH + '"/>';
        s += '<text x="' + (L + d * CW + CW / 2) + '" y="' + (T - 8) + '" text-anchor="middle">' + DAYS[d] + "</text>";
      }
      // data hilang: dari backup terakhir sampai kejadian
      var x0 = r.last === -1 ? L : xAt(r.last, BK.at), x1 = xAt(p.day, p.hour);
      s += '<rect class="t3-lost" x="' + x0.toFixed(1) + '" y="' + T + '" width="' + Math.max(0, x1 - x0).toFixed(1) + '" height="' + BH + '"/>';
      // backups
      var used = {};
      r.chain.forEach(function (i) { used[i] = true; });
      for (var i = -1; i < 7; i++) {
        var t = bkType(p.strat, i), cx = i === -1 ? L - 36 : xAt(i, BK.at);
        var future = i >= p.day;   // dibuat setelah kejadian
        var cls = "t3-bk " + t + (future ? " off" : "") + (used[i] ? (r.ok ? " use" : " use gone") : "");
        s += '<g class="' + cls + '"><rect x="' + (cx - 11) + '" y="' + (T + 14) + '" width="22" height="22" rx="4"/>' +
          '<text class="t3-in" x="' + cx + '" y="' + (T + 30) + '" text-anchor="middle">' + t + "</text>" +
          '<text class="t3-mut" x="' + cx + '" y="' + (T + 54) + '" text-anchor="middle">' + bkSize(p.strat, i) + "</text></g>";
      }
      s += '<line class="t3-ev" x1="' + x1.toFixed(1) + '" x2="' + x1.toFixed(1) + '" y1="' + (T - 2) + '" y2="' + (T + BH + 8) + '"/>';
      var anchor = p.day >= 5 ? "end" : "start";
      s += '<text class="t3-badt" x="' + (x1 + (anchor === "end" ? -4 : 4)).toFixed(1) + '" y="' + (T + BH + 22) + '" text-anchor="' + anchor + '">Kejadian: ' +
        DAYS[p.day] + " " + hh(p.hour) + "</text>";
      return s + "</svg>";
    }
    function update(fromUser) {
      var r = bkRestore(p);
      $(el, "svg").innerHTML = svg(r);
      var chainTxt = r.chain.map(function (i) { return bkType(p.strat, i) + " " + dayName(i); }).join(" + ");
      var k = "<div>Backup terakhir<b>" + dayName(r.last) + " 23.00</b></div>" +
        "<div>Data hilang (RPO nyata)<b class=\"" + (r.lostHours <= p.rpo ? "ok" : "bad") + "\">" + r.lostHours + " jam</b></div>" +
        "<div>Ruang backup 1 minggu<b>" + r.weekly + " GB</b></div>";
      if (r.ok) {
        k += "<div>Set yang dipulihkan<b>" + r.chain.length + "</b></div>" +
          "<div>Data yang dibaca<b>" + r.gb + " GB</b></div>" +
          "<div>Waktu pulih (RTO nyata)<b class=\"" + (r.rtoOk ? "ok" : "bad") + "\">" + jamMenit(r.minutes) + "</b></div>";
      } else {
        k += "<div>Set yang dipulihkan<b class=\"bad\">0</b></div><div>Data yang dibaca<b class=\"bad\">-</b></div>" +
          "<div>Waktu pulih<b class=\"bad\">tidak bisa</b></div>";
      }
      $(el, "kpi").innerHTML = k;
      var c = "<p>Data hilang = dari " + dayName(r.last) + " 23.00 sampai " + DAYS[p.day] + " " + hh(p.hour) + " = <b>" + r.lostHours + " jam</b> transaksi.</p>";
      if (r.ok) {
        c += "<p>Set yang dipakai: " + chainTxt + ".</p>" +
          "<p>Waktu pulih = " + r.gb + " GB ÷ " + r.speed + " GB/jam (" + (r.source === "cloud" ? "unduh dari cloud" : "disk eksternal") + ") = " + r.readMin +
          " menit, + " + r.chain.length + " set × " + BK.perSet + " menit = <b>" + r.minutes + " menit (" + jamMenit(r.minutes) + ")</b>.</p>";
      } else {
        c += "<p>" + r.why + "</p>";
      }
      var calc = $(el, "calc");
      calc.innerHTML = c;
      if (fromUser && !reduced()) { calc.classList.remove("t3-pop"); void calc.offsetWidth; calc.classList.add("t3-pop"); }
      var v = $(el, "verdict");
      if (!r.ok) { v.className = "w-bad"; v.textContent = "Tidak bisa dipulihkan. " + r.why + " Semua data usaha hilang."; }
      else if (r.rpoOk && r.rtoOk) { v.className = "w-ok"; v.textContent = "Bisa dipulihkan dan memenuhi target RPO " + p.rpo + " jam serta RTO " + p.rto + " jam. " + r.why; }
      else {
        v.className = "w-warn";
        v.textContent = "Bisa dipulihkan, tetapi " + [!r.rpoOk ? "data yang hilang melebihi target RPO" : "", !r.rtoOk ? "waktu pulih melebihi target RTO" : ""].filter(Boolean).join(" dan ") +
          ". " + r.why;
      }
      if (!fromUser) return;
      if (!r.ok && !goals.lost) { goals.lost = true; Ebook.goal("bk-lost"); }
      if (r.ok && p.evt === "site" && !goals.s321) { goals.s321 = true; Ebook.goal("bk-321"); }
    }
    function track() {
      var r = bkRestore(p);
      if (!r.ok) return;
      var key = [p.loc, p.evt, p.day, p.hour].join("|");
      seen[key] = seen[key] || {};
      seen[key][p.strat] = true;
      if (!goals.cmp && Object.keys(seen[key]).length === 3) { goals.cmp = true; Ebook.goal("bk-compare"); }
    }
    el.addEventListener("change", function (e) {
      var t = e.target, k = t.dataset ? t.dataset.r : null;
      if (!k) return;
      if (k === "rpo" || k === "rto") {
        var v = parseInt(t.value, 10);
        if (isNaN(v)) return;
        v = Math.min(parseInt(t.max, 10), Math.max(1, v)); t.value = v; p[k] = v;
      } else if (k === "day" || k === "hour") p[k] = parseInt(t.value, 10);
      else p[k] = t.value;
      track();
      update(true);
    });
    track();
    update(false);
  });
})();
