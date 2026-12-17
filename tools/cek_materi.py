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
    theory = [(t, ebook.words(b), k) for t, b, k in secs if t not in ("Rangkuman", "Istilah penting", "Bacaan")]
    total = sum(w for _, w, _ in theory)
    print(f"{p}: {'OK' if not errs else 'PROBLEMS'} · {len(theory)} subbab teori · {total} kata teori · {n} misi")
    for t, w, k in theory:
        print(f"   {w:5d} kata  {k:2d} misi  {t}")
    for e in errs:
        print("   !", e)
    ok = ok and not errs
sys.exit(0 if ok else 1)
