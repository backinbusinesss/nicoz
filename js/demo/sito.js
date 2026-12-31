/* Sito di una pizzeria inventata: menù, pizza da comporre, prenotazione con la pianta della sala. */
const caso = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) ^ Math.imul(s ^ s >>> 13, 3266489917), ((s ^= s >>> 16) >>> 0) / 4294967296);
/* la pizza è fotografata a strati (Blender, vista dall'alto): base e un PNG trasparente per condimento, con le sue ombre */
const PZ = 'img/demo/pizza/';
export default (host, { t, view, on, fra, quieto }) => {
  /* in ordine di strato: prima quello che sta sotto */
  const ING = [['mozzarella', t('Fior di latte', 'Fior di latte'), 1.5], ['pomodorini', t('Cherry tomatoes', 'Pomodorini'), 1], ['cipolla', t('Red onion', 'Cipolla rossa'), .5], ['peperoni', t('Roast peppers', 'Peperoni'), 1.5], ['funghi', t('Mushrooms', 'Funghi'), 1.5], ['olive', t('Black olives', 'Olive nere'), 1], ['salame', t('Spicy salami', 'Salame piccante'), 2], ['acciughe', t('Anchovies', 'Acciughe'), 2], ['peperoncino', t('Fresh chilli', 'Peperoncino'), .5], ['prosciutto', t('Parma ham', 'Prosciutto crudo'), 3], ['rucola', t('Rocket', 'Rucola'), 1], ['basilico', t('Basil', 'Basilico'), .5]];
  const MENU = [['Marinara', t('Tomato, garlic, oregano', 'Pomodoro, aglio, origano'), 6, []], ['Margherita', t('Tomato, mozzarella, basil', 'Pomodoro, mozzarella, basilico'), 7, ['mozzarella', 'basilico']], ['Diavola', t('Mozzarella, spicy salami, chilli', 'Mozzarella, salame piccante, peperoncino'), 9, ['mozzarella', 'salame', 'peperoncino']], ['Boscaiola', t('Mozzarella, mushrooms, olives', 'Mozzarella, funghi, olive'), 9.5, ['mozzarella', 'funghi', 'olive']], ['Ortolana', t('Mozzarella, cherry tomatoes, peppers, red onion', 'Mozzarella, pomodorini, peperoni, cipolla rossa'), 9.5, ['mozzarella', 'pomodorini', 'peperoni', 'cipolla']], ['Napoli', t('Mozzarella, anchovies, oregano', 'Mozzarella, acciughe, origano'), 8.5, ['mozzarella', 'acciughe']], ['Crudo e rucola', t('Mozzarella, Parma ham, rocket', 'Mozzarella, prosciutto crudo, rucola'), 11, ['mozzarella', 'prosciutto', 'rucola']]];
  const eur = n => '€' + n.toFixed(2).replace('.', t('.', ','));
  const adesso = new Date(), h = adesso.getHours(), aperto = h >= 18 && h < 23;
  const TAVOLI = [[70, 70, 2], [165, 70, 2], [260, 70, 4], [375, 70, 4], [70, 190, 4], [185, 190, 6], [320, 190, 2], [405, 190, 2], [90, 305, 2], [220, 305, 4], [365, 305, 6]];
  host.innerHTML = `
    <nav><b>Forno 28</b><div>${[['menu', t('Menu', 'Menù')], ['crea', t('Make yours', 'Crea la tua')], ['tavolo', t('Book', 'Prenota')]].map(x => `<button type="button" data-v="${x[0]}">${x[1]}</button>`).join('')}</div></nav>
    <section class="apre"><video src="video/forno.mp4" poster="video/forno.webp" muted playsinline ${quieto ? '' : 'autoplay'}></video>
      <div><h1>${t('Dough rests.<br>You eat.', 'L’impasto riposa.<br>Tu mangi.')}</h1><p>${t('Pizza from a wood oven, after 28 hours of rising.', 'Pizza nel forno a legna, dopo 28 ore di lievitazione.')}</p>
      <p class="ora ${aperto ? 'si' : ''}">${aperto ? t('Open now, until 23:00', 'Aperto adesso, fino alle 23:00') : t('Opens at 18:00', 'Apre alle 18:00')}</p>
      <button type="button" class="tasto" data-v="tavolo">${t('Book a table', 'Prenota un tavolo')}</button></div></section>
    <section id="s-menu"><h2>${t('The menu', 'Il menù')}</h2><ul class="lista">${MENU.map((m, i) => `<li><button type="button" data-m="${i}"><b>${m[0]}</b><span>${m[1]}</span><i>${eur(m[2])}</i></button></li>`).join('')}</ul></section>
    <section id="s-crea"><div class="tavola"><div class="pz" role="img" aria-label="${t('Your pizza', 'La tua pizza')}"><img class="base" src="${PZ}base.webp" width="1200" height="1200" alt="" decoding="async">${ING.map(x => `<img data-k="${x[0]}" src="${PZ}${x[0]}.webp" width="1200" height="1200" alt="" decoding="async">`).join('')}</div></div>
      <div><h2>${t('Make yours', 'Crea la tua')}</h2><p class="nome"></p><div class="ing">${ING.map(x => `<button type="button" data-i="${x[0]}" aria-pressed="false"><img src="${PZ}i-${x[0]}.webp" width="96" height="96" alt="" aria-hidden="true">${x[1]}</button>`).join('')}</div>
      <p class="conto"><span>${t('Your pizza', 'La tua pizza')}</span><b></b></p></div></section>
    <section id="s-tavolo"><h2>${t('Pick your table', 'Scegli il tavolo')}</h2>
      <div class="scelte"><div role="group" aria-label="${t('Day', 'Giorno')}" class="giorni">${Array.from({ length: 5 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return `<button type="button" data-g="${i}" aria-pressed="${!i}">${i ? d.toLocaleDateString(t('en-GB', 'it-IT'), { weekday: 'short', day: 'numeric' }) : t('Today', 'Oggi')}</button>`; }).join('')}</div>
      <div role="group" aria-label="${t('Time', 'Ora')}" class="ore">${['19:00', '20:00', '21:00', '22:00'].map((o, i) => `<button type="button" data-o="${o}" aria-pressed="${i === 1}">${o}</button>`).join('')}</div>
      <div class="persone"><button type="button" data-p="-1" aria-label="${t('Fewer people', 'Meno persone')}">−</button><span></span><button type="button" data-p="1" aria-label="${t('More people', 'Più persone')}">+</button></div></div>
      <svg class="sala" viewBox="0 0 470 370"><rect x="6" y="6" width="458" height="358" rx="14"/><path class="porta" d="M200 364h70"/><text x="235" y="352">${t('Entrance', 'Ingresso')}</text><g></g></svg>
      <button type="button" class="tasto conferma" disabled></button><div class="biglietto" role="status"></div></section>
    <footer><b>Forno 28</b><p>${t('An invented pizzeria. The address would go here.', 'Una pizzeria inventata. Qui ci andrebbe l’indirizzo.')}</p></footer>`;
  const $ = s => host.querySelector(s), $$ = s => [...host.querySelectorAll(s)];
  $('video').muted = true; const film = $('video'); if (quieto) film.currentTime = 4.3; else { on(film, 'timeupdate', () => { if (film.currentTime > 4.25) film.pause(); }); film.currentTime = 1.6; film.play().catch(() => {}); on(film, 'click', () => { film.currentTime = 1.6; film.play(); }); }
  const vai = s => view.scrollTo({ top: $('#s-' + s).offsetTop - 60, behavior: quieto ? 'auto' : 'smooth' });

  /* pizza */
  const su = new Set(['mozzarella', 'basilico']);
  if (quieto) $('.pz').classList.add('quieta');
  const pizza = () => {
    ING.forEach(x => { $(`.pz [data-k="${x[0]}"]`).classList.toggle('su', su.has(x[0])); $(`[data-i="${x[0]}"]`).setAttribute('aria-pressed', su.has(x[0])); });
    const prezzo = 5.5 + ING.filter(x => su.has(x[0])).reduce((s, x) => s + x[2], 0), m = MENU.find(q => q[3].length === su.size && q[3].every(k => su.has(k)));
    $('.conto b').textContent = eur(m ? m[2] : prezzo);
    $('.nome').textContent = m ? t(`That is our ${m[0]}.`, `È la nostra ${m[0]}.`) : su.size > 5 ? t('Brave. The oven will manage.', 'Coraggio. Il forno ce la fa.') : t('Tap what you want on it.', 'Tocca quello che ci vuoi sopra.');
  };
  pizza();

  /* sala */
  let gio = 0, ora = '20:00', per = 2, scelto = null;
  const sala = () => {
    const r = caso(41 + gio * 7 + parseInt(ora) * 3);
    const T = TAVOLI.map(([x, y, n], i) => { const occ = r() < .34, no = occ || n < per; if (no && scelto === i) scelto = null; const w = n > 4 ? 74 : n > 2 ? 54 : 40, sed = []; for (let k = 0; k < n; k++) { const a = n === 2 ? k * Math.PI : 0, s = k % 2 ? 1 : -1, cx = n === 2 ? Math.cos(a) * 32 : (Math.floor(k / 2) - (n / 2 - 1) / 2) * 25, cy = n === 2 ? 0 : s * 32; sed.push(`<circle cx="${cx}" cy="${cy}" r="8"/>`); } return `<g class="tav${occ ? ' occ' : no ? ' picc' : ''}${scelto === i ? ' sel' : ''}" transform="translate(${x} ${y})" data-t="${i}" ${no ? '' : 'tabindex="0" role="button"'} aria-label="${t('Table', 'Tavolo')} ${i + 1}, ${n}">${sed.join('')}<rect x="${-w / 2}" y="-20" width="${w}" height="40" rx="9"/><text y="5">${i + 1}</text></g>`; });
    $('.sala g').innerHTML = T.join(''); $('.persone span').textContent = t(`${per} people`, `${per} persone`);
    const b = $('.conferma'); b.disabled = scelto === null; b.textContent = scelto === null ? t('Choose a free table', 'Scegli un tavolo libero') : t(`Book table ${scelto + 1} at ${ora}`, `Prenota il tavolo ${scelto + 1} alle ${ora}`); $('.biglietto').innerHTML = '';
  };
  sala();
  on(host, 'click', e => {
    const b = e.target.closest('button, .tav'); if (!b) return; const d = b.dataset;
    if (d.v) vai(d.v);
    else if (d.m) { su.clear(); MENU[d.m][3].forEach(k => su.add(k)); pizza(); vai('crea'); }
    else if (d.i) { su.has(d.i) ? su.delete(d.i) : su.add(d.i); pizza(); }
    else if (d.g || d.o) { if (d.g) gio = +d.g; else ora = d.o; b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); sala(); }
    else if (d.p) { per = Math.max(1, Math.min(6, per + +d.p)); sala(); }
    else if (d.t && b.hasAttribute('tabindex')) { scelto = +d.t; sala(); }
    else if (b.classList.contains('conferma')) { b.disabled = true; b.textContent = t('Booking…', 'Prenoto…'); fra(700, () => { b.textContent = t('Booked', 'Prenotato'); $('.biglietto').innerHTML = `<div><b>${t('See you soon', 'Ti aspettiamo')}</b><p>${t('Table', 'Tavolo')} ${scelto + 1}, ${t(`${per} people`, `${per} persone`)}, ${$('.giorni [aria-pressed=true]').textContent.toLowerCase()} ${t('at', 'alle')} ${ora}</p><small>${t('Demo: no real booking was made.', 'Demo: nessuna prenotazione vera.')}</small></div>`; $('.biglietto').scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); }); }
  });
  on(host, 'keydown', e => { const g = e.target.closest?.('.tav[tabindex]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); scelto = +g.dataset.t; sala(); $(`[data-t="${scelto}"]`).focus(); } });
};
