/* ═══════════════════════════════════════════════════════════════
   Hockeypolo — vaste balk onderaan op mobiel (≤ 640 px)
   "Offerte aanvragen" + "WhatsApp". Wordt geladen door consent.js.

   Nooit meer dan één laag tegelijk over de inhoud: de balk wijkt voor de
   cookiemelding, het mobiele menu, de nieuwsbriefpopup, het zoekvenster,
   het toetsenbord (veld in focus) en voor het aanvraagformulier zelf.
   Op mobiel vervangt de balk de zwevende WhatsApp-knop en de offerteknop.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__hpBalk) return;
  window.__hpBalk = true;
  if (/^\/(aanvraag|outreach|ontwerp)/.test(location.pathname)) return;

  var WA = 'https://wa.me/31614200114?text=' + encodeURIComponent('Hoi Benjamin, ik heb een vraag.');
  var css =
    '.hp-balk{display:none}' +
    '@media (max-width:640px){' +
      '.hp-balk{position:fixed;left:0;right:0;bottom:0;z-index:2147482000;display:grid;grid-template-columns:1.25fr 1fr;gap:8px;' +
        'padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #e6e6e6;' +
        'box-shadow:0 -6px 20px rgba(0,0,0,.07);transition:transform .25s ease}' +
      '.hp-balk.weg{transform:translateY(115%)}' +
      '.hp-balk a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border-radius:8px;' +
        'font:600 12.5px/1 Inter,system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase;text-decoration:none}' +
      '.hp-balk .hp-balk-offerte{background:#008443;color:#fff}' +
      '.hp-balk .hp-balk-wa{background:#fff;color:#0a0a0a;border:1.5px solid #0a0a0a}' +
      '.hp-balk svg{width:17px;height:17px}' +
      'body.hp-balk-aan{padding-bottom:72px}' +
      '#wa-widget,#offerte-cta{display:none!important}' +
    '}' +
    '@media (prefers-reduced-motion:reduce){.hp-balk{transition:none}}';

  function start() {
    var stijl = document.createElement('style');
    stijl.textContent = css;
    document.head.appendChild(stijl);

    var formulier = document.getElementById('offerte');
    var balk = document.createElement('div');
    balk.className = 'hp-balk weg';
    balk.setAttribute('role', 'navigation');
    balk.setAttribute('aria-label', 'Snel contact');
    balk.innerHTML =
      (formulier
        ? '<a class="hp-balk-offerte" href="#offerte" aria-label="Offerte aanvragen via het formulier op deze pagina">Offerte aanvragen</a>'
        : '<a class="hp-balk-offerte" href="/aanvraag">Offerte aanvragen</a>') +
      '<a class="hp-balk-wa" href="' + WA + '" target="_blank" rel="noopener">' +
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>' +
        'WhatsApp</a>';
    document.body.appendChild(balk);
    document.body.classList.add('hp-balk-aan');

    var formulierInBeeld = false;
    if (formulier && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (items) {
        formulierInBeeld = items[0].isIntersecting;
        werkBij();
      }, { rootMargin: '0px 0px -30% 0px' }).observe(formulier);
    }

    function anderLaagOpen() {
      if (document.querySelector('.hp-cookie.zichtbaar')) return true;
      var menu = document.getElementById('mobile-menu');
      if (menu && menu.classList.contains('open')) return true;
      var popup = document.getElementById('nl-popup-overlay');
      if (popup && popup.classList.contains('open')) return true;
      if (document.querySelector('.zoek-overlay.open, .zoek-paneel.open, [data-zoek-open="true"]')) return true;
      var a = document.activeElement;
      if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return true;   // toetsenbord open
      return false;
    }

    var gepland = false;
    function werkBij() {
      if (gepland) return;
      gepland = true;
      requestAnimationFrame(function () {
        gepland = false;
        balk.classList.toggle('weg', anderLaagOpen() || formulierInBeeld);
      });
    }

    new MutationObserver(werkBij).observe(document.body, { attributes: true, attributeFilter: ['class', 'style'], subtree: true, childList: true });
    document.addEventListener('focusin', werkBij);
    document.addEventListener('focusout', function () { setTimeout(werkBij, 50); });
    werkBij();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
