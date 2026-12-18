# -*- coding: utf-8 -*-
"""Interactive ebook: turns materi/mg-XX.md into docs/materi/mg-XX.md.

Source shorthand (only in materi/*.md):
  [[sim scheduler]]  [[sim incident scenario=cpu mode=gladi]]   -> simulator mount point
  <misi jawab="5.2" dec="1"> question <petunjuk>hint</petunjuk> </misi>   numeric answer (dec = decimals compared)
  <misi jawab="systemd|init"> ... </misi>                                  text answer, alternatives with |
  <misi pilihan="A|B|C" jawab="B"> ... </misi>                             multiple choice
  <misi goal="race-lost"> ... </misi>                                       done when a simulator reports the goal
  [[gambar gantt-fcfs.svg Keterangan gambar]]    numbered figure from docs/assets/img/mgXX/
  [[ilustrasi sampul.svg Keterangan]]            unnumbered illustration (scene) from the same folder
  ## Pendalaman: Judul                           optional section: shown in its own group after the chapter;
                                                 its missions are extra practice (not needed for the completion code)
Answers are stored only as FNV-1a hashes (same normalisation as docs/assets/js/ebook.js), so they are not
readable in the page source. This is a speed bump, not security."""
import html, re

SALT = "ISB-SO-2026-2"   # must match docs/assets/js/ebook.js


def fnv(s):
    h = 0x811c9dc5
    for b in s.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h


def norm(s):
    return re.sub(r"\s+", " ", str(s).strip().lower()).replace(",", ".")


def b36(n):
    d = "0123456789abcdefghijklmnopqrstuvwxyz"
    out = ""
    while True:
        n, r = divmod(n, 36)
        out = d[r] + out
        if n == 0:
            return out


def code(nim, week):
    """Completion code shown to a student who finished every mission of a chapter."""
    return b36(fnv(f"{str(nim).strip()}|{week}|{SALT}")).upper().rjust(7, "0")[-6:]


ATTR = re.compile(r'(\w+)="([^"]*)"')
MISI = re.compile(r"<misi((?:\s+\w+=\"[^\"]*\")*)\s*>(.*?)</misi>", re.S)
OPSI = "Pendalaman: "
SIM = re.compile(r"\[\[sim (\w+)([^\]]*)\]\]")
FIG = re.compile(r"\[\[(gambar|ilustrasi) ([\w.-]+\.(?:svg|png|jpg|webp))\s*([^\]]*)\]\]")


def render(src, prefix, rubric_src):
    """Return (markdown, number_of_missions)."""
    n = [0, 0]   # required missions, optional missions (inside "## Pendalaman: ..." sections)
    src = re.sub(r"(?ms)^## " + OPSI + r".*?(?=^## |\Z)", lambda s: s.group(0).replace("<misi ", '<misi opsional="1" '), src)

    def sim(mo):
        name, rest = mo.group(1), mo.group(2)
        attrs = "".join(f' data-{k}="{html.escape(v)}"' for k, v in re.findall(r"(\w+)=(\S+)", rest))
        if name == "rubric":
            attrs += f' data-src="{rubric_src}"'
        return f'<div class="w" data-widget="{name}"{attrs}></div>'

    def misi(mo):
        a = dict(ATTR.findall(mo.group(1)))
        opt = "opsional" in a
        n[opt] += 1
        body = mo.group(2)
        hint = ""
        hm = re.search(r"<petunjuk>(.*?)</petunjuk>", body, re.S)
        if hm:
            body = body.replace(hm.group(0), "")
            hint = f'\n<div class="petunjuk" markdown="1">{hm.group(1).strip()}</div>\n'
        data = f'data-id="{prefix}-p{n[1]}"' if opt else f'data-id="{prefix}-{n[0]}"'
        if "goal" in a:
            data += f' data-goal="{html.escape(a["goal"])}"'
        else:
            ans = a["jawab"].split("|") if "pilihan" not in a else [a["jawab"]]
            if "dec" in a:
                ans = [f"{float(x.replace(',', '.')):.{int(a['dec'])}f}" for x in ans]
                data += f' data-dec="{a["dec"]}"'
            if "pilihan" in a:
                opts = a["pilihan"].split("|")
                assert a["jawab"] in opts, (prefix, a["jawab"])
                data += f' data-pilihan="{html.escape(a["pilihan"])}"'
            data += ' data-h="' + ",".join(str(fnv(norm(x))) for x in ans) + '"'
        return f'<div class="misi{" opsi" if opt else ""}" {data} markdown="1">\n\n{body.strip()}\n{hint}\n</div>'

    nf = [0]
    week = prefix[2:] if prefix.startswith("mg") else prefix

    def fig(mo):
        kind, fn, cap = mo.group(1), mo.group(2), mo.group(3).strip()
        src_ = f"../assets/img/{prefix}/{fn}"
        alt = html.escape(re.sub(r"[*_`]", "", cap), quote=True)
        if kind == "gambar":
            nf[0] += 1
            label = f"Gambar {int(week) if week.isdigit() else week}.{nf[0]}"
            return (f'<figure class="gbr" markdown="1">\n<img src="{src_}" alt="{alt}" loading="lazy">\n'
                    f'<figcaption markdown="span"><b>{label}</b> {cap}</figcaption>\n</figure>')
        return (f'<figure class="ilustrasi" markdown="1">\n<img src="{src_}" alt="{alt}" loading="lazy">\n'
                + (f'<figcaption markdown="span">{cap}</figcaption>\n' if cap else "") + '</figure>')

    out = FIG.sub(fig, src)
    out = SIM.sub(sim, out)
    out = MISI.sub(misi, out)
    for left in ("<misi", "[[sim", "[[gambar", "[[ilustrasi"):
        assert left not in out, (prefix, left, out[out.find(left):out.find(left) + 80])
    return out, n[0]


TUJUAN = re.compile(r"<tujuan>(.*?)</tujuan>", re.S)


def chapter(src, week, rubric_src):
    """Split a chapter source into (hook, objectives_md, [(title, body_md, n_missions)], total_missions).
    Every '## ' heading starts a collapsible subsection; missions are numbered across the whole chapter."""
    prefix = f"mg{week:02d}"
    body, n = render(src, prefix, rubric_src)
    tj = TUJUAN.search(body)
    tujuan = tj.group(1).strip() if tj else ""
    if tj:
        body = body.replace(tj.group(0), "")
    parts = re.split(r"(?m)^## (.+)$", body)
    head = parts[0].strip()
    secs = []
    for i in range(1, len(parts), 2):
        txt = parts[i + 1].strip()
        secs.append((parts[i].strip(), txt, txt.count('class="misi')))
    return head, tujuan, secs, n


def words(md):
    t = re.sub(r"```.*?```", " ", md, flags=re.S)
    t = re.sub(r"<[^>]+>", " ", t)
    return len(re.findall(r"[A-Za-zÀ-ÿ0-9]+", t))
