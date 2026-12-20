"""
Centrale lijst van de losse pagina's die uit bron/site.html worden gebouwd.

Gebruikt door:
  - scripts/genereer-paginas.py  (bouwt de HTML-bestanden)
  - scripts/genereer-routes.py   (rewrites in vercel.json + sitemap.xml)

Per pagina:
  id      : het page-id in bron/site.html (<div class="page" id="page-ID">)
  bestand : uitvoerbestand in de root van de site
  pad     : publieke URL (zonder slash aan het eind)
  titel   : <title> / og:title
  omschr  : meta description / og:description
  index   : False = noindex + niet in de sitemap
  kruimel : naam in de BreadcrumbList (None = geen kruimelpad)
"""

DOMEIN = "https://www.hockeypolo.com"

BLOG = [
    # (page-id, slug)
    ("blog-artikel-6", "lustrum-merchandise-laten-maken"),
    ("blog-artikel-5", "werkkleding-als-marketingtool"),
    ("blog-artikel-1", "perfecte-clubmerch-kiezen"),
    ("blog-artikel-2", "bedrukken-of-borduren"),
    ("blog-artikel-3", "project-phia-rotterdam-2025"),
    ("blog-artikel-4", "duurzame-teamkleding-trends"),
]

PAGINAS = [
    dict(id="home", bestand="index.html", pad="/",
         titel="Hockeypolo | Maatwerk Merchandise voor Clubs & Bedrijven · Rotterdam",
         omschr="Merchandise op maat voor sportclubs, studentenverenigingen en bedrijven. Eigen logo, kleuren en ontwerp op polo's, hoodies, sjaals en meer. Al sinds 2005 vanuit Rotterdam.",
         kruimel=None),
    dict(id="producten", bestand="producten.html", pad="/producten",
         titel="Producten | Polo's, Hoodies & Sportshirts op Maat — Hockeypolo",
         omschr="Bekijk ons volledige assortiment: polo's, hoodies, t-shirts, sportshirts, sjaals, sokken en meer. Alles op maat met jouw logo en kleuren.",
         kruimel="Producten"),
    dict(id="impressies", bestand="projecten.html", pad="/projecten",
         titel="Projecten | Klantprojecten & Referenties — Hockeypolo",
         omschr="Bekijk onze gerealiseerde projecten. Van lustrumvlaggen tot sportshirts: ontdek wat we voor bedrijven, studenten en evenementen hebben gemaakt.",
         kruimel="Projecten"),
    dict(id="blog", bestand="blog.html", pad="/blog",
         titel="Blog | Tips, Trends & Cases — Hockeypolo",
         omschr="Lees onze artikelen over teamkleding, bedrukken vs. borduren, duurzame trends en kijkjes achter de schermen bij Hockeypolo.",
         kruimel="Blog"),
    dict(id="blog-artikel-1", titel="Hoe kies je de perfecte clubmerch? | Blog — Hockeypolo",
         omschr="Tips voor het kiezen van de juiste teamkleding voor jouw club of vereniging. Van materiaal tot druktechniek."),
    dict(id="blog-artikel-2", titel="Bedrukken of borduren: wat past bij jou? | Blog — Hockeypolo",
         omschr="De verschillen tussen bedrukken en borduren uitgelegd. Wanneer kies je voor welke techniek?"),
    dict(id="blog-artikel-3", titel="Achter de schermen: project PHIA, Rotterdam 2025 | Blog — Hockeypolo",
         omschr="Een kijkje achter de schermen bij een van onze projecten. Van ontwerp tot eindresultaat."),
    dict(id="blog-artikel-4", titel="Duurzame teamkleding: de trends | Blog — Hockeypolo",
         omschr="Ontdek de nieuwste trends in duurzame teamkleding en hoe je bewuste keuzes maakt voor jouw club."),
    dict(id="blog-artikel-5", titel="Werkkleding als marketingtool | Blog — Hockeypolo",
         omschr="Hoe je met gepersonaliseerde werkkleding merkbeleving opbouwt van binnenuit."),
    dict(id="blog-artikel-6", titel="Lustrum merchandise laten maken: ideeën en tips | Blog — Hockeypolo",
         omschr="Alles over lustrummerchandise: populaire producten, bestelproces, veelgemaakte fouten en tips voor studentenverenigingen en disputen."),
    dict(id="overons", bestand="over-ons.html", pad="/over-ons",
         titel="Over ons | Sinds 2005 vanuit Rotterdam — Hockeypolo",
         omschr="Leer ons team kennen. Al 20 jaar maatwerk merchandise vanuit Rotterdam voor bedrijven, studentenverenigingen en evenementen door heel Nederland.",
         kruimel="Over ons"),
    dict(id="faq", bestand="faq.html", pad="/faq",
         titel="Veelgestelde vragen (FAQ) | Hockeypolo",
         omschr="Antwoorden op veelgestelde vragen over bestellen, levertijd, ontwerp, bedrukken, borduren en betaling bij Hockeypolo.",
         kruimel="FAQ"),
    dict(id="contact", bestand="contact.html", pad="/contact",
         titel="Contact | Hockeypolo, Rotterdam",
         omschr="Neem contact op met Hockeypolo. Bel, mail of WhatsApp, of stuur ons een bericht. We reageren binnen 1 werkdag.",
         kruimel="Contact"),
    dict(id="privacy", bestand="privacyverklaring.html", pad="/privacyverklaring",
         titel="Privacyverklaring | Hockeypolo",
         omschr="Lees hoe Hockeypolo omgaat met jouw persoonsgegevens.",
         kruimel="Privacyverklaring"),
    dict(id="ontwerp-tool", bestand="ontwerp-sportshirt.html", pad="/ontwerp-sportshirt",
         titel="Ontwerp je sportshirt | Online tool — Hockeypolo",
         omschr="Ontwerp je eigen sportshirt met onze online tool. Kies kleuren, voeg tekst toe en bekijk het resultaat direct.",
         kruimel="Ontwerp je sportshirt"),
    dict(id="welkom", bestand="welkom.html", pad="/welkom", index=False,
         titel="Welkom bij de nieuwsbrief | Hockeypolo",
         omschr="Je inschrijving voor de Hockeypolo-nieuwsbrief is bevestigd.",
         kruimel=None),
    dict(id="bedankt", bestand="aanvraag-bedankt.html", pad="/aanvraag/bedankt", index=False,
         titel="Bedankt voor je aanvraag | Hockeypolo",
         omschr="We hebben je aanvraag ontvangen en reageren binnen 1 werkdag.",
         kruimel=None),
    dict(id="404", bestand="404.html", pad=None, index=False,
         titel="Pagina niet gevonden | Hockeypolo",
         omschr="Deze pagina bestaat niet (meer). Kies waar je naartoe wilt.",
         kruimel=None),
]

# Blogartikelen aanvullen met bestand/pad/kruimel
_slug = dict(BLOG)
for _p in PAGINAS:
    if _p["id"] in _slug:
        _p.setdefault("bestand", "blog/%s.html" % _slug[_p["id"]])
        _p.setdefault("pad", "/blog/%s" % _slug[_p["id"]])
        _p.setdefault("kruimel", _p["titel"].split(" | ")[0])
        _p["artikel"] = True
    _p.setdefault("index", True)
    _p.setdefault("artikel", False)

# Losse HTML-bestanden die niet uit de bron komen, maar wel een eigen route hebben
LOSSE_ROUTES = [
    ("/aanvraag", "/aanvraag.html"),
    ("/bedrijven", "/bedrijven.html"),
    ("/studenten", "/studenten.html"),
    ("/evenementen", "/evenementen.html"),
]

# Routes zonder sitemap-entry (noindex)
VERBORGEN_ROUTES = [
    ("/aanvraag/briefing", "/aanvraag-briefing.html"),
]
