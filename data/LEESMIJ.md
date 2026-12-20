# Gegevens voor de doelgroep- en productpagina's

Na een wijziging: draai de pagina-scripts opnieuw (zie scripts/), dan staan de
gegevens als gewone HTML in de pagina's.

## voorbeeldorders.json

Een lijst van echte orders. Zolang de lijst voor een doelgroep leeg is, wordt het
blok "Voorbeeldorders" op die pagina verborgen. Vul nooit verzonnen cijfers in.

```json
[
  {
    "segment": "bedrijven",
    "product": "Hoodies",
    "productSlug": "hoodies",
    "aantal": 40,
    "techniek": "Geborduurd logo op de borst",
    "prijsPerStuk": 32.5,
    "foto": "/fotomateriaal/doelgroepen/case-meatboys.webp",
    "klant": "The Meat Boys"
  }
]
```

- `segment`: bedrijven, studenten of evenementen
- `productSlug` (optioneel): koppelt de order aan /producten/{slug} (stap 4)
- `prijsPerStuk`: getal in euro's, excl. btw; wordt getoond als "± € 32,50 per stuk"
- `foto` en `klant` zijn optioneel

## quotes.json

Uitspraken van klanten, per doelgroep. Verborgen zolang er geen quotes zijn.

```json
[
  { "segment": "bedrijven", "tekst": "…", "naam": "…", "functie": "…", "organisatie": "…" }
]
```
