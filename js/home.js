/* Home: testi in due lingue, filtro dei lavori, video che partono solo quando si vedono. */
document.addEventListener('DOMContentLoaded', () => {
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* lingua: l'inglese sta nella pagina, l'italiano in data-it */
  const testi = $$('[data-it]').map(el => [el, el.textContent, el.dataset.it]);
  const lingua = () => {
    const it = window.NicozI18N?.lang === 'it';
    testi.forEach(([el, en, i]) => { el.textContent = it ? i : en; });
    $$('.suono').forEach(b => b.setAttribute('aria-label', it ? 'Audio' : 'Sound'));
  };
  /* la presentazione si accende parola per parola */
  const frase = document.querySelector('.chi-grande'); let parole = [];
  const spezza = () => { if (REDUCED) return; const s = frase.textContent; frase.setAttribute('aria-label', s); frase.innerHTML = s.split(' ').map(x => `<span aria-hidden="true">${x}</span>`).join(' '); parole = $$('span', frase); };
  lingua(); spezza();
  addEventListener('nicoz:lang', () => { lingua(); spezza(); scorri(); misura(); });

  /* filtro */
  const tasti = $$('#filtri button'), schede = $$('.lavori .lav');
  tasti.forEach(t => t.addEventListener('click', () => {
    tasti.forEach(x => x.setAttribute('aria-pressed', String(x === t)));
    schede.forEach(s => { s.hidden = !!t.dataset.f && s.dataset.g !== t.dataset.f; });
    ['.pila', '.muro'].forEach(q => { const x = document.querySelector(q); x.hidden = !x.querySelector('.lav:not([hidden])'); });
  }));

  /* video: si caricano vicino allo schermo e vanno solo quando si vedono */
  const video = $$('.film video');
  const carica = v => { if (!v.src) v.src = v.dataset.src; };
  if (REDUCED || navigator.connection?.saveData) {
    video.forEach(v => { v.controls = true; v.preload = 'none'; v.src = v.dataset.src; });
  } else {
    const occhio = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: si }) => {
      if (si) { carica(v); v.play().catch(() => {}); } else if (v.src) v.pause();
    }), { rootMargin: '120px' });
    video.forEach(v => occhio.observe(v));
  }

  /* audio: uno alla volta, e si riparte dall'inizio */
  const bottoni = $$('.suono');
  bottoni.forEach(b => b.addEventListener('click', () => {
    const acceso = b.getAttribute('aria-pressed') !== 'true';
    bottoni.forEach(x => { x.setAttribute('aria-pressed', 'false'); x.closest('figure').querySelector('video').muted = true; });
    if (!acceso) return;
    const v = b.closest('figure').querySelector('video');
    carica(v); v.muted = false; v.currentTime = 0; v.play().catch(() => {});
    b.setAttribute('aria-pressed', 'true');
  }));

  /* ---------- effetti legati allo scorrimento ---------- */
  const lim = x => Math.max(0, Math.min(1, x)), fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* la fotocamera che si apre: 90 fotogrammi, larghi o alti secondo lo schermo */
  const smonta = document.querySelector('.smonta'), tela = document.getElementById('obiettivo'), c = tela.getContext('2d'), dire = $$('.parola'), N = 90;
  let tipo = '', foto = [], ora = 0, meta = 0, vista = false, gia = -1, fondo = '#050607';
  const prendi = i => { if (foto[i]) return; const im = foto[i] = new Image(); im.decoding = 'async'; im.onload = () => { if (Math.abs(i - ora) < 9) dipingi(true); }; im.src = `media/camera/${tipo}/${String(i + 1).padStart(2, '0')}.webp`; };
  const fotogrammi = () => {
    const nuovo = innerWidth < innerHeight * .9 ? 'alto' : 'largo'; if (nuovo === tipo) return; tipo = nuovo; foto = [];
    if (REDUCED || navigator.connection?.saveData) { ora = meta = N - 1; prendi(N - 1); return; }
    /* prima uno ogni sei, poi il resto: così il film parte anche con la rete lenta */
    for (let i = 0; i < N; i += 6) prendi(i); prendi(N - 1);
    setTimeout(() => { for (let i = 0; i < N; i++) prendi(i); }, 500);
  };
  const vicina = i => { for (let k = 0; k < N; k++) for (const j of [i - k, i + k]) if (foto[j]?.complete && foto[j].naturalWidth) return j; return -1; };
  const dipingi = forza => {
    const j = vicina(Math.round(ora)); if (j < 0 || (j === gia && !forza)) return; gia = j;
    const im = foto[j]; if (fondo === '#050607') { c.drawImage(im, 0, 0, 4, 4, 0, 0, 1, 1); const q = c.getImageData(0, 0, 1, 1).data; fondo = `rgb(${q[0]},${q[1]},${q[2]})`; }
    const w = tela.width, h = tela.height, stretto = tipo === 'alto', k = stretto ? Math.min(w / 800, h / 1333) * 1.06 : Math.max(w / 1600, h / 900);
    const a = 1 - lim(ora / (N * .55)), x = stretto ? 0 : w * .15 * a * a;
    c.fillStyle = fondo; c.fillRect(0, 0, w, h);
    c.drawImage(im, (w - im.naturalWidth * k) / 2 + x, (h - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k);
  };

  /* la giostra delle demo: ferma sullo schermo, scorre di lato */
  const prove = document.querySelector('.prove'), nastro = document.getElementById('giostra'), pannelli = $$('li', nastro);
  let corsa = 0, dov = 0, laterale = false;
  const misura = () => {
    const d = Math.min(2, devicePixelRatio || 1); tela.width = tela.clientWidth * d; tela.height = tela.clientHeight * d; dipingi(true);
    laterale = fine && innerWidth > 900 && !REDUCED; prove.classList.toggle('laterale', laterale);
    corsa = laterale ? Math.max(0, nastro.scrollWidth - innerWidth) : 0;
    prove.style.height = laterale ? innerHeight + corsa + 'px' : ''; if (!laterale) { nastro.style.transform = ''; pannelli.forEach(p => { p.style.transform = ''; }); }
  };
  const inclina = () => { const m = innerWidth / 2; pannelli.forEach(p => { const x = p.offsetLeft + p.offsetWidth / 2 - dov; const k = Math.max(-1.3, Math.min(1.3, (x - m) / m)); p.style.transform = `perspective(1300px) translateZ(${-Math.abs(k) * 70}px) rotateY(${k * -20}deg)`; }); };

  const scorri = () => {
    const H = innerHeight;
    if (!REDUCED) {
      const r = smonta.getBoundingClientRect(), p = lim(-r.top / (r.height - H));
      meta = lim((p - .06) / .74) * (N - 1);
      dire.forEach((d, i) => { const [a, b] = [[-1, .24], [.34, .6], [.72, 9]][i], o = Math.min(lim((p - a) / .06), 1 - lim((p - b + .06) / .06)); d.style.opacity = o; d.style.transform = `translateY(${(1 - o) * (p > (a + b) / 2 && i < 2 ? -46 : 46)}px)`; d.style.visibility = o > .01 ? '' : 'hidden'; });
      if (parole.length) { const f = frase.getBoundingClientRect(), q = lim((H * .88 - f.top) / (H * .5 + f.height)) * 1.15; parole.forEach((s, i) => { s.style.opacity = .2 + .8 * lim((q * parole.length - i) / 3); }); }
    }
  };
  const giro = () => {
    if (vista && Math.abs(meta - ora) > .02) { ora += (meta - ora) * .16; dipingi(); }
    if (laterale) { const r = prove.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { const v = lim(-r.top / Math.max(1, corsa)) * corsa; if (Math.abs(v - dov) > .1 || !nastro.style.transform) { dov += (v - dov) * .14; nastro.style.transform = `translate3d(${-dov}px,0,0)`; inclina(); } } }
    requestAnimationFrame(giro);
  };
  new IntersectionObserver(e => { vista = e[0].isIntersecting; if (vista) { fotogrammi(); dipingi(true); } }, { rootMargin: '900px' }).observe(smonta);
  addEventListener('scroll', scorri, { passive: true });
  let largo = innerWidth; addEventListener('resize', () => { if (innerWidth === largo && !fine) return; largo = innerWidth; if (vista) fotogrammi(); misura(); scorri(); });
  addEventListener('load', misura); document.fonts?.ready.then(misura);
  misura(); scorri(); if (!REDUCED) requestAnimationFrame(giro);
  /* con la tastiera la giostra segue il fuoco */
  nastro.addEventListener('focusin', e => { if (!laterale) return; const p = e.target.closest('li'), v = Math.max(0, Math.min(corsa, p.offsetLeft + p.offsetWidth / 2 - innerWidth / 2)); nastro.parentElement.scrollLeft = 0; scrollTo({ top: prove.offsetTop + v, behavior: 'instant' }); });

  if (fine && !REDUCED) {
    /* i lavori si inclinano verso il mouse */
    $$('.lav').forEach(l => {
      const v = l.querySelector('.vetrina');
      l.addEventListener('pointermove', e => { const r = v.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = lim((e.clientY - r.top) / r.height), f = l.classList.contains('grande') ? 3.2 : 8; v.style.transform = `perspective(1100px) rotateX(${(.5 - y) * f}deg) rotateY(${(x - .5) * f}deg)`; v.style.setProperty('--lx', x * 100 + '%'); v.style.setProperty('--ly', y * 100 + '%'); });
      l.addEventListener('pointerleave', () => { v.style.transform = ''; });
    });
    /* i servizi mostrano una foto che segue il mouse */
    const f = document.createElement('div'); f.className = 'segue'; f.setAttribute('aria-hidden', 'true'); document.body.append(f);
    const lista = document.querySelector('.righe'); let fx = 0, fy = 0, mx = 0, my = 0, att = null, id = 0;
    const va = () => { const dx = mx - fx; fx += dx * .14; fy += (my - fy) * .14; f.style.transform = `translate3d(${fx}px,${fy}px,0) translate(-50%,-50%) rotate(${Math.max(-14, Math.min(14, dx * .07))}deg) scale(${att ? 1 : .7})`; id = att || Math.abs(dx) > .5 ? requestAnimationFrame(va) : 0; };
    lista.addEventListener('pointermove', e => { mx = Math.min(innerWidth - 190, e.clientX + 40); my = e.clientY; const a = e.target.closest('a'); if (a && a !== att) { if (!att) { fx = mx; fy = my; } att = a; const im = new Image(); im.src = a.dataset.foto; im.alt = ''; f.append(im); while (f.children.length > 2) f.firstChild.remove(); f.classList.add('si'); if (!id) id = requestAnimationFrame(va); } });
    lista.addEventListener('pointerleave', () => { att = null; f.classList.remove('si'); });
  }
});
