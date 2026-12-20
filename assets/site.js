// ── Page navigation ───────────────────────────────────────────
  // ── Navigatie: elke pagina is een los HTML-bestand ───────────
  // De SPA-wissel is vervangen door gewone links. showPage(id) blijft
  // bestaan voor knoppen/kaarten met onclick en navigeert naar de URL.
  var HP_PADEN = {
    'home': '/',
    'producten': '/producten',
    'impressies': '/projecten',
    'blog': '/blog',
    'overons': '/over-ons',
    'faq': '/faq',
    'contact': '/contact',
    'privacy': '/privacyverklaring',
    'ontwerp-tool': '/ontwerp-sportshirt',
    'welkom': '/welkom',
    'bedankt': '/aanvraag/bedankt',
    'blog-artikel-1': '/blog/perfecte-clubmerch-kiezen',
    'blog-artikel-2': '/blog/bedrukken-of-borduren',
    'blog-artikel-3': '/blog/project-phia-rotterdam-2025',
    'blog-artikel-4': '/blog/duurzame-teamkleding-trends',
    'blog-artikel-5': '/blog/werkkleding-als-marketingtool',
    'blog-artikel-6': '/blog/lustrum-merchandise-laten-maken'
  };
  window.HP_PADEN = HP_PADEN;
  var HP_PAGINA = ((document.querySelector('.page.active') || {}).id || 'page-home').replace(/^page-/, '');
  window.HP_PAGINA = HP_PAGINA;

  function showPage(id) {
    if (id === HP_PAGINA) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var pad = HP_PADEN[id] || '/';
    window.location.href = window.hpUrl ? window.hpUrl(pad) : pad;
  }

  // ── Initialisatie van de huidige pagina ───────────────────────
  (function() {
    var navEl = document.getElementById('nav-' + HP_PAGINA);
    if (navEl) navEl.classList.add('active');
    if (window.__mountNewsletterForms) window.__mountNewsletterForms();
    setTimeout(triggerReveal, 100);
    setTimeout(triggerStatsAnim, 120);
    // Naar een anker (#kleding, #faq-…): pas na het laden, anders zet de
    // browser de positie terug zodra afbeeldingen de hoogte veranderen.
    if (window.location.hash) {
      var naarAnker = function() {
        var anchor = document.getElementById(window.location.hash.slice(1));
        if (anchor) anchor.scrollIntoView({ block: 'start', behavior: 'instant' });
      };
      if (document.readyState === 'complete') setTimeout(naarAnker, 50);
      else window.addEventListener('load', function() { setTimeout(naarAnker, 50); });
    }
  })();

  // Vanuit de footer naar een productgroep op de productenpagina
  function gotoProductGroup(id) {
    if (HP_PAGINA !== 'producten') { var u = '/producten#' + id; window.location.href = window.hpUrl ? window.hpUrl(u) : u; return false; }
    // Filter eerst terugzetten: met een actief filter kan de doelkop
    // verborgen zijn en scrollt de footerlink naar niets.
    if (window.zetProductFilter) window.zetProductFilter('alles');
    setTimeout(function() {
      var el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 220);
    return false;
  }

  // ── Catalogus: filteren op categorie ──────────────────────────
  window.zetProductFilter = function(cat) {
    var groepen = document.querySelectorAll('#page-producten .product-group-title');
    document.querySelectorAll('.prod-filter').forEach(function(b) {
      b.classList.toggle('is-actief', b.dataset.filter === cat);
    });
    groepen.forEach(function(kop) {
      var grid = kop.nextElementSibling;
      var toon = (cat === 'alles' || kop.id === cat);
      kop.hidden = !toon;
      if (grid) grid.hidden = !toon;
    });
  };

  document.addEventListener('click', function(e) {
    var knop = e.target.closest('.prod-filter');
    if (knop) window.zetProductFilter(knop.dataset.filter);
  });

  // ── Scroll reveal ─────────────────────────────────────────────
  function triggerReveal() {
    const els = document.querySelectorAll('.page.active .reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px 20% 0px' });
    els.forEach(el => { el.classList.remove('in'); observer.observe(el); });
  }

  // ── Stats count-up animatie ───────────────────────────────────
  // Animeert elementen .stat-item-num[data-target] van 0 naar de
  // doelwaarde zodra ze in beeld komen. Easing: cubic-out, ~1.6s.
  function animateStatNum(el) {
    var target = parseFloat(el.dataset.target);
    if (isNaN(target)) return;
    var duration = 1600;
    var start = performance.now();
    var em = el.querySelector('em');
    var emHTML = em ? em.outerHTML : '';
    function tick(now) {
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      var current = Math.round(eased * target);
      el.innerHTML = current + emHTML;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  // Animeert de inner .stat-letter van A naar het doel (bv. Z) met
  // exact dezelfde timing/easing als animateStatNum.
  function animateStatLetter(el) {
    var span = el.querySelector('.stat-letter');
    if (!span) return;
    var endChar = (el.dataset.letterTarget || 'Z').toUpperCase().charCodeAt(0);
    var startChar = 65; // 'A'
    if (endChar <= startChar) return;
    var duration = 1600;
    var start = performance.now();
    function tick(now) {
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      var code = startChar + Math.round(eased * (endChar - startChar));
      span.textContent = String.fromCharCode(code);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function triggerStatsAnim() {
    var nums = document.querySelectorAll('.page.active .stat-item-num[data-target], .page.active .stat-item-num[data-letter-target]');
    if (!nums.length) return;
    var obs = new IntersectionObserver(function(entries) {
      entries.forEach(function(e) {
        if (e.isIntersecting) {
          if (e.target.dataset.letterTarget) animateStatLetter(e.target);
          else                                animateStatNum(e.target);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    nums.forEach(function(el) {
      if (el.dataset.letterTarget) {
        // Reset naar 'A' zodat de animatie zichtbaar begint
        var span = el.querySelector('.stat-letter');
        if (span) span.textContent = 'A';
      } else {
        // Reset naar 0 (met suffix) zodat er iets te animeren is
        var em = el.querySelector('em');
        var emHTML = em ? em.outerHTML : '';
        el.innerHTML = '0' + emHTML;
      }
      obs.observe(el);
    });
  }

  triggerReveal();
  triggerStatsAnim();

  // ── Datum-gestuurd publiceren van blogposts ─────────────────
  // Verbergt blog-kaarten + redirecteert direct-bezoek aan blog-pagina's
  // wier data-publish-date in de toekomst ligt. ?preview=1 toont alles
  // (en blijft sticky in sessionStorage voor SPA-navigatie).
  (function() {
    var params  = new URLSearchParams(location.search);
    if (params.has('preview')) sessionStorage.setItem('blogPreview', '1');
    var isPreview = sessionStorage.getItem('blogPreview') === '1';

    function isPublished(el) {
      var d = el && el.dataset && el.dataset.publishDate;
      if (!d) return true;
      var t = new Date(d).getTime();
      if (isNaN(t)) return true; // ongeldige datum -> niet blokkeren
      return t <= Date.now();
    }
    // Stel beschikbaar voor andere onderdelen indien nodig
    window.isBlogPostPublished = isPublished;

    function updateScheduledCards() {
      document.querySelectorAll('.blog-card[data-publish-date]').forEach(function(card) {
        if (isPublished(card)) {
          card.classList.remove('scheduled-preview');
          card.style.display = '';
          return;
        }
        if (isPreview) {
          card.classList.add('scheduled-preview');
          card.style.display = '';
          card.title = 'Gepland: ' + card.dataset.publishDate;
        } else {
          card.classList.remove('scheduled-preview');
          card.style.display = 'none';
        }
      });
    }

    // Hook showPage zodat ongepubliceerde pagina's redirect naar /blog
    var origShowPage = window.showPage;
    if (typeof origShowPage === 'function') {
      window.showPage = function(id, push) {
        var page = document.getElementById('page-' + id);
        if (page && !isPublished(page) && !isPreview) {
          return origShowPage('blog', push);
        }
        return origShowPage(id, push);
      };
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', updateScheduledCards);
    } else {
      updateScheduledCards();
    }
    // Hercheck elke 5 minuten zodat een post die "tijdens openhouden" zijn
    // publish-tijd bereikt vanzelf verschijnt zonder dat de gebruiker hoeft te reladen
    setInterval(updateScheduledCards, 5 * 60 * 1000);
  })();

  // ── Nieuwsbrief: Brevo-form in Hockeypolo-stijl ──────────────
  // Custom render i.p.v. Brevo's eigen JS, zodat we de styling volledig
  // controleren en meerdere instanties (footer + page-specifieke slots)
  // probleemloos op één pagina kunnen draaien. Submit gaat direct naar
  // Brevo's serve-endpoint via fetch + no-cors (zoals onze FormSubmit-flow).
  (function() {
    var BREVO_ENDPOINT = 'https://1adc7667.sibforms.com/serve/MUIFAP2WTeVcKJ8LKvGgRYk5GCBAMQyXuc1QvSrrswVSdNYAmotee5lfY6NMyqZKRu5mE2qluzQr1vccDOqcNkVhe75PqSaw23Oh2_S9HzTyvyO7qv8bXfdnrWTjXPE6aBwfCIN2nwO2cl8E9Z5dFniSEQ0fFUnbGkUqX-hu-JTasXnVLsCBHO-C9Y8-PYhMxf9ERH2jBp-9-u8Ddg==';
    var RECAPTCHA_SITEKEY = '6Lclsu0sAAAAAH-NCLt5sz4CKVnRJm7uT5r4tDo8';
    var pendingCaptchas = []; // wachtrij als grecaptcha-script nog niet geladen is
    var captchaCounter = 0;

    // Globale callback die Google reCAPTCHA aanroept zodra de API geladen is
    window.onRecaptchaLoaded = function() {
      pendingCaptchas.forEach(renderOneCaptcha);
      pendingCaptchas = [];
    };

    function renderOneCaptcha(entry) {
      try {
        var widgetId = grecaptcha.render(entry.el, {
          sitekey: RECAPTCHA_SITEKEY,
          theme:   entry.theme || 'light',
          size:    'normal'
        });
        entry.el.dataset.widgetId = widgetId;
      } catch (e) { /* al gerenderd of niet beschikbaar */ }
    }

    // reCAPTCHA (±350 KB) pas laden als een nieuwsbriefformulier bijna in beeld is
    // of als iemand erin klikt. Formulieren op verborgen pagina's laden niets.
    var recaptchaGeladen = false;
    function laadRecaptcha() {
      if (recaptchaGeladen) return;
      recaptchaGeladen = true;
      var s = document.createElement('script');
      s.src = 'https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoaded&render=explicit&hl=nl';
      s.async = true; s.defer = true;
      document.head.appendChild(s);
    }
    window.hpLaadRecaptcha = laadRecaptcha;
    var captchaObserver = ('IntersectionObserver' in window) ? new IntersectionObserver(function(entries) {
      entries.forEach(function(e) {
        // De pop-up staat altijd (onzichtbaar) in beeld; die laadt pas bij openen
        if (e.isIntersecting && !e.target.closest('#nl-popup-overlay')) { laadRecaptcha(); captchaObserver.disconnect(); }
      });
    }, { rootMargin: '400px 0px' }) : null;

    function mountCaptcha(host, theme) {
      var div = document.createElement('div');
      div.className = 'g-recaptcha';
      div.id = 'g-recaptcha-' + (++captchaCounter);
      host.appendChild(div);
      var entry = { el: div, theme: theme || 'light' };
      if (typeof grecaptcha !== 'undefined' && grecaptcha.render) {
        renderOneCaptcha(entry);
      } else {
        pendingCaptchas.push(entry);
        var form = host.closest('.newsletter-form') || host;
        form.addEventListener('focusin', laadRecaptcha, { once: true });
        if (captchaObserver) captchaObserver.observe(div); else laadRecaptcha();
      }
      return div;
    }

    function renderNewsletterForm(host, variant) {
      var compact = variant === 'compact';
      var isFooter = variant === 'footer';
      var variantClass = isFooter ? 'footer' : (compact ? 'compact' : 'full');
      host.innerHTML =
        '<div class="newsletter-form ' + variantClass + '">' +
          '<h3>Blijf op de <em>hoogte</em></h3>' +
          '<p class="nl-intro">Ontvang updates over nieuwe producten, seizoensacties en inspiratie voor jouw teamkleding.</p>' +
          '<form novalidate>' +
            '<div class="nl-name-row">' +
              '<input type="text" name="FIRSTNAME" maxlength="200" placeholder="Voornaam" required>' +
              '<input type="text" name="LASTNAME"  maxlength="200" placeholder="Achternaam" required>' +
            '</div>' +
            '<div class="nl-row">' +
              '<input type="email" name="EMAIL" placeholder="jouw@e-mailadres.nl" required>' +
              '<button type="submit">Abonneer</button>' +
            '</div>' +
            '<label class="nl-consent">' +
              '<input type="checkbox" name="NEWSLETTER_CONSENT" value="1" required>' +
              '<span>Ik ga akkoord met de <a href="/privacyverklaring">privacyverklaring</a> en wil de nieuwsbrief ontvangen. Uitschrijven kan altijd.</span>' +
            '</label>' +
            '<div class="nl-captcha-wrap"></div>' +
            '<input type="text" name="email_address_check" value="" style="position:absolute;left:-9999px" tabindex="-1" autocomplete="off" aria-hidden="true" aria-label="Niet invullen">' +
            '<input type="hidden" name="locale" value="nl">' +
            '<div class="nl-feedback"></div>' +
          '</form>' +
        '</div>';
      var form  = host.querySelector('form');
      var fb    = host.querySelector('.nl-feedback');
      var btn   = host.querySelector('button[type=submit]');
      var capW  = host.querySelector('.nl-captcha-wrap');
      mountCaptcha(capW, isFooter ? 'dark' : 'light');

      form.addEventListener('submit', function(e) {
        e.preventDefault();
        // Browser-validatie (required, email-pattern) handmatig triggeren
        if (!form.checkValidity()) { form.reportValidity(); return; }
        // Controleer of reCAPTCHA is ingevuld
        if (typeof grecaptcha !== 'undefined') {
          var token = grecaptcha.getResponse();
          // Bij meerdere widgets per pagina: zoek de bijbehorende widget-id
          var capDiv = capW.querySelector('.g-recaptcha');
          if (capDiv && capDiv.dataset.widgetId !== undefined) {
            token = grecaptcha.getResponse(parseInt(capDiv.dataset.widgetId, 10));
          }
          if (!token) {
            fb.className = 'nl-feedback error';
            fb.textContent = 'Vink eerst "Ik ben geen robot" aan om door te gaan.';
            return;
          }
        }
        fb.className = 'nl-feedback';
        btn.disabled = true;
        btn.textContent = 'Bezig...';
        var fd = new FormData(form);
        fetch(BREVO_ENDPOINT, { method: 'POST', mode: 'no-cors', body: fd })
          .then(function() {
            fb.className = 'nl-feedback success';
            fb.textContent = 'Bedankt! Check je inbox voor de bevestigingsmail.';
            form.reset();
            try { grecaptcha.reset(parseInt(capW.querySelector('.g-recaptcha').dataset.widgetId, 10)); } catch (e) {}
          })
          .catch(function() {
            fb.className = 'nl-feedback error';
            fb.textContent = 'Er ging iets mis. Probeer het later nog eens.';
          })
          .finally(function() {
            btn.disabled = false;
            btn.textContent = 'Abonneer';
          });
      });
    }

    function mountAllNewsletterForms() {
      // Mount in alle zichtbare slots met data-newsletter-variant:
      // - 'footer'  → donkere variant in elke footer
      // - 'compact' → lichte variant in popup-modal
      // - 'full'    → lichte variant op aparte pagina's
      // Elke pagina-sectie heeft z'n eigen footer-slot in de DOM, maar er is
      // maar 1 pagina tegelijk zichtbaar. Alleen de actieve pagina mounten
      // voorkomt dat er 16x een reCAPTCHA-widget (met eigen iframes) onnodig
      // in de achtergrond blijft draaien.
      document.querySelectorAll('[data-newsletter-variant]').forEach(function(slot) {
        if (slot.querySelector('.newsletter-form')) return;
        var pageAncestor = slot.closest('.page');
        if (pageAncestor && !pageAncestor.classList.contains('active')) return;
        renderNewsletterForm(slot, slot.dataset.newsletterVariant);
      });
    }
    // Expose voor popup zodat we lazy kunnen mounten als modal opent
    window.__mountNewsletterForms = mountAllNewsletterForms;

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountAllNewsletterForms);
    } else {
      mountAllNewsletterForms();
    }
  })();

  // ── Product filter ────────────────────────────────────────────
  function filterProducts(btn, cat) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.category-group').forEach(g => {
      g.style.display = (cat === 'all' || g.dataset.cat === cat) ? 'block' : 'none';
    });
  }

  // ── Blog filter ───────────────────────────────────────────────
  function filterBlog(btn, cat) {
    document.querySelectorAll('#page-blog .filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('#blog-grid .blog-card').forEach(card => {
      card.style.display = (cat === 'all' || card.dataset.cat === cat) ? 'flex' : 'none';
    });
  }

  // ── FAQ accordion ─────────────────────────────────────────────
  function toggleFaq(btn) {
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  }

  // ── Impressies filter ─────────────────────────────────────────
  // Elk project heeft data-cats (meerdere categorieën mogelijk, spatie-gescheiden).
  document.querySelectorAll('.imp-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      document.querySelectorAll('.imp-filter').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('#page-impressies [data-cats]').forEach(el => {
        el.hidden = !(cat === 'alles' || el.dataset.cats.split(' ').indexOf(cat) !== -1);
      });
      if (window.verdeelImpressies) window.verdeelImpressies();
    });
  });

  // ── Impressies: rij voor rij over de kolommen verdelen ──────────
  // CSS-kolommen vullen van boven naar beneden (eerst kolom 1 helemaal).
  // Dan staan de nieuwste projecten allemaal links. Daarom verdelen we de
  // projecten (nieuw -> oud in de HTML) om de beurt over de kolommen, zodat
  // de bovenste rij de nieuwste projecten toont.
  (function() {
    var bak = document.querySelector('.impressies-masonry');
    if (!bak) return;
    var items = [].slice.call(bak.querySelectorAll('.imp-item'));
    var huidig = 0;
    function aantalKolommen() { return window.matchMedia('(max-width: 640px)').matches ? 2 : 3; }
    function verdeel() {
      var n = aantalKolommen();
      huidig = n;
      var kols = [];
      bak.innerHTML = '';
      for (var i = 0; i < n; i++) {
        var k = document.createElement('div');
        k.className = 'imp-kolom';
        bak.appendChild(k); kols.push(k);
      }
      var z = 0;
      items.forEach(function(el) {
        if (el.hidden) { kols[0].appendChild(el); return; }   // blijft verborgen in de DOM
        kols[z % n].appendChild(el); z++;
      });
      bak.classList.add('is-verdeeld');
    }
    window.verdeelImpressies = verdeel;
    verdeel();
    var t;
    window.addEventListener('resize', function() {
      clearTimeout(t);
      t = setTimeout(function() { if (aantalKolommen() !== huidig) verdeel(); }, 150);
    });
  })();

  // Homepage scroll reveal
  (function() {
    const revealEls = document.querySelectorAll('#page-home .reveal');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); e.target.classList.add('in'); obs.unobserve(e.target); } });
    }, { threshold: 0, rootMargin: '0px 0px 20% 0px' });
    revealEls.forEach(el => obs.observe(el));
  })();

  // ── Project modal ─────────────────────────────────────────────────────────
  const projects = [
    
    {
      title: "Keizersnee x KWF Bruggenloop 2026",
      tag: "Samenwerking",
      year: "2026",
      desc: "Voor de KWF Bruggenloop 2026 leverde Hockeypolo sportshirts aan het Rotterdamse dispuut Keizersnee. De shirts werden volledig op maat ontworpen en geproduceerd in de kenmerkende kleuren van het dispuut, voorzien van het KWF-logo en het Keizersnee-embleem. De KWF Bruggenloop is een van de grootste hardloopevenementen voor het goede doel in Rotterdam. Door de inzet van de KWF-commissie van het R.S.C./R.V.S.V. is er dit jaar meer dan €100.000,- opgehaald voor kankeronderzoek. Wij zijn trots dat we met onze sportshirts hebben bijgedragen aan de herkenbaarheid en teamspirit van alle deelnemers.",
      details: [
        { icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', label: "KWF" },
        { icon: '<circle cx="12" cy="12" r="10"/><path d="M8 12l2 2 4-4"/>', label: "Hardlopen" },
        { icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', label: "€100.000 opgehaald" }
      ],
      photos: [
        "/fotomateriaal/klantprojecten/keizersnee-kwf2026/keizersnee1.JPG"
      ]
    },
    {
      title: "KWF Bruggenloop 2025",
      tag: "Evenement",
      year: "2025",
      desc: "De KWF Bruggenloop is een jaarlijks hardloopevenement in Rotterdam waarbij studenten en sportclubs geld ophalen voor kankeronderzoek. Voor de editie van 2025 verzorgde Hockeypolo de sportshirts voor meerdere deelnemende disputen van R.S.C./R.V.S.V. De shirts werden volledig op maat geproduceerd in de clubkleuren van elk dispuut, voorzien van het KWF-logo en de dispuutsidentiteit. Met trots kunnen wij zeggen dat de deelnemers dit jaar samen meer dan €100.000 ophaalden voor KWF Kankerbestrijding.",
      details: [
        { icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', label: "KWF" },
        { icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', label: "Hardloopevenement" },
        { icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', label: "€100.000+ opgehaald" }
      ],
      photos: [
        "/fotomateriaal/klantprojecten/kwf-bruggenloop-2025/product-photo-43.jpg",
        "/fotomateriaal/klantprojecten/kwf-bruggenloop-2025/product-photo-42.jpg",
        "/fotomateriaal/klantprojecten/kwf-bruggenloop-2025/product-photo-41.jpg",
        "/fotomateriaal/klantprojecten/kwf-bruggenloop-2025/product-photo-40.jpg",
        "/fotomateriaal/klantprojecten/kwf-bruggenloop-2025/product-photo-39.jpg",
        "/fotomateriaal/klantprojecten/kwf-bruggenloop-2025/product-photo-38.jpg"
      ]
    },
    {
      title: "Dispuutsblouses Botlek (R.S.C./R.V.S.V.)",
      tag: "Dispuut",
      year: "2025",
      desc: "Dispuut Botlek van R.S.C./R.V.S.V. vroeg Hockeypolo om ook dit jaar weer hun dispuutsblouse te regelen. De blouses, met de kenmerkende rode kleur, zijn voorzien van het geborduurde opschrift 'Botlek Dispuut' in lichtblauw op de rug, wat direct zorgt voor de herkenbare en eigenzinnige uitstraling. Wij zorgden voor een snelle doorlooptijd en een uitstekende pasvorm, zodat de blouse met trots kan worden gedragen tijdens borrels en andere dispuutsactiviteiten.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "Dispuut Botlek" },
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "R.S.C./R.V.S.V." },
        { icon: '<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>', label: "Blouses" }
      ],
      photos: [
        "https://static.wixstatic.com/media/d9f76e_4354bbe426304ae69807344a1a664347~mv2.jpg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpg",
        "/fotomateriaal/klantprojecten/botlek/product-photo-37.jpg",
        "/fotomateriaal/klantprojecten/botlek/product-photo-36.jpg",
        "/fotomateriaal/klantprojecten/botlek/botlek1.JPG"
      ]
    },
    {
      title: "Philips Innovation Award 2025",
      tag: "Bedrijf",
      year: "2025",
      desc: "De Philips Innovation Award is een jaarlijkse ondernemerscompetitie waarbij studenten hun innovatieve ideeën pitchen voor een jury van toonaangevende bedrijven en investeerders. Voor de editie van 2025 verzorgde Hockeypolo de merchandise voor de organisatie: stijlvolle quarter-zip sweaters in donkerblauw met het PHIA-logo geborduurd op de borst. De sweaters werden gedragen door de vrijwilligers en het organiserend team tijdens het evenement in Rotterdam, wat zorgde voor een professionele en samenhangende uitstraling. Een mooie samenwerking waarbij onze merchandise bijdroeg aan het imago van één van de meest prestigieuze studentencompetities van Nederland.",
      details: [
        { icon: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>', label: "PHIA" },
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "Ondernemers" },
        { icon: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>', label: "Rotterdam" }
      ],
      photos: [
        "/fotomateriaal/klantprojecten/phia/product-photo-35.jpg",
        "/fotomateriaal/klantprojecten/phia/product-photo-34.jpg",
        "/fotomateriaal/klantprojecten/phia/product-photo-33.jpg",
        "/fotomateriaal/klantprojecten/phia/phia1.jpeg",
        "/fotomateriaal/klantprojecten/phia/phia2.JPG"
      ]
    },
    {
      title: "Dispuutsblouses Ruis (R.S.C./R.V.S.V.)",
      tag: "Dispuut",
      year: "2025",
      desc: "Dispuut Ruis van R.S.C./R.V.S.V. is een van de vaste klanten van Hockeypolo. Ieder jaar verzorgen wij voor hen een nieuwe collectie dispuutsblouses in hun kenmerkende felgroene kleur, voorzien van het 'RUIS est. 2022' logo in roze. De blouses worden gedragen tijdens borrels, dispuutsactiviteiten en zaalavonden. Een jaarlijkse samenwerking waar wij trots op zijn.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "Dispuut Ruis" },
        { icon: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>', label: "Blouses" },
        { icon: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>', label: "Rotterdam" }
      ],
      photos: [
        "/fotomateriaal/klantprojecten/ruis/product-photo-32.jpg",
        "/fotomateriaal/klantprojecten/ruis/product-photo-31.jpg"
      ]
    },
    {
      title: "Dispuut Keizersnee x KWF Bruggenloop 2025",
      tag: "Dispuut",
      year: "2025",
      desc: "Dispuut Keizersnee van R.S.C./R.V.S.V. deed in 2025 mee aan de KWF Bruggenloop in Rotterdam. Hockeypolo verzorgde de sportshirts en hoodies voor de gehele ploeg, bedrukt in de kenmerkende kleuren van Keizersnee met het dispuutslogo en het KWF-embleem. Zo liep het dispuut als één herkenbaar team mee voor een goed doel.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "R.S.C. / R.V.S.V." },
        { icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', label: "Sportshirts & Hoodies" },
        { icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', label: "KWF Bruggenloop" }
      ],
      tags: ["Keizersnee", "KWF Bruggenloop", "Sportshirts"],
      photos: [
        "/fotomateriaal/klantprojecten/keizersnee-kwf2026/keizersnee1.JPG"
      ]
    },
    {
      title: "Philips Innovation Award",
      tag: "Evenement",
      year: "2022",
      desc: "De Philips Innovation Award is een jaarlijkse competitie waarbij studententeams innovatieve oplossingen pitchen voor maatschappelijke vraagstukken. Wij verzorgden de representatieve kleding voor de organisatie: bedrukte polo's en hoodies voor de circa 80 organisatieleden, met het Philips Innovation Award-logo in full colour. Snel, nette kwaliteit en tijdig geleverd.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "80+ organisatieleden" },
        { icon: '<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>', label: "Polo's & Hoodies" },
        { icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', label: "Full colour bedrukking" }
      ],
      photos: [
        "https://static.wixstatic.com/media/d9f76e_f4302756f2ff4f54bab225fa263242cf~mv2.jpeg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpeg",
        "https://static.wixstatic.com/media/d9f76e_4354bbe426304ae69807344a1a664347~mv2.jpg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpg",
        "https://static.wixstatic.com/media/d9f76e_21f771ba5cdb4eff8d6f046e02ca7628~mv2.jpeg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpeg"
      ]
    },
    {
      title: "Dispuut Botlek",
      tag: "Dispuut",
      year: "2023",
      desc: "Voor Dispuut Botlek van R.S.C./R.V.S.V. leverden wij een volledige set dispuutsblousen, voorzien van het Botlek-logo in borduurwerk. De blousen werden op maat gesneden en afgewerkt met de kenmerkende donkere kleuren van het dispuut. Daarnaast verzorgden wij voor hun lustrumfeest een exclusieve lustrumvlag.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "R.S.C. / R.V.S.V." },
        { icon: '<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>', label: "Blousen & Lustrumvlag" },
        { icon: '<path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>', label: "Geborduurde afwerking" }
      ],
      photos: [
        "https://static.wixstatic.com/media/d9f76e_ac443b81bb5d466fa181a424a78525f6~mv2.jpeg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpeg",
        "https://static.wixstatic.com/media/d9f76e_073d26274fd348d8ae0e72dbfeb31199~mv2.jpg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpg",
        "https://static.wixstatic.com/media/d9f76e_0f38141b5d2d4707b8ce7b7c71874f9e~mv2.jpg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpg"
      ]
    },
    {
      title: "Lustrumgala Apache",
      tag: "Gala",
      year: "2022",
      desc: "Ter gelegenheid van het lustrum van Dispuut Apache organiseerden zij een groots gala in Rotterdam. Hockeypolo leverde de bijbehorende lustrumvlag, een groot, hoogwaardig gedrukt exemplaar dat als blikvanger centraal hing in de feestzaal. Naast de vlag maakten wij ook exclusieve galashirts voor de actieve leden.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "R.S.C. / R.V.S.V." },
        { icon: '<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>', label: "Lustrumvlag & Galashirts" },
        { icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', label: "Lustrumjaar 2022" }
      ],
      photos: [
        "https://static.wixstatic.com/media/d9f76e_b13ffbe53de4464d9b6c8ff394ceb583~mv2.jpeg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpeg",
        "https://static.wixstatic.com/media/d9f76e_ac443b81bb5d466fa181a424a78525f6~mv2.jpeg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpeg",
        "https://static.wixstatic.com/media/d9f76e_073d26274fd348d8ae0e72dbfeb31199~mv2.jpg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpg"
      ]
    },
    {
      title: "S.C.D. Apollo",
      tag: "Dispuut",
      year: "2023",
      desc: "S.C.D. Apollo is een Amsterdamse studentenvereniging met een rijke traditie. Voor hun nieuwe collectie verzorgden wij hoogwaardig borduurwerk op klassieke polo's en blazers, met het Apollo-embleem in goud op marineblauw. De samenwerking begon met een persoonlijk adviesgesprek over materiaal en techniek, het resultaat staat er.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "S.C.D. Amsterdam" },
        { icon: '<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>', label: "Polo's & Blazers" },
        { icon: '<path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>', label: "Gouden borduurwerk" }
      ],
      photos: [
        "https://static.wixstatic.com/media/d9f76e_ff0f4fcff7a34692b86769106e7d20a6~mv2.jpeg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpeg",
        "https://static.wixstatic.com/media/d9f76e_b13ffbe53de4464d9b6c8ff394ceb583~mv2.jpeg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpeg",
        "https://static.wixstatic.com/media/d9f76e_4354bbe426304ae69807344a1a664347~mv2.jpg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpg",
        "/fotomateriaal/klantprojecten/apollo-2023/product-photo-30.jpg"
      ]
    },
    {
      title: "Dispuut Keizersnee",
      tag: "Dispuut",
      year: "2024",
      desc: "Voor Dispuut Keizersnee van R.S.C./R.V.S.V. maakten wij een complete nieuwe collectie sportshirts en hoodies. Het ontwerp werd in nauwe samenwerking met het dispuut ontwikkeld: de huiskleuren verwerkt in een strak modern design, met het Keizersnee-wapen als centraal element. Alles binnen twee weken geleverd, klaar voor het nieuwe collegejaar.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "R.S.C. / R.V.S.V." },
        { icon: '<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>', label: "Sportshirts & Hoodies" },
        { icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', label: "Levering in 2 weken" }
      ],
      photos: [
        "https://static.wixstatic.com/media/d9f76e_58b3f1285a134f7fbd7827597d041767~mv2.jpg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpg",
        "https://static.wixstatic.com/media/d9f76e_ff0f4fcff7a34692b86769106e7d20a6~mv2.jpeg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpeg",
        "https://static.wixstatic.com/media/d9f76e_073d26274fd348d8ae0e72dbfeb31199~mv2.jpg/v1/fit/w_1400,h_1400,q_80,enc_auto/foto.jpg"
      ]
    },
    {
      title: "Meatboys 2026",
      tag: "Evenement",
      year: "2026",
      desc: "The Meat Boys is een Rotterdams fenomeen: een premium slagerij en cateringbedrijf dat bekendstaat om zijn spectaculaire live cooking events. Voor hun event in 2026 verzorgde Hockeypolo de teamkleding voor het volledige keukenteam: strakke zwarte sweaters met het iconische Meatboys-logo geborduurd op de borst. De sweaters zorgden voor een uniforme, professionele uitstraling die naadloos aansloot bij het no-nonsense imago van het merk. Van chef tot assistent — iedereen herkenbaar in dezelfde outfit, klaar voor actie.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "The Meat Boys" },
        { icon: '<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>', label: "Sweaters" },
        { icon: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>', label: "Rotterdam" }
      ],
      photos: [
        "/fotomateriaal/klantprojecten/meatboys-2026/meatboys-rug.jpg",
        "/fotomateriaal/klantprojecten/meatboys-2026/meatboys-team.jpg",
        "/fotomateriaal/klantprojecten/meatboys-2026/meatboys-bus.jpg",
        "/fotomateriaal/klantprojecten/meatboys-2026/meatboys-toonbank.jpg",
        "/fotomateriaal/klantprojecten/meatboys-2026/meatboys-steaks.jpg",
        "/fotomateriaal/klantprojecten/meatboys-2026/meatboys-burger.jpg",
        "/fotomateriaal/klantprojecten/meatboys-2026/product-photo-29.jpg"
      ]
    },
      {
      title: "Custom sweaters voor dispuut S.C.D. Apollo (S.A. Comitas)",
      tag: "Studenten",
      year: "2025",
      desc: "S.C.D. Apollo is een Amsterdams studentendispuut dat valt onder S.A. Comitas. Ter ere van hun lustrum vroegen zij Hockeypolo om een exclusieve sweater-collectie te produceren die de gelegenheid waardig was. De grijze crewneck sweaters zijn voorzien van een bordeauxrood geborduurde Apollo-mascotte op de borst — een gevleugelde ruiter die het karakter van het dispuut perfect weergeeft. Op de mouw staat in stijlvol off-white borduurwerk 'Bar Shaffy' verwerkt, een knipoog naar de vaste kroeg van het dispuut. Het resultaat: een tijdloze lustrumtrui die al jaren na het feest met trots gedragen wordt.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "S.C.D. Apollo" },
        { icon: '<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>', label: "Sweaters" },
        { icon: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>', label: "Amsterdam" }
      ],
      photos: [
        "/fotomateriaal/klantprojecten/apollo-comitas-2025/product-photo-28.jpg",
        "/fotomateriaal/klantprojecten/apollo-comitas-2025/product-photo-27.jpg",
        "/fotomateriaal/klantprojecten/apollo-comitas-2025/product-photo-26.jpg"
      ]
    },
    {
      title: "Vlaggen Dispuut Apache (R.S.C./R.V.S.V.)",
      tag: "Dispuut",
      year: "2024",
      desc: "Dispuut Apache van R.S.C./R.V.S.V. vierde hun lustrumjaar en wilde dat met stijl markeren. Hockeypolo leverde een set hoogwaardige dispuutsvlaggen, bedrukt in de huiskleuren van Apache met het dispuutslogo centraal. De vlaggen waren zichtbaar op elk lustrumactiviteit en zorgden voor een herkenbare uitstraling tijdens het gehele lustrumjaar.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "R.S.C. / R.V.S.V." },
        { icon: '<path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>', label: "Vlaggen" },
        { icon: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>', label: "Rotterdam" }
      ],
      tags: ["Vlaggen", "Apache Lustrum", "Rotterdam"],
      photos: [
        "/fotomateriaal/klantprojecten/apache-vlaggen-2024/apache1.jpg"
      ]
    },
    {
      title: "Dispuut Keizersnee x KWF Bruggenloop 2026",
      tag: "Evenement",
      year: "2026",
      desc: "De KWF Bruggenloop is een jaarlijks hardloopevenement in Rotterdam waarbij studenten geld ophalen voor kankeronderzoek. Voor het derde jaar op rij verzorgde Hockeypolo de sportshirts voor Dispuut Keizersnee, een van de deelnemende studentenverenigingen van R.S.C./R.V.S.V. De shirts, voorzien van het KWF-logo en de dispuutsidentiteit, droegen bij aan de zichtbaarheid van KWF tijdens het evenement. Dit jaar werd opnieuw een indrukwekkend bedrag opgehaald: samen brachten de deelnemers meer dan €100.000 bijeen voor KWF Kankerbestrijding. Een initiatief waar wij als Hockeypolo trots op zijn deel van uit te maken.",
      details: [
        { icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', label: "KWF Kankerbestrijding" },
        { icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', label: "Hardloopevenement" },
        { icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', label: "€100.000+ opgehaald" }
      ],
      photos: [
        "/fotomateriaal/klantprojecten/keizersnee-kwf2026/product-photo-25.jpg",
        "/fotomateriaal/klantprojecten/keizersnee-kwf2026/product-photo-24.jpg",
        "/fotomateriaal/klantprojecten/keizersnee-kwf2026/product-photo-23.jpg",
        "/fotomateriaal/klantprojecten/keizersnee-kwf2026/product-photo-22.jpg"
      ]
    }
,
    {
      title: "Dispuut Fraters x KWF Bruggenloop 2026",
      tag: "Evenement",
      year: "2026",
      desc: "Voor de KWF Bruggenloop 2026 verzorgde Hockeypolo de sportshirts voor Dispuut Fraters, een van de deelnemende studentenverenigingen van R.S.C./R.V.S.V. in Rotterdam. Het hardloopevenement staat al jaren in het teken van fondsenwerving voor KWF Kankerbestrijding, en ook dit jaar droegen de deelnemers met trots hun shirts met het KWF-logo. De shirts werden volledig op maat gemaakt in de kleuren van het dispuut, zodat Fraters herkenbaar en eensgezind aan de start verscheen. Samen met alle andere deelnemende disputen werd opnieuw meer dan €100.000 opgehaald voor kankeronderzoek. Een mooi voorbeeld van hoe sport, gemeenschap en een goed doel samenkomen.",
      details: [
        { icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', label: "Hardlopen" },
        { icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', label: "KWF" },
        { icon: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>', label: "Rotterdam" }
      ],
      photos: [
        "/fotomateriaal/klantprojecten/fraters-kwf2026/product-photo-21.jpg",
        "/fotomateriaal/klantprojecten/fraters-kwf2026/product-photo-20.jpg",
        "/fotomateriaal/klantprojecten/fraters-kwf2026/product-photo-19.jpg"
      ]
    },
    {
      title: "R.S.C./R.V.S.V. Eurekaweek 2026",
      tag: "Evenement",
      year: "2026",
      desc: "Tijdens de Eurekaweek 2026, de introductieweek in Rotterdam, droeg het team van het R.S.C./R.V.S.V. paarse sportshirts van Hockeypolo met een geel-gouden opdruk. Zo was iedereen op het terrein direct herkenbaar, van het podium tot het terras.",
      details: [
        { icon: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', label: "R.S.C./R.V.S.V." },
        { icon: '<path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>', label: "Sportshirts" },
        { icon: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>', label: "Rotterdam" }
      ],
      photos: [
        "/fotomateriaal/klantprojecten/eurekaweek-2026/eureka-stelz.jpg",
        "/fotomateriaal/klantprojecten/eurekaweek-2026/eureka-duo.jpg",
        "/fotomateriaal/klantprojecten/eurekaweek-2026/eureka-trio.jpg",
        "/fotomateriaal/klantprojecten/eurekaweek-2026/eureka-groep.jpg",
        "/fotomateriaal/klantprojecten/eurekaweek-2026/eureka-podium.jpg",
        "/fotomateriaal/klantprojecten/eurekaweek-2026/eureka-publiek.jpg",
        "/fotomateriaal/klantprojecten/eurekaweek-2026/eureka-terras.jpg"
      ]
    }
  ];

  let currentProject = null;
  let currentPhoto = 0;

  function openProject(idx) {
    currentProject = projects[idx];
    currentPhoto = 0;
    const modal = document.getElementById('project-modal');

    // Populate info
    document.getElementById('proj-tag').textContent   = currentProject.tag;
    document.getElementById('proj-year').textContent  = currentProject.year;
    document.getElementById('proj-title').textContent = currentProject.title;
    document.getElementById('proj-desc').textContent  = currentProject.desc;

    // Detail chips
    const detailsEl = document.getElementById('proj-details');
    detailsEl.innerHTML = currentProject.details.map(d =>
      `<div class="proj-detail-item">
        <svg viewBox="0 0 24 24">${d.icon}</svg>${d.label}
      </div>`
    ).join('');

    // Thumbnails
    const thumbsEl = document.getElementById('proj-thumbs');
    thumbsEl.innerHTML = currentProject.photos.map((src, i) =>
      `<div class="proj-thumb ${i===0?'active':''}" onclick="goPhoto(event,${i})">
         <img loading="lazy" decoding="async" src="${src}" alt="foto ${i+1}" />
       </div>`
    ).join('');

    // Main image
    setMainPhoto(0);

    // Show modal
    document.body.style.overflow = 'hidden';
    modal.classList.add('open');
  }

  function setMainPhoto(idx) {
    currentPhoto = idx;
    const photos = currentProject.photos;
    const img = document.getElementById('proj-main-img');
    img.classList.add('switching');
    setTimeout(() => {
      img.src = photos[idx];
      img.alt = currentProject.title + ', foto ' + (idx+1);
      img.classList.remove('switching');
    }, 200);

    document.getElementById('proj-photo-num').textContent   = idx + 1;
    document.getElementById('proj-photo-total').textContent = photos.length;

    // Update thumb active state
    document.querySelectorAll('.proj-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === idx);
    });
  }

  function goPhoto(e, idx) {
    e.stopPropagation();
    setMainPhoto(idx);
  }

  function nextPhoto(e) {
    e.stopPropagation();
    const next = (currentPhoto + 1) % currentProject.photos.length;
    setMainPhoto(next);
  }

  function prevPhoto(e) {
    e.stopPropagation();
    const prev = (currentPhoto - 1 + currentProject.photos.length) % currentProject.photos.length;
    setMainPhoto(prev);
  }

  function closeModal() {
    document.getElementById('project-modal').classList.remove('open');
    document.body.style.overflow = '';
  }

  function closeProjectModal(e) {
    if (e.target === document.getElementById('project-modal')) closeModal();
  }

  // ESC key to close both modals
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(); closeProduct(); }
  });

  // ── Product modal ──────────────────────────────────────────────────────────
  const products = [
    {
      id: 0,
      name: "T-shirts",
      minQty: 15,
      desc: "Hoogwaardige T-shirts volledig op maat bedrukt of geborduurd met jouw logo, tekst of ontwerp. Beschikbaar in tientallen kleuren en maten, geschikt voor elke gelegenheid.",
      specs: ["Katoen of polyester blend", "Zeefdruk, DTG of borduurwerk", "Alle kleuren en maten beschikbaar", "Geschikt voor kleine en grote aantallen"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-18.png",
        "/fotomateriaal/homepage-productoverzicht/product-photo-17.png"
      ]
    },
    {
      id: 1,
      name: "Polo's",
      minQty: 15,
      desc: "Klassieke polo's in piqué stof, beschikbaar in effen uitvoering of met contrasterende bies. Perfect voor sportclubs, bedrijven en studentenverenigingen.",
      specs: ["100% katoen piqué", "Geborduurde of gedrukte branding", "Effen of met streepdetail", "Unisex pasvorm beschikbaar"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-16.png",
        "/fotomateriaal/homepage-productoverzicht/product-photo-15.png"
      ]
    },
    {
      id: 2,
      name: "Hoodies",
      minQty: 10,
      desc: "Warme hoodies in fleece of french terry, ideaal als clubkleding of dispuutsartikel. Voorzien van kangoeroezak en verstelbare capuchon.",
      specs: ["280-320g fleece of french terry", "Zeefdruk of borduurwerk", "Unisex snit", "Geschikt voor hoge aantallen"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-14.png"
      ]
    },
    {
      id: 3,
      name: "Quarter-zip Sweaters",
      minQty: 12,
      desc: "Stijlvolle quarter-zip sweaters met ritssluiting bij de kraag. Populair als teamwear, dispuutsartikel en bedrijfskleding. Verkrijgbaar met geborduurde branding.",
      specs: ["Fleece of french terry", "Rits bij kraag", "Borduurwerk of print", "Meerdere kleuren beschikbaar"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-13.png",
        "/fotomateriaal/homepage-productoverzicht/product-photo-12.png"
      ]
    },
    {
      id: 4,
      name: "Sportshirts",
      minQty: 15,
      desc: "Functionele sportshirts in ademend materiaal, perfect voor hockey, voetbal en andere sporten. Verkrijgbaar in tweekleurig design met sublimatiemogelijkheden.",
      specs: ["100% polyester, ademend", "Sublimatie of zeefdruk", "Teamkleurenoptie", "Alle maten beschikbaar"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-11.png"
      ]
    },
    {
      id: 5,
      name: "Overhemden",
      minQty: 15,
      desc: "Formele overhemden voor gala's, lustrumactiviteiten en bedrijfsevents. Voorzien van geborduurd logo of naam op de borst of manchet.",
      specs: ["Katoen of polyester mix", "Slanke of rechte snit", "Borduurwerk op borst of manchet", "Beschikbaar in meerdere kleuren"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-10.png"
      ]
    },
    {
      id: 6,
      name: "Sjaals",
      minQty: 20,
      desc: "Op maat geweven of gebreide sjaals in jouw clubkleuren. Verkrijgbaar als supporterssjaal met franjes, volledig gepersonaliseerd met logo en tekst.",
      specs: ["Geweven of gebreid", "Eigen kleur en logo", "Franjes naar keuze"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-9.png",
        "/fotomateriaal/homepage-productoverzicht/product-photo-8.png"
      ]
    },
    {
      id: 7,
      name: "Sokken",
      minQty: 25,
      desc: "Op maat gebreide sokken in jouw clubkleuren. Voorzien van logo of tekstborduurwerk. Populair als dispuuts- of clubartikel.",
      specs: ["Katoen/nylon mix", "Op maat gebreide patronen", "Eén maat of meerdere maten"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-7.png"
      ]
    },
    {
      id: 8,
      name: "Zwembroeken",
      minQty: 10,
      desc: "Bedrukte zwembroeken voor roeiverenigingen, watersporten en evenementen. Voorzien van gekleurd koordje en logodruk op de zijkant.",
      specs: ["100% polyester, sneldrogend", "Sublimatiemogelijkheid", "Maat S t/m XXL", "Bedrukt koordje mogelijk"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-6.png"
      ]
    },
    {
      id: 9,
      name: "Schorten",
      minQty: 10,
      desc: "Op maat bedrukte of geborduurde schorten voor horeca, evenementen en teamactiviteiten. Professionele uitstraling met jouw logo of naam op de borst of zak.",
      specs: ["Katoen of polyester mix", "Zeefdruk of borduurwerk", "Verstelbaar nekband en tailleband"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-5.png"
      ]
    },
    {
      id: 10,
      name: "Paraplu's",
      minQty: 20,
      desc: "Stijlvolle vouwparaplu's met bedrukte panelen in jouw clubkleur of logo. Ideaal als relatiegeschenk of evenementartikel.",
      specs: ["Automatisch open/dicht", "Windproof frame", "Panelen bedrukt naar keuze", "Geschikt voor reliëflogo"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-4.png"
      ]
    },
    {
      id: 11,
      name: "Handdoeken",
      minQty: 20,
      desc: "Zachte handdoeken in badstof, beschikbaar als strandhanddoek of sporthanddoek. Voorzien van geborduurde naam of zeefdruk.",
      specs: ["400-600g badstof", "Borduurwerk of zeefdruk", "Sport- of strandformaat"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-3.png"
      ]
    },
    {
      id: 12,
      name: "Mutsen",
      minQty: 30,
      desc: "Gebreide mutsen in jouw teamkleur of clubkleur. Voorzien van geborduurde tekst of logo op de manchet. Populair bij roeiverenigingen en sportclubs.",
      specs: ["100% acryl of wol", "Geborduurde branding", "One size fits most", "Verkrijgbaar met of zonder pompon"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-2.png"
      ]
    },
    {
      id: 13,
      name: "Vlaggen",
      minQty: 10,
      desc: "Op maat gemaakte vlaggen voor verenigingen, evenementen en bedrijven. Volledig bedrukt met jouw logo, wapen of clubkleuren. Verkrijgbaar als beachflag, gevelvlag of lustrumvlag.",
      specs: ["Polyester satijn of doek", "Volledige sublimatiemogelijkheid", "Metalen ringen voor bevestiging"],
      photos: [
        "/fotomateriaal/homepage-productoverzicht/product-photo-1.png"
      ]
    },
  ];


  let currentProduct = null;
  let currentProdPhoto = 0;

  // Zet T-shirts afbeelding in collectie-sectie
  (function() {
    document.addEventListener('DOMContentLoaded', function() {
      var img = document.getElementById('collectie-vlaggen-img');
      if (img && typeof products !== 'undefined' && products[13]) {
        img.src = products[13].photos[0];
      }
    });
  })();

  function openProduct(idx) {
    currentProduct = products[idx];
    currentProdPhoto = 0;
    const modal = document.getElementById('product-modal');

    const tagEl = document.getElementById('prod-tag');
    if (tagEl) tagEl.textContent = '';
    document.getElementById('prod-title').textContent = currentProduct.name;
    document.getElementById('prod-desc').textContent  = currentProduct.desc;

    // Minimale afname (harde vereiste) tonen indien aanwezig
    const minEl = document.getElementById('prod-minafname');
    if (minEl) {
      if (currentProduct.minQty) {
        minEl.textContent = 'Min. afname ' + currentProduct.minQty + ' stuks';
        minEl.style.display = 'inline-flex';
      } else {
        minEl.style.display = 'none';
      }
    }

    // Spec chips
    const detEl = document.getElementById('prod-details');
    detEl.innerHTML = currentProduct.specs.map(s =>
      `<div class="proj-detail-item">
        <svg viewBox="0 0 24 24"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>${s}
      </div>`
    ).join('');

    // Thumbnails
    const thumbsEl = document.getElementById('prod-thumbs');
    thumbsEl.innerHTML = currentProduct.photos.map((src, i) =>
      `<div class="proj-thumb ${i===0?'active':''}" onclick="goProdPhoto(event,${i})">
         <img loading="lazy" decoding="async" src="${src}" alt="foto ${i+1}" />
       </div>`
    ).join('');

    setProdMainPhoto(0);

    // Contact button navigates to contact page and closes modal
    document.getElementById('prod-contact-btn').onclick = function() {
      closeProduct();
      showPage('contact');
    };

    // Toon "Ontwerp zelf" + kleurkiezer alleen bij sportshirts
    // (MVP — uit te breiden naar meer producten later)
    var designBtn      = document.getElementById('prod-design-btn');
    var customizerBlk  = document.getElementById('prod-customizer-block');
    var colorRow       = document.getElementById('prod-color-row');
    var isCustomisable = /sportshirt/i.test(currentProduct.name);

    if (designBtn)     designBtn.style.display     = isCustomisable ? 'inline-flex' : 'none';
    if (customizerBlk) customizerBlk.style.display = isCustomisable ? 'block' : 'none';

    if (isCustomisable && colorRow && typeof SHIRT_COLORS !== 'undefined') {
      // Reset alleen de dots (label blijft staan)
      Array.from(colorRow.querySelectorAll('.product-color-dot')).forEach(function(d){ d.remove(); });
      SHIRT_COLORS.forEach(function(c) {
        var dot = document.createElement('span');
        dot.className = 'product-color-dot';
        dot.style.background = c.hex;
        dot.title = c.name + ' — open de ontwerptool';
        dot.style.cursor = 'pointer';
        dot.onclick = function() { goToDesignerFromProduct(c.slug); };
        colorRow.appendChild(dot);
      });
    }

    document.body.style.overflow = 'hidden';
    modal.classList.add('open');
  }

  // Open de ontwerptool vanuit de productmodal en geef optioneel de gekozen kleur mee
  function goToDesignerFromProduct(colorSlug) {
    try {
      if (colorSlug) sessionStorage.setItem('ontwerp-shirt-color', colorSlug);
    } catch (e) {}
    closeProduct();
    showPage('ontwerp-tool');
  }

  function setProdMainPhoto(idx) {
    currentProdPhoto = idx;
    const photos = currentProduct.photos;
    const img = document.getElementById('prod-main-img');
    img.classList.add('switching');
    setTimeout(() => {
      img.src = photos[idx];
      img.alt = currentProduct.title + ', foto ' + (idx+1);
      img.classList.remove('switching');
    }, 200);
    document.getElementById('prod-photo-num').textContent   = idx + 1;
    document.getElementById('prod-photo-total').textContent = photos.length;
    document.querySelectorAll('#product-modal .proj-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === idx);
    });
  }

  function goProdPhoto(e, idx) { e.stopPropagation(); setProdMainPhoto(idx); }
  function nextProdPhoto(e) { e.stopPropagation(); setProdMainPhoto((currentProdPhoto + 1) % currentProduct.photos.length); }
  function prevProdPhoto(e) { e.stopPropagation(); setProdMainPhoto((currentProdPhoto - 1 + currentProduct.photos.length) % currentProduct.photos.length); }

  function closeProduct() {
    document.getElementById('product-modal').classList.remove('open');
    document.body.style.overflow = '';
  }

  function closeProdModal(e) {
    if (e.target === document.getElementById('product-modal')) closeProduct();
  }

  // ── FAQ categorie scroll ──────────────────────────────────────────────────
  function scrollToFaqGroup(id) {
    var el = document.getElementById(id);
    if (!el) return;
    document.querySelectorAll('.faq-cat-link').forEach(function(a) { a.classList.remove('active'); });
    if (event && event.currentTarget) event.currentTarget.classList.add('active');
    setTimeout(function() { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
  }

  // ── Mobiel hamburger menu ─────────────────────────────────────────────────
  function toggleMobileMenu() {
    var menu = document.getElementById('mobile-menu');
    var btn  = document.getElementById('nav-hamburger');
    if (!menu || !btn) return;
    menu.classList.toggle('open');
    btn.classList.toggle('open');
  }
  function closeMobileMenu() {
    var menu = document.getElementById('mobile-menu');
    var btn  = document.getElementById('nav-hamburger');
    if (menu) menu.classList.remove('open');
    if (btn)  btn.classList.remove('open');
  }

  // ── Bestand upload ────────────────────────────────────────────────────────
  var uploadedFiles = [];

  function handleFileSelect(input) {
    Array.from(input.files).forEach(function(file) {
      if (!uploadedFiles.find(function(f){ return f.name === file.name && f.size === file.size; })) {
        uploadedFiles.push(file);
      }
    });
    input.value = '';
    renderFileList();
  }

  function removeFile(idx) {
    uploadedFiles.splice(idx, 1);
    renderFileList();
  }

  function renderFileList() {
    var list = document.getElementById('file-list');
    if (!list) return;
    list.innerHTML = '';
    uploadedFiles.forEach(function(file, i) {
      var size = file.size < 1024 * 1024
        ? Math.round(file.size / 1024) + ' KB'
        : (file.size / (1024 * 1024)).toFixed(1) + ' MB';
      var item = document.createElement('div');
      item.className = 'file-item';
      item.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;color:var(--green)"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>'
        + '<span class="file-item-name">' + file.name + '</span>'
        + '<span class="file-item-size">' + size + '</span>'
        + '<button class="file-item-remove" onclick="removeFile(' + i + ')" title="Verwijderen">'
        + '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
        + '</button>';
      list.appendChild(item);
    });
  }

  // Drag & drop
  document.addEventListener('DOMContentLoaded', function() {
    var area = document.getElementById('file-upload-area');
    if (!area) return;
    area.addEventListener('dragover', function(e) { e.preventDefault(); area.classList.add('drag-over'); });
    area.addEventListener('dragleave', function() { area.classList.remove('drag-over'); });
    area.addEventListener('drop', function(e) {
      e.preventDefault();
      area.classList.remove('drag-over');
      var input = document.getElementById('cf-bestanden');
      Array.from(e.dataTransfer.files).forEach(function(file) {
        if (!uploadedFiles.find(function(f){ return f.name === file.name && f.size === file.size; })) {
          uploadedFiles.push(file);
        }
      });
      renderFileList();
    });
  });

  // ── Contactformulier versturen ────────────────────────────────────────────
  // We submitten het formulier zelf via fetch + FormData. Daarmee voegen we elk
  // bestand uit uploadedFiles expliciet toe als bijlage. Dat is betrouwbaarder
  // dan `fileInput.files = DataTransfer.files`, wat in sommige browsers
  // JS-gegenereerde File-objecten (zoals ontwerp-PNG's uit de ontwerptool)
  // tijdens form-submit kan laten vallen.
  function validateForm() {
    var voornaam   = document.getElementById('cf-voornaam').value.trim();
    var achternaam = document.getElementById('cf-achternaam').value.trim();
    var email      = document.getElementById('cf-email').value.trim();
    var bericht    = document.getElementById('cf-bericht').value.trim();
    var hoeEl      = document.getElementById('cf-hoe');
    var hoe        = hoeEl ? hoeEl.value : 'n.v.t.';
    var feedback   = document.getElementById('cf-feedback');

    if (!voornaam || !achternaam || !email || !bericht || !hoe) {
      feedback.style.color = '#e53e3e';
      feedback.textContent = 'Vul alle verplichte velden in (voornaam, achternaam, e-mail, bericht en hoe je ons gevonden hebt).';
      if (!hoe && hoeEl) hoeEl.focus();
      return false;
    }

    // Zet velden klaar
    var subjectEl = document.getElementById('cf-subject');
    if (subjectEl) subjectEl.value = 'Nieuwe aanvraag via website – ' + voornaam + ' ' + achternaam;

    var nextEl = document.querySelector('input[name="_next"]');
    if (nextEl) nextEl.value = window.location.origin + '/aanvraag/bedankt';

    var waOptIn  = document.getElementById('cf-whatsapp-opt-in');
    var waHidden = document.getElementById('cf-whatsapp-hidden');
    if (waOptIn && waHidden) waHidden.value = waOptIn.checked ? 'Ja' : 'Nee';

    var btn = document.getElementById('cf-submit-btn');
    if (btn) {
      btn.disabled = true;
      var svg = btn.querySelector('svg');
      if (svg) svg.style.display = 'none';
      if (btn.childNodes[0]) btn.childNodes[0].textContent = 'Versturen... ';
    }

    // Bouw FormData expliciet uit het formulier + voeg ALLE uploadedFiles toe
    var form = document.getElementById('contact-form');
    var fd   = new FormData(form);
    // Herkomst: segment + via_advertentie (ja/nee), zonder de klik-ID zelf (consent.js)
    if (window.hpVoegHerkomstToe) window.hpVoegHerkomstToe(fd, 'algemeen');
    fd.set('_replyto', email);
    // FormSubmit toont in zijn e-mail-tabel maar één rij per veldnaam, dus
    // meerdere bestanden onder hetzelfde "attachment"-veld worden visueel
    // samengevouwen tot één. We geven daarom elk bestand een uniek veldnaam:
    //   attachment, attachment2, attachment3, ...
    // Daarmee komen alle PNG's apart in de mail terecht.
    fd.delete('attachment');
    uploadedFiles.forEach(function(f, i) {
      var fieldName = i === 0 ? 'attachment' : 'attachment' + (i + 1);
      fd.append(fieldName, f, f.name);
    });

    // Voor de zekerheid ook even een lijst van bestandsnamen + groottes in een
    // hidden veld — dan zien we in de e-mail meteen welke bijlagen verwacht
    // waren én hoe groot, ook als FormSubmit er ooit eentje stilletjes zou
    // afkappen. Handig voor debugging.
    if (uploadedFiles.length) {
      var totalKb = 0;
      var lines = uploadedFiles.map(function(f) {
        var kb = Math.round((f.size || 0) / 1024);
        totalKb += kb;
        return f.name + ' (' + kb + ' KB)';
      });
      fd.set('Bijlagen', lines.join(' · ') + ' — totaal ' + totalKb + ' KB');
    }

    // Submit cross-origin naar FormSubmit. multipart/form-data is een "simple
    // request", dus geen CORS-preflight nodig. Response is opaque (no-cors),
    // maar de e-mail wordt aan onze kant wel netjes afgeleverd.
    // Kopie naar de aanvragen-spreadsheet (alleen als die gekoppeld is, zie consent.js)
    if (window.hpStuurNaarSheet) window.hpStuurNaarSheet(fd, /ontwerptool/i.test(bericht) ? 'Ontwerptool' : 'Contact');
    fetch(form.action, { method: 'POST', mode: 'no-cors', body: fd })
      .then(function() {
        // Eenmalige vlag voor de conversie op /bedankt + gclid meenemen (consent.js)
        if (window.hpMarkeerAanvraag) window.hpMarkeerAanvraag();
        window.location.href = window.hpUrl ? window.hpUrl('/aanvraag/bedankt') : '/aanvraag/bedankt';
      })
      .catch(function() {
        feedback.style.color = '#e53e3e';
        feedback.textContent = 'Verzenden lukte niet. Probeer het opnieuw of mail direct naar info@hockeypolo.com.';
        if (btn) {
          btn.disabled = false;
          if (btn.childNodes[0]) btn.childNodes[0].textContent = 'Verstuur aanvraag ';
          var svg2 = btn.querySelector('svg');
          if (svg2) svg2.style.display = '';
        }
      });

    return false; // wij sturen zelf via fetch, dus voorkom native submit
  }

  function verstuurAanvraag() { return validateForm(); }

  // ═══════════════════════════════════════════════════════════════
  // ONTWERPTOOL — sportshirt customizer (MVP)
  // ═══════════════════════════════════════════════════════════════
  var designerCanvas = null;
  var designerColors = ['#000000','#ffffff','#00A652','#e53e3e','#2563eb','#facc15','#f97316','#7c3aed'];
  var designerInitialised = false;
  // Logische afmeting van het canvas (ongeacht zoom / responsive schaling).
  // Gebruik deze constante overal waar je canvas-coördinaten berekent (centreren, plaatsen).
  var CANVAS_LOGICAL_SIZE = 600;

  // Beschikbare shirt-kleuren (Primex). Slug komt overeen met de mapnaam in
  // /shirt-designer/sportshirt-{slug}/. Hex is alleen voor het swatch-rondje.
  var SHIRT_COLORS = [
    { slug: 'white',        name: 'Wit',          hex: '#ffffff' },
    { slug: 'black',        name: 'Zwart',        hex: '#0c0c0c' },
    { slug: 'french-navy',  name: 'Marineblauw',  hex: '#1f2942' },
    { slug: 'royal-blue',   name: 'Koningsblauw', hex: '#1d3fb0' },
    { slug: 'aqua',         name: 'Aqua',         hex: '#3cc4d9' },
    { slug: 'forest-green', name: 'Bosgroen',     hex: '#1f4d34' },
    { slug: 'lemon',        name: 'Citroengeel',  hex: '#f4e04d' },
    { slug: 'neon-orange',  name: 'Neon Oranje',  hex: '#ff6f1a' },
    { slug: 'red',          name: 'Rood',         hex: '#c8102e' },
    { slug: 'neon-pink-2',  name: 'Neon Roze',    hex: '#ff1f8f' },
    { slug: 'dark-purple',  name: 'Donkerpaars',  hex: '#3d1e55' }
  ];
  var designerCurrentColor = 'white'; // default — wordt overschreven door sessionStorage/initShirtColor

  // Bouw het pad naar een shirt-foto voor (color, side).
  // De fysieke foto-naam kan afwijken van de tab-naam: linker- en rechtermouw
  // delen bv. de "zijkant"-foto (rechtermouw wordt later horizontaal gespiegeld).
  function shirtImageUrl(colorSlug, side) {
    var cfg = designerSides[side];
    var photoSide = (cfg && cfg.imgSide) ? cfg.imgSide : side;
    return '/shirt-designer/sportshirt-' + colorSlug + '/sportshirt-' + colorSlug + '-' + photoSide + '.png';
  }

  // Per-zijde ontwerp-staten (Fabric JSON) + drukgebied-rechthoek.
  // De shirt-achtergrond is afhankelijk van designerCurrentColor en wordt dynamisch
  // opgehaald via shirtImageUrl(). De printArea-config blijft op basis van zijde.
  // Linkermouw gebruikt de zijkant-foto; rechtermouw idem maar gespiegeld (flipBg).
  var designerSides = {
    'voorkant':    { flipBg: false, state: null, printArea: { left: 200, top: 200, width: 200, height: 260 } },
    'achterkant':  { flipBg: false, state: null, printArea: { left: 180, top: 170, width: 240, height: 320 } },
    'linkermouw':  { flipBg: false, state: null, imgSide: 'zijkant', printArea: { left: 240, top: 220, width: 120, height: 200 } },
    'rechtermouw': { flipBg: true,  state: null, imgSide: 'zijkant', printArea: { left: 240, top: 220, width: 120, height: 200 } }
  };
  var designerCurrentSide = 'voorkant';
  var isLoadingSide = false; // voorkomt dat clear/load events de zojuist opgeslagen state wissen
  var shirtImageCache = {};  // cache voor geladen shirt-template HTMLImageElements (snelle wissel)

  // Undo/redo history per zijde
  var designerHistory    = { 'voorkant': [], 'achterkant': [], 'linkermouw': [], 'rechtermouw': [] };
  var designerHistoryIdx = { 'voorkant': -1, 'achterkant': -1, 'linkermouw': -1, 'rechtermouw': -1 };
  var isApplyingHistory = false;
  var SNAP_THRESHOLD = 10; // pixels rondom midden waar elementen "vastklikken"

  function initDesigner() {
    if (designerInitialised) return;
    if (typeof fabric === 'undefined') { console.warn('Fabric.js niet geladen'); return; }
    var canvasEl = document.getElementById('designer-canvas');
    if (!canvasEl) return;

    designerCanvas = new fabric.Canvas('designer-canvas', {
      backgroundColor: '#f5f5f5',
      preserveObjectStacking: true
    });

    // Lees eventueel een vooraf gekozen kleur uit sessionStorage (komt van productmodal)
    try {
      var storedColor = sessionStorage.getItem('ontwerp-shirt-color');
      if (storedColor && SHIRT_COLORS.some(function(c){ return c.slug === storedColor; })) {
        designerCurrentColor = storedColor;
      }
      sessionStorage.removeItem('ontwerp-shirt-color');
    } catch (e) {}

    // Bouw de shirt-kleur kiezer
    buildShirtColorPicker();

    // Pre-cache alle shirt-foto's voor de huidige kleur zodat tab-wisselen direct gebeurt
    preloadShirtImages();

    // Laad de eerste zijde (voorkant)
    loadDesignerSide('voorkant');

    // Bouw kleurenrij
    var colorRow = document.getElementById('designer-color-row');
    if (colorRow && colorRow.children.length === 0) {
      designerColors.forEach(function(c) {
        var sw = document.createElement('div');
        sw.className = 'designer-color-swatch';
        sw.style.background = c;
        sw.dataset.color = c;
        sw.onclick = function() { setDesignerColor(c); };
        colorRow.appendChild(sw);
      });
    }

    // Selectie-events
    designerCanvas.on('selection:created', updateDesignerPropsPanel);
    designerCanvas.on('selection:updated', updateDesignerPropsPanel);
    designerCanvas.on('selection:cleared', updateDesignerPropsPanel);
    designerCanvas.on('object:modified', function(e) {
      // Voor tekst: bewaar de visuele grootte als echte fontSize (scale → fontSize)
      bakeTextScaleIntoFontSize(e);
      updateDesignerPropsPanel();
      saveDesignerSideState();
    });
    designerCanvas.on('object:scaling', syncImgSizeSliderFromObject);
    designerCanvas.on('object:added',    saveDesignerSideState);
    designerCanvas.on('object:removed',  saveDesignerSideState);
    designerCanvas.on('object:moving',   snapToCenter);

    designerInitialised = true;

    // Pas canvas-grootte direct aan aan het scherm, en luister naar resize-events.
    // Eerste call in een RAF om Fabric's standaard 600px container te overschrijven
    // nadat de browser de eerste layout heeft uitgevoerd.
    requestAnimationFrame(resizeDesignerCanvas);
    window.addEventListener('resize', resizeDesignerCanvas);
    // Bij oriëntatiewissel op mobiel
    window.addEventListener('orientationchange', function() {
      setTimeout(resizeDesignerCanvas, 100);
    });
  }

  // Schaalt het Fabric.js canvas zodat het past binnen de beschikbare breedte.
  // De logische coördinatenruimte blijft altijd CANVAS_LOGICAL_SIZE × CANVAS_LOGICAL_SIZE;
  // Fabric.js zoom zorgt ervoor dat objectposities correct blijven.
  function resizeDesignerCanvas() {
    if (!designerCanvas) return;
    var wrap = document.querySelector('.designer-canvas-wrap');
    if (!wrap) return;
    // Lees de werkelijke interne breedte (clientWidth = inclusief padding, exclusief border)
    // en trek de wrap-padding (links+rechts) eraf. We meten via getComputedStyle om
    // de actuele padding te kennen (verschilt tussen desktop=24px en mobiel=14px).
    var cs = window.getComputedStyle(wrap);
    var padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    var available = wrap.clientWidth - padX;
    if (available <= 0) return;
    // Veiligheidsmarge: nooit groter dan de viewport zelf minus 24px
    available = Math.min(available, window.innerWidth - 24);
    var zoom = Math.min(1, available / CANVAS_LOGICAL_SIZE);
    var displaySize = Math.round(CANVAS_LOGICAL_SIZE * zoom);
    designerCanvas.setZoom(zoom);
    designerCanvas.setWidth(displaySize);
    designerCanvas.setHeight(displaySize);
    designerCanvas.renderAll();
  }

  function loadDesignerSide(side) {
    if (!designerCanvas) return;
    var cfg = designerSides[side];
    if (!cfg) return;

    isLoadingSide = true;

    // Verwijder ALLES (objecten + achtergrond) — events tijdens clear() worden genegeerd door isLoadingSide
    designerCanvas.clear();
    designerCanvas.backgroundColor = '#ffffff';
    designerCanvas.renderAll();

    function placeShirt(htmlImg) {
      // Maak Fabric Image vanuit cached HTMLImageElement (geen netwerk-call, geen decode)
      var img = new fabric.Image(htmlImg, {});
      var scale = Math.min(CANVAS_LOGICAL_SIZE / img.width, CANVAS_LOGICAL_SIZE / img.height) * 1.0;
      img.set({
        scaleX: scale,
        scaleY: scale,
        left:   (CANVAS_LOGICAL_SIZE - img.width  * scale) / 2,
        top:    (CANVAS_LOGICAL_SIZE - img.height * scale) / 2,
        flipX:  !!cfg.flipBg,
        selectable: false,
        evented: false,
        hoverCursor: 'default'
      });
      img.shirtBackground = true;
      designerCanvas.add(img);
      designerCanvas.sendToBack(img);

      // Drukgebied-overlay: tijdelijk uitgeschakeld omdat de coordinaten nog niet
      // exact op de shirt-fotos kloppen. De cfg.printArea-config staat nog in
      // designerSides bovenaan voor toekomstig gebruik (zie advies in chat).

      designerCanvas.renderAll();
      restoreSideState(side);
    }

    // Cache key combineert kleur + zijde zodat we per kleur een aparte cache hebben
    var imgUrl   = shirtImageUrl(designerCurrentColor, side);
    var cacheKey = imgUrl;
    if (shirtImageCache[cacheKey]) {
      placeShirt(shirtImageCache[cacheKey]);
      return;
    }

    // Eerste keer laden: download en cache het HTMLImageElement
    var htmlImg = new Image();
    htmlImg.crossOrigin = 'anonymous';
    htmlImg.onload = function() {
      shirtImageCache[cacheKey] = htmlImg;
      placeShirt(htmlImg);
    };
    htmlImg.onerror = function() {
      console.warn('Shirt-foto niet geladen:', imgUrl);
      drawShirtPlaceholder();
      restoreSideState(side);
    };
    htmlImg.src = imgUrl;
  }

  // Pre-load alle shirt-foto's voor de huidige kleur op de achtergrond
  function preloadShirtImages() {
    Object.keys(designerSides).forEach(function(side) {
      var url = shirtImageUrl(designerCurrentColor, side);
      if (shirtImageCache[url]) return;
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function() { shirtImageCache[url] = img; };
      img.src = url;
    });
  }

  // Bouw de shirt-kleur swatch-rij in het rechterpaneel
  function buildShirtColorPicker() {
    var host = document.getElementById('designer-shirt-colors');
    if (!host || host.children.length > 0) return;
    SHIRT_COLORS.forEach(function(c) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'designer-shirt-color' + (c.slug === designerCurrentColor ? ' active' : '');
      btn.dataset.color = c.slug;
      btn.title = c.name;
      btn.innerHTML = '<span class="swatch" style="background:' + c.hex + '"></span><span class="name">' + c.name + '</span>';
      btn.onclick = function() { setShirtColor(c.slug); };
      host.appendChild(btn);
    });
  }

  // Wissel de shirt-kleur. Bewaart het ontwerp (tekst/logo's) per zijde — alleen
  // het shirt-template-plaatje verandert. Pre-laadt de andere zijdes van de nieuwe kleur.
  function setShirtColor(slug) {
    if (!designerCanvas) return;
    if (!SHIRT_COLORS.some(function(c){ return c.slug === slug; })) return;
    if (slug === designerCurrentColor) return;

    // Sla het huidige ontwerp op zodat het straks terugkomt op de nieuwe kleur
    designerCanvas.discardActiveObject();
    saveDesignerSideState();

    designerCurrentColor = slug;

    // UI updaten
    document.querySelectorAll('.designer-shirt-color').forEach(function(b) {
      b.classList.toggle('active', b.dataset.color === slug);
    });
    var head = document.querySelector('.designer-head p');
    if (head) {
      var colorName = (SHIRT_COLORS.find(function(c){ return c.slug === slug; }) || {}).name || '';
      head.textContent = "Voeg tekst en logo's toe, sleep ze naar de juiste positie, en vraag direct een offerte aan. Sportshirt — " + colorName + ".";
    }

    // Pre-cache nieuwe-kleur foto's
    preloadShirtImages();
    // Herlaad huidige zijde met nieuwe shirt-foto (state blijft behouden)
    loadDesignerSide(designerCurrentSide);
  }

  function restoreSideState(side) {
    var cfg = designerSides[side];
    if (!cfg || !cfg.state || !cfg.state.objects || cfg.state.objects.length === 0) {
      isLoadingSide = false;
      designerCanvas.renderAll();
      return;
    }
    // Laad opgeslagen objecten terug (zonder de shirt-achtergrond te overschrijven)
    fabric.util.enlivenObjects(cfg.state.objects, function(objects) {
      objects.forEach(function(obj) { designerCanvas.add(obj); });
      isLoadingSide = false;
      designerCanvas.renderAll();
    });
  }

  function saveDesignerSideState() {
    if (!designerCanvas || !designerCurrentSide) return;
    if (isLoadingSide) return; // niet opslaan tijdens het laden van een andere zijde
    var cfg = designerSides[designerCurrentSide];
    if (!cfg) return;
    // Sla alleen user-objecten op (filter shirt-achtergrond en drukgebied eruit)
    var userObjects = designerCanvas.getObjects().filter(function(o) {
      return !o.shirtBackground && !o.printAreaGuide;
    });
    var json = userObjects.map(function(o) {
      var data = o.toObject(['removeBackground','baseScale','isName','isNumber']);
      return data;
    });
    cfg.state = { objects: json };
    updateSideTabIndicators();

    // Push naar undo-history (alleen als we niet een history-actie uitvoeren)
    if (!isApplyingHistory) pushDesignerHistory();
  }

  function updateSideTabIndicators() {
    Object.keys(designerSides).forEach(function(side) {
      var tab = document.querySelector('.designer-side-tab[data-side="' + side + '"]');
      if (!tab) return;
      var has = designerSides[side].state && designerSides[side].state.objects && designerSides[side].state.objects.length > 0;
      tab.classList.toggle('has-content', !!has);
    });
  }

  function switchDesignerSide(side) {
    if (!designerCanvas || side === designerCurrentSide) return;
    // Sla huidige zijde op voor we wisselen
    saveDesignerSideState();
    designerCurrentSide = side;
    // Update tab UI direct zodat de klik visueel meteen reageert (lage INP)
    document.querySelectorAll('.designer-side-tab').forEach(function(tab) {
      tab.classList.toggle('active', tab.dataset.side === side);
    });
    updateDesignerPropsPanel();
    updateUndoRedoButtons();
    // Stel het zware canvas-werk uit tot na de paint
    requestAnimationFrame(function() {
      loadDesignerSide(side);
    });
  }

  function drawShirtPlaceholder() {
    if (!designerCanvas) return;
    var shirt = new fabric.Path(
      'M 100 100 L 200 60 Q 300 40 400 60 L 500 100 L 540 200 L 460 240 L 460 540 Q 300 560 140 540 L 140 240 L 60 200 Z',
      { fill: '#ffffff', stroke: '#e0e0e0', strokeWidth: 2, selectable: false, evented: false }
    );
    designerCanvas.add(shirt);
    designerCanvas.sendToBack(shirt);
    designerCanvas.renderAll();
  }

  function addDesignerText() {
    if (!designerCanvas) return;
    var txt = new fabric.IText('Jouw tekst', {
      left: CANVAS_LOGICAL_SIZE / 2,
      top:  CANVAS_LOGICAL_SIZE / 2,
      originX: 'center',
      originY: 'center',
      textAlign: 'center',
      fontFamily: 'Inter',
      fontSize: 40,
      fill: '#000000',
      fontWeight: 600,
      lineHeight: 1.16,
      charSpacing: 0,
      padding: 14,
      lockRotation: false,
      hasRotatingPoint: true
    });
    designerCanvas.add(txt);
    designerCanvas.setActiveObject(txt);
    remeasureText(txt);
    designerCanvas.renderAll();
    updateDesignerPropsPanel();
  }

  // Forceer Fabric.js om de tekstbreedte/hoogte opnieuw te berekenen.
  // Sommige fonts (o.a. Bebas Neue) krijgen anders een te krap selectievak.
  function remeasureText(obj) {
    if (!obj || (obj.type !== 'i-text' && obj.type !== 'text' && obj.type !== 'textbox')) return;
    try {
      if (typeof obj._clearCache === 'function') obj._clearCache();
      if (typeof obj.initDimensions === 'function') obj.initDimensions();
      obj.setCoords();
    } catch (e) { /* stille fail bij oudere Fabric-versies */ }
  }

  function handleDesignerUpload(evt) {
    var file = evt.target.files[0];
    if (!file || !designerCanvas) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      fabric.Image.fromURL(ev.target.result, function(img) {
        // Waarschuw bij lage resolutie (minder dan 600px breed/hoog is borderline voor druk)
        if (img.width < 600 || img.height < 600) {
          var ok = confirm(
            'Let op: dit logo heeft een lage resolutie (' + img.width + '×' + img.height + ' pixels).\n\n' +
            'Voor scherp drukwerk raden we minimaal 1000×1000 pixels aan. ' +
            'Als je inzoomt op je ontwerp wordt dit logo waarschijnlijk wazig.\n\n' +
            'Wil je toch doorgaan?'
          );
          if (!ok) {
            evt.target.value = '';
            return;
          }
        }
        // Standaard plaatsen op 200px breed (gelijk voor alle uploads, ongeacht
        // bron-resolutie). Hoogte schaalt mee om verhouding te bewaren.
        var targetW = 200;
        var scale = targetW / img.width;
        img.set({
          scaleX: scale,
          scaleY: scale,
          originX: 'center',
          originY: 'center',
          left: CANVAS_LOGICAL_SIZE / 2,
          top:  CANVAS_LOGICAL_SIZE / 2,
          lockRotation: false,
          hasRotatingPoint: true,
          padding: 4
        });
        designerCanvas.add(img);
        designerCanvas.setActiveObject(img);
        designerCanvas.renderAll();
        updateDesignerPropsPanel();
      });
    };
    reader.readAsDataURL(file);
    evt.target.value = ''; // reset zodat dezelfde file opnieuw geüpload kan worden
  }

  function deleteDesignerSelection() {
    if (!designerCanvas) return;
    var act = designerCanvas.getActiveObject();
    if (!act) return;
    designerCanvas.remove(act);
    designerCanvas.discardActiveObject();
    designerCanvas.renderAll();
    updateDesignerPropsPanel();
  }

  function resetDesigner() {
    if (!designerCanvas) return;
    if (!confirm('Weet je zeker dat je opnieuw wilt beginnen? Al je toegevoegde tekst, logo\'s, maten en opmerkingen worden verwijderd.')) return;
    // Reset alle opgeslagen zijde-staten en undo-historie
    Object.keys(designerSides).forEach(function(s) {
      designerSides[s].state = null;
      designerHistory[s] = [];
      designerHistoryIdx[s] = -1;
    });
    updateUndoRedoButtons();
    // Verwijder huidige objecten (behalve shirt-background en drukgebied)
    designerCanvas.getObjects().filter(function(o) {
      return !o.shirtBackground && !o.printAreaGuide;
    }).forEach(function(obj) {
      designerCanvas.remove(obj);
    });
    designerCanvas.renderAll();
    // Reset maten en opmerkingen
    document.querySelectorAll('#designer-sizes input').forEach(function(inp) { inp.value = ''; });
    var notes = document.getElementById('designer-notes');
    if (notes) notes.value = '';
    updateDesignerSizesTotal();
    updateSideTabIndicators();
    updateDesignerPropsPanel();
  }

  function updateDesignerPropsPanel() {
    if (!designerCanvas) return;
    var act = designerCanvas.getActiveObject();
    var props = document.getElementById('designer-props');
    var empty = document.getElementById('designer-empty');
    var textProps = document.getElementById('designer-props-text');
    var imageProps = document.getElementById('designer-props-image');
    if (!act) {
      props.style.display = 'none';
      empty.style.display = 'block';
      return;
    }
    props.style.display = 'block';
    empty.style.display = 'none';
    if (act.type === 'i-text' || act.type === 'text') {
      textProps.style.display = 'block';
      imageProps.style.display = 'none';
      document.getElementById('designer-text-input').value = act.text;
      document.getElementById('designer-font-select').value = act.fontFamily;
      // Toon de daadwerkelijke (rendered) lettergrootte: fontSize * scaleY
      var renderedSize = Math.round((act.fontSize || 40) * (act.scaleY || 1));
      var sizeRange = document.getElementById('designer-size-range');
      sizeRange.value = Math.max(parseInt(sizeRange.min, 10), Math.min(parseInt(sizeRange.max, 10), renderedSize));
      document.getElementById('designer-size-label').textContent = renderedSize;
      // Regelafstand + letterafstand
      var lh = typeof act.lineHeight === 'number' ? act.lineHeight : 1.16;
      var cs = typeof act.charSpacing === 'number' ? act.charSpacing : 0;
      var lhRange = document.getElementById('designer-lineheight-range');
      var lhLabel = document.getElementById('designer-lineheight-label');
      if (lhRange) lhRange.value = lh;
      if (lhLabel) lhLabel.textContent = (Math.round(lh * 100) / 100).toString();
      var csRange = document.getElementById('designer-charspacing-range');
      var csLabel = document.getElementById('designer-charspacing-label');
      if (csRange) csRange.value = cs;
      if (csLabel) csLabel.textContent = cs;
      // Update color swatches
      document.querySelectorAll('.designer-color-swatch').forEach(function(sw) {
        sw.classList.toggle('active', sw.dataset.color.toLowerCase() === (act.fill || '').toLowerCase());
      });
      // Update uitlijning-knoppen
      var align = act.textAlign || 'left';
      document.querySelectorAll('.designer-align-btn').forEach(function(b) {
        b.classList.toggle('active', b.dataset.align === align);
      });
    } else {
      textProps.style.display = 'none';
      imageProps.style.display = 'block';
      // Toggle voor achtergrond verwijderen (per afbeelding)
      var removeBgToggle = document.getElementById('designer-remove-bg');
      if (removeBgToggle) removeBgToggle.checked = !!act.removeBackground;
      // Toon huidige rendered breedte in px (echte zichtbare grootte op het shirt)
      var renderedW = Math.round((act.width || 0) * (act.scaleX || 1));
      var range = document.getElementById('designer-img-size-range');
      var label = document.getElementById('designer-img-size-label');
      if (range) {
        var minV = parseInt(range.min, 10), maxV = parseInt(range.max, 10);
        range.value = Math.max(minV, Math.min(maxV, renderedW));
      }
      if (label) label.textContent = renderedW;
    }
  }

  function updateDesignerImgSize() {
    var act = designerCanvas && designerCanvas.getActiveObject();
    if (!act || act.type === 'i-text' || act.type === 'text') return;
    var range = document.getElementById('designer-img-size-range');
    var label = document.getElementById('designer-img-size-label');
    if (!range) return;
    var px = parseInt(range.value, 10);
    if (label) label.textContent = px;
    if (!act.width) return;
    var newScale = px / act.width;
    act.set({ scaleX: newScale, scaleY: newScale });
    designerCanvas.renderAll();
  }

  // Bij handmatig schalen via hoeken (image OF tekst): update de slider in real-time
  function syncImgSizeSliderFromObject() {
    var act = designerCanvas && designerCanvas.getActiveObject();
    if (!act) return;
    if (act.type === 'i-text' || act.type === 'text') {
      // Voor tekst: laat zien wat de effectieve fontSize is na schalen
      var renderedSize = Math.round((act.fontSize || 40) * (act.scaleY || 1));
      var sRange = document.getElementById('designer-size-range');
      var sLabel = document.getElementById('designer-size-label');
      if (sRange) {
        var minV = parseInt(sRange.min, 10), maxV = parseInt(sRange.max, 10);
        sRange.value = Math.max(minV, Math.min(maxV, renderedSize));
      }
      if (sLabel) sLabel.textContent = renderedSize;
      return;
    }
    var renderedW = Math.round((act.width || 0) * (act.scaleX || 1));
    var range = document.getElementById('designer-img-size-range');
    var label = document.getElementById('designer-img-size-label');
    if (range) {
      var mn = parseInt(range.min, 10), mx = parseInt(range.max, 10);
      range.value = Math.max(mn, Math.min(mx, renderedW));
    }
    if (label) label.textContent = renderedW;
  }

  // Na modified: bak de scale terug in fontSize zodat de slider altijd waarheidsgetrouw blijft
  function bakeTextScaleIntoFontSize(opt) {
    var obj = opt && opt.target;
    if (!obj || (obj.type !== 'i-text' && obj.type !== 'text')) return;
    if ((obj.scaleX || 1) === 1 && (obj.scaleY || 1) === 1) return;
    var newSize = Math.round((obj.fontSize || 40) * (obj.scaleY || 1));
    obj.set({ fontSize: newSize, scaleX: 1, scaleY: 1 });
    remeasureText(obj);
    designerCanvas && designerCanvas.renderAll();
  }

  // ── Snapping: laat elementen vastklikken op het horizontale midden ───
  function snapToCenter(opt) {
    if (!designerCanvas) return;
    var obj = opt.target;
    if (!obj || obj.shirtBackground || obj.printAreaGuide) return;
    var centerX = CANVAS_LOGICAL_SIZE / 2;
    // obj.getCenterPoint() houdt rekening met originX/Y
    var pt = obj.getCenterPoint();
    if (Math.abs(pt.x - centerX) < SNAP_THRESHOLD) {
      // Schuif object zo dat zijn midden precies op centerX zit
      var delta = centerX - pt.x;
      obj.set({ left: obj.left + delta });
      obj.setCoords();
    }
  }

  // ── Undo/redo per zijde ───────────────────────────────────────────
  function pushDesignerHistory() {
    if (isApplyingHistory) return;
    var side = designerCurrentSide;
    if (!side) return;
    var snapshot = JSON.parse(JSON.stringify((designerSides[side].state) || { objects: [] }));
    var hist = designerHistory[side];
    var idx  = designerHistoryIdx[side];
    // Knip eventuele "redo"-toekomst af
    hist.splice(idx + 1);
    hist.push(snapshot);
    // Beperk geheugengebruik
    if (hist.length > 30) hist.shift();
    designerHistoryIdx[side] = hist.length - 1;
    updateUndoRedoButtons();
  }

  function applyHistoryState(state) {
    if (!designerCanvas) return;
    isApplyingHistory = true;
    // Verwijder alle user-objecten (behoud shirt + drukgebied)
    designerCanvas.getObjects().filter(function(o) {
      return !o.shirtBackground && !o.printAreaGuide;
    }).forEach(function(o) { designerCanvas.remove(o); });

    if (state && state.objects && state.objects.length) {
      fabric.util.enlivenObjects(state.objects, function(objects) {
        objects.forEach(function(obj) { designerCanvas.add(obj); });
        designerCanvas.renderAll();
        designerSides[designerCurrentSide].state = state;
        updateSideTabIndicators();
        updateDesignerPropsPanel();
        isApplyingHistory = false;
      });
    } else {
      designerSides[designerCurrentSide].state = { objects: [] };
      designerCanvas.renderAll();
      updateSideTabIndicators();
      updateDesignerPropsPanel();
      isApplyingHistory = false;
    }
  }

  function designerUndo() {
    var side = designerCurrentSide;
    if (designerHistoryIdx[side] <= 0) return;
    designerHistoryIdx[side]--;
    applyHistoryState(designerHistory[side][designerHistoryIdx[side]]);
    updateUndoRedoButtons();
  }

  function designerRedo() {
    var side = designerCurrentSide;
    if (designerHistoryIdx[side] >= designerHistory[side].length - 1) return;
    designerHistoryIdx[side]++;
    applyHistoryState(designerHistory[side][designerHistoryIdx[side]]);
    updateUndoRedoButtons();
  }

  function updateUndoRedoButtons() {
    var side = designerCurrentSide;
    var undoBtn = document.getElementById('designer-undo-btn');
    var redoBtn = document.getElementById('designer-redo-btn');
    if (undoBtn) undoBtn.disabled = !(designerHistoryIdx[side] > 0);
    if (redoBtn) redoBtn.disabled = !(designerHistoryIdx[side] < designerHistory[side].length - 1);
  }

  // Keyboard shortcut Cmd/Ctrl+Z (undo) en Cmd/Ctrl+Shift+Z (redo)
  document.addEventListener('keydown', function(e) {
    var page = document.getElementById('page-ontwerp-tool');
    if (!page || !page.classList.contains('active')) return;
    // Negeer als we in een tekstveld typen (textarea, input, of Fabric IText edit-mode)
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    var act = designerCanvas && designerCanvas.getActiveObject();
    if (act && act.isEditing) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) designerRedo(); else designerUndo();
    }
  });

  // ── Naam + nummer presets (op achterkant) ─────────────────────────
  function addDesignerName() {
    if (!designerCanvas) return;
    // Schakel automatisch naar achterkant
    if (designerCurrentSide !== 'achterkant') switchDesignerSide('achterkant');
    // Wacht een tick tot achterkant geladen is
    setTimeout(function() {
      var txt = new fabric.IText('NAAM', {
        left: CANVAS_LOGICAL_SIZE / 2,
        top:  240,
        originX: 'center',
        originY: 'center',
        textAlign: 'center',
        fontFamily: 'Oswald',
        fontSize: 56,
        fill: '#000000',
        fontWeight: 700,
        charSpacing: 50,
        lineHeight: 1.16,
        padding: 16,
        lockRotation: false,
        hasRotatingPoint: true,
        isName: true
      });
      designerCanvas.add(txt);
      designerCanvas.setActiveObject(txt);
      remeasureText(txt);
      designerCanvas.renderAll();
      updateDesignerPropsPanel();
    }, designerCurrentSide === 'achterkant' ? 0 : 700);
  }

  function addDesignerNumber() {
    if (!designerCanvas) return;
    if (designerCurrentSide !== 'achterkant') switchDesignerSide('achterkant');
    setTimeout(function() {
      var txt = new fabric.IText('00', {
        left: CANVAS_LOGICAL_SIZE / 2,
        top:  340,
        originX: 'center',
        originY: 'center',
        textAlign: 'center',
        fontFamily: 'Bebas Neue',
        fontSize: 130,
        fill: '#000000',
        fontWeight: 700,
        lineHeight: 1.16,
        charSpacing: 30,
        padding: 22,
        lockRotation: false,
        hasRotatingPoint: true,
        isNumber: true
      });
      designerCanvas.add(txt);
      designerCanvas.setActiveObject(txt);
      remeasureText(txt);
      designerCanvas.renderAll();
      updateDesignerPropsPanel();
    }, designerCurrentSide === 'achterkant' ? 0 : 700);
  }

  function setDesignerAlign(align) {
    var act = designerCanvas && designerCanvas.getActiveObject();
    if (!act || (act.type !== 'i-text' && act.type !== 'text')) return;
    // Voor multi-line tekst: pas textAlign aan voor uitlijning binnen het tekstvak.
    // Voor zowel single- als multi-line tekst: verplaats het element zo dat het
    // links/midden/rechts op het canvas komt. Daardoor is het effect altijd zichtbaar.
    var marginX = 40; // px van de canvas-rand
    var canvasW = CANVAS_LOGICAL_SIZE;
    // Werk altijd vanuit center-origin zodat positionering en snapping voorspelbaar blijft
    var top = act.top;
    var w = act.getScaledWidth();
    act.set({ textAlign: align, originX: 'center' });
    if (align === 'left') {
      act.set({ left: marginX + w / 2, top: top });
    } else if (align === 'right') {
      act.set({ left: canvasW - marginX - w / 2, top: top });
    } else {
      act.set({ left: canvasW / 2, top: top });
    }
    act.setCoords();
    designerCanvas.renderAll();
    saveDesignerSideState();
    // Update knop-UI
    document.querySelectorAll('.designer-align-btn').forEach(function(b) {
      b.classList.toggle('active', b.dataset.align === align);
    });
  }

  function updateDesignerLineHeight() {
    var act = designerCanvas && designerCanvas.getActiveObject();
    var range = document.getElementById('designer-lineheight-range');
    var label = document.getElementById('designer-lineheight-label');
    if (!range) return;
    var v = parseFloat(range.value);
    if (label) label.textContent = v.toFixed(2).replace(/\.?0+$/, '');
    if (!act || (act.type !== 'i-text' && act.type !== 'text')) return;
    act.set('lineHeight', v);
    remeasureText(act);
    designerCanvas.renderAll();
  }

  function updateDesignerCharSpacing() {
    var act = designerCanvas && designerCanvas.getActiveObject();
    var range = document.getElementById('designer-charspacing-range');
    var label = document.getElementById('designer-charspacing-label');
    if (!range) return;
    var v = parseInt(range.value, 10);
    if (label) label.textContent = v;
    if (!act || (act.type !== 'i-text' && act.type !== 'text')) return;
    act.set('charSpacing', v);
    remeasureText(act);
    designerCanvas.renderAll();
  }

  function toggleDesignerRemoveBg() {
    var act = designerCanvas && designerCanvas.getActiveObject();
    if (!act || act.type === 'i-text' || act.type === 'text') return;
    var toggle = document.getElementById('designer-remove-bg');
    act.removeBackground = !!(toggle && toggle.checked);
    saveDesignerSideState();
  }

  function updateDesignerSizesTotal() {
    var inputs = document.querySelectorAll('#designer-sizes input');
    var total = 0;
    inputs.forEach(function(inp) {
      var v = parseInt(inp.value, 10);
      if (!isNaN(v) && v > 0) total += v;
    });
    document.getElementById('designer-size-total-count').textContent = total;
  }

  function collectDesignerSizes() {
    var inputs = document.querySelectorAll('#designer-sizes input');
    var out = [];
    inputs.forEach(function(inp) {
      var v = parseInt(inp.value, 10);
      if (!isNaN(v) && v > 0) out.push(inp.dataset.size + ': ' + v);
    });
    return out.join(', ');
  }

  function collectDesignerRemoveBgInfo() {
    var info = [];
    Object.keys(designerSides).forEach(function(side) {
      var st = designerSides[side].state;
      if (!st || !st.objects) return;
      var count = 0;
      st.objects.forEach(function(obj) {
        if (obj.type === 'image' && obj.removeBackground) count++;
      });
      if (count > 0) info.push(side + ': ' + count + ' afbeelding(en)');
    });
    return info.join('; ');
  }

  function updateDesignerText() {
    var act = designerCanvas && designerCanvas.getActiveObject();
    if (!act || (act.type !== 'i-text' && act.type !== 'text')) return;
    act.set('text', document.getElementById('designer-text-input').value);
    remeasureText(act);
    designerCanvas.renderAll();
  }

  function updateDesignerFont() {
    var act = designerCanvas && designerCanvas.getActiveObject();
    if (!act || (act.type !== 'i-text' && act.type !== 'text')) return;
    act.set('fontFamily', document.getElementById('designer-font-select').value);
    remeasureText(act);
    designerCanvas.renderAll();
  }

  function updateDesignerSize() {
    var act = designerCanvas && designerCanvas.getActiveObject();
    var range = document.getElementById('designer-size-range');
    document.getElementById('designer-size-label').textContent = range.value;
    if (!act || (act.type !== 'i-text' && act.type !== 'text')) return;
    // Zet scale terug naar 1 en gebruik fontSize als enige bron van waarheid
    act.set({ fontSize: parseInt(range.value, 10), scaleX: 1, scaleY: 1 });
    remeasureText(act);
    designerCanvas.renderAll();
  }

  function setDesignerColor(color) {
    var act = designerCanvas && designerCanvas.getActiveObject();
    if (!act || (act.type !== 'i-text' && act.type !== 'text')) return;
    act.set('fill', color);
    designerCanvas.renderAll();
    document.querySelectorAll('.designer-color-swatch').forEach(function(sw) {
      sw.classList.toggle('active', sw.dataset.color === color);
    });
  }

  function requestQuoteFromDesigner() {
    if (!designerCanvas) return;

    // Sla huidige zijde op voor we beginnen
    designerCanvas.discardActiveObject();
    saveDesignerSideState();

    // Check of er überhaupt iets is op enige zijde
    var hasAnyContent = Object.keys(designerSides).some(function(s) {
      var st = designerSides[s].state;
      return st && st.objects && st.objects.length > 0;
    });
    if (!hasAnyContent) {
      alert('Voeg eerst tekst of een logo toe aan je ontwerp.');
      return;
    }

    // Sla huidige zijde-selectie op zodat we terug kunnen na export
    var originalSide = designerCurrentSide;
    var sideOrder = ['voorkant','achterkant','linkermouw','rechtermouw'];
    var sideLabels = { 'voorkant': 'Voorkant', 'achterkant': 'Achterkant', 'linkermouw': 'Linkermouw', 'rechtermouw': 'Rechtermouw' };
    var exports = {};

    // Render elke zijde sequentieel en exporteer PNG
    function exportNextSide(idx) {
      if (idx >= sideOrder.length) {
        finalizeExport();
        return;
      }
      var side = sideOrder[idx];
      var hasContent = designerSides[side].state && designerSides[side].state.objects && designerSides[side].state.objects.length > 0;
      if (!hasContent) {
        exportNextSide(idx + 1);
        return;
      }

      // Laad de zijde
      designerCurrentSide = side;
      loadDesignerSide(side);

      // Wacht tot achtergrond en objecten geladen zijn (loadDesignerSide is async vanwege Image.fromURL)
      setTimeout(function() {
        designerCanvas.discardActiveObject();
        // Verwijder drukgebied-hulplijnen tijdelijk voor schone export
        var guides = designerCanvas.getObjects().filter(function(o) { return o.printAreaGuide; });
        guides.forEach(function(g) { designerCanvas.remove(g); });
        designerCanvas.renderAll();
        // Multiplier 2× voor offerte (1200×1200px, balans tussen kwaliteit en e-mail attachment-grootte)
        // JPEG i.p.v. PNG: een dichte shirt-foto-achtergrond comprimeert
        // amper als PNG (typisch 2-3 MB per zijde) waardoor FormSubmit op
        // het gratis plan stilletjes bijlagen kapt. JPEG @ q=0.82 levert
        // dezelfde resolutie maar 80-250 KB per zijde — ruim onder de limiet.
        exports[side] = designerCanvas.toDataURL({ format: 'jpeg', quality: 0.82, multiplier: 1.5 });
        // Hulplijnen terugzetten
        guides.forEach(function(g) { designerCanvas.add(g); });
        designerCanvas.renderAll();
        exportNextSide(idx + 1);
      }, 600);
    }

    function finalizeExport() {
      // Verzamel extra data: maten, opmerkingen, achtergrond-flag
      var sizes = collectDesignerSizes();
      var notes = (document.getElementById('designer-notes') || {}).value || '';
      var removeBgInfo = collectDesignerRemoveBgInfo();

      try {
        var colorObj = SHIRT_COLORS.find(function(c){ return c.slug === designerCurrentColor; }) || { name: 'Wit', slug: 'white' };
        sessionStorage.setItem('ontwerp-exports', JSON.stringify(exports));
        sessionStorage.setItem('ontwerp-product', 'Sportshirt ' + colorObj.name + ' (via ontwerptool)');
        sessionStorage.setItem('ontwerp-color-slug', colorObj.slug);
        sessionStorage.setItem('ontwerp-color-name', colorObj.name);
        sessionStorage.setItem('ontwerp-labels', JSON.stringify(sideLabels));
        sessionStorage.setItem('ontwerp-sizes', sizes);
        sessionStorage.setItem('ontwerp-notes', notes);
        sessionStorage.setItem('ontwerp-removebg', removeBgInfo);
      } catch (e) { console.warn('SessionStorage faalde', e); }

      // Herstel de oorspronkelijke zijde voor de UX
      designerCurrentSide = originalSide;
      document.querySelectorAll('.designer-side-tab').forEach(function(tab) {
        tab.classList.toggle('active', tab.dataset.side === originalSide);
      });
      loadDesignerSide(originalSide);

      showPage('contact');
    }

    exportNextSide(0);
  }

  // Hook in showPage: init canvas wanneer pagina geopend wordt + pre-fill contactformulier
  (function() {
    var origShowPage = window.showPage;
    if (typeof origShowPage !== 'function') return;
    window.showPage = function(id, push) {
      origShowPage(id, push);
      if (id === 'ontwerp-tool') {
        setTimeout(function() {
          initDesigner();
          resizeDesignerCanvas();
          // Pas een eventuele vooraf-gekozen kleur ook toe als de tool al
          // eerder is geïnitialiseerd (bezoeker kiest tweede kleur in modal).
          try {
            var pendingColor = sessionStorage.getItem('ontwerp-shirt-color');
            if (pendingColor && designerInitialised && pendingColor !== designerCurrentColor) {
              setShirtColor(pendingColor);
            }
            sessionStorage.removeItem('ontwerp-shirt-color');
          } catch (e) {}
        }, 50);
      }
      if (id === 'contact') {
        setTimeout(prefillContactFromDesigner, 50);
      }
    };

    // Bij directe page-load (URL = /ontwerp-sportshirt): hook draait NA showPage,
    // dus check actieve pagina en initialiseer alsnog
    function checkAndInitOnLoad() {
      var page = document.getElementById('page-ontwerp-tool');
      if (page && page.classList.contains('active')) {
        setTimeout(function() { initDesigner(); resizeDesignerCanvas(); }, 100);
      }
    }
    if (document.readyState === 'complete') {
      checkAndInitOnLoad();
    } else {
      window.addEventListener('load', checkAndInitOnLoad);
    }
  })();

  function downloadDesignerExports() {
    if (!designerCanvas) return;

    // Sla huidige zijde op
    designerCanvas.discardActiveObject();
    saveDesignerSideState();

    // Check of er iets te downloaden is
    var hasAnyContent = Object.keys(designerSides).some(function(s) {
      var st = designerSides[s].state;
      return st && st.objects && st.objects.length > 0;
    });
    if (!hasAnyContent) {
      alert('Voeg eerst tekst of een logo toe aan je ontwerp voordat je het kunt downloaden.');
      return;
    }

    var btn = document.getElementById('designer-download-btn');
    if (btn) btn.disabled = true;

    var originalSide = designerCurrentSide;
    var sideOrder = ['voorkant','achterkant','linkermouw','rechtermouw'];

    function exportNextSide(idx) {
      if (idx >= sideOrder.length) {
        // Herstel originele zijde
        designerCurrentSide = originalSide;
        document.querySelectorAll('.designer-side-tab').forEach(function(tab) {
          tab.classList.toggle('active', tab.dataset.side === originalSide);
        });
        loadDesignerSide(originalSide);
        if (btn) btn.disabled = false;
        return;
      }
      var side = sideOrder[idx];
      var hasContent = designerSides[side].state && designerSides[side].state.objects && designerSides[side].state.objects.length > 0;
      if (!hasContent) { exportNextSide(idx + 1); return; }

      designerCurrentSide = side;
      loadDesignerSide(side);

      setTimeout(function() {
        designerCanvas.discardActiveObject();
        // Verwijder drukgebied-hulplijnen tijdelijk voor schone export
        var guides = designerCanvas.getObjects().filter(function(o) { return o.printAreaGuide; });
        guides.forEach(function(g) { designerCanvas.remove(g); });
        designerCanvas.renderAll();

        // Multiplier 4× → 2400×2400px output, geschikt voor drukwerk/borduren
        var dataUrl = designerCanvas.toDataURL({ format: 'png', quality: 1.0, multiplier: 4 });

        // Trigger browser-download
        var a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'ontwerp-sportshirt-' + designerCurrentColor + '-' + side + '.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        // Hulplijnen terugzetten
        guides.forEach(function(g) { designerCanvas.add(g); });
        designerCanvas.renderAll();

        // Wacht even tussen downloads zodat de browser ze allemaal toelaat
        setTimeout(function() { exportNextSide(idx + 1); }, 400);
      }, 600);
    }

    exportNextSide(0);
  }

  function prefillContactFromDesigner() {
    var exportsJson = null;
    var labelsJson  = null;
    var productName = null;
    var colorSlug   = 'white';
    var colorName   = 'Wit';
    var sizesStr    = '';
    var notesStr    = '';
    var removeBgStr = '';
    try {
      exportsJson = sessionStorage.getItem('ontwerp-exports');
      labelsJson  = sessionStorage.getItem('ontwerp-labels');
      productName = sessionStorage.getItem('ontwerp-product');
      colorSlug   = sessionStorage.getItem('ontwerp-color-slug') || 'white';
      colorName   = sessionStorage.getItem('ontwerp-color-name') || 'Wit';
      sizesStr    = sessionStorage.getItem('ontwerp-sizes')    || '';
      notesStr    = sessionStorage.getItem('ontwerp-notes')    || '';
      removeBgStr = sessionStorage.getItem('ontwerp-removebg') || '';
    } catch (e) {}
    if (!exportsJson) return;

    var exports = {};
    var labels  = {};
    try { exports = JSON.parse(exportsJson) || {}; } catch (e) {}
    try { labels  = JSON.parse(labelsJson)  || {}; } catch (e) {}

    var sidesWithContent = Object.keys(exports);
    if (sidesWithContent.length === 0) return;

    // Vul product-dropdown
    var productSelect = document.getElementById('cf-product');
    if (productSelect) {
      Array.from(productSelect.options).forEach(function(opt) {
        if (opt.text.toLowerCase().indexOf('sport') !== -1) opt.selected = true;
      });
    }

    // Bepaal de volgende versie-nummer aan de hand van reeds geüploade ontwerp-bestanden.
    // Filename-patroon: ontwerp-v{N}-{side}.png  → zo blijven oudere versies bewaard
    // en zijn ze in de bestandenlijst makkelijk te onderscheiden.
    var nextVersion = 1;
    if (typeof uploadedFiles !== 'undefined') {
      var versionNums = uploadedFiles
        .map(function(f) {
          var m = (f.name || '').match(/^ontwerp-v(\d+)-/);
          return m ? parseInt(m[1], 10) : 0;
        })
        .filter(function(n) { return n > 0; });
      if (versionNums.length) nextVersion = Math.max.apply(null, versionNums) + 1;
    }

    // Bouw bericht met alle ontwerptool-info (per versie een eigen blok)
    var berichtEl = document.getElementById('cf-bericht');
    if (berichtEl) {
      var sideList = sidesWithContent.map(function(s) { return labels[s] || s; }).join(', ');
      var lines = [];
      lines.push('— Aanvraag via ontwerptool (versie ' + nextVersion + ') —');
      lines.push('Product: Sportshirt — kleur ' + colorName);
      lines.push('Zijdes met ontwerp: ' + sideList);
      if (sizesStr)    lines.push('Maten/aantallen: ' + sizesStr);
      if (removeBgStr) lines.push('Achtergrond verwijderen gewenst bij: ' + removeBgStr);
      if (notesStr)    lines.push('Opmerkingen: ' + notesStr);
      lines.push('PNG-voorbeelden (versie ' + nextVersion + ') staan als bijlage.');
      var block = lines.join('\n');
      berichtEl.value = (berichtEl.value ? berichtEl.value + '\n\n' : '') + block;
    }

    // Voeg elke zijde-export toe aan upload-array, met versie + kleur in de bestandsnaam.
    // Bestandsextensie en MIME-type komen overeen met het export-format (JPEG).
    var fileInput = document.getElementById('cf-bestanden');
    if (fileInput && typeof uploadedFiles !== 'undefined') {
      sidesWithContent.forEach(function(side) {
        var fname = 'ontwerp-v' + nextVersion + '-' + colorSlug + '-' + side + '.jpg';
        // Veiligheidsdedup: als exact deze versie + zijde toch al bestaat, sla over
        var already = uploadedFiles.some(function(f) { return f.name === fname; });
        if (already) return;
        var blob = dataURLtoBlob(exports[side]);
        var file = new File([blob], fname, { type: blob.type || 'image/jpeg' });
        uploadedFiles.push(file);
      });
      if (typeof renderFileList === 'function') renderFileList();
    }

    // Verwijder uit storage zodat het niet opnieuw wordt toegevoegd bij volgende bezoek
    try {
      sessionStorage.removeItem('ontwerp-exports');
      sessionStorage.removeItem('ontwerp-labels');
      sessionStorage.removeItem('ontwerp-product');
      sessionStorage.removeItem('ontwerp-sizes');
      sessionStorage.removeItem('ontwerp-notes');
      sessionStorage.removeItem('ontwerp-removebg');
    } catch (e) {}
  }

  function dataURLtoBlob(dataUrl) {
    var arr = dataUrl.split(','), mime = arr[0].match(/:(.*?);/)[1];
    var bstr = atob(arr[1]), n = bstr.length, u8 = new Uint8Array(n);
    while (n--) u8[n] = bstr.charCodeAt(n);
    return new Blob([u8], { type: mime });
  }

