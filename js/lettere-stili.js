/* Stili delle lettere della home: cromo, sabbia, lava, acqua e nuvole.
   Ogni stile ha un ciclo: lettere intere, effetto, pausa, poi si ricompongono.
   Le particelle nascono sulla superficie vera delle lettere e si muovono nella GPU:
   la loro posizione è una formula del tempo, così il ritorno è lo stesso film al contrario.
   Usato da lettere.js: window.NicozStili(ctx) restituisce { usa, passo, misura, nome }. */
window.NicozStili = ctx => {
  const { THREE: T, scene, L, comune, cielo, MAT, MAT2, REDUCED, tier } = ctx;

  /* ---------- pezzi di GLSL in comune ---------- */
  const NOISE = `
    float h31(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
      return mix(mix(mix(h31(i), h31(i + vec3(1., 0., 0.)), f.x), mix(h31(i + vec3(0., 1., 0.)), h31(i + vec3(1., 1., 0.)), f.x), f.y),
                 mix(mix(h31(i + vec3(0., 0., 1.)), h31(i + vec3(1., 0., 1.)), f.x), mix(h31(i + vec3(0., 1., 1.)), h31(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
    float fbm(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 1.7; a *= .5; } return s / .9375; }`;
  const ENV = `
    uniform sampler2D cielo; uniform float giro, lama, lampo;
    vec3 env(vec3 r){ float c = cos(giro), s = sin(giro); vec3 q = vec3(c * r.x - s * r.z, r.y, s * r.x + c * r.z);
      vec2 uv = vec2(atan(q.x, -q.z) / 6.2831853 + .5, asin(clamp(q.y, -1., 1.)) / 3.1415927 + .5);
      return pow(texture2D(cielo, uv).rgb, vec3(2.2)); }
    vec3 gam(vec3 k){ k = max(k, 0.); k = k * (2.51 * k + .03) / (k * (2.43 * k + .59) + .14); return pow(clamp(k, 0., 1.), vec3(1. / 2.2)); }`;
  /* quando si stacca un punto della lettera: 0 = subito, 1 = alla fine. Stessa formula per lettera e particelle */
  const SOGLIA = {
    sabbia: `float soglia(vec3 o){ float h = clamp((o.y - uY0) / (uY1 - uY0), 0., 1.); return clamp((1. - h) * .74 + (fbm(o * 2.4) - .5) * .5 + .08, 0., 1.); }`,
    acqua: `float soglia(vec3 o){ float h = clamp((o.y - uY0) / (uY1 - uY0), 0., 1.); return clamp((1. - h) * .72 + (fbm(o * 1.8) - .5) * .4 + .05, 0., 1.); }`,
    lava: `float soglia(vec3 o){ return clamp(fbm(o * 2.1) * 1.2 - .1, 0., 1.); }`,
    nuvole: `float soglia(vec3 o){ return 0.; }`
  };

  /* ---------- la lettera: si scioglie, ondeggia, si sbriciola ---------- */
  const VERT = `
    uniform float uT, uMelt, uY0, uY1, uWob;
    varying vec3 vN, vP, vO; varying float vH;
    ${NOISE}
    void main(){
      vec3 p = position, n = normal;
      float hh = uY1 - uY0, h = clamp((p.y - uY0) / hh, 0., 1.);
      float col = vn(vec3(p.x * 4.5, 0., p.z * 4.5));
      p.y -= uMelt * h * hh * (.62 + .3 * col);
      float base = pow(1. - h, 3.);
      p.xz += n.xz * uMelt * base * .3 + p.xz * uMelt * pow(1. - h, 5.) * .35;
      p += n * (vn(p * 2.6 + vec3(0., uT * .9, uT * .45)) - .5) * uWob;
      vO = position; vH = h;
      vec4 w = modelMatrix * vec4(p, 1.); vP = w.xyz; vN = mat3(modelMatrix) * n;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`;
  const TESTA = nome => `
    uniform float uT, uP, uMelt, uHeat, uY0, uY1, specchio;
    varying vec3 vN, vP, vO; varying float vH;
    ${NOISE}${ENV}${SOGLIA[nome] || SOGLIA.nuvole}
    vec3 normale(){ vec3 n = normalize(vN); vec3 d = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(d, n) < 0.) d = -d;
      return normalize(mix(n, d, clamp(uMelt * .9, 0., .75))); }
    float sfuma(){ return mix(1., .42 * smoothstep(-1.15, .05, vP.y), specchio); }`;

  const FRAG = {
    sabbia: `void main(){
      float e = uP - soglia(vO);
      if (e > 0.) discard;
      float bordo = smoothstep(-.07, 0., e);
      if (bordo > .2 && vn(vO * 150.) < bordo * .95) discard;
      vec3 n = normale(), v = normalize(vP - cameraPosition);
      vec3 gq = vO * 170.;
      n = normalize(n + (vec3(vn(gq), vn(gq + 7.1), vn(gq + 3.3)) - .5) * .6);
      float g = vn(vO * 90.) * .5 + vn(vO * 24.) * .3 + fbm(vO * 3.5) * .35;
      float strato = sin(vO.y * 15. + fbm(vO * 2.2) * 6.) * .5 + .5;
      vec3 base = mix(vec3(.50, .33, .19), vec3(.95, .80, .57), clamp(g * .85 + strato * .22, 0., 1.));
      vec3 l1 = normalize(vec3(-.45, .75, .55)), l2 = normalize(vec3(.75, .15, -.5));
      float d1 = max(dot(n, l1), 0.), d2 = max(dot(n, l2), 0.), cielo2 = n.y * .5 + .5;
      vec3 col = base * (d1 * vec3(1.25, 1.08, .88) * 1.2 + d2 * vec3(.3, .38, .52) + mix(vec3(.08, .07, .08), vec3(.3, .28, .27), cielo2));
      col += pow(1. - max(dot(n, -v), 0.), 3.) * vec3(.22, .17, .12);
      col += vec3(1.4) * pow(vn(vO * 320. + floor(lama * 4.)), 34.) * d1;
      col += lampo * .25;
      col *= mix(1., .42, bordo);
      col *= .72 + .28 * smoothstep(0., .35, vH);
      gl_FragColor = vec4(gam(col), sfuma());
    }`,
    lava: `void main(){
      vec3 n = normale(), v = normalize(vP - cameraPosition), r = reflect(v, n);
      vec3 o = vO + vec3(0., -uT * .05 - uMelt * .5, 0.);
      float c1 = fbm(o * 2.4), c2 = fbm(o * 6. + 4.1);
      float k1 = 1. - smoothstep(0., .04 + uHeat * .06, abs(c1 - .5));
      float k2 = 1. - smoothstep(0., .025 + uHeat * .035, abs(c2 - .52));
      /* da fusa: lago arancione con zolle di crosta scura che galleggiano, bordi delle zolle accesi */
      float fuso = smoothstep(.66, .4, fbm(o * 1.5 + vec3(uT * .05, 0., 0.))) * smoothstep(.15, .7, uHeat);
      float zolla = fbm(o * 3.4 + vec3(0., -uT * .08, 0.)), crosta2 = smoothstep(.47, .54, zolla);
      float hot = max(k1, k2 * .7) * (.5 + uHeat * .8);
      hot = mix(hot, mix(.55 + .5 * fbm(o * 5. - uT * .1) + (1. - smoothstep(.4, .47, zolla)) * 0., max(k1, .2) * .55 + (1. - smoothstep(.47, .5, zolla)) * .6, crosta2), fuso);
      hot += uMelt * (1. - vH) * .25;
      hot = min(hot * (.85 + .15 * sin(uT * 2.3 + c1 * 13.)), 1.5);
      vec3 crosta = vec3(.05, .043, .04) * (.5 + .9 * vn(vO * 60.)) + vec3(.03, .01, .0) * uHeat;
      float d1 = max(dot(n, normalize(vec3(-.45, .75, .55))), 0.);
      float f = pow(1. - max(dot(n, -v), 0.), 4.);
      vec3 col = crosta * (d1 * 1.5 + .22) + env(r) * (.04 + f * .22) * (1. - min(hot, 1.));
      vec3 lv = mix(vec3(.38, .02, 0.), vec3(1., .26, .015), smoothstep(.15, .85, hot));
      lv = mix(lv, vec3(1., .62, .2), smoothstep(1.05, 1.5, hot));
      col = mix(col, lv * (.4 + hot * .62), smoothstep(.04, .55, hot));
      col += lampo * vec3(.6, .18, 0.);
      gl_FragColor = vec4(gam(col), sfuma());
    }`,
    acqua: `void main(){
      float e = uP - soglia(vO);
      if (e > 0.) discard;
      vec3 n = normale(), v = normalize(vP - cameraPosition);
      /* superficie liscia che trema appena; mentre si scioglie, rivoli che corrono verso il basso */
      vec3 q = vP * 1.2 + vec3(0., -uT * .5, uT * .2);
      n = normalize(n + (vec3(vn(q), vn(q + 5.2), vn(q + 9.7)) - .5) * .16);
      float rv = vn(vec3(vO.x * 11., vO.y * 1.4 + uT * 2.6, vO.z * 11.));
      n = normalize(n + vec3(rv - .5, 0., vn(vec3(vO.z * 11., vO.y * 1.4 + uT * 2.6, vO.x * 11.)) - .5) * .5 * smoothstep(0., .25, uP));
      float cs = max(dot(n, -v), 0.), fr = .02 + .98 * pow(1. - cs, 5.);
      vec3 rf = env(reflect(v, n));
      vec3 tv = refract(v, n, .75);
      vec3 tr = env(tv) * vec3(.62, .84, .98) * .9 + vec3(.03, .085, .14);
      vec3 col = mix(tr, rf * 1.3, fr);
      vec3 rr = reflect(v, n);
      float x = rr.x - lama; col += vec3(1.8) * exp(-x * x * 160.) * smoothstep(-.1, .6, rr.z);
      col += vec3(1.5) * smoothstep(.96, .99, rr.y);
      col += vec3(.4, .65, .95) * pow(1. - cs, 2.5) * .4;
      col += lampo * .35;
      float bordo = smoothstep(-.05, 0., e);
      col = mix(col, rf * 1.4 + vec3(.2, .3, .4), bordo * .5);
      float a = mix(.22, 1., min(1., fr * 1.5)) + bordo * .25;
      gl_FragColor = vec4(gam(col), min(a, 1.) * sfuma());
    }`,
    /* corpo morbido della nuvola: bordi che sfumano, luce avvolgente, orlo d'argento; il vento lo scioglie da sinistra */
    nuvole: `uniform float uE;
    void main(){
      vec3 n = normale(), v = normalize(vP - cameraPosition);
      vec3 q = vO * 3.6 + vec3(uT * .04, 0., 0.);
      float b = fbm(q);
      n = normalize(n + (vec3(vn(q * 1.8), vn(q * 1.8 + 5.1), vn(q * 1.8 + 9.3)) - .5) * 1.1);
      float wrap = clamp(dot(n, normalize(vec3(-.4, .85, .45))) * .5 + .5, 0., 1.);
      float luce = smoothstep(.12, .95, wrap * (.62 + .38 * vH));
      vec3 col = mix(vec3(.29, .34, .45), vec3(1., .985, .96), luce);
      float cs = max(dot(normalize(vN), -v), 0.);
      col += vec3(.85, .9, 1.) * pow(1. - cs, 3.) * .4 * wrap;
      col *= .88 + .24 * b;
      float a = smoothstep(.02, .45, cs + (b - .5) * .6);
      float d = uE * 1.7 - (vP.x * .08 + .4) - fbm(vO * 2.6) * .55 - vn(vO * 22.) * .12;
      col = mix(col, vec3(.93, .94, .97), pow(1. - cs, 2.) * .7);
      float m = smoothstep(-.08, .02, d);
      a *= 1. - smoothstep(-.02, .14, d);
      col = mix(col, vec3(1., .99, .97), m * .75);
      a *= sfuma();
      if (a < .02) discard;
      gl_FragColor = vec4(gam(col), a);
    }`
  };

  /* ---------- campioni sulla superficie delle lettere ---------- */
  let Y0 = 9, Y1 = -9;
  const AREE = L.map(m => {
    const g = m.geometry, p = g.attributes.position.array, ix = g.index.array, n = ix.length / 3, cum = new Float32Array(n);
    let s = 0; const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    for (let t = 0; t < n; t++) {
      a.fromArray(p, ix[t * 3] * 3); b.fromArray(p, ix[t * 3 + 1] * 3); c.fromArray(p, ix[t * 3 + 2] * 3);
      Y0 = Math.min(Y0, a.y); Y1 = Math.max(Y1, a.y);
      s += b.sub(a).cross(c.sub(a)).length() / 2; cum[t] = s;
    }
    return { cum, tot: s };
  });
  const TOT = AREE.reduce((s, a) => s + a.tot, 0);
  const campiona = (n, prendi) => {
    const o = new Float32Array(n * 3), nn = new Float32Array(n * 3), r = new Float32Array(n * 4), l = new Float32Array(n);
    const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), na = new T.Vector3(), nb = new T.Vector3(), nc = new T.Vector3();
    for (let k = 0, giri = 0; k < n && giri < n * 30; giri++) {
      let x = Math.random() * TOT, li = 0; while (li < 4 && x > AREE[li].tot) { x -= AREE[li].tot; li++; }
      const A = AREE[li].cum; let lo = 0, hi = A.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (A[m] < x) lo = m + 1; else hi = m; }
      const g = L[li].geometry, p = g.attributes.position.array, q = g.attributes.normal.array, ix = g.index.array;
      let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      a.fromArray(p, ix[lo * 3] * 3); b.fromArray(p, ix[lo * 3 + 1] * 3); c.fromArray(p, ix[lo * 3 + 2] * 3);
      const pt = a.multiplyScalar(1 - u - v).addScaledVector(b, u).addScaledVector(c, v);
      if (prendi && !prendi(pt, (pt.y - Y0) / (Y1 - Y0))) continue;
      const s = 1 / 127; na.fromArray(q, ix[lo * 3] * 3).multiplyScalar(s); nb.fromArray(q, ix[lo * 3 + 1] * 3).multiplyScalar(s); nc.fromArray(q, ix[lo * 3 + 2] * 3).multiplyScalar(s);
      const nr = na.multiplyScalar(1 - u - v).addScaledVector(nb, u).addScaledVector(nc, v).normalize();
      pt.toArray(o, k * 3); nr.toArray(nn, k * 3);
      for (let j = 0; j < 4; j++) r[k * 4 + j] = Math.random();
      l[k] = li; k++;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(o, 3)); geo.setAttribute('aN', new T.BufferAttribute(nn, 3));
    geo.setAttribute('aR', new T.BufferAttribute(r, 4)); geo.setAttribute('aL', new T.BufferAttribute(l, 1));
    return geo;
  };

  /* uniform condivisi: matrici e pavimento di ogni lettera, tempo dell'effetto */
  const U = {
    uT: { value: 0 }, uS: { value: 0 }, uP: { value: 0 }, uMelt: { value: 0 }, uHeat: { value: 0 }, uWob: { value: 0 }, uE: { value: 0 },
    uY0: { value: Y0 }, uY1: { value: Y1 }, uPx: { value: 600 }, uDur: { value: 2 },
    uM: { value: L.map(m => m.matrixWorld) }, uF: { value: [0, 0, 0, 0, 0] }, uVinv: { value: new T.Matrix3() }
  };
  const SPECCHIO = new T.Matrix4().makeScale(1, -1, 1), DRITTO = new T.Matrix4();
  const lettera = nome => [false, true].map(sp => new T.ShaderMaterial({
    uniforms: { ...comune, ...U, specchio: { value: sp ? 1 : 0 } }, vertexShader: VERT, fragmentShader: TESTA(nome) + FRAG[nome],
    transparent: sp || nome === 'acqua' || nome === 'nuvole', depthWrite: nome !== 'nuvole', extensions: { derivatives: true }
  }));
  /* particelle: la matrice della lettera si sceglie con aL; uMir le capovolge per il riflesso */
  const PV = `
    attribute vec3 aN; attribute vec4 aR; attribute float aL;
    uniform mat4 uM[5], uMir; uniform float uF[5], uT, uS, uP, uDur, uPx, uMelt, uHeat, uE, uY0, uY1, uA;
    ${NOISE}
    mat4 mat(){ int k = int(aL + .5); if (k == 1) return uM[1]; if (k == 2) return uM[2]; if (k == 3) return uM[3]; if (k == 4) return uM[4]; return uM[0]; }
    float pav(){ int k = int(aL + .5); if (k == 1) return uF[1]; if (k == 2) return uF[2]; if (k == 3) return uF[3]; if (k == 4) return uF[4]; return uF[0]; }
    void fuori(){ gl_Position = vec4(0., 0., 2., 1.); gl_PointSize = 0.; }
    void punto(vec3 w, float size){ vec4 mv = viewMatrix * uMir * vec4(w, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = max(1.3, size * uPx / -mv.z); }
    /* caduta con atterraggio: restituisce la posizione e in t il tempo trascorso dopo l'impatto (negativo se ancora in volo) */
    vec3 cade(vec3 w0, vec3 v0, float g, float yl, float dt, out float dopo, out vec3 vl){
      float tl = (v0.y + sqrt(max(v0.y * v0.y + 2. * g * (w0.y - yl), 0.))) / g;
      dopo = dt - tl;
      float t = min(dt, tl);
      vl = vec3(v0.x, v0.y - g * t, v0.z);
      return w0 + v0 * t + vec3(0., -.5 * g * t * t, 0.);
    }`;
  const punti = (geo, vert, frag, opz = {}) => {
    const fatto = sp => {
      const m = new T.ShaderMaterial({
        uniforms: { ...comune, ...U, uMir: { value: sp ? SPECCHIO : DRITTO }, uA: { value: sp ? (opz.riflesso ?? .3) : 1 } },
        vertexShader: PV + vert, fragmentShader: `uniform float uA, uT; ${NOISE}${ENV}` + frag,
        transparent: true, depthWrite: !sp && !!opz.solido, blending: opz.somma ? T.AdditiveBlending : T.NormalBlending
      });
      const p = new T.Points(geo, m); p.frustumCulled = false; p.renderOrder = opz.ordine ?? 3; return p;
    };
    return opz.riflesso === 0 ? [fatto(false)] : [fatto(false), fatto(true)];
  };
  const quanti = n => Math.round(n * tier);

  /* ---------- gli stili ---------- */
  const COSTRUISCI = {
    cromo: () => ({ mat: [MAT, MAT2], ciclo: null }),

    /* sabbia: si sgretola dall'alto, i granelli cadono e fanno un mucchio, poi risalgono */
    sabbia: () => {
      const geo = campiona(quanti(70000));
      const oggetti = punti(geo, `
        varying vec3 vC; varying float vA;
        ${SOGLIA.sabbia}
        void main(){
          float tr = soglia(position) * uDur, dt = uS - tr;
          if (dt <= 0.) { fuori(); return; }
          mat4 M = mat(); vec3 nw = normalize(mat3(M) * aN);
          vec3 w0 = (M * vec4(position - aN * pow(aR.z, 1.5) * .26, 1.)).xyz;
          vec3 v0 = nw * (.1 + .3 * aR.x) + vec3(.16 + .26 * (aR.y - .5), .08 * aR.z, .26 * (aR.w - .5));
          float dopo; vec3 vl;
          /* mucchio: più alto sotto il centro della lettera */
          float cx = M[3].x, dx = (w0.x + v0.x * .4 - cx) / .75;
          float yl = pav() + .006 + .36 * exp(-dx * dx) * pow(aR.y, .6) * (.55 + .45 * aR.w);
          vec3 w = cade(w0, v0, 9.5, yl, dt, dopo, vl);
          if (dopo > 0.) { float k = 1. - exp(-dopo * 6.); w.xz += vl.xz * .07 * k + vec2(vl.y * -.012 * (aR.y - .5), vl.y * -.01 * (aR.w - .5)) * k; }
          vec3 c = mix(vec3(.55, .37, .2), vec3(.96, .82, .6), aR.y);
          c *= .65 + .5 * aR.w;
          float luce = max(dot(nw, normalize(vec3(-.45, .75, .55))), 0.);
          vC = c * mix(.55 + .8 * luce, 1.05, smoothstep(0., .3, dt));
          vA = uA * smoothstep(0., .04, dt);
          punto(w, .011 + .012 * aR.x);
        }`, `
        varying vec3 vC; varying float vA;
        void main(){ vec2 c = gl_PointCoord - .5; float r2 = dot(c, c); if (r2 > .25) discard;
          float z = sqrt(.25 - r2) * 2.; float d = max(dot(vec3(c.x * 2., -c.y * 2., z), normalize(vec3(-.45, .75, .55))), 0.) * .85 + .3;
          gl_FragColor = vec4(gam(vC * d), vA); }`, { solido: true, riflesso: .32 });
      return { mat: lettera('sabbia'), oggetti, ciclo: { A: 3.2, D: 4.2, F: 1.9, B: 1.5, k: 1.9 },
        agg: s => { U.uDur.value = 4.2; U.uS.value = s; U.uP.value = s / 4.2; U.uMelt.value = 0; U.uWob.value = 0; } };
    },

    /* lava: la crosta si spacca, la roccia si fonde e cola, le gocce accendono una pozza */
    lava: () => {
      const n = quanti(4200), geo = campiona(n, (p, h) => h < .55 || Math.random() < .25);
      const oggetti = punti(geo, `
        varying vec3 vC; varying float vA, vK;
        void main(){
          mat4 M = mat(); vec3 o = position, nw = normalize(mat3(M) * aN);
          float hh = uY1 - uY0, h = clamp((o.y - uY0) / hh, 0., 1.);
          vK = step(.86, aR.w);
          if (vK > .5) {
            /* scintille che salgono dal calore */
            float vita = 1.6 + aR.x * 2., f = fract(uT / vita + aR.y);
            float on = uHeat * smoothstep(.2, .5, uHeat);
            if (on < .02) { fuori(); return; }
            vec3 w = (M * vec4(o, 1.)).xyz + nw * .03 + vec3(sin(uT * 1.3 + aR.z * 9.) * .18 * f, f * (.35 + aR.z * .8), cos(uT + aR.x * 7.) * .1 * f);
            w.y -= uMelt * (w.y - pav()) * .6;
            vC = mix(vec3(1., .55, .15), vec3(.9, .16, .01), f) * 1.4;
            vA = uA * on * sin(f * 3.1416) * (.4 + .6 * aR.x) * .8;
            punto(w, .014 + .018 * aR.z * (1. - f));
            return;
          }
          /* gocce: la goccia parte dalla lettera già fusa */
          float tr = (.15 + .8 * aR.x) * uDur, dt = uS - tr;
          if (dt <= 0. || uMelt < .05) { fuori(); return; }
          float col = vn(vec3(o.x * 4.5, 0., o.z * 4.5));
          vec3 od = o; od.y -= uMelt * h * hh * (.62 + .3 * col); od.xz += aN.xz * uMelt * pow(1. - h, 3.) * .3 + o.xz * uMelt * pow(1. - h, 5.) * .35;
          vec3 w0 = (M * vec4(od, 1.)).xyz + nw * .02;
          float dopo; vec3 vl;
          float t = dt * (.55 + .3 * aR.z);
          vec3 w = cade(w0, nw * .05, 4.2, pav() + .01, t * t * 1.4 + t * .15, dopo, vl);
          vC = mix(vec3(.9, .18, .01), vec3(1., .42, .05), aR.z) * 1.05;
          vA = uA * .5 * (1. - smoothstep(0., .4, dopo)) * smoothstep(.12, .35, dt);
          punto(w, (.04 + .05 * aR.y) * (1. - .5 * smoothstep(0., .4, dopo)));
        }`, `
        varying vec3 vC; varying float vA, vK;
        void main(){ vec2 c = gl_PointCoord - .5; float r = length(c) * 2.; if (r > 1.) discard;
          float core = smoothstep(1., .0, r); core = vK > .5 ? core * core : smoothstep(1., .55, r) + core * .6;
          gl_FragColor = vec4(gam(vC * (.6 + core)), vA * core); }`, { somma: true, riflesso: .35, ordine: 4 });
      /* la pozza sul pavimento sotto ogni lettera */
      const pozza = L.map((m, i) => {
        const g = new T.PlaneGeometry(2.6, 1.5, 1, 1); g.rotateX(-Math.PI / 2);
        const mat = new T.ShaderMaterial({
          uniforms: { ...comune, ...U, uC: { value: new T.Vector3() }, uI: { value: i } }, transparent: true, depthWrite: false,
          vertexShader: `uniform vec3 uC; varying vec2 vQ; varying vec3 vW; void main(){ vQ = position.xz; vec3 w = uC + position; vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
          fragmentShader: `uniform float uT, uMelt, uHeat, uI; varying vec2 vQ; varying vec3 vW; ${NOISE}${ENV}
            void main(){
              float r = length(vQ / vec2(1.25, .7));
              float bordo = uMelt * 1.3 * (.75 + .5 * fbm(vec3(vQ * 2.5, uI * 3.)));
              float m = smoothstep(bordo, bordo - .18, r);
              if (m < .01) discard;
              vec3 q = vec3(vQ * 2.2, uT * .12 + uI);
              float f = fbm(q + vec3(fbm(q * 1.7) * 1.4)), cr = 1. - smoothstep(0., .07, abs(f - .5));
              float hot = (.45 + uHeat * .9) * (1. - smoothstep(.5, 1., r / max(bordo, .01))) + cr * .5;
              vec3 lv = mix(vec3(.32, .02, 0.), vec3(1., .26, .02), smoothstep(.1, .9, hot));
              lv = mix(lv, vec3(1., .6, .2), smoothstep(1.1, 1.5, hot));
              vec3 crosta = vec3(.04, .03, .03) * (.5 + vn(vec3(vQ * 30., 0.)));
              vec3 col = mix(crosta, lv * (.45 + hot * .55), smoothstep(.15, .55, hot));
              gl_FragColor = vec4(gam(col), m * smoothstep(0., .15, uMelt));
            }`
        });
        const o = new T.Mesh(g, mat); o.frustumCulled = false; o.renderOrder = 2; o.userData.i = i; return o;
      });
      return { mat: lettera('lava'), oggetti: [...oggetti, ...pozza], ciclo: { A: 3, D: 3.6, F: 1.2, B: 1.8, k: 1.25 },
        agg: (s, dt) => {
          U.uDur.value = 3.6; U.uS.value = s; const p = Math.min(1, s / 3.6), q = p * p * (3 - 2 * p);
          U.uMelt.value = q * .8; U.uHeat.value = .16 + .84 * Math.min(1, s / 2.2); U.uWob.value = 0; U.uP.value = 0;
          pozza.forEach(o => { const m = L[o.userData.i]; o.material.uniforms.uC.value.set(m.position.x, U.uF.value[o.userData.i] + .004, m.position.z + .1); });
        } };
    },

    /* acqua: le lettere sono liquide, poi cedono e si rovesciano a terra con schizzi, poi l'acqua risale */
    acqua: () => {
      const geo = campiona(quanti(40000));
      /* rivoli: ogni goccia nasce sul fronte che si scioglie, scorre giù lungo la faccia, cade, schizza sul pavimento.
         La goccia si allunga nella direzione in cui corre (vD sullo schermo, vS quanto è stirata) */
      const oggetti = punti(geo, `
        varying float vA, vS; varying vec2 vD;
        ${SOGLIA.acqua}
        void main(){
          float tr = soglia(position) * uDur, dt = uS - tr;
          if (dt <= 0.) { fuori(); return; }
          mat4 M = mat(); vec3 nw = normalize(mat3(M) * aN);
          vec3 w0 = (M * vec4(position, 1.)).xyz + nw * .014;
          float g = 7. + 5. * aR.z, yl = pav() + .006;
          /* resta attaccata alla faccia: poca spinta in fuori, di più dove la faccia guarda in basso */
          vec3 v0 = vec3(nw.x, 0., nw.z) * (.06 + .3 * max(-nw.y, 0.) + .08 * aR.x) + vec3(0., -.1 - .3 * aR.y, 0.);
          float dopo; vec3 vl;
          vec3 w = cade(w0, v0, g, yl, dt, dopo, vl), vel = vl;
          float a = smoothstep(0., .05, dt), dim = .013 + .013 * aR.x;
          if (dopo > 0.) {
            if (aR.w < .3) {
              /* schizzo: goccioline che saltano in fuori e ricadono */
              float an = aR.y * 6.2832, fz = .45 + 1.1 * aR.x * aR.x;
              vec3 v1 = vec3(cos(an) * fz, (.35 + 1.1 * aR.z * aR.z) * min(1., -vl.y * .12), sin(an) * fz * .6);
              float d2; vec3 vl2;
              w = cade(w, v1, 11., yl, dopo, d2, vl2); vel = vl2;
              a *= 1. - smoothstep(0., .12, d2); dim *= .55;
            } else {
              /* il resto entra nella pozza */
              a *= 1. - smoothstep(0., .1, dopo); vel = vec3(0.);
            }
          }
          float sp = length(vel);
          vec4 c0 = projectionMatrix * viewMatrix * uMir * vec4(w, 1.), c1 = projectionMatrix * viewMatrix * uMir * vec4(w + vel * .03, 1.);
          vec2 d = c1.xy / c1.w - c0.xy / c0.w; d.y = -d.y;
          vD = length(d) > 1e-5 ? normalize(d) : vec2(0., 1.);
          vS = clamp(sp * 1.1, 0., 8.);
          vA = uA * a * (.8 - .03 * vS);
          punto(w, dim * (1. + vS));
        }`, `
        uniform mat3 uVinv; varying float vA, vS; varying vec2 vD;
        void main(){
          vec2 c = gl_PointCoord * 2. - 1., pp = vec2(-vD.y, vD.x);
          float lun = dot(c, vD), lar = dot(c, pp) * (1. + vS);
          lar *= 1. + .35 * vS * (1. - lun) * .25;
          float r2 = lun * lun + lar * lar; if (r2 > 1.) discard;
          vec2 q = pp * lar + vD * lun;
          vec3 nn = normalize(vec3(q.x, -q.y, sqrt(1. - r2) * 1.2));
          vec3 rv = uVinv * reflect(vec3(0., 0., -1.), nn), tv = uVinv * refract(vec3(0., 0., -1.), nn, .75);
          float fr = .04 + .96 * pow(1. - nn.z, 3.);
          vec3 col = mix(env(tv) * vec3(.55, .78, .95) * .7 + vec3(.01, .03, .05), env(rv) * 1.4, fr);
          col += vec3(1.6) * pow(max(dot(nn, normalize(vec3(-.4, .5, .75))), 0.), 50.);
          gl_FragColor = vec4(gam(col), vA * (.45 + .55 * fr)); }`, { riflesso: .28, ordine: 4 });
      const pozza = L.map((m, i) => {
        const g = new T.PlaneGeometry(2.8, 1.6, 1, 1); g.rotateX(-Math.PI / 2);
        const mat = new T.ShaderMaterial({
          uniforms: { ...comune, ...U, uC: { value: new T.Vector3() }, uI: { value: i } }, transparent: true, depthWrite: false,
          vertexShader: `uniform vec3 uC; varying vec2 vQ; varying vec3 vW; void main(){ vQ = position.xz; vec3 w = uC + position; vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
          fragmentShader: `uniform float uT, uP, uI; varying vec2 vQ; varying vec3 vW; ${NOISE}${ENV}
            void main(){
              float r = length(vQ / vec2(1.35, .75)), est = clamp(uP * 1.1, 0., 1.2) * (.8 + .4 * fbm(vec3(vQ * 2., uI)));
              float m = smoothstep(est, est - .25, r);
              if (m < .01) discard;
              /* cerchi d'onda da impatti sparsi */
              vec2 h = vec2(0.);
              for (int k = 0; k < 6; k++) {
                float fk = float(k); vec2 c = vec2(h31(vec3(fk, uI, 1.)) - .5, h31(vec3(fk, uI, 2.)) - .5) * vec2(1.6, .7);
                float t = fract(uT * .55 + h31(vec3(fk, uI, 3.))), d = length(vQ - c);
                float onda = sin((d - t * 1.2) * 38.) * exp(-abs(d - t * 1.2) * 9.) * (1. - t);
                h += normalize(vQ - c + 1e-4) * onda;
              }
              vec3 n = normalize(vec3(-h.x * .25, 1., -h.y * .25));
              vec3 v = normalize(vW - cameraPosition), rr = reflect(v, n);
              float fr = .05 + .95 * pow(1. - max(dot(n, -v), 0.), 5.);
              vec3 col = env(rr) * (.35 + fr) * vec3(.75, .9, 1.);
              col += vec3(1.5) * exp(-pow(rr.x - lama, 2.) * 120.);
              gl_FragColor = vec4(gam(col), m * (.35 + .5 * fr) * smoothstep(0., .1, uP));
            }`
        });
        const o = new T.Mesh(g, mat); o.frustumCulled = false; o.renderOrder = 2; o.userData.i = i; return o;
      });
      return { mat: lettera('acqua'), oggetti: [...oggetti, ...pozza], ciclo: { A: 3, D: 2.4, F: 1.9, B: 1.1, k: 1.7 },
        agg: s => {
          U.uDur.value = 2.4; U.uS.value = s; U.uP.value = s / 2.4; const p = Math.min(1, s / 2.2);
          U.uMelt.value = p * p * .4; U.uWob.value = .025 + .05 * p; U.uHeat.value = 0;
          pozza.forEach(o => { const m = L[o.userData.i]; o.material.uniforms.uC.value.set(m.position.x, U.uF.value[o.userData.i] + .003, m.position.z + .1); });
        } };
    },

    /* nuvole: lettere fatte di vapore che il vento porta via quasi del tutto, poi tornano */
    nuvole: () => {
      const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), im = g.createImageData(128, 128);
      for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
        const dx = x / 64 - 1, dy = y / 64 - 1, r = Math.hypot(dx, dy);
        let s = 0, a = .5; for (let o = 1; o < 5; o++) { s += a * (Math.sin(dx * o * 3.1 + o * 1.3) * Math.sin(dy * o * 2.9 + o * 2.1) * .5 + .5); a *= .5; }
        const v = Math.exp(-r * r * 4.2) * Math.max(0, 1 - r) * (.75 + .4 * s); const k = (y * 128 + x) * 4;
        im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = Math.min(255, v * 255);
      }
      g.putImageData(im, 0, 0); const tx = new T.CanvasTexture(c);
      const geo = campiona(quanti(8000));
      const oggetti = punti(geo, `
        varying vec3 vC; varying float vA, vR;
        void main(){
          mat4 M = mat(); vec3 nw = normalize(mat3(M) * aN);
          vec3 w0 = (M * vec4(position - aN * aR.x * .12, 1.)).xyz;
          float h = clamp((position.y - uY0) / (uY1 - uY0), 0., 1.);
          float e = smoothstep(0., 1., clamp(uE * 1.7 - (w0.x * .08 + .4) - aR.y * .45, 0., 1.));
          vec3 q = w0 * .55 + vec3(uT * .07, 0., 0.);
          vec3 vento = vec3(2.2 + 1.4 * aR.z, .5 + .45 * aR.w, -.35 - .4 * aR.x) + (vec3(vn(q), vn(q + 4.3), vn(q + 8.1) * .4) - .5) * 2.2;
          vec3 w = w0 + vento * e * (.4 + 1.1 * aR.z) + (vec3(vn(w0 * 3. + uT * .25), vn(w0 * 3. + 7. + uT * .25), 0.) - .5) * .025;
          float luce = clamp(dot(nw, normalize(vec3(-.4, .85, .45))) * .5 + .5, 0., 1.) * (.55 + .45 * h) * (1. - aR.x * .35);
          luce = mix(.55, 1., smoothstep(.15, .95, luce));
          vC = mix(vec3(.3, .35, .46), vec3(1., .985, .96), luce) * (.95 + .08 * aR.w);
          float f = 1. - e; vA = uA * f * f * f * (.3 + .3 * aR.y) * (.3 + .7 * smoothstep(0., .12, e));
          vR = aR.w * 6.2832;
          punto(w, (.13 + .12 * aR.y) * (1. + e * 2.2));
        }`, `
        uniform sampler2D uTx; varying vec3 vC; varying float vA, vR;
        void main(){ vec2 c = gl_PointCoord - .5; float s = sin(vR), k = cos(vR); c = mat2(k, -s, s, k) * c;
          float a = texture2D(uTx, c + .5).a; if (a < .01) discard;
          gl_FragColor = vec4(gam(vC * (.85 + .3 * a)), a * vA); }`, { riflesso: .22, ordine: 5 });
      oggetti.forEach(o => { o.material.uniforms.uTx = { value: tx }; });
      return { mat: lettera('nuvole'), oggetti, extra: [tx], ciclo: { A: 3.6, D: 3.4, F: 0, B: 1.6, k: 1 },
        agg: s => { const p = Math.min(1, s / 3.4); U.uE.value = p * p * (3 - 2 * p); U.uMelt.value = 0; U.uWob.value = 0; } };
    }
  };

  /* ---------- scegliere e far girare uno stile ---------- */
  /* il ciclo parte solo quando tutte le lettere sono ferme da mezzo secondo (fine della caduta iniziale,
     dopo una scossa o un trascinamento). Se le lettere si muovono a effetto avviato, si ricompongono svelte. */
  let ora = null, nome = 'cromo', stato = 'attesa', t = 0, s = 0, quiete = 0;
  const ferme = tempo => L.every(m => {
    const u = m.userData;
    return tempo > u.parte && Math.abs(m.position.y - u.base) < .03 && Math.abs(u.v.y) < .25 && Math.abs(u.v.x) < .35;
  });
  const avanza = (dt, tempo) => {
    const { A, D, F, B, k } = ora.ciclo, E = D + F;
    quiete = ferme(tempo) ? quiete + dt : 0;
    const calma = quiete > .5;
    if (stato === 'attesa') { s = 0; t = calma ? t + dt : 0; if (t >= A) { stato = 'avanti'; t = 0; } }
    else if (!calma && stato !== 'indietro') { stato = 'indietro'; t = 1; }
    else if (stato === 'avanti') { s += dt; if (s >= E) { s = E; stato = 'pieno'; t = 0; } }
    else if (stato === 'pieno') { t += dt; if (t >= B) { stato = 'indietro'; t = 0; } }
    if (stato === 'indietro') { s -= dt * (t ? Math.max(k, 3) : k); if (s <= 0) { s = 0; stato = 'attesa'; t = 0; } }
    return s;
  };
  const libera = s => {
    if (!s) return;
    (s.oggetti || []).forEach(o => { scene.remove(o); o.geometry.dispose(); o.material.dispose(); });
    if (s.mat && s.mat[0] !== MAT) s.mat.forEach(m => m.dispose());
    (s.extra || []).forEach(x => x.dispose());
  };
  const usa = n => {
    if (!COSTRUISCI[n]) return;
    const vecchio = ora; ora = COSTRUISCI[n](); nome = n;
    L.forEach(m => { m.material = ora.mat[0]; m.userData.ombra.material = ora.mat[1]; });
    (ora.oggetti || []).forEach(o => scene.add(o));
    libera(vecchio);
    stato = 'attesa'; s = 0; t = ora.ciclo ? Math.max(0, ora.ciclo.A - 1.2) : 0;
    U.uS.value = U.uP.value = U.uMelt.value = U.uE.value = U.uWob.value = 0; U.uHeat.value = .16;
    if (ora.agg) ora.agg(0, 0);
  };
  const passo = (dt, tempo) => {
    U.uT.value = tempo;
    L.forEach((m, i) => { U.uF.value[i] = m.userData.base - 1.03; });
    if (!ora || !ora.ciclo) return;
    ora.agg(REDUCED ? 0 : avanza(dt, tempo), dt);
  };
  const misura = (cam, H, pr) => { U.uPx.value = H * pr / (2 * Math.tan(cam.fov * Math.PI / 360)); };
  const vista = cam => { U.uVinv.value.setFromMatrix4(cam.matrixWorld); };
  usa('cromo');
  return { usa, passo, misura, vista, nome: () => nome };
};
