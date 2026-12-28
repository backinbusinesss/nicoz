/* La fotocamera dal vivo: si gira, si apre, cambia finitura. Modello e riflessi vengono da Blender (camera3d.py). */
const THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', SRI = 'sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu';
const conThree = () => (window.THREE ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = THREE_URL; s.integrity = SRI; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = no; document.head.append(s); }));
export default async (host, { t, on, ogni, quieto, signal }) => {
  const NOMI = { 'retro': ['Back and screen', 'Dorso e schermo'], 'batteria': ['Battery', 'Batteria'], 'scheda': ['Main board', 'Scheda madre'], 'sensore': ['Sensor', 'Sensore'], 'telaio': ['Frame', 'Telaio'], 'frontale': ['Front, in leather', 'Frontale in pelle'], 'calotta': ['Top plate', 'Calotta'], 'ghiera tempi': ['Speed dial', 'Ghiera dei tempi'], 'scatto': ['Shutter button', 'Pulsante di scatto'], 'ghiera sinistra': ['Left dial', 'Ghiera sinistra'], 'baionetta': ['Lens mount', 'Baionetta'], 'barilotto': ['Lens barrel', 'Barilotto'], 'lente posteriore': ['Rear lens', 'Lente posteriore'], 'diaframma': ['Aperture blades', 'Lamelle del diaframma'], 'lente centrale': ['Middle lens', 'Lente centrale'], 'fuoco': ['Focus ring', 'Ghiera di messa a fuoco'], 'diaframmi': ['Aperture ring', 'Ghiera dei diaframmi'], 'lente frontale': ['Front lens', 'Lente frontale'], 'anello': ['Front ring', 'Anello frontale'] };
  const FIN = [['cromo', t('Chrome', 'Cromo'), '#dfe5ea', '#c3ccd4', '#101215'], ['nero', t('Black', 'Nera'), '#4a5056', '#24282c', '#0b0c0e'], ['oro', t('Gold', 'Oro'), '#f2c572', '#d9a550', '#201109'], ['blu', t('Blue', 'Blu'), '#b9d4f5', '#3d6fb4', '#0a1526'], ['cuoio', t('Tan', 'Cuoio'), '#e6e2da', '#cfc6b8', '#8a4b22']];
  host.innerHTML = `<div class="palco" aria-label="${t('3D camera, drag to spin it', 'Fotocamera 3D, trascina per girarla')}"></div><p class="nome" role="status"></p>
    <div class="banco"><label><span>${t('Open it', 'Aprila')}</span><input type="range" min="0" max="100" value="0" /></label>
    <div class="fin" role="group" aria-label="${t('Finish', 'Finitura')}">${FIN.map((f, i) => `<button type="button" data-f="${i}" aria-pressed="${!i}" aria-label="${f[1]}" title="${f[1]}"><i style="background:linear-gradient(135deg,${f[2]} 0 50%,${f[4]} 50%)"></i></button>`).join('')}</div>
    <button type="button" class="scatta">${t('Take a photo', 'Scatta')}</button></div><div class="flash"></div>`;
  const $ = s => host.querySelector(s), palco = $('.palco');
  const [, dati, cielo] = await Promise.all([conThree(), fetch('dati/camera.json').then(r => r.json()), new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'img/riflessi.jpg'; })]);
  if (signal.aborted) return;
  const T = THREE, rend = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
  rend.outputEncoding = T.sRGBEncoding; rend.toneMapping = T.ACESFilmicToneMapping; rend.toneMappingExposure = 1.15; palco.append(rend.domElement);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
  const tx = new T.Texture(cielo); tx.mapping = T.EquirectangularReflectionMapping; tx.encoding = T.sRGBEncoding; tx.needsUpdate = true;
  const pm = new T.PMREMGenerator(rend); const amb = pm.fromEquirectangular(tx).texture; pm.dispose();
  /* luci dello studio: due strisce e una che segue il mouse */
  const l1 = new T.DirectionalLight('#ffffff', 1.5), l2 = new T.DirectionalLight('#bcd4ea', 1), l3 = new T.PointLight('#ffffff', 1.6, 30); l1.position.set(-5, 6, 6); l2.position.set(6, 2, -4); sc.add(l1, l2, l3, new T.AmbientLight('#8fa6ba', .25));
  const std = ({ color, ...o }) => { const m = new T.MeshPhysicalMaterial({ envMap: amb, envMapIntensity: 1.1, ...o }); if (color) m.color.set(color).convertSRGBToLinear(); return m; };
  const M = { cromo: std({ metalness: 1, roughness: .08 }), satin: std({ metalness: 1, roughness: .34 }), nero: std({ color: '#1a1d21', metalness: .9, roughness: .38 }), pelle: std({ envMapIntensity: .55, metalness: 0, roughness: .7, clearcoat: .15, clearcoatRoughness: .6 }), gomma: std({ color: '#0d0e10', metalness: 0, roughness: .6 }), oro: std({ color: '#e0a94e', metalness: 1, roughness: .2 }), scheda: std({ color: '#0f3a30', metalness: .1, roughness: .42 }), chip: std({ color: '#0b0c0e', metalness: .3, roughness: .32 }), schermo: std({ color: '#05070a', metalness: .2, roughness: .06, clearcoat: 1 }), sensore: std({ color: '#3b86c4', metalness: 1, roughness: .1 }), bianco: std({ color: '#f4f7f9', roughness: .5 }), vetro: std({ color: '#2f66ad', metalness: .85, roughness: .02, transparent: true, opacity: .42, clearcoat: 1, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.3 }) };
  /* grana della pelle */
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = Math.random() * 255 | 0; g.fillStyle = `rgba(${v},${v},${v},.4)`; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 3.5, 0, 7); g.fill(); } const b = new T.CanvasTexture(c); b.wrapS = b.wrapT = T.RepeatWrapping; M.pelle.bumpMap = b; M.pelle.bumpScale = .012; }
  const buf = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, G = new T.Group(), P = []; sc.add(G);
  for (const d of dati) {
    const g = new T.Group(); g.userData = { nome: d.nome, d: new T.Vector3(...d.d).multiplyScalar(.8) }; G.add(g); P.push(g);
    for (const x of d.g) { const q = new T.BufferGeometry(), pos = Float32Array.from(new Int16Array(buf(x.p)), v => v / 9000); q.setAttribute('position', new T.BufferAttribute(pos, 3)); q.setAttribute('normal', new T.BufferAttribute(new Int8Array(buf(x.n)), 3, true)); q.setIndex(new T.BufferAttribute(new Uint16Array(buf(x.i)), 1));
      if (x.m === 'pelle') { const uv = new Float32Array(pos.length / 3 * 2); for (let i = 0; i < pos.length / 3; i++) { uv[i * 2] = (pos[i * 3] + pos[i * 3 + 2]) * 1.3; uv[i * 2 + 1] = pos[i * 3 + 1] * 1.3; } q.setAttribute('uv', new T.BufferAttribute(uv, 2)); }
      const m = new T.Mesh(q, M[x.m]); m.userData.p = g; if (x.m === 'vetro') m.renderOrder = 2; g.add(m); }
  }
  const tinta = i => { const f = FIN[i]; [['cromo', 2], ['satin', 3], ['pelle', 4]].forEach(([k, j]) => M[k].color.set(f[j]).convertSRGBToLinear()); host.querySelectorAll('[data-f]').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }; tinta(0);

  let W, H; const misura = () => { W = palco.clientWidth; H = palco.clientHeight; if (!W || !H) return; rend.setPixelRatio(Math.min(2, devicePixelRatio)); rend.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(misura); ro.observe(palco); misura();
  let rx = .16, ry = -.5, vx = 0, vy = 0, apri = 0, vuole = 0, giu = null, mosso = 0, scelto = null, tocca = 0; const mouse = new T.Vector2(9, 9), ray = new T.Raycaster();
  on(palco, 'pointerdown', e => { giu = [e.clientX, e.clientY]; mosso = 0; tocca = 1; palco.setPointerCapture(e.pointerId); });
  on(palco, 'pointermove', e => { const r = palco.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); if (!giu) return; const dx = e.clientX - giu[0], dy = e.clientY - giu[1]; mosso += Math.abs(dx) + Math.abs(dy); vy = dx * .009; vx = dy * .006; ry += vy; rx += vx; giu = [e.clientX, e.clientY]; });
  on(palco, 'pointerup', () => { if (giu && mosso < 8) { ray.setFromCamera(mouse, cam); const h = ray.intersectObjects(G.children, true)[0]; scelto = h && scelto !== h.object.userData.p ? h.object.userData.p : null; $('.nome').textContent = scelto ? t(...NOMI[scelto.userData.nome]) : ''; if (scelto && vuole < .4) { vuole = .75; $('input').value = 75; } } giu = null; });
  on(palco, 'pointercancel', () => { giu = null; });
  on($('input'), 'input', e => { vuole = e.target.value / 100; });
  on(host, 'click', e => { const b = e.target.closest('[data-f]'); if (b) tinta(+b.dataset.f); if (e.target.closest('.scatta')) { const s = P.find(p => p.userData.nome === 'scatto'); s.userData.giu = 1; $('.flash').animate([{ opacity: 0 }, { opacity: quieto ? .3 : .95 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }); } });
  let quando = 0;
  ogni((dt, ora) => {
    apri += (vuole - apri) * Math.min(1, dt * 5);
    if (!giu) { ry += vy; rx += vx; vy *= Math.exp(-3.5 * dt); vx *= Math.exp(-3.5 * dt); if (!quieto && !tocca) ry += (-.42 + Math.sin(ora * .45) * .75 - ry) * Math.min(1, dt * 1.4); rx += (Math.max(-.7, Math.min(1.1, rx)) - rx) * Math.min(1, dt * 6); }
    if (tocca && !giu && (quando += dt) > 7) { tocca = 0; quando = 0; } if (giu) quando = 0;
    const stretto = W / H < .9; G.rotation.set(rx, ry, 0);
    for (const p of P) { const u = p.userData; u.giu = (u.giu || 0) * Math.exp(-9 * dt); u.su = (u.su || 0) + ((p === scelto ? 1 : 0) - (u.su || 0)) * Math.min(1, dt * 7); p.position.copy(u.d).multiplyScalar(apri); p.position.y -= u.giu * .07; const s = 1 + u.su * .16; p.scale.setScalar(s); if (scelto) p.position.z -= u.su * 0; }
    /* il centro si sposta con i pezzi aperti */
    const off = new T.Vector3(0, -.1 - .35 * apri, -.75 - .62 * apri).applyEuler(G.rotation); G.position.copy(off);
    const z = (stretto ? 12.5 : 7.5) + apri * (stretto ? 9 : 5.2); cam.position.set(0, .3, z); cam.lookAt(0, 0, 0);
    l3.position.set(mouse.x > 5 ? Math.sin(ora * .6) * 5 : mouse.x * 6, mouse.y > 5 ? 2 : mouse.y * 5, 6);
    rend.render(sc, cam);
  });
  if (!quieto) { setTimeout(() => { if (!tocca && !signal.aborted) { vuole = 1; $('input').value = 100; } }, 1600); setTimeout(() => { if (!tocca && !signal.aborted && vuole === 1) { vuole = 0; $('input').value = 0; } }, 5200); }
  return () => { ro.disconnect(); amb.dispose(); tx.dispose(); G.traverse(o => o.geometry?.dispose()); Object.values(M).forEach(m => m.dispose()); rend.dispose(); rend.forceContextLoss?.(); };
};
