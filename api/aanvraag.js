// ─────────────────────────────────────────────────────────────────────────
//  api/aanvraag.js
//  Ontvangt de snelle aanvraag en de (optionele) uitgebreide briefing.
//
//  POST JSON { type: 'aanvraag', ... }  → nieuwe aanvraag
//  POST JSON { type: 'briefing', id, token, ... } → briefing bij bestaande aanvraag
//
//  Wat er gebeurt:
//   1. Controle (verplichte velden, honeypot, te-snel-ingevuld, tempolimiet)
//   2. Regel in de Google Sheet via de Apps Script-web-app (SHEET_URL)
//   3. Mail naar info@ + bevestigingsmail aan de klant, via (in volgorde):
//        - MAIL_WEBHOOK_URL  (bijv. n8n: ontvangt beide mails als JSON)
//        - BREVO_API_KEY     (Brevo transactionele API)
//      Is geen van beide ingesteld, dan antwoordt de functie mail:false en
//      stuurt de browser de melding naar info@ via FormSubmit (zoals vroeger).
//   4. Antwoord { ok, id, token } — de browser zet pas daarna de
//      conversievlag (hpMarkeerAanvraag) en gaat naar /aanvraag/bedankt.
//
//  Omgevingsvariabelen (Vercel → Settings → Environment Variables):
//   AANVRAAG_GEHEIM       willekeurige string; ondertekent de briefing-link
//   MAIL_WEBHOOK_URL      optioneel, webhook die de mails verstuurt
//   BREVO_API_KEY         optioneel, Brevo-sleutel
//   MAIL_AFZENDER_EMAIL   afzender van de bevestigingsmail (geverifieerd in Brevo)
//   MAIL_AFZENDER_NAAM    standaard "Benjamin van Hockeypolo"
//   MAIL_INTERN           ontvanger interne melding, standaard info@hockeypolo.com
// ─────────────────────────────────────────────────────────────────────────

import crypto from 'node:crypto';

const SHEET_URL = 'https://script.google.com/macros/s/AKfycbzKcfA9dd4TBJncGsTaOdJt7HKRC7MxQajtAdSD08mZQ0bNfGN7Tb7KOkfzVjqYwFv-/exec';
const SITE = 'https://www.hockeypolo.com';
const TELEFOON = '+31 6 14200114';
const WHATSAPP = 'https://wa.me/31614200114';

const HOE_GEVONDEN = [
  'Google-advertentie', 'Google Search', 'Google Maps', 'ChatGPT of andere AI', 'Instagram',
  'LinkedIn', 'Mond-tot-mond', 'Gezien bij een ander', 'Eerder klant', 'Anders'
];
const SEGMENTEN = ['bedrijven', 'studenten', 'evenementen', 'onbekend'];

// ── Hulpjes ──────────────────────────────────────────────────────
const schoon = (v, max = 500) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
const isTelefoon = (s) => (s.replace(/\D/g, '').length >= 8);
const isBlobUrl = (u) => /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//i.test(u);

function geheim() { return process.env.AANVRAAG_GEHEIM || ''; }
function onderteken(id) {
  if (!geheim()) return '';
  return crypto.createHmac('sha256', geheim()).update(id).digest('hex').slice(0, 24);
}
function tokenKlopt(id, token) {
  const juist = onderteken(id);
  if (!juist || typeof token !== 'string' || token.length !== juist.length) return false;
  return crypto.timingSafeEqual(Buffer.from(juist), Buffer.from(token));
}
function nieuwId() {
  const d = new Date();
  const ymd = d.toISOString().slice(2, 10).replace(/-/g, '');
  return 'HP-' + ymd + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

// Eenvoudige tempolimiet per IP (per serverinstantie): max 5 per 10 minuten
const BEZOEKEN = new Map();
function teVaak(ip) {
  const nu = Date.now(), venster = 10 * 60 * 1000;
  const lijst = (BEZOEKEN.get(ip) || []).filter((t) => nu - t < venster);
  lijst.push(nu);
  BEZOEKEN.set(ip, lijst);
  if (BEZOEKEN.size > 5000) BEZOEKEN.clear();
  return lijst.length > 5;
}

// ── Google Sheet ─────────────────────────────────────────────────
async function naarSheet(velden) {
  try {
    const r = await fetch(SHEET_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(velden).toString(),
      redirect: 'follow'
    });
    return r.ok;
  } catch (e) {
    console.error('sheet mislukt:', e.message);
    return false;
  }
}

// ── Mail ─────────────────────────────────────────────────────────
async function verstuurMails(mails) {
  // mails: [{ aan, aanNaam, onderwerp, html, tekst, antwoordAan, rol: 'intern'|'klant' }]
  if (process.env.MAIL_WEBHOOK_URL) {
    try {
      const r = await fetch(process.env.MAIL_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bron: 'hockeypolo.com', mails })
      });
      return r.ok;
    } catch (e) {
      console.error('webhook mislukt:', e.message);
      return false;
    }
  }
  if (process.env.BREVO_API_KEY) {
    const afzender = {
      email: process.env.MAIL_AFZENDER_EMAIL || 'info@hockeypolo.com',
      name: process.env.MAIL_AFZENDER_NAAM || 'Benjamin van Hockeypolo'
    };
    const resultaten = await Promise.all(mails.map(async (m) => {
      try {
        const body = {
          sender: afzender,
          to: [{ email: m.aan, name: m.aanNaam || undefined }],
          subject: m.onderwerp,
          htmlContent: m.html,
          textContent: m.tekst,
          tags: ['website-' + m.rol]
        };
        if (m.antwoordAan) body.replyTo = { email: m.antwoordAan };
        const r = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'api-key': process.env.BREVO_API_KEY },
          body: JSON.stringify(body)
        });
        if (!r.ok) console.error('brevo', r.status, await r.text());
        return r.ok;
      } catch (e) {
        console.error('brevo mislukt:', e.message);
        return false;
      }
    }));
    // De interne melding is leidend: lukt die niet, dan valt de browser terug op FormSubmit
    return resultaten[0];
  }
  return false;
}

function tabelHtml(rijen) {
  return '<table cellpadding="6" style="border-collapse:collapse;font:14px/1.5 Arial,sans-serif">' +
    rijen.filter((r) => r[1]).map((r) =>
      '<tr><td style="color:#666;vertical-align:top;padding-right:16px">' + esc(r[0]) + '</td><td>' +
      (r[2] ? r[1] : esc(r[1]).replace(/\n/g, '<br>')) + '</td></tr>').join('') + '</table>';
}
function tabelTekst(rijen) {
  return rijen.filter((r) => r[1]).map((r) => r[0] + ': ' + String(r[1]).replace(/<[^>]+>/g, '')).join('\n');
}

function klantMail(a, briefingUrl) {
  const voornaam = a.naam.split(/\s+/)[0];
  const samenvatting = [
    ['Wat en hoeveel', a.wat],
    ['Organisatie', a.organisatie],
    ['Gewenste datum', a.datumNl],
    ['Logo\'s', a.logos.length ? a.logos.length + ' bestand(en) ontvangen' : '']
  ];
  const html =
    '<div style="font:15px/1.6 Arial,sans-serif;color:#111;max-width:560px">' +
    '<p>Hoi ' + esc(voornaam) + ',</p>' +
    '<p>Dank voor je aanvraag! Ik reageer <strong>binnen 1 werkdag</strong> met een voorstel.</p>' +
    '<p style="margin:20px 0 6px;font-weight:bold">Je aanvraag in het kort</p>' + tabelHtml(samenvatting) +
    (briefingUrl ? '<p style="margin-top:20px">Wil je alvast meer vertellen over logo\'s, kleuren, maten of budget? ' +
      'Dat kost ongeveer 2 minuten en maakt de offerte nog preciezer:</p>' +
      '<p><a href="' + esc(briefingUrl) + '" style="display:inline-block;background:#00A652;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Vertel meer over je project</a></p>' : '') +
    '<p>Vragen tussendoor? Stuur me een <a href="' + WHATSAPP + '">WhatsApp</a> of bel ' + TELEFOON + '.</p>' +
    '<p>Groet,<br>Benjamin<br>Hockeypolo · Rotterdam<br><a href="' + SITE + '">hockeypolo.com</a></p>' +
    '<p style="color:#888;font-size:12px">Referentie: ' + esc(a.id) + '</p></div>';
  const tekst =
    'Hoi ' + voornaam + ',\n\nDank voor je aanvraag! Ik reageer binnen 1 werkdag met een voorstel.\n\n' +
    'Je aanvraag in het kort\n' + tabelTekst(samenvatting) + '\n\n' +
    (briefingUrl ? 'Wil je alvast meer vertellen (2 minuten)? ' + briefingUrl + '\n\n' : '') +
    'Vragen? WhatsApp ' + WHATSAPP + ' of bel ' + TELEFOON + '.\n\nGroet,\nBenjamin\nHockeypolo\n\nReferentie: ' + a.id;
  return { aan: a.email, aanNaam: a.naam, onderwerp: 'Je aanvraag bij Hockeypolo is binnen', html, tekst, rol: 'klant' };
}

function internMail(a) {
  const rijen = [
    ['Referentie', a.id], ['Naam', a.naam], ['Organisatie', a.organisatie],
    ['E-mail', a.email], ['Telefoon', a.telefoon], ['Wat en hoeveel', a.wat],
    ['Gewenste datum', a.datumNl], ['Hoe gevonden', a.hoe], ['Segment', a.segment],
    ['Pagina', a.pagina], ['Via advertentie', a.viaAdvertentie], ['Herkomst', a.herkomst],
    ['Logo\'s', a.logos.map((u, i) => '<a href="' + esc(u) + '">Logo ' + (i + 1) + '</a>').join(' · '), true]
  ];
  return {
    aan: process.env.MAIL_INTERN || 'info@hockeypolo.com',
    onderwerp: 'Nieuwe aanvraag ' + a.id + ' · ' + (a.organisatie || a.naam) + ' (' + a.segment + ')',
    html: '<div style="font:14px/1.5 Arial,sans-serif">' + tabelHtml(rijen) + '</div>',
    tekst: tabelTekst(rijen) + (a.logos.length ? '\nLogo-links:\n' + a.logos.join('\n') : ''),
    antwoordAan: a.email || undefined,
    rol: 'intern'
  };
}

// ── Handlers ─────────────────────────────────────────────────────
async function nieuweAanvraag(b, res) {
  const a = {
    naam: schoon(b.naam, 120),
    organisatie: schoon(b.organisatie, 160),
    email: schoon(b.email, 160).toLowerCase(),
    telefoon: schoon(b.telefoon, 40),
    wat: schoon(b.wat, 2000),
    datum: schoon(b.datum, 10),
    hoe: schoon(b.hoe_gevonden, 60),
    segment: SEGMENTEN.includes(b.segment) ? b.segment : 'onbekend',
    pagina: schoon(b.pagina, 200),
    formulier: schoon(b.formulier, 60) || 'Snelle aanvraag',
    viaAdvertentie: b.via_advertentie === 'ja' ? 'ja' : 'nee',
    logos: (Array.isArray(b.logos) ? b.logos : []).map((u) => schoon(u, 500)).filter(isBlobUrl).slice(0, 10)
  };
  const herkomst = [];
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'].forEach((k) => {
    const v = schoon(b[k], 200);
    if (v) herkomst.push(k + '=' + v);
  });
  a.herkomst = herkomst.join(' · ');

  const fouten = [];
  if (!a.naam) fouten.push('naam');
  if (!a.wat) fouten.push('wat');
  if (!HOE_GEVONDEN.includes(a.hoe)) fouten.push('hoe_gevonden');
  if (!(a.email && isEmail(a.email)) && !(a.telefoon && isTelefoon(a.telefoon))) fouten.push('contact');
  if (a.email && !isEmail(a.email)) fouten.push('email');
  if (a.datum && !/^\d{4}-\d{2}-\d{2}$/.test(a.datum)) a.datum = '';
  if (fouten.length) return res.status(400).json({ ok: false, fouten });

  a.datumNl = a.datum ? a.datum.split('-').reverse().join('-') : '';
  a.id = nieuwId();
  const token = onderteken(a.id);
  const briefingUrl = token ? SITE + '/aanvraag/briefing?id=' + encodeURIComponent(a.id) + '&t=' + token : '';

  const mails = [internMail(a)];
  if (a.email) mails.push(klantMail(a, briefingUrl));

  const [sheetOk, mailOk] = await Promise.all([
    naarSheet({
      formulier: a.formulier, segment: a.segment, Naam: a.naam, Organisatie: a.organisatie,
      'E-mail': a.email, Telefoon: a.telefoon, Producten: a.wat,
      'Gewenste leverdatum': a.datumNl, hoe_gevonden: a.hoe, via_advertentie: a.viaAdvertentie,
      aanvraag_id: a.id, pagina: a.pagina, logo_links: a.logos.join('\n'), herkomst: a.herkomst
    }),
    verstuurMails(mails)
  ]);

  return res.status(200).json({ ok: true, id: a.id, token, mail: mailOk, sheet: sheetOk });
}

async function nieuweBriefing(b, res) {
  const id = schoon(b.id, 40);
  const metToken = id && tokenKlopt(id, b.token);
  const veld = (k, max = 2000) => schoon(b[k], max);
  const logos = (Array.isArray(b.logos) ? b.logos : []).slice(0, 10).map((l) => ({
    url: isBlobUrl(schoon(l && l.url, 500)) ? schoon(l.url, 500) : '',
    naam: schoon(l && l.naam, 120), techniek: schoon(l && l.techniek, 40), plaatsing: schoon(l && l.plaatsing, 200)
  })).filter((l) => l.url || l.naam || l.techniek || l.plaatsing);
  const inspiratie = (Array.isArray(b.inspiratie) ? b.inspiratie : []).map((u) => schoon(u, 500)).filter(isBlobUrl).slice(0, 10);

  // Zonder geldige link moet de bezoeker zelf naam + e-mail opgeven
  const naam = veld('naam', 120), email = veld('email', 160).toLowerCase();
  if (!metToken && !(naam && isEmail(email))) return res.status(400).json({ ok: false, fouten: ['contact'] });

  const regels = [
    ['Referentie', metToken ? id : (id ? id + ' (link niet geverifieerd)' : '(zonder aanvraag)')],
    ['Naam', naam], ['E-mail', email],
    ['Logo\'s', logos.map((l, i) => 'Logo ' + (i + 1) + ': ' + [l.naam, l.techniek, l.plaatsing].filter(Boolean).join(', ') +
      (l.url ? ' — ' + l.url : '')).join('\n')],
    ['Kleuren', veld('kleuren')], ['Maatverdeling', veld('maten')],
    ['Inspiratie (links)', veld('inspiratie_links')], ['Inspiratie (bestanden)', inspiratie.join('\n')],
    ['Budget', veld('budget', 60)], ['Toelichting budget', veld('budget_toelichting')],
    ['Deadline', veld('deadline_type', 40)], ['Toelichting deadline', veld('deadline_toelichting')]
  ];
  const samenvatting = tabelTekst(regels.slice(3));

  const [sheetOk, mailOk] = await Promise.all([
    naarSheet(metToken
      ? { actie: 'briefing', aanvraag_id: id, briefing: samenvatting }
      : { formulier: 'Briefing', Naam: naam, 'E-mail': email, Bericht: samenvatting, segment: 'onbekend' }),
    verstuurMails([{
      aan: process.env.MAIL_INTERN || 'info@hockeypolo.com',
      onderwerp: 'Briefing ' + (metToken ? id : (id ? id + ' (niet geverifieerd)' : 'zonder aanvraag')) + (naam ? ' · ' + naam : ''),
      html: '<div style="font:14px/1.5 Arial,sans-serif">' + tabelHtml(regels) + '</div>',
      tekst: tabelTekst(regels),
      antwoordAan: email || undefined,
      rol: 'intern'
    }])
  ]);
  return res.status(200).json({ ok: true, id: metToken ? id : (id ? id + ' (niet geverifieerd)' : ''), mail: mailOk, sheet: sheetOk, samenvatting });
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, fout: 'Alleen POST' });

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};

  // Spam: honeypot gevuld of binnen 3 seconden ingevuld → doen alsof het gelukt is
  const nep = () => res.status(200).json({ ok: true, id: nieuwId(), token: '', mail: true, sheet: true });
  if (b._honey) return nep();
  if (typeof b._ms === 'number' && b._ms < 3000) return nep();

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'onbekend';
  if (teVaak(ip)) return res.status(429).json({ ok: false, fout: 'Te veel aanvragen, probeer het later opnieuw.' });

  try {
    if (b.type === 'briefing') return await nieuweBriefing(b, res);
    return await nieuweAanvraag(b, res);
  } catch (e) {
    console.error('aanvraag fout:', e);
    return res.status(500).json({ ok: false, fout: 'Er ging iets mis.' });
  }
}
