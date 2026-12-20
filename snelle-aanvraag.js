/* ═══════════════════════════════════════════════════════════════
   Hockeypolo — snelle aanvraag (herbruikbaar formulier)
   ───────────────────────────────────────────────────────────────
   Gebruik:
     <div class="hp-aanvraag" data-segment="bedrijven"
          data-product="Polo's" data-formulier="Productpagina"></div>
     <script src="/snelle-aanvraag.js" defer></script>

   data-segment   bedrijven | studenten | evenementen (anders: ?doelgroep=,
                  daarna het laatst bezochte doelgroepsegment, anders onbekend)
   data-product   vult "Wat en hoeveel" alvast in
   data-formulier naam van het formulier in de sheet (standaard: Snelle aanvraag)
   data-knop      tekst op de verzendknop (standaard: Offerte aanvragen)

   Versturen: logo's eerst rechtstreeks naar Vercel Blob (/api/blob-upload),
   daarna JSON naar /api/aanvraag. Pas bij "ok" zet het formulier de
   conversievlag (hpMarkeerAanvraag) en gaat het naar /aanvraag/bedankt.
   Verstuurt de server (nog) geen mail, dan gaat de melding naar info@
   via FormSubmit, zoals vroeger.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var HOE = ['Google-advertentie', 'Google Search', 'Google Maps', 'ChatGPT of andere AI', 'Instagram',
             'LinkedIn', 'Mond-tot-mond', 'Gezien bij een ander', 'Eerder klant', 'Anders'];
  var EXT = ['png', 'jpg', 'jpeg', 'pdf', 'ai', 'eps', 'svg'];
  var MAX_MB = 10, MAX_BESTANDEN = 10;
  var SEGMENTEN = ['bedrijven', 'studenten', 'evenementen'];

  var CSS = '' +
    '.hpa{--g:#008443;--gd:#006f38;font-family:Inter,system-ui,sans-serif;color:#0a0a0a}' +
    '.hpa-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px 18px}' +
    '.hpa-veld{display:flex;flex-direction:column;justify-content:flex-end;gap:6px;min-width:0}' +
    '.hpa-veld.breed{grid-column:1/-1}' +
    '.hpa label,.hpa .hpa-lbl{font-family:"Space Grotesk",Inter,sans-serif;font-size:14px;font-weight:600;color:#0a0a0a}' +
    '.hpa .hpa-opt{font-weight:400;color:#666;font-size:13px}' +
    '.hpa input[type=text],.hpa input[type=email],.hpa input[type=tel],.hpa input[type=date],.hpa select,.hpa textarea{' +
      'font:inherit;font-size:16px;width:100%;box-sizing:border-box;padding:12px 14px;border:1.5px solid #d9d9d9;border-radius:8px;background:#fff;color:#0a0a0a;transition:border-color .2s}' +
    '.hpa textarea{min-height:96px;resize:vertical}' +
    '.hpa input:focus,.hpa select:focus,.hpa textarea:focus{outline:none;border-color:var(--g);box-shadow:0 0 0 3px rgba(0,166,82,.15)}' +
    '.hpa [aria-invalid=true]{border-color:#d93025!important}' +
    '.hpa-hint{font-size:12.5px;color:#666;margin:0}' +
    '.hpa-bestand{position:relative;border:1.5px dashed #cfcfcf;border-radius:8px;padding:16px;text-align:center;font-size:14px;color:#555;cursor:pointer;transition:border-color .2s,background .2s}' +
    '.hpa-bestand:hover,.hpa-bestand.sleep{border-color:var(--g);background:rgba(0,166,82,.04)}' +
    '.hpa-bestand input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%}' +
    '.hpa-bestand strong{color:var(--g)}' +
    '.hpa-lijst{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}' +
    '.hpa-lijst li{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13.5px;background:#f6f6f6;border-radius:8px;padding:8px 10px}' +
    '.hpa-lijst li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.hpa-lijst button{background:none;border:0;color:#d93025;font:inherit;font-size:13px;cursor:pointer;padding:6px}' +
    '.hpa-honing{position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden}' +
    '.hpa-knop{margin-top:22px;display:inline-flex;align-items:center;justify-content:center;gap:10px;background:var(--g);color:#fff;border:0;border-radius:8px;' +
      'font-family:Inter,sans-serif;font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;padding:16px 28px;cursor:pointer;min-height:48px;transition:background .2s}' +
    '.hpa-knop:hover{background:var(--gd)}.hpa-knop[disabled]{opacity:.6;cursor:wait}' +
    '.hpa-knop svg{width:14px;height:14px}' +
    '.hpa-fout{display:none;margin-top:14px;padding:12px 14px;border-radius:8px;background:#fdecea;color:#a1261b;font-size:14px}' +
    '.hpa-fout.toon{display:block}' +
    '.hpa-klein{font-size:12.5px;color:#666;margin-top:12px}' +
    '.hpa-klein a{color:inherit}' +
    '@media (max-width:640px){.hpa-grid{grid-template-columns:1fr}.hpa-knop{width:100%}}';

  var teller = 0, blobUpload = null;

  function laadBlob() {
    if (blobUpload) return Promise.resolve(blobUpload);
    return import('https://esm.sh/@vercel/blob@2.4.0/client').then(function (m) { blobUpload = m.upload; return blobUpload; });
  }

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function slug(s) {
    return (s || 'aanvraag').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'aanvraag';
  }

  function bepaalSegment(standaard) {
    if (SEGMENTEN.indexOf(standaard) !== -1) return standaard;
    var p = new URLSearchParams(location.search).get('doelgroep');
    if (SEGMENTEN.indexOf(p) !== -1) return p;
    var s = window.hpSegment ? window.hpSegment() : '';
    return SEGMENTEN.indexOf(s) !== -1 ? s : 'onbekend';
  }

  function bouw(houder) {
    var n = ++teller, id = function (x) { return 'hpa' + n + '-' + x; };
    var product = houder.getAttribute('data-product') || '';
    var knopTekst = houder.getAttribute('data-knop') || 'Offerte aanvragen';
    var opties = '<option value="">Maak een keuze…</option>' + HOE.map(function (h) { return '<option>' + esc(h) + '</option>'; }).join('');

    var vraagSegment = bepaalSegment(houder.getAttribute('data-segment')) === 'onbekend';
    var form = el('form', { class: 'hpa', novalidate: '', autocomplete: 'on' });
    form.innerHTML =
      '<div class="hpa-grid">' +
        (vraagSegment
          ? '<div class="hpa-veld breed"><label for="' + id('voorwie') + '">Voor wie is het?</label>' +
            '<select id="' + id('voorwie') + '" name="voor_wie"><option value="">Maak een keuze…</option>' +
            '<option value="bedrijven">Bedrijf of organisatie</option><option value="studenten">Studenten (dispuut, vereniging, lustrum)</option>' +
            '<option value="evenementen">Evenement (festival, run, toernooi)</option><option value="onbekend">Anders</option></select></div>'
          : '') +
        '<div class="hpa-veld"><label for="' + id('naam') + '">Naam</label>' +
          '<input type="text" id="' + id('naam') + '" name="naam" autocomplete="name" required></div>' +
        '<div class="hpa-veld"><label for="' + id('org') + '">Organisatie <span class="hpa-opt">(optioneel)</span></label>' +
          '<input type="text" id="' + id('org') + '" name="organisatie" autocomplete="organization" placeholder="Bedrijf, organisatie of vereniging"></div>' +
        '<div class="hpa-veld"><label for="' + id('email') + '">E-mail</label>' +
          '<input type="email" id="' + id('email') + '" name="email" autocomplete="email" inputmode="email"></div>' +
        '<div class="hpa-veld"><label for="' + id('tel') + '">Telefoon</label>' +
          '<input type="tel" id="' + id('tel') + '" name="telefoon" autocomplete="tel" inputmode="tel"></div>' +
        '<p class="hpa-hint hpa-veld breed" id="' + id('contacthint') + '">Vul je e-mail of telefoonnummer in. Eén van beide is genoeg.</p>' +
        '<div class="hpa-veld breed"><label for="' + id('wat') + '">Wat en hoeveel</label>' +
          '<textarea id="' + id('wat') + '" name="wat" rows="3" required placeholder="Bijv. 30 hoodies met logo op de borst"></textarea></div>' +
        '<div class="hpa-veld"><label for="' + id('datum') + '">Gewenste datum <span class="hpa-opt">(optioneel)</span></label>' +
          '<input type="date" id="' + id('datum') + '" name="datum"></div>' +
        '<div class="hpa-veld"><label for="' + id('hoe') + '">Hoe heb je ons gevonden?</label>' +
          '<select id="' + id('hoe') + '" name="hoe_gevonden" required>' + opties + '</select></div>' +
        '<div class="hpa-veld breed"><span class="hpa-lbl" id="' + id('logolbl') + '">Logo\'s <span class="hpa-opt">(optioneel)</span></span>' +
          '<div class="hpa-bestand"><input type="file" id="' + id('logo') + '" multiple aria-labelledby="' + id('logolbl') + '" aria-describedby="' + id('logohint') + '" ' +
            'accept=".png,.jpg,.jpeg,.pdf,.ai,.eps,.svg,image/png,image/jpeg,image/svg+xml,application/pdf,application/postscript">' +
            '<span><strong>Kies bestanden</strong> of sleep ze hierheen</span></div>' +
          '<p class="hpa-hint" id="' + id('logohint') + '">PNG, JPG, PDF, AI, EPS of SVG · max. 10 MB per bestand</p>' +
          '<ul class="hpa-lijst" id="' + id('lijst') + '"></ul></div>' +
      '</div>' +
      '<div class="hpa-honing" aria-hidden="true"><label>Laat dit veld leeg<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>' +
      '<button type="submit" class="hpa-knop">' + esc(knopTekst) +
        ' <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M3 8h10M8 3l5 5-5 5"/></svg></button>' +
      '<div class="hpa-fout" role="alert" aria-live="assertive"></div>' +
      '<p class="hpa-klein">Je krijgt binnen 1 werkdag reactie. We gebruiken je gegevens alleen voor je aanvraag, zie de <a href="/privacyverklaring">privacyverklaring</a>.</p>';

    houder.innerHTML = '';
    houder.appendChild(form);
    var start = Date.now();
    var veld = function (naam) { return form.elements[naam]; };
    if (product) veld('wat').value = product + ', aantal: ';

    // ── Bestanden ──
    var bestanden = [];
    var invoer = form.querySelector('#' + id('logo'));
    var lijst = form.querySelector('#' + id('lijst'));
    var vak = form.querySelector('.hpa-bestand');
    function toonLijst() {
      lijst.innerHTML = '';
      bestanden.forEach(function (f, i) {
        var li = el('li', {}, '<span>' + esc(f.name) + ' · ' + (f.size / 1048576).toFixed(1) + ' MB</span>');
        var weg = el('button', { type: 'button', 'aria-label': 'Verwijder ' + f.name }, 'Verwijderen');
        weg.addEventListener('click', function () { bestanden.splice(i, 1); toonLijst(); });
        li.appendChild(weg);
        lijst.appendChild(li);
      });
    }
    function voegToe(lijstBestanden) {
      var fout = '';
      Array.prototype.forEach.call(lijstBestanden, function (f) {
        var ext = (f.name.split('.').pop() || '').toLowerCase();
        if (EXT.indexOf(ext) === -1) { fout = '"' + f.name + '" kunnen we niet gebruiken. Kies PNG, JPG, PDF, AI, EPS of SVG.'; return; }
        if (f.size > MAX_MB * 1048576) { fout = '"' + f.name + '" is groter dan 10 MB.'; return; }
        if (bestanden.length >= MAX_BESTANDEN) { fout = 'Maximaal ' + MAX_BESTANDEN + ' bestanden.'; return; }
        bestanden.push(f);
      });
      toonLijst();
      toonFout(fout);
      if (bestanden.length) laadBlob().catch(function () {});
    }
    invoer.addEventListener('change', function () { voegToe(invoer.files); invoer.value = ''; });
    ['dragenter', 'dragover'].forEach(function (t) { vak.addEventListener(t, function () { vak.classList.add('sleep'); }); });
    ['dragleave', 'drop'].forEach(function (t) { vak.addEventListener(t, function () { vak.classList.remove('sleep'); }); });

    // ── Fouten ──
    var foutVak = form.querySelector('.hpa-fout');
    function toonFout(t) { foutVak.textContent = t || ''; foutVak.classList.toggle('toon', !!t); }
    function markeer(naam, fout) { veld(naam).setAttribute('aria-invalid', fout ? 'true' : 'false'); }

    function controleer() {
      var naam = veld('naam').value.trim(), email = veld('email').value.trim(), tel = veld('telefoon').value.trim();
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), telOk = tel.replace(/\D/g, '').length >= 8;
      markeer('naam', !naam);
      markeer('wat', !veld('wat').value.trim());
      markeer('hoe_gevonden', !veld('hoe_gevonden').value);
      var contactFout = !(emailOk || telOk) || (email && !emailOk);
      markeer('email', contactFout && (!!email || !tel));
      markeer('telefoon', contactFout && !emailOk && (!!tel || !email));
      if (!naam) return [veld('naam'), 'Vul je naam in.'];
      if (email && !emailOk) return [veld('email'), 'Dit e-mailadres klopt niet helemaal.'];
      if (!emailOk && !telOk) return [veld('email'), 'Vul je e-mailadres of telefoonnummer in, zodat we je kunnen bereiken.'];
      if (!veld('wat').value.trim()) return [veld('wat'), 'Vertel kort wat je wilt laten maken en hoeveel.'];
      if (!veld('hoe_gevonden').value) return [veld('hoe_gevonden'), 'Laat weten hoe je ons hebt gevonden.'];
      return null;
    }

    // ── Versturen ──
    var knop = form.querySelector('.hpa-knop');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var probleem = controleer();
      if (probleem) { toonFout(probleem[1]); probleem[0].focus(); return; }
      toonFout('');
      knop.disabled = true;
      var oudeTekst = knop.firstChild.nodeValue;
      knop.firstChild.nodeValue = bestanden.length ? 'Logo\'s uploaden… ' : 'Versturen… ';

      var segment = bepaalSegment(houder.getAttribute('data-segment'));
      var gekozen = form.elements.voor_wie && form.elements.voor_wie.value;
      if (segment === 'onbekend' && SEGMENTEN.indexOf(gekozen) !== -1) segment = gekozen;
      var data = {
        type: 'aanvraag',
        naam: veld('naam').value.trim(),
        organisatie: veld('organisatie').value.trim(),
        email: veld('email').value.trim(),
        telefoon: veld('telefoon').value.trim(),
        wat: veld('wat').value.trim(),
        datum: veld('datum').value,
        hoe_gevonden: veld('hoe_gevonden').value,
        segment: segment,
        pagina: location.pathname,
        formulier: houder.getAttribute('data-formulier') || 'Snelle aanvraag',
        _honey: veld('_honey').value,
        _ms: Date.now() - start,
        logos: []
      };
      if (window.hpVoegHerkomstToe) window.hpVoegHerkomstToe(data, segment);
      data.segment = segment;
      var utm = window.hpUtm ? window.hpUtm() : {};
      Object.keys(utm).forEach(function (k) { data[k] = utm[k]; });
      var klik = window.hpKlikIds ? window.hpKlikIds() : null;   // alleen met cookietoestemming
      if (klik && klik.gclid) data.gclid = klik.gclid;

      var map = 'aanvragen/' + new Date().toISOString().slice(0, 10) + '-' + slug(data.organisatie || data.naam) + '-' + Math.random().toString(36).slice(2, 6);
      var uploads = bestanden.length ? laadBlob().then(function (upload) {
        return bestanden.reduce(function (p, f) {
          return p.then(function () {
            return upload(map + '/' + f.name.replace(/[^a-zA-Z0-9._-]+/g, '-'), f, {
              access: 'public', handleUploadUrl: '/api/blob-upload', contentType: f.type || undefined
            }).then(function (r) { data.logos.push(r.url); });
          });
        }, Promise.resolve());
      }) : Promise.resolve();

      uploads.then(function () {
        knop.firstChild.nodeValue = 'Versturen… ';
        return fetch('/api/aanvraag', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        }).then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); });
      }).then(function (res) {
        if (!res.j || !res.j.ok) throw new Error('server ' + res.status);
        // Geen mail vanaf de server? Melding naar info@ via FormSubmit (zoals vroeger)
        var terugval = res.j.mail ? Promise.resolve() : stuurViaFormSubmit(data, res.j.id);
        return terugval.then(function () { return res.j; });
      }).then(function (j) {
        if (window.hpMarkeerAanvraag) window.hpMarkeerAanvraag();
        if (window.hpEvent) window.hpEvent('aanvraag_verzonden', { segment: segment });
        var doel = '/aanvraag/bedankt' + (j.id && j.token ? '?id=' + encodeURIComponent(j.id) + '&t=' + encodeURIComponent(j.token) : '');
        setTimeout(function () { location.href = window.hpUrl ? window.hpUrl(doel) : doel; }, 150);
      }).catch(function (err) {
        console.error('aanvraag mislukt', err);
        knop.disabled = false;
        knop.firstChild.nodeValue = oudeTekst;
        toonFout(bestanden.length && !data.logos.length
          ? 'Het uploaden van je logo\'s lukte niet. Probeer het opnieuw, of verstuur zonder logo en mail ze naar info@hockeypolo.com.'
          : 'Er ging iets mis bij het versturen. Probeer het opnieuw, of stuur ons een WhatsApp of mail naar info@hockeypolo.com.');
      });
    });
  }

  function stuurViaFormSubmit(d, id) {
    var fd = new FormData();
    fd.set('_subject', 'Nieuwe aanvraag ' + (id || '') + ' · ' + (d.organisatie || d.naam) + ' (' + d.segment + ')');
    fd.set('_template', 'table');
    fd.set('_captcha', 'false');
    if (d.email) fd.set('_replyto', d.email);
    var velden = {
      'Referentie': id, 'Naam': d.naam, 'Organisatie': d.organisatie, 'E-mail': d.email, 'Telefoon': d.telefoon,
      'Wat en hoeveel': d.wat, 'Gewenste datum': d.datum, 'Hoe gevonden': d.hoe_gevonden, 'Segment': d.segment,
      'Pagina': d.pagina, 'Via advertentie': d.via_advertentie, 'Logo-links': d.logos.join('\n')
    };
    Object.keys(velden).forEach(function (k) { if (velden[k]) fd.set(k, velden[k]); });
    // Nooit laten hangen: de aanvraag staat al in de sheet, dus na 4 s door
    var verzonden = fetch('https://formsubmit.co/info@hockeypolo.com', { method: 'POST', mode: 'no-cors', body: fd, keepalive: true })
      .catch(function () {});
    return Promise.race([verzonden, new Promise(function (r) { setTimeout(r, 4000); })]);
  }

  function start() {
    var houders = document.querySelectorAll('.hp-aanvraag:not([data-klaar])');
    if (!houders.length) return;
    if (!document.getElementById('hpa-css')) {
      var s = el('style', { id: 'hpa-css' });
      s.textContent = CSS;
      document.head.appendChild(s);
    }
    Array.prototype.forEach.call(houders, function (h) { h.setAttribute('data-klaar', ''); bouw(h); });
  }
  window.hpStartAanvraag = start;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
