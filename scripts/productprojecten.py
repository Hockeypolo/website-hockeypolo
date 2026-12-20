# -*- coding: utf-8 -*-
"""
Projectfoto's per product voor het blok "Zo zag het eruit bij" op de productpagina's.

Per product: lijst van (foto, klant, segment, korte omschrijving).
segment = bedrijven | studenten | evenementen. Met ?doelgroep= in de URL komen de
projecten van die doelgroep vooraan. Producten zonder projecten: blok verborgen.
"""

F = "/fotomateriaal/doelgroepen/"

MEATBOYS = (F + "case-meatboys.webp", "The Meat Boys", "bedrijven", "Zwarte sweaters met geborduurd logo voor het keukenteam")
MEATBOYS_RUG = (F + "bedrijven-mkb.webp", "The Meat Boys", "bedrijven", "Logo op de rug, herkenbaar op elk event")
APOLLO = (F + "case-apollo.webp", "S.C.D. Apollo", "studenten", "Lustrumsweaters met geborduurde mascotte")
PHILIPS = (F + "case-philips.webp", "Philips Innovation Award", "evenementen", "Quarter-zips met geborduurd logo voor de organisatie")
KWF = (F + "case-kwf.webp", "KWF Bruggenloop", "evenementen", "Sportshirts in clubkleuren met het KWF-logo")
FRATERS = (F + "case-fraters.webp", "Fraters en Keizersnee", "studenten", "Sportshirts in dispuutskleuren voor de KWF Bruggenloop")
EUREKA = (F + "case-eureka.webp", "Eurekaweek 2026", "evenementen", "Paarse sportshirts met geel-gouden opdruk")
APACHE = (F + "case-apache.webp", "Dispuut Apache", "studenten", "Lustrumvlaggen in de huiskleuren")
SKI = (F + "studenten-ski.webp", "Skireis", "studenten", "Sjaal in clubkleuren voor de hele groep")

PROJECTEN = {
    "sweaters": [MEATBOYS, APOLLO, MEATBOYS_RUG],
    "hoodies": [MEATBOYS, APOLLO],
    "quarter-zip-sweaters": [PHILIPS],
    "sportshirts": [KWF, FRATERS, EUREKA],
    "t-shirts": [EUREKA],
    "vlaggen": [APACHE],
    "sjaals": [SKI],
}
