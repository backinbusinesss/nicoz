/* Negozio di profumi inventato: scheda, borsa, cassa. Nessun pagamento vero. */
export default (host, { t, on, fra, quieto, view }) => {
  if (!document.getElementById('f-negozio')) document.head.insertAdjacentHTML('beforeend', '<link id="f-negozio" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..600;1,6..96,400&display=swap">');
  const P = [['notte', 'Notte', 72, 'caldo', t('Amber, tobacco, vanilla', 'Ambra, tabacco, vaniglia'), t('For when everybody else has gone home.', 'Per quando gli altri sono già andati a casa.')], ['alba', 'Alba', 64, 'dolce', t('Rose, pear, white musk', 'Rosa, pera, muschio bianco'), t('The first light, on clean sheets.', 'La prima luce, sulle lenzuola pulite.')], ['mare', 'Mare', 64, 'fresco', t('Salt, bergamot, cedar', 'Sale, bergamotto, cedro'), t('Salt on the skin, all day.', 'Il sale sulla pelle, tutto il giorno.')], ['bosco', 'Bosco', 68, 'fresco', t('Pine, moss, wet earth', 'Pino, muschio, terra bagnata'), t('A walk after the rain.', 'Una camminata dopo la pioggia.')], ['luna', 'Luna', 78, 'dolce', t('Iris, almond, cotton', 'Iris, mandorla, cotone'), t('Quiet. It stays close to you.', 'Silenzioso. Ti resta vicino.')], ['brace', 'Brace', 74, 'caldo', t('Red pepper, leather, smoke', 'Pepe rosso, cuoio, fumo'), t('It walks in before you do.', 'Entra nella stanza prima di te.')]];
  const FAM = [['', t('All', 'Tutti')], ['fresco', t('Fresh', 'Freschi')], ['dolce', t('Soft', 'Morbidi')], ['caldo', t('Warm', 'Caldi')]], MIS = [[30, .7], [50, 1], [100, 1.6]], SOGLIA = 120;
  const borsa = new Map(); let mis = 50, aperto = null, passo = 0;
  const pz = (p, m) => Math.round(p[2] * MIS.find(x => x[0] === m)[1]), foto = k => `media/profumi/${k}.webp`;
  host.innerHTML = `
    <header><b>Notte</b><div class="fam" role="group" aria-label="${t('Kind', 'Tipo')}">${FAM.map((f, i) => `<button type="button" data-f="${f[0]}" aria-pressed="${!i}">${f[1]}</button>`).join('')}</div><button type="button" class="borsa">${t('Bag', 'Borsa')} <span>0</span></button></header>
    <h1>${t('Six bottles.<br>One is yours.', 'Sei bottiglie.<br>Una è la tua.')}</h1>
    <div class="scaffale">${P.map(p => `<button type="button" class="pro" data-p="${p[0]}" data-fam="${p[3]}"><img src="${foto(p[0])}" alt="" width="880" height="1100"><span><b>${p[1]}</b><i>€${p[2]}</i></span><small>${p[4]}</small></button>`).join('')}</div>
    <div class="scheda" role="dialog" aria-modal="true" aria-hidden="true" inert></div><div class="velo"></div>
    <aside class="cass" aria-label="${t('Bag', 'Borsa')}" aria-hidden="true" inert></aside>`;
  const $ = s => host.querySelector(s), $$ = s => [...host.querySelectorAll(s)], sch = $('.scheda'), cas = $('.cass');
  const fermo = () => host.classList.toggle('sopra', sch.classList.contains('si') || cas.classList.contains('si'));
  const mostra = (el, si) => { el.style.top = view.scrollTop + 'px'; el.classList.toggle('si', si); el.inert = !si; el.setAttribute('aria-hidden', !si); $('.velo').style.top = view.scrollTop + 'px'; fermo(); view.style.overflow = host.classList.contains('sopra') ? 'hidden' : ''; };
  const altezza = () => host.style.setProperty('--h', view.clientHeight + 'px'); altezza(); on(window, 'resize', altezza);
  const apri = k => {
    const p = P.find(x => x[0] === k); aperto = p; mis = 50;
    sch.setAttribute('aria-label', p[1]);
    sch.innerHTML = `<div class="gr"><img src="${foto(k)}" alt=""></div><div class="dt"><button type="button" class="via" aria-label="${t('Close', 'Chiudi')}">×</button><h2>${p[1]}</h2><p class="fr">${p[5]}</p><p>${p[4]}</p><div class="mis" role="group" aria-label="${t('Size', 'Formato')}">${MIS.map(m => `<button type="button" data-m="${m[0]}" aria-pressed="${m[0] === mis}">${m[0]} ml</button>`).join('')}</div><button type="button" class="met"><span>${t('Put it in the bag', 'Metti nella borsa')}</span><b>€${pz(p, mis)}</b></button></div>`;
    mostra(sch, true); sch.querySelector('.via').focus({ preventScroll: true });
    if (!quieto) { const g = sch.querySelector('.gr'), im = g.firstChild; g.addEventListener('pointermove', e => { const r = g.getBoundingClientRect(); im.style.transform = `scale(1.12) translate(${((e.clientX - r.left) / r.width - .5) * -5}%, ${((e.clientY - r.top) / r.height - .5) * -5}%)`; }); g.addEventListener('pointerleave', () => { im.style.transform = ''; }); }
  };
  const tot = () => [...borsa].reduce((s, [k, n]) => { const [a, m] = k.split('/'); return s + pz(P.find(p => p[0] === a), +m) * n; }, 0);
  const cassa = () => {
    const T = tot(), n = [...borsa.values()].reduce((a, b) => a + b, 0), sp = T >= SOGLIA || !T ? 0 : 6; $('.borsa span').textContent = n;
    const testa = `<div class="ct"><h2>${passo === 2 ? t('Done', 'Fatto') : t('Your bag', 'La tua borsa')}</h2><button type="button" class="via" aria-label="${t('Close', 'Chiudi')}">×</button></div>`;
    if (passo === 2) { cas.innerHTML = `${testa}<div class="fine"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36"/><path d="M24 41l11 11 21-23"/></svg><p><b>${t('Order', 'Ordine')} NT-${1000 + (Date.now() % 9000)}</b><br>${t('This is a demo: no order was placed and nothing was charged.', 'È una demo: nessun ordine vero e niente da pagare.')}</p></div><button type="button" class="met ric"><span>${t('Start again', 'Ricomincia')}</span></button>`; return; }
    if (!n) { cas.innerHTML = `${testa}<p class="vuota">${t('Nothing here yet. Open a bottle and choose the size.', 'Ancora niente. Apri una bottiglia e scegli il formato.')}</p>`; return; }
    cas.innerHTML = `${testa}<div class="sped"><p>${T >= SOGLIA ? t('Delivery is free', 'La consegna è gratis') : t(`€${SOGLIA - T} more for free delivery`, `Ancora €${SOGLIA - T} e la consegna è gratis`)}</p><i style="--k:${Math.min(1, T / SOGLIA)}"></i></div>
      <ul>${[...borsa].map(([k, q]) => { const [a, m] = k.split('/'), p = P.find(x => x[0] === a); return `<li><img src="${foto(a)}" alt=""><div><b>${p[1]}</b><small>${m} ml</small><div class="q"><button type="button" data-q="-1" data-k="${k}" aria-label="${t('One less', 'Uno in meno')}">−</button><span>${q}</span><button type="button" data-q="1" data-k="${k}" aria-label="${t('One more', 'Uno in più')}">+</button></div></div><i>€${pz(p, +m) * q}</i></li>`; }).join('')}</ul>
      <p class="tt"><span>${t('Delivery', 'Consegna')}</span><span>${sp ? '€' + sp : t('Free', 'Gratis')}</span></p><p class="tt g"><span>${t('Total', 'Totale')}</span><b>€${T + sp}</b></p><button type="button" class="met paga"><span>${passo ? t('One moment…', 'Un attimo…') : t('Place a test order', 'Fai un ordine di prova')}</span></button>`;
  };
  cassa();
  const filtra = b => { const f = b.dataset.f; $$('.fam button').forEach(x => x.setAttribute('aria-pressed', x === b)); const prima = new Map($$('.pro').filter(x => !x.hidden).map(x => [x, x.getBoundingClientRect()])); $$('.pro').forEach(x => { x.hidden = f && x.dataset.fam !== f; });
    if (!quieto) $$('.pro').forEach(x => { if (x.hidden) return; const a = prima.get(x), r = x.getBoundingClientRect(); x.animate(a ? [{ transform: `translate(${a.left - r.left}px,${a.top - r.top}px)` }, { transform: 'none' }] : [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' }); }); };
  const vola = () => { if (quieto) return; const im = sch.querySelector('.gr img'), a = im.getBoundingClientRect(), b = $('.borsa').getBoundingClientRect(), c = im.cloneNode(); Object.assign(c.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', objectFit: 'cover', borderRadius: '8px', zIndex: 9999, pointerEvents: 'none' }); document.body.append(c); c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.05)`, opacity: .4 }], { duration: 620, easing: 'cubic-bezier(.6,0,.3,1)' }).onfinish = () => { c.remove(); $('.borsa').animate([{ transform: 'none' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 300 }); }; };
  on(host, 'click', e => {
    const b = e.target.closest('button'); if (e.target.classList.contains('velo')) { mostra(sch, false); mostra(cas, false); return; } if (!b) return; const d = b.dataset;
    if ('f' in d) filtra(b);
    else if (d.p) apri(d.p);
    else if (d.m) { mis = +d.m; sch.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); sch.querySelector('.met b').textContent = '€' + pz(aperto, mis); sch.querySelector('.gr').style.setProperty('--z', { 30: .9, 50: 1, 100: 1.1 }[mis]); }
    else if (b.classList.contains('borsa')) { cassa(); mostra(cas, true); }
    else if (b.classList.contains('via')) { mostra(sch, false); mostra(cas, false); if (passo === 2) { passo = 0; cassa(); } }
    else if (b.classList.contains('ric')) { passo = 0; cassa(); mostra(cas, false); }
    else if (b.classList.contains('paga')) { if (passo) return; passo = 1; cassa(); fra(1100, () => { passo = 2; borsa.clear(); cassa(); }); }
    else if (d.q) { const n = borsa.get(d.k) + +d.q; n > 0 ? borsa.set(d.k, n) : borsa.delete(d.k); cassa(); }
    else if (b.classList.contains('met')) { const k = aperto[0] + '/' + mis; borsa.set(k, (borsa.get(k) || 0) + 1); passo = 0; vola(); mostra(sch, false); cassa(); fra(quieto ? 0 : 750, () => mostra(cas, true)); }
  });
  on(document, 'keydown', e => { if (e.key === 'Escape') { mostra(sch, false); mostra(cas, false); } });
  return () => { view.style.overflow = ''; };
};
