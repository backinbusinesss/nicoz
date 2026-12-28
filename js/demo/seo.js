/* Gara di velocità: la stessa pagina prima e dopo le correzioni. I tempi sono una simulazione con valori tipici. */
export default (host, { t, on, ogni, quieto }) => {
  const FIX = [['foto', t('Smaller images', 'Immagini più leggere'), 2.6, 24], ['cache', t('Saved copies', 'Copie già pronte'), 1.1, 12], ['codice', t('Unused code out', 'Via il codice inutile'), 1.3, 14], ['server', t('Faster server', 'Server più veloce'), .9, 9], ['testi', t('Titles and descriptions', 'Titoli e descrizioni'), 0, 9]];
  const LENTO = 7.2, su = new Set(['foto', 'cache', 'codice']);
  const tel = c => `<div class="tel ${c}"><div class="sc"><i class="barra"></i><div class="p1"></div><div class="p2"><img src="media/profumi/mare.webp" alt=""></div><div class="p3"><b>Mare</b><span>€64</span></div><div class="p4"></div><div class="p5">${t('Buy', 'Compra')}</div><div class="gira"></div></div><p><b></b><span>${c === 'pr' ? t('Before', 'Prima') : t('After', 'Dopo')}</span></p></div>`;
  host.innerHTML = `
    <section class="gara"><div class="comandi"><h2>${t('Who opens first?', 'Chi si apre prima?')}</h2>
      <div class="fix" role="group" aria-label="${t('Fixes', 'Correzioni')}">${FIX.map(f => `<button type="button" role="switch" data-f="${f[0]}" aria-checked="${su.has(f[0])}"><i></i>${f[1]}</button>`).join('')}</div>
      <button type="button" class="via">${t('Start the race', 'Via')}</button>
      <div class="voto"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="arco" cx="60" cy="60" r="52" pathLength="100"/></svg><b></b><p></p></div></div>
      <div class="pista">${tel('pr')}${tel('do')}</div></section>
    <section class="google"><div><h2>${t('How you look on Google', 'Come ti vedono su Google')}</h2>
      <label>${t('Title', 'Titolo')}<input name="ti" value="${t('Mare perfume 50 ml, free delivery', 'Profumo Mare 50 ml, consegna gratis')}"><span></span></label>
      <label>${t('Description', 'Descrizione')}<textarea name="de" rows="3">${t('Salt, bergamot and cedar wood. Try it at home for 14 days, and send it back if it is not yours.', 'Sale, bergamotto e legno di cedro. Provalo a casa per 14 giorni e rimandalo se non fa per te.')}</textarea><span></span></label></div>
      <div class="ris"><p class="u"><i>N</i><span>Notte<br><small>notte.example › mare</small></span></p><h3></h3><p class="d"></p></div></section>
    <p class="nota">${t('Simulation with typical times. On your site I measure the real ones, before and after.', 'Simulazione con tempi tipici. Sul tuo sito misuro quelli veri, prima e dopo.')}</p>`;
  const $ = s => host.querySelector(s), pr = $('.pr'), dopo = $('.do');
  const tempo = () => LENTO - FIX.filter(f => su.has(f[0])).reduce((s, f) => s + f[2], 0), voto = () => 31 + FIX.filter(f => su.has(f[0])).reduce((s, f) => s + f[3], 0);
  let v = 31, corsa = null; const sec = n => n.toFixed(1).replace('.', t('.', ',')) + ' s';
  const stato = (el, k) => { [.12, .34, .52, .7, .86, 1].forEach((q, i) => el.classList.toggle('a' + i, k >= q)); el.style.setProperty('--k', Math.min(1, k)); };
  const parti = () => { corsa = 0; [pr, dopo].forEach(x => { stato(x, 0); x.classList.remove('primo'); }); $('.via').disabled = true; };
  const chiudi = () => { stato(pr, 1); stato(dopo, 1); pr.querySelector(':scope > p b').textContent = sec(LENTO); dopo.querySelector(':scope > p b').textContent = sec(tempo()); };
  chiudi();
  ogni(dt => {
    v += (voto() - v) * Math.min(1, dt * 5); const n = Math.round(v); $('.voto b').textContent = n; $('.arco').style.strokeDasharray = `${v} 100`; $('.voto').dataset.l = n < 50 ? 'r' : n < 90 ? 'g' : 'v'; $('.voto p').textContent = n < 50 ? t('Slow: people leave', 'Lento: la gente se ne va') : n < 90 ? t('Better, not there yet', 'Meglio, ma non basta') : t('Fast', 'Veloce');
    if (corsa === null) return; corsa += dt;
    for (const [el, T] of [[pr, LENTO], [dopo, tempo()]]) { stato(el, corsa / T); el.querySelector(':scope > p b').textContent = sec(Math.min(corsa, T)); if (corsa >= T && el === dopo && T < LENTO) el.classList.add('primo'); }
    if (corsa > LENTO) { corsa = null; $('.via').disabled = false; $('.via').textContent = t('Race again', 'Ancora'); }
  });
  on($('.via'), 'click', () => (quieto ? chiudi() : parti()));
  on($('.fix'), 'click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.f; su.has(k) ? su.delete(k) : su.add(k); b.setAttribute('aria-checked', su.has(k)); if (corsa === null) chiudi(); });
  const ti = $('[name=ti]'), de = $('[name=de]');
  const scrivi = () => { for (const [el, a, b] of [[ti, 25, 60], [de, 70, 155]]) { const n = el.value.length, s = el.nextElementSibling; s.textContent = n > b ? t(`${n - b} characters too long, Google cuts it`, `${n - b} caratteri di troppo, Google lo taglia`) : n < a ? t('A bit short', 'Un po’ corto') : t('Good length', 'Lunghezza giusta'); s.className = n > b || n < a ? 'no' : 'si'; }
    const taglia = (s, n) => (s.length > n ? s.slice(0, n).trimEnd() + ' …' : s); $('.ris h3').textContent = taglia(ti.value, 60) || ' '; $('.ris .d').textContent = taglia(de.value, 155); };
  on(host, 'input', scrivi); scrivi();
  if (!quieto) parti();
};
