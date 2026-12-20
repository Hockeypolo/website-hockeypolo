# Hockeypolo Website Project

## Project Overzicht

**Bedrijf**: Hockeypolo — maatwerk teamkleding voor hockeyverenigingen in Nederland  
**Taal**: Volledig Nederlands (interface, code, communicatie)  
**Deployment**: `git push` → GitHub → Vercel (auto-deploy binnen 30-60 sec)

Dit project bestaat uit **twee aparte onderdelen**:
1. **Hoofdwebsite** (`index.html`) — publieke marketingwebsite
2. **Sourcing Dashboard** (`hockeypolo-sourcing/`) — intern inkoop- en leveranciersbeheer

---

## Architectuur

```
Website Folder/
├── index.html                    # Volledige marketingwebsite (HTML/CSS/JS)
├── producten-*.html              # 34 productdetailpagina's (gegenereerd, zie scripts/)
├── producten-data.js             # Datamodel achter de productpagina's
├── vercel.json                   # Vercel deployment config
├── productfotos/                 # Officiële productfoto's, per producttype/kleur
├── shirt-designer/                # Sportshirt-mockups voor de live custom-designtool
│   └── sportshirt-<kleur>/        # (voorkant/achterkant/zijkant, geladen via shirtImageUrl())
├── fotomateriaal/                 # Alle overige media, per doel/fotolocatie gegroepeerd
│   ├── klantprojecten/<project>/  # Impressies-gallery + blogfoto's, één map per fotoshoot/klant
│   ├── hero-homepage/             # Homepage hero-carousel (hero-slide-1..6)
│   ├── partner-logos/             # Marquee "Vertrouwd door"-logo's + favicon + huislogo
│   ├── over-ons/                  # Foto's bij de "Over Ons"-sectie
│   ├── team/                      # Teamfoto's
│   ├── homepage-productoverzicht/ # Generieke categoriefoto's in het homepage-productgrid
│   ├── categoriepaginas-fallback/ # Placeholder-hero voor categorieën zonder eigen productfotos
│   └── ongebruikt/                # Onbenoemde/ongebruikte bestanden, nog niet toegewezen
├── scripts/                       # Python-generatoren voor de productpagina's
├── fonts/                         # Zelf-gehoste webfonts
├── api/                           # Vercel serverless functions (blob-upload, generate)
└── hockeypolo-sourcing/          # Next.js sourcing dashboard
    ├── src/app/                  # Next.js App Router pagina's
    ├── src/components/           # React componenten (layout + ui)
    ├── src/lib/                  # Hulpfuncties, constanten, templates
    ├── prisma/                   # Schema en SQLite database (dev.db)
    └── package.json
```

---

## 1. Hoofdwebsite (index.html)

### Tech
- Pure HTML + CSS + JavaScript — geen framework, geen build-stap
- Dev-server: `npx serve` op poort **3001**
- **Losse pagina's uit één bron** (sinds dec 2026): bewerk `bron/site.html` (de vroegere SPA met alle
  pagina's als `<div class="page" id="page-…">`) en draai `python3 scripts/genereer-paginas.py`.
  Dat schrijft `index.html`, `producten.html`, `projecten.html`, `blog.html`, `blog/<slug>.html`,
  `over-ons.html`, `faq.html`, `contact.html`, `privacyverklaring.html`, `ontwerp-sportshirt.html`,
  `welkom.html`, `aanvraag-bedankt.html` en `404.html`, plus `assets/site.css` en `assets/site.js`.
  **Gegenereerde bestanden nooit met de hand aanpassen.** Titels, beschrijvingen en URL's per pagina staan in
  `scripts/paginas.py` (ook gebruikt door genereer-routes voor rewrites en sitemap).
- `showPage(id)` bestaat nog voor knoppen met onclick, maar navigeert nu naar de echte URL (`HP_PADEN` in de bron).
  Links in menu's/footers zijn gewone `<a href>`.
- Hoofddomein is **www.hockeypolo.com** (canonical, sitemap, Open Graph). Geen catch-all meer in vercel.json:
  onbekende adressen geven een echte 404 (`404.html`). Oude adressen staan als 301 in `vercel.json` → `redirects`.
- `/aanvraag` = `aanvraag.html` (de vroegere /start-project-wizard), bedankpagina = `/aanvraag/bedankt`.

### Paginavolgorde (bewust gekozen klantreis)
1. **Home** — Hero slideshow, bedrijfswaarden, productoverzicht, "Zo werkt het", gallery, reviews, Instagram feed, CTA
2. **Producten** — Filterbar + 4-koloms productgrid
3. **Impressies** — Masonry fotogallery (6 klantprojecten)
4. **Blog** — Artikelgrid met categorietags (Teamwear, Tips, Cases, Trends)
5. **Over Ons** — Bedrijfsinformatie + team
6. **F.A.Q.** — Accordion-stijl veelgestelde vragen
7. **Contact** — Contactformulier + bedrijfsgegevens

**Logica achter de volgorde**: Interesse wekken (Producten/Impressies) → Vertrouwen opbouwen (Blog) → Actie ondernemen (Contact)

### Stijlgids

**Kleuren**
| Rol | Waarde |
|-----|--------|
| Primair (groen) | `#00A652` |
| Tekst / neutraal | Zwart / wit |
| Achtergrond accenten | Lichtgrijs |

**Typografie**
| Element | Font | Gewicht | Grootte |
|---------|------|---------|---------|
| Koppen / titels | Space Grotesk | 700 | `clamp(32px, 3vw, 46px)` |
| Hero titel | Space Grotesk | 700 | `clamp(42px, 5vw, 72px)` |
| Navigatie | Inter | 400 | 12px, uppercase, `letter-spacing: .08em` |
| Body tekst | Inter | 400–600 | 1rem |

Beide fonts via Google Fonts geladen.

**Layout**
- Responsive breakpoint: `@media (max-width: 640px)`
- Fluid typography met `clamp()` voor koppen
- CSS Grid voor productgrid en secties
- Flexbox voor navigatie en knoppen
- Aspect-ratio constraints op afbeeldingen (bijv. `3/4` portret)

### Kritieke patronen

**Masonry gallery — gebruik CSS `columns`, NIET CSS Grid**
```css
.gallery { column-count: 3; }
```
CSS Grid creëert witte ruimte bij ongelijke hoogtes. Met `column-count` stroomt de browser items top-to-bottom per kolom en balanceert hoogtes automatisch.

**Afbeeldingen in gallery**: gewone bestandsverwijzingen naar `fotomateriaal/klantprojecten/<project>/`, niet base64 (elk masonry-item + de bijbehorende `projects`-array in de `<script>` onderaan `index.html` wijzen naar dezelfde map per fotoshoot).

**Instagram feed**: LightWidget iframe embed, lichtgrijze achtergrond passend bij sitesstijl.

**Analytics**: Vercel Analytics `<script>` tag in `<head>`.

---

## 2. Sourcing Dashboard (hockeypolo-sourcing/)

### Tech — versies zijn kritiek
| Package | Versie | Reden |
|---------|--------|-------|
| Next.js | 14.2.x | Stabiel, App Router |
| Tailwind CSS | **v3** (niet v4) | v4 is incompatibel met Next.js 14 |
| Prisma | **v6** (niet v7) | v7 geeft problemen met Next.js 14 |
| shadcn/ui | v3-compatible | Gebouwd op Radix UI |
| TypeScript | 5 | |

Dev-server: `npm run dev` op poort **3002** (vanuit `hockeypolo-sourcing/`)

### Stijlgids Dashboard

**Kleuren (HSL CSS-variabelen)**
| Variabele | Waarde | Gebruik |
|-----------|--------|---------|
| `--background` | `216 28% 6%` (#0b0f14) | Paginaachtergrond |
| `--card` | `220 26% 12%` (#111827) | Kaarten |
| `--primary` | `148 100% 33%` (#00A652) | Groen accent |
| `--foreground` | `214 32% 91%` (#e2e8f0) | Primaire tekst |
| `--muted-foreground` | `215 16% 62%` (#94a3b8) | Subtiele tekst |
| `--border` | `217 33% 17%` (#1e293b) | Randen |

**Typografie**: DM Sans (400, 500, 600, 700) via Google Fonts  
**Thema**: Donker (dark mode by default, ingesteld via class)  
**Border radius**: `--radius: 0.75rem` (12px)

### Pagina's
| Route | Doel |
|-------|------|
| `/search` | Alibaba zoekquery-generator + leverancier toevoegen |
| `/suppliers` | Leveranciersbeheer (tabel, filters, status, sterrenrating) |
| `/compare` | Leveranciers vergelijken met gewogen scoreberekening |
| `/messages` | Berichttemplates genereren (eerste contact, follow-up, onderhandelen) |
| `/catalog` | Productcatalogus met margeberekeningen per seizoen |
| `/planner` | Seizoensplanner met taken, prioriteiten en deadlines |

### Database (Prisma + SQLite)

**Schema modellen**: `Supplier`, `Product`, `ProductSupplier`, `Message`, `SearchQuery`, `PlannerItem`

**Naamgeving**: PascalCase voor modellen, camelCase voor velden  
**Seed**: `prisma/seed.ts` voor initiële testdata

**API routes** volgen het patroon `/api/[resource]` met GET/POST en `/api/[resource]/[id]` met PATCH/DELETE.

### Planner seizoenen
| Seizoen | Kleur | Emoji |
|---------|-------|-------|
| Voorjaar | #4ade80 | 🌱 |
| Zomer | #facc15 | ☀️ |
| Herfst | #f97316 | 🍂 |
| Winter | #60a5fa | ❄️ |
| Lustrum | #c084fc | 🎉 |
| Kerst/Eindjaar | #ef4444 | 🎄 |

### Catalogus margecodering
- Groen: ≥ 50%
- Geel: ≥ 30%
- Rood: < 30%

---

## Doelgroeppagina's, formulieren en herkomst

- `/bedrijven`, `/studenten`, `/evenementen` = `bedrijven.html` enz., gegenereerd door
  `scripts/genereer-doelgroeppaginas.py` uit `scripts/doelgroepteksten.py` (teksten daar aanpassen).
  Navbar/footer/stijl worden overgenomen van `producten-polos.html`.
- Volgorde na productwijzigingen: genereer-productdata → genereer-overzicht → genereer-productpaginas →
  voeg-uspbalk-toe → voeg-zoekbalk-toe → **voeg-doelgroepmenu-toe** → **genereer-doelgroeppaginas** →
  **genereer-paginas** → genereer-routes. (De voeg-*-scripts en genereer-overzicht werken op `bron/site.html`.)
- Alle offerteformulieren hebben een verplichte vraag `hoe_gevonden` en de velden `segment`
  (bedrijven/studenten/evenementen/algemeen) en `via_advertentie` (ja/nee, via `hpVoegHerkomstToe` in consent.js;
  de klik-ID zelf wordt nooit opgeslagen).
- `hpStuurNaarSheet` (consent.js) stuurt een tekstkopie naar de Google Sheet zodra `SHEET_URL` is ingevuld;
  zie `docs/aanvragen-sheet-apps-script.md`. `docs/` wordt niet gepubliceerd (.vercelignore).
- Nieuwsbrief-pop-up (bron/site.html): na 30 s of exit-intent, 1× per sessie, nooit bij klik-ID, cookiemelding,
  of op bedankt/welkom/privacy/contact/ontwerptool.

## Deployment

```bash
# Hoofdwebsite publiceren
git add .
git commit -m "beschrijving"
git push  # Vercel deployt automatisch

# Dashboard lokaal starten
cd hockeypolo-sourcing
npm run dev  # http://localhost:3002
```

Vercel deployt alleen de `index.html` en bijbehorende assets uit de root. Het dashboard draait alleen lokaal.

---

## Naamgeving & Codepatronen

### Hoofdwebsite
- CSS-klassen: BEM-achtig (`.hero`, `.product-grid`, `.reviews-section`, `.stagger-card`)
- Alle stijlen in `<style>`-tag in de HTML
- Eén `@media (max-width: 640px)` blok voor alle mobiele stijlen
- Staggered animaties met CSS `transform` en `opacity`

### Dashboard
- Componentstructuur: `src/components/layout/` (Sidebar, Header, MobileNav) + `src/components/ui/` (shadcn)
- State management: React hooks + `fetch()` met async/await — geen externe state library
- Path alias: `@/*` → `./src/*`
- `cn()` utility uit `lib/utils.ts` voor Tailwind classnames samenvoegen

---

## Klantprojecten (gallery + blog)

Elke klantfotoshoot heeft één map onder `fotomateriaal/klantprojecten/<slug>/`, met daarin
zowel de masonry-thumbnail, de detailfoto's uit de `projects`-array (`openProject()` in
`index.html`) als eventuele foto's die elders (blogartikelen, page-hero achtergronden) naar
dezelfde shoot verwijzen. Nieuwe klantfoto's van een bestaande shoot horen in dezelfde map;
een nieuwe shoot krijgt een nieuwe map.

Huidige mappen: `fraters-kwf2026`, `keizersnee-kwf2026`, `kwf-bruggenloop-2025`, `botlek`,
`phia`, `ruis`, `apollo-2023`, `apollo-comitas-2025`, `meatboys-2026`, `apache-vlaggen-2024`,
`apache-skireis`.

Sommige oudere `projects`-entries gebruiken uitsluitend externe Wix-URL's
(`static.wixstatic.com/...`) — die staan niet lokaal en zijn dus niet verplaatst.

`fotomateriaal/ongebruikt/` bevat bestanden zonder enige code-referentie op het moment van
de reorganisatie (bijv. `twijfelaar1.jpg`, `ovide1.jpg`, oude `shirt-preview-*`-varianten) —
nog niet verwijderd omdat onduidelijk was of ze nog nodig zijn.
