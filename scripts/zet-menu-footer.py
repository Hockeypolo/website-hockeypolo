#!/usr/bin/env python3
"""
Zet menu, mobiel menu en footer op alle pagina's gelijk (stap 5 van de vernieuwing).

Menu:   Voor wie (Bedrijven, Studenten, Evenementen) · Producten · Projecten ·
        Over ons · knop "Offerte aanvragen" · WhatsApp-icoon.
Mobiel: logo, WhatsApp, menuknop. De vaste balk onderaan komt uit /hp-balk.js.
Footer: Voor wie · Producten · Hockeypolo · Contact (Benjamin, telefoon, WhatsApp,
        mail, adres, KvK, btw).

Werkt op bron/site.html, de aanvraagpagina's en de gegenereerde productpagina's.
De doelgroeppagina's nemen menu en footer over van producten-polos.html, dus
draai dit vóór genereer-doelgroeppaginas.py en genereer-paginas.py.
Idempotent: draait zonder gevolgen opnieuw.

    python3 scripts/zet-menu-footer.py
"""

import re
import sys
from pathlib import Path

WORTEL = Path(__file__).resolve().parent.parent
BESTANDEN = ["bron/site.html", "aanvraag.html", "aanvraag-briefing.html"] + \
            sorted(p.name for p in WORTEL.glob("producten-*.html"))

WA_URL = "https://wa.me/31614200114?text=Hoi%20Benjamin%2C%20ik%20heb%20een%20vraag."
WA_ICOON = ('<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>')

DOELGROEPEN = [("bedrijven", "Bedrijven", "Bedrijfskleding en merch voor je team"),
               ("studenten", "Studenten", "Dispuut, lustrum of skireis"),
               ("evenementen", "Evenementen", "Festivals, runs en toernooien")]

NAV_LINKS = (
    '<ul class="nav-links">\n'
    '      <li class="nav-voorwie"><button type="button" class="nav-voorwie-knop" aria-expanded="false" aria-haspopup="true">'
    'Voor wie <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg></button>'
    '<div class="nav-voorwie-menu">'
    + "".join(f'<a href="/{s}">{n}<span>{t}</span></a>' for s, n, t in DOELGROEPEN) +
    '</div></li>\n'
    '      <li><a href="/producten" id="nav-producten">Producten</a></li>\n'
    '      <li><a href="/projecten" id="nav-impressies">Projecten</a></li>\n'
    '      <li><a href="/over-ons" id="nav-overons">Over ons</a></li>\n'
    '      <li><a class="nav-cta" href="/aanvraag">Offerte aanvragen</a></li>\n'
    f'      <li><a class="nav-wa" href="{WA_URL}" target="_blank" rel="noopener" aria-label="WhatsApp Benjamin" title="WhatsApp Benjamin">{WA_ICOON}</a></li>\n'
    '    </ul>')

NAV_WA_MOBIEL = (f'<a class="nav-wa-mobiel" href="{WA_URL}" target="_blank" rel="noopener" '
                 f'aria-label="WhatsApp Benjamin">{WA_ICOON}</a>\n  ')

MOBIEL_MENU = (
    '<div class="mobile-menu" id="mobile-menu">\n'
    '  <a class="mobile-menu-item mobile-menu-zoek" href="#" onclick="var m=document.getElementById(\'mobile-menu\');'
    'if(m.classList.contains(\'open\'))toggleMobileMenu();document.getElementById(\'zoek-knop\').click();return false;">'
    '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>Zoeken</a>\n'
    '  <span class="mobile-menu-kop">Voor wie</span>\n'
    + "".join(f'  <a class="mobile-menu-item mobile-menu-doelgroep" href="/{s}">{n}<span>{t}</span></a>\n'
              for s, n, t in DOELGROEPEN) +
    '  <a class="mobile-menu-item" href="/producten">Producten</a>\n'
    '  <a class="mobile-menu-item" href="/projecten">Projecten</a>\n'
    '  <a class="mobile-menu-item" href="/over-ons">Over ons</a>\n'
    '  <a class="mobile-menu-item mobile-menu-cta" href="/aanvraag">Offerte aanvragen →</a>\n'
    f'  <a class="mobile-menu-item mobile-menu-wa" href="{WA_URL}" target="_blank" rel="noopener">{WA_ICOON} WhatsApp Benjamin</a>\n'
    '</div>')

FOOTER_GRID = (
    '<div class="footer-grid footer-grid-5">\n'
    '      <div><div class="footer-logo"><img loading="lazy" decoding="async" src="/fotomateriaal/partner-logos/brand-logo-2.png" alt="Hockeypolo" '
    'style="height:52px;width:auto;display:block;margin-bottom:4px;" class="footer-logo-img"></div>'
    '<p class="footer-desc">Jouw merchandisepartner. Kleding en merchandise met jullie logo, sinds 2005 vanuit Rotterdam.</p></div>\n'
    '      <div class="footer-col"><h3>Voor wie</h3>'
    + "".join(f'<a href="/{s}">{n}</a>' for s, n, _ in DOELGROEPEN) + '</div>\n'
    '      <div class="footer-col"><h3>Producten</h3><a href="/producten#kleding">Kleding</a><a href="/producten#accessoires">Accessoires</a>'
    '<a href="/producten#promotie">Promotie</a><a href="/producten">Alle producten</a></div>\n'
    '      <div class="footer-col"><h3>Hockeypolo</h3><a href="/over-ons">Over ons</a><a href="/projecten">Projecten</a>'
    '<a href="/blog">Blog</a><a href="/faq">FAQ</a><a href="/contact">Contact</a></div>\n'
    '      <div class="footer-col footer-contact"><h3>Contact</h3>'
    '<div class="footer-benjamin"><span class="footer-benjamin-foto" data-plaatshouder="foto-benjamin" aria-hidden="true">B</span>'
    '<span><strong>Benjamin</strong>Je vaste aanspreekpunt</span></div>'
    '<a href="tel:+31614200114">+31 6 14200114</a>'
    f'<a href="{WA_URL}" target="_blank" rel="noopener">WhatsApp</a>'
    '<a href="mailto:info@hockeypolo.com">info@hockeypolo.com</a>'
    '<span>Pr. Julianalaan 78, 3062 DL Rotterdam</span><span>KvK 24375214</span><span>btw NL814306639B01</span></div>\n'
    '    </div>')

CSS = """
    /* ═══ MENU-FOOTER (scripts/zet-menu-footer.py) ═══ */
    .nav-wa { display:inline-flex !important; align-items:center; justify-content:center; width:38px; height:38px; padding:0 !important; border-radius:50%; color:#0a0a0a !important; border:1.5px solid #e2e2e2; transition:background .2s, color .2s, border-color .2s; }
    .nav-wa:hover { background:#25D366; border-color:#25D366; color:#fff !important; }
    .nav-wa svg, .nav-wa-mobiel svg, .mobile-menu-wa svg { width:18px; height:18px; }
    .nav-wa::after { display:none !important; }
    .nav-wa-mobiel { display:none; }
    .mobile-menu-kop { display:block; padding:18px 0 4px; font-size:11px; font-weight:600; letter-spacing:.1em; text-transform:uppercase; color:#999; }
    .mobile-menu-doelgroep span { display:block; font-size:12.5px; font-weight:400; color:#888; letter-spacing:0; text-transform:none; margin-top:2px; }
    .mobile-menu-wa { display:flex !important; align-items:center; gap:10px; }
    .footer-grid.footer-grid-5 { grid-template-columns:1.5fr 1fr 1fr 1fr 1.4fr; gap:40px; }
    .footer-col h3 { font-family:var(--font-head, var(--font-h)); font-size:11px; font-weight:600; letter-spacing:.1em; text-transform:uppercase; color:rgba(255,255,255,.85); margin:0 0 14px; }
    .footer-col span { display:block; font-size:14px; line-height:1.5; color:rgba(255,255,255,.4); margin-bottom:9px; }
    .footer-benjamin { display:flex; align-items:center; gap:12px; margin-bottom:14px; }
    .footer-benjamin > span:last-child { margin:0; color:rgba(255,255,255,.55); font-size:13px; }
    .footer-benjamin strong { display:block; color:#fff; font-size:14px; }
    .footer-col .footer-benjamin-foto { width:44px; height:44px; border-radius:50%; flex-shrink:0; margin:0; background:var(--green, #00A652); color:#fff; display:grid; place-items:center; font-weight:700; font-size:18px; overflow:hidden; }
    .footer-bottom a { color:inherit; text-decoration:underline; text-underline-offset:2px; }
    @media (max-width:1024px) { .footer-grid.footer-grid-5 { grid-template-columns:1fr 1fr 1fr; } .footer-grid-5 > div:first-child, .footer-grid-5 > .footer-contact { grid-column:1 / -1; } }
    @media (max-width:640px) {
      .nav-wa-mobiel { display:inline-flex; align-items:center; justify-content:center; width:42px; height:42px; margin-left:auto; margin-right:6px; border-radius:50%; color:#0a0a0a; }
      .footer-grid.footer-grid-5 { grid-template-columns:1fr 1fr; gap:28px; }
      .footer-col h3 { margin-bottom:6px; }
    }
    /* ═══ CONTRAST (WCAG AA): donkerder groen voor knoppen en kleine groene tekst ═══ */
    :root { --green-knop: #008443; --green-knop-hover: #006f38; --gray-400: #707070 !important; }
    .btn-green, .nav-cta, .mobile-menu-cta, #page-home .hero-btns .btn-black, .designer-btn.primary,
    .home-benjamin-foto, .footer-col .footer-benjamin-foto, .dg-benjamin-foto, .pd-benjamin-foto,
    .stagger-card.center, .stagger-card.center .stagger-avatar, .newsletter-form button[type="submit"], .newsletter-form button:not([type]) {
      background-color: var(--green-knop) !important; border-color: var(--green-knop) !important; }
    .btn-green:hover, .nav-cta:hover, .mobile-menu-cta:hover, #page-home .hero-btns .btn-black:hover { background-color: var(--green-knop-hover) !important; border-color: var(--green-knop-hover) !important; }
    .dg-maten li::before, .dg-stap::before, .bedankt-stappen li::before { background: var(--green-knop) !important; }
    .stagger-avatar { background: var(--green-knop); color: #fff; }
    .stagger-card.center .stagger-label { background: #fff; color: #006b35; }
    .stagger-card.center .stagger-author-org { color: rgba(255,255,255,.88); }
    .stagger-author-org { color: #6e6e6e; }
    .logo-band-label, .logo-band-label small { color: #666 !important; opacity: 1 !important; }
    footer .footer-desc, footer .footer-col a, footer .footer-col span { color: rgba(255,255,255,.66); }
    footer .footer-benjamin > span:last-child { color: rgba(255,255,255,.75); }
    footer .footer-bottom, footer .footer-bottom span, footer .footer-bottom a, footer .hp-cookie-link { color: rgba(255,255,255,.62) !important; }
    /* kleine groene tekst op lichte achtergrond */
    .values .section-label, .process .section-label, .reviews .section-label, .blog-teaser-section .section-label,
    .reviews-head .section-label, .dg-toep-link, .dg-meer a, .blog-verder small, .mobile-menu-doelgroep { color: var(--green-knop) !important; }
    .stagger-quote::before { content: "\\201C"; }
    .stagger-card.center .stagger-text { color: #fff !important; }
    .stagger-label { color: #006b35; }
    .stagger-author-org { color: #555 !important; }
    .stagger-card.center .stagger-author-org { color: rgba(255,255,255,.9) !important; }
    .trust-pill:not(.trust-pill-neutral) { color: #00703a !important; }
    .stat-lbl, .value-nr, .blog-card-date { color: #6b6b6b !important; }
    .product-card-btn { background-color: var(--green-knop) !important; border-color: var(--green-knop) !important; color: #fff !important; }
    .step-num, .blog-card-link { color: var(--green-knop) !important; }
    .stagger-card.center, .stagger-avatar, .stagger-card.center .stagger-avatar { background-color: #007a3d !important; border-color: #007a3d !important; }
    .stagger-card.center .stagger-author-org { color: #fff !important; }
    .stagger-label { color: #005a2c !important; }
    .dg-faq-meer a, .product-delivery a, .pd-kaart-label, .product-card-minafname { color: #00703a !important; }
    .kleur-aantal { color: #6b6b6b !important; }
    .breadcrumb i { color: rgba(255,255,255,.6) !important; }
    .stagger-avatar { background-color: #006b35 !important; }
    .dg-sub-link, .section-label { color: var(--green-knop); }
    .blog-article-date-line { color: #6b6b6b !important; }
    .blog-article-cat.tag-tips { color: #1d4ed8 !important; }
    .dg-sub-link, .team-card-role, .faq-cat-link.active, .contact-optie-tijd, .contact-optie-actie, .file-upload span, .faq-content a, .faq-answer a { color: #00703a !important; }
    .about-intro .lbl, .team-section .lbl, .about-team .lbl { color: var(--green-knop) !important; }
    .file-upload-area span, .file-upload span { color: #00703a !important; }
    .home-offerte .section-label, .cta-section .section-label, .cta-inner .section-label, .cta-inner .lbl, .collectie .section-label, .impressies-donker .section-label { color: #3ddc84 !important; }
    .stat-item-lbl { color: rgba(255,255,255,.7) !important; }
    .tl-dot, .pc-staal-meer, .pc-stalen span, .product-card-kleuren span { color: #6b6b6b !important; }
    .btn-meer-info { color: #00703a !important; }
    /* einde CONTRAST */
    /* einde MENU-FOOTER */
"""
CSS_RE = re.compile(r"\n    /\* ═══ MENU-FOOTER .*?/\* einde MENU-FOOTER \*/\n", re.S)


def verwerk(t: str, naam: str) -> str:
    def vervang(patroon, nieuw, flags=re.S, minimaal=1):
        nonlocal t
        t, n = re.subn(patroon, lambda m: nieuw, t, flags=flags)
        if n < minimaal:
            raise SystemExit(f"{naam}: patroon niet gevonden: {patroon[:60]}")

    vervang(r'<ul class="nav-links">.*?</ul>', NAV_LINKS)
    # Socials uit de navigatie (staan in de footer)
    t = re.sub(r'\n\s*<div class="nav-socials">.*?</div>', "", t, flags=re.S)
    # WhatsApp naast de menuknop op mobiel
    if 'class="nav-wa-mobiel"' not in t:
        vervang(r'<button class="nav-hamburger"', NAV_WA_MOBIEL + '<button class="nav-hamburger"')
    vervang(r'<div class="mobile-menu" id="mobile-menu">.*?\n</div>', MOBIEL_MENU)
    # Footer (site.html heeft er één per pagina)
    vervang(r'<div class="footer-grid[^"]*">.*?\n\s*</div>(?=\s*<div class="footer-bottom">)', FOOTER_GRID)
    t = re.sub(r'(<a href="https://www\.instagram\.com/hockeypolo\.rotterdam/"[^>]*class="soc")>', r'\1 aria-label="Hockeypolo op Instagram">', t)
    t = re.sub(r'(<a href="https://nl\.linkedin\.com/company/hockeypolo"[^>]*class="soc")>', r'\1 aria-label="Hockeypolo op LinkedIn">', t)
    t = t.replace("<span>© 2026 Hockeypolo · Alle rechten voorbehouden</span>",
                  '<span>© 2026 Hockeypolo · <a href="/privacyverklaring">Privacyverklaring</a></span>')
    # CSS in de laatste <style> van de <head>
    t = CSS_RE.sub("\n", t)
    kop_einde = t.index("</head>")
    stijl_einde = t.rindex("</style>", 0, kop_einde)
    t = t[:stijl_einde].rstrip(" ") + CSS.lstrip("\n") + "  " + t[stijl_einde:]
    return t


def main():
    for naam in BESTANDEN:
        pad = WORTEL / naam
        oud = pad.read_text(encoding="utf-8")
        nieuw = verwerk(oud, naam)
        if nieuw != oud:
            pad.write_text(nieuw, encoding="utf-8")
    print(f"menu en footer gezet in {len(BESTANDEN)} bestanden")


if __name__ == "__main__":
    sys.exit(main())
