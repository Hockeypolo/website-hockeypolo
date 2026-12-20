#!/usr/bin/env python3
"""
Genereert de doelgroeppagina's bedrijven.html, studenten.html en evenementen.html
uit scripts/doelgroepteksten.py.

Navbar, footer, stijlen en zoekfunctie worden overgenomen van een gegenereerde
productpagina (producten-polos.html), zodat alles gelijk blijft met de rest van
de site. Draai dit dus NA genereer-productpaginas.py, voeg-uspbalk-toe.py,
voeg-zoekbalk-toe.py en voeg-doelgroepmenu-toe.py.

    python3 scripts/genereer-doelgroeppaginas.py
"""

import html
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from doelgroepteksten import BELOFTES, DOELGROEPEN, VERBORGEN_PRODUCTEN, WERKWIJZE  # noqa: E402
import urllib.parse  # noqa: E402

WORTEL = Path(__file__).resolve().parent.parent
BRON = WORTEL / "producten-polos.html"
DATA = WORTEL / "producten-data.js"
ORDERS = WORTEL / "data" / "voorbeeldorders.json"
QUOTES = WORTEL / "data" / "quotes.json"
WA = "31614200114"
SITE = "https://www.hockeypolo.com"
FOTO = "/fotomateriaal/doelgroepen/"

e = html.escape
PIJL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M3 8h10M8 3l5 5-5 5"/></svg>'
VINK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg>'


def producten():
    js = DATA.read_text(encoding="utf-8")
    lijst = json.loads(re.search(r"window\.HP_PRODUCTEN = (\[.*?\]);\n", js, re.S).group(1))
    return {p["slug"]: p for p in lijst}


def lees_json(pad):
    return json.loads(pad.read_text(encoding="utf-8")) if pad.exists() else []


def euro(x):
    return f"{float(x):,.2f}".replace(",", " ").replace(".", ",").replace(" ", ".")


def voorbeeldkaart(o):
    foto = (f'<span class="dg-order-foto"><img src="{e(o["foto"])}" alt="{e(o["product"])}" loading="lazy" width="600" height="450"></span>'
            if o.get("foto") else "")
    klant = f'<span class="dg-order-klant">{e(o["klant"])}</span>' if o.get("klant") else ""
    return (f'<article class="dg-order">{foto}<div>{klant}<h3>{e(o["product"])}</h3>'
            f'<p>{e(str(o["aantal"]))} stuks · {e(o["techniek"])}</p>'
            f'<p class="dg-order-prijs">± € {euro(o["prijsPerStuk"])} <span>per stuk</span></p></div></article>')


WA_ICOON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>'


def wa_link(tekst):
    return f"https://wa.me/{WA}?text={urllib.parse.quote(tekst)}"


def productkaart(slug, alle, namen, segment=""):
    if slug in alle:
        p = alle[slug]
        k = p["kleuren"][0]
        foto = f"/productfotos/{p['fotomap']}/{k['slug']}/{k['fotos'][0]}-600.webp"
        naam, minimum = p["naam"], p["minQty"]
    else:
        naam, minimum, foto = VERBORGEN_PRODUCTEN[slug]
    naam = namen.get(slug, naam)
    return (f'<a class="dg-product" href="/producten/{slug}?doelgroep={segment}">'
            f'<span class="dg-product-foto"><img src="{foto}" alt="{e(naam)}" loading="lazy" width="600" height="600"></span>'
            f'<span class="dg-product-naam">{e(naam)}</span>'
            f'<span class="dg-product-min">Vanaf {minimum} stuks</span></a>'), naam


def fotopad(f):
    return f if f.startswith("/") else FOTO + f


def onderdelen():
    bron = BRON.read_text(encoding="utf-8")
    stijl = re.search(r"<style>(.*?)</style>", bron, re.S).group(1)
    kop = bron[bron.index('<div class="usp-bar">'):]
    mm = kop.index('<div class="mobile-menu" id="mobile-menu">')
    kop = kop[:kop.index("</div>", mm) + len("</div>")]
    staart = bron[bron.index("<!-- ═══ FOOTER ═══ -->"):bron.rindex("</body>")]
    # Productscripts en product-CSS van de productpagina eruit
    staart = re.sub(r"<!-- PRODUCTSCRIPTS -->.*?<!-- /PRODUCTSCRIPTS -->\s*", "", staart, flags=re.S)
    stijl = re.sub(r"/\* PRODUCT-CSS \*/.*?/\* /PRODUCT-CSS \*/\s*", "", stijl, flags=re.S)
    return stijl, kop, staart


MATEN_BLOK = """
<!-- MATEN VAN ALLE LEDEN -->
<section class="dg-sectie" aria-labelledby="dg-maten-kop">
  <div class="dg-wrap dg-maten">
    <div>
      <h2 id="dg-maten-kop">Wij regelen de maten van <em>al je leden</em></h2>
      <p>Geen gedoe met een spreadsheet die rondgaat in de groepsapp. Wij sturen een bestellijst, jullie vullen die in en je betaalt één factuur.</p>
    </div>
    <ol>
      <li><span><strong>Wij sturen een bestellijst</strong><span>Met de producten, kleuren en maten die jullie hebben gekozen.</span></span></li>
      <li><span><strong>Jullie vullen de maten in</strong><span>Iedereen zet zijn eigen naam en maat erop. Twijfel over een maat? We sturen een maattabel mee.</span></span></li>
      <li><span><strong>Eén factuur voor de vereniging</strong><span>Je betaalt in één keer. Op verzoek leveren we per persoon verpakt, met naam erop.</span></span></li>
    </ol>
  </div>
</section>
"""

CSS = """
    /* ═══ DOELGROEPPAGINA ═════════════════════════════════════════ */
    .dg-wrap { max-width: 1200px; margin: 0 auto; padding: 0 80px; }
    .dg-sectie { padding: 80px 0; }
    .dg-sectie.grijs { background: var(--gray-50); }
    .dg-kop { margin-bottom: 36px; max-width: 680px; }
    .dg-kop h2 { font-family: var(--font-head); font-size: clamp(28px, 3vw, 42px); font-weight: 700; letter-spacing: -.04em; line-height: 1.08; }
    .dg-kop h2 em { font-style: normal; color: var(--green); }
    .dg-kop p { margin-top: 12px; font-size: 16px; line-height: 1.65; color: var(--gray-600); }

    .dg-hero { background: var(--black); color: var(--white); position: relative; overflow: hidden; }
    .dg-hero::after { content: ''; position: absolute; top: -140px; left: 35%; width: 460px; height: 460px; border-radius: 50%; background: radial-gradient(circle, rgba(0,166,82,.16) 0%, transparent 70%); pointer-events: none; }
    .dg-hero-grid { display: grid; grid-template-columns: 1.05fr .95fr; gap: 56px; align-items: center; padding-top: 64px; padding-bottom: 72px; position: relative; z-index: 1; }
    .dg-hero h1 { font-family: var(--font-head); font-size: clamp(38px, 4.4vw, 64px); font-weight: 700; letter-spacing: -.045em; line-height: 1.02; margin-bottom: 20px; }
    .dg-hero h1 em { font-style: normal; color: var(--green); }
    .dg-hero-intro { font-size: 17px; line-height: 1.65; color: rgba(255,255,255,.72); max-width: 540px; margin-bottom: 28px; }
    .dg-hero-btns { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 28px; }
    .dg-feiten { display: flex; flex-wrap: wrap; gap: 10px 22px; list-style: none; }
    .dg-feiten li { display: flex; align-items: center; gap: 8px; font-size: 14px; color: rgba(255,255,255,.8); }
    .dg-feiten svg { width: 16px; height: 16px; color: var(--green); flex-shrink: 0; }
    .dg-hero-foto { border-radius: 18px; overflow: hidden; aspect-ratio: 4 / 4.2; background: #111; }
    .dg-hero-foto img { width: 100%; height: 100%; object-fit: cover; }
    .dg-hero .breadcrumb { margin-bottom: 20px; }

    .dg-tegels { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .dg-tegel { display: flex; flex-direction: column; gap: 6px; padding: 22px 22px 20px; border: 1.5px solid var(--gray-200); border-radius: 14px; background: var(--white); transition: border-color .2s, transform .2s var(--ease), box-shadow .2s; }
    .dg-tegel:hover { border-color: var(--green); transform: translateY(-2px); box-shadow: 0 10px 28px rgba(0,0,0,.07); }
    .dg-tegel strong { font-family: var(--font-head); font-size: 19px; letter-spacing: -.02em; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .dg-tegel strong svg { width: 16px; height: 16px; color: var(--green); flex-shrink: 0; transform: rotate(90deg); }
    .dg-tegel span { font-size: 14px; line-height: 1.55; color: var(--gray-600); }

    .dg-producten { display: grid; grid-template-columns: repeat(6, 1fr); gap: 16px; }
    .dg-product { display: flex; flex-direction: column; gap: 4px; }
    .dg-product-foto { display: block; aspect-ratio: 1; border-radius: 12px; overflow: hidden; background: var(--gray-100); margin-bottom: 8px; }
    .dg-product-foto img { width: 100%; height: 100%; object-fit: cover; transition: transform .35s var(--ease); }
    .dg-product:hover .dg-product-foto img { transform: scale(1.04); }
    .dg-product-naam { font-family: var(--font-head); font-size: 15px; font-weight: 700; letter-spacing: -.01em; }
    .dg-product-min { font-size: 12.5px; color: var(--gray-600); }
    .dg-meer { margin-top: 28px; }
    .dg-meer a { font-family: var(--font-head); font-size: 14px; font-weight: 600; color: var(--green); display: inline-flex; align-items: center; gap: 8px; }
    .dg-meer svg { width: 14px; height: 14px; }

    .dg-logos { display: flex; flex-wrap: wrap; align-items: center; gap: 28px 48px; padding: 28px 0 40px; border-bottom: 1px solid var(--gray-200); margin-bottom: 40px; }
    .dg-logos img { width: auto; }
    .dg-cases { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; }
    .dg-case { border-radius: 14px; overflow: hidden; background: var(--white); border: 1px solid var(--gray-200); }
    .dg-case img { width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; }
    .dg-case div { padding: 16px 18px 20px; }
    .dg-case h3 { font-family: var(--font-head); font-size: 17px; letter-spacing: -.02em; margin-bottom: 6px; }
    .dg-case p { font-size: 14px; line-height: 1.6; color: var(--gray-600); }
    .dg-cases.enkel { grid-template-columns: 1fr; }
    .dg-case-logo { display: grid; place-items: center; aspect-ratio: 4 / 3; background: var(--gray-100, #f4f4f4); }
    .dg-case .dg-case-logo img { width: 40%; height: auto; aspect-ratio: auto; object-fit: contain; }
    .dg-toep.vier { grid-template-columns: repeat(4, 1fr); gap: 16px; }
    .dg-toep.vier h3 { font-size: 18px; }
    .dg-maten { display: grid; grid-template-columns: .9fr 1.1fr; gap: 56px; align-items: center; }
    .dg-maten h2 { font-family: var(--font-head); font-size: clamp(28px, 3vw, 40px); letter-spacing: -.03em; line-height: 1.1; margin-bottom: 14px; }
    .dg-maten h2 em { font-style: normal; color: var(--green); }
    .dg-maten > div > p { font-size: 16px; line-height: 1.7; color: var(--gray-600); }
    .dg-maten ol { list-style: none; counter-reset: stap; display: grid; gap: 14px; margin: 0; padding: 0; }
    .dg-maten li { counter-increment: stap; display: grid; grid-template-columns: 44px 1fr; gap: 16px; align-items: start; padding: 18px 20px; border: 1px solid var(--gray-200); border-radius: 14px; background: var(--white); }
    .dg-maten li::before { content: counter(stap); width: 44px; height: 44px; border-radius: 50%; background: var(--green); color: #fff; display: grid; place-items: center; font-family: var(--font-head); font-weight: 700; font-size: 18px; }
    .dg-maten li strong { display: block; font-family: var(--font-head); font-size: 16.5px; margin-bottom: 3px; }
    .dg-maten li span { font-size: 14.5px; line-height: 1.6; color: var(--gray-600); }
    .dg-cases.enkel .dg-case { display: grid; grid-template-columns: 1.1fr 1fr; align-items: center; }
    .dg-cases.enkel .dg-case img { height: 100%; max-height: 380px; aspect-ratio: auto; }
    .dg-cases.enkel .dg-case div { padding: 32px; }
    .dg-cases.enkel .dg-case h3 { font-size: 24px; }
    .dg-cases.enkel .dg-case p { font-size: 15.5px; }

    .dg-sub { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; padding: 48px 0; border-top: 1px solid var(--gray-200); }
    .dg-sub:first-of-type { border-top: 0; padding-top: 8px; }
    .dg-sub:nth-of-type(even) .dg-sub-foto { order: 2; }
    .dg-sub-foto { border-radius: 16px; overflow: hidden; aspect-ratio: 4 / 3; background: var(--gray-100); }
    .dg-sub-foto img { width: 100%; height: 100%; object-fit: cover; }
    .dg-sub h3 { font-family: var(--font-head); font-size: clamp(24px, 2.4vw, 32px); letter-spacing: -.035em; margin-bottom: 12px; }
    .dg-sub p { font-size: 15.5px; line-height: 1.7; color: var(--gray-600); margin-bottom: 16px; }
    .dg-punten { list-style: none; display: grid; gap: 8px; margin-bottom: 22px; }
    .dg-punten li { display: flex; gap: 10px; font-size: 15px; }
    .dg-punten svg { width: 17px; height: 17px; color: var(--green); flex-shrink: 0; margin-top: 2px; }
    .dg-sub-acties { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: center; }
    .dg-sub-link { font-family: var(--font-head); font-size: 14px; font-weight: 600; color: var(--green); text-decoration: underline; text-underline-offset: 3px; }

    .dg-stappen { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; counter-reset: stap; list-style: none; }
    .dg-stap { background: var(--white); border: 1px solid var(--gray-200); border-radius: 14px; padding: 22px 20px; }
    .dg-stap::before { counter-increment: stap; content: counter(stap); display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--green); color: #fff; font-family: var(--font-head); font-weight: 700; font-size: 14px; margin-bottom: 14px; }
    .dg-stap h3 { font-family: var(--font-head); font-size: 16px; letter-spacing: -.02em; margin-bottom: 6px; }
    .dg-stap p { font-size: 13.5px; line-height: 1.6; color: var(--gray-600); }
    .dg-noot { margin-top: 20px; font-size: 13px; color: var(--gray-600); }

    .dg-faq { max-width: 820px; }
    .dg-faq details { border-bottom: 1px solid var(--gray-200); }
    .dg-faq summary { list-style: none; cursor: pointer; display: flex; justify-content: space-between; gap: 16px; align-items: center; padding: 20px 0; font-family: var(--font-head); font-size: 17px; font-weight: 600; letter-spacing: -.01em; }
    .dg-faq summary::-webkit-details-marker { display: none; }
    .dg-faq summary::after { content: '+'; font-size: 24px; font-weight: 400; color: var(--green); flex-shrink: 0; transition: transform .2s; }
    .dg-faq details[open] summary::after { transform: rotate(45deg); }
    .dg-faq details p { padding: 0 0 20px; font-size: 15px; line-height: 1.7; color: var(--gray-600); max-width: 720px; }
    .dg-faq-meer { margin-top: 20px; font-size: 14px; color: var(--gray-600); }
    .dg-faq-meer a { color: var(--green); text-decoration: underline; }

    .dg-offerte { background: var(--black); color: var(--white); }
    .dg-offerte .dg-kop p { color: rgba(255,255,255,.65); }
    .dg-offerte-grid { display: grid; grid-template-columns: .8fr 1.2fr; gap: 56px; align-items: start; }
    .dg-offerte-info ul { list-style: none; display: grid; gap: 12px; margin-top: 8px; }
    .dg-offerte-info li { display: flex; gap: 10px; font-size: 15px; color: rgba(255,255,255,.8); }
    .dg-offerte-info svg { width: 17px; height: 17px; color: var(--green); flex-shrink: 0; margin-top: 2px; }
    .dg-offerte-info .dg-contact { margin-top: 28px; font-size: 14px; color: rgba(255,255,255,.6); line-height: 1.7; }
    .dg-offerte-info .dg-contact a { color: #fff; text-decoration: underline; text-underline-offset: 2px; }
    .dg-form { background: var(--white); color: var(--black); border-radius: 18px; padding: 32px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px 18px; }
    .dg-form-snel { display: block; }
    .dg-veld { display: flex; flex-direction: column; gap: 6px; }
    .dg-veld.vol { grid-column: 1 / -1; }
    .dg-veld label, .dg-veld legend { font-family: var(--font-head); font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--gray-600); }
    .dg-veld label .opt, .dg-veld legend .opt { text-transform: none; letter-spacing: 0; font-weight: 400; color: var(--gray-400); }
    .dg-veld input, .dg-veld select, .dg-veld textarea { font-family: var(--font-body); font-size: 16px; color: var(--black); background: var(--gray-50); border: 1.5px solid var(--gray-200); border-radius: 10px; padding: 12px 14px; width: 100%; transition: border-color .2s, background .2s; }
    .dg-veld textarea { min-height: 110px; resize: vertical; }
    .dg-veld input:focus, .dg-veld select:focus, .dg-veld textarea:focus { outline: none; border-color: var(--green); background: #fff; }
    .dg-veld .ongeldig { border-color: #e53e3e; }
    fieldset.dg-veld { border: 0; padding: 0; margin: 0; min-width: 0; }
    .dg-veld .dg-chip { font-family: var(--font-body); font-size: 14px; font-weight: 400; letter-spacing: 0; text-transform: none; color: var(--black); }
    .dg-chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .dg-chip { position: relative; }
    .dg-chip input { position: absolute; opacity: 0; width: 1px; height: 1px; }
    .dg-chip span { display: inline-block; padding: 8px 14px; border: 1.5px solid var(--gray-200); border-radius: var(--radius); font-size: 14px; cursor: pointer; transition: border-color .15s, background .15s, color .15s; }
    .dg-chip input:checked + span { border-color: var(--green); background: var(--green-dim); color: #006b35; font-weight: 600; }
    .dg-chip input:focus-visible + span { outline: 2px solid var(--green); outline-offset: 2px; }
    .dg-honing { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
    .dg-verstuur { grid-column: 1 / -1; display: flex; flex-direction: column; gap: 10px; margin-top: 4px; }
    .dg-verstuur .btn { width: 100%; padding: 16px; }
    .dg-melding { font-size: 14px; color: #e53e3e; min-height: 1em; }
    .dg-privacy { font-size: 12.5px; line-height: 1.6; color: var(--gray-600); }
    .dg-privacy a { color: var(--green); text-decoration: underline; }

    /* Stap 3: logobalk, voorbeeldorders, toepassingen, beloftes, quotes, Benjamin */
    .dg-logobalk { padding: 28px 0; border-bottom: 1px solid var(--gray-200); }
    .dg-logobalk .dg-wrap { display: flex; align-items: center; gap: 24px 48px; flex-wrap: wrap; }
    .dg-logobalk-label { font-family: var(--font-head); font-size: 12px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--gray-600); }
    .dg-logobalk .dg-logos { padding: 0; border: 0; margin: 0; gap: 20px 40px; flex: 1; }
    .dg-orders { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .dg-order { border: 1px solid var(--gray-200); border-radius: 14px; overflow: hidden; background: var(--white); }
    .dg-order-foto { display: block; aspect-ratio: 4 / 3; background: var(--gray-100); }
    .dg-order-foto img { width: 100%; height: 100%; object-fit: cover; }
    .dg-order div { padding: 18px 20px 20px; }
    .dg-order-klant { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--gray-600); }
    .dg-order h3 { font-family: var(--font-head); font-size: 19px; letter-spacing: -.02em; margin: 4px 0 6px; }
    .dg-order p { font-size: 14.5px; color: var(--gray-600); }
    .dg-order .dg-order-prijs { margin-top: 12px; font-family: var(--font-head); font-size: 22px; font-weight: 700; color: var(--black); }
    .dg-order-prijs span { font-family: var(--font-body); font-size: 14px; font-weight: 400; color: var(--gray-600); }
    .dg-orders-noot { margin-top: 18px; font-size: 14.5px; color: var(--gray-600); }
    .dg-toep { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
    .dg-toep article { display: flex; flex-direction: column; border: 1px solid var(--gray-200); border-radius: 16px; overflow: hidden; background: var(--white); }
    .dg-toep .dg-sub-foto { border-radius: 0; }
    .dg-toep-tekst { padding: 20px 22px 24px; display: flex; flex-direction: column; flex: 1; }
    .dg-toep h3 { font-family: var(--font-head); font-size: 20px; letter-spacing: -.025em; margin-bottom: 8px; }
    .dg-toep p { font-size: 14.5px; line-height: 1.65; color: var(--gray-600); margin-bottom: 14px; }
    .dg-toep .dg-punten { margin-bottom: 18px; }
    .dg-toep .dg-punten li { font-size: 14px; }
    .dg-toep .dg-sub-acties { margin-top: auto; }
    .dg-toep-link { font-family: var(--font-head); font-size: 14px; font-weight: 600; color: var(--green); display: inline-flex; align-items: center; gap: 8px; }
    .dg-toep-link svg { width: 14px; height: 14px; }
    .dg-beloftes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
    .dg-belofte { background: var(--white); border: 1px solid var(--gray-200); border-radius: 14px; padding: 22px 20px; }
    .dg-belofte svg { width: 22px; height: 22px; color: var(--green); margin-bottom: 12px; }
    .dg-belofte h3 { font-family: var(--font-head); font-size: 16.5px; letter-spacing: -.02em; margin-bottom: 6px; }
    .dg-belofte p { font-size: 14px; line-height: 1.6; color: var(--gray-600); }
    .dg-quotes { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; margin-top: 28px; }
    .dg-quote { margin: 0; background: var(--gray-50); border-radius: 14px; padding: 22px; }
    .dg-quote p { font-size: 15.5px; line-height: 1.65; }
    .dg-quote .dg-quote-naam { margin-top: 12px; font-size: 13.5px; color: #555; }
    .dg-quote strong { color: var(--black); }
    .dg-benjamin { display: flex; align-items: center; gap: 14px; margin: 4px 0 24px; }
    .dg-benjamin-foto { width: 64px; height: 64px; border-radius: 50%; flex-shrink: 0; background: var(--green); color: #fff; display: grid; place-items: center; font-family: var(--font-head); font-size: 26px; font-weight: 700; overflow: hidden; }
    .dg-benjamin-foto img { width: 100%; height: 100%; object-fit: cover; }
    .dg-benjamin strong { display: block; font-family: var(--font-head); font-size: 17px; }
    .dg-benjamin span { font-size: 14px; color: rgba(255,255,255,.65); }
    .btn-wa svg { width: 18px; height: 18px; }
    .dg-offerte-info .btn-wa { margin-top: 24px; }

    @media (max-width: 1024px) {
      .dg-wrap { padding: 0 40px; }
      .dg-beloftes { grid-template-columns: repeat(2, 1fr); }
      .dg-toep, .dg-orders, .dg-toep.vier { grid-template-columns: 1fr 1fr; }
      .dg-maten { grid-template-columns: 1fr; gap: 28px; }
      .dg-producten { grid-template-columns: repeat(3, 1fr); }
      .dg-stappen { grid-template-columns: repeat(2, 1fr); }
      .dg-offerte-grid { grid-template-columns: 1fr; gap: 32px; }
    }
    @media (max-width: 768px) {
      .dg-wrap { padding: 0 16px; }
      .dg-sectie { padding: 52px 0; }
      .dg-kop { margin-bottom: 24px; }
      .dg-hero-grid { grid-template-columns: 1fr; gap: 0; padding-top: 0; padding-bottom: 32px; }
      .dg-hero-grid > div:first-child { padding-top: 24px; }
      .dg-hero-foto { aspect-ratio: 4 / 3; border-radius: 16px; margin: 24px 0 0; }
      .dg-hero .breadcrumb { display: none; }
      .dg-hero h1 { font-size: 36px; margin-bottom: 14px; }
      .dg-hero-intro { font-size: 15.5px; margin-bottom: 20px; }
      .dg-hero-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
      .dg-hero-btns .btn { padding-left: 10px; padding-right: 10px; }
      .dg-hero-btns .btn { justify-content: center; }
      .dg-feiten { flex-direction: column; gap: 8px; }
      .dg-logobalk { padding: 20px 0; }
      .dg-logobalk .dg-logos { gap: 16px 28px; }
      .dg-logobalk .dg-logos img { max-height: 28px; }
      .dg-toep, .dg-toep.vier, .dg-orders, .dg-beloftes { grid-template-columns: 1fr; gap: 14px; }
      .dg-maten li { grid-template-columns: 36px 1fr; padding: 14px 16px; gap: 12px; }
      .dg-maten li::before { width: 36px; height: 36px; font-size: 16px; }
      .dg-toep .dg-sub-foto { aspect-ratio: 16 / 9; }
      .dg-toep-tekst { padding: 18px 18px 20px; }
      .dg-beloftes { gap: 10px; }
      .dg-belofte { display: grid; grid-template-columns: 22px 1fr; column-gap: 12px; padding: 16px; }
      .dg-belofte svg { grid-row: span 2; margin: 1px 0 0; width: 20px; height: 20px; }
      .dg-tegels { grid-template-columns: 1fr; gap: 10px; }
      .dg-tegel { padding: 16px 18px; }
      .dg-producten { grid-template-columns: repeat(2, 1fr); gap: 12px; }
      .dg-logos { gap: 20px 32px; padding: 8px 0 28px; margin-bottom: 28px; }
      .dg-logos img { max-height: 32px; }
      .dg-cases.enkel .dg-case { grid-template-columns: 1fr; }
      .dg-cases.enkel .dg-case div { padding: 18px; }
      .dg-sub { grid-template-columns: 1fr; gap: 20px; padding: 36px 0; }
      .dg-sub:nth-of-type(even) .dg-sub-foto { order: 0; }
      .dg-stappen { grid-template-columns: 1fr; gap: 10px; }
      .dg-stap { display: grid; grid-template-columns: 32px 1fr; column-gap: 14px; padding: 16px; }
      .dg-stap::before { grid-row: span 2; margin-bottom: 0; }
      .dg-form { grid-template-columns: 1fr; padding: 22px 18px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .dg-tegel, .dg-product-foto img { transition: none; }
    }
"""


def pagina(d, alle, stijl, kop, staart, orders, quotes):
    slug = d["slug"]
    seg = d["segment"]
    url = f"{SITE}/{slug}"
    hero_foto, hero_alt, hw, hh = d["hero"]
    wa = wa_link(d.get("whatsapp", "Hoi Benjamin, ik heb een vraag over een offerte."))

    kaarten = [productkaart(s, alle, d.get("productnamen", {}), seg)[0] for s in d["producten"]]

    toep = []
    for s in d["sub"]:
        punten = "".join(f"<li>{VINK}<span>{e(p)}</span></li>" for p in s["punten"])
        link = f'<a class="dg-sub-link" href="{s["link"][0]}">{e(s["link"][1])}</a>' if s.get("link") else ""
        toep.append(
            f'<article id="{s["id"]}">'
            f'<div class="dg-sub-foto"><img src="{fotopad(s["foto"])}" alt="{e(s["alt"])}" loading="lazy" width="800" height="600"></div>'
            f'<div class="dg-toep-tekst"><h3>{e(s["titel"])}</h3><p>{e(s["tekst"])}</p><ul class="dg-punten">{punten}</ul>'
            f'<div class="dg-sub-acties"><a class="dg-toep-link" href="#offerte" data-sub="{e(s["titel"])}">Vraag een offerte aan {PIJL}</a>{link}</div></div>'
            f'</article>')

    logos = "".join(
        f'<img src="/fotomateriaal/partner-logos/{f}" alt="{e(a)}" style="height:{h}px" loading="lazy">'
        for f, a, h in d["logos"])

    mijn_orders = [o for o in orders if o.get("segment") == seg][:3]
    orders_html = ""
    if mijn_orders:
        orders_html = f"""
<!-- VOORBEELDORDERS (uit data/voorbeeldorders.json) -->
<section class="dg-sectie" aria-labelledby="dg-order-kop">
  <div class="dg-wrap">
    <div class="dg-kop"><h2 id="dg-order-kop">Wat kost het <em>ongeveer?</em></h2><p>Drie echte orders van de afgelopen tijd.</p></div>
    <div class="dg-orders">{"".join(voorbeeldkaart(o) for o in mijn_orders)}</div>
    <p class="dg-orders-noot">Jouw prijs hangt af van aantal, techniek en product. Je krijgt binnen 1 werkdag een offerte.</p>
  </div>
</section>
"""

    beloftes = "".join(f'<div class="dg-belofte">{VINK}<h3>{e(t)}</h3><p>{e(x)}</p></div>' for t, x in BELOFTES)

    def case_beeld(f, t):
        if f.startswith("logo:"):   # nog geen projectfoto: logo op lichte achtergrond
            return (f'<span class="dg-case-logo"><img src="/fotomateriaal/partner-logos/{f[5:]}" alt="{e(t)}" '
                    f'loading="lazy" width="240" height="120"></span>')
        return f'<img src="{fotopad(f)}" alt="{e(t)}" loading="lazy" width="700" height="525">'
    cases = "".join(
        f'<article class="dg-case">{case_beeld(f, t)}'
        f'<div><h3>{e(t)}</h3><p>{e(x)}</p></div></article>' for f, t, x in d["cases"])
    enkel = " enkel" if len(d["cases"]) == 1 else ""
    mijn_quotes = [q for q in quotes if q.get("segment") == seg]
    quotes_html = ""
    if mijn_quotes:
        quotes_html = '<div class="dg-quotes">' + "".join(
            f'<blockquote class="dg-quote"><p>“{e(q["tekst"])}”</p><p class="dg-quote-naam"><strong>{e(q["naam"])}</strong>'
            + (f', {e(q["functie"])}' if q.get("functie") else "")
            + (f' · {e(q["organisatie"])}' if q.get("organisatie") else "")
            + '</p></blockquote>' for q in mijn_quotes) + '</div>'
    projecten_html = ""
    if cases or quotes_html:
        projecten_html = f"""
<!-- PROJECTEN EN QUOTES -->
<section class="dg-sectie" aria-labelledby="dg-case-kop">
  <div class="dg-wrap">
    <div class="dg-kop"><h2 id="dg-case-kop">Zo zag het <em>eruit bij</em></h2></div>
    <div class="dg-cases{enkel}">{cases}</div>{quotes_html}
    <p class="dg-meer"><a href="/projecten">Meer projecten bekijken {PIJL}</a></p>
  </div>
</section>
"""

    stappen = "".join(f'<li class="dg-stap"><h3>{e(t)}</h3><p>{e(x)}</p></li>' for t, x in WERKWIJZE)
    faq = "".join(f"<details><summary>{e(v)}</summary><p>{e(a)}</p></details>" for v, a in d["faq"])
    faq_ld = json.dumps({
        "@context": "https://schema.org", "@type": "FAQPage",
        "mainEntity": [{"@type": "Question", "name": v, "acceptedAnswer": {"@type": "Answer", "text": a}}
                       for v, a in d["faq"]],
    }, ensure_ascii=False)
    kruimel_ld = json.dumps({
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": d["menu"], "item": url},
        ]}, ensure_ascii=False)
    feiten = "".join(f"<li>{VINK}<span>{e(f)}</span></li>" for f in d["feiten"])
    plaats = f' data-plaatshouder="{d["hero_plaatshouder"]}"' if d.get("hero_plaatshouder") else ""
    extra = d.get("extra_blok", "")
    if d.get("maten_blok"):
        extra += MATEN_BLOK

    return f"""<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <!-- Cookiemelding + Google-tag (Consent Mode v2) + Meta Pixel na toestemming -->
  <script src="/consent.js"></script>
  <title>{e(d["titel"])}</title>
  <meta name="description" content="{e(d["omschrijving"])}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="{url}" />
  <link rel="icon" type="image/png" href="/fotomateriaal/partner-logos/favicon.png" />
  <meta property="og:type" content="website">
  <meta property="og:url" content="{url}">
  <meta property="og:title" content="{e(d["titel"])}">
  <meta property="og:description" content="{e(d["omschrijving"])}">
  <meta property="og:image" content="{SITE}{FOTO}{hero_foto}">
  <meta property="og:locale" content="nl_NL">
  <meta property="og:site_name" content="Hockeypolo">
  <link rel="preload" as="font" type="font/woff2" href="/fonts/space-grotesk-v22-latin-700.woff2" crossorigin />
  <link rel="preload" as="font" type="font/woff2" href="/fonts/inter-v20-latin-regular.woff2" crossorigin />
  <script type="application/ld+json">{faq_ld}</script>
  <script type="application/ld+json">{kruimel_ld}</script>
  <style>{stijl}{CSS}  </style>
  <script defer src="/_vercel/insights/script.js"></script>
</head>
<body data-segment="{seg}">

{kop}

<div class="page">
<!-- AUTOMATISCH GEGENEREERD door scripts/genereer-doelgroeppaginas.py — teksten in scripts/doelgroepteksten.py, orders en quotes in data/ -->

<!-- 1. HERO -->
<header class="dg-hero">
  <div class="dg-wrap dg-hero-grid">
    <div>
      <div class="breadcrumb"><a href="/">Home</a> <i>/</i> <span>{e(d["menu"])}</span></div>
      <span class="lbl">{e(d["label"])}</span>
      <h1>{d["h1"]}</h1>
      <p class="dg-hero-intro">{e(d["intro"])}</p>
      <div class="dg-hero-btns">
        <a href="#offerte" class="btn btn-green">Offerte aanvragen {PIJL}</a>
        <a href="{e(wa)}" class="btn btn-outline-white btn-wa" target="_blank" rel="noopener">{WA_ICOON} WhatsApp Benjamin</a>
      </div>
      <ul class="dg-feiten">{feiten}</ul>
    </div>
    <div class="dg-hero-foto"{plaats}><img src="{FOTO}{hero_foto}" alt="{e(hero_alt)}" width="{hw}" height="{hh}" fetchpriority="high"></div>
  </div>
</header>

<!-- 2. LOGOBALK -->
<section class="dg-logobalk" aria-label="Zij gingen je voor">
  <div class="dg-wrap"><span class="dg-logobalk-label">Zij gingen je voor</span><div class="dg-logos">{logos}</div></div>
</section>
{orders_html}
<!-- 3. PRODUCTEN -->
<section class="dg-sectie" id="producten" aria-labelledby="dg-prod-kop">
  <div class="dg-wrap">
    <div class="dg-kop"><h2 id="dg-prod-kop">Meest <em>gevraagd</em></h2><p>Alles met jullie logo, geborduurd of bedrukt. Klik voor kleuren, prijzen en details.</p></div>
    <div class="dg-producten">{"".join(kaarten)}</div>
    <p class="dg-meer"><a href="/producten?doelgroep={seg}">Bekijk het hele assortiment {PIJL}</a></p>
  </div>
</section>

<!-- 4. TOEPASSINGEN -->
<section class="dg-sectie grijs" id="toepassingen" aria-labelledby="dg-sub-kop">
  <div class="dg-wrap">
    <div class="dg-kop"><h2 id="dg-sub-kop">{e(d["sub_kop"])}</h2></div>
    <div class="dg-toep{' vier' if len(toep) == 4 else ''}">{"".join(toep)}</div>
  </div>
</section>
{extra}
<!-- 5. PARTNERBELOFTES -->
<section class="dg-sectie" aria-labelledby="dg-belofte-kop">
  <div class="dg-wrap">
    <div class="dg-kop"><h2 id="dg-belofte-kop">Een partner, <em>geen webshop</em></h2></div>
    <div class="dg-beloftes">{beloftes}</div>
  </div>
</section>
{projecten_html}
<!-- 6. WERKWIJZE -->
<section class="dg-sectie grijs" aria-labelledby="dg-werk-kop">
  <div class="dg-wrap">
    <div class="dg-kop"><h2 id="dg-werk-kop">Zo <em>werkt het</em></h2></div>
    <ol class="dg-stappen">{stappen}</ol>
    <p class="dg-noot">* Na akkoord op de digitale proef. Afhankelijk van product, aantal en drukte; heb je een harde datum, zet die dan in je aanvraag.</p>
  </div>
</section>

<!-- 7. VEELGESTELDE VRAGEN -->
<section class="dg-sectie" aria-labelledby="dg-faq-kop">
  <div class="dg-wrap">
    <div class="dg-kop"><h2 id="dg-faq-kop">Veelgestelde <em>vragen</em></h2></div>
    <div class="dg-faq">{faq}</div>
    <p class="dg-faq-meer">Staat je vraag er niet bij? Bekijk <a href="/faq">alle veelgestelde vragen</a> of stel hem in het formulier hieronder.</p>
  </div>
</section>

<!-- 8. SNELLE AANVRAAG -->
<section class="dg-sectie dg-offerte" id="offerte" aria-labelledby="dg-off-kop">
  <div class="dg-wrap dg-offerte-grid">
    <div class="dg-offerte-info">
      <div class="dg-kop"><span class="lbl">Vrijblijvend</span><h2 id="dg-off-kop" style="color:#fff">Vraag een <em>offerte</em> aan</h2><p>Vertel kort wat je zoekt. Je krijgt binnen 1 werkdag een voorstel met prijs en levertijd.</p></div>
      <div class="dg-benjamin"><div class="dg-benjamin-foto" data-plaatshouder="foto-benjamin" aria-hidden="true">B</div><div><strong>Benjamin</strong><span>Je vaste aanspreekpunt bij Hockeypolo</span></div></div>
      <ul>
        <li>{VINK}<span>Gratis ontwerp en digitale proef</span></li>
        <li>{VINK}<span>Heldere offerte, geen verplichtingen</span></li>
        <li>{VINK}<span>Sinds 2005, 500+ projecten</span></li>
      </ul>
      <a href="{e(wa)}" class="btn btn-outline-white btn-wa" target="_blank" rel="noopener">{WA_ICOON} Liever appen? WhatsApp Benjamin</a>
      <p class="dg-contact">Of bel <a href="tel:+31614200114">+31 6 14200114</a> of mail <a href="mailto:info@hockeypolo.com">info@hockeypolo.com</a>.</p>
    </div>

    <div class="dg-form dg-form-snel">
      <div class="hp-aanvraag" data-segment="{seg}" data-formulier="Doelgroeppagina"></div>
    </div>
  </div>
</section>
</div>

{staart}
<script src="/snelle-aanvraag.js" defer></script>
<script>
// Klik op een toepassing: zet die alvast in "Wat en hoeveel"
document.addEventListener('click', function (e) {{
  var a = e.target.closest && e.target.closest('[data-sub]');
  var wat = document.querySelector('.hp-aanvraag textarea[name="wat"]');
  if (a && wat && !wat.value.trim()) wat.value = a.dataset.sub + ': ';
}});
</script>
</body>
</html>
"""


def main():
    alle = producten()
    stijl, kop, staart = onderdelen()
    orders, quotes = lees_json(ORDERS), lees_json(QUOTES)
    for d in DOELGROEPEN:
        uit = WORTEL / f"{d['slug']}.html"
        uit.write_text(pagina(d, alle, stijl, kop, staart, orders, quotes), encoding="utf-8")
        print(f"{uit.name} geschreven")


if __name__ == "__main__":
    main()
