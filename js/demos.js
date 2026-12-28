/* Pagina delle demo: sceglie il servizio, carica solo la demo che serve e la spegne quando si cambia.
   Ogni demo sta in js/demo/<nome>.js ed esporta: default (host, ctx) => funzione di pulizia facoltativa. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const view = $('#d-view');
  if (!view) return;

  const lang = () => (window.NicozI18N ? window.NicozI18N.lang : 'en');
  const t = (en, it) => (lang() === 'it' ? it : en);
  const DEMO = {
    'one-page-landing':    ['landing', 'brisa.example',        'Scroll inside the window', 'Scorri dentro la finestra'],
    'static-website':      ['sito',    'forno28.example',      'Build a pizza, book a table', 'Componi una pizza, prenota un tavolo'],
    'custom-design':       ['design',  'foto-rossi.example',   'Drag the line', 'Trascina la linea'],
    'brand-kit':           ['marchio', 'brand.example',        'Type your own name', 'Scrivi il tuo nome'],
    'seo-speed':           ['seo',     'speed.example',        'Start the race', 'Fai partire la gara'],
    '3d-motion':           ['tredi',   'camera.example',       'Spin it, open it, change its finish', 'Girala, aprila, cambia finitura'],
    'cms-admin':           ['cms',     'forno28.example/admin','Change the menu, live', 'Cambia il menù dal vivo'],
    'ecommerce':           ['negozio', 'notte.example',        'Put a perfume in the bag', 'Metti un profumo in borsa'],
    'support-maintenance': ['guardia', 'status.example',       'Break something on purpose', 'Rompi qualcosa apposta']
  };

  let products = [], contact = { whatsapp: '393896609920' }, slug = null, spegni = null, giro = 0;
  const lista = () => products.filter(p => DEMO[p.slug]);
  const loc = p => (lang() === 'it' && p.it ? { ...p, ...p.it } : p);
  const dalLink = () => { const q = new URLSearchParams(location.search).get('product'); return DEMO[q] ? q : 'one-page-landing'; };

  async function mostra(nuovo, primo) {
    const p = products.find(x => x.slug === nuovo); if (!p) return;
    const mio = ++giro, L = loc(p), [file, url, en, it] = DEMO[nuovo];
    slug = nuovo;
    const mese = p.billing === 'monthly';
    $('#d-title').textContent = L.name;
    $('#d-sub').textContent = L.description || L.tagline || '';
    $('#d-price').innerHTML = `<b>$${p.price}</b> ${mese ? t('a month, cancel anytime', 'al mese, disdici quando vuoi') : `${t('one-time, delivery', 'una tantum, consegna in')} ${L.delivery}`}`;
    $('#d-url').textContent = url;
    $('#d-hint').textContent = t(en, it);
    document.title = `${L.name}: ${t('live demo', 'demo dal vivo')} | Nicoz`;
    const testo = t(`Hi Nicoz! I tried the ${L.name} demo and I want one ($${p.price}${mese ? '/month' : ''}).`, `Ciao Nicoz! Ho provato la demo di ${L.name} e ne voglio uno ($${p.price}${mese ? '/mese' : ''}).`);
    $('#d-order').href = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(testo)}`;
    $('#d-order-label').textContent = t('Order this', 'Ordina questo');
    $('#d-build').textContent = t('Request it', 'Richiedilo');
    $('#d-build').href = `build?product=${encodeURIComponent(nuovo)}`;
    $('#d-note').textContent = t('Invented brands and sample data. Yours is made for you.', 'Marchi inventati e dati di esempio. Il tuo si fa su misura.');
    $('#d-big').setAttribute('aria-label', t('Full screen', 'Schermo intero'));
    document.querySelectorAll('#d-switcher button').forEach(b => {
      const su = b.dataset.slug === nuovo; b.setAttribute('aria-pressed', su);
      if (su) b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.clientWidth / 2 + b.offsetWidth / 2, behavior: primo ? 'auto' : 'smooth' });
    });
    if (!primo) history.pushState({}, '', `${location.pathname.split('/').pop() || 'demo'}?product=${encodeURIComponent(nuovo)}`);

    if (spegni) spegni();
    const stop = new AbortController(); let pulisci = null;
    spegni = () => { stop.abort(); try { pulisci && pulisci(); } catch (e) { console.warn(e); } };
    view.scrollTop = 0;
    view.innerHTML = '<div class="d-carica" role="status"><i></i></div>';
    try {
      const m = await import(new URL(`js/demo/${file}.js`, document.baseURI).href);
      if (mio !== giro) return;
      const host = document.createElement('div');
      host.className = `demo dm-${file}`;
      view.replaceChildren(host);
      const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const ctx = {
        t, view, quieto, signal: stop.signal, it: lang() === 'it',
        on: (el, ev, fn, o = {}) => el.addEventListener(ev, fn, { ...o, signal: stop.signal }),
        ogni(fn) { let prima = performance.now(); const passo = ora => { if (stop.signal.aborted) return; const dt = Math.max(0, Math.min(.05, (ora - prima) / 1000)); prima = ora; if (vista && !document.hidden) fn(dt, ora / 1000); requestAnimationFrame(passo); }; requestAnimationFrame(passo); },
        fra(ms, fn) { const id = setTimeout(() => !stop.signal.aborted && fn(), ms); return () => clearTimeout(id); }
      };
      pulisci = await m.default(host, ctx) || null;
      if (mio !== giro && pulisci) pulisci();
    } catch (e) {
      if (mio !== giro) return;
      console.error('[nicoz] demo', e);
      view.innerHTML = `<div class="d-carica"><p>${t('This demo did not load. Reload the page to try again.', 'La demo non si è caricata. Ricarica la pagina per riprovare.')}</p></div>`;
    }
  }

  let vista = true;
  new IntersectionObserver(e => { vista = e[0].isIntersecting; }).observe(view);

  function elenco() {
    $('#d-switcher').innerHTML = lista().map(p => `<button type="button" data-slug="${p.slug}" aria-pressed="${p.slug === slug}">${loc(p).name}<span>$${p.price}</span></button>`).join('');
  }
  $('#d-switcher').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.slug !== slug) mostra(b.dataset.slug); });
  addEventListener('popstate', () => mostra(dalLink(), true));
  addEventListener('nicoz:lang', () => { if (slug) { elenco(); mostra(slug, true); } });

  /* schermo intero, anche dove il browser non lo permette (iPhone) */
  const frame = $('#d-frame');
  new ResizeObserver(() => view.style.setProperty('--vh', view.clientHeight + 'px')).observe(view);
  const grande = si => { frame.classList.toggle('grande', si); document.documentElement.classList.toggle('d-blocca', si); $('#d-big').setAttribute('aria-pressed', si); dispatchEvent(new Event('resize')); };
  $('#d-big').addEventListener('click', () => grande(!frame.classList.contains('grande')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && frame.classList.contains('grande')) grande(false); });

  fetch('products.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
    products = d.products || []; contact = d.contact || contact; slug = dalLink(); elenco(); mostra(slug, true);
  }).catch(e => { console.error('[nicoz] products.json', e); view.innerHTML = `<div class="d-carica"><p>${t('Reload the page to try again.', 'Ricarica la pagina per riprovare.')}</p></div>`; });
})();
