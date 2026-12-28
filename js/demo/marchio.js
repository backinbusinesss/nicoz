/* Kit di marca dal vivo: un nome diventa logo, colori, biglietto, insegna e app. */
const FONT = [['Archivo', 800, 125, -.05], ['Bodoni Moda', 600, 100, -.03], ['Space Grotesk', 600, 100, -.05], ['Archivo', 900, 62, -.01], ['Unbounded', 600, 100, -.05]];
const COL = [['#0c0d0f', '#f3f6f8', '#c4d3df'], ['#12372a', '#fbfada', '#adbc9f'], ['#1b1464', '#f6f5ff', '#ff5d8f'], ['#5c0a1e', '#fff1ec', '#ff9b71'], ['#003f5c', '#eefaff', '#58d5c9'], ['#2b2b2b', '#f4ff61', '#f4ff61']];
/* segni costruiti sull'iniziale o sulla geometria, in un quadrato 100x100 */
const SEGNI = [
  () => `<path d="M50 4A46 46 0 1 1 4 50H27A23 23 0 1 0 50 27Z"/>`,
  () => `<path d="M8 8H46V46H8ZM54 8H92A38 38 0 0 1 54 46ZM8 54A38 38 0 0 0 46 92H8ZM54 54H92V92H54Z"/>`,
  () => [0, 60, 120].map(a => `<rect x="39" y="4" width="22" height="92" rx="11" transform="rotate(${a} 50 50)"/>`).join(''),
  () => `<path d="M50 4L96 96H68L50 58L32 96H4Z"/>`,
  () => `<circle cx="34" cy="50" r="30"/><circle cx="66" cy="50" r="30" opacity=".55"/>`,
  () => [10, 34, 58, 82].map((x, i) => `<rect x="${x - 2}" y="${[44, 12, 28, 4][i]}" width="13" height="${[24, 76, 44, 92][i]}" rx="6.500"/>`).join(''),
  () => `<path fill-rule="evenodd" d="M50 4L90 27V73L50 96L10 73V27ZM50 32L34 41V59L50 68L66 59V41Z"/>`,
  () => `<path d="M4 50Q27 4 50 50T96 50V96H4Z"/><circle cx="74" cy="20" r="14"/>`
];
export default (host, { t, on, quieto }) => {
  if (!document.getElementById('f-marchio')) document.head.insertAdjacentHTML('beforeend', '<link id="f-marchio" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@500;600&family=Space+Grotesk:wght@600&family=Unbounded:wght@600&display=swap">');
  const S = { nome: 'Lumen', f: 0, c: 0, s: 0 };
  host.innerHTML = `
    <form class="pannello"><label>${t('Brand name', 'Nome del marchio')}<input name="nome" maxlength="14" value="${S.nome}" autocomplete="off" spellcheck="false"></label>
      <div role="group" aria-label="${t('Symbol', 'Simbolo')}" class="segni">${SEGNI.map((s, i) => `<button type="button" data-s="${i}" aria-label="${t('Symbol', 'Simbolo')} ${i + 1}"><svg viewBox="0 0 100 100" fill="currentColor">${s()}</svg></button>`).join('')}</div>
      <div role="group" aria-label="${t('Lettering', 'Carattere')}" class="car">${FONT.map((f, i) => `<button type="button" data-f="${i}" style="font:${f[1]} 1.15rem '${f[0]}',sans-serif;font-stretch:${f[2]}%">Aa</button>`).join('')}</div>
      <div role="group" aria-label="${t('Colours', 'Colori')}" class="col">${COL.map((c, i) => `<button type="button" data-c="${i}" aria-label="${t('Palette', 'Colori')} ${i + 1}"><i style="background:${c[0]}"></i><i style="background:${c[1]}"></i><i style="background:${c[2]}"></i></button>`).join('')}</div>
      <div class="azioni"><button type="button" class="caso">${t('Surprise me', 'Sorprendimi')}</button><button type="button" class="scarica">${t('Download the logo', 'Scarica il logo')}</button></div></form>
    <div class="tavolo">
      <div class="logo"><div class="lg"></div></div>
      <div class="carta"><div class="gira"><div class="fr"><div class="lg"></div><p>Sofia Neri<br><span>${t('Founder', 'Fondatrice')}</span></p></div><div class="re"></div></div></div>
      <div class="insegna"><div class="palo"><div class="lg"></div></div></div>
      <div class="app"><div class="icona"></div><span></span></div>
      <div class="motivo"></div>
      <div class="tinte"></div>
    </div>`;
  const $ = s => host.querySelector(s), $$ = s => [...host.querySelectorAll(s)];
  const sicuro = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const segno = () => `<svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${SEGNI[S.s]()}</svg>`;
  /* ogni logo riempie il suo spazio: si misura a 100 px e si scala */
  const SPAZI = [['.logo .lg', .72, .42], ['.fr .lg', .62, .2], ['.palo .lg', 0, 0]];
  const adatta = () => SPAZI.forEach(([q, w, h]) => {
    const x = $(q), box = q.startsWith('.palo') ? $('.insegna') : x.parentElement; x.style.fontSize = '100px'; const l = x.scrollWidth || 1;
    x.style.fontSize = Math.min(box.clientWidth * (w || .5) / l * 100, box.clientHeight * (h || .22)) + 'px';
  });
  const disegna = () => {
    const n = sicuro(S.nome.trim() || t('Name', 'Nome')), f = FONT[S.f], c = COL[S.c];
    host.style.cssText = `--a:${c[0]};--b:${c[1]};--d:${c[2]};--ff:'${f[0]}',sans-serif;--fw:${f[1]};--fs:${f[2]}%;--ls:${f[3]}em;--n:${Math.max(5, n.length)}`;
    $$('.lg').forEach(x => { x.innerHTML = `${segno()}<b>${n}</b>`; });
    $('.re').innerHTML = $('.icona').innerHTML = segno(); $('.app span').textContent = S.nome.trim() || t('Name', 'Nome');
    $('.motivo').innerHTML = Array.from({ length: 24 }, (_, i) => `<i style="transform:rotate(${(i * 90) % 360}deg)">${segno()}</i>`).join('');
    $('.tinte').innerHTML = c.filter((x, i) => c.indexOf(x) === i).map(x => `<div style="background:${x};color:${parseInt(x.slice(1, 3), 16) + parseInt(x.slice(3, 5), 16) > 270 ? '#0c0d0f' : '#fff'}">${x.toUpperCase()}</div>`).join('');
    adatta();
    for (const k of 'sfc') $$(`[data-${k}]`).forEach(b => b.setAttribute('aria-pressed', +b.dataset[k] === S[k]));
  };
  disegna(); document.fonts.ready.then(adatta); document.fonts.addEventListener('loadingdone', adatta); const ro = new ResizeObserver(adatta); ro.observe($('.tavolo'));
  on($('form'), 'submit', e => e.preventDefault());
  on($('input'), 'input', e => { S.nome = e.target.value; disegna(); });
  on(host, 'click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    for (const k of 'sfc') if (b.dataset[k]) { S[k] = +b.dataset[k]; disegna(); }
    if (b.classList.contains('caso')) {
      const altro = (v, n) => (v + 1 + Math.floor(Math.random() * (n - 1))) % n;
      S.s = altro(S.s, SEGNI.length); S.f = altro(S.f, FONT.length); S.c = altro(S.c, COL.length); disegna();
      if (!quieto) $$('.tavolo > *').forEach((x, i) => x.animate([{ transform: 'scale(.94)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    }
    if (b.classList.contains('scarica')) {
      /* il testo diventa immagine dentro un PNG, così il file si vede uguale ovunque */
      const f = FONT[S.f], cv = document.createElement('canvas'), c = cv.getContext('2d'), n = S.nome.trim() || t('Name', 'Nome');
      const car = `${f[1]} 200px "${f[0]}"`; await document.fonts.load(car, n);
      c.font = car; c.letterSpacing = f[3] + 'em'; const w = c.measureText(n).width; cv.width = 260 + w + 160; cv.height = 360;
      c.fillStyle = COL[S.c][0]; c.fillRect(0, 0, cv.width, 360);
      const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="170" height="170" viewBox="0 0 100 100" fill="${COL[S.c][1]}">${SEGNI[S.s]()}</svg>`); await im.decode();
      c.drawImage(im, 70, 95); c.font = car; c.letterSpacing = f[3] + 'em'; c.fillStyle = COL[S.c][1]; c.textBaseline = 'middle'; c.fillText(n, 275, 190);
      const a = document.createElement('a'); a.download = `logo-${n.toLowerCase().replace(/\W+/g, '-')}.png`; a.href = cv.toDataURL('image/png'); a.click();
    }
  });
  const carta = $('.carta'), gira = $('.gira');
  if (!quieto) { on(carta, 'pointermove', e => { const r = carta.getBoundingClientRect(); gira.style.transform = `rotateY(${((e.clientX - r.left) / r.width - .5) * 44}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 30}deg)`; }); on(carta, 'pointerleave', () => { gira.style.transform = ''; }); }
  on(carta, 'click', () => carta.classList.toggle('volta'));
  return () => { ro.disconnect(); document.fonts.removeEventListener('loadingdone', adatta); };
};
