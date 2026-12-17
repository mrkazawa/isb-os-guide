# Sistem Operasi · ISB (isb-os-guide)

RPS, 16-week plan and assignments for ISB02503203 Sistem Operasi (Information Systems, Universitas Ciputra, 2026-2).
Live: https://mrkazawa.github.io/isb-os-guide/

- `rps/` is the single source: `data.py` (course, CPL, CPMK, rules, references), `modules.py` (Sub-CPMK, tasks, rubrics), `weeks.py` (16 weeks), `briefs.py` (activities and task steps). `check.py` tests the OBE rules.
- `tools/gen_site.py` writes `docs/*.md` from those files. Edit `rps/`, never the generated pages.
- `rps/build_cedx.py` builds the CEdX-format PDF; `docs/files/` holds the public copy (`PUBLIC=1`, no staff IDs).
- CI (`.github/workflows/deploy.yml`) runs the checks, regenerates the pages, builds with Zensical and pushes `site/` to `gh-pages`.

Local build (Docker, no local Python needed):

    docker run --rm -v "$PWD:/w" -w /w python:3.13-slim bash -c "pip install -q zensical==0.1.6 && python tools/gen_site.py && zensical build"
