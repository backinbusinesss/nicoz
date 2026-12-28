/* Landing di una bibita inventata: lo scorrimento fa cadere la lattina, fotogramma per fotogramma. */
const N = 40;
export default (host, { t, view, on, ogni, quieto, fra }) => {
  const GUSTI = [['orange', t('Orange', 'Arancia'), 0], ['lime', 'Lime', 62], ['blood', t('Blood orange', 'Arancia rossa'), -26]];
  host.innerHTML = `
    <div class="film-alto"><div class="film-fermo">
      <canvas aria-label="${t('A can of Brisa falls among orange slices', 'Una lattina di Brisa cade tra fette d’arancia')}"></canvas>
      <header><b>Brisa</b><button type="button" class="vai">${t('Order', 'Ordina')}</button></header>
      <div class="frase f0"><h1>${t('Thirst<br>has met<br>its match.', 'La sete<br>ha perso.')}</h1><p>${t('Scroll', 'Scorri')}</p></div>
      <div class="frase f1"><h2>${t('Squeezed,<br>not mixed.', 'Spremuta,<br>non mescolata.')}</h2><p>${t('Whole oranges and sparkling water. That is the entire recipe.', 'Arance intere e acqua frizzante. La ricetta finisce qui.')}</p></div>
      <div class="frase f2"><h2>${t('Served<br>at 4 degrees.', 'Servita<br>a 4 gradi.')}</h2><p>${t('It leaves cold and gets to you cold.', 'Parte fredda e ti arriva fredda.')}</p></div>
    </div></div>
    <section class="ordina">
      <div class="lattina"><img src="media/brisa/52.webp" alt="" /></div>
      <form>
        <h2>${t('Make your box', 'Fai la tua scatola')}</h2>
        <fieldset><legend>${t('Taste', 'Gusto')}</legend>${GUSTI.map((g, i) => `<label><input type="radio" name="g" value="${i}"${i ? '' : ' checked'}><span class="${g[0]}">${g[1]}</span></label>`).join('')}</fieldset>
        <fieldset><legend>${t('Cans', 'Lattine')}</legend>${[6, 12, 24].map((n, i) => `<label><input type="radio" name="n" value="${n}"${i === 1 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
        <button class="ok" type="submit"><span></span><b></b></button>
        <p class="esito" role="status"></p>
      </form>
    </section>`;
  const $ = s => host.querySelector(s), cv = $('canvas'), c = cv.getContext('2d'), alto = $('.film-alto'), frasi = [...host.querySelectorAll('.frase')];
  const foto = Array.from({ length: N }, (_, i) => { const im = new Image(); im.decoding = 'async'; im.onload = () => { if (Math.round(ora) === i || !ultimo) disegna(); }; im.src = `media/brisa/${String(i + 13).padStart(2, '0')}.webp`; return im; });
  let ora = 0, meta = 0, ultimo = null;
  const pronta = i => { for (let k = 0; k < N; k++) { for (const j of [i - k, i + k]) if (foto[j]?.complete && foto[j].naturalWidth) return foto[j]; } };
  function disegna() {
    const im = pronta(Math.round(ora)); if (!im) return; ultimo = im;
    const w = cv.width, h = cv.height, stretto = w < h * 1.1, k = Math.max(w / im.naturalWidth, h / im.naturalHeight) * (stretto ? .82 : 1);
    c.fillStyle = '#ff5f0f'; c.fillRect(0, 0, w, h);
    const iw = im.naturalWidth * k, ih = im.naturalHeight * k;
    if (stretto) { const y = h - ih; c.drawImage(im, (w - iw) / 2, y, iw, ih); const s = c.createLinearGradient(0, y, 0, y + ih * .16); s.addColorStop(0, '#ff570b'); s.addColorStop(1, 'rgba(255,87,11,0)'); c.fillStyle = '#ff570b'; c.fillRect(0, 0, w, y + 1); c.fillStyle = s; c.fillRect(0, y, w, ih * .16); }
    else c.drawImage(im, (w - iw) / 2 + w * .17, (h - ih) / 2, iw, ih), c.drawImage(im, 0, 0, 6, 720, 0, (h - ih) / 2, (w - iw) / 2 + w * .17 + 2, ih);
  }
  const misura = () => { const r = view.getBoundingClientRect(), d = Math.min(2, devicePixelRatio); host.style.setProperty('--h', view.clientHeight + 'px'); cv.width = view.clientWidth * d; cv.height = view.clientHeight * d; disegna(); return r; };
  on(window, 'resize', misura); misura();
  const leggi = () => {
    const p = Math.max(0, Math.min(1, view.scrollTop / (alto.offsetHeight - view.clientHeight)));
    meta = Math.min(1, p / .82) * (N - 1);
    const su = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
    frasi.forEach((f, i) => { const [a, b] = [[-1, .2], [.34, .6], [.72, 2]][i], o = Math.min(su(a, a + .07, p), 1 - su(b - .07, b, p)); f.style.opacity = o; f.style.transform = `translateY(${(1 - o) * (p > (a + b) / 2 ? -40 : 40)}px)`; f.style.visibility = o ? '' : 'hidden'; });
  };
  on(view, 'scroll', leggi, { passive: true }); leggi();
  ogni(dt => { const d = meta - ora; if (Math.abs(d) < .02) return; const v = Math.round(ora); ora += quieto ? d : d * Math.min(1, dt * 11); if (Math.round(ora) !== v) disegna(); });

  const form = $('form'), prezzo = { 6: 9, 12: 16, 24: 29 };
  const conta = () => { const n = form.n.value, g = GUSTI[form.g.value]; $('.ok span').textContent = t(`Order ${n} cans`, `Ordina ${n} lattine`); $('.ok b').textContent = `€${prezzo[n]}`; $('.lattina img').style.filter = `hue-rotate(${g[2]}deg)`; host.dataset.gusto = g[0]; $('.esito').textContent = ''; };
  on(form, 'change', conta); conta();
  on($('.vai'), 'click', () => $('.ordina').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }));
  on(form, 'submit', e => {
    e.preventDefault(); const b = $('.ok'); b.classList.add('via');
    fra(900, () => { b.classList.remove('via'); $('.esito').textContent = t(`Done: ${form.n.value} cans on the way. This is a demo, nothing was charged.`, `Fatto: ${form.n.value} lattine in partenza. È una demo, non hai pagato niente.`); $('.lattina').animate([{ transform: 'none' }, { transform: 'translateY(-46px) rotate(5deg)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,1.5,.6,1)' }); });
  });
};
