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
  lingua();
  addEventListener('nicoz:lang', lingua);

  /* filtro */
  const tasti = $$('#filtri button'), schede = $$('#muro .lav');
  tasti.forEach(t => t.addEventListener('click', () => {
    tasti.forEach(x => x.setAttribute('aria-pressed', String(x === t)));
    schede.forEach(s => { s.hidden = !!t.dataset.f && s.dataset.g !== t.dataset.f; });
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
});
