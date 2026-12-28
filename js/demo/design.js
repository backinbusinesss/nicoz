/* Prima e dopo: lo stesso negozio, vecchio e rifatto, con tre direzioni di stile. */
export default (host, { t, on, quieto }) => {
  const STILI = [['scuro', t('Dark', 'Scuro')], ['chiaro', t('Light', 'Chiaro')], ['deciso', t('Bold', 'Deciso')]];
  const NOTE = [[t('One message, not six', 'Un messaggio, non sei'), t('The old page shouted six things at once. Now the first line says what they do.', 'La vecchia pagina urlava sei cose insieme. Ora la prima riga dice cosa fanno.')], [t('The product is the star', 'Il prodotto è il protagonista'), t('The camera takes half the page. It used to be a stamp in a corner.', 'La macchina occupa mezza pagina. Prima era un francobollo in un angolo.')], [t('A button you can find', 'Un pulsante che si trova'), t('One clear action, big enough for a thumb.', 'Una sola azione, chiara e grande quanto un pollice.')]];
  host.innerHTML = `
    <div class="confronto" style="--x:22%">
      <div class="dopo" data-s="scuro"><header><b>Foto Rossi</b><span>${t('Repairs', 'Riparazioni')}</span><span>${t('Shop', 'Negozio')}</span><span>${t('Visit', 'Vieni')}</span></header>
        <div class="testo"><h2>${t('Your old camera still works. We prove it.', 'La tua vecchia macchina funziona ancora. Te lo dimostriamo.')}</h2><p>${t('Film camera repairs, with a price before we start.', 'Ripariamo macchine a pellicola, con il prezzo prima di iniziare.')}</p><button type="button" tabindex="-1">${t('Ask for a quote', 'Chiedi un preventivo')}</button></div>
        <img src="media/camera/ferma.webp" alt="" /></div>
      <div class="prima" aria-hidden="true"><div class="vecchio">
        <h1>*** ${t('WELCOME TO FOTO ROSSI', 'BENVENUTI DA FOTO ROSSI')} ***</h1><marquee scrollamount="${quieto ? 0 : 4}">${t('NEW!!! Film development in 1 hour!!! NEW!!!', 'NOVITÀ!!! Sviluppo rullini in 1 ora!!! NOVITÀ!!!')}</marquee>
        <table><tr><td class="m">HOME<br>${t('ABOUT US', 'CHI SIAMO')}<br>${t('OFFERS', 'OFFERTE')}<br>LINKS<br>GUESTBOOK</td><td><img src="media/camera/ferma.webp" alt=""><p>${t('Our shop offers camera sales, repairs, frames, photo printing, passport photos and much more at the best prices.', 'Il nostro negozio offre vendita, riparazione, cornici, stampa foto, fototessere e molto altro ai migliori prezzi.')}</p><a>${t('CLICK HERE', 'CLICCA QUI')}</a> <a>${t('Offers of the month', 'Offerte del mese')}</a></td></tr></table>
        <p class="cont">${t('Visitors', 'Visitatori')}: <b>0 0 4 1 7 2</b></p><p>${t('Best viewed at 800x600', 'Ottimizzato per 800x600')}</p></div></div>
      <div class="linea"><input type="range" min="0" max="100" value="22" aria-label="${t('Compare before and after', 'Confronta prima e dopo')}" /><i aria-hidden="true"></i></div>
      <span class="et a">${t('Before', 'Prima')}</span><span class="et b">${t('After', 'Dopo')}</span>
    </div>
    <div class="sotto"><div class="stili" role="group" aria-label="${t('Style', 'Stile')}">${STILI.map((s, i) => `<button type="button" data-s="${s[0]}" aria-pressed="${!i}">${s[1]}</button>`).join('')}</div>
      <ol>${NOTE.map((n, i) => `<li><b>${n[0]}</b><p>${n[1]}</p></li>`).join('')}</ol></div>`;
  const c = host.querySelector('.confronto'), r = host.querySelector('input'), d = host.querySelector('.dopo');
  const base = c.clientWidth < 720 ? 11 : 22; r.value = base; c.style.setProperty('--x', base + '%');
  let toccato = false;
  on(r, 'input', () => { toccato = true; c.style.setProperty('--x', r.value + '%'); });
  on(r, 'pointerdown', () => { toccato = true; });
  if (!quieto) { const t0 = performance.now(); const intro = o => { const k = (o - t0) / 2600; if (toccato || k > 1 || !host.isConnected) return; const x = base + (92 - base) * Math.sin(k * Math.PI) ** 2 * (1 - k * .4); r.value = x; c.style.setProperty('--x', x + '%'); requestAnimationFrame(intro); }; requestAnimationFrame(intro); }
  host.querySelectorAll('[data-s]').forEach(b => b.tagName === 'BUTTON' && on(b, 'click', () => {
    host.querySelectorAll('.stili button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const cambia = () => { d.dataset.s = b.dataset.s; };
    if (quieto) return cambia();
    d.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 260, easing: 'ease-in' }).onfinish = () => { cambia(); d.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }); };
    if (+r.value > 60) { r.value = base; c.style.setProperty('--x', base + '%'); }
  }));
};
