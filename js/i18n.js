/* ═══════════════════════════════════════════════════════════
   NICOZ — I18N (English default, Italian switch)
   How it works:
   - All static markup stays written in English (source of truth).
   - This module holds an IT dictionary keyed by CSS selectors and
     swaps the text in place: entry value = [EN, IT].
   - Language is persisted in localStorage (`nicoz-lang`), default EN.
   - Dynamic content (catalog cards, wizard chips/messages) reads
     window.NicozI18N.lang at render time and listens to the
     `nicoz:lang` event to re-render in the new language.
   - The EN|IT pill is injected into the nav + mobile panel here,
     so no HTML needs a special slot for it.
   - Legal pages (termini, cookie) and 404 carry both languages in
     the markup (lang="en" / lang="it"); CSS shows the one that
     matches <html lang>, which is set here before the first paint.
   - aria-label values are translated through the ARIA table below.
   ═══════════════════════════════════════════════════════════ */
(() => {

  'use strict';

  const KEY = 'nicoz-lang';

  let lang = 'en';
  try { lang = localStorage.getItem(KEY) || 'en'; } catch { /* private mode */ }
  if (lang !== 'it') lang = 'en';
  document.documentElement.lang = lang;

  /* ── dictionary ──────────────────────────────────────────
     Each entry: selector → { t: [EN, IT], ph: [EN, IT], href: [EN, IT] }
     - t   → innerHTML swap (may contain markup, mirrors current HTML)
     - ph  → placeholder attribute
     - href→ href attribute (used for the pre-filled WhatsApp CTA)
     EN values mirror the markup exactly, so switching back to EN
     always restores the original text.                              */
  const S = (t, ph, href) => {
    const e = {};
    if (t !== undefined) e.t = t;
    if (ph !== undefined) e.ph = ph;
    if (href !== undefined) e.href = href;
    return e;
  };

  const CHROME = {
    /* meta */
    'head > title': {
      home: S(['Nicoz: websites, apps and 3D ads', 'Nicoz: siti, app e spot 3D']),
      catalogo: S(['Nicoz — Services & Pricing', 'Nicoz — Servizi e Prezzi']),
      build: S(['Nicoz — Build Your Idea', 'Nicoz — Realizza la tua idea']),
      demo: S(['Nicoz — Live demos', 'Nicoz — Demo dal vivo']),
      termini: S(['Nicoz — Terms & Conditions', 'Nicoz — Termini e Condizioni']),
      cookie: S(['Nicoz — Cookie Policy', 'Nicoz — Cookie Policy']),
      404: S(['Nicoz — Page not found', 'Nicoz — Pagina non trovata'])
    },

    '.skip-link': S(['Skip to content', 'Vai al contenuto']),

    /* nav (first two links shared by every page) */
    '#nav .nav-links a:nth-of-type(1)': S(['Work', 'Lavori']),
    '#nav .nav-links a:nth-of-type(2)': S(['Services', 'Servizi']),

    /* mobile panel (first two links) */
    '#nav-panel .nav-panel-links a:nth-of-type(1)': S(['Work', 'Lavori']),
    '#nav-panel .nav-panel-links a:nth-of-type(2)': S(['Services', 'Servizi']),

    /* footer brand + columns */
    '#footer .footer-brand .footer-tag':
      S(['Websites, apps and 3D ads. Design and code, same pair of hands.',
         'Siti, app e spot 3D. Design e codice, nella stessa coppia di mani.']),
    '#footer [aria-label="Footer sitemap"] h4': S(['Sitemap', 'Mappa del sito']),
    '#footer [aria-label="Footer sitemap"] a:nth-of-type(1)': S(['Work', 'Lavori']),
    '#footer [aria-label="Footer sitemap"] a:nth-of-type(2)': S(['Services', 'Servizi']),
    '#footer [aria-label="Footer sitemap"] a:nth-of-type(3)': S(['Build your idea', 'Realizza la tua idea']),
    '#footer [aria-label="Footer sitemap"] a:nth-of-type(4)': S(['Contact', 'Contatti']),
    '#footer [aria-label="Footer social"] h4': S(['Social', 'Social']),
    '#footer [aria-label="Footer legal"] h4': S(['Legal', 'Legale']),
    '#footer [aria-label="Footer legal"] a:nth-of-type(1)': S(['Terms &amp; Conditions', 'Termini e Condizioni']),
    '#footer [aria-label="Footer legal"] a:nth-of-type(2)': S(['Cookie Policy', 'Cookie Policy']),
    '#footer [aria-label="Footer legal"] a:nth-of-type(3)': S(['Privacy preferences', 'Preferenze di privacy']),
    '#footer .footer-legal a[href="termini"]': S(['Terms &amp; Conditions', 'Termini e Condizioni']),
    '#footer .footer-legal .vat-label': S(['VAT no.', 'P.IVA']),
    '#footer .footer-legal a[data-open-consent]': S(['Privacy preferences', 'Preferenze di privacy'])

    ,/* consent banner */
    '#consent-title': S(['Cookie &amp; privacy', 'Cookie &amp; privacy']),
    '#consent .consent-copy p': S([
      'This site only stores your choices on this device: consent, language and request draft. ' +
      'No analytics or advertising cookies are set. ' +
      'Read the <a href="cookie">Cookie Policy</a>.',
      'Questo sito salva solo le tue scelte su questo dispositivo: consenso, lingua e bozza della richiesta. ' +
      'Nessun cookie di analisi o pubblicità viene impostato. ' +
      'Leggi la <a href="cookie">Cookie Policy</a>.'
    ]),
    '#consent .consent-actions [data-consent="essential"]': S(['Essential only', 'Solo essenziali']),
    '#consent .consent-actions [data-open-consent]': S(['Preferences', 'Preferenze']),
    '#consent .consent-actions [data-consent="all"]': S(['Accept all', 'Accetta tutto']),

    /* consent modal */
    '#modal-title': S(['Privacy preferences', 'Preferenze di privacy']),
    '#consent-modal .toggle.is-locked b': S(['Strictly necessary', 'Strettamente necessari']),
    '#consent-modal .toggle.is-locked i': S(['Required to remember this choice. Always active.',
                                             'Necessario per ricordare questa scelta. Sempre attivo.']),
    '#consent-modal .toggle:nth-of-type(2) b': S(['Experience', 'Esperienza']),
    '#consent-modal .toggle:nth-of-type(2) i': S(['Remembers interface preferences such as reduced motion.',
                                                  'Ricorda le preferenze di interfaccia, come il movimento ridotto.']),
    '#consent-modal .toggle:nth-of-type(3) b': S(['Analytics', 'Analisi']),
    '#consent-modal .toggle:nth-of-type(3) i': S(['Reserved. No analytics tool is installed on this site today.',
                                                  'Riservato. Nessuno strumento di analisi è installato su questo sito.']),
    '#consent-modal .modal-foot': S([
      'Full detail in the <a href="cookie">Cookie Policy</a>. ' +
      'You can change this at any time from the footer.',
      'Dettagli completi nella <a href="cookie">Cookie Policy</a>. ' +
      'Puoi cambiare idea in qualsiasi momento dal footer.'
    ]),
    '#consent-modal .modal-actions [data-consent="essential"]': S(['Essential only', 'Solo essenziali']),
    '#consent-modal .modal-actions [data-consent="save"]': S(['Save preferences', 'Salva preferenze']),

    /* fab (injected by fab.js — plain strings here) */
    '.fab .fab-hint': null /* handled below as raw pair */
  };

  const PAGES = {

    home: {
      '#nav .nav-links a:nth-of-type(3)': S(['About', 'Chi sono']),
      '#nav .nav-links a:nth-of-type(4)': S(['Contact', 'Contatti']),
      '#nav .nav-cta': S(['Hire me', 'Lavora con me']),
      '#nav-panel .nav-panel-links a:nth-of-type(3)': S(['About', 'Chi sono']),
      '#nav-panel .nav-panel-links a:nth-of-type(4)': S(['Build your idea', 'Realizza la tua idea']),
      '#nav-panel .nav-panel-links a:nth-of-type(5)': S(['Contact', 'Contatti'])
    },

    catalogo: {
      '#nav .nav-links a:nth-of-type(3)': S(['About', 'Chi sono']),
      '#nav .nav-links a:nth-of-type(4)': S(['Contact', 'Contatti']),
      '#nav .nav-cta': S(['Build your idea', 'Realizza la tua idea']),
      '#nav-panel .nav-panel-links a:nth-of-type(3)': S(['About', 'Chi sono']),
      '#nav-panel .nav-panel-links a:nth-of-type(4)': S(['Build your idea', 'Realizza la tua idea']),
      '#nav-panel .nav-panel-links a:nth-of-type(5)': S(['Contact', 'Contatti']),

      '.c-hero .eyebrow': null, /* blink-dot below */
      '.c-hero h1': S(['Pick a product.<br/>Or <em>build</em> your own.',
                       'Scegli un prodotto.<br/>Oppure <em>realizza</em> il tuo.']),
      '.c-hero .c-hero-sub': S([
        'Fixed prices, delivery times and bundles — no hidden costs. ' +
        'Order directly on WhatsApp, or describe your idea and I will ' +
        'shape the right mix for you.',
        'Prezzi fissi, tempi di consegna e pacchetti — nessun costo nascosto. ' +
        'Ordina direttamente su WhatsApp, oppure descrivi la tua idea ' +
        'e io compongo il mix giusto per te.']),


      'section[aria-label="Products"] .c-section-head .eyebrow': S(['01 — Products', '01 — Prodotti']),
      'section[aria-label="Products"] .c-section-head h2': S(['Everything, <em>priced</em>.', 'Tutto, <em>col prezzo</em>.']),
      'section[aria-label="Products"] .c-section-note': S([
        'Each product is fixed-price and delivered on a stated timeline. ' +
        'Order with one tap on WhatsApp.',
        'Ogni prodotto ha un prezzo fisso e tempi di consegna dichiarati. ' +
        'Ordina con un tocco su WhatsApp.']),

      'section[aria-label="Bundles"] .c-section-head .eyebrow': S(['02 — Bundles', '02 — Pacchetti']),
      'section[aria-label="Bundles"] .c-section-head h2': S(['Mix the right <em>stack</em>.', 'Scegli la <em>combinazione</em> giusta.']),
      'section[aria-label="Bundles"] .c-section-note': S([
        'Bundles pair products that work well together — always ' +
        'cheaper than buying them separately.',
        'I pacchetti uniscono prodotti che funzionano bene insieme — ' +
        'e costano sempre meno che comprarli separatamente.']),

      '.c-cta .eyebrow': S(['Custom projects', 'Progetti su misura']),
      '.c-cta .container h2': S(['Don\u2019t see exactly <em>what you need</em>?',
                                 'Non trovi esattamente <em>ciò che ti serve</em>?']),
      '.c-cta .container p': S([
        'Describe your idea in three quick steps, get a reference number ' +
        'and we take it from there.',
        'Descrivi la tua idea in tre passaggi veloci, ottieni un numero di ' +
        'riferimento e da lì partiamo.']),
      '.c-cta .btn-solid span': S(['Build your idea', 'Realizza la tua idea']),
      '.c-cta .btn-ghost': S(['WhatsApp', 'WhatsApp'],
        undefined,
        ['https://wa.me/393896609920?text=Hi%20Nicoz!%20I%20have%20a%20project%20in%20mind.',
         'https://wa.me/393896609920?text=Ciao%20Nicoz!%20Ho%20un%20progetto%20in%20mente.'])
    },

    build: {
      '#nav .nav-links a:nth-of-type(3)': S(['Contact', 'Contatti']),
      '#nav .nav-cta': S(['Catalog', 'Catalogo']),
      '#nav-panel .nav-panel-links a:nth-of-type(3)': S(['Contact', 'Contatti']),

      '.wiz-head .eyebrow': null, /* blink-dot below */
      '.wiz-head h1': S(['Tell me your <em>idea</em>.', 'Raccontami la tua <em>idea</em>.']),
      '.wiz-head p': S([
        'Three quick steps. At the end you get a reference number and a ' +
        'pre-filled WhatsApp message — nothing is sent without your consent.',
        'Tre passaggi veloci. Alla fine ottieni un numero di riferimento e un ' +
        'messaggio WhatsApp precompilato — nulla viene inviato senza il tuo consenso.']),

      '.wiz-progress .wp-item[data-step="1"] span:nth-child(2)': S(['Products', 'Prodotti']),
      '.wiz-progress .wp-item[data-step="2"] span:nth-child(2)': S(['Details', 'Dettagli']),
      '.wiz-progress .wp-item[data-step="3"] span:nth-child(2)': S(['Contact', 'Contatti']),

      '#step-1 .wiz-panel-head': S(['Step 01 — Pick your products', 'Passo 01 — Scegli i prodotti']),
      '#step-1 .wiz-label > span': S(['Select one or more products', 'Seleziona uno o più prodotti']),
      '#err-products': S(['Select at least one product to continue.', 'Seleziona almeno un prodotto per continuare.']),
      '#step-1 .wiz-next span': S(['Continue', 'Continua']),

      '#step-2 .wiz-panel-head': S(['Step 02 — Project details', 'Passo 02 — Dettagli del progetto']),
      'label[for="f-project"] span':
        S(['Project name <small style="text-transform:none;letter-spacing:0;">(optional)</small>',
           'Nome del progetto <small style="text-transform:none;letter-spacing:0;">(opzionale)</small>']),
      '#f-project': S(undefined, ['e.g. Bakery store, DJ portfolio, club site…',
                                  'es. negozio di una panetteria, portfolio di un DJ, sito di un locale…']),
      'label[for="f-desc"] span': S(['Describe your idea', 'Descrivi la tua idea']),
      '#f-desc': S(undefined, ['What is it, who is it for, what should it do?',
                               'Che cos\u2019è, per chi lo fai, che cosa deve fare?']),
      '#err-desc': S(['Write at least 10 characters.', 'Scrivi almeno 10 caratteri.']),
      '#step-2 .wiz-field:nth-of-type(3) .wiz-label > span':
        S(['Do you already have a design or mockup?', 'Hai già una grafica o una bozza?']),
      '#step-2 .wiz-field:nth-of-type(3) .wiz-label small': S(['optional', 'opzionale']),
      '#file-field .wiz-label > span': S(['Attach the mockup', 'Allega la bozza']),
      '#file-field .wiz-label small': S(['optional · image or PDF · max 5 MB', 'opzionale · immagine o PDF · max 5 MB']),
      '#file-field .wiz-hint': S([
        'The file is not uploaded from here: you can attach it in the WhatsApp chat.',
        'Il file non viene caricato da qui: puoi allegarlo nella chat WhatsApp.']),
      '#step-2 .wiz-field:nth-of-type(5) .wiz-label > span':
        S(['Do you need a domain or hosting?', 'Ti serve un dominio o un hosting?']),
      '#step-2 .wiz-field:nth-of-type(5) .wiz-label small': S(['optional', 'opzionale']),
      'label[for="f-date"] span': S(['When would you like to launch?', 'Quando vorresti fare il lancio?']),
      'label[for="f-date"] small': S(['optional', 'opzionale']),
      '#step-2 .wiz-field:nth-of-type(7) .wiz-label > span': S(['Rough budget', 'Budget indicativo']),
      '#step-2 .wiz-field:nth-of-type(7) .wiz-label small': S(['optional', 'opzionale']),
      '#step-2 .wiz-back span': S(['Back', 'Indietro']),
      '#step-2 .wiz-next span': S(['Continue', 'Continua']),

      '#step-3 .wiz-panel-head': S(['Step 03 — Contact &amp; send', 'Passo 03 — Contatti e invio']),
      'label[for="f-name"] span': S(['Your name', 'Il tuo nome']),
      '#f-name': S(undefined, ['First and last name', 'Nome e cognome']),
      '#err-name': S(['Please enter your name.', 'Inserisci il tuo nome.']),
      'label[for="f-email"] span': S(['Email', 'Email']),
      '#err-email': S(['Please enter a valid email address.', 'Inserisci un indirizzo email valido.']),
      'label[for="f-phone"] span':
        S(['WhatsApp number <small>optional</small>',
           'Numero WhatsApp <small>opzionale</small>']),
      '#err-phone': S(['Required when WhatsApp is your preferred channel.',
                       'Obbligatorio se WhatsApp è il tuo canale preferito.']),
      '#step-3 .wiz-field:nth-of-type(4) .wiz-label > span': S(['Preferred contact channel', 'Canale di contatto preferito']),
      '#step-3 .wiz-field:nth-of-type(4) .wiz-label small': S(['optional', 'opzionale']),
      'label[for="f-notes"] span':
        S(['Extra notes <small>optional</small>',
           'Note extra <small>opzionale</small>']),
      '#f-notes': S(undefined, ['Anything else Nicoz should know…',
                                'Qualcos\u2019altro che Nicoz dovrebbe sapere…']),
      '#step-3 .wiz-field:nth-of-type(6) .wiz-label > span': S(['Summary', 'Riepilogo']),
      '#step-3 .wiz-field:nth-of-type(6) .wiz-label small': S(['review before sending', 'controlla prima di inviare']),
      '#step-3 .wiz-back span': S(['Back', 'Indietro']),
      '#wiz-submit span': S(['Send request', 'Invia richiesta']),

      '#step-success h2': S(['Your request is ready.', 'La tua richiesta è pronta.']),
      '#step-success .wiz-success > p': S([
        'One tap sends the request to admin@carlhost.com with your ' +
        'products, details and contact info already filled in — you can ' +
        'also open it on WhatsApp and edit the message before sending.',
        'Un tocco invia la richiesta a admin@carlhost.com con prodotti, ' +
        'dettagli e contatti già compilati — puoi anche aprirla su WhatsApp ' +
        'e modificare il messaggio prima di inviarlo.']),
      '#ws-wa span': S(['Open WhatsApp', 'Apri WhatsApp']),
      '#ws-mail span': S(['Send to admin@carlhost.com', 'Invia a admin@carlhost.com']),
      '#wiz-sent': S([
        '<span>✓</span> Request sent to admin@carlhost.com — I&rsquo;ll get back to you soon.',
        '<span>✓</span> Richiesta inviata a admin@carlhost.com — ti rispondo al pi&ugrave; presto.']),
      '.ws-note': S([
        'Tip: keep the reference number — quote it in any follow-up. ' +
        'The form above is also sent to ' +
        '<a href="mailto:admin@carlhost.com" style="color: var(--mint);">admin@carlhost.com</a>.',
        'Consiglio: conserva il numero di riferimento — citalo quando mi riscrivi. ' +
        'Il modulo sopra viene inviato anche a ' +
        '<a href="mailto:admin@carlhost.com" style="color: var(--mint);">admin@carlhost.com</a>.'])
    },

    demo: {
      '#nav .nav-links a:nth-of-type(3)': S(['Contact', 'Contatti']),
      '#nav .nav-cta': S(['Catalog', 'Catalogo']),
      '#nav-panel .nav-panel-links a:nth-of-type(3)': S(['Contact', 'Contatti'])
    },

    termini: {
      '#nav .nav-links a:nth-of-type(3)': S(['About', 'Chi sono']),
      '#nav .nav-links a:nth-of-type(4)': S(['Contact', 'Contatti']),
      '#nav .nav-cta': S(['Build your idea', 'Realizza la tua idea']),
      '#nav-panel .nav-panel-links a:nth-of-type(3)': S(['About', 'Chi sono']),
      '#nav-panel .nav-panel-links a:nth-of-type(4)': S(['Build your idea', 'Realizza la tua idea']),
      '#nav-panel .nav-panel-links a:nth-of-type(5)': S(['Contact', 'Contatti'])
    }
  };
  PAGES.cookie = PAGES[404] = PAGES.termini;

  /* meta description per page: [EN, IT] */
  const DESC = {
    home: ['Nicoz makes websites, apps, 3D animation and short ads. See three live sites and 15 illustrative demos built on custom templates.',
           'Nicoz crea siti, app, animazioni 3D e spot brevi. Guarda tre siti online e 15 demo illustrative basate su template custom.'],
    catalogo: ['Nicoz services catalog: static websites, e-commerce, 3D & motion, bots and more. Fixed prices, WhatsApp ordering, bundles included.',
               'Il catalogo dei servizi di Nicoz: siti statici, e-commerce, 3D e animazioni, bot e altro. Prezzi fissi, ordini su WhatsApp e pacchetti.'],
    build: ['Tell Nicoz about your project in three quick steps: pick the products, describe the idea, leave a contact. You get a reference number and a pre-filled WhatsApp message.',
            'Racconta il tuo progetto a Nicoz in tre passaggi veloci: scegli i prodotti, descrivi l\u2019idea, lascia un contatto. Ricevi un numero di riferimento e un messaggio WhatsApp già pronto.'],
    demo: ['Interactive live demos of Nicoz services: landing pages, websites, brand kits, SEO, 3D, admin panels, e-commerce and maintenance. Try before you order.',
           'Demo interattive dei servizi di Nicoz: landing page, siti, identità, SEO, 3D, pannelli di gestione, e-commerce e manutenzione. Prova prima di ordinare.'],
    termini: ['Terms and conditions of use of the Nicoz portfolio website.', 'Termini e condizioni d\u2019uso del sito portfolio di Nicoz.'],
    cookie: ['Cookie Policy of the Nicoz portfolio website: technologies used, categories and privacy preferences.',
             'Cookie Policy del sito portfolio di Nicoz: tecnologie utilizzate, categorie e preferenze di privacy.'],
    404: ['This page does not exist.', 'Questa pagina non esiste.']
  };

  /* aria-label values, EN → IT. The dictionary above uses some of them as
     selectors, so they go back to English before every pass. */
  const ARIA = {
    'Primary': 'Principale', 'Mobile': 'Menu telefono', 'Filter': 'Filtro',
    'Open menu': 'Apri menu', 'Close menu': 'Chiudi menu',
    'Nicoz — back to top': 'Nicoz — torna su',
    'Footer sitemap': 'Mappa del sito', 'Footer social': 'Social', 'Footer legal': 'Note legali',
    'Close preferences': 'Chiudi preferenze',
    'Products': 'Prodotti', 'Bundles': 'Pacchetti', 'Catalog categories': 'Categorie del catalogo',
    'Product selection': 'Scelta dei prodotti', 'Design ready?': 'Grafica pronta?',
    'Domain or hosting?': 'Dominio o hosting?', 'Budget range': 'Fascia di budget',
    'Preferred channel': 'Canale preferito',
    'Build your idea — start a project request': 'Realizza la tua idea — inizia una richiesta'
  };
  const ariaTo = (to) => document.querySelectorAll('[aria-label]').forEach(el => {
    const now = el.getAttribute('aria-label');
    const en = el.dataset.ariaEn || (ARIA[now] ? now : '');
    if (!en) return;
    /* a script changed the label since the last pass (menu button): keep the new one */
    const known = now === en || now === ARIA[en];
    const key = known ? en : Object.keys(ARIA).find(k => k === now || ARIA[k] === now);
    if (!key) return;
    el.dataset.ariaEn = key;
    el.setAttribute('aria-label', to === 'it' ? ARIA[key] : key);
  });

  /* eyebrow items that contain a <span class="blink-dot"> before the text */
  const HTML_TEXT = {
    catalogo: { '.c-hero .eyebrow':              [' Services &amp; pricing', ' Servizi e prezzi'] },
    build:    { '.wiz-head .eyebrow':            [' Build your idea', ' Realizza la tua idea'] }
  };

  /* ── engine ───────────────────────────────────────────── */
  const pick = (arr) => (lang === 'it' ? arr[1] : arr[0]);

  const applyOnce = () => {

    /* page type read lazily: body exists only once the DOM is parsed */
    const page = (document.body && document.body.dataset.page) || '';

    ariaTo('en');

    /* build the flat entry list for this page */
    const entries = {};
    Object.keys(CHROME).forEach(sel => {
      const e = CHROME[sel];
      if (sel === 'head > title') return; /* per-page, handled apart */
      if (e) entries[sel] = e;
    });
    Object.keys(PAGES[page] || {}).forEach(sel => {
      entries[sel] = PAGES[page][sel];
    });

    /* <title> */
    const titleEntry = (CHROME['head > title'] || {})[page];
    if (titleEntry && document.title) document.title = pick(titleEntry.t);

    function walk(map) {
      Object.keys(map).forEach(sel => {
        const entry = map[sel];
        if (!entry) return;
        document.querySelectorAll(sel).forEach(el => {
          if (entry.t) el.innerHTML = pick(entry.t);
          if (entry.ph !== undefined) el.setAttribute('placeholder', pick(entry.ph));
          if (entry.href !== undefined) el.setAttribute('href', pick(entry.href));
        });
      });
    }
    walk(entries);

    /* blink-dot eyebrows (non-animatable innerHTML) */
    const extra = HTML_TEXT[page];
    if (extra) {
      Object.keys(extra).forEach(sel => {
        const pair = extra[sel];
        document.querySelectorAll(sel).forEach(el => {
          el.innerHTML = '<span class="blink-dot"></span>' + pick(pair);
        });
      });
    }

    /* fab strings (no markup, injected late by fab.js) */
    document.querySelectorAll('.fab .fab-hint').forEach(el => {
      el.textContent = pick(['Build your idea', 'Realizza la tua idea']);
    });

    const desc = document.querySelector('meta[name="description"]');
    if (desc && DESC[page]) desc.content = pick(DESC[page]);

    ariaTo(lang);
    document.documentElement.lang = lang === 'it' ? 'it' : 'en';
  };

  /* ── language pill ────────────────────────────────────── */
  const syncPill = () => {
    document.querySelectorAll('.lang-switch [data-lang]').forEach(b =>
      b.classList.toggle('active', b.dataset.lang === lang));
  };

  const injectPill = () => {
    if (document.querySelector('.lang-switch')) { syncPill(); return; }

    const build = () => {
      const w = document.createElement('div');
      w.className = 'lang-switch';
      w.setAttribute('role', 'group');
      w.setAttribute('aria-label', 'Language / Lingua');
      w.innerHTML =
        '<button type="button" data-lang="en" aria-label="Switch to English">EN</button>' +
        '<button type="button" data-lang="it" aria-label="Passa all\u2019italiano">IT</button>';
      w.addEventListener('click', e => {
        const b = e.target.closest('[data-lang]');
        if (b && b.dataset.lang !== lang) window.NicozI18N.set(b.dataset.lang);
      });
      return w;
    };

    const navEnd = document.querySelector('.nav-end');
    if (navEnd) {
      const toggle = navEnd.querySelector('.nav-toggle');
      navEnd.insertBefore(build(), toggle || null);
    }
    const foot = document.querySelector('.nav-panel-foot');
    if (foot) foot.insertBefore(build(), foot.firstChild);
    syncPill();
  };

  /* ── public API ───────────────────────────────────────── */
  window.NicozI18N = {
    get lang() { return lang; },
    t: (en, it) => pick([en, it]),
    set(next) {
      if (next !== 'en' && next !== 'it') return;
      lang = next;
      try { localStorage.setItem(KEY, lang); } catch { /* private mode */ }
      applyOnce();
      syncPill();
      window.dispatchEvent(new CustomEvent('nicoz:lang', { detail: { lang } }));
    },
    reapply: applyOnce
  };

  const boot = () => { applyOnce(); injectPill(); };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

})();
