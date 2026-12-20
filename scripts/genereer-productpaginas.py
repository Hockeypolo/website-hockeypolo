#!/usr/bin/env python3
"""
Genereert producten-{slug}.html voor alle 27 producten met nieuwe fotografie.

Sjabloon = het bestaande producten-polos.html. Daaruit worden navbar, footer,
CSS en de USP-balk hergebruikt; alleen de productspecifieke delen worden
vervangen. Zo blijft de pagina identiek aan de rest van de site.

Nieuw t.o.v. de oude pagina's: galerij met alle hoeken, klikbare kleurstalen
die de hele fotoset wisselen, en modelfoto's vooraan.

    python3 scripts/genereer-productpaginas.py
"""

import html
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from productteksten import OVER  # noqa: E402
from productprojecten import PROJECTEN  # noqa: E402
import urllib.parse  # noqa: E402

WORTEL = Path(__file__).resolve().parent.parent
# Vast sjabloon, NIET producten-polos.html: dat bestand wordt door dit script
# zelf overschreven, waardoor een tweede run zijn eigen invoer kapotmaakt.
SJABLOON = Path(__file__).resolve().parent / "sjabloon-productpagina.html"

# Producten die alleen geborduurd kunnen worden: titel zegt "borduren" i.p.v. "bedrukken"
ALLEEN_BORDUREN = {"handdoeken": "borduren"}
DATA = WORTEL / "producten-data.js"
ORDERS = WORTEL / "data" / "voorbeeldorders.json"

# Labels voor alt-teksten en miniatuur-titels
SHOTLABELS = {
    "1_voorkant": "Voorkant", "2_achterkant": "Achterkant", "3_driekwart": "Driekwart",
    "4_gevouwen": "Gevouwen", "5_closeup_logo": "Detail logo", "6_closeup_stof": "Detail stof",
    "1_bovenaanzicht": "Bovenaanzicht", "2_driekwart": "Driekwart",
    "3_closeup_logo": "Detail logo", "4_closeup_zool": "Detail zool",
    "1_hangend_voorkant": "Hangend", "2_wapperend": "Wapperend",
    "4_closeup_logo": "Detail logo", "5_closeup_ringen": "Detail ringen",
    "1_dubbelgevouwen": "Dubbelgevouwen", "2_volledig_uitgelegd": "Uitgelegd",
    "4_closeup_breisel": "Detail breisel", "5_gedrapeerd": "Gedrapeerd",
    "3_achterkant": "Achterkant",
}


def e(s):
    return html.escape(str(s), quote=True)


def label(shot):
    if shot.startswith("model_"):
        return "In beweging" if shot.endswith("_beweging") else "Op model"
    return SHOTLABELS.get(shot, shot)


def laad_producten():
    js = DATA.read_text(encoding="utf-8")
    m = re.search(r"window\.HP_PRODUCTEN = (\[.*?\]);\n", js, re.S)
    return json.loads(m.group(1))


# ── Extra CSS + JS die op elke productpagina komt ────────────────────────
EXTRA_CSS = """
    /* ═══ Kleurkiezer + galerij (catalogus) ═══════════════════════ */
    .kleur-kiezer { margin-bottom: 22px; }
    .kleur-kop { font-family:var(--font-head); font-size:13px; font-weight:600;
      margin-bottom:10px; display:flex; align-items:baseline; gap:8px; flex-wrap:wrap; }
    .kleur-aantal { font-size:12px; font-weight:400; color:var(--gray-400); }
    .kleur-stalen { display:flex; flex-wrap:wrap; gap:8px; max-width:420px; }
    .kleur-staal { width:28px; height:28px; border-radius:50%; background:var(--sw);
      border:1px solid rgba(0,0,0,.16); padding:0; cursor:pointer;
      transition:transform .15s var(--ease), box-shadow .15s; }
    .kleur-staal:hover { transform:scale(1.12); }
    .kleur-staal:focus-visible { outline:2px solid var(--green); outline-offset:3px; }
    .kleur-staal.is-actief { box-shadow:0 0 0 2px #fff, 0 0 0 4px var(--green); }

    /* Hoofdfoto: volledig in beeld, niet bijgesneden.
       height:auto is nodig omdat een height-attribuut op de <img> anders de
       CSS aspect-ratio overrulet en de foto tot 1200px uitrekt.
       Productfoto's zijn 1:1, modelfoto's 4:5 — vandaar de is-portret-variant. */
    .product-detail-hero-img { height:auto; object-fit:contain; background:var(--gray-100); }
    .product-detail-hero-img.is-portret { aspect-ratio:4/5; }

    .product-detail-gallery { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-top:12px; }
    .product-detail-gallery button { padding:0; border:none; background:none; cursor:pointer; border-radius:10px; }
    .product-detail-gallery img { width:100%; height:auto; aspect-ratio:1; object-fit:contain;
      border-radius:10px; background:var(--gray-100); display:block; }
    .product-detail-gallery button.is-actief img { outline:2px solid var(--green); outline-offset:2px; }
    .product-detail-gallery button:focus-visible img { outline:2px solid var(--black); outline-offset:2px; }
    @media (max-width:640px){ .kleur-staal{ width:26px; height:26px; } }

    /* PRODUCT-CSS */
    /* ═══ Stap 4: knoppen, voorbeeldorders, projecten, snelle aanvraag ═══ */
    .pd-ctas { display:flex; gap:12px; flex-wrap:wrap; margin:26px 0 8px; }
    .pd-wa svg { width:18px; height:18px; }
    .pd-sectie { padding:72px 0; }
    .pd-sectie.grijs { background:var(--gray-50); }
    .pd-wrap { max-width:1200px; margin:0 auto; padding:0 80px; }
    .pd-kop { margin-bottom:28px; max-width:680px; }
    .pd-kop h2 { font-family:var(--font-head); font-size:clamp(26px,2.8vw,38px); font-weight:700; letter-spacing:-.04em; line-height:1.1; }
    .pd-kop h2 em { font-style:normal; color:var(--green); }
    .pd-kop p { margin-top:10px; font-size:15.5px; line-height:1.65; color:var(--gray-600); }
    .pd-kaarten { display:grid; grid-template-columns:repeat(3,1fr); gap:20px; }
    .pd-kaart { border:1px solid var(--gray-200); border-radius:14px; overflow:hidden; background:var(--white); }
    .pd-kaart-foto { display:block; aspect-ratio:4/3; background:var(--gray-100); }
    .pd-kaart-foto img { width:100%; height:100%; object-fit:cover; }
    .pd-kaart > div { padding:16px 18px 20px; }
    .pd-kaart-label { font-size:11.5px; font-weight:600; letter-spacing:.07em; text-transform:uppercase; color:var(--green); }
    .pd-kaart h3 { font-family:var(--font-head); font-size:18px; letter-spacing:-.02em; margin:4px 0 6px; }
    .pd-kaart p { font-size:14px; line-height:1.6; color:var(--gray-600); }
    .pd-kaart .pd-prijs { margin-top:10px; font-family:var(--font-head); font-size:21px; font-weight:700; color:var(--black); }
    .pd-prijs span { font-family:var(--font-body); font-size:14px; font-weight:400; color:var(--gray-600); }
    .pd-noot { margin-top:16px; font-size:14px; color:var(--gray-600); }
    .pd-offerte { background:var(--black); color:var(--white); }
    .pd-offerte-grid { display:grid; grid-template-columns:.8fr 1.2fr; gap:56px; align-items:start; }
    .pd-offerte .pd-kop h2 { color:#fff; }
    .pd-offerte .pd-kop p { color:rgba(255,255,255,.65); }
    .pd-benjamin { display:flex; align-items:center; gap:14px; margin:4px 0 22px; }
    .pd-benjamin-foto { width:60px; height:60px; border-radius:50%; flex-shrink:0; background:var(--green); color:#fff; display:grid; place-items:center; font-family:var(--font-head); font-size:24px; font-weight:700; overflow:hidden; }
    .pd-benjamin strong { display:block; font-family:var(--font-head); font-size:16px; }
    .pd-benjamin span { font-size:14px; color:rgba(255,255,255,.65); }
    .pd-offerte-info .pd-contact { margin-top:22px; font-size:14px; color:rgba(255,255,255,.6); line-height:1.7; }
    .pd-offerte-info .pd-contact a { color:#fff; text-decoration:underline; text-underline-offset:2px; }
    .pd-form { background:var(--white); color:var(--black); border-radius:18px; padding:32px; }
    @media (max-width:1024px){ .pd-wrap{ padding:0 40px; } .pd-offerte-grid{ grid-template-columns:1fr; gap:28px; } .pd-kaarten{ grid-template-columns:1fr 1fr; } }
    @media (max-width:640px){ .pd-wrap{ padding:0 16px; } .pd-sectie{ padding:48px 0; } .pd-kaarten{ display:flex; overflow-x:auto; scroll-snap-type:x mandatory; gap:12px; margin:0 -16px; padding:0 16px 6px; scrollbar-width:none; } .pd-kaart{ flex:0 0 78%; scroll-snap-align:start; }
      .pd-form{ padding:22px 18px; } .pd-ctas .btn{ flex:1 1 100%; justify-content:center; } }
    /* /PRODUCT-CSS */
"""

EXTRA_JS = """
<!-- PRODUCTSCRIPTS -->
<script src="/producten-data.js" defer></script>
<script src="/snelle-aanvraag.js" defer></script>
<script>
// ?doelgroep=: voorbeeldorders en projecten van die doelgroep vooraan
(function () {
  var d = new URLSearchParams(location.search).get('doelgroep') || (window.hpSegment ? window.hpSegment() : '');
  if (!d) return;
  document.querySelectorAll('.pd-kaarten').forEach(function (lijst) {
    Array.prototype.slice.call(lijst.children)
      .filter(function (k) { return k.dataset.segment === d; })
      .reverse().forEach(function (k) { lijst.insertBefore(k, lijst.firstChild); });
  });
})();
</script>
<script>
// Kleurwissel + galerij. Werkt op HP_PRODUCTEN uit producten-data.js.
document.addEventListener('DOMContentLoaded', function () {
  var slug = document.body.dataset.product;
  var p = (window.HP_PRODUCTEN || []).find(function (x) { return x.slug === slug; });
  if (!p) return;

  var hero    = document.getElementById('pd-hero');
  var galerij = document.getElementById('pd-galerij');
  var naamEl  = document.getElementById('pd-kleurnaam');
  var stalen  = document.querySelectorAll('.kleur-staal');
  var actief  = p.kleuren[0];

  function foto(k, shot, maat) {
    return window.hpFoto(p.fotomap, k.slug, shot, maat);
  }
  // 1200px bestaat alleen voor de hoofdfoto en de modelfoto's
  function heeftGroot(k, shot) { return (k.groot || []).indexOf(shot) !== -1; }

  function toonShot(k, shot) {
    hero.src = foto(k, shot, heeftGroot(k, shot) ? 1200 : 600);
    hero.alt = p.naam + ' — ' + k.naam;
    hero.classList.toggle('is-portret', shot.indexOf('model_') === 0);
    galerij.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('is-actief', b.dataset.shot === shot);
    });
  }

  function bouwGalerij(k) {
    var shots = (k.modelfotos || []).concat(k.fotos);   // modelfoto vooraan
    galerij.innerHTML = shots.map(function (s) {
      // Geen width/height-attributen: die zouden de CSS aspect-ratio overrulen.
      // De vaste aspect-ratio in de CSS voorkomt al dat de layout verspringt.
      return '<button type="button" data-shot="' + s + '" aria-label="' + s + '">' +
             '<img src="' + foto(k, s, 300) + '" alt="" loading="lazy" /></button>';
    }).join('');
    toonShot(k, shots[0]);
  }

  function kies(k) {
    actief = k;
    naamEl.textContent = k.naam;
    stalen.forEach(function (b) {
      var aan = b.dataset.kleur === k.slug;
      b.classList.toggle('is-actief', aan);
      b.setAttribute('aria-checked', aan ? 'true' : 'false');
    });
    bouwGalerij(k);
    var q = new URLSearchParams(location.search); q.set('kleur', k.slug);   // andere parameters (doelgroep, utm, gclid) blijven staan
    history.replaceState(null, '', '?' + q.toString() + location.hash);
  }

  stalen.forEach(function (b) {
    b.addEventListener('click', function () {
      var k = p.kleuren.find(function (x) { return x.slug === b.dataset.kleur; });
      if (k) kies(k);
    });
  });

  galerij.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (b) toonShot(actief, b.dataset.shot);
  });

  // Deelbare kleur via ?kleur=
  var gevraagd = new URLSearchParams(location.search).get('kleur');
  var start = gevraagd && p.kleuren.find(function (x) { return x.slug === gevraagd; });
  kies(start || p.kleuren[0]);
});
</script>
<!-- /PRODUCTSCRIPTS -->
"""


WA_ICOON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>'
PIJL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M3 8h10M8 3l5 5-5 5"/></svg>'
SEGMENT_LABEL = {"bedrijven": "Bedrijf", "studenten": "Studenten", "evenementen": "Evenement"}


def euro(x):
    return f"{float(x):,.2f}".replace(",", " ").replace(".", ",").replace(" ", ".")


def lees_orders():
    return json.loads(ORDERS.read_text(encoding="utf-8")) if ORDERS.exists() else []


def extra_secties(p, orders):
    naam, slug = p["naam"], p["slug"]
    wa = "https://wa.me/31614200114?text=" + urllib.parse.quote(f"Hoi Benjamin, ik heb een vraag over {naam}.")
    uit = ""
    mijn = [o for o in orders if o.get("productSlug") == slug]
    if mijn:
        kaarten = "".join(
            f'<article class="pd-kaart" data-segment="{e(o.get("segment", ""))}">'
            + (f'<span class="pd-kaart-foto"><img src="{e(o["foto"])}" alt="{e(o["product"])}" loading="lazy" width="600" height="450"></span>' if o.get("foto") else "")
            + f'<div><span class="pd-kaart-label">{e(o.get("klant") or SEGMENT_LABEL.get(o.get("segment"), ""))}</span>'
            f'<h3>{e(o["aantal"])} × {e(o["product"])}</h3><p>{e(o["techniek"])}</p>'
            f'<p class="pd-prijs">± € {euro(o["prijsPerStuk"])} <span>per stuk</span></p></div></article>'
            for o in mijn)
        uit += f"""
<!-- ═══ VOORBEELDORDERS (data/voorbeeldorders.json) ═══ -->
<section class="pd-sectie" aria-labelledby="pd-order-kop">
  <div class="pd-wrap">
    <div class="pd-kop"><h2 id="pd-order-kop">Wat kost het <em>ongeveer?</em></h2></div>
    <div class="pd-kaarten">{kaarten}</div>
    <p class="pd-noot">Jouw prijs hangt af van aantal, techniek en product. Je krijgt binnen 1 werkdag een offerte.</p>
  </div>
</section>
"""
    projecten = PROJECTEN.get(slug, [])
    if projecten:
        kaarten = "".join(
            f'<article class="pd-kaart" data-segment="{s}"><span class="pd-kaart-foto"><img src="{f}" alt="{e(k)}: {e(t)}" loading="lazy" width="700" height="525"></span>'
            f'<div><span class="pd-kaart-label">{e(SEGMENT_LABEL[s])}</span><h3>{e(k)}</h3><p>{e(t)}</p></div></article>'
            for f, k, s, t in projecten)
        uit += f"""
<!-- ═══ ZO ZAG HET ERUIT BIJ (scripts/productprojecten.py) ═══ -->
<section class="pd-sectie grijs" aria-labelledby="pd-proj-kop">
  <div class="pd-wrap">
    <div class="pd-kop"><h2 id="pd-proj-kop">Zo zag het <em>eruit bij</em></h2></div>
    <div class="pd-kaarten">{kaarten}</div>
  </div>
</section>
"""
    uit += f"""
<!-- ═══ SNELLE AANVRAAG ═══ -->
<section class="pd-sectie pd-offerte" id="offerte" aria-labelledby="pd-off-kop">
  <div class="pd-wrap pd-offerte-grid">
    <div class="pd-offerte-info">
      <div class="pd-kop"><span class="lbl">Vrijblijvend</span><h2 id="pd-off-kop">Vraag een prijs aan voor <em>{e(naam)}</em></h2><p>Vertel kort wat je zoekt. Je krijgt binnen 1 werkdag een voorstel met prijs en levertijd.</p></div>
      <div class="pd-benjamin"><div class="pd-benjamin-foto" data-plaatshouder="foto-benjamin" aria-hidden="true">B</div><div><strong>Benjamin</strong><span>Je vaste aanspreekpunt bij Hockeypolo</span></div></div>
      <a href="{e(wa)}" class="btn btn-outline-white pd-wa" target="_blank" rel="noopener">{WA_ICOON} WhatsApp Benjamin</a>
      <p class="pd-contact">Of bel <a href="tel:+31614200114">+31 6 14200114</a> of mail <a href="mailto:info@hockeypolo.com">info@hockeypolo.com</a>.</p>
    </div>
    <div class="pd-form"><div class="hp-aanvraag" data-product="{e(naam)}" data-formulier="Productpagina"></div></div>
  </div>
</section>
"""
    return uit, wa


def bouw_pagina(sjabloon: str, p: dict, orders=()) -> str:
    k = p["kleuren"][0]
    naam, over_titel, over_alineas = p["naam"], OVER[p["slug"]][0], OVER[p["slug"]][1]
    hoofdshot = (k.get("modelfotos") or k["fotos"])[0]
    hero_maat = 1200 if hoofdshot in k.get("groot", []) else 600
    hero_pad = f"/productfotos/{p['fotomap']}/{k['slug']}/{hoofdshot}-{hero_maat}.webp"
    portret = " is-portret" if hoofdshot.startswith("model_") else ""

    t = sjabloon
    # Handdoeken kunnen alleen geborduurd worden; de rest wordt (ook) bedrukt
    werkwoord = ALLEEN_BORDUREN.get(p["slug"], "bedrukken")

    # ── <head> ──
    t = re.sub(r"<title>.*?</title>",
               f"<title>{e(naam)} {werkwoord} met eigen logo | Hockeypolo</title>", t, count=1)
    t = re.sub(r'(<meta name="description" content=")[^"]*(")',
               lambda m: m.group(1) + e(p["omschrijving"]) + m.group(2), t, count=1)
    t = re.sub(r'(<link rel="canonical" href="https://www\.hockeypolo\.com/producten/)[^"]*(")',
               lambda m: m.group(1) + p["slug"] + m.group(2), t, count=1)
    t = re.sub(r'(<meta property="og:url" content="https://www\.hockeypolo\.com/producten/)[^"]*(")',
               lambda m: m.group(1) + p["slug"] + m.group(2), t, count=1)
    t = re.sub(r'(<meta property="og:title" content=")[^"]*(")',
               lambda m: m.group(1) + e(naam) + f" {werkwoord} met eigen logo | Hockeypolo" + m.group(2), t, count=1)
    t = re.sub(r'(<meta property="og:description" content=")[^"]*(")',
               lambda m: m.group(1) + e(p["omschrijving"]) + m.group(2), t, count=1)
    t = re.sub(r'(<meta property="og:image" content="https://www\.hockeypolo\.com)[^"]*(")',
               lambda m: m.group(1) + hero_pad + m.group(2), t, count=1)
    # Kruimelpad (BreadcrumbList) voor Google
    kruimel = json.dumps({
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.hockeypolo.com/"},
            {"@type": "ListItem", "position": 2, "name": "Producten", "item": "https://www.hockeypolo.com/producten"},
            {"@type": "ListItem", "position": 3, "name": naam, "item": "https://www.hockeypolo.com/producten/" + p["slug"]},
        ]}, ensure_ascii=False)
    t = re.sub(r'\n  <script type="application/ld\+json" id="ld-kruimel">.*?</script>', "", t, flags=re.S)
    t = t.replace("\n  <style>", '\n  <script type="application/ld+json" id="ld-kruimel">' + kruimel + "</script>\n  <style>", 1)
    # preload wijst naar de nieuwe hero
    t = re.sub(r'(<link rel="preload" as="image" href=")[^"]*(")',
               lambda m: m.group(1) + hero_pad + m.group(2), t, count=1)

    # ── extra CSS vlak vóór het einde van de eerste <style> ──
    t = t.replace("\n  </style>", EXTRA_CSS + "\n  </style>", 1)

    # ── body krijgt het product mee voor de JS ──
    t = t.replace("<body>", f'<body data-product="{p["slug"]}">', 1)

    # ── hero ──
    t = re.sub(r"(<i>/</i> <span>)[^<]*(</span></div>)",
               lambda m: m.group(1) + e(naam) + m.group(2), t, count=1)
    t = re.sub(r"<h1>.*?</h1>", f"<h1>{e(naam)} {werkwoord} met eigen logo</h1>", t, count=1)
    t = re.sub(r"(<h1>.*?</h1>\s*<p>).*?(</p>)",
               lambda m: m.group(1) + e(p["omschrijving"]) + m.group(2), t, count=1, flags=re.S)

    # ── media-kolom ──
    # Geen width/height-attributen: die overrulen de CSS aspect-ratio en rekken
    # de foto uit. De aspect-ratio in de CSS zorgt zelf voor een stabiele layout.
    media = f"""<img src="{hero_pad}" alt="{e(naam)} — {e(k['naam'])}" id="pd-hero"
             class="product-detail-hero-img{portret}" fetchpriority="high" />
        <div class="product-detail-gallery" id="pd-galerij"></div>"""
    t = re.sub(r'<img src="[^"]*" alt="[^"]*" class="product-detail-hero-img" />\s*'
               r'(<div class="product-detail-gallery">.*?</div>)?',
               media, t, count=1, flags=re.S)

    # ── kleurkiezer vóór de min-afname-pill ──
    stalen = "".join(
        f'<button type="button" class="kleur-staal" role="radio" aria-checked="false" '
        f'data-kleur="{kk["slug"]}" style="--sw:{kk["hex"]}" '
        f'aria-label="{e(kk["naam"])}" title="{e(kk["naam"])}"></button>'
        for kk in p["kleuren"]
    )
    n = len(p["kleuren"])
    kiezer = f"""<div class="kleur-kiezer">
        <div class="kleur-kop">Kleur: <strong id="pd-kleurnaam">{e(k['naam'])}</strong>
          <span class="kleur-aantal">{'1 kleur' if n == 1 else f'{n} kleuren beschikbaar'}</span></div>
        <div class="kleur-stalen" role="radiogroup" aria-label="Kies een kleur">{stalen}</div>
      </div>
      <div class="product-card-minafname">Min. afname {p['minQty']} stuks</div>"""
    t = re.sub(r'<div class="product-card-minafname">Min\. afname \d+ stuks</div>',
               kiezer, t, count=1)

    # ── kenmerk-chips ──
    chips = "\n".join(
        '          <div class="proj-detail-item"><svg viewBox="0 0 24 24">'
        '<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>' + e(s) + "</div>"
        for s in p["kenmerken"]
    )
    t = re.sub(r'(<div class="proj-details">\n).*?(\n      </div>)',
               lambda m: m.group(1) + chips + m.group(2), t, count=1, flags=re.S)

    # ── Over-tekst ──
    alineas = "\n".join(f"      <p>{e(a)}</p>" for a in over_alineas)
    t = re.sub(r'(<div class="product-detail-copy">\s*<h2>).*?(</h2>).*?(\n      </div>)',
               lambda m: m.group(1) + e(over_titel) + m.group(2) + "\n" + alineas + m.group(3),
               t, count=1, flags=re.S)

    # ── CTA-kop onderaan ──
    t = re.sub(r"(<h2>Vraag een offerte aan voor <em>).*?(</em></h2>)",
               lambda m: m.group(1) + e(naam) + m.group(2), t, count=1)

    # ── Knoppen in de infokolom: offerte + WhatsApp ──
    secties, wa = extra_secties(p, orders)
    t = re.sub(r'<div class="product-detail-ctas">.*?</div>',
               f'<div class="product-detail-ctas pd-ctas"><a href="#offerte" class="btn btn-green">Vraag een prijs aan {PIJL}</a>'
               f'<a href="{e(wa)}" class="btn btn-outline pd-wa" target="_blank" rel="noopener">{WA_ICOON} WhatsApp Benjamin</a></div>',
               t, count=1, flags=re.S)
    # ── CTA-sectie onderaan vervangen door voorbeeldorders, projecten en snelle aanvraag ──
    t, n = re.subn(r'<!-- ═══ CTA SECTION ═══ -->\s*<div class="cta-section">.*?\n</div>\n(?=</div>)',
                   lambda m: secties.lstrip("\n"), t, count=1, flags=re.S)
    assert n == 1, "CTA-sectie niet gevonden"

    # ── JS vlak voor </body> ──
    t = t.replace("</body>", EXTRA_JS + "</body>", 1)
    return t


def main():
    producten = laad_producten()
    sjabloon = SJABLOON.read_text(encoding="utf-8")
    orders = lees_orders()
    for p in producten:
        pad = WORTEL / f"producten-{p['slug']}.html"
        nieuw = "bestaand" if pad.exists() else "NIEUW"
        pad.write_text(bouw_pagina(sjabloon, p, orders), encoding="utf-8")
        print(f"  {pad.name:<44} {len(p['kleuren']):>2} kleuren  {nieuw}")
    print(f"\n{len(producten)} pagina's geschreven")


if __name__ == "__main__":
    main()
