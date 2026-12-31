/* Oggetti 3D dal vivo: fotocamera, telefono e orologio si girano, si aprono, cambiano finitura.
   Modelli e riflessi vengono da Blender (camera3d.py e oggetti3d.py); ogni modello si scarica solo quando lo si sceglie. */
const THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', SRI = 'sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu';
const conThree = () => (window.THREE ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = THREE_URL; s.integrity = SRI; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = no; document.head.append(s); }));
export default async (host, { t, on, ogni, quieto, signal }) => {
  const NOMI = { 'retro': ['Back and screen', 'Dorso e schermo'], 'batteria': ['Battery', 'Batteria'], 'scheda': ['Main board', 'Scheda madre'], 'sensore': ['Sensor', 'Sensore'], 'telaio': ['Frame', 'Telaio'], 'frontale': ['Front, in leather', 'Frontale in pelle'], 'calotta': ['Top plate', 'Calotta'], 'ghiera tempi': ['Speed dial', 'Ghiera dei tempi'], 'scatto': ['Shutter button', 'Pulsante di scatto'], 'ghiera sinistra': ['Left dial', 'Ghiera sinistra'], 'baionetta': ['Lens mount', 'Baionetta'], 'barilotto': ['Lens barrel', 'Barilotto'], 'lente posteriore': ['Rear lens', 'Lente posteriore'], 'diaframma': ['Aperture blades', 'Lamelle del diaframma'], 'lente centrale': ['Middle lens', 'Lente centrale'], 'fuoco': ['Focus ring', 'Ghiera di messa a fuoco'], 'diaframmi': ['Aperture ring', 'Ghiera dei diaframmi'], 'lente frontale': ['Front lens', 'Lente frontale'], 'anello': ['Front ring', 'Anello frontale'],
    'schermo': ['Screen glass', 'Vetro dello schermo'], 'pannello': ['OLED panel', 'Pannello OLED'], 'tasti volume': ['Volume buttons', 'Tasti del volume'], 'tasto laterale': ['Side button', 'Tasto laterale'], 'motore': ['Haptic motor', 'Motore della vibrazione'], 'bobina': ['Wireless charging coil', 'Bobina di ricarica wireless'], 'dorso': ['Back glass', 'Vetro posteriore'], 'fotocamere': ['Triple camera', 'Tripla fotocamera'],
    'vetro': ['Sapphire glass', 'Vetro zaffiro'], 'cassa': ['Case', 'Cassa'], 'corona': ['Digital crown', 'Corona digitale'], 'sensori': ['Health sensors', 'Sensori della salute'], 'cinturino sopra': ['Strap', 'Cinturino'], 'cinturino sotto': ['Strap with buckle', 'Cinturino con fibbia'] };
  const FIN = [['cromo', t('Chrome', 'Cromo'), '#dfe5ea', '#c3ccd4', '#101215'], ['nero', t('Black', 'Nera'), '#4a5056', '#24282c', '#0b0c0e'], ['oro', t('Gold', 'Oro'), '#f2c572', '#d9a550', '#201109'], ['blu', t('Blue', 'Blu'), '#b9d4f5', '#3d6fb4', '#0a1526'], ['cuoio', t('Tan', 'Cuoio'), '#e6e2da', '#cfc6b8', '#8a4b22']];
  /* z = distanza della camera: chiuso, in più da aperto, e lo stesso su schermi stretti */
  const PROD = [
    { k: 'camera', file: 'dati/camera.json', n: t('Camera', 'Fotocamera'), z: [7.5, 5.2, 12.5, 9], az: t('Take a photo', 'Scatta') },
    { k: 'telefono', file: 'dati/telefono.json', n: t('Phone', 'Telefono'), z: [7.9, 4.4, 10, 7.4], az: t('Take a photo', 'Scatta una foto'), ui: 'schermo' },
    { k: 'orologio', file: 'dati/orologio.json', n: t('Watch', 'Orologio'), z: [8.4, 3.6, 12.5, 6], az: t('Check heart rate', 'Misura il battito'), ui: 'vetro' }
  ];
  host.innerHTML = `<div class="palco" aria-label="${t('3D object, drag to spin it', 'Oggetto 3D, trascina per girarlo')}"></div>
    <div class="prod" role="group" aria-label="${t('Object', 'Oggetto')}">${PROD.map((p, i) => `<button type="button" data-p="${i}" aria-pressed="${!i}">${p.n}</button>`).join('')}</div><p class="nome" role="status"></p>
    <div class="banco"><label><span>${t('Open it', 'Aprilo')}</span><input type="range" min="0" max="100" value="0" /></label>
    <div class="fin" role="group" aria-label="${t('Finish', 'Finitura')}">${FIN.map((f, i) => `<button type="button" data-f="${i}" aria-pressed="${!i}" aria-label="${f[1]}" title="${f[1]}"><i style="background:linear-gradient(135deg,${f[2]} 0 50%,${f[4]} 50%)"></i></button>`).join('')}</div>
    <button type="button" class="scatta">${PROD[0].az}</button></div><div class="flash"></div>`;
  const $ = s => host.querySelector(s), palco = $('.palco');
  const cache = {}, scarica = f => (cache[f] = cache[f] || fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.json(); }));
  const [, , cielo] = await Promise.all([conThree(), scarica(PROD[0].file), new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'img/riflessi.jpg'; })]);
  if (signal.aborted) return;
  const T = THREE, rend = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
  rend.outputEncoding = T.sRGBEncoding; rend.toneMapping = T.ACESFilmicToneMapping; rend.toneMappingExposure = 1.15; palco.append(rend.domElement);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
  const tx = new T.Texture(cielo); tx.mapping = T.EquirectangularReflectionMapping; tx.encoding = T.sRGBEncoding; tx.needsUpdate = true;
  const pm = new T.PMREMGenerator(rend); const amb = pm.fromEquirectangular(tx).texture; pm.dispose();
  /* luci dello studio: due strisce e una che segue il mouse */
  const l1 = new T.DirectionalLight('#ffffff', 1.5), l2 = new T.DirectionalLight('#bcd4ea', 1), l3 = new T.PointLight('#ffffff', 1.6, 30); l1.position.set(-5, 6, 6); l2.position.set(6, 2, -4); sc.add(l1, l2, l3, new T.AmbientLight('#8fa6ba', .25));
  const std = ({ color, ...o }) => { const m = new T.MeshPhysicalMaterial({ envMap: amb, envMapIntensity: 1.1, ...o }); if (color) m.color.set(color).convertSRGBToLinear(); return m; };
  const M = { cromo: std({ metalness: 1, roughness: .08 }), satin: std({ metalness: 1, roughness: .34 }), nero: std({ color: '#1a1d21', metalness: .9, roughness: .38 }), pelle: std({ envMapIntensity: .55, metalness: 0, roughness: .7, clearcoat: .15, clearcoatRoughness: .6 }), gomma: std({ color: '#0d0e10', metalness: 0, roughness: .6 }), oro: std({ color: '#e0a94e', metalness: 1, roughness: .2 }), scheda: std({ color: '#0f3a30', metalness: .1, roughness: .42 }), chip: std({ color: '#0b0c0e', metalness: .3, roughness: .32 }), schermo: std({ color: '#05070a', metalness: .2, roughness: .06, clearcoat: 1 }), sensore: std({ color: '#3b86c4', metalness: 1, roughness: .1 }), bianco: std({ color: '#f4f7f9', roughness: .5 }), vetro: std({ color: '#2f66ad', metalness: .85, roughness: .02, transparent: true, opacity: .42, clearcoat: 1, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.3 }), led: std({ color: '#1f9a48', emissive: new T.Color('#2bff6a'), emissiveIntensity: 1.3, roughness: .3 }) };
  /* grana della pelle */
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = Math.random() * 255 | 0; g.fillStyle = `rgba(${v},${v},${v},.4)`; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 3.5, 0, 7); g.fill(); } const b = new T.CanvasTexture(c); b.wrapS = b.wrapT = T.RepeatWrapping; M.pelle.bumpMap = b; M.pelle.bumpScale = .012; }
  const tinta = i => { const f = FIN[i]; [['cromo', 2], ['satin', 3], ['pelle', 4]].forEach(([k, j]) => M[k].color.set(f[j]).convertSRGBToLinear()); host.querySelectorAll('[data-f]').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }; tinta(0);

  /* ---------- schermi accesi: telefono e orologio disegnano la loro interfaccia su una tela ---------- */
  const tela = document.createElement('canvas'), g2 = tela.getContext('2d');
  const tondo = (x, y, w, h, r) => { g2.beginPath(); g2.moveTo(x + r, y); g2.arcTo(x + w, y, x + w, y + h, r); g2.arcTo(x + w, y + h, x, y + h, r); g2.arcTo(x, y + h, x, y, r); g2.arcTo(x, y, x + w, y, r); g2.closePath(); };
  const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';
  const ora = () => new Date().toLocaleTimeString(t('en-GB', 'it-IT'), { hour: '2-digit', minute: '2-digit' });
  const data = () => new Date().toLocaleDateString(t('en-GB', 'it-IT'), { weekday: 'long', day: 'numeric', month: 'long' });
  let azione = -9;   /* secondi dall'ultima pressione del pulsante */
  function telefono(w, h, s) {
    const g = g2, cam = s < 3.2;
    if (cam) {   /* app fotocamera: mirino con un paesaggio, griglia, scatto */
      const k = Math.max(0, 1 - s * 3), cielo = g.createLinearGradient(0, 0, 0, h); cielo.addColorStop(0, '#f6b26b'); cielo.addColorStop(.55, '#f7d9b0'); cielo.addColorStop(.56, '#3d5a73'); cielo.addColorStop(1, '#0f2233');
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = cielo; g.fillRect(0, h * .14, w, h * .66);
      g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(w * .62, h * .4, w * .09, 0, 7); g.fill();
      g.fillStyle = '#26384a'; g.beginPath(); g.moveTo(0, h * .5); for (let x = 0; x <= w; x += w / 8) g.lineTo(x, h * (.47 + .04 * Math.sin(x * .02))); g.lineTo(w, h * .56); g.lineTo(0, h * .56); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (const f of [1 / 3, 2 / 3]) { g.beginPath(); g.moveTo(w * f, h * .14); g.lineTo(w * f, h * .8); g.moveTo(0, h * (.14 + .66 * f)); g.lineTo(w, h * (.14 + .66 * f)); g.stroke(); }
      g.strokeStyle = '#ffd60a'; g.lineWidth = 4; const q = w * (.16 - .03 * Math.min(1, s * 2)); g.strokeRect(w * .42 - q / 2, h * .44 - q / 2, q, q);
      g.font = `600 ${w * .04}px ${FONT}`; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.45)'; tondo(w * .33, h * .74, w * .34, w * .09, w * .045); g.fill();
      ['.5', '1×', '2'].forEach((z, i) => { g.fillStyle = i === 1 ? '#ffd60a' : '#fff'; g.fillText(z, w * (.39 + i * .11), h * .74 + w * .06); });
      g.fillStyle = '#ffd60a'; g.font = `600 ${w * .045}px ${FONT}`; g.fillText(t('PHOTO', 'FOTO'), w / 2, h * .845); g.fillStyle = '#aaa'; g.fillText(t('VIDEO', 'VIDEO'), w * .28, h * .845); g.fillText(t('PORTRAIT', 'RITRATTO'), w * .74, h * .845);
      const pr = 1 - .12 * Math.exp(-((s - .15) ** 2) / .004); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h * .92, w * .085 * pr, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h * .92, w * .105, 0, 7); g.stroke();
      g.fillStyle = '#333'; tondo(w * .12, h * .895, w * .1, w * .1, 10); g.fill(); if (s > .3) { g.fillStyle = cielo; tondo(w * .125, h * .898, w * .09, w * .09, 8); g.fill(); }
      if (k > 0) { g.fillStyle = `rgba(255,255,255,${k})`; g.fillRect(0, 0, w, h); }
    } else {   /* schermata di blocco */
      const sf = g.createLinearGradient(0, 0, w * .4, h); sf.addColorStop(0, '#0b1230'); sf.addColorStop(.5, '#1d2f63'); sf.addColorStop(1, '#05060d'); g.fillStyle = sf; g.fillRect(0, 0, w, h);
      const bolla = (x, y, r, c) => { const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, c); rg.addColorStop(1, 'transparent'); g.fillStyle = rg; g.fillRect(0, 0, w, h); };
      const u = performance.now() / 4000; bolla(w * (.25 + .1 * Math.sin(u)), h * .62, w * .9, 'rgba(120,170,255,.55)'); bolla(w * (.85 + .08 * Math.cos(u)), h * .85, w * .8, 'rgba(255,110,190,.42)'); bolla(w * .7, h * .25, w * .6, 'rgba(210,230,255,.25)');
      g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `500 ${w * .052}px ${FONT}`; const d = data(); g.fillText(d.charAt(0).toUpperCase() + d.slice(1), w / 2, h * .17);
      g.fillStyle = '#fff'; g.font = `200 ${w * .27}px ${FONT}`; g.fillText(ora(), w / 2, h * .32);
      g.fillStyle = 'rgba(255,255,255,.16)'; tondo(w * .08, h * .4, w * .84, h * .1, w * .06); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `600 ${w * .045}px ${FONT}`; g.fillText('Nicoz', w * .27, h * .44); g.font = `400 ${w * .04}px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText(t('Your 3D render is ready', 'Il tuo render 3D è pronto'), w * .27, h * .475);
      g.fillStyle = '#f5f7fa'; tondo(w * .12, h * .418, w * .11, w * .11, w * .03); g.fill(); g.fillStyle = '#0c0d0f'; g.font = `800 ${w * .07}px ${FONT}`; g.textAlign = 'center'; g.fillText('N', w * .175, h * .418 + w * .08);
      for (const [x, ic] of [[.18, '◐'], [.82, '◉']]) { g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(w * x, h * .9, w * .075, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `400 ${w * .07}px ${FONT}`; g.fillText(ic, w * x, h * .9 + w * .025); }
    }
    g.fillStyle = '#000'; tondo(w * .34, h * .022, w * .32, w * .085, w * .0425); g.fill();   /* isola in alto */
    g.fillStyle = cam ? '#fff' : 'rgba(255,255,255,.9)'; tondo(w * .33, h * .975, w * .34, 6, 3); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `600 ${w * .042}px ${FONT}`; g.fillText(ora(), w * .1, h * .045); g.textAlign = 'right'; g.fillText('100%', w * .9, h * .045);
  }
  function orologio(w, h, s) {
    const g = g2; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
    if (s < 4.5) {   /* battito: cuore che pulsa, numero e tracciato */
      const b = 74 + Math.round(3 * Math.sin(s * 1.3)), fase = (s * b / 60) % 1, p = 1 + .16 * Math.exp(-fase * 9);
      g.save(); g.translate(w / 2, h * .32); g.scale(p * w / 500, p * w / 500); g.fillStyle = '#ff2d55'; g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-90, -20, -50, -90, 0, -45); g.bezierCurveTo(50, -90, 90, -20, 0, 40); g.fill(); g.restore();
      g.fillStyle = '#fff'; g.font = `600 ${w * .2}px ${FONT}`; g.fillText(s < .8 ? '--' : b, w / 2, h * .66); g.fillStyle = '#ff6b81'; g.font = `600 ${w * .065}px ${FONT}`; g.fillText(t('BPM', 'BPM'), w / 2, h * .74);
      g.strokeStyle = '#ff2d55'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= w; x += 4) { const u = ((x / w) * 2.4 - s * 1.25) % 1, v = u < 0 ? u + 1 : u, y = v > .45 && v < .5 ? -Math.sin((v - .45) / .05 * Math.PI) * 50 : v > .5 && v < .53 ? 14 : 0; x ? g.lineTo(x, h * .86 + y * w / 500) : g.moveTo(x, h * .86); } g.stroke();
    } else {   /* quadrante: anelli dell'attività e ora */
      const c = [w / 2, h * .38], R = w * .3;
      [['#fa114f', .82, R], ['#a6ff00', .64, R * .78], ['#00d8ff', .46, R * .56]].forEach(([col, v, r]) => { g.lineWidth = w * .055; g.lineCap = 'round'; g.strokeStyle = col + '40'; g.beginPath(); g.arc(...c, r, 0, 7); g.stroke(); g.strokeStyle = col; g.beginPath(); g.arc(...c, r, -Math.PI / 2, -Math.PI / 2 + v * 6.283); g.stroke(); });
      g.fillStyle = '#fff'; g.font = `600 ${w * .19}px ${FONT}`; g.fillText(ora(), w / 2, h * .9); g.fillStyle = '#ff9f0a'; g.font = `600 ${w * .055}px ${FONT}`; const d = data(); g.fillText(d.charAt(0).toUpperCase() + d.slice(1).split(' ').slice(0, 2).join(' '), w / 2, h * .74);
    }
  }
  let ui = null, uiPassato = -1;
  const accendi = (p, gruppo) => {
    /* il piano con l'interfaccia sta appena davanti al vetro, nel suo pezzo */
    const bb = new T.Box3(); gruppo.children.forEach(m => { m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox); });
    const w = (bb.max.x - bb.min.x) * .975, h = (bb.max.y - bb.min.y) * .975, k = p.k === 'telefono' ? 640 : 520;
    tela.width = k; tela.height = Math.round(k * h / w);
    const tex = new T.CanvasTexture(tela); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }), m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    m.position.set((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, bb.max.z + .003); m.userData.p = gruppo; gruppo.add(m);
    ui = { m, tex, k: p.k, w: tela.width, h: tela.height, r: p.k === 'telefono' ? .17 : .27 };
  };
  const disegnaUI = (ora_) => {
    if (!ui) return; const s = ora_ - azione, vivo = s < 5; const sec = Math.floor(ora_); if (!vivo && (ui.k === 'orologio' ? sec === uiPassato : ora_ - uiPassato < .1)) return; uiPassato = ui.k === 'orologio' ? sec : ora_;
    const { w, h } = ui; g2.save(); g2.clearRect(0, 0, w, h); tondo(0, 0, w, h, w * ui.r); g2.clip();
    (ui.k === 'telefono' ? telefono : orologio)(w, h, s); g2.restore(); ui.tex.needsUpdate = true;
  };

  /* ---------- caricamento dei modelli ---------- */
  const buf = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  let G = null, P = [], prod = PROD[0], centro = new T.Vector3(), media = new T.Vector3(), giro = 0;
  const costruisci = (p, dati) => {
    const nuovo = new T.Group(), parti = [];
    for (const d of dati) {
      const g = new T.Group(); g.userData = { nome: d.nome, d: new T.Vector3(...d.d).multiplyScalar(.8) }; nuovo.add(g); parti.push(g);
      for (const x of d.g) { const q = new T.BufferGeometry(), pos = Float32Array.from(new Int16Array(buf(x.p)), v => v / 9000); q.setAttribute('position', new T.BufferAttribute(pos, 3)); q.setAttribute('normal', new T.BufferAttribute(new Int8Array(buf(x.n)), 3, true)); q.setIndex(new T.BufferAttribute(new Uint16Array(buf(x.i)), 1));
        if (x.m === 'pelle') { const uv = new Float32Array(pos.length / 3 * 2); for (let i = 0; i < pos.length / 3; i++) { uv[i * 2] = (pos[i * 3] + pos[i * 3 + 2]) * 1.3; uv[i * 2 + 1] = pos[i * 3 + 1] * 1.3; } q.setAttribute('uv', new T.BufferAttribute(uv, 2)); }
        const m = new T.Mesh(q, M[x.m] || M.nero); m.userData.p = g; if (x.m === 'vetro') m.renderOrder = 2; g.add(m); }
    }
    /* centro dell'oggetto chiuso e spostamento medio dei pezzi, per tenerlo in mezzo mentre si apre */
    const bb = new T.Box3(); nuovo.traverse(o => { if (o.geometry) { o.geometry.computeBoundingBox(); bb.union(o.geometry.boundingBox); } }); bb.getCenter(centro);
    media.set(0, 0, 0); parti.forEach(g => media.add(g.userData.d)); media.divideScalar(parti.length);
    if (G) { sc.remove(G); G.traverse(o => o.geometry?.dispose()); } if (ui) { ui.tex.dispose(); ui.m.material.dispose(); ui = null; }
    G = nuovo; P = parti; sc.add(G);
    if (p.ui) accendi(p, P.find(g => g.userData.nome === p.ui));
  };
  costruisci(prod, await scarica(prod.file));

  let W, H; const misura = () => { W = palco.clientWidth; H = palco.clientHeight; if (!W || !H) return; rend.setPixelRatio(Math.min(2, devicePixelRatio)); rend.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(misura); ro.observe(palco); misura();
  let rx = .16, ry = -.5, vx = 0, vy = 0, apri = 0, vuole = 0, giu = null, mosso = 0, scelto = null, tocca = 0, timer = []; const mouse = new T.Vector2(9, 9), ray = new T.Raycaster();
  const mostraApertura = (a, b) => { timer.forEach(clearTimeout); if (quieto) return; timer = [setTimeout(() => { if (!tocca && !signal.aborted) { vuole = 1; $('input').value = 100; } }, a), setTimeout(() => { if (!tocca && !signal.aborted && vuole === 1) { vuole = 0; $('input').value = 0; } }, b)]; };
  const scegli = async i => {
    const p = PROD[i], mio = ++giro; host.querySelectorAll('[data-p]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    $('.scatta').textContent = p.az; $('.nome').textContent = t('Loading…', 'Caricamento…'); host.classList.add('carica');
    let dati; try { dati = await scarica(p.file); } catch { if (mio === giro) $('.nome').textContent = t('This model did not load. Try again.', 'Il modello non si è caricato. Riprova.'); host.classList.remove('carica'); return; }
    if (mio !== giro || signal.aborted) return;
    prod = p; scelto = null; azione = -9; costruisci(p, dati); $('.nome').textContent = ''; host.classList.remove('carica');
    if (!quieto) G.scale.setScalar(.86);
    mostraApertura(700, 3600);
  };
  const punta = e => { const r = palco.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); };
  on(palco, 'pointerdown', e => { punta(e); giu = [e.clientX, e.clientY]; mosso = 0; tocca = 1; palco.setPointerCapture(e.pointerId); });
  on(palco, 'pointermove', e => { punta(e); if (!giu) return; const dx = e.clientX - giu[0], dy = e.clientY - giu[1]; mosso += Math.abs(dx) + Math.abs(dy); vy = dx * .009; vx = dy * .006; ry += vy; rx += vx; giu = [e.clientX, e.clientY]; });
  on(palco, 'pointerup', () => { if (giu && mosso < 8) { ray.setFromCamera(mouse, cam); const h = ray.intersectObjects(G.children, true)[0]; scelto = h && scelto !== h.object.userData.p ? h.object.userData.p : null; const n = scelto && NOMI[scelto.userData.nome]; $('.nome').textContent = n ? t(...n) : ''; if (scelto && vuole < .4) { vuole = .75; $('input').value = 75; } } giu = null; });
  on(palco, 'pointercancel', () => { giu = null; });
  on($('input'), 'input', e => { vuole = e.target.value / 100; });
  on(host, 'click', e => {
    const b = e.target.closest('[data-f]'); if (b) tinta(+b.dataset.f);
    const pb = e.target.closest('[data-p]'); if (pb && PROD[+pb.dataset.p] !== prod) scegli(+pb.dataset.p);
    if (e.target.closest('.scatta')) {
      azione = performance.now() / 1000;
      if (prod.k === 'camera') { const s = P.find(p => p.userData.nome === 'scatto'); if (s) s.userData.giu = 1; }
      if (prod.k !== 'orologio') $('.flash').animate([{ opacity: 0 }, { opacity: quieto ? .3 : .95 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
      if (prod.k === 'telefono') { vuole = 0; $('input').value = 0; ry = -.2; rx = .08; vx = vy = 0; tocca = 1; }
      if (prod.k === 'orologio') { vuole = 0; $('input').value = 0; ry = -.15; rx = .1; vx = vy = 0; tocca = 1; }
    }
  });
  let quando = 0;
  ogni((dt, ora_) => {
    apri += (vuole - apri) * Math.min(1, dt * 5);
    if (!giu) { ry += vy; rx += vx; vy *= Math.exp(-3.5 * dt); vx *= Math.exp(-3.5 * dt); if (!quieto && !tocca) ry += (-.42 + Math.sin(ora_ * .45) * .75 - ry) * Math.min(1, dt * 1.4); rx += (Math.max(-.7, Math.min(1.1, rx)) - rx) * Math.min(1, dt * 6); }
    if (tocca && !giu && (quando += dt) > 7) { tocca = 0; quando = 0; } if (giu) quando = 0;
    const stretto = W / H < .9; G.rotation.set(rx, ry, 0); G.scale.setScalar(G.scale.x + (1 - G.scale.x) * Math.min(1, dt * 6));
    for (const p of P) { const u = p.userData; u.giu = (u.giu || 0) * Math.exp(-9 * dt); u.su = (u.su || 0) + ((p === scelto ? 1 : 0) - (u.su || 0)) * Math.min(1, dt * 7); p.position.copy(u.d).multiplyScalar(apri); p.position.y -= u.giu * .07; p.scale.setScalar(1 + u.su * .16); }
    /* il centro si sposta con i pezzi aperti */
    const off = prod.k === 'camera' ? new T.Vector3(0, -.1 - .35 * apri, -.75 - .62 * apri) : centro.clone().addScaledVector(media, apri).negate();
    G.position.copy(off.multiplyScalar(G.scale.x).applyEuler(G.rotation));
    const z = prod.z, d = (stretto ? z[2] : z[0]) + apri * (stretto ? z[3] : z[1]); cam.position.set(0, .3, d); cam.lookAt(0, 0, 0);
    l3.position.set(mouse.x > 5 ? Math.sin(ora_ * .6) * 5 : mouse.x * 6, mouse.y > 5 ? 2 : mouse.y * 5, 6);
    disegnaUI(ora_);
    rend.render(sc, cam);
  });
  mostraApertura(1600, 5200);
  return () => { timer.forEach(clearTimeout); ro.disconnect(); amb.dispose(); tx.dispose(); G.traverse(o => o.geometry?.dispose()); if (ui) ui.tex.dispose(); Object.values(M).forEach(m => m.dispose()); rend.dispose(); rend.forceContextLoss?.(); };
};
