#!/usr/bin/env python3
"""
Bouwt de losse pagina's van de site uit bron/site.html.

bron/site.html is de vroegere single-page-app: één bestand met alle pagina's
als <div class="page" id="page-…">. Bewerk altijd de bron en draai daarna dit
script; de gegenereerde bestanden (index.html, producten.html, blog/…) niet met
de hand aanpassen.

Per pagina:
  - eigen <title>, meta description, canonical, Open Graph, één <h1>
  - alleen die ene pagina in de HTML (met class "active")
  - JSON-LD: LocalBusiness op de homepage, FAQPage op /faq,
    BreadcrumbList op subpagina's, Article op blogartikelen
  - noindex voor welkom, bedankt en 404

De grote CSS- en JS-blokken gaan naar assets/site.css en assets/site.js
(met ?v=hash), zodat de browser ze tussen pagina's cachet.

    python3 scripts/genereer-paginas.py
"""

import hashlib
import html
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from paginas import PAGINAS, DOMEIN  # noqa: E402

WORTEL = Path(__file__).resolve().parent.parent
BRON = WORTEL / "bron" / "site.html"
ASSETS = WORTEL / "assets"

MAANDEN = {m: i + 1 for i, m in enumerate(
    "januari februari maart april mei juni juli augustus september oktober november december".split())}


def fout(msg):
    raise SystemExit("FOUT: " + msg)


def blok_einde(s, start):
    """Einde (exclusief) van het <div> dat op `start` begint."""
    diepte = 0
    for t in re.finditer(r"<div\b|</div>", s[start:]):
        diepte += 1 if t.group(0).startswith("<div") else -1
        if diepte == 0:
            return start + t.end()
    fout("div niet gesloten vanaf positie %d" % start)


def hash10(tekst):
    return hashlib.sha1(tekst.encode("utf-8")).hexdigest()[:10]


def attr(tekst):
    return html.escape(tekst, quote=True)


def main():
    s = BRON.read_text(encoding="utf-8")

    # ── Opdelen ────────────────────────────────────────────────────
    head_eind = s.index("</head>")
    head = s[:head_eind]
    body_start = s.index("<body>")
    eerste_pagina = s.index('<div class="page"', body_start)
    js_start = s.index("<!-- ═══ JS")
    voor = s[head_eind:eerste_pagina]          # </head><body> usp-bar, nav, mobiel menu
    na = s[js_start:]                           # scripts, modals, widgets, </body></html>

    paginas = {}
    for m in re.finditer(r'<div class="page" id="page-([a-z0-9-]+)"[^>]*>', s[:js_start]):
        paginas[m.group(1)] = s[m.start():blok_einde(s, m.start())]

    # ── CSS en hoofd-JS naar assets/ ──────────────────────────────
    head = re.sub(r'\s*<!-- No-flash:[^\n]*\n\s*<style id="no-flash">.*?</style>', "", head, flags=re.S)
    stijlen = list(re.finditer(r"\n  <style>\n(.*?)\n  </style>", head, re.S))
    if len(stijlen) != 1:
        fout("verwacht precies één <style>-blok in <head>, gevonden: %d" % len(stijlen))
    css = stijlen[0].group(1) + "\n"
    ASSETS.mkdir(exist_ok=True)
    (ASSETS / "site.css").write_text(css, encoding="utf-8")
    head = head.replace(stijlen[0].group(0),
                        '\n  <link rel="stylesheet" href="/assets/site.css?v=%s">' % hash10(css))

    jm = re.search(r"(<!-- ═══ JS[^\n]*\n\s*)<script>\n(.*?)\n</script>", na, re.S)
    if not jm:
        fout("hoofdscript na <!-- ═══ JS niet gevonden")
    js = jm.group(2) + "\n"
    (ASSETS / "site.js").write_text(js, encoding="utf-8")
    na = na.replace(jm.group(0), jm.group(1) + '<script src="/assets/site.js?v=%s"></script>' % hash10(js))

    # JSON-LD-blokken uit de head halen; per pagina opnieuw plaatsen
    ld = {}
    for m in list(re.finditer(r'\s*(<!-- ═══ SEO: [^\n]*-->)?\s*<script type="application/ld\+json">\s*(.*?)\s*</script>', head, re.S)):
        data = json.loads(m.group(2))
        ld[data["@type"]] = data
        head = head.replace(m.group(0), "", 1)
    if "LocalBusiness" not in ld or "FAQPage" not in ld:
        fout("LocalBusiness- of FAQPage-schema ontbreekt in de bron")

    # Ontwerptool-bibliotheken alleen op de ontwerptool-pagina
    tool_m = re.search(r"\n\s*<!-- Fabric\.js.*?(?=\n<script defer src=\"/_vercel/speed-insights)", head, re.S)
    tool_libs = tool_m.group(0) if tool_m else ""
    hero_preload = re.search(r'\n\s*<!-- Preload kritieke hero-afbeelding[^\n]*\n\s*<link rel="preload" as="image"[^\n]*', head)

    # Publicatiedata + afbeelding van blogartikelen uit de blogkaarten
    blog_meta = {}
    for m in re.finditer(r"<article class=\"blog-card[^\"]*\"[^>]*showPage\('(blog-artikel-\d)'\)[^>]*>(.*?)</article>", paginas["blog"], re.S):
        d = re.search(r'blog-card-date">\s*(\d{1,2}) (\w+) (\d{4})', m.group(2))
        img = re.search(r'<img[^>]*src="([^"]+)"', m.group(2))
        blog_meta[m.group(1)] = {
            "datum": "%s-%02d-%02d" % (d.group(3), MAANDEN[d.group(2).lower()], int(d.group(1))) if d else None,
            "img": img.group(1) if img else None,
        }

    # ── Per pagina bouwen ─────────────────────────────────────────
    geschreven = []
    for p in PAGINAS:
        pid = p["id"]
        if pid not in paginas:
            fout("pagina %s niet gevonden in de bron" % pid)
        inhoud = paginas[pid].replace('<div class="page" id="page-%s"' % pid,
                                      '<div class="page active" id="page-%s"' % pid, 1)

        # Eén h1: op subpagina's wordt de eerste h2 (de paginakop) een h1
        if pid != "home":
            inhoud = re.sub(r"<h2(\b[^>]*)>(.*?)</h2>", r"<h1\1>\2</h1>", inhoud, count=1, flags=re.S)
        if len(re.findall(r"<h1\b", inhoud)) != 1:
            fout("pagina %s heeft geen precies één <h1>" % pid)

        url = DOMEIN + p["pad"] if p["pad"] else None
        h = head
        h = re.sub(r"<title>.*?</title>", "<title>%s</title>" % html.escape(p["titel"], quote=False), h, flags=re.S)
        h = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % attr(p["omschr"]), h)
        h = re.sub(r'<meta name="robots" content="[^"]*">',
                   '<meta name="robots" content="%s">' % ("index, follow" if p["index"] else "noindex, follow"), h)
        if url:
            h = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="%s">' % url, h)
            h = re.sub(r'(<meta property="og:url"\s+content=")[^"]*(">)', r"\g<1>%s\g<2>" % url, h)
        else:
            h = re.sub(r'\s*<link rel="canonical" href="[^"]*">', "", h)
            h = re.sub(r'\s*<meta property="og:url"\s+content="[^"]*">', "", h)
        for sel in ('property="og:title"', 'name="twitter:title"'):
            h = re.sub(r'(<meta %s\s+content=")[^"]*(">)' % sel, lambda m: m.group(1) + attr(p["titel"]) + m.group(2), h)
        for sel in ('property="og:description"', 'name="twitter:description"'):
            h = re.sub(r'(<meta %s\s+content=")[^"]*(">)' % sel, lambda m: m.group(1) + attr(p["omschr"]) + m.group(2), h)

        # Deelafbeelding: blogfoto of de foto in de paginakop, anders de standaard
        foto = None
        if p["artikel"]:
            foto = blog_meta.get(pid, {}).get("img")
            h = re.sub(r'(<meta property="og:type"\s+content=")[^"]*(">)', r"\1article\2", h)
        if not foto:
            fm = re.search(r'class="page-hero-foto"><img src="([^"]+)"', inhoud)
            foto = fm.group(1) if fm else None
        if foto and foto.startswith("/"):
            for sel in ('property="og:image"', 'name="twitter:image"'):
                h = re.sub(r'(<meta %s\s+content=")[^"]*(">)' % sel, lambda m: m.group(1) + DOMEIN + foto + m.group(2), h)
            h = re.sub(r'\s*<meta property="og:image:width"[^>]*>\s*<meta property="og:image:height"[^>]*>', "", h)

        if pid != "home" and hero_preload:
            h = h.replace(hero_preload.group(0), "")
        if pid != "ontwerp-tool" and tool_libs:
            h = h.replace(tool_libs, "")

        # Gestructureerde gegevens
        schemas = []
        if pid == "home":
            schemas.append(ld["LocalBusiness"])
        if pid == "faq":
            schemas.append(ld["FAQPage"])
        if p["kruimel"] and url:
            items = [("Home", DOMEIN + "/")]
            if p["artikel"]:
                items.append(("Blog", DOMEIN + "/blog"))
            items.append((p["kruimel"], url))
            schemas.append({
                "@context": "https://schema.org", "@type": "BreadcrumbList",
                "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u}
                                    for i, (n, u) in enumerate(items)]})
        if p["artikel"]:
            meta = blog_meta.get(pid, {})
            art = {
                "@context": "https://schema.org", "@type": "Article",
                "headline": p["kruimel"], "description": p["omschr"],
                "mainEntityOfPage": url, "inLanguage": "nl-NL",
                "author": {"@type": "Organization", "name": "Hockeypolo", "url": DOMEIN + "/"},
                "publisher": {"@type": "Organization", "name": "Hockeypolo",
                              "logo": {"@type": "ImageObject",
                                       "url": DOMEIN + "/fotomateriaal/partner-logos/logo_hockeypolo.png"}},
            }
            if meta.get("datum"):
                art["datePublished"] = meta["datum"]
            if meta.get("img"):
                art["image"] = DOMEIN + meta["img"]
            schemas.append(art)
        ld_html = "".join(
            '\n  <script type="application/ld+json">\n%s\n  </script>' % json.dumps(x, ensure_ascii=False, indent=2)
            for x in schemas)
        h = h.replace("\n  <link rel=\"stylesheet\" href=\"/assets/site.css", ld_html + "\n  <link rel=\"stylesheet\" href=\"/assets/site.css", 1)

        uit = h + voor + inhoud + "\n\n" + na
        doel = WORTEL / p["bestand"]
        doel.parent.mkdir(parents=True, exist_ok=True)
        doel.write_text(uit, encoding="utf-8")
        geschreven.append((p["bestand"], len(uit) // 1024))

    print("  assets/site.css: %d KB, assets/site.js: %d KB" % (len(css) // 1024, len(js) // 1024))
    for b, kb in geschreven:
        print("  %-45s %4d KB" % (b, kb))


if __name__ == "__main__":
    main()
