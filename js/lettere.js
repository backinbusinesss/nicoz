/* Le lettere in cromo della home: si afferrano, si lanciano, saltano al clic.
   Forme e riflessi nascono in Blender (cromo3d.py) e arrivano da dati/lettere.json e img/riflessi.jpg.
   Three.js r128 (caricato prima di questo file). Senza WebGL resta la scritta di riserva. */
(async () => {
  const box = document.getElementById('lettere');
  if (!box || typeof THREE === 'undefined') return;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer, dati, cielo;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    [dati, cielo] = await Promise.all([
      fetch('dati/lettere.json').then(r => { if (!r.ok) throw r.status; return r.json(); }),
      new THREE.TextureLoader().loadAsync('img/riflessi.jpg')]);
  } catch { box.classList.add('ferme'); return; }
  cielo.generateMipmaps = false; cielo.minFilter = cielo.magFilter = THREE.LinearFilter; cielo.wrapS = THREE.RepeatWrapping;
  box.appendChild(renderer.domElement);
  box.classList.add('viva');

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 100);

  /* cromo: ogni punto riflette l'ambiente, più una lama di luce che passa */
  const comune = { cielo: { value: cielo }, giro: { value: 0 }, lama: { value: -2 }, lampo: { value: 0 } };
  const cromo = specchio => new THREE.ShaderMaterial({
    transparent: specchio, uniforms: { ...comune, specchio: { value: specchio ? 1 : 0 } },
    vertexShader: `varying vec3 vN, vP; void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform sampler2D cielo; uniform float giro, lama, lampo, specchio; varying vec3 vN, vP;
      void main(){
        vec3 n = normalize(vN), v = normalize(vP - cameraPosition), r = reflect(v, n);
        float a = giro, c = cos(a), s = sin(a); vec3 q = vec3(c * r.x - s * r.z, r.y, s * r.x + c * r.z);
        vec2 uv = vec2(atan(q.x, -q.z) / 6.2831853 + .5, asin(clamp(q.y, -1., 1.)) / 3.1415927 + .5);
        vec3 k = pow(texture2D(cielo, uv).rgb, vec3(2.2));
        float f = pow(1. - max(dot(n, -v), 0.), 4.);
        k = k * (1.05 + lampo * 1.2) + f * vec3(.35, .42, .5);
        float x = r.x - lama; k += vec3(1.5) * exp(-x * x * 90.) * smoothstep(-.1, .6, r.z) * smoothstep(-.9, .3, r.y);
        k += vec3(1.8) * smoothstep(.93, .97, r.y);
        k = k * (2.51 * k + .03) / (k * (2.43 * k + .59) + .14);
        float o = mix(1., .42 * smoothstep(-1.15, .05, vP.y), specchio);
        gl_FragColor = vec4(pow(clamp(k, 0., 1.), vec3(1. / 2.2)), o);
      }`
  });
  const MAT = cromo(false), MAT2 = cromo(true);

  const LARGHI = [1.44, .5, 1.48, 1.48, 1.36], NOMI = LARGHI.map(w => [0, 0, w]);
  const SPAZIO = .3, LARGO = LARGHI.reduce((s, w) => s + w, 0) + SPAZIO * 4;
  const G = new THREE.Group(), SP = new THREE.Group(); SP.scale.y = -1; scene.add(SP, G);
  const byte = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  const L = dati.map((d, i) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(byte(d.p)), v => v / 20000), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(byte(d.n)), 3, true));
    geo.setIndex(new THREE.BufferAttribute(new Uint16Array(byte(d.i)), 1));
    const m = new THREE.Mesh(geo, MAT), casa = new THREE.Vector3(0, 1.03, 0);
    m.position.y = REDUCED ? 1.03 : 8 + i * 2.4;
    m.userData = { casa, base: 1.03, v: new THREE.Vector3(), r: new THREE.Vector3(REDUCED ? 0 : .4, REDUCED ? 0 : -2.4, 0), w: new THREE.Vector3(), i, parte: REDUCED ? 0 : .1 + i * .12, ombra: new THREE.Mesh(geo, MAT2) };
    SP.add(m.userData.ombra); G.add(m); return m;
  });

  /* stili (sabbia, lava, acqua, nuvole): js/lettere-stili.js. Sul telefono meno particelle */
  const tier = matchMedia('(pointer: coarse)').matches || innerWidth < 760 ? .38 : 1;
  let ST = null;
  try { ST = window.NicozStili ? window.NicozStili({ THREE, scene, L, comune, cielo, MAT, MAT2, REDUCED, tier }) : null; } catch (e) { console.warn(e); }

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
    cam.position.set(0, my + d * .045, d); cam.lookAt(0, my, 0); cam.updateProjectionMatrix();
    if (ST) ST.misura(cam, H, renderer.getPixelRatio());
  };
  new ResizeObserver(() => { misura(); if (REDUCED) disegna(); }).observe(box);

  /* puntatore */
  const P = new THREE.Vector2(9, 9), raggio = new THREE.Raycaster(), piano = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), mira = new THREE.Vector3();
  let presa = null, giu = 0, mosso = 0, sopra = null, ferma = false; const scarto = new THREE.Vector3();
  const agg = e => { const b = box.getBoundingClientRect(); P.set((e.clientX - b.left) / W * 2 - 1, -(e.clientY - b.top) / H * 2 + 1); raggio.setFromCamera(P, cam); raggio.ray.intersectPlane(piano, mira); };
  const cosa = () => raggio.intersectObjects(L)[0]?.object || null;
  const salta = m => {
    const u = m.userData; u.v.y = 8.6; u.w.y += (u.i % 2 ? -1 : 1) * 12.6;
    comune.lampo.value = 1;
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

  /* scorrendo via, le lettere volano verso chi guarda; la posizione vera resta intatta */
  let via = 0;
  const vola = () => {
    if (REDUCED || via < .002) return null;
    const k = via * via * (3 - 2 * via);
    return L.map((m, i) => {
      const s = [m.position.clone(), m.rotation.clone()], a = i - (L.length - 1) / 2;
      m.position.x += a * k * 2.1; m.position.y += k * (1.1 + (i % 2) * 1.5); m.position.z += k * (cam.position.z * (.34 + (i * 7 % 5) * .1));
      m.rotation.y += k * (i % 2 ? -2.6 : 2.2); m.rotation.x += k * (i % 3 - 1) * 1.1; m.rotation.z += k * a * -.22;
      return s;
    });
  };
  const disegna = () => {
    const salvo = vola();
    SP.rotation.y = G.rotation.y;
    for (const m of L) { const o = m.userData.ombra; o.position.copy(m.position); o.rotation.copy(m.rotation); o.scale.copy(m.scale); }
    if (ST) { cam.updateMatrixWorld(); ST.vista(cam); }
    renderer.render(scene, cam);
    if (salvo) L.forEach((m, i) => { m.position.copy(salvo[i][0]); m.rotation.copy(salvo[i][1]); });
  };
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
        u.w.y += ((giro + (sopra === m ? Math.max(-.5, Math.min(.5, (mira.x - p.x) * .5)) : Math.sin(tempo * .55 + u.i * .8) * .17) - u.r.y) * (p.y > u.base + .17 ? 12 : 40) - u.w.y * (p.y > u.base + .17 ? .8 : 11)) * dt;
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
    comune.giro.value += dt * .045 + (px * .5 - (comune.px || 0)) * Math.min(1, dt * 3); comune.px = (comune.px || 0) + (px * .5 - (comune.px || 0)) * Math.min(1, dt * 3);
    comune.lampo.value *= Math.exp(-3.2 * dt);
    comune.lama.value = ((tempo * .42 + 1.2) % 4.2) - 2.1;
    G.rotation.y += (px * .07 - G.rotation.y) * Math.min(1, dt * 4);
    if (ST) ST.passo(dt, tempo);
  };
  const giro = ora => {
    if (ferma) return;
    const dt = Math.min(.05, (ora - prima) / 1000 || .016); prima = ora;
    via += (Math.min(1, Math.max(0, scrollY / (innerHeight * .92))) - via) * Math.min(1, dt * 9);
    for (let i = 0; i < 3; i++) passo(dt / 3);
    disegna(); requestAnimationFrame(giro);
  };
  /* scelta dello stile */
  document.querySelectorAll('[data-stile]').forEach(b => b.addEventListener('click', () => {
    if (!ST) return;
    ST.usa(b.dataset.stile);
    document.querySelectorAll('[data-stile]').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (REDUCED) { ST.passo(0, 0); disegna(); }
  }));
  if (ST) document.querySelector('.stili')?.removeAttribute('hidden');
  misura();
  if (REDUCED) { disegna(); return; }
  let vista = true;
  const avvia = () => { const vai = vista && !document.hidden; if (vai && ferma) { ferma = false; prima = performance.now(); requestAnimationFrame(giro); } else if (!vai) ferma = true; };
  new IntersectionObserver(e => { vista = e[0].isIntersecting; avvia(); }).observe(box);
  document.addEventListener('visibilitychange', avvia);
  window.__lettere = { L, passo, disegna, ST };
  requestAnimationFrame(giro);
})();
