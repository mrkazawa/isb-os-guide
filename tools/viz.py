# -*- coding: utf-8 -*-
"""Labels (coloured badges) and relationship diagrams (inline SVG) for the site.
Colours live in docs/assets/site.css as CSS variables, so light and dark mode both work.

Label rule: one family = one hue. A parent is a solid label (CPL-3, CPMK-1, AFL-1);
its children are soft labels of the same hue (CPL-3.2, CPMK-1.1). A rubric criterion (K1a)
is neutral with a stripe in the hue of the CPL it measures."""
from html import escape


def lbl(cls, text, tip=""):
    t = f' title="{escape(tip, quote=True)}"' if tip else ""
    return f'<span class="lbl {cls}"{t}>{escape(text)}</span>'


# ------------------------------------------------------------------ Sankey / layered flow
def sankey(cols, nodes, links, width=1000, height=None, node_w=12, gap=12, unit=None,
           left=230, right=260, label_mid=True, caption=""):
    """cols: list of lists of node ids (left to right).
    nodes: id -> dict(label, sub, cls, tip)
    links: list of dict(s, t, v, cls, tip). Node size = max(in, out)."""
    vin, vout = {}, {}
    for L in links:
        vout[L["s"]] = vout.get(L["s"], 0) + L["v"]
        vin[L["t"]] = vin.get(L["t"], 0) + L["v"]
    val = {n: max(vin.get(n, 0), vout.get(n, 0)) or 1 for c in cols for n in c}
    tot = [sum(val[n] for n in c) for c in cols]
    if unit is None:
        unit = (height - gap * (max(len(c) for c in cols) - 1)) / max(tot)
    H = max(t * unit + gap * (len(c) - 1) for t, c in zip(tot, cols)) + 8
    xs = [left + i * (width - left - right - node_w) / (len(cols) - 1) for i in range(len(cols))]
    pos = {}
    for ci, c in enumerate(cols):
        h = tot[ci] * unit + gap * (len(c) - 1)
        y = (H - h) / 2
        for n in c:
            pos[n] = [xs[ci], y, y + val[n] * unit]
            y += val[n] * unit + gap
    order = {n: i for c in cols for i, n in enumerate(c)}
    so, to = {}, {}
    out = []
    for L in sorted(links, key=lambda L: (order[L["s"]], pos[L["t"]][1])):
        so.setdefault(L["s"], pos[L["s"]][1])
        L["sy"] = so[L["s"]]; so[L["s"]] += L["v"] * unit
    for L in sorted(links, key=lambda L: (order[L["t"]], pos[L["s"]][1])):
        to.setdefault(L["t"], pos[L["t"]][1])
        L["ty"] = to[L["t"]]; to[L["t"]] += L["v"] * unit
    for L in links:
        x0 = pos[L["s"]][0] + node_w
        x1 = pos[L["t"]][0]
        xm = (x0 + x1) / 2
        d = L["v"] * unit
        a, b = L["sy"], L["ty"]
        out.append(f'<path class="lk {L["cls"]}" d="M{x0:.1f},{a:.1f} C{xm:.1f},{a:.1f} {xm:.1f},{b:.1f} {x1:.1f},{b:.1f} '
                   f'L{x1:.1f},{b + d:.1f} C{xm:.1f},{b + d:.1f} {xm:.1f},{a + d:.1f} {x0:.1f},{a + d:.1f} Z">'
                   f'<title>{escape(L.get("tip", ""))}</title></path>')
    last = len(cols) - 1
    for ci, c in enumerate(cols):
        for n in c:
            x, y0, y1 = pos[n]
            N = nodes[n]
            out.append(f'<rect class="nd {N["cls"]}" x="{x:.1f}" y="{y0:.1f}" width="{node_w}" height="{max(y1 - y0, 2):.1f}" rx="3">'
                       f'<title>{escape(N.get("tip", N["label"]))}</title></rect>')
            cy = (y0 + y1) / 2
            if ci == 0:
                tx, anchor = x - 8, "end"
            else:
                tx, anchor = x + node_w + 8, "start"
            if 0 < ci < last and not label_mid:
                continue
            sub = N.get("sub", "")
            if sub:
                out.append(f'<text class="tl" x="{tx:.1f}" y="{cy - 2:.1f}" text-anchor="{anchor}">{escape(N["label"])}</text>'
                           f'<text class="ts" x="{tx:.1f}" y="{cy + 12:.1f}" text-anchor="{anchor}">{escape(sub)}</text>')
            else:
                out.append(f'<text class="tl" x="{tx:.1f}" y="{cy + 4:.1f}" text-anchor="{anchor}">{escape(N["label"])}</text>')
    svg = (f'<svg class="viz" viewBox="0 0 {width} {H:.0f}" role="img" aria-label="{escape(caption)}" '
           f'xmlns="http://www.w3.org/2000/svg">' + "".join(out) + "</svg>")
    cap = f"<figcaption>{caption}</figcaption>" if caption else ""
    return f'<figure class="viz-fig">{svg}{cap}</figure>'


# ------------------------------------------------------------------ criterion × week timeline
def timeline(rows, weeks, caption="", width=1000):
    """rows: list of dict(id, label, sub, cls, group, cells={wk: (kind, tip)}) kind 'L' with n or 'A'.
    weeks: list of dict(wk, daring(bool), mod)."""
    left, top, rh = 270, 46, 28
    cw = (width - left - 10) / len(weeks)
    groups = []
    for r in rows:
        if not groups or groups[-1][0] != r["group"]:
            groups.append([r["group"], 0])
        groups[-1][1] += 1
    H = top + rh * len(rows) + 8 * (len(groups) - 1) + 30
    out = []
    # online weeks shading + week numbers + module spans
    for i, w in enumerate(weeks):
        x = left + i * cw
        if w["daring"]:
            out.append(f'<rect class="daring" x="{x:.1f}" y="{top - 6}" width="{cw:.1f}" height="{H - top - 24}"><title>Minggu {w["wk"]}: daring</title></rect>')
        out.append(f'<text class="ts" x="{x + cw / 2:.1f}" y="{top - 12}" text-anchor="middle">{w["wk"]}</text>')
    mods = {}
    for i, w in enumerate(weeks):
        mods.setdefault(w["mod"], []).append(i)
    for m, idx in mods.items():
        x0, x1 = left + idx[0] * cw + 3, left + (idx[-1] + 1) * cw - 3
        out.append(f'<rect class="modbar m{m}" x="{x0:.1f}" y="4" width="{x1 - x0:.1f}" height="16" rx="4"/>'
                   f'<text class="tm" x="{(x0 + x1) / 2:.1f}" y="16" text-anchor="middle">Modul {m}</text>')
    y = top
    prev = None
    for r in rows:
        if prev is not None and r["group"] != prev:
            y += 8
            out.append(f'<line class="sep" x1="8" x2="{width - 10}" y1="{y - 4}" y2="{y - 4}"/>')
        prev = r["group"]
        cy = y + rh / 2
        out.append(f'<rect class="rowstripe {r["cls"]}" x="8" y="{y + 4}" width="4" height="{rh - 8}" rx="2"/>'
                   f'<text class="tl" x="18" y="{cy + 4:.1f}">{escape(r["label"])}</text>'
                   f'<text class="ts" x="62" y="{cy + 4:.1f}">{escape(r["sub"])}</text>')
        out.append(f'<line class="grid" x1="{left}" x2="{width - 10}" y1="{cy:.1f}" y2="{cy:.1f}"/>')
        for i, w in enumerate(weeks):
            c = r["cells"].get(w["wk"])
            if not c:
                continue
            cx = left + i * cw + cw / 2
            kind, n, tip = c
            if kind == "A":
                s = 8
                out.append(f'<rect class="asmt" x="{cx - s:.1f}" y="{cy - s:.1f}" width="{2 * s}" height="{2 * s}" rx="3" '
                           f'transform="rotate(45 {cx:.1f} {cy:.1f})"><title>{escape(tip)}</title></rect>')
            else:
                rad = 4 + 2 * min(n, 3)
                out.append(f'<circle class="dot {r["cls"]}" cx="{cx:.1f}" cy="{cy:.1f}" r="{rad}"><title>{escape(tip)}</title></circle>')
        y += rh
    # legend
    ly = H - 10
    out.append(f'<circle class="dot leg" cx="{left + 6}" cy="{ly - 4}" r="6"/><text class="ts" x="{left + 18}" y="{ly}">dilatih (besar = jumlah aktivitas)</text>'
               f'<rect class="asmt" x="{left + 250}" y="{ly - 10}" width="12" height="12" rx="2" transform="rotate(45 {left + 256} {ly - 4})"/>'
               f'<text class="ts" x="{left + 270}" y="{ly}">dinilai</text>'
               f'<rect class="daring" x="{left + 340}" y="{ly - 11}" width="16" height="14"/><text class="ts" x="{left + 362}" y="{ly}">minggu daring</text>')
    svg = (f'<svg class="viz" viewBox="0 0 {width} {H}" role="img" aria-label="{escape(caption)}" '
           f'xmlns="http://www.w3.org/2000/svg">' + "".join(out) + "</svg>")
    cap = f"<figcaption>{caption}</figcaption>" if caption else ""
    return f'<figure class="viz-fig">{svg}{cap}</figure>'
