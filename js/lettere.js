/* Le lettere 3D della home: si afferrano, si lanciano, saltano al clic.
   Three.js r128 (caricato prima di questo file). Niente WebGL: resta l'immagine di riserva. */
(() => {
  const box = document.getElementById('lettere');
  if (!box || typeof THREE === 'undefined') return;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch { return; }
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  box.appendChild(renderer.domElement);
  box.classList.add('viva');

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 100);

  /* riflessi: un piccolo studio fotografico fatto di pannelli luminosi */
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x8f8a80);
  const pannello = (x, y, z, w, h, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m);
  };
  pannello(-6, 7, 5, 6, 3, 5); pannello(7, 3, 4, 1.4, 8, 4); pannello(0, 9, -3, 9, 2, 3); pannello(0, -8, 0, 20, 20, .5);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(studio, .03).texture;

  const sole = new THREE.DirectionalLight(0xfff4e0, .95);
  sole.position.set(-5, 9, 8);
  sole.castShadow = true;
  sole.shadow.mapSize.set(2048, 2048);
  Object.assign(sole.shadow.camera, { left: -9, right: 9, top: 9, bottom: -4, near: 1, far: 30 });
  sole.shadow.radius = 7; sole.shadow.bias = -.0006;
  scene.add(sole, new THREE.AmbientLight(0xffffff, .1));

  const terra = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ opacity: .2 }));
  terra.rotation.x = -Math.PI / 2; terra.receiveShadow = true;
  scene.add(terra);

  /* sagome disegnate a mano, alte 2 */
  const poli = p => { const s = new THREE.Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
  const pillola = (s, w, h, t) => { // rettangolo con le estremità tonde, da usare come contorno o foro
    const r = w / 2 - t, a = h / 2 - w / 2;
    s.absarc(0, a, r, 0, Math.PI, false); s.absarc(0, -a, r, Math.PI, Math.PI * 2, false); s.closePath(); return s;
  };
  const N = poli([[-.72, -1], [-.24, -1], [-.24, .12], [.2, -1], [.72, -1], [.72, 1], [.24, 1], [.24, -.12], [-.2, 1], [-.72, 1]]);
  const I = poli([[-.25, -1], [.25, -1], [.25, 1], [-.25, 1]]);
  const Z = poli([[-.68, -1], [.68, -1], [.68, -.54], [-.02, -.54], [.68, .56], [.68, 1], [-.64, 1], [-.64, .54], [.02, .54], [-.68, -.56]]);
  const O = pillola(new THREE.Shape(), 1.48, 2, 0); O.holes.push(pillola(new THREE.Path(), 1.48, 2, .49));
  const C = new THREE.Shape(), a = .27;
  C.absarc(0, a, .74, 0, Math.PI, false); C.absarc(0, -a, .74, Math.PI, Math.PI * 2, false);
  C.lineTo(.27, -a); C.absarc(0, -a, .25, 0, -Math.PI, true); C.absarc(0, a, .25, Math.PI, 0, true); C.lineTo(.74, a); C.closePath();

  const NOMI = [[N, 0xff4b2b, 1.44], [I, 0x1746ff, .5], [C, 0xff7fb2, 1.48], [O, 0x00a37a, 1.48], [Z, 0x0f1b3d, 1.36]];
  const SPAZIO = .3, LARGO = NOMI.reduce((s, n) => s + n[2], 0) + SPAZIO * 4;
  const G = new THREE.Group(); scene.add(G);
  let x = -LARGO / 2;
  const L = NOMI.map(([forma, col, w], i) => {
    const geo = new THREE.ExtrudeGeometry(forma, { depth: .52, bevelEnabled: true, bevelThickness: .1, bevelSize: .07, bevelOffset: -.05, bevelSegments: 8, curveSegments: 40 });
    geo.translate(0, 0, -.26);
    const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: new THREE.Color(col).convertSRGBToLinear(), roughness: .2, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .42 }));
    m.castShadow = m.receiveShadow = true;
    const casa = new THREE.Vector3(x + w / 2, 1.03, 0); x += w + SPAZIO;
    m.position.copy(casa); if (!REDUCED) m.position.y = 9 + i * 2.6;
    m.userData = { casa, v: new THREE.Vector3(), r: new THREE.Vector3(REDUCED ? 0 : .5, 0, REDUCED ? 0 : (i % 2 ? .7 : -.7)), w: new THREE.Vector3(), i, parte: REDUCED ? 0 : .15 + i * .13 };
    G.add(m); return m;
  });

  /* telefono in verticale: NI sopra, COZ sotto, così le lettere restano grandi */
  let W = 0, H = 0, righe = 0;
  const disponi = r => {
    if (r === righe) return; righe = r;
    const file = r === 2 ? [[0, 1], [2, 3, 4]] : [[0, 1, 2, 3, 4]];
    file.forEach((f, n) => {
      const w = f.reduce((s, i) => s + NOMI[i][2], 0) + SPAZIO * (f.length - 1); let x = -(r === 2 ? 4.92 : w) / 2;
      f.forEach(i => { const u = L[i].userData; u.casa.x = x + NOMI[i][2] / 2; u.base = 1.03 + (r === 2 && !n ? 2.12 : 0); x += NOMI[i][2] + SPAZIO; L[i].position.x = u.casa.x; if (REDUCED) L[i].position.y = u.base; });
    });
  };
  const misura = () => {
    W = box.clientWidth; H = box.clientHeight; if (!W || !H) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setSize(W, H, false);
    cam.aspect = W / H;
    const due = W / H < 1; disponi(due ? 2 : 1);
    const t = Math.tan(cam.fov * Math.PI / 360);
    const d = due ? Math.max((4.92 + .7) / 2 / t / cam.aspect, 5.6 / 2 / t) : Math.max((LARGO + 1.5) / 2 / t / cam.aspect, 3.5 / 2 / t);
    const my = due ? 2 : .98;
    cam.position.set(0, my + d * .13, d); cam.lookAt(0, my, 0); cam.updateProjectionMatrix();
  };
  new ResizeObserver(() => { misura(); if (REDUCED) disegna(); }).observe(box);

  /* puntatore */
  const P = new THREE.Vector2(9, 9), raggio = new THREE.Raycaster(), piano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), mira = new THREE.Vector3();
  let presa = null, giu = 0, mosso = 0, sopra = null, ferma = false; const scarto = new THREE.Vector3();
  const agg = e => { const b = box.getBoundingClientRect(); P.set((e.clientX - b.left) / W * 2 - 1, -(e.clientY - b.top) / H * 2 + 1); raggio.setFromCamera(P, cam); raggio.ray.intersectPlane(piano, mira); };
  const cosa = () => raggio.intersectObjects(L)[0]?.object || null;
  const COLORI = ['#ffc400', '#ff8fb8', '#7fd6ff', '#5fe0b0', '#ff7a4d'];
  let nCol = 0;
  const salta = m => {
    const u = m.userData; u.v.y = 8.6; u.w.y += (u.i % 2 ? -1 : 1) * 12.6;
    nCol = (nCol + 1) % COLORI.length; document.documentElement.style.setProperty('--fondo', COLORI[nCol]);
    if (REDUCED) { u.v.set(0, 0, 0); u.w.set(0, 0, 0); disegna(); }
  };
  box.addEventListener('pointermove', e => { agg(e); if (presa) mosso += Math.abs(e.movementX) + Math.abs(e.movementY); sopra = presa || cosa(); box.style.cursor = presa ? 'grabbing' : sopra ? 'grab' : ''; });
  box.addEventListener('pointerleave', () => { if (!presa) { P.set(9, 9); mira.set(99, 99, 0); sopra = null; } });
  box.addEventListener('pointerdown', e => {
    agg(e); const m = cosa(); if (!m) return;
    giu = performance.now(); mosso = 0;
    if (e.pointerType === 'mouse' && !REDUCED) { presa = m; scarto.copy(m.position).sub(mira); box.setPointerCapture(e.pointerId); e.preventDefault(); }
    else presa = m;
  });
  const lascia = () => { if (presa && performance.now() - giu < 350 && mosso < 8) salta(presa); presa = null; box.style.cursor = ''; };
  box.addEventListener('pointerup', lascia); box.addEventListener('pointercancel', () => { presa = null; });
  mira.set(99, 99, 0);
  document.getElementById('scuoti')?.addEventListener('click', () => L.forEach((m, i) => setTimeout(() => { const u = m.userData; u.v.y = 7 + i * .5; u.w.y += 12.6; }, i * 70)));

  const disegna = () => renderer.render(scene, cam);
  let tempo = 0, prima = 0;
  const T = Math.PI * 2;
  const passo = dt => {
    tempo += dt;
    for (const m of L) {
      const u = m.userData, p = m.position;
      if (tempo < u.parte) continue;
      if (presa === m && mosso >= 8) {
        const tx = mira.x + scarto.x, ty = Math.max(u.base, mira.y + scarto.y);
        u.v.set((tx - p.x) * 16, (ty - p.y) * 16, 0);
        u.w.z += (-u.v.x * .035 - u.r.z) * 60 * dt; u.w.x += (u.v.y * .02 - u.r.x) * 60 * dt; u.w.multiplyScalar(Math.exp(-9 * dt));
      } else {
        u.v.y -= 22 * dt;
        let sp = 0;
        if (sopra && !presa) { const dx = u.casa.x - mira.x, y = mira.y - u.base, d = Math.hypot(dx, y - Math.max(-.6, Math.min(.6, y))); if (d < 1.5) sp = Math.sign(dx || 1) * (1.5 - d) * .2; }
        u.v.x += ((u.casa.x + sp - p.x) * 90 - u.v.x * 11) * dt;
        u.v.z += ((u.casa.z + (sopra === m ? .45 : 0) - p.z) * 90 - u.v.z * 12) * dt;
        const giro = Math.round(u.r.y / T) * T;
        u.w.y += ((giro + (sopra === m ? Math.max(-.5, Math.min(.5, (mira.x - p.x) * .5)) : 0) - u.r.y) * (p.y > u.base + .17 ? 12 : 90) - u.w.y * (p.y > u.base + .17 ? .8 : 11)) * dt;
        u.w.x += (-u.r.x * 120 - u.w.x * 10) * dt; u.w.z += (-u.r.z * 120 - u.w.z * 9) * dt;
      }
      p.addScaledVector(u.v, dt); u.r.addScaledVector(u.w, dt);
      let sch = 0;
      if (p.y < u.base) { p.y = u.base; if (u.v.y < -1.4) { sch = Math.min(.24, -u.v.y * .026); u.v.y *= -.36; u.s = -sch * 14; } else u.v.y = 0; }
      u.q = u.q || 0; u.s = (u.s || 0) + (-u.q * 420 - (u.s || 0) * 16) * dt; u.q += u.s * dt;
      const k = Math.max(-.3, Math.min(.2, u.q));
      m.scale.set(1 - k * .55, 1 + k, 1 - k * .4); m.rotation.set(u.r.x, u.r.y, u.r.z);
      if (p.y <= u.base + .01) p.y = u.base + k;
    }
    const px = Math.abs(P.x) > 1 ? 0 : P.x;
    G.rotation.y += (px * .07 - G.rotation.y) * Math.min(1, dt * 4);
  };
  const giro = ora => {
    if (ferma) return;
    const dt = Math.min(.05, (ora - prima) / 1000 || .016); prima = ora;
    for (let i = 0; i < 3; i++) passo(dt / 3);
    disegna(); requestAnimationFrame(giro);
  };
  misura();
  if (REDUCED) { disegna(); return; }
  let vista = true;
  const avvia = () => { const vai = vista && !document.hidden; if (vai && ferma) { ferma = false; prima = performance.now(); requestAnimationFrame(giro); } else if (!vai) ferma = true; };
  new IntersectionObserver(e => { vista = e[0].isIntersecting; avvia(); }).observe(box);
  document.addEventListener('visibilitychange', avvia);
  window.__lettere = { L, passo, disegna };
  requestAnimationFrame(giro);
})();
