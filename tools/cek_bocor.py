# -*- coding: utf-8 -*-
"""Find quiz answers printed in the chapter text (outside the quiz itself).

python tools/cek_bocor.py materi/mg-06.md [...]
For every numeric quiz answer (dec=...) it lists where the same number appears in prose, tables or figure
captions of the chapter, in Indonesian notation (5,2 / 1.005.000). Code blocks are ignored, because reading a
value from a command output is often the skill being tested. Text answers are checked as whole words."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ebook  # noqa: E402


def forms(ans, dec):
    x = float(ans.replace(",", "."))
    out = set()
    for d in sorted({dec, 0, 1, 2}):
        if round(x, d) != x:
            continue
        s = f"{x:,.{d}f}"                       # 1,005,000.5
        out.add(s.replace(",", "_").replace(".", ",").replace("_", "."))   # 1.005.000,5
        out.add(s.replace(",", ""))                                        # 1005000.5
    return {f for f in out if len(f.replace(".", "").replace(",", "")) >= 1}


def main(paths):
    total = 0
    for p in paths:
        src = open(p, encoding="utf-8").read()
        prose = re.sub(r"```.*?```", lambda m: "\n" * m.group(0).count("\n"), src, flags=re.S)
        spans = [(m.start(), m.end()) for m in ebook.MISI.finditer(prose)]
        def inside(i):
            return any(a <= i < b for a, b in spans)
        lines = prose.split("\n")
        starts = [0]
        for ln in lines:
            starts.append(starts[-1] + len(ln) + 1)
        def line_of(i):
            import bisect
            return bisect.bisect_right(starts, i)
        for k, m in enumerate(ebook.MISI.finditer(src), 1):
            a = dict(ebook.ATTR.findall(m.group(1)))
            if "goal" in a or "pilihan" in a:
                continue
            q = re.sub(r"\s+", " ", re.sub(r"<petunjuk>.*?</petunjuk>", "", m.group(2), flags=re.S)).strip()
            mline = line_of(m.start())
            hits = []
            for ans in a["jawab"].split("|"):
                if "dec" in a:
                    pats = [re.escape(f) for f in forms(ans, int(a["dec"]))]
                    rx = r"(?<![\d.,])(?:" + "|".join(pats) + r")(?![\d]|[.,]\d)"
                else:
                    if len(ans) < 3:
                        continue
                    rx = r"(?i)(?<![\w/-])" + re.escape(ans) + r"(?![\w/-])"
                for h in re.finditer(rx, prose):
                    if inside(h.start()):
                        continue
                    ln = line_of(h.start())
                    ctx = lines[ln - 1].strip()
                    hits.append((ln, "SEBELUM" if ln < mline else "sesudah", ctx[:170]))
            if hits:
                total += 1
                print(f"\n{p}:{mline} soal {k} jawab={a['jawab']}  ::  {q[:140]}")
                for ln, where, ctx in sorted(set(hits)):
                    print(f"   L{ln} [{where}] {ctx}")
    print(f"\n{total} soal dengan jawaban yang tercetak di teks")


main(sys.argv[1:])
