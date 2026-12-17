/* Ebook core: missions (misi), progress, completion codes, widget registry.
 *
 * Mission markup (written in materi/*.md, answers hashed at build time by tools/gen_site.py):
 *   <div class="misi" data-id="mg06-1" data-h="123,456" data-dec="1" markdown="1"> question </div>   number/text answer
 *   <div class="misi" data-id="mg06-2" data-h="..." data-pilihan="FCFS|SJF|RR" markdown="1"> ... </div>   choice
 *   <div class="misi" data-id="mg06-3" data-goal="race-lost" markdown="1"> ... </div>   done when a widget reports the goal
 *   A child <div class="petunjuk"> is shown after the first wrong answer.
 * Widgets: <div class="w" data-widget="scheduler" ...></div>; a widget file calls Ebook.widget(name, mount).
 * Widgets report achievements with Ebook.goal("race-lost").
 * The completion code is a deterrent, not security: tools/kode.py recomputes it for the lecturer. */
(function () {
  "use strict";
  var SALT = "ISB-SO-2026-2";
  var KEY = "isb-os-ebook";

  function fnv(s) {
    var b = new TextEncoder().encode(s), h = 0x811c9dc5;
    for (var i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }
  function norm(s) { return String(s).trim().toLowerCase().replace(/\s+/g, " ").replace(/,/g, "."); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* private mode */ } }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  var widgets = {}, goals = {}, started = false;

  var Ebook = {
    fnv: fnv, norm: norm,
    isDone: function (id) { return !!load()[id]; },
    done: function (id) {
      var s = load(); if (s[id]) return; s[id] = Date.now(); save(s);
      refresh();
    },
    widget: function (name, mount) {
      widgets[name] = mount;
      if (started) mountWidgets(name);
    },
    goal: function (name) {
      goals[name] = true;
      document.querySelectorAll('.misi[data-goal="' + name + '"]').forEach(function (m) { Ebook.done(m.dataset.id); });
    },
    code: function (nim, week) {
      return fnv(String(nim).trim() + "|" + week + "|" + SALT).toString(36).toUpperCase().padStart(7, "0").slice(-6);
    }
  };
  window.Ebook = Ebook;

  function mountWidgets(only) {
    document.querySelectorAll(".w[data-widget]").forEach(function (w) {
      var name = w.dataset.widget;
      if (only && name !== only) return;
      if (w.dataset.mounted || !widgets[name]) return;
      w.dataset.mounted = "1";
      try { widgets[name](w); }
      catch (e) { w.innerHTML = '<p class="w-err">Simulator gagal dimuat: ' + e.message + "</p>"; console.error(e); }
    });
  }

  function check(m, value) {
    var hs = (m.dataset.h || "").split(",").filter(Boolean).map(Number);
    var v = norm(value);
    if (m.dataset.dec !== undefined) {
      // Indonesian numbers: "7,5" = 7.5 and "1.005.000" = 1005000 (dots as thousands separators).
      var raw = String(value).replace(/[^0-9.,\-]/g, "");
      if (raw.indexOf(",") >= 0) raw = raw.replace(/\./g, "").replace(",", ".");
      else if ((raw.match(/\./g) || []).length > 1 || /^\d{1,3}(\.\d{3})+$/.test(raw)) raw = raw.replace(/\./g, "");
      var x = parseFloat(raw);
      if (isNaN(x)) return false;
      v = x.toFixed(parseInt(m.dataset.dec, 10));
    }
    return hs.indexOf(fnv(v)) >= 0;
  }

  function buildMission(m) {
    if (m.dataset.built) return; m.dataset.built = "1";
    var hint = m.querySelector(".petunjuk");
    var box = el("div", "misi-jawab");
    var fb = el("div", "misi-umpan");
    var tries = 0;
    function wrong() {
      tries++;
      fb.className = "misi-umpan salah";
      fb.textContent = tries === 1 ? "Belum tepat. Baca petunjuk di bawah, lalu coba lagi." : "Belum tepat (percobaan " + tries + "). Ulangi langkahnya di simulator.";
      if (hint) hint.classList.add("tampil");
    }
    if (m.dataset.goal) {
      box.appendChild(el("span", "misi-goal", "Selesaikan di simulator di atas. Status akan berubah otomatis."));
    } else if (m.dataset.pilihan) {
      var name = "p-" + m.dataset.id;
      m.dataset.pilihan.split("|").forEach(function (p) {
        var lab = el("label", "misi-pil");
        var r = el("input"); r.type = "radio"; r.name = name; r.value = p;
        lab.appendChild(r); lab.appendChild(document.createTextNode(" " + p));
        box.appendChild(lab);
      });
      var b = el("button", "w-btn", "Periksa"); b.type = "button";
      b.onclick = function () {
        var c = m.querySelector('input[name="' + name + '"]:checked');
        if (!c) { fb.className = "misi-umpan"; fb.textContent = "Pilih satu jawaban dulu."; return; }
        if (check(m, c.value)) Ebook.done(m.dataset.id); else wrong();
      };
      box.appendChild(b);
    } else {
      var inp = el("input", "w-in"); inp.type = "text"; inp.placeholder = m.dataset.dec !== undefined ? "angka" : "jawaban";
      inp.setAttribute("aria-label", "Jawaban");
      var b2 = el("button", "w-btn", "Periksa"); b2.type = "button";
      var go = function () { if (!inp.value.trim()) return; if (check(m, inp.value)) Ebook.done(m.dataset.id); else wrong(); };
      b2.onclick = go; inp.onkeydown = function (e) { if (e.key === "Enter") go(); };
      box.appendChild(inp); box.appendChild(b2);
    }
    if (hint) m.insertBefore(box, hint); else m.appendChild(box);
    m.insertBefore(fb, box.nextSibling);
    m.insertBefore(el("div", "misi-status"), m.firstChild);
  }

  function refresh() {
    var ms = Array.prototype.slice.call(document.querySelectorAll(".misi"));
    var open = true, n = 0;
    ms.forEach(function (m, i) {
      var d = Ebook.isDone(m.dataset.id);
      if (d) n++;
      m.classList.toggle("selesai", d);
      m.classList.toggle("terkunci", !d && !open);
      var st = m.querySelector(".misi-status");
      if (st) st.textContent = d ? "Selesai" : (open ? "Misi " + (i + 1) : "Terkunci: selesaikan misi sebelumnya");
      m.querySelectorAll("input,button").forEach(function (x) { x.disabled = d || !open; });
      if (d) { var fb = m.querySelector(".misi-umpan"); if (fb) { fb.className = "misi-umpan benar"; fb.textContent = "Benar."; } }
      if (!d) open = false;
    });
    document.querySelectorAll(".progres").forEach(function (p) {
      var t = ms.length;
      p.innerHTML = '<div class="progres-bar"><span style="width:' + (t ? n / t * 100 : 0) + '%"></span></div>' +
        '<div class="progres-teks">' + n + " dari " + t + " misi selesai</div>";
    });
    document.querySelectorAll(".kode-selesai").forEach(function (k) { buildCode(k, n === ms.length && ms.length > 0); });
    // per-subsection progress in the <summary> of each collapsible subsection
    document.querySelectorAll("details.sub").forEach(function (d) {
      var sp = d.querySelector(":scope > summary .sub-progres");
      if (!sp) return;
      var mm = d.querySelectorAll(".misi"), c = 0;
      mm.forEach(function (x) { if (Ebook.isDone(x.dataset.id)) c++; });
      sp.textContent = c + "/" + mm.length + " misi";
      sp.classList.toggle("penuh", mm.length > 0 && c === mm.length);
    });
    document.querySelectorAll(".bab-daftar [data-bab]").forEach(function (li) {
      var s = load(), pre = li.dataset.bab + "-", c = 0;
      Object.keys(s).forEach(function (key) { if (key.indexOf(pre) === 0) c++; });
      var t = parseInt(li.dataset.total || "0", 10);
      var sp = li.querySelector(".bab-progres");
      if (sp) { sp.textContent = t ? c + "/" + t : ""; sp.classList.toggle("penuh", t > 0 && c >= t); }
    });
  }

  function buildCode(k, unlocked) {
    var week = k.dataset.week;
    if (!k.dataset.built) {
      k.dataset.built = "1";
      k.innerHTML = '<p><strong>Kode selesai minggu ' + week + '.</strong> <span class="ks-info"></span></p>' +
        '<div class="misi-jawab"><input class="w-in" type="text" inputmode="numeric" placeholder="NIM Anda" aria-label="NIM">' +
        '<button class="w-btn" type="button">Buat kode</button></div><p class="ks-hasil"></p>';
      var inp = k.querySelector("input"), out = k.querySelector(".ks-hasil");
      k.querySelector("button").onclick = function () {
        var nim = inp.value.trim();
        if (!/^\d{6,14}$/.test(nim)) { out.textContent = "Tulis NIM Anda (angka saja)."; return; }
        out.innerHTML = 'Kode Anda: <code class="ks-kode">' + Ebook.code(nim, week) + "</code> · Masukkan kode ini di e-Learn sebelum kelas dimulai.";
      };
    }
    k.classList.toggle("terkunci", !unlocked);
    k.querySelector(".ks-info").textContent = unlocked ? "Semua misi selesai. Tulis NIM untuk membuat kode." : "Terbuka setelah semua misi di halaman ini selesai.";
    k.querySelectorAll("input,button").forEach(function (x) { x.disabled = !unlocked; });
  }

  function openTarget() {
    // open the collapsible subsection that holds the linked element
    var id = decodeURIComponent((location.hash || "").slice(1));
    var t = id && document.getElementById(id);
    for (var e = t; e; e = e.parentElement) if (e.tagName === "DETAILS") e.open = true;
    if (t) t.scrollIntoView();
  }
  window.addEventListener("hashchange", openTarget);

  function start() {
    started = true;
    openTarget();
    document.querySelectorAll(".misi").forEach(buildMission);
    mountWidgets();
    refresh();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
