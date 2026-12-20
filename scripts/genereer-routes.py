#!/usr/bin/env python3
"""
Werkt vercel.json (rewrites + cache-headers) en sitemap.xml bij.

Alle rewrites zijn expliciet (pagina's uit scripts/paginas.py, losse routes
en producten). Er is geen catch-all meer: onbekende adressen krijgen een
echte 404 met 404.html. De sitemap wordt volledig opnieuw opgebouwd uit
dezelfde lijsten (alleen indexeerbare pagina's, geen doorverwijzingen).

    python3 scripts/genereer-routes.py
"""

import json
import re
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from productteksten import VERBORGEN_SLUGS  # noqa: E402
from paginas import PAGINAS, LOSSE_ROUTES, VERBORGEN_ROUTES, DOMEIN  # noqa: E402

WORTEL = Path(__file__).resolve().parent.parent
VERCEL = WORTEL / "vercel.json"
SITEMAP = WORTEL / "sitemap.xml"
DATA = WORTEL / "producten-data.js"


def slugs():
    js = DATA.read_text(encoding="utf-8")
    prod = json.loads(re.search(r"window\.HP_PRODUCTEN = (\[.*?\]);\n", js, re.S).group(1))
    return [p["slug"] for p in prod]


def werk_vercel_bij(alle):
    cfg = json.loads(VERCEL.read_text(encoding="utf-8"))

    # Rewrites volledig opnieuw: pagina's, losse routes, producten. Geen catch-all.
    paginas = [{"source": p["pad"], "destination": "/" + p["bestand"]}
               for p in PAGINAS if p["pad"] and p["pad"] != "/"]
    losse = [{"source": s, "destination": d} for s, d in LOSSE_ROUTES + VERBORGEN_ROUTES]
    nieuw = [{"source": f"/producten/{s}", "destination": f"/producten-{s}.html"} for s in alle]
    cfg["rewrites"] = paginas + losse + nieuw

    # Cache-headers: fotopaden zijn inhouds-stabiel (nieuwe kleur = nieuw pad),
    # de datalaag moet juist altijd vers zijn.
    cfg["headers"] = [
        {"source": "/productfotos/(.*)",
         "headers": [{"key": "Cache-Control", "value": "public, max-age=31536000, immutable"}]},
        {"source": "/assets/(.*)",
         "headers": [{"key": "Cache-Control", "value": "public, max-age=31536000, immutable"}]},
        {"source": "/producten-data.js",
         "headers": [{"key": "Cache-Control", "value": "public, max-age=0, must-revalidate"}]},
    ]

    VERCEL.write_text(json.dumps(cfg, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return len(nieuw)


def werk_sitemap_bij(alle):
    vandaag = date.today().isoformat()
    urls = []
    for p in PAGINAS:
        if p["index"] and p["pad"]:
            prio = "1.0" if p["pad"] == "/" else ("0.6" if p["artikel"] else "0.8")
            urls.append((p["pad"], prio))
    urls += [(s, "0.9") for s, _ in LOSSE_ROUTES]
    urls += [(f"/producten/{s}", "0.8") for s in alle]
    regels = "".join(
        f"\n  <url>\n    <loc>{DOMEIN}{pad}</loc>\n    <lastmod>{vandaag}</lastmod>\n"
        f"    <priority>{prio}</priority>\n  </url>"
        for pad, prio in urls)
    SITEMAP.write_text('<?xml version="1.0" encoding="UTF-8"?>\n'
                       '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                       + regels + "\n</urlset>\n", encoding="utf-8")
    return len(urls)


def main():
    zichtbaar = slugs()
    # Verborgen producten houden hun route en sitemap-entry: hun pagina's
    # blijven live, ze staan alleen niet meer in het overzicht.
    alle = zichtbaar + VERBORGEN_SLUGS

    n_rw = werk_vercel_bij(alle)
    n_sm = werk_sitemap_bij(alle)
    print(f"  vercel.json : {n_rw} product-rewrites ({len(zichtbaar)} zichtbaar + {len(VERBORGEN_SLUGS)} verborgen)")
    print(f"                + cache-headers voor /productfotos en producten-data.js")
    print(f"  sitemap.xml : {n_sm} URL's")


if __name__ == "__main__":
    main()
