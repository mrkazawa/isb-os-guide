# -*- coding: utf-8 -*-
"""Lecturer tool: completion codes for the interactive ebook.

  python tools/kode.py 6 0706012510001 0706012510002      codes for week 6
  python tools/kode.py 6 --csv e-learn-export.csv         adds a column 'kode_benar' and 'cocok'
                                                          (CSV columns: nim, kode)
The code is a deterrent against students skipping the missions, not proof: the formula is in the public site."""
import csv, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ebook import code  # noqa: E402

if len(sys.argv) < 3:
    sys.exit(__doc__)
week = int(sys.argv[1])
if sys.argv[2] == "--csv":
    rows = list(csv.DictReader(open(sys.argv[3], encoding="utf-8-sig")))
    w = csv.writer(sys.stdout)
    w.writerow(["nim", "kode", "kode_benar", "cocok"])
    for r in rows:
        k = code(r["nim"], week)
        w.writerow([r["nim"], r.get("kode", ""), k, "ya" if r.get("kode", "").strip().upper() == k else "TIDAK"])
else:
    for nim in sys.argv[2:]:
        print(nim, code(nim, week))
