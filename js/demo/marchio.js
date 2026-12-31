/* Kit di marca dal vivo: un nome diventa logo, colori, biglietto, insegna e app.
   Sotto la prima tavola c'è il libro del marchio (app, social, sito, gadget, carta, confezioni, insegna, furgone,
   caratteri, colori e logo in 3D): tutto si aggiorna dallo stesso stato. */
const FONT = [['Archivo', 800, 125, -.05], ['Bodoni Moda', 600, 100, -.03], ['Space Grotesk', 600, 100, -.05], ['Archivo', 900, 62, -.01], ['Unbounded', 600, 100, -.05]];
const STIRA = { 125: 'expanded', 100: 'normal', 62: 'extra-condensed' };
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
/* three.js come nella demo 3D; gli esportatori si scaricano solo al primo clic su "scarica" */
const THREE_JS = ['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu'];
const GLTF_JS = ['https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/exporters/GLTFExporter.js', 'sha384-rGtaymDtw9nk80MOKrYMkPbGnrELAWx6L/Lxn7kG4sc4+09Aa1xll+AwI+/ZKGSz'];
const STL_JS = ['https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/exporters/STLExporter.js', 'sha384-4hnpAxcCdErKDH3j3vbC5jLfELShp3G/uQ8o7uSSQomOoxn3G3o083Azy+tj0/VT'];
const script = ([src, sri]) => {
  const c = document.querySelector(`script[src="${src}"]`);
  if (c) return c.dataset.ok ? Promise.resolve() : new Promise((ok, no) => { c.addEventListener('load', ok); c.addEventListener('error', no); });
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.integrity = sri; s.crossOrigin = 'anonymous'; s.onload = () => { s.dataset.ok = 1; ok(); }; s.onerror = no; document.head.append(s); });
};

/* colori: luminanza e contrasto secondo le WCAG, tinte verso il bianco e verso il nero */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const contrasto = (x, y) => { const a = lum(x), b = lum(y); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
const inchiostro = h => (contrasto(h, '#0c0d0f') >= contrasto(h, '#ffffff') ? '#0c0d0f' : '#ffffff');
const tinta = (h, p) => '#' + rgb(h).map(v => Math.round(p > 0 ? v + (255 - v) * p : v * (1 + p)).toString(16).padStart(2, '0')).join('');

/* piccole icone dell'interfaccia */
const ICO = {
  barra: `<svg viewBox="0 0 64 12" aria-hidden="true"><g fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="5" y="5" width="3" height="6" rx="1"/><rect x="10" y="3" width="3" height="8" rx="1"/><rect x="15" y="1" width="3" height="10" rx="1"/><path d="M28 4.5a9 9 0 0 1 12 0l-1.4 1.4a7 7 0 0 0-9.2 0zM30.8 7.3a5 5 0 0 1 6.4 0L34 10.5z"/><rect x="45" y="1.5" width="16" height="9" rx="2.5" fill="none" stroke="currentColor"/><rect x="47" y="3.5" width="11" height="5" rx="1.2"/><rect x="62" y="4.5" width="1.5" height="3" rx=".7"/></g></svg>`,
  lucchetto: `<svg viewBox="0 0 12 14" aria-hidden="true"><path fill="currentColor" d="M3 6V4a3 3 0 0 1 6 0v2h1v8H2V6zm1.5 0h3V4a1.5 1.5 0 0 0-3 0z"/></svg>`,
  link: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>`
};
const tratto = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const AZ = [tratto('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>'), tratto('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'), tratto('<rect x="4" y="10" width="16" height="10" rx="1"/><path d="M3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>'), tratto('<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>')];

export default (host, { t, on, quieto, view, ogni, signal }) => {
  if (!document.getElementById('f-marchio')) document.head.insertAdjacentHTML('beforeend', '<link id="f-marchio" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@500;600&family=Space+Grotesk:wght@600&family=Unbounded:wght@600&display=swap">');
  const S = { nome: 'Lumen', f: 0, c: 0, s: 0 };
  /* segnaposto riempiti da disegna(): logo intero, solo simbolo, nome, dominio, profilo social */
  const LG = (w, cl = '') => `<div class="fit ${cl}" style="--w:${w}"><span class="lg"></span></div>`;
  const SG = (cl = '') => `<i class="sg ${cl}"></i>`;
  const NM = '<span class="nm"></span>', DOM = '<span class="dom"></span>', HAN = '<span class="han"></span>';
  const BARRA = `<div class="sb"><b>9:41</b>${ICO.barra}</div>`;
  const capitolo = (cl, titolo, testo, corpo) => `<section class="cap ${cl}"><header><h3>${titolo}</h3><p>${testo}</p></header>${corpo}</section>`;
  const APPS = [[t('Mail', 'Mail'), '#e9eef2', '#6b8ba4', '30%'], [t('Maps', 'Mappe'), '#dfe8df', '#7f9a7f', '50%'], [t('Photos', 'Foto'), '#f2ebe4', '#b49376', '10%'], [t('Clock', 'Orologio'), '#1d2125', '#e9edf0', '50%'], [t('Notes', 'Note'), '#f5f1df', '#b7a565', '4px'], [t('Music', 'Musica'), '#2a2f35', '#c9d1d8', '50%'], null, [t('Weather', 'Meteo'), '#dbe6f0', '#7d9bb8', '50%'], [t('Camera', 'Fotocamera'), '#d6dadd', '#3c4248', '50%'], [t('Wallet', 'Wallet'), '#141618', '#9aa5ae', '6px'], [t('Health', 'Salute'), '#f4f5f6', '#c48b8b', '50%'], [t('Files', 'File'), '#e4ecf3', '#6f8fae', '3px']];
  const POST = [
    `<div class="po" style="background:var(--a);color:var(--d)">${SG('m46')}</div>`,
    `<div class="po" style="background:var(--b);color:var(--a)"><b class="ff">${t('New season', 'Nuova stagione')}</b></div>`,
    `<div class="po" style="background:var(--d);color:var(--on-d)"><b class="ff">“${t('Less, but better.', 'Meno, ma meglio.')}”</b></div>`,
    `<div class="po pat" style="background:var(--a);color:var(--d)">${SG().repeat(9)}</div>`,
    `<div class="po" style="background:linear-gradient(150deg,var(--a),color-mix(in srgb,var(--a) 55%,var(--d)));color:var(--b)"><b class="ff">${t('Now open', 'Ora aperti')}</b></div>`,
    `<div class="po gr" style="background:var(--b);color:var(--a)">${SG()}</div>`,
    `<div class="po pt" style="background:#fff"><i style="background:var(--a)"></i><i style="background:var(--b)"></i><i style="background:var(--d)"></i></div>`,
    `<div class="po" style="background:var(--a);color:var(--b)"><b class="ff ini"></b></div>`,
    `<div class="po" style="background:var(--d);color:var(--a)">${SG('m46 r45')}</div>`
  ];

  host.innerHTML = `
    <form class="pannello"><label>${t('Brand name', 'Nome del marchio')}<input name="nome" maxlength="14" value="${S.nome}" autocomplete="off" spellcheck="false"></label>
      <div role="group" aria-label="${t('Symbol', 'Simbolo')}" class="segni">${SEGNI.map((s, i) => `<button type="button" data-s="${i}" aria-label="${t('Symbol', 'Simbolo')} ${i + 1}"><svg viewBox="0 0 100 100" fill="currentColor">${s()}</svg></button>`).join('')}</div>
      <div role="group" aria-label="${t('Lettering', 'Carattere')}" class="car">${FONT.map((f, i) => `<button type="button" data-f="${i}" style="font:${f[1]} 1.15rem '${f[0]}',sans-serif;font-stretch:${f[2]}%">Aa</button>`).join('')}</div>
      <div role="group" aria-label="${t('Colours', 'Colori')}" class="col">${COL.map((c, i) => `<button type="button" data-c="${i}" aria-label="${t('Palette', 'Colori')} ${i + 1}"><i style="background:${c[0]}"></i><i style="background:${c[1]}"></i><i style="background:${c[2]}"></i></button>`).join('')}</div>
      <div class="azioni"><button type="button" class="caso">${t('Surprise me', 'Sorprendimi')}</button><div class="due"><button type="button" class="scarica">${t('Logo PNG', 'Logo PNG')}</button><button type="button" class="scarica-svg">${t('Logo SVG', 'Logo SVG')}</button></div></div>
      <p class="indice">${t('Scroll the board: every item below changes with you.', 'Scorri la tavola: ogni prova qui sotto cambia con te.')}</p></form>
    <div class="libro">
    <div class="tavolo">
      <div class="logo"><div class="lg"></div></div>
      <div class="carta"><div class="gira"><div class="fr"><div class="lg"></div><p>Sofia Neri<br><span>${t('Founder', 'Fondatrice')}</span></p></div><div class="re"></div></div></div>
      <div class="insegna"><div class="palo"><div class="lg"></div></div></div>
      <div class="app"><div class="icona"></div><span></span></div>
      <div class="motivo"></div>
      <div class="tinte"></div>
    </div>
    ${capitolo('c-logo', t('Logo system', 'Sistema del logo'), t('One mark, six ways to use it. Every version is ready for print and screen.', 'Un solo segno, sei modi di usarlo. Ogni versione è pronta per stampa e schermo.'), `<div class="vari">
      <div class="v v1">${LG(62)}<em>${t('Primary', 'Principale')}</em></div>
      <div class="v v2">${LG(62)}<em>${t('One colour, dark', 'Un colore, scuro')}</em></div>
      <div class="v v3">${LG(62)}<em>${t('One colour, light', 'Un colore, chiaro')}</em></div>
      <div class="v v4">${LG(62)}<em>${t('On the accent', 'Sul colore accento')}</em></div>
      <div class="v v5"><div class="fit" style="--w:44"><div class="spazio"><span class="lg"></span><i>x</i><i>x</i><i>x</i><i>x</i></div></div><em>${t('Clear space: x = symbol height', 'Area di rispetto: x = altezza del simbolo')}</em></div>
      <div class="v v6"><div class="mis"><span class="lg l1"></span><span class="lg l2"></span><span class="lg l3"></span></div><div class="mis ic">${SG('i1')}${SG('i2')}${SG('i3')}</div><em>${t('Minimum size: 80 px logo, 16 px symbol', 'Misura minima: logo 80 px, simbolo 16 px')}</em></div></div>`)}
    ${capitolo('c-app', 'App', t('Splash screen, home screen and the icon among the others on a real phone.', 'Schermata di avvio, home dell\'app e icona tra le altre su un vero telefono.'), `<div class="scena tel3">
      <div class="tel"><div class="sc splash">${BARRA}${SG('sp')}<b class="ff">${NM}</b><span class="car3"><i></i><i></i><i></i></span></div></div>
      <div class="tel"><div class="sc home">${BARRA}
        <div class="hd">${LG(100, 'nl')}<i class="av">SN</i></div>
        <p class="ciao">${t('Good morning,', 'Buongiorno,')}<b class="ff">Sofia</b></p>
        <div class="ca"><span>${t('Your points', 'I tuoi punti')}</span><b class="ff">1,240</b>${SG('wm')}<small>•••• 4821</small></div>
        <div class="az">${AZ.map((s, i) => `<span><i>${s}</i>${[t('Pay', 'Paga'), t('Book', 'Prenota'), t('Gift', 'Regala'), t('More', 'Altro')][i]}</span>`).join('')}</div>
        <p class="tit">${t('Recent', 'Recenti')}</p>
        <ul>${[[t('Order 2048', 'Ordine 2048'), t('Arriving today', 'Arriva oggi'), '€ 48'], [t('Table for two', 'Tavolo per due'), t('Friday, 8:30 pm', 'Venerdì, 20:30'), ''], [t('Gift card', 'Buono regalo'), t('Sent to Marco', 'Inviato a Marco'), '€ 25']].map((r, i) => `<li><i>${AZ[i]}</i><span><b>${r[0]}</b><small>${r[1]}</small></span><em>${r[2]}</em></li>`).join('')}</ul>
        <nav><i class="on"></i><i></i><i></i><i></i></nav></div></div>
      <div class="tel"><div class="sc hs">${BARRA}<div class="apps">${APPS.map(a => a ? `<span class="ap"><i style="--g:${a[1]};--f:${a[2]};--r:${a[3]}"></i><small>${a[0]}</small></span>` : `<span class="ap noi"><i>${SG()}<b>3</b></i><small>${NM}</small></span>`).join('')}</div>
        <div class="dock">${[['#f4f5f6', '#4f9d6a', '50%'], ['#eef1f4', '#5d87b0', '30%'], ['#1b1e21', '#e6eaee', '4px'], ['#f1ede6', '#c27c4b', '50%']].map(a => `<span class="ap"><i style="--g:${a[0]};--f:${a[1]};--r:${a[2]}"></i></span>`).join('')}</div></div></div></div>`)}
    ${capitolo('c-soc', 'Social', t('Profile, posts and stories that read as one brand at a glance.', 'Profilo, post e storie che si riconoscono al primo sguardo.'), `<div class="scena soc">
      <div class="tel"><div class="sc ig">${BARRA}
        <div class="igt"><b>${HAN}</b><span>${tratto('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>')}${tratto('<path d="M4 7h16M4 12h16M4 17h16"/>')}</span></div>
        <div class="igh"><i class="avi">${SG()}</i><ul><li><b>128</b>post</li><li><b>12.4k</b>follower</li><li><b>310</b>${t('following', 'seguiti')}</li></ul></div>
        <p class="bio"><b>${NM}</b>${t('Design studio. Milan and online.', 'Studio di design. Milano e online.')}<span>${DOM}</span></p>
        <div class="igb"><span>${t('Follow', 'Segui')}</span><span>${t('Message', 'Messaggio')}</span></div>
        <div class="hl">${[t('New', 'Novità'), 'Shop', 'Team', 'FAQ'].map((x, i) => `<span><i style="color:${['var(--d)', 'var(--b)', 'var(--d)', 'var(--b)'][i]}">${SG()}</i>${x}</span>`).join('')}</div>
        <div class="g9">${POST.join('')}</div></div></div>
      <div class="st st1"><div class="stb"><i class="on"></i><i></i><i></i></div><div class="stu"><i class="avi">${SG()}</i><b>${HAN}</b><span>2 h</span></div>
        <p class="ff">${t('Something new is coming.', 'Sta arrivando qualcosa di nuovo.')}</p>${SG('sbig')}<span class="lnk">${ICO.link}${DOM}</span></div>
      <div class="st st2"><div class="stb"><i class="on"></i><i class="on"></i><i></i></div><div class="stu"><i class="avi">${SG()}</i><b>${HAN}</b><span>5 h</span></div>
        <div class="poll"><p class="ff">${t('Which one do you prefer?', 'Quale preferisci?')}</p><span style="--p:64%">${t('Dark', 'Scuro')}<b>64%</b></span><span style="--p:36%">${t('Light', 'Chiaro')}<b>36%</b></span></div>${SG('sbig')}</div></div>`)}
    ${capitolo('c-web', t('Website', 'Sito'), t('Favicon in the tab, logo in the menu, colours and type on every page.', 'Favicon nella scheda, logo nel menù, colori e caratteri su ogni pagina.'), `<div class="br">
      <div class="brt"><span class="pallini"><i></i><i></i><i></i></span><div class="tab"><i class="fav">${SG()}</i>${NM}<em>×</em></div><div class="tab no">${t('New tab', 'Nuova scheda')}</div></div>
      <div class="bru"><span>${ICO.lucchetto}${DOM}</span></div>
      <div class="pag"><nav>${LG(100, 'nl')}<span>${[t('Work', 'Lavori'), t('Studio', 'Studio'), t('Journal', 'Diario')].map(x => `<a>${x}</a>`).join('')}<b>${t('Contact us', 'Contattaci')}</b></span></nav>
        <div class="eroe"><div><p class="ey">${t('Design studio', 'Studio di design')}</p><h4 class="ff">${t('Ideas that stay with people.', 'Idee che restano in testa.')}</h4>
          <p>${t('We design products, spaces and stories for brands that want to be remembered.', 'Progettiamo prodotti, spazi e storie per i marchi che vogliono farsi ricordare.')}</p><span class="bt"><b>${t('Start a project', 'Inizia un progetto')}</b><i>${t('See our work', 'Guarda i lavori')}</i></span></div>
          <div class="orb">${SG()}</div></div>
        <div class="num">${[['120+', t('projects delivered', 'progetti consegnati')], ['14', t('years of work', 'anni di lavoro')], ['4.9', t('average client rating', 'voto medio dei clienti')]].map(x => `<span><b class="ff">${x[0]}</b>${x[1]}</span>`).join('')}</div></div></div>`)}
    ${capitolo('c-merch', t('Merchandise', 'Gadget'), t('The same mark printed on fabric, paper and ceramic.', 'Lo stesso segno stampato su tessuto, carta e ceramica.'), `<div class="merch">
      <figure class="mx"><div class="ogg tee"><svg class="base" viewBox="0 0 240 260"><path d="M84 22C96 34 144 34 156 22L200 40C214 46 224 70 236 96L200 114L186 92L186 238C150 246 90 246 54 238L54 92L40 114L4 96C16 70 26 46 40 40Z" fill="var(--a)"/><path d="M84 22C96 40 144 40 156 22C150 31 138 37 120 37S90 31 84 22Z" fill="#000" opacity=".35"/></svg>
        <div class="print" style="left:50%;top:27%;width:30%;color:var(--b)">${LG(100)}</div>
        <svg class="luce" viewBox="0 0 240 260"><defs><linearGradient id="mk-tl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient><filter id="mk-sf"><feGaussianBlur stdDeviation="3"/></filter></defs><path d="M84 22C96 34 144 34 156 22L200 40C214 46 224 70 236 96L200 114L186 92L186 238C150 246 90 246 54 238L54 92L40 114L4 96C16 70 26 46 40 40Z" fill="url(#mk-tl)"/><g filter="url(#mk-sf)" stroke="#000" fill="none" opacity=".16" stroke-width="5"><path d="M74 130C82 170 80 205 70 236"/><path d="M168 120C160 160 164 200 172 236"/><path d="M40 52C52 70 56 84 54 100"/><path d="M200 52C188 70 184 84 186 100"/></g><g filter="url(#mk-sf)" stroke="#fff" fill="none" opacity=".12" stroke-width="6"><path d="M98 120C104 170 100 210 96 238"/></g></svg></div><figcaption>${t('T-shirt', 'Maglietta')}</figcaption></figure>
      <figure class="mx"><div class="ogg tote"><svg class="base" viewBox="0 0 240 260"><path d="M86 74C86 14 154 14 154 74" fill="none" stroke="#bfb39c" stroke-width="9"/><path d="M40 72L200 72L206 248L34 248Z" fill="#ebe3d3"/><path d="M40 72L200 72L201 84L39 84Z" fill="#000" opacity=".06"/><path d="M80 74C80 8 160 8 160 74" fill="none" stroke="#d8ccb4" stroke-width="10"/></svg>
        <div class="print" style="left:50%;top:52%;width:52%;color:var(--a)">${LG(100)}</div>
        <svg class="luce" viewBox="0 0 240 260"><defs><linearGradient id="mk-bl" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity=".1"/><stop offset=".65" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient><pattern id="mk-tr" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 0h3M0 0v3" stroke="#000" stroke-width=".4" opacity=".18"/></pattern><filter id="mk-sf2"><feGaussianBlur stdDeviation="4"/></filter></defs><path d="M40 72L200 72L206 248L34 248Z" fill="url(#mk-tr)"/><path d="M40 72L200 72L206 248L34 248Z" fill="url(#mk-bl)"/><path d="M60 90C70 160 66 210 58 246M178 96C172 160 176 210 186 246" stroke="#000" stroke-width="7" opacity=".1" filter="url(#mk-sf2)" fill="none"/></svg></div><figcaption>${t('Tote bag', 'Shopper in tela')}</figcaption></figure>
      <figure class="mx"><div class="ogg tazza"><svg class="base" viewBox="0 0 240 260"><path d="M68 70L172 70L160 236Q120 246 80 236Z" fill="var(--b)"/><path d="M73 122L167 122L162 186L78 186Z" fill="var(--a)"/><path d="M58 52Q120 40 182 52L178 72Q120 64 62 72Z" fill="var(--a)"/><path d="M64 44Q120 32 176 44L182 54Q120 44 58 54Z" fill="#000" opacity=".25"/><ellipse cx="120" cy="43" rx="56" ry="7" fill="var(--a)"/><ellipse cx="146" cy="42" rx="9" ry="2.4" fill="#000" opacity=".5"/></svg>
        <div class="print" style="left:50%;top:59%;width:15%;color:var(--d)">${SG()}</div>
        <svg class="luce" viewBox="0 0 240 260"><defs><linearGradient id="mk-cl" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".33" stop-color="#fff" stop-opacity=".34"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient></defs><path d="M68 70L172 70L160 236Q120 246 80 236Z" fill="url(#mk-cl)"/><path d="M58 52Q120 40 182 52L178 72Q120 64 62 72Z" fill="url(#mk-cl)"/></svg></div><figcaption>${t('Takeaway cup', 'Bicchiere da asporto')}</figcaption></figure>
      <figure class="mx"><div class="ogg berretto"><svg class="base" viewBox="0 0 240 200"><path d="M144 132C186 126 232 132 238 146C236 158 196 160 150 152Z" fill="var(--a)"/><path d="M144 132C186 126 232 132 238 146C222 140 186 138 150 142Z" fill="#000" opacity=".3"/><path d="M28 140C26 66 76 32 128 32C178 32 206 70 210 136C160 150 80 152 28 140Z" fill="var(--a)"/><circle cx="128" cy="33" r="6" fill="var(--a)"/></svg>
        <div class="print" style="left:61%;top:50%;width:20%;color:var(--d)">${SG()}</div>
        <svg class="luce" viewBox="0 0 240 200"><defs><radialGradient id="mk-pl" cx=".35" cy=".25" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient></defs><path d="M28 140C26 66 76 32 128 32C178 32 206 70 210 136C160 150 80 152 28 140Z" fill="url(#mk-pl)"/><g stroke="#000" opacity=".22" fill="none" stroke-width="1.2"><path d="M128 34C112 70 106 110 108 146"/><path d="M128 34C160 64 176 104 178 140"/><path d="M128 34C90 56 66 96 60 144"/></g><path d="M30 138C80 150 160 148 210 134" stroke="#000" opacity=".28" stroke-width="5" fill="none"/></svg></div><figcaption>${t('Cap', 'Cappellino')}</figcaption></figure></div>`)}
    ${capitolo('c-carta', t('Stationery', 'Cancelleria'), t('Letterhead, envelopes and an email signature, all from one system.', 'Carta intestata, buste e firma email, tutto dallo stesso sistema.'), `<div class="scrivania">
      <div class="a4"><div class="a4i"><div class="a4h">${LG(100, 'nl')}<address>Via Roma 12<br>20121 Milano<br>${DOM}</address></div>
        <p class="dt">${t('12 March 2027', '12 marzo 2027')}</p><p><b>${t('Dear Marco,', 'Caro Marco,')}</b></p>
        <p>${t('Thank you for meeting us last week. As promised, here is the plan for the new identity: the logo, the colours and the first applications, ready to review together.', 'grazie per l\'incontro della settimana scorsa. Come promesso, ecco il piano per la nuova identità: logo, colori e prime applicazioni, pronti da rivedere insieme.')}</p>
        <p>${t('We can start as soon as you give us the go-ahead.', 'Possiamo partire appena ci dai il via.')}</p><p class="fir">Sofia Neri<span>${t('Founder', 'Fondatrice')}</span></p><footer><i></i>${DOM}</footer></div></div>
      <div class="busta"><div class="bf">${LG(100, 'nl')}<p>Marco Bianchi<br>Corso Italia 8<br>00198 Roma</p><i class="fr2">${SG()}</i></div></div>
      <div class="busta re2"><i class="lembo"></i><i class="sig">${SG()}</i></div>
      <div class="firma"><p class="fm">${t('New message', 'Nuovo messaggio')}</p><p>${t('Thanks, talk soon.', 'Grazie, a presto.')}</p><div class="fs"><i>${SG()}</i><div><b>Sofia Neri</b><span>${t('Founder', 'Fondatrice')}, ${NM}</span><span>+39 02 1234 5678 · ${DOM}</span></div></div></div></div>`)}
    ${capitolo('c-pack', t('Packaging', 'Confezioni'), t('A box and a shopping bag that people keep.', 'Una scatola e una borsa che la gente tiene.'), `<div class="pack">
      <figure class="mx"><div class="scat"><div class="cubo"><div class="f fr3">${LG(64)}</div><div class="f fd3">${SG().repeat(6)}</div><div class="f ft3">${SG()}</div></div></div><figcaption>${t('Gift box', 'Scatola regalo')}</figcaption></figure>
      <figure class="mx"><div class="ogg borsa"><svg class="base" viewBox="0 0 240 280"><path d="M88 86C88 40 118 34 122 34C126 34 152 40 152 86" fill="none" stroke="var(--a)" stroke-width="4"/><path d="M168 82L204 94L202 256L170 264Z" fill="var(--d)"/><path d="M48 82L170 82L172 264L46 264Z" fill="var(--d)"/><path d="M48 82L170 82L170 98L48 98Z" fill="#000" opacity=".08"/><path d="M96 90C96 46 124 42 126 42C130 42 156 48 158 90" fill="none" stroke="var(--a)" stroke-width="4"/><circle cx="96" cy="90" r="3" fill="#000" opacity=".4"/><circle cx="158" cy="90" r="3" fill="#000" opacity=".4"/></svg>
        <div class="print" style="left:45.5%;top:62%;width:38%;color:var(--on-d)">${LG(100)}</div>
        <svg class="luce" viewBox="0 0 240 280"><defs><linearGradient id="mk-bg" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs><path d="M48 82L170 82L172 264L46 264Z" fill="url(#mk-bg)"/><path d="M168 82L204 94L202 256L170 264Z" fill="#000" opacity=".26"/><path d="M168 82L186 170L170 264" fill="none" stroke="#000" opacity=".12" stroke-width="1.5"/></svg></div><figcaption>${t('Shopping bag', 'Borsa')}</figcaption></figure></div>`)}
    ${capitolo('c-mondo', t('Out in the world', 'Nel mondo'), t('Shop sign, window and a van that people see across the street.', 'Insegna, vetrina e un furgone che si vede dall\'altra parte della strada.'), `<div class="mondo">
      <figure class="mx lungo"><div class="ogg neg"><svg class="base" viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="mk-mu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3ddd3"/><stop offset="1" stop-color="#cfc8bc"/></linearGradient><linearGradient id="mk-ve" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c3238"/><stop offset="1" stop-color="#14181b"/></linearGradient><radialGradient id="mk-ca" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient></defs>
        <rect width="600" height="360" fill="url(#mk-mu)"/>${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${18 + i * 40}H600" stroke="#000" opacity=".045"/>`).join('')}
        <rect x="64" y="64" width="472" height="268" fill="#a9a196"/><rect x="70" y="70" width="460" height="48" fill="var(--a)"/>
        ${Array.from({ length: 20 }, (_, i) => `<path d="M${70 + i * 23} 118h23v30a11.5 11.5 0 0 1-23 0z" fill="${i % 2 ? 'var(--b)' : 'var(--d)'}"/>`).join('')}
        <rect x="70" y="118" width="460" height="42" fill="url(#mk-aw)" opacity=".5"/><linearGradient id="mk-aw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
        <rect x="84" y="168" width="178" height="152" fill="url(#mk-ve)"/><rect x="84" y="168" width="178" height="152" fill="url(#mk-ca)"/><rect x="350" y="168" width="166" height="152" fill="url(#mk-ve)"/><rect x="350" y="168" width="166" height="152" fill="url(#mk-ca)"/>
        <rect x="276" y="168" width="60" height="164" fill="#1b1f23"/><rect x="282" y="174" width="48" height="152" fill="url(#mk-ve)"/><rect x="322" y="240" width="3" height="22" rx="1.5" fill="#c9cfd4"/>
        <path d="M100 168L150 168L96 320L84 320L84 210Z M190 168L214 168L150 320L126 320Z M366 168L410 168L362 320L350 320L350 220Z" fill="#fff" opacity=".07"/>
        <rect x="0" y="332" width="600" height="28" fill="#b9b2a7"/><path d="M0 332H600" stroke="#000" opacity=".15"/>
        <rect x="22" y="290" width="34" height="42" fill="#3a3f44"/><circle cx="39" cy="272" r="26" fill="#2e4a35"/><circle cx="28" cy="282" r="16" fill="#3b5e44"/><rect x="544" y="290" width="34" height="42" fill="#3a3f44"/><circle cx="561" cy="272" r="26" fill="#2e4a35"/><circle cx="572" cy="282" r="16" fill="#3b5e44"/></svg>
        <div class="print" style="left:50%;top:26.1%;width:44%;color:var(--b)">${LG(100)}</div>
        <div class="print vetro" style="left:72%;top:66%;width:13%">${SG()}</div>
        <div class="print orari" style="left:28.5%;top:62%;width:22%"><b>${NM}</b>${t('Mon to Sat', 'Lun - Sab')}<br>9:00 - 19:30</div></div><figcaption>${t('Storefront', 'Negozio')}</figcaption></figure>
      <figure class="mx lungo"><div class="ogg van"><svg class="base" viewBox="0 0 600 300"><defs><linearGradient id="mk-vb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient><linearGradient id="mk-vv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5d6a75"/><stop offset=".55" stop-color="#1c2328"/><stop offset="1" stop-color="#0d1114"/></linearGradient><radialGradient id="mk-ro" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#eef2f5"/><stop offset="1" stop-color="#6d7780"/></radialGradient></defs>
        <ellipse cx="300" cy="262" rx="270" ry="14" fill="#000" opacity=".22"/>
        <path d="M40 92Q42 60 72 58L382 58Q420 58 448 88L516 150Q560 160 562 192L562 228Q562 240 550 240L52 240Q38 240 38 228Z" fill="var(--b)"/>
        <path d="M38 200C200 150 360 236 562 176L562 228Q562 240 550 240L52 240Q38 240 38 228Z" fill="var(--a)"/><path d="M38 190C200 140 360 226 562 166" stroke="var(--d)" stroke-width="6" fill="none"/>
        <path d="M394 72L440 72L502 146L404 146Z" fill="url(#mk-vv)"/><path d="M330 72L382 72L394 146L330 146Z" fill="url(#mk-vv)"/>
        <path d="M40 92Q42 60 72 58L382 58Q420 58 448 88L516 150Q560 160 562 192L562 228Q562 240 550 240L52 240Q38 240 38 228Z" fill="url(#mk-vb)"/>
        <path d="M322 64V236M398 150V236" stroke="#000" opacity=".2" stroke-width="1.5"/><rect x="370" y="160" width="18" height="5" rx="2.5" fill="#000" opacity=".35"/><rect x="546" y="176" width="14" height="14" rx="3" fill="#fff4d6"/><rect x="500" y="124" width="10" height="20" rx="3" fill="#20262b"/>
        ${[140, 462].map(x => `<path d="M${x - 46} 240A46 46 0 0 1 ${x + 46} 240Z" fill="#000" opacity=".55"/><circle cx="${x}" cy="240" r="34" fill="#15181b"/><circle cx="${x}" cy="240" r="18" fill="url(#mk-ro)"/><circle cx="${x}" cy="240" r="5" fill="#2b3035"/>`).join('')}</svg>
        <div class="print" style="left:30%;top:41%;width:38%;color:var(--a)">${LG(100)}</div>
        <div class="print sito" style="left:30%;top:58%;width:30%;color:var(--a)">${DOM}</div></div><figcaption>${t('Van livery', 'Furgone')}</figcaption></figure></div>`)}
    ${capitolo('c-tipo', t('Typography', 'Caratteri'), t('Headlines in the brand typeface, body text that stays easy to read.', 'Titoli nel carattere del marchio, testo che resta facile da leggere.'), `<div class="tipo">
      <div class="aa"><b class="ff">Aa</b><dl><dt>${t('Typeface', 'Carattere')}</dt><dd class="fam"></dd><dt>${t('Style', 'Stile')}</dt><dd class="pes"></dd></dl></div>
      <div class="scala"><p class="t1 ff">${NM}</p><p class="t2 ff">${t('Built to be remembered.', 'Fatto per restare in mente.')}</p>
        <p class="t3">${t('Body text stays quiet and comfortable to read, so the brand speaks only where it matters: titles, numbers and short claims.', 'Il testo resta sobrio e comodo da leggere, così il marchio parla solo dove conta: titoli, numeri e frasi brevi.')}</p>
        <p class="t4 ff">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 &amp; @ ? ! €</p></div></div>`)}
    ${capitolo('c-col', t('Colour', 'Colore'), t('Each colour with its tints, and which pairs are safe for text (WCAG contrast).', 'Ogni colore con le sue tinte, e quali coppie vanno bene per il testo (contrasto WCAG).'), '<div class="pal"></div><div class="coppie"></div>')}
    ${capitolo('c-3d', t('Your logo in 3D', 'Il tuo logo in 3D'), t('Made live in your browser from the mark above. Spin it, then download it for 3D apps or for a 3D printer.', 'Creato dal vivo nel browser dal segno qui sopra. Giralo, poi scaricalo per i programmi 3D o per una stampante 3D.'), `<div class="tre">
      <div class="palco3" aria-label="${t('3D logo, drag to spin it', 'Logo 3D, trascina per girarlo')}"><p class="att">${t('The 3D model loads when you get here.', 'Il modello 3D si carica quando arrivi qui.')}</p></div>
      <div class="banco3"><label>${t('Depth', 'Spessore')}<input type="range" class="prof" min="4" max="60" value="22"></label>
        <div class="sel" role="group" aria-label="${t('Material', 'Materiale')}">${[t('Chrome', 'Cromo'), t('Brand colours', 'Colori del marchio'), t('Matte clay', 'Argilla opaca')].map((x, i) => `<button type="button" data-m="${i}" aria-pressed="${!i}">${x}</button>`).join('')}</div>
        <div class="sel" role="group" aria-label="${t('What to model', 'Cosa modellare')}">${[t('Logo', 'Logo'), t('Symbol only', 'Solo simbolo')].map((x, i) => `<button type="button" data-q="${i}" aria-pressed="${!i}">${x}</button>`).join('')}</div>
        <div class="giu3"><button type="button" class="glb">${t('Download 3D (.glb)', 'Scarica 3D (.glb)')}</button><button type="button" class="stl">${t('Download for 3D printing (.stl)', 'Scarica per stampa 3D (.stl)')}</button></div></div></div>`)}
    </div>`;
  const $ = s => host.querySelector(s), $$ = s => [...host.querySelectorAll(s)];
  const sicuro = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const segno = () => `<svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${SEGNI[S.s]()}</svg>`;
  const nome = () => S.nome.trim() || t('Name', 'Nome');
  const dominio = () => (nome().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '') || 'brand') + '.com';
  /* ogni logo riempie il suo spazio: si misura a 100 px e si scala */
  const SPAZI = [['.logo .lg', .72, .42], ['.fr .lg', .62, .2], ['.palo .lg', 0, 0]];
  const tela = document.createElement('canvas').getContext('2d');
  const adatta = () => {
    SPAZI.forEach(([q, w, h]) => {
      const x = $(q), box = q.startsWith('.palo') ? $('.insegna') : x.parentElement; x.style.fontSize = '100px'; const l = x.scrollWidth || 1;
      x.style.fontSize = Math.min(box.clientWidth * (w || .5) / l * 100, box.clientHeight * (h || .22)) + 'px';
    });
    /* i loghi del libro si adattano in CSS: serve la larghezza media di una lettera del nome, misurata qui */
    const f = FONT[S.f], n = nome(); tela.font = `${f[1]} 100px "${f[0]}"`; tela.fontStretch = STIRA[f[2]]; tela.letterSpacing = f[3] + 'em';
    host.style.setProperty('--k', (tela.measureText(n).width / 100 / n.length).toFixed(3)); host.style.setProperty('--n', n.length);
  };
  const disegna = () => {
    const n = sicuro(nome()), f = FONT[S.f], c = COL[S.c];
    host.style.cssText = `--a:${c[0]};--b:${c[1]};--d:${c[2]};--on-a:${inchiostro(c[0])};--on-b:${inchiostro(c[1])};--on-d:${inchiostro(c[2])};--ff:'${f[0]}',sans-serif;--fw:${f[1]};--fs:${f[2]}%;--ls:${f[3]}em`;
    $$('.lg').forEach(x => { x.innerHTML = `${segno()}<b>${n}</b>`; });
    $$('.sg').forEach(x => { x.innerHTML = segno(); });
    $('.re').innerHTML = $('.icona').innerHTML = segno(); $('.app span').textContent = nome();
    $$('.nm').forEach(x => { x.textContent = nome(); });
    $$('.dom').forEach(x => { x.textContent = dominio(); });
    $$('.han').forEach(x => { x.textContent = dominio().replace('.com', ''); });
    $$('.ini').forEach(x => { x.textContent = nome()[0].toUpperCase(); });
    $$('.fam').forEach(x => { x.textContent = f[0]; });
    $('.pes').textContent = t(`Weight ${f[1]}, width ${f[2]}%`, `Peso ${f[1]}, larghezza ${f[2]}%`);
    $('.motivo').innerHTML = Array.from({ length: 24 }, (_, i) => `<i style="transform:rotate(${(i * 90) % 360}deg)">${segno()}</i>`).join('');
    const uni = c.filter((x, i) => c.indexOf(x) === i);
    $('.tinte').innerHTML = uni.map(x => `<div style="background:${x};color:${inchiostro(x)}">${x.toUpperCase()}</div>`).join('');
    colori(c, uni);
    adatta();
    for (const k of 'sfc') $$(`[data-${k}]`).forEach(b => b.setAttribute('aria-pressed', +b.dataset[k] === S[k]));
    tre.aggiorna();
  };
  /* tavolozza estesa e coppie di contrasto */
  const colori = (c, uni) => {
    const RUOLO = [t('Primary', 'Principale'), t('Light', 'Chiaro'), t('Accent', 'Accento')];
    $('.pal').innerHTML = uni.map(x => { const i = c.indexOf(x), [r, g, b] = rgb(x); return `<div class="riga"><div class="cam" style="background:${x};color:${inchiostro(x)}"><b>${RUOLO[i]}</b><span>${x.toUpperCase()}<br>RGB ${r} ${g} ${b}</span></div><div class="sfum">${[.9, .75, .55, .35, .15, -.15, -.35, -.55, -.75].map(p => { const h = tinta(x, p); return `<i style="background:${h};color:${inchiostro(h)}" title="${h.toUpperCase()}"><span>${h.slice(1).toUpperCase()}</span></i>`; }).join('')}</div></div>`; }).join('');
    const visti = new Set(), cp = [[c[1], c[0]], [c[0], c[1]], [c[2], c[0]], [c[0], c[2]], [c[1], c[2]], [c[2], c[1]]].filter(([x, y]) => x !== y && !visti.has(x + y) && visti.add(x + y));
    $('.coppie').innerHTML = cp.map(([fg, bg]) => { const r = contrasto(fg, bg), v = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? t('AA large text', 'AA testo grande') : t('Not for text', 'Non per testo'); return `<div style="background:${bg};color:${fg}"><b class="ff">Aa</b><span>${r.toFixed(1)}:1</span><em class="${r < 3 ? 'no' : ''}">${v}</em></div>`; }).join('');
  };

  /* ---------- logo in 3D: il simbolo e il nome vengono ricalcati da un canvas ed estrusi ---------- */
  const tre = (() => {
    let R = null, fila = 0, ritardo = 0;
    const palco = $('.palco3'), cache = new Map();
    /* contorni di una figura disegnata su un canvas: bordi dei pixel, poi smussati e semplificati */
    const traccia = cv => {
      const W = cv.width, H = cv.height, dati = cv.getContext('2d').getImageData(0, 0, W, H).data, P = new Uint8Array(W * H);
      for (let i = 0; i < W * H; i++) P[i] = dati[i * 4 + 3] > 127;
      const pieno = (x, y) => x >= 0 && y >= 0 && x < W && y < H && P[y * W + x], da = new Map(), K = W + 1;
      const lato = (x1, y1, x2, y2) => { const k = y1 * K + x1, a = da.get(k); if (a) a.push(x2, y2); else da.set(k, [x2, y2]); };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (P[y * W + x]) {
        if (!pieno(x, y - 1)) lato(x, y, x + 1, y); if (!pieno(x + 1, y)) lato(x + 1, y, x + 1, y + 1);
        if (!pieno(x, y + 1)) lato(x + 1, y + 1, x, y + 1); if (!pieno(x - 1, y)) lato(x, y + 1, x, y);
      }
      const giri = [];
      for (const k0 of [...da.keys()]) while (da.get(k0)?.length) {
        let x = k0 % K, y = (k0 / K) | 0, dx = 0, dy = 0; const sx = x, sy = y, pt = [];
        for (let g = 0; g < 4e6; g++) {
          const k = y * K + x, a = da.get(k); if (!a || !a.length) break;
          let j = 0;
          if (a.length > 2) { let m = -9; for (let i = 0; i < a.length; i += 2) { const v = dx * (a[i + 1] - y) - dy * (a[i] - x); if (v > m) { m = v; j = i; } } }
          const nx = a[j], ny = a[j + 1]; a.splice(j, 2); if (!a.length) da.delete(k);
          pt.push([x, y]); dx = nx - x; dy = ny - y; x = nx; y = ny; if (x === sx && y === sy) break;
        }
        if (pt.length < 8) continue;
        const mezzo = pt.map((p, i) => { const q = pt[(i + 1) % pt.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
        let area = 0; for (let i = 0; i < mezzo.length; i++) { const p = mezzo[i], q = mezzo[(i + 1) % mezzo.length]; area += p[0] * q[1] - q[0] * p[1]; }
        if (Math.abs(area) > 12) giri.push(semplifica(mezzo, .55));
      }
      return giri;
    };
    /* Ramer-Douglas-Peucker su un anello chiuso */
    const semplifica = (p, tol) => {
      const n = p.length; let far = 0, fd = 0;
      for (let i = 1; i < n; i++) { const d = (p[i][0] - p[0][0]) ** 2 + (p[i][1] - p[0][1]) ** 2; if (d > fd) { fd = d; far = i; } }
      const tieni = new Uint8Array(n); tieni[0] = tieni[far] = 1;
      const pila = [[0, far], [far, n]];
      while (pila.length) {
        const [a, b] = pila.pop(), A = p[a], B = p[b % n], lx = B[0] - A[0], ly = B[1] - A[1], L = Math.hypot(lx, ly) || 1; let m = 0, mi = -1;
        for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i][0] - A[0]) * ly - (p[i][1] - A[1]) * lx) / L; if (d > m) { m = d; mi = i; } }
        if (m > tol) { tieni[mi] = 1; pila.push([a, mi], [mi, b]); }
      }
      return p.filter((_, i) => tieni[i]);
    };
    /* simbolo: 2,1 unità di altezza centrato in 0; nome: corpo 2 unità, dopo uno spazio come nel logo */
    const contorni = async () => {
      const ks = 's' + S.s, f = FONT[S.f], n = nome(), kt = `t${S.f}|${n}`;
      if (!cache.has(ks)) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 544; const im = new Image();
        im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 100 100" fill="#000">${SEGNI[S.s]()}</svg>`); await im.decode();
        cv.getContext('2d').drawImage(im, 16, 16, 512, 512);
        cache.set(ks, traccia(cv).map(l => l.map(([x, y]) => [(x - 16) / 512 * 2.1, 1.05 - (y - 16) / 512 * 2.1])));
      }
      if (!cache.has(kt)) {
        const car = `${f[1]} 200px "${f[0]}"`; await document.fonts.load(car, n);
        const cv = document.createElement('canvas'), c = cv.getContext('2d'), imposta = () => { c.font = car; c.fontStretch = STIRA[f[2]]; c.letterSpacing = f[3] + 'em'; };
        imposta(); cv.width = Math.ceil(c.measureText(n).width + 60); cv.height = 320; imposta(); c.textBaseline = 'middle'; c.fillText(n, 20, 160);
        cache.set(kt, traccia(cv).map(l => l.map(([x, y]) => [(x - 20) * .01 + 2.7, -(y - 160) * .01])));
      }
      return [cache.get(ks), cache.get(kt)];
    };
    const forme = (T, giri) => {
      const dentro = ([x, y], poly) => { let s = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) s = !s; } return s; };
      /* un contorno chiuso dentro un numero dispari di altri è un buco: vale qualunque sia il verso */
      const L = giri.map(g => { const v = g.map(p => new T.Vector2(p[0], p[1])); return { g, v, a: Math.abs(T.ShapeUtils.area(v)) }; });
      L.forEach(x => { x.fuori = L.filter(y => y !== x && y.a > x.a && dentro(x.g[0], y.g)); });
      const sh = L.filter(x => x.fuori.length % 2 === 0); sh.forEach(x => { x.s = new T.Shape(x.v); });
      for (const x of L) if (x.fuori.length % 2) { const c = x.fuori.filter(y => y.s).sort((p, q) => p.a - q.a)[0]; if (c) c.s.holes.push(new T.Path(x.v)); }
      return sh.map(x => x.s);
    };
    const costruisci = async () => {
      const mio = ++fila, [gs, gt] = await contorni(); if (mio !== fila || !R || signal.aborted) return;
      const T = THREE, prof = $('.prof').value / 100 * 2.1, opz = { depth: prof, bevelEnabled: true, bevelThickness: .05, bevelSize: .035, bevelSegments: 3, curveSegments: 4 };
      const geo = g => { const q = new T.ExtrudeGeometry(forme(T, g), opz); q.translate(0, 0, -prof / 2); return q; };
      R.ms.geometry.dispose(); R.mt.geometry.dispose(); R.ms.geometry = geo(gs); R.mt.geometry = geo(gt);
      R.mt.visible = !R.solo;
      /* misure sulla geometria, non sul mondo: il gruppo ruota e i pezzi erano già spostati */
      R.ms.geometry.computeBoundingBox(); R.mt.geometry.computeBoundingBox();
      const box = R.ms.geometry.boundingBox.clone(); if (R.mt.visible) box.union(R.mt.geometry.boundingBox);
      const c = box.getCenter(new T.Vector3()); R.ms.position.set(-c.x, -c.y, 0); R.mt.position.copy(R.ms.position);
      R.w = box.max.x - box.min.x; R.h = box.max.y - box.min.y; misura();
    };
    const materiali = () => {
      if (!R) return; const T = THREE, c = COL[S.c], m = R.m;
      const metti = (x, col, met, ruv) => { x.color.set(col).convertSRGBToLinear(); x.metalness = met; x.roughness = ruv; x.needsUpdate = true; };
      if (m === 0) { metti(R.ms.material, '#f2f5f7', 1, .1); metti(R.mt.material, '#f2f5f7', 1, .1); }
      if (m === 1) { metti(R.ms.material, c[2], .35, .32); metti(R.mt.material, c[1], .1, .38); }
      if (m === 2) { metti(R.ms.material, '#e9e6e0', 0, .88); metti(R.mt.material, '#e9e6e0', 0, .88); }
      R.ms.material.envMapIntensity = R.mt.material.envMapIntensity = m === 2 ? .35 : 1.1; void T;
    };
    function misura() {
      if (!R) return; const W = palco.clientWidth, H = palco.clientHeight; if (!W || !H) return;
      R.rend.setPixelRatio(Math.min(2, devicePixelRatio)); R.rend.setSize(W, H); R.cam.aspect = W / H;
      const fit = Math.max((R.w || 8) / R.cam.aspect, R.h || 2.4) / (2 * Math.tan(R.cam.fov * Math.PI / 360));
      R.dist = fit * 1.3 + 1.5; R.cam.updateProjectionMatrix();
    }
    const avvia = async () => {
      palco.querySelector('.att').textContent = t('Building your 3D logo…', 'Sto creando il tuo logo 3D…');
      try { await script(THREE_JS); } catch { palco.querySelector('.att').textContent = t('The 3D viewer did not load. Reload the page to try again.', 'Il visore 3D non si è caricato. Ricarica la pagina per riprovare.'); return; }
      const cielo = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'img/riflessi.jpg'; });
      if (signal.aborted) return;
      const T = THREE, rend = new T.WebGLRenderer({ antialias: true, alpha: true });
      rend.outputEncoding = T.sRGBEncoding; rend.toneMapping = T.ACESFilmicToneMapping; rend.toneMappingExposure = 1.1;
      const sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 200); let amb = null, tx = null;
      if (cielo) { tx = new T.Texture(cielo); tx.mapping = T.EquirectangularReflectionMapping; tx.encoding = T.sRGBEncoding; tx.needsUpdate = true; const pm = new T.PMREMGenerator(rend); amb = pm.fromEquirectangular(tx).texture; pm.dispose(); }
      const l1 = new T.DirectionalLight('#ffffff', 1.3), l2 = new T.DirectionalLight('#bcd4ea', .9), l3 = new T.PointLight('#ffffff', 1.2, 40); l1.position.set(-4, 6, 7); l2.position.set(6, 1, -5); sc.add(l1, l2, l3, new T.AmbientLight('#8fa6ba', .3));
      const mat = () => new T.MeshStandardMaterial({ envMap: amb, metalness: 1, roughness: .1 });
      const G = new T.Group(), ms = new T.Mesh(new T.BufferGeometry(), mat()), mt = new T.Mesh(new T.BufferGeometry(), mat()); G.add(ms, mt); sc.add(G);
      palco.querySelector('.att').remove(); palco.append(rend.domElement);
      R = { rend, sc, cam, G, ms, mt, amb, tx, m: 0, solo: false, rx: .12, ry: -.35, vx: 0, vy: 0, giu: null, tocca: 0, quando: 0, mouse: [9, 9] };
      const ro = new ResizeObserver(misura); ro.observe(palco); R.ro = ro;
      materiali(); await costruisci();
      on(palco, 'pointerdown', e => { R.giu = [e.clientX, e.clientY]; R.tocca = 1; palco.setPointerCapture(e.pointerId); });
      on(palco, 'pointermove', e => { const r = palco.getBoundingClientRect(); R.mouse = [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; if (!R.giu) return; const dx = e.clientX - R.giu[0], dy = e.clientY - R.giu[1]; R.vy = dx * .009; R.vx = dy * .006; R.ry += R.vy; R.rx += R.vx; R.giu = [e.clientX, e.clientY]; });
      const su = () => { R.giu = null; }; on(palco, 'pointerup', su); on(palco, 'pointercancel', su); on(palco, 'pointerleave', () => { R.mouse = [9, 9]; });
      ogni((dt, ora) => {
        if (!R) return;
        if (!R.giu) { R.ry += R.vy; R.rx += R.vx; R.vy *= Math.exp(-3.5 * dt); R.vx *= Math.exp(-3.5 * dt); if (!quieto && !R.tocca) R.ry += (Math.sin(ora * .5) * .55 - R.ry) * Math.min(1, dt * 1.2); R.rx += (Math.max(-.6, Math.min(.8, R.rx)) - R.rx) * Math.min(1, dt * 6); }
        if (R.tocca && !R.giu && (R.quando += dt) > 6) { R.tocca = 0; R.quando = 0; } if (R.giu) R.quando = 0;
        R.G.rotation.set(R.rx, R.ry, 0); cam.position.set(0, .25, R.dist || 12); cam.lookAt(0, 0, 0);
        l3.position.set(R.mouse[0] > 5 ? Math.sin(ora * .7) * 6 : R.mouse[0] * 7, R.mouse[1] > 5 ? 2 : R.mouse[1] * 5, 6);
        rend.render(sc, cam);
      });
    };
    const scarica = (blob, nomeFile) => { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = nomeFile; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
    const esporta = async tipo => {
      if (!R) return; const b = $(tipo === 'glb' ? '.glb' : '.stl'), prima = b.textContent; b.disabled = true; b.textContent = t('Preparing…', 'Preparo…');
      try {
        await script(tipo === 'glb' ? GLTF_JS : STL_JS);
        const T = THREE, g = new T.Group(), base = dominio().replace('.com', '');
        for (const m of [R.ms, R.mt]) if (m.visible) { const c = new T.Mesh(m.geometry, m.material); c.position.copy(m.position); g.add(c); }
        if (tipo === 'stl') { g.scale.setScalar(100 / R.w); g.updateMatrixWorld(true); scarica(new Blob([new T.STLExporter().parse(g, { binary: true })], { type: 'model/stl' }), `${base}-logo-3d.stl`); }
        else { g.scale.setScalar(.1 / R.w); g.updateMatrixWorld(true); await new Promise(ok => new T.GLTFExporter().parse(g, r => { scarica(new Blob([r], { type: 'model/gltf-binary' }), `${base}-logo-3d.glb`); ok(); }, { binary: true })); }
      } catch (e) { console.error('[nicoz] 3d', e); }
      b.disabled = false; b.textContent = prima;
    };
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); avvia(); } }, { root: view, rootMargin: '300px' });
    io.observe(palco);
    on($('.prof'), 'input', () => { clearTimeout(ritardo); ritardo = setTimeout(() => R && costruisci(), 90); });
    on($('.banco3'), 'click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) { $$('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (R) { R.m = +b.dataset.m; materiali(); } }
      if (b.dataset.q) { $$('[data-q]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (R) { R.solo = b.dataset.q === '1'; costruisci(); } }
      if (b.classList.contains('glb')) esporta('glb'); if (b.classList.contains('stl')) esporta('stl');
    });
    return {
      aggiorna() { if (!R) return; materiali(); clearTimeout(ritardo); ritardo = setTimeout(costruisci, 140); },
      chiudi() { io.disconnect(); clearTimeout(ritardo); if (!R) return; R.ro.disconnect(); R.ms.geometry.dispose(); R.mt.geometry.dispose(); R.ms.material.dispose(); R.mt.material.dispose(); R.amb?.dispose(); R.tx?.dispose(); R.rend.dispose(); R.rend.forceContextLoss?.(); R = null; }
    };
  })();

  disegna(); document.fonts.ready.then(adatta); document.fonts.addEventListener('loadingdone', adatta); const ro = new ResizeObserver(adatta); ro.observe($('.tavolo'));
  on($('form'), 'submit', e => e.preventDefault());
  on($('input'), 'input', e => { S.nome = e.target.value; disegna(); });
  /* il file del logo: PNG con il testo già disegnato, SVG con il carattere caricato da Google Fonts */
  const misuraNome = async () => { const f = FONT[S.f], n = nome(), car = `${f[1]} 200px "${f[0]}"`; await document.fonts.load(car, n); tela.font = car; tela.fontStretch = STIRA[f[2]]; tela.letterSpacing = f[3] + 'em'; return tela.measureText(n).width; };
  on(host, 'click', async e => {
    const b = e.target.closest('.pannello button'); if (!b) return;
    for (const k of 'sfc') if (b.dataset[k]) { S[k] = +b.dataset[k]; disegna(); }
    if (b.classList.contains('caso')) {
      const altro = (v, n) => (v + 1 + Math.floor(Math.random() * (n - 1))) % n;
      S.s = altro(S.s, SEGNI.length); S.f = altro(S.f, FONT.length); S.c = altro(S.c, COL.length); disegna();
      if (!quieto) $$('.tavolo > *').forEach((x, i) => x.animate([{ transform: 'scale(.94)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    }
    if (b.classList.contains('scarica')) {
      /* il testo diventa immagine dentro un PNG, così il file si vede uguale ovunque */
      const f = FONT[S.f], cv = document.createElement('canvas'), c = cv.getContext('2d'), n = nome();
      const car = `${f[1]} 200px "${f[0]}"`; await document.fonts.load(car, n);
      c.font = car; c.letterSpacing = f[3] + 'em'; const w = c.measureText(n).width; cv.width = 260 + w + 160; cv.height = 360;
      c.fillStyle = COL[S.c][0]; c.fillRect(0, 0, cv.width, 360);
      const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="170" height="170" viewBox="0 0 100 100" fill="${COL[S.c][1]}">${SEGNI[S.s]()}</svg>`); await im.decode();
      c.drawImage(im, 70, 95); c.font = car; c.fontStretch = STIRA[f[2]]; c.letterSpacing = f[3] + 'em'; c.fillStyle = COL[S.c][1]; c.textBaseline = 'middle'; c.fillText(n, 275, 190);
      const a = document.createElement('a'); a.download = `logo-${n.toLowerCase().replace(/\W+/g, '-')}.png`; a.href = cv.toDataURL('image/png'); a.click();
    }
    if (b.classList.contains('scarica-svg')) {
      const f = FONT[S.f], c = COL[S.c], n = nome(), w = await misuraNome(), W = Math.ceil(260 + w + 160);
      const fam = f[0] === 'Archivo' ? `Archivo:wdth,wght@${f[2]},${f[1]}` : `${f[0].replace(/ /g, '+')}:wght@${f[1]}`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="360" viewBox="0 0 ${W} 360"><style>@import url('https://fonts.googleapis.com/css2?family=${fam}&amp;display=block');</style><rect width="${W}" height="360" fill="${c[0]}"/><g transform="translate(70 95) scale(1.7)" fill="${c[1]}">${SEGNI[S.s]()}</g><text x="275" y="190" dominant-baseline="central" fill="${c[1]}" style="font-family:'${f[0]}';font-weight:${f[1]};font-stretch:${f[2]}%;font-size:200px;letter-spacing:${f[3]}em">${sicuro(n)}</text></svg>`;
      const a = document.createElement('a'), u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); a.download = `logo-${n.toLowerCase().replace(/\W+/g, '-')}.svg`; a.href = u; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    }
  });
  const carta = $('.carta'), gira = $('.gira');
  if (!quieto) { on(carta, 'pointermove', e => { const r = carta.getBoundingClientRect(); gira.style.transform = `rotateY(${((e.clientX - r.left) / r.width - .5) * 44}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 30}deg)`; }); on(carta, 'pointerleave', () => { gira.style.transform = ''; }); }
  on(carta, 'click', () => carta.classList.toggle('volta'));
  return () => { ro.disconnect(); document.fonts.removeEventListener('loadingdone', adatta); tre.chiudi(); };
};
