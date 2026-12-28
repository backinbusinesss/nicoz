/* Assistenza: si rompe qualcosa apposta e si guarda come viene sistemato. Tutto simulato. */
export default (host, { t, on, ogni, quieto }) => {
  const NODI = [['visite', t('Visitors', 'Visitatori'), 70, 150], ['scudo', t('Shield', 'Scudo'), 230, 150], ['sito', t('Website', 'Sito'), 400, 80], ['riserva', t('Spare site', 'Sito di riserva'), 400, 225], ['dati', t('Database', 'Dati'), 570, 150], ['copie', t('Backups', 'Copie'), 710, 150]];
  const VIE = [['visite', 'scudo'], ['scudo', 'sito'], ['scudo', 'riserva'], ['sito', 'dati'], ['riserva', 'dati'], ['dati', 'copie']];
  const GUASTI = {
    giu: [t('Knock the site over', 'Butta giù il sito'), 'sito', 620, [[1.2, t('The site stopped answering. Alarm on.', 'Il sito non risponde più. Parte l’allarme.')], [3, t('Visitors moved to the spare site. Nobody sees an error.', 'Visitatori spostati sul sito di riserva. Nessuno vede errori.'), 'devia'], [6, t('I restart the main site and check why it fell.', 'Riavvio il sito principale e controllo perché è caduto.')], [8.5, t('Back to normal. You get a short report.', 'Tutto come prima. Ti arriva un breve resoconto.'), 'fine']]],
    folla: [t('Send a crowd', 'Manda una folla'), 'scudo', 480, [[1, t('Forty times the usual visitors, all at once.', 'Quaranta volte i visitatori di sempre, tutti insieme.')], [2.8, t('The shield lets people in and keeps bots out.', 'Lo scudo fa entrare le persone e lascia fuori i bot.'), 'filtra'], [5, t('The spare site shares the load.', 'Il sito di riserva divide il lavoro.'), 'devia'], [8, t('The crowd is gone. No slowdown left.', 'La folla è passata. Nessun rallentamento.'), 'fine']]],
    dati: [t('Delete the orders', 'Cancella gli ordini'), 'dati', 540, [[1, t('Someone deleted the orders by mistake.', 'Qualcuno ha cancellato gli ordini per sbaglio.')], [3, t('Last backup found: 12 minutes old.', 'Trovata l’ultima copia: ha 12 minuti.'), 'copia'], [6, t('Orders restored and checked one by one.', 'Ordini rimessi al loro posto e controllati uno a uno.')], [8, t('Done. Now only you can delete orders.', 'Fatto. Ora solo tu puoi cancellare gli ordini.'), 'fine']]]
  };
  const pos = Object.fromEntries(NODI.map(n => [n[0], n]));
  host.innerHTML = `
    <div class="testa"><p class="tutto" role="status"></p><div class="tasti">${Object.entries(GUASTI).map(([k, g]) => `<button type="button" data-g="${k}">${g[0]}</button>`).join('')}</div></div>
    <div class="corpo"><svg viewBox="0 0 780 300" role="img" aria-label="${t('Map of the service', 'Mappa del servizio')}"><g class="vie">${VIE.map(v => { const a = pos[v[0]], b = pos[v[1]]; return `<path id="v-${v[0]}-${v[1]}" d="M${a[2]} ${a[3]}C${(a[2] + b[2]) / 2} ${a[3]} ${(a[2] + b[2]) / 2} ${b[3]} ${b[2]} ${b[3]}"/>`; }).join('')}</g><g class="punti"></g>${NODI.map(n => `<g class="nodo" data-n="${n[0]}" transform="translate(${n[2]} ${n[3]})"><circle class="al" r="34"/><circle r="26"/><circle class="cu" r="7"/><text y="50">${n[1]}</text></g>`).join('')}</svg>
      <div class="graf"><p><span>${t('Time to open a page', 'Tempo per aprire una pagina')}</span><b></b></p><canvas></canvas></div>
      <ol class="diario" aria-live="polite"></ol></div>
    <p class="nota">${t('A simulation, sped up. A real repair takes longer, but the steps are these.', 'Una simulazione, accelerata. Una riparazione vera dura di più, ma i passi sono questi.')}</p>`;
  const $ = s => host.querySelector(s), nodo = k => $(`[data-n="${k}"]`), cv = $('canvas'), c = cv.getContext('2d');
  const via = v => $(`#v-${v[0]}-${v[1]}`), PUNTI = Array.from({ length: 46 }, (_, i) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); e.setAttribute('r', 3); $('.punti').append(e); return { e, k: i / 46 * 4, giu: false }; });
  const LUN = new Map(VIE.map(v => { const p = via(v); return [v.join(), [p, p.getTotalLength()]]; }));
  let G = null, tG = 0, passo = 0, ms = 180, meta = 180, devia = false, filtra = false, folla = 0, primo = true; const storia = Array(140).fill(180);
  const scrivi = (tx, cl) => { const li = document.createElement('li'); li.className = cl || ''; li.innerHTML = `<time>${new Date().toLocaleTimeString(t('en-GB', 'it-IT'), { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</time><p></p>`; li.lastChild.textContent = tx; $('.diario').prepend(li); while ($('.diario').children.length > 6) $('.diario').lastChild.remove(); };
  const stato = (tx, cl) => { $('.tutto').textContent = tx; $('.tutto').className = 'tutto ' + cl; };
  stato(t('Everything works', 'Funziona tutto'), 'ok'); scrivi(t('Night check done, nothing to report.', 'Controllo della notte fatto, tutto a posto.'), 'ok');
  const rompi = k => { G = GUASTI[k]; tG = passo = 0; folla = k === 'folla' ? 1 : 0; nodo(G[1]).classList.add('ko'); meta = G[2]; stato(t('Something is wrong', 'Qualcosa non va'), 'ko'); host.querySelectorAll('[data-g]').forEach(b => { b.disabled = true; }); };
  on(host, 'click', e => { const b = e.target.closest('[data-g]'); if (b && !G) { primo = false; rompi(b.dataset.g); } });
  const misura = () => { const d = Math.min(2, devicePixelRatio); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; }; const ro = new ResizeObserver(misura); ro.observe(cv);
  let acc = 0;
  ogni((dt, ora) => {
    if (G) { tG += dt; const p = G[3][passo]; if (p && tG > p[0]) { passo++; const f = p[2]; scrivi(p[1], f === 'fine' ? 'ok' : passo === 1 ? 'ko' : ''); if (passo === 1) stato(t('Alarm, I am on it', 'Allarme, ci sto lavorando'), 'ko'); else if (f !== 'fine') stato(t('Repairing', 'Sto riparando'), 'at'); if (f === 'devia') { devia = true; meta = 230; } if (f === 'filtra') { filtra = true; meta = 300; } if (f === 'copia') { nodo('copie').classList.add('at'); meta = 320; } if (f === 'fine') { devia = filtra = false; folla = 0; meta = 180; host.querySelectorAll('.nodo').forEach(n => n.classList.remove('ko', 'at')); stato(t('Everything works', 'Funziona tutto'), 'ok'); G = null; host.querySelectorAll('[data-g]').forEach(b => { b.disabled = false; }); } } }
    const cade = nodo('sito').classList.contains('ko');
    for (const p of PUNTI) {
      p.k += dt * (folla ? 1.25 : .55); if (p.k >= 4) { p.k %= 4; p.ris = devia && (cade || Math.random() < .5); p.bot = folla && Math.random() < .5; }
      const s = Math.floor(p.k), rotta = [['visite', 'scudo'], ['scudo', p.ris ? 'riserva' : 'sito'], [p.ris ? 'riserva' : 'sito', 'dati'], ['dati', 'copie']][s]; const [el, l] = LUN.get(rotta.join()), q = el.getPointAtLength((p.k - s) * l);
      const nas = (cade && !p.ris && s === 1 && p.k - s > .85) || (cade && !p.ris && s > 1) || (filtra && p.bot && s > 0) || (s === 3 && !quieto && p.k % 1 > .5 && (p.k * 97 | 0) % 2);
      p.e.setAttribute('cx', q.x); p.e.setAttribute('cy', q.y); p.e.style.opacity = nas ? 0 : .9; p.e.classList.toggle('bot', !!p.bot);
    }
    acc += dt; if (acc > .06) { acc = 0; ms += (meta + (Math.random() - .5) * meta * .12 - ms) * .16; storia.push(ms); storia.shift(); $('.graf b').textContent = Math.round(ms) + ' ms'; const w = cv.width, h = cv.height, y = v => h - (v / 720) * h * .92 - 3; c.clearRect(0, 0, w, h); c.beginPath(); storia.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](i / 139 * w, y(v))); c.lineWidth = 2 * (w / Math.max(1, cv.clientWidth)); c.strokeStyle = ms > 380 ? '#ff6b5e' : '#d5e3ee'; c.stroke(); c.lineTo(w, h); c.lineTo(0, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ms > 380 ? 'rgba(255,107,94,.35)' : 'rgba(196,211,223,.26)'); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fill(); }
    if (primo && !quieto && ora && !G) { primo = false; setTimeout(() => host.isConnected && !G && rompi('giu'), 2200); }
  });
  return () => ro.disconnect();
};
