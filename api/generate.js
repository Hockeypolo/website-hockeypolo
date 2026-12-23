// ─────────────────────────────────────────────────────────────────────────
//  api/generate.js — achterkant van de interne salespagina outreach.html
//
//  Alleen toegankelijk met de toegangscode (header x-toegangscode). De code
//  staat in de omgevingsvariabele OUTREACH_CODE (minimaal 12 tekens). Is die
//  niet ingesteld, dan is dit eindpunt volledig dicht.
//  Model, lengte en vorm van AI-verzoeken worden hier bepaald, niet door de
//  browser, zodat de Claude-sleutel niet voor iets anders te gebruiken is.
// ─────────────────────────────────────────────────────────────────────────

import crypto from 'node:crypto';

const MODEL = 'claude-sonnet-4-6';
const MAX_TOKENS = 1500;
const MIN_CODE = 12;

const hash = (v) => crypto.createHash('sha256').update(String(v)).digest();
const codeKlopt = (code) => crypto.timingSafeEqual(hash(code), hash(process.env.OUTREACH_CODE));

// De browser stuurt de code URL-gecodeerd, zodat ook leestekens als € werken
function leesCode(req) {
  try { return decodeURIComponent(req.headers['x-toegangscode'] || ''); } catch { return ''; }
}

// Tempolimiet per IP en soort (per serverinstantie), venster van 10 minuten
const VENSTER = 10 * 60 * 1000;
const TELLER = new Map();
function recent(sleutel) {
  const nu = Date.now();
  return (TELLER.get(sleutel) || []).filter((t) => nu - t < VENSTER);
}
function tel(sleutel) {
  if (TELLER.size > 5000) TELLER.clear();
  TELLER.set(sleutel, [...recent(sleutel), Date.now()]);
}

const SHEETS_URL = 'https://script.google.com/a/macros/hockeypolo.com/s/AKfycbx79RBnwaO4PGpxMCnwXYGl_Fhgw4YCrMDvqwgub3OD8mkovVZ3AzcpzFR_AaHfZIsP/exec';
const ANTHROPIC_HEADERS = (key) => ({
  'Content-Type': 'application/json',
  'x-api-key': key,
  'anthropic-version': '2023-06-01'
});

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // ── TOEGANG ──
  if ((process.env.OUTREACH_CODE || '').length < MIN_CODE) {
    return res.status(503).json({ error: 'Deze tool staat uit: er is nog geen toegangscode ingesteld' });
  }
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'onbekend';
  if (recent('fout:' + ip).length >= 10) {
    return res.status(429).json({ error: 'Te veel pogingen, probeer het over 10 minuten opnieuw' });
  }
  if (!codeKlopt(leesCode(req))) {
    tel('fout:' + ip);
    return res.status(401).json({ error: 'Toegangscode onjuist' });
  }
  if (req.method === 'POST' && req.body?.type === 'controle') return res.status(200).json({ ok: true });

  // ── SHEETS PROXY (GET) ──
  if (req.method === 'GET') {
    try {
      const params = new URLSearchParams(req.query);
      const url = params.toString() ? `${SHEETS_URL}?${params}` : SHEETS_URL;
      const response = await fetch(url, { redirect: 'follow' });
      const data = await response.json();
      res.status(200).json(data);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API key not configured' });

  if (recent('ai:' + ip).length >= 30) {
    return res.status(429).json({ error: 'Even rustig aan: maximaal 30 AI-verzoeken per 10 minuten' });
  }
  tel('ai:' + ip);

  // ── PROSPECT SEARCH (POST with type=search) ──
  if (req.body?.type === 'search') {
    const query = String(req.body.query || '').trim().slice(0, 200);
    if (!query) return res.status(400).json({ error: 'Vul een zoekopdracht in' });
    const system = `Je bent een lead researcher voor Hockeypolo, een Rotterdams merchandisebedrijf (kleding, hoodies, banners, mokken, gepersonaliseerde merchandise voor teams en clubs). Zoek op het web naar potentiële klanten. Geef ALLEEN een JSON array terug, geen markdown of uitleg. Elk object bevat: naam, website, contactpersoon, email, telefoon, regio. Gebruik lege string "" als iets niet gevonden is.`;
    const userMsg = `Zoek 6 tot 8 concrete organisaties, clubs of bedrijven voor: "${query}". Gebruik web search om actuele contactinfo te vinden. Geef ALLEEN de JSON array terug.`;

    try {
      let messages = [{ role: 'user', content: userMsg }];
      let finalText = '';
      let iterations = 0;

      while (iterations < 6) {
        const resp = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: ANTHROPIC_HEADERS(apiKey),
          body: JSON.stringify({
            model: MODEL,
            max_tokens: 4000,
            system,
            tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }],
            messages
          })
        });
        const data = await resp.json();

        if (data.stop_reason === 'end_turn') {
          finalText = data.content.filter(b => b.type === 'text').map(b => b.text).join('');
          break;
        }

        if (data.stop_reason === 'tool_use') {
          messages.push({ role: 'assistant', content: data.content });
          const toolResults = data.content
            .filter(b => b.type === 'tool_use')
            .map(b => ({ type: 'tool_result', tool_use_id: b.id, content: '' }));
          messages.push({ role: 'user', content: toolResults });
        } else {
          finalText = data.content?.filter(b => b.type === 'text').map(b => b.text).join('') || '[]';
          break;
        }
        iterations++;
      }

      const clean = finalText.replace(/```json|```/g, '').trim();
      const start = clean.indexOf('[');
      const end = clean.lastIndexOf(']');
      const jsonStr = start >= 0 && end > start ? clean.slice(start, end + 1) : '[]';
      res.status(200).json({ results: JSON.parse(jsonStr) });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
    return;
  }

  // ── AI MAIL/SCRIPT GENERATION (POST) ──
  const system = req.body?.system;
  const vraag = req.body?.messages?.[0]?.content;
  if (typeof system !== 'string' || typeof vraag !== 'string' || !vraag || system.length > 5000 || vraag.length > 5000) {
    return res.status(400).json({ error: 'Ongeldig verzoek' });
  }
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: ANTHROPIC_HEADERS(apiKey),
      body: JSON.stringify({ model: MODEL, max_tokens: MAX_TOKENS, system, messages: [{ role: 'user', content: vraag }] })
    });
    const data = await response.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
