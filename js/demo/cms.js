/* Pannello di gestione: a sinistra si modifica, a destra il telefono cambia subito. */
export default (host, { t, on, fra, quieto }) => {
  let S = { titolo: t('Dough rests. You eat.', 'L’impasto riposa. Tu mangi.'), colore: '#0e5a3b', chiuso: false, piatti: [['Margherita', 7, true], ['Diavola', 9, true], ['Boscaiola', 9.5, true], ['Orto', 9, false], ['Marinara', 6, true]] };
  let online = JSON.stringify(S), storia = [], ordini = 0;
  const COL = ['#0e5a3b', '#a3150c', '#1d2a5b', '#111214', '#7a3b12'], eur = n => '€' + (+n).toFixed(2).replace('.', t('.', ','));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  host.innerHTML = `
    <div class="gest"><header><b>Forno 28</b><span class="stato" role="status"></span><button type="button" class="ind">${t('Undo', 'Annulla')}</button><button type="button" class="pub">${t('Publish', 'Pubblica')}</button></header>
      <label class="tit">${t('Big headline', 'Titolo grande')}<input maxlength="44"></label>
      <div class="riga"><div><p>${t('Colour', 'Colore')}</p><div class="col">${COL.map(c => `<button type="button" data-c="${c}" style="background:${c}" aria-label="${t('Colour', 'Colore')} ${c}"></button>`).join('')}</div></div>
      <button type="button" class="sw chi" role="switch"><i></i>${t('Closed for holidays', 'Chiuso per ferie')}</button></div>
      <p class="et">${t('Menu, drag to change the order', 'Menù, trascina per cambiare l’ordine')}</p><ul></ul><button type="button" class="agg">${t('Add a dish', 'Aggiungi un piatto')}</button></div>
    <div class="ante"><div class="tel"><div class="sc"></div></div><p></p></div>`;
  const $ = s => host.querySelector(s), ul = $('ul');
  const salva = () => { storia.push(JSON.stringify(S)); if (storia.length > 40) storia.shift(); };
  const telefono = tocco => {
    const ora = !S.chiuso;
    $('.sc').innerHTML = `<div class="cap" style="background:${S.colore}"><b>Forno 28</b><h3>${esc(S.titolo) || ' '}</h3>${ora ? `<span>${t('Open until 23:00', 'Aperto fino alle 23:00')}</span>` : `<span class="fer">${t('On holiday, back soon', 'In ferie, torniamo presto')}</span>`}</div><div class="men">${S.piatti.map((p, i) => `<p data-r="${i}" class="${p[2] ? '' : 'fin'}"><b>${esc(p[0]) || '—'}</b><span>${p[2] ? eur(p[1]) : t('Sold out', 'Finita')}</span></p>`).join('')}</div>`;
    if (tocco !== undefined && !quieto) { const el = tocco === 'cap' ? $('.cap') : $(`[data-r="${tocco}"]`); el?.animate([{ outlineColor: S.colore, outlineOffset: '0px' }, { outlineColor: 'transparent', outlineOffset: '6px' }], { duration: 900, easing: 'ease-out' }); }
    const diverso = JSON.stringify(S) !== online; $('.stato').textContent = diverso ? t('Changes not published', 'Modifiche da pubblicare') : t('Everything is online', 'È tutto online'); $('.stato').classList.toggle('da', diverso);
    $('.pub').disabled = !diverso; $('.ind').disabled = !storia.length; $('.ante > p').textContent = diverso ? t('Preview', 'Anteprima') : t('This is what customers see', 'Questo è ciò che vedono i clienti');
    host.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.colore)); $('.chi').setAttribute('aria-checked', S.chiuso);
  };
  const lista = () => { $('.tit input').value = S.titolo; ul.innerHTML = S.piatti.map((p, i) => `<li data-i="${i}"><button type="button" class="pr" aria-label="${t('Move', 'Sposta')} ${esc(p[0])}, ${t('use the arrow keys', 'usa le frecce')}"><svg viewBox="0 0 12 18" fill="currentColor"><circle cx="3" cy="3" r="1.600"/><circle cx="9" cy="3" r="1.600"/><circle cx="3" cy="9" r="1.600"/><circle cx="9" cy="9" r="1.600"/><circle cx="3" cy="15" r="1.600"/><circle cx="9" cy="15" r="1.600"/></svg></button><input data-k="0" maxlength="22" value="${esc(p[0])}" aria-label="${t('Dish', 'Piatto')}"><input data-k="1" type="number" min="0" max="99" step="0.5" value="${p[1]}" aria-label="${t('Price', 'Prezzo')}"><button type="button" class="sw" role="switch" aria-checked="${p[2]}" aria-label="${t('Available', 'Disponibile')}"><i></i></button></li>`).join(''); };
  lista(); telefono();
  let inizio = null;
  on(host, 'focusin', e => { if (e.target.matches('input')) inizio = JSON.stringify(S); });
  on(host, 'input', e => { const li = e.target.closest('li'); if (inizio) { storia.push(inizio); inizio = null; } if (li) { const k = +e.target.dataset.k; S.piatti[li.dataset.i][k] = k ? Math.max(0, +e.target.value || 0) : e.target.value; telefono(li.dataset.i); } else { S.titolo = e.target.value; telefono('cap'); } });
  on(host, 'click', e => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('pr')) return; const li = b.closest('li');
    if (b.dataset.c) { salva(); S.colore = b.dataset.c; telefono('cap'); }
    else if (b.classList.contains('chi')) { salva(); S.chiuso = !S.chiuso; telefono('cap'); }
    else if (li) { salva(); const p = S.piatti[li.dataset.i]; p[2] = !p[2]; b.setAttribute('aria-checked', p[2]); telefono(li.dataset.i); }
    else if (b.classList.contains('agg')) { if (S.piatti.length > 7) return; salva(); S.piatti.push([t('New dish', 'Nuovo piatto'), 8, true]); lista(); telefono(S.piatti.length - 1); const n = ul.lastElementChild.querySelector('input'); n.focus({ preventScroll: true }); n.select(); }
    else if (b.classList.contains('ind')) { S = JSON.parse(storia.pop()); lista(); telefono(); }
    else if (b.classList.contains('pub')) { b.disabled = true; $('.stato').textContent = t('Publishing…', 'Pubblico…'); host.classList.add('invio'); fra(850, () => { host.classList.remove('invio'); online = JSON.stringify(S); telefono(); if (!quieto) $('.tel').animate([{ transform: 'none' }, { transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }); }
  });
  /* trascina per riordinare */
  const sposta = (da, a) => { if (a < 0 || a >= S.piatti.length || a === da) return da; const [x] = S.piatti.splice(da, 1); S.piatti.splice(a, 0, x); return a; };
  on(ul, 'pointerdown', e => { const m = e.target.closest('.pr'); if (!m) return; e.preventDefault(); const li = m.closest('li'), alt = li.offsetHeight + 6; let da = +li.dataset.i, y0 = e.clientY, salvato = false; m.setPointerCapture(e.pointerId); li.classList.add('su');
    const muovi = q => { let d = q.clientY - y0; const passi = Math.round(d / alt), a = Math.max(0, Math.min(S.piatti.length - 1, da + passi)); if (a !== da) { if (!salvato) { salva(); salvato = true; } const altro = [...ul.children], giu = a > da; sposta(da, a); giu ? altro[a].after(li) : altro[a].before(li); y0 += (a - da) * alt; da = a; [...ul.children].forEach((x, i) => { x.dataset.i = i; }); telefono(a); d = q.clientY - y0; } li.style.transform = `translateY(${d}px)`; };
    const fine = () => { m.removeEventListener('pointermove', muovi); li.style.transform = ''; li.classList.remove('su'); }; m.addEventListener('pointermove', muovi); m.addEventListener('pointerup', fine, { once: true }); m.addEventListener('pointercancel', fine, { once: true }); });
  on(ul, 'keydown', e => { const m = e.target.closest('.pr'), d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!m || !d) return; e.preventDefault(); const da = +m.closest('li').dataset.i; if (da + d < 0 || da + d >= S.piatti.length) return; salva(); const a = sposta(da, da + d); lista(); telefono(a); ul.children[a].querySelector('.pr').focus(); });
};
