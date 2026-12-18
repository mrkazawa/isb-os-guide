# -*- coding: utf-8 -*-
"""Check a chapter source: python tools/cek_materi.py materi/mg-05.md [...]"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ebook  # noqa: E402

ok = True
for p in sys.argv[1:]:
    wk = int(re.search(r"mg-(\d+)", p).group(1))
    src = open(p, encoding="utf-8").read()
    try:
        head, tujuan, secs, n = ebook.chapter(src, wk, "x")
    except AssertionError as e:
        print(p, "ERROR", e); ok = False; continue
    errs = []
    if 'class="hook"' not in head: errs.append("hook missing")
    if not tujuan: errs.append("<tujuan> missing")
    if re.search(r"(?m)^# ", src): errs.append("'# ' heading not allowed")
    if re.search(r"(?m)^(!!!|\?\?\?)", src) or "<details" in src: errs.append("admonition/details not allowed")
    if re.search(r"(?i)\bdaring\b", src): errs.append("mentions daring")
    titles = [t for t, _, _ in secs]
    for need in ("Rangkuman", "Istilah penting", "Bacaan"):
        if need not in titles: errs.append(f"section '{need}' missing")
    for m in re.finditer(r'<div class="misi" ([^>]*)>(.*?)\n</div>', ebook.render(src, "x", "x")[0], re.S):
        if "data-goal" not in m.group(1) and 'class="petunjuk"' not in m.group(2):
            errs.append("mission without petunjuk: " + re.sub(r"\s+", " ", m.group(2))[:60])
    back = ("Rangkuman", "Istilah penting", "Bacaan")
    theory = [(t, ebook.words(b), k) for t, b, k in secs if t not in back and not t.startswith(ebook.OPSI)]
    extra = [(t, ebook.words(b), k) for t, b, k in secs if t.startswith(ebook.OPSI)]
    if any(t.startswith("Pendalaman") and not t.startswith(ebook.OPSI) for t in titles): errs.append("write '## Pendalaman: Judul'")
    if [t in back or t.startswith(ebook.OPSI) for t in titles] != sorted(t in back or t.startswith(ebook.OPSI) for t in titles):
        errs.append("Pendalaman sections must come after the theory")
    if src[src.find("## Bacaan"):].count("**Wajib") > 1: errs.append("more than one required reading")
    # pictures: one scene illustration per chapter, at least one figure in every theory subsection, files must exist
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    figs = ebook.FIG.findall(src)
    if not any(k == "ilustrasi" for k, _, _ in figs): errs.append("no [[ilustrasi ...]] (scene illustration)")
    for k, fn, cap in figs:
        if not os.path.exists(os.path.join(root, "docs", "assets", "img", f"mg{wk:02d}", fn)):
            errs.append(f"image file missing: docs/assets/img/mg{wk:02d}/{fn}")
        if k == "gambar" and not cap.strip(): errs.append(f"figure without caption: {fn}")
    for t, b, _ in secs:
        if t not in back and not t.startswith(ebook.OPSI) and 'class="gbr"' not in b:
            errs.append(f"subsection without [[gambar]]: {t}")
    total = sum(w for _, w, _ in theory)
    print(f"{p}: {'OK' if not errs else 'PROBLEMS'} · {len(theory)} subbab teori · {total} kata teori · {n} misi")
    for t, w, k in theory:
        print(f"   {w:5d} kata  {k:2d} misi  {t}")
    for t, w, k in extra:
        print(f"   {w:5d} kata  {k:2d} misi  (opsional) {t}")
    print(f"   gambar: {sum(1 for k, _, _ in figs if k == 'gambar')}, ilustrasi: {sum(1 for k, _, _ in figs if k == 'ilustrasi')}")
    for e in errs:
        print("   !", e)
    ok = ok and not errs
sys.exit(0 if ok else 1)
