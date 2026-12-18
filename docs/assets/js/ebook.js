/* Ebook core: missions (misi), progress, completion codes, widget registry.
 *
 * Mission markup (written in materi/*.md, answers hashed at build time by tools/gen_site.py):
 *   <div class="misi" data-id="mg06-1" data-h="123,456" data-dec="1" markdown="1"> question </div>   number/text answer
 *   <div class="misi" data-id="mg06-2" data-h="..." data-pilihan="FCFS|SJF|RR" markdown="1"> ... </div>   choice
 *   <div class="misi" data-id="mg06-3" data-goal="race-lost" markdown="1"> ... </div>   done when a widget reports the goal
 *   A child <div class="petunjuk"> is shown after the first wrong answer.
 *   class="misi opsi": optional practice in a "Pendalaman" section; never locked, not counted for progress or the code.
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
    var ms = Array.prototype.slice.call(document.querySelectorAll(".misi:not(.opsi)"));
    var open = true, n = 0;
    document.querySelectorAll(".misi.opsi").forEach(function (m) {
      var d = Ebook.isDone(m.dataset.id), fb = m.querySelector(".misi-umpan");
      m.classList.toggle("selesai", d);
      m.querySelectorAll("input,button").forEach(function (x) { x.disabled = d; });
      if (d && fb) { fb.className = "misi-umpan benar"; fb.textContent = "Benar."; }
    });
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
        '<div class="progres-teks">' + n + " dari " + t + " soal kuis selesai</div>";
    });
    document.querySelectorAll(".kode-selesai").forEach(function (k) { buildCode(k, n === ms.length && ms.length > 0); });
    refreshQuizzes();
    // per-subsection progress in the <summary> of each collapsible subsection
    document.querySelectorAll("details.sub").forEach(function (d) {
      var sp = d.querySelector(":scope > summary .sub-progres");
      if (!sp) return;
      var mm = Array.prototype.slice.call(d.querySelectorAll(".misi")), c = 0;
      quizzes.forEach(function (q) { if (d.contains(q.card)) mm = mm.concat(q.group); });  // missions live in the quiz dialogs
      mm.forEach(function (x) { if (Ebook.isDone(x.dataset.id)) c++; });
      sp.textContent = c + "/" + mm.length + " soal";
      sp.classList.toggle("penuh", mm.length > 0 && c === mm.length);
    });
    document.querySelectorAll(".bab-daftar [data-bab]").forEach(function (li) {
      var s = load(), pre = li.dataset.bab + "-", c = 0;
      Object.keys(s).forEach(function (key) { if (key.indexOf(pre) === 0 && /^\d+$/.test(key.slice(pre.length))) c++; });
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
    k.querySelector(".ks-info").textContent = unlocked ? "Semua kuis selesai. Tulis NIM untuk membuat kode." : "Terbuka setelah semua kuis di halaman ini selesai.";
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

  /* ---- quizzes in a pop-up: adjacent missions form one quiz card; the questions open in a <dialog>,
     one question at a time, so the chapter page stays short. */
  var quizzes = [];

  function buildQuizzes() {
    var seen = new Set(), k = 0;
    document.querySelectorAll(".misi").forEach(function (first) {
      if (seen.has(first)) return;
      var group = [first], n = first.nextElementSibling;
      while (n && n.classList.contains("misi")) { group.push(n); n = n.nextElementSibling; }
      group.forEach(function (m) { seen.add(m); });
      k++;
      var sub = first.closest("details.sub"), no = sub && sub.querySelector(":scope > summary .sub-no");
      var title = first.classList.contains("opsi") ? "Latihan opsional" : "Kuis" + (no ? " " + no.textContent.trim() : "");
      var card = el("div", "kuis");
      card.innerHTML = '<span class="kuis-ikon" aria-hidden="true"></span>' +
        '<span class="kuis-teks"><b>' + title + "</b> · " + group.length + " soal<br><span class=\"kuis-status\"></span></span>";
      var btn = el("button", "w-btn", "Kerjakan"); btn.type = "button";
      card.appendChild(btn);
      first.parentNode.insertBefore(card, first);

      var dlg = el("dialog", "kuis-dialog");
      dlg.setAttribute("aria-label", title);
      var inner = el("div", "md-typeset kuis-isi");
      inner.innerHTML = '<div class="kuis-kepala"><b>' + title + '</b><span class="kuis-titik"></span>' +
        '<button type="button" class="kuis-tutup" aria-label="Tutup">×</button></div><div class="kuis-soal"></div>' +
        '<div class="kuis-kaki"><button type="button" class="w-btn sek kuis-prev">Sebelumnya</button>' +
        '<button type="button" class="w-btn kuis-next">Berikutnya</button></div>';
      var body = inner.querySelector(".kuis-soal");
      group.forEach(function (m) { body.appendChild(m); });
      dlg.appendChild(inner);
      document.body.appendChild(dlg);

      var q = { card: card, btn: btn, dlg: dlg, group: group, idx: 0 };
      quizzes.push(q);
      btn.onclick = function () {
        q.idx = firstOpen(q);
        showQ(q);
        dlg.showModal();
      };
      inner.querySelector(".kuis-tutup").onclick = function () { dlg.close(); };
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });  // click on backdrop
      inner.querySelector(".kuis-prev").onclick = function () { if (q.idx > 0) { q.idx--; showQ(q); } };
      inner.querySelector(".kuis-next").onclick = function () {
        if (q.idx < group.length - 1) { q.idx++; showQ(q); } else dlg.close();
      };
    });
  }

  function firstOpen(q) {
    for (var i = 0; i < q.group.length; i++) if (!Ebook.isDone(q.group[i].dataset.id)) return i;
    return 0;
  }

  function showQ(q) {
    q.group.forEach(function (m, i) { m.hidden = i !== q.idx; });
    var m = q.group[q.idx], d = Ebook.isDone(m.dataset.id);
    var dots = q.dlg.querySelector(".kuis-titik");
    dots.innerHTML = q.group.map(function (x, i) {
      var c = Ebook.isDone(x.dataset.id) ? "ok" : (x.classList.contains("terkunci") ? "kunci" : "buka");
      return '<span class="t ' + c + (i === q.idx ? " kini" : "") + '" title="Soal ' + (i + 1) + '"></span>';
    }).join("");
    var prev = q.dlg.querySelector(".kuis-prev"), next = q.dlg.querySelector(".kuis-next");
    prev.disabled = q.idx === 0;
    var last = q.idx === q.group.length - 1;
    if (m.dataset.goal && !d) { next.textContent = "Tutup, kerjakan di simulator"; next.disabled = false; }
    else { next.textContent = last ? "Tutup" : "Berikutnya"; next.disabled = !d && !last ? true : false; }
    if (m.dataset.goal && !d) next.onclick = function () { q.dlg.close(); };
    else next.onclick = function () { if (!last) { q.idx++; showQ(q); } else q.dlg.close(); };
    var st = m.querySelector(".misi-status");
    if (st) st.textContent = (d ? "Benar · " : "") + "Soal " + (q.idx + 1) + " dari " + q.group.length;
    var inp = m.querySelector("input.w-in:not(:disabled)");
    if (inp && q.dlg.open) setTimeout(function () { inp.focus(); }, 30);
  }

  function refreshQuizzes() {
    quizzes.forEach(function (q) {
      var done = q.group.filter(function (m) { return Ebook.isDone(m.dataset.id); }).length;
      var locked = q.group[0].classList.contains("terkunci");
      var waitGoal = q.group.some(function (m) { return m.dataset.goal && !Ebook.isDone(m.dataset.id) && !m.classList.contains("terkunci"); });
      q.card.classList.toggle("selesai", done === q.group.length);
      q.card.classList.toggle("terkunci", locked);
      q.card.querySelector(".kuis-status").textContent = done === q.group.length ? "Selesai" :
        locked ? "Terkunci: selesaikan kuis sebelumnya dulu" :
        done + " dari " + q.group.length + " soal benar" + (waitGoal ? " · ada soal yang dikerjakan di simulator" : "");
      q.btn.disabled = locked;
      q.btn.textContent = done === q.group.length ? "Lihat lagi" : done ? "Lanjutkan" : "Kerjakan";
      if (q.dlg.open) showQ(q);
    });
  }

  function start() {
    started = true;
    openTarget();
    document.querySelectorAll(".misi").forEach(buildMission);
    buildQuizzes();
    mountWidgets();
    refresh();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
