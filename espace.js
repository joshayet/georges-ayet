/* Scène 3D de l'accueil : espace, soleil, outils en orbite. Tout est modélisé ici, sans fichier externe. */
window.espace = ({ $, calme, actif }) => {
  const T = THREE, stage = $("stage"), liens = [...$("planetes").children], PI = Math.PI;
  const rendu = new T.WebGLRenderer({ canvas: $("ciel"), antialias: true });
  rendu.outputEncoding = T.sRGBEncoding; rendu.toneMapping = T.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.05;
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 300), V = (x, y, z) => new T.Vector3(x, y, z), C = h => new T.Color(h).convertSRGBToLinear();
  let graine = 7; const alea = () => (graine = graine * 16807 % 2147483647) / 2147483647;

  /* ---------- Ciel ---------- */
  const BRUIT = `float h(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}`;
  const PLAN = V(.6, .66, -.45).normalize();
  { const rt = new T.WebGLRenderTarget(2048, 1024, { depthBuffer: false }); rt.texture.encoding = T.sRGBEncoding; rt.texture.wrapS = T.RepeatWrapping;
    const m = new T.ShaderMaterial({ depthTest: false, uniforms: { p: { value: PLAN } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: `varying vec2 u;uniform vec3 p;${BRUIT}
      void main(){float a=u.x*6.2831853,b=(1.-u.y)*3.14159265;vec3 d=vec3(-cos(a)*sin(b),cos(b),sin(a)*sin(b));
        float w=fbm(d*2.4+4.),z=dot(d,p)+(w-.5)*.34,bande=exp(-z*z*15.),coeur=exp(-z*z*70.);
        float nu=fbm(d*4.+w*2.),fin=fbm(d*13.+nu*2.),pous=smoothstep(.42,.68,fbm(d*6.5+vec3(w*2.4,2.,nu)))*exp(-z*z*45.);
        vec3 c=vec3(.012,.015,.028)+vec3(.05,.075,.13)*smoothstep(.35,.8,nu)*.7;
        c+=bande*mix(vec3(.12,.17,.29),vec3(.44,.32,.25),smoothstep(.38,.62,nu))*(.3+fin*.95);c+=coeur*vec3(.42,.31,.22)*pow(nu*1.5,2.)*.75;
        c+=vec3(.34,.08,.07)*pow(smoothstep(.55,.82,fbm(d*5.+20.)),2.)*bande*1.3;c*=1.-pous*.82;c*=.74;
        c+=(h(d*911.)-.5)/200.;gl_FragColor=vec4(c,1.);}` });
    const s = new T.Scene(); s.add(new T.Mesh(new T.PlaneGeometry(2, 2), m)); rendu.setRenderTarget(rt); rendu.render(s, new T.Camera()); rendu.setRenderTarget(null);
    var ciel = new T.Group(); ciel.add(new T.Mesh(new T.SphereGeometry(140, 48, 32), new T.MeshBasicMaterial({ map: rt.texture, side: T.BackSide, depthWrite: false, toneMapped: false }))); scene.add(ciel); }
  { const N = 9000, p = new Float32Array(N * 3), c = new Float32Array(N * 3), t = new Float32Array(N), v = V(0, 0, 0), k = new T.Color();
    for (let i = 0; i < N; i++) { const z = alea() * 2 - 1, a = alea() * PI * 2, r = Math.sqrt(1 - z * z); v.set(Math.cos(a) * r, z, Math.sin(a) * r);
      if (i % 2) v.addScaledVector(PLAN, -v.dot(PLAN) * (.55 + alea() * .4)).normalize(); v.multiplyScalar(130).toArray(p, i * 3);
      const f = Math.pow(alea(), 9); t[i] = 1.2 + f * 4.4; k.set(["#ffffff", "#cfe0ff", "#ffe9cf", "#ffd0a0", "#a9c6ff"][i % 5]).multiplyScalar(.45 + alea() * .5 + f).toArray(c, i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("c", new T.BufferAttribute(c, 3)); g.setAttribute("t", new T.BufferAttribute(t, 1));
    var etoiles = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { d: { value: 1 } }, vertexShader: "attribute vec3 c;attribute float t;varying vec3 k;uniform float d;void main(){k=c;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(t+.8)*d;}",
      fragmentShader: "varying vec3 k;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(k*(smoothstep(1.,0.,r)*.8+smoothstep(.45,0.,r)*.8),1.);}" });
    const s = new T.Points(g, etoiles); s.frustumCulled = false; ciel.add(s); }

  /* ---------- Soleil ---------- */
  const chaud = { t: { value: 0 }, o: { value: 1 } };
  const soleil = new T.Group(), boule = new T.Mesh(new T.SphereGeometry(1.25, 96, 64), new T.ShaderMaterial({ uniforms: chaud, vertexShader: "varying vec3 q,m,e;void main(){q=position;vec4 w=modelViewMatrix*vec4(position,1.);m=normalize(normalMatrix*normal);e=normalize(-w.xyz);gl_Position=projectionMatrix*w;}",
    fragmentShader: `varying vec3 q,m,e;uniform float t;${BRUIT}
    void main(){vec3 p=q*2.6;float a=n(p+vec3(0.,t*.05,t*.03))*.6+n(p*2.1)*.4,b=fbm(p*2.6+a*3.2-vec3(t*.06)),g=n(q*17.+b*2.+t*.1)*.6+n(q*37.)*.4;float f=clamp(a*.55+b*.75+(g-.5)*.4,0.,1.2);
      vec3 c=mix(vec3(.62,.1,.0),vec3(1.,.42,.05),smoothstep(.3,.6,f));c=mix(c,vec3(1.,.8,.34),smoothstep(.55,.8,f));c=mix(c,vec3(1.,.97,.8),smoothstep(.76,.98,f));
      float l=max(dot(m,e),0.);c*=.5+.72*pow(l,.55);c+=vec3(1.,.45,.1)*pow(1.-l,2.4)*.75;gl_FragColor=vec4(c,1.);}` }));
  const couronne = new T.Mesh(new T.PlaneGeometry(11, 11), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: chaud, vertexShader: "varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 u;uniform float t,o;${BRUIT}
    void main(){float r=length(u)*5.5;vec2 a=u/max(length(u),.001);float k=fbm(vec3(a*2.6,r*.35-t*.09)),f=fbm(vec3(a*8.,r*.5-t*.12));float d=max(r-1.2,0.);
      float g=exp(-d*2.3)*(.45+k*.9)+exp(-d*.85)*.27*(.5+f)+exp(-d*7.)*.6;g*=smoothstep(5.5,3.2,r);gl_FragColor=vec4(mix(vec3(1.,.36,.08),vec3(1.,.78,.45),exp(-d*2.2))*g*o,1.);}` }));
  soleil.add(boule, couronne); scene.add(soleil);

  /* ---------- Lumière de studio ---------- */
  { const s = new T.Scene(), g = new T.BoxGeometry(1, 1, 1), p = (x, y, z, a, b, c, i, t = [1, 1, 1]) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(...t.map(v => v * i)) })); m.position.set(x, y, z); m.scale.set(a, b, c); s.add(m); };
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(.085, .095, .13), side: T.BackSide })); m.scale.setScalar(20); s.add(m);
    p(-2, 9, 1, 8, .2, 5, 9); p(-9, 3, 3, .2, 9, 3, 8); p(9, 1, 5, .2, 9, .9, 9, [.75, .87, 1]); p(3, 3, 9.5, 3.4, 2.2, .2, 3.4); p(4, -8, -3, 6, .2, 5, .5, [1, .6, .35]); p(7, 2, -9, 5, 5, .2, 1.6, [1, .65, .4]);
    const pm = new T.PMREMGenerator(rendu); scene.environment = pm.fromScene(s, .015).texture; }
  const key = new T.DirectionalLight(0xfff8f0, 1.35); key.position.set(-6, 9, 11); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 36 }); key.shadow.radius = 3; key.shadow.bias = -.0005; key.shadow.normalBias = .015;
  const contre = new T.DirectionalLight(0x7fa6ff, .9); contre.position.set(8, 3, -9);
  const lueur = new T.PointLight(C("#ff9a50"), 1.7, 17, 1.3); scene.add(key, contre, lueur);

  /* ---------- Matières ---------- */
  const tex = (w, h, f, rep) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } else t.encoding = T.sRGBEncoding; return t; };
  const grain = tex(256, 256, (x, w, h) => { const d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 128 + (alea() - .5) * 150; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }, [3, 3]);
  const cuir = tex(512, 512, (x, w, h) => { x.fillStyle = "#000"; x.fillRect(0, 0, w, h); for (let a = 0; a < 26; a++) for (let b = 0; b < 26; b++) { const X = (a + .5 + (b % 2) * .5 + (alea() - .5) * .5) * w / 26, Y = (b + .5 + (alea() - .5) * .5) * h / 26, r = 9 + alea() * 4, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, "#fff"); g.addColorStop(.6, "#bbb"); g.addColorStop(1, "#0000"); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); } }, [3, 3]);
  const brosse = tex(512, 512, (x, w, h) => { for (let i = 0; i < h; i++) { const v = 150 + alea() * 80 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, i, w, 1); } }, [1, 2]);
  const usure = tex(512, 512, (x, w, h) => { x.fillStyle = "#888"; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${alea() > .5 ? "255,255,255" : "40,40,40"},${alea() * .35})`; x.lineWidth = alea() * 2.2; x.beginPath(); const a = alea() * w, b = alea() * h; x.moveTo(a, b); x.lineTo(a + (alea() - .5) * 150, b + (alea() - .5) * 60); x.stroke(); } for (let i = 0; i < 24; i++) { const a = alea() * w, b = alea() * h, r = 30 + alea() * 80, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, "#ffffff30"); g.addColorStop(1, "#fff0"); x.fillStyle = g; x.fillRect(0, 0, w, h); } }, [1, 1]);
  const P = (c, r, m = 0, o = {}) => new T.MeshPhysicalMaterial({ color: C(c), roughness: r, metalness: m, ...o });
  const magne = P("#1b1c1e", .5, .25, { bumpMap: grain, bumpScale: .0016 }), plast = P("#0d0e10", .36, 0, { bumpMap: grain, bumpScale: .0009 }), gomme = P("#111214", .82, 0, { bumpMap: grain, bumpScale: .002 }), peau = P("#141517", .68, 0, { bumpMap: cuir, bumpScale: .012 });
  const alu = P("#c3c6ca", .5, 1, { roughnessMap: brosse, bumpMap: grain, bumpScale: .0004 }), acier = P("#d9dbde", .18, 1), titane = P("#8f8a83", .42, 1, { roughnessMap: brosse }), dore = P("#d8933a", .25, 1), laque = (c, r = .28) => P(c, r, 0, { clearcoat: 1, clearcoatRoughness: .12 }), vitre = P("#050608", .04, 0, { clearcoat: 1, clearcoatRoughness: .02, reflectivity: .9 });

  /* ---------- Formes ---------- */
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const G = (...o) => { const g = new T.Group(); g.add(...o); return g; };
  const extr = (s, d, b = .02, n = 5) => { const g = new T.ExtrudeGeometry(s, { depth: Math.max(d - 2 * b, .001), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: n, curveSegments: 16 }); g.center(); return g; };
  const arrondi = (w, h, r) => { const s = new T.Shape(), X = w / 2, Y = h / 2; r = Math.min(r, X, Y); s.moveTo(-X + r, -Y); s.lineTo(X - r, -Y); s.absarc(X - r, -Y + r, r, -PI / 2, 0); s.lineTo(X, Y - r); s.absarc(X - r, Y - r, r, 0, PI / 2); s.lineTo(-X + r, Y); s.absarc(-X + r, Y - r, r, PI / 2, PI); s.lineTo(-X, -Y + r); s.absarc(-X + r, -Y + r, r, PI, PI * 1.5); return s; };
  const rect = (w, h, d, r, m, x, y, z, b = Math.min(.03, d / 3)) => mesh(extr(arrondi(w, h, r), d, b), m, x, y, z);
  const doux = pts => { const s = new T.Shape(), n = pts.length; pts.forEach((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], r = p[2] || .02, v = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) / l * r, p[1] + (q[1] - p[1]) / l * r]; }, s1 = v(a), s2 = v(b); i ? s.lineTo(...s1) : s.moveTo(...s1); s.quadraticCurveTo(p[0], p[1], ...s2); }); s.closePath(); return s; };
  const tour = (pts, m, n = 96) => { const o = []; pts.forEach((p, i) => { const a = pts[i - 1], b = pts[i + 1], q = V2(p); if (!a || !b) return o.push(q); [a, b].forEach(k => { const l = Math.hypot(k[0] - p[0], k[1] - p[1]), e = Math.min(.007, l / 3) / l; o.push(new T.Vector2(p[0] + (k[0] - p[0]) * e, p[1] + (k[1] - p[1]) * e)); }); }); return mesh(new T.LatheGeometry(o, n), m); };
  const V2 = p => new T.Vector2(p[0], p[1]);
  const molette = (r, h, n, m, x, y, z, axe = "z", a = .022) => { const s = new T.Shape(); for (let i = 0; i < n * 4; i++) { const t = i / (n * 4) * PI * 2, k = r - (i % 4 < 2 ? 0 : a); s[i ? "lineTo" : "moveTo"](Math.cos(t) * k, Math.sin(t) * k); } const o = mesh(extr(s, h, .006, 2), m, x, y, z); if (axe === "y") o.rotation.x = PI / 2; return o; };
  const cyl = (r1, r2, h, m, x, y, z, axe = "z", n = 64) => { const o = mesh(new T.CylinderGeometry(r1, r2, h, n), m, x, y, z); if (axe === "z") o.rotation.x = PI / 2; if (axe === "x") o.rotation.z = PI / 2; return o; };
  const vis = (x, y, z, r = .028) => G(cyl(r, r, .018, acier, x, y, z), rect(r * 1.3, .007, .004, .001, plast, x, y, z + .009, .001));
  const bloc = (x, c, a, b, w, h, r = 0) => { x.fillStyle = c; x.beginPath(); r = Math.min(r, w / 2, h / 2); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.fill(); };
  const mot = (x, s, a, b, t, c = "#111", f = "Poppins,sans-serif", p = 500) => { x.fillStyle = c; x.font = `${p} ${t}px ${f}`; x.fillText(s, a, b); }, K = '"Krona One",sans-serif';
  const paysage = (x, a, b, w, h, r = 0, tons = ["#1c2b52", "#b4476a", "#ff9a4a", "#ffd9a0"]) => { x.save(); bloc(x, "#000", a, b, w, h, r); x.clip(); const g = x.createLinearGradient(0, b, 0, b + h * .75); tons.forEach((c, i) => g.addColorStop(i / 3, c)); x.fillStyle = g; x.fillRect(a, b, w, h);
    const X = a + w * .66, Y = b + h * .5, s = x.createRadialGradient(X, Y, 0, X, Y, h * .7); s.addColorStop(0, "#fff6dd"); s.addColorStop(.15, "#fff2cc"); s.addColorStop(.18, "#ffdf9a88"); s.addColorStop(1, "#ffb05000"); x.fillStyle = s; x.fillRect(a, b, w, h);
    ["#a8506a", "#6b3557", "#38203f", "#150f22"].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.moveTo(a, b + h); for (let k = 0; k <= 60; k++) { const u = k / 60; x.lineTo(a + u * w, b + h * (.6 + i * .1) + Math.sin(u * (5 + i * 2.3) + i * 2) * h * .055 + Math.sin(u * 17 + i * 5) * h * .014); } x.lineTo(a + w, b + h); x.fill(); }); x.restore(); };
  const ecran = (w, h, t, x, y, z, e = 1.05) => { const o = mesh(new T.PlaneGeometry(w, h), P("#000", .07, 0, { map: t, transparent: true, emissive: new T.Color(1, 1, 1), emissiveMap: t, emissiveIntensity: e, clearcoat: 1, clearcoatRoughness: .03 }), x, y, z); o.castShadow = false; return o; };
  const imprime = (w, h, t, x, y, z, o = {}) => { const k = mesh(new T.PlaneGeometry(w, h), P("#fff", .5, 0, { map: t, transparent: true, ...o }), x, y, z); k.castShadow = false; return k; };

  /* ---------- Outils ---------- */
  const appareil = () => {
    const corps = mesh(extr(doux([[-.84, -.52, .12], [.84, -.52, .12], [.84, .36, .14], [.44, .42, .08], [.32, .74, .1], [-.2, .74, .1], [-.32, .42, .08], [-.84, .4, .14]]), .52, .07, 7), magne, 0, .11);
    const poignee = mesh(extr(doux([[-.2, -.2, .06], [.2, -.2, .06], [.17, .2, .16], [-.17, .2, .18]]), .86, .05, 6), peau, -.62, -.06, .3); poignee.rotation.x = -PI / 2;
    const gaine = [rect(1.0, .62, .03, .05, peau, .3, -.13, .255, .01)];
    const titre = tex(512, 128, (x, w, h) => { x.textAlign = "center"; mot(x, "AYET", w / 2, 88, 76, "#f4f4f4", K, 400); });
    const inscr = tex(1024, 1024, (x, w) => { x.translate(w / 2, w / 2); const s = "GA  50 mm  1:1.4  Ø 62   ABIDJAN   "; [...s].forEach((l, i) => { x.save(); x.rotate(i / s.length * PI * 2 - 1.4); x.textAlign = "center"; mot(x, l, 0, -430, 50, "#e8e8e8", "Poppins,sans-serif", 600); x.restore(); }); });
    const reflet = tex(512, 512, (x, w) => { const g = x.createRadialGradient(256, 256, 0, 256, 256, 256);[[0, "#02030a"], [.24, "#04040c"], [.27, "#1c1440"], [.42, "#0b0a1e"], [.6, "#11283c"], [.72, "#06080f"], [.86, "#241238"], [1, "#030306"]].forEach(k => g.addColorStop(...k)); x.fillStyle = g; x.fillRect(0, 0, w, w);
      const f = (X, Y, R, c) => { const k = x.createRadialGradient(X, Y, 0, X, Y, R); k.addColorStop(0, c); k.addColorStop(1, c.slice(0, 7) + "00"); x.fillStyle = k; x.fillRect(0, 0, w, w); }; f(170, 150, 90, "#7a5cffaa"); f(345, 350, 70, "#28c79a88"); f(320, 205, 34, "#ff7ab088"); });
    const obj = G(tour([[0, 0], [.52, 0], [.52, .1], [.485, .12], [.485, .3]], magne), tour([[.485, .3], [.47, .31], [.47, .36], [.5, .37], [.5, .39]], acier), molette(.505, .22, 84, gomme, 0, 0, 0, "y"), tour([[.47, .6], [.485, .61], [.485, .7], [.47, .71]], plast), tour([[.487, .635], [.487, .66]], dore), molette(.475, .16, 72, gomme, 0, 0, 0, "y"),
      tour([[.455, .84], [.465, .87], [.465, 1.0], [.45, 1.015], [.425, 1.015], [.415, .99], [.33, .93], [.33, .91]], plast));
    obj.children[2].position.y = .49; obj.children[5].position.y = .77; obj.rotation.x = PI / 2; obj.position.set(.14, -.06, .24);
    const g = new T.SphereGeometry(.62, 48, 20, 0, PI * 2, 0, .57), u = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < u.count; i++) uv.setXY(i, .5 + u.getX(i) / .68, .5 - u.getZ(i) / .68);
    const l = mesh(g, P("#fff", .03, 0, { map: reflet, emissive: new T.Color(.5, .5, .5), emissiveMap: reflet, clearcoat: 1, clearcoatRoughness: .01, reflectivity: 1 }), 0, .4, 0); l.castShadow = false; obj.add(l);
    const ins = imprime(.86, .86, inscr, .14, -.06, 1.24); ins.geometry = new T.RingGeometry(.345, .41, 80); { const p = ins.geometry.attributes.position, q = ins.geometry.attributes.uv; for (let i = 0; i < p.count; i++) q.setXY(i, .5 + p.getX(i) / .87, .5 + p.getY(i) / .87); } ins.position.z = 1.2;
    return G(corps, poignee, ...gaine, obj, ins, imprime(.42, .105, titre, .06, .575, .263), rect(.24, .02, .24, .01, acier, .06, .755, -.04, .005), rect(.2, .035, .03, .005, plast, .06, .775, -.14, .005),
      molette(.15, .13, 40, magne, .6, .45, -.02, "y", .01), cyl(.135, .135, .01, plast, .6, .522, -.02, "y"), molette(.09, .06, 30, plast, -.36, .44, -.06, "y", .008), cyl(.085, .1, .05, magne, -.62, .42, .2, "y"), cyl(.062, .066, .05, acier, -.62, .455, .2, "y"),
      cyl(.045, .045, .02, P("#7d1810", .15, 0, { emissive: C("#a01508"), emissiveIntensity: .5, clearcoat: 1 }), -.36, .27, .26), cyl(.05, .05, .05, plast, .72, .2, .26), vis(.76, -.42, .258, .02), vis(-.33, -.42, .258, .02), tour([[.03, 0], [.05, 0], [.05, .02]], acier)); };

  const telephone = () => {
    const t = tex(720, 1520, (x, w, h) => { bloc(x, "#f6f4f0", 0, 0, w, h, 96); mot(x, "9:41", 74, 78, 34, "#111", undefined, 600); bloc(x, "#111", 602, 54, 56, 26, 8); bloc(x, "#000", 262, 34, 196, 56, 28); mot(x, "Bonjour", 52, 188, 34, "#77736c"); mot(x, "Que mange-t-on ?", 52, 246, 46, "#111", K, 400);
      paysage(x, 44, 290, 632, 400, 48); mot(x, "Menu du soir", 84, 590, 44, "#fff", K, 400); bloc(x, "#fff", 84, 618, 210, 50, 25); mot(x, "Commander", 104, 653, 28, "#111", undefined, 600);
      ["Tout", "Burgers", "Pizzas", "Jus"].forEach((s, i) => { bloc(x, i ? "#e6e2db" : "#ec6a1f", 44 + i * 160, 726, 148, 66, 33); x.textAlign = "center"; mot(x, s, 118 + i * 160, 769, 28, i ? "#111" : "#fff"); x.textAlign = "left"; });
      [["Attiéké poisson", "3 500 F", ["#40512c", "#8a9a3a", "#e6d27a", "#fff3c8"]], ["Burger maison", "3 000 F", ["#5b2413", "#a8481e", "#f0a53a", "#ffe2a6"]]].forEach((p, i) => { const X = 44 + i * 322; bloc(x, "#fff", X, 826, 310, 420, 40); const g = x.createRadialGradient(X + 155, 966, 10, X + 155, 966, 118); p[2].slice().reverse().forEach((c, k) => g.addColorStop(k / 3 * .9, c)); x.fillStyle = "#e9e5de"; x.beginPath(); x.arc(X + 155, 966, 122, 0, 7); x.fill(); x.fillStyle = g; x.beginPath(); x.arc(X + 155, 966, 98, 0, 7); x.fill(); mot(x, p[0], X + 26, 1142, 30, "#111", undefined, 600); mot(x, p[1], X + 26, 1190, 28, "#77736c"); bloc(x, "#ec6a1f", X + 236, 1158, 50, 50, 25); mot(x, "+", X + 251, 1196, 38, "#fff"); });
      bloc(x, "#111", 44, 1300, 632, 120, 60); [0, 1, 2, 3].forEach(i => { x.strokeStyle = i ? "#8b8882" : "#fff"; x.lineWidth = 6; x.beginPath(); x.arc(134 + i * 150, 1360, 19, 0, 7); x.stroke(); }); bloc(x, "#111", 250, 1466, 220, 10, 5); });
    const coque = c => G(rect(1, 2.06, .12, .19, titane, 0, 0, 0, .025), rect(.965, 2.025, .124, .175, c, 0, 0, 0, .012), rect(.014, .24, .05, .006, titane, .505, .32, 0, .005), rect(.014, .13, .05, .006, titane, -.505, .52, 0, .005), rect(.014, .13, .05, .006, titane, -.505, .34, 0, .005));
    const a = coque(vitre); a.add(ecran(.925, 1.985, t, 0, 0, .0635));
    const b = coque(P("#2b3340", .42, .1, { clearcoat: .5, clearcoatRoughness: .4 })), ilot = rect(.46, .46, .04, .13, P("#262d39", .2, .1, { clearcoat: 1 }), 0, 0, 0, .014), cap = (x, y) => G(cyl(.092, .092, .05, titane, x, y, .03), cyl(.078, .078, .052, vitre, x, y, .031), cyl(.034, .034, .054, P("#1a2150", .05, .4, { clearcoat: 1 }), x, y, .032));
    const dos = G(ilot, cap(-.11, .11), cap(-.11, -.11), cap(.11, 0), cyl(.028, .028, .05, P("#fff3d0", .3), .12, .15, .01)); dos.position.set(-.22, .74, .075); b.add(dos);
    a.position.set(.3, -.06, .22); a.rotation.set(0, -.1, -.1); b.position.set(-.36, .1, -.16); b.rotation.set(0, .16, .13); return G(a, b); };

  const portable = () => {
    const t = tex(1440, 900, (x, w, h) => { paysage(x, 0, 0, w, h, 20); const v = x.createLinearGradient(0, 0, w * .7, 0); v.addColorStop(0, "#0b0a16cc"); v.addColorStop(1, "#0b0a1600"); x.fillStyle = v; x.fillRect(0, 0, w, h); mot(x, "Studio", 70, 92, 30, "#fff", K, 400); ["Projets", "Services", "Contact"].forEach((s, i) => mot(x, s, 960 + i * 150, 90, 26, "#fff")); mot(x, "Votre marque,", 70, 380, 76, "#fff", K, 400); mot(x, "en ligne.", 70, 474, 76, "#fff", K, 400); mot(x, "Sites vitrines, pages d'accueil animées", 72, 544, 30, "#ffffffdd"); mot(x, "et landing pages.", 72, 586, 30, "#ffffffdd"); bloc(x, "#ec6a1f", 70, 636, 270, 78, 39); mot(x, "Voir les projets", 100, 685, 27, "#fff", undefined, 600); bloc(x, "#000", 640, 0, 160, 30, 10); });
    const base = rect(2.2, 1.48, .075, .1, alu, 0, 0, 0, .02); base.rotation.x = -PI / 2;
    const puits = rect(1.94, .74, .012, .03, P("#8d9094", .5, 1), 0, .034, -.2, .003), pave = rect(.78, .46, .008, .035, P("#b4b7bb", .32, 1), 0, .036, .44, .003); puits.rotation.x = pave.rotation.x = -PI / 2;
    const rangs = [[14, 1], [14, 1], [13, 1], [12, 1], [1, 0]], pos = []; rangs.forEach(([n], r) => { if (r < 4) for (let i = 0; i < n; i++) pos.push([-.95 + (i + .5) * 1.9 / n, r, 1.9 / n - .018]); }); [[-.86, .16], [-.7, .12], [-.56, .12], [-.4, .16], [0, .6], [.4, .16], [.56, .12], [.7, .12], [.86, .16]].forEach(([X, l]) => pos.push([X, 4, l]));
    const kg = extr(arrondi(1, 1, .12), .022, .005, 2), kn = new T.InstancedMesh(kg, P("#17181a", .55, 0, { bumpMap: grain, bumpScale: .0006 }), pos.length), o = new T.Object3D(); pos.forEach(([X, r, l], i) => { o.position.set(X, .046, -.48 + r * .14); o.rotation.x = -PI / 2; o.scale.set(l, .122, 1); o.updateMatrix(); kn.setMatrixAt(i, o.matrix); }); kn.castShadow = false; kn.receiveShadow = true;
    const cap = G(rect(2.2, 1.44, .045, .09, alu, 0, .72, -.006, .014), rect(2.17, 1.41, .02, .08, vitre, 0, .72, .012, .005), ecran(2.09, 1.306, t, 0, .735, .0235, .95)); cap.position.set(0, .03, -.73); cap.rotation.x = -.3;
    const g = G(base, puits, pave, kn, cyl(.035, .035, 1.7, plast, 0, .02, -.735, "x"), cap); g.position.set(0, -.6, .3); g.rotation.x = .12; return G(g); };

  const affiche = () => {
    const t = tex(900, 1260, (x, w, h) => { x.fillStyle = "#f4efe6"; x.fillRect(0, 0, w, h); paysage(x, 50, 50, w - 100, 850, 0, ["#0d2742", "#c2412d", "#f58a2b", "#ffd38a"]); x.save(); x.globalCompositeOperation = "multiply"; for (let a = 60; a < 850; a += 11) for (let b = 480; b < 900; b += 11) { x.fillStyle = "#1a0f2430"; x.beginPath(); x.arc(a + (b % 22 ? 5 : 0), b, (b - 460) / 110, 0, 7); x.fill(); } x.restore();
      mot(x, "ABIDJAN", 50, 1010, 118, "#111", K, 400); mot(x, "Nuit des créateurs", 54, 1080, 44, "#c2412d", undefined, 600); mot(x, "Affiche, flyer, visuel d'événement", 54, 1140, 32); x.fillStyle = "#111"; x.fillRect(54, 1176, 792, 5); mot(x, "Conception : Georges Ayet", 54, 1220, 26); });
    const g = new T.PlaneGeometry(1.42, 1.99, 40, 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), c = Math.max(0, (X - Y) * .7 - .72), e = Math.max(0, -(X - Y) * .7 - .82); p.setZ(i, .09 * Math.sin(X * 2.1 + .5) + .05 * Math.sin(Y * 2.4) + c * c * 1.5 + e * e * 1.3); } g.computeVertexNormals();
    const f = mesh(g, P("#fff", .62, 0, { map: t, side: T.DoubleSide, bumpMap: grain, bumpScale: .0012, clearcoat: .25, clearcoatRoughness: .45 }));
    const bois = tex(256, 256, (x, w, h) => { x.fillStyle = "#d9ab74"; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(120,70,30,${alea() * .28})`; x.fillRect(alea() * w, 0, 1 + alea() * 2, h); } });
    const c = G(mesh(new T.CylinderGeometry(.085, .085, 1.3, 6), laque("#e2601a", .3)), tour([[.086, .64], [.09, .65], [.09, .69], [.082, .7], [.09, .71], [.09, .75], [.082, .76], [.09, .77], [.09, .81]], dore), tour([[.08, .8], [.08, .93], [.06, .965], [0, .97]], P("#d98a86", .8)), mesh(new T.CylinderGeometry(.086, .028, .22, 32), P("#fff", .75, 0, { map: bois }), 0, -.755), mesh(new T.CylinderGeometry(.028, .003, .08, 24), P("#2a2a2d", .35, .5), 0, -.905));
    c.position.set(.62, -.3, .42); c.rotation.set(.1, .3, -.55); return G(f, c); };

  const megaphone = () => {
    const blanc = laque("#eeece7", .32); blanc.side = T.DoubleSide; const courbe = (a, d = 0) => new T.SplineCurve([[.2, .1], [.225, .3], [.29, .55], [.42, .84], [.62, 1.1], [.78, 1.24]].map(q => new T.Vector2(q[0] - d, q[1]))).getPoints(40);
    const pav = mesh(new T.LatheGeometry(courbe(), 96), blanc), int = mesh(new T.LatheGeometry(courbe(0, .018), 96), blanc), bord = mesh(new T.TorusGeometry(.78, .042, 20, 96), gomme, 0, 1.245); bord.rotation.x = PI / 2;
    const cone = tour([[0, .98], [.05, .97], [.13, .86], [.17, .66], [.17, .4]], laque("#d9d6cf", .35)), rouge = laque("#d8461b", .3);
    const poi = mesh(extr(doux([[-.1, 0, .03], [.12, 0, .03], [.15, -.3, .05], [.11, -.74, .07], [-.11, -.74, .07], [-.08, -.3, .05]]), .2, .06, 6), gomme, .5, -.12, 0); poi.rotation.z = PI / 2;
    const gach = rect(.14, .2, .09, .04, rouge, .36, .06, 0, .03);
    const g = G(pav, int, bord, cone, tour([[.2, .1], [.27, .08], [.27, -.02]], rouge), tour([[.27, -.02], [.285, -.03], [.285, -.42], [.26, -.45]], plast), molette(.292, .1, 60, gomme, 0, -.13, 0, "y", .01), tour([[.26, -.45], [.26, -.5], [.22, -.54], [0, -.55]], magne), poi, gach, cyl(.05, .05, .03, acier, -.29, -.2, 0, "x"));
    const y = V(.88, .24, .4).normalize(), x = V(-.08, -1, 0); x.addScaledVector(y, -x.dot(y)).normalize(); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, V(0, 0, 0).crossVectors(x, y))); g.position.set(-.32, .06, -.2); return G(g); };

  const nuancier = () => {
    const g = new T.Group(), N = 17; for (let i = 0; i < N; i++) { const teinte = (i * 21 + 352) % 360;
      const t = tex(200, 640, (x, w, h) => { x.fillStyle = "#fbfaf6"; x.fillRect(0, 0, w, h); for (let k = 0; k < 7; k++) { x.fillStyle = `hsl(${teinte},${92 - k * 3}%,${70 - k * 8.6}%)`; x.fillRect(0, k * 78, w, 58); mot(x, `GA ${i * 7 + k + 101}`, 10, k * 78 + 73, 13, "#222", undefined, 600); } });
      const k = G(rect(.5, 1.7, .012, .03, P("#f5f3ee", .55), 0, .74, 0, .003), imprime(.49, 1.62, t, 0, .765, .0068, { roughness: .5, clearcoat: .25, clearcoatRoughness: .3, envMapIntensity: .6 })); k.rotation.z = 1.12 - i * .14; k.rotation.y = .02; k.position.z = i * .017 - .14; g.add(k); }
    const couv = G(rect(.52, 1.76, .03, .04, laque("#121315", .35), 0, .74, 0, .008), imprime(.44, .3, tex(440, 300, (x) => { mot(x, "GA", 20, 130, 110, "#fff", K, 400); mot(x, "Nuancier de marque", 24, 200, 36, "#ec6a1f"); }), 0, 1.36, .0165)); couv.rotation.z = -1.27; couv.position.z = .17; g.add(couv);
    g.add(cyl(.07, .07, .4, acier, 0, .02, .01), cyl(.045, .045, .41, plast, 0, .02, .01)); g.position.set(-.08, -.72, 0); return G(g); };

  const helices = []; let drone;
  const faireDrone = () => {
    const gris = P("#b9bcc0", .42, .15, { clearcoat: .4, clearcoatRoughness: .35, bumpMap: grain, bumpScale: .0008 }), corps = mesh(new T.SphereGeometry(.5, 48, 32), gris); corps.scale.set(.62, .3, 1);
    const d = G(corps, rect(.3, .5, .1, .08, plast, 0, .1, -.08, .04), rect(.34, .1, .04, .03, vitre, 0, .02, .47, .01), cyl(.09, .09, .16, plast, 0, -.14, .4, "x"), mesh(new T.SphereGeometry(.1, 32, 24), plast, 0, -.17, .42), cyl(.055, .06, .06, vitre, 0, -.17, .52)); d.children[1].rotation.x = -PI / 2;
    [[1, .62], [1, -.62], [-1, .62], [-1, -.62]].forEach(([a, z]) => { const p = V(a * .8, .1, z), q = V(a * .2, 0, z * .45), l = p.clone().sub(q), b = mesh(new T.CylinderGeometry(.04, .06, l.length(), 20), gris); b.position.copy(p).add(q).multiplyScalar(.5); b.quaternion.setFromUnitVectors(V(0, 1, 0), l.normalize()); d.add(b, cyl(.075, .085, .15, plast, p.x, .13, p.z, "y"), cyl(.06, .06, .03, acier, p.x, .22, p.z, "y"));
      const h = G(rect(.92, .06, .008, .03, plast, 0, 0, 0, .002)); h.children[0].rotation.x = -PI / 2; const v = mesh(new T.CircleGeometry(.46, 48), new T.MeshBasicMaterial({ color: 0x9aa3b0, transparent: true, opacity: .1, side: T.DoubleSide, depthWrite: false })); v.castShadow = v.receiveShadow = false; v.rotation.x = -PI / 2; h.add(v); h.position.set(p.x, .245, p.z); h.rotation.y = a + z; helices.push(h); d.add(h); });
    d.scale.setScalar(.4); return d; };
  const clap = () => {
    const raies = tex(1000, 130, (x, w, h) => { x.fillStyle = "#f1ece1"; x.fillRect(0, 0, w, h); x.fillStyle = "#131313"; for (let i = -1; i < 6; i++) { x.beginPath(); x.moveTo(i * 200, h); x.lineTo(i * 200 + 100, h); x.lineTo(i * 200 + 185, 0); x.lineTo(i * 200 + 85, 0); x.fill(); } for (let i = 0; i < 130; i++) { x.fillStyle = `rgba(${alea() > .5 ? "255,255,255" : "90,60,30"},${alea() * .16})`; x.fillRect(alea() * w, alea() * h, 20 + alea() * 160, 1); } });
    const ard = tex(1000, 620, (x, w, h) => { x.fillStyle = "#17191a"; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const a = alea() * w, b = alea() * h, r = 60 + alea() * 170, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, "#ffffff0b"); g.addColorStop(1, "#fff0"); x.fillStyle = g; x.fillRect(0, 0, w, h); } x.strokeStyle = "#e9e6de"; x.lineWidth = 4;
      [200, 390].forEach(y => { x.beginPath(); x.moveTo(30, y); x.lineTo(970, y); x.stroke(); }); [345, 655].forEach(a => { x.beginPath(); x.moveTo(a, 200); x.lineTo(a, 390); x.stroke(); }); mot(x, "PRODUCTION", 44, 66, 24, "#e9e6de", undefined, 600); mot(x, "Georges Ayet", 44, 156, 74, "#f3f0e8", '"Bradley Hand","Segoe Print",cursive', 700);
      [["SCÈNE", "7"], ["PLAN", "2"], ["PRISE", "1"]].forEach((s, i) => { mot(x, s[0], 48 + i * 310, 238, 24, "#e9e6de", undefined, 600); mot(x, s[1], 140 + i * 310, 362, 120, "#f3f0e8", '"Bradley Hand","Segoe Print",cursive', 700); }); mot(x, "RÉALISATION", 44, 436, 24, "#e9e6de", undefined, 600); mot(x, "CAMÉRA", 560, 436, 24, "#e9e6de", undefined, 600); mot(x, "G. Ayet", 60, 530, 66, "#f3f0e8", '"Bradley Hand","Segoe Print",cursive', 700); mot(x, "Drone", 575, 530, 66, "#f3f0e8", '"Bradley Hand","Segoe Print",cursive', 700); });
    const bois = P("#3a2a1c", .55, 0, { bumpMap: brosse, bumpScale: .003 }), barre = () => G(rect(1.96, .25, .11, .015, bois, .98, 0, 0, .008), imprime(1.945, .236, raies, .98, 0, .0565, { roughness: .45, bumpMap: usure, bumpScale: .002, clearcoat: .3, clearcoatRoughness: .4 }));
    const b = barre(), h = barre(); b.position.set(-.98, .42, 0); h.position.set(-.98, .68, 0); h.rotation.z = .36; drone = faireDrone();
    const ferr = mesh(extr(doux([[-.98, .3, .03], [-.72, .3, .03], [-.72, .52, .03], [-.82, .8, .05], [-.98, .8, .05]]), .02, .005, 2), acier, -.85, .55, .068);
    const tout = G(rect(1.96, 1.2, .06, .03, bois, 0, -.31, 0, .01), imprime(1.93, 1.17, ard, 0, -.31, .0315, { roughness: .5, roughnessMap: usure, clearcoat: .35, clearcoatRoughness: .3 }), b, h, ferr, vis(-.9, .4, .082), vis(-.78, .4, .082), vis(-.9, .68, .082, .036), drone); tout.scale.setScalar(.88); tout.position.y = -.16; return G(tout); };

  const O = [appareil, telephone, portable, affiche, megaphone, nuancier, clap].map((f, i) => { const g = G(f()); g.userData = { s: 0, k: 1 }; scene.add(g); return g; });

  /* ---------- Orbites et poussière d'astéroïdes ---------- */
  const trait = new T.MeshBasicMaterial({ color: 0xffd9b8, transparent: true, opacity: .26, side: T.DoubleSide, depthWrite: false, toneMapped: false }), anneaux = O.map(() => { const a = new T.Mesh(new T.BufferGeometry(), trait); a.rotation.x = -PI / 2; a.position.y = -1.1; scene.add(a); return a; });
  const rg = new T.IcosahedronGeometry(1, 1); { const p = rg.attributes.position, v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .22 * Math.sin(v.x * 4 + 1) * Math.sin(v.y * 5) + .14 * Math.sin(v.z * 8 + v.x * 3); p.setXYZ(i, v.x * k, v.y * k * .8, v.z * k); } rg.computeVertexNormals(); }
  const roches = new T.InstancedMesh(rg, P("#4a423c", 1, 0, { envMapIntensity: .5 }), 420); { const o = new T.Object3D(); for (let i = 0; i < 420; i++) { const a = alea() * PI * 2, r = 7.9 + (alea() + alea() - 1) * 1.1; o.position.set(Math.cos(a) * r, -1.1 + (alea() - .5) * .5, Math.sin(a) * r); o.rotation.set(alea() * 6, alea() * 6, 0); o.scale.setScalar(.008 + Math.pow(alea(), 6) * .05); o.updateMatrix(); roches.setMatrixAt(i, o.matrix); } } roches.frustumCulled = false; scene.add(roches);

  /* ---------- Cadrage ---------- */
  const ANG = O.map((_, i) => i / 7 * PI * 2 + .35);
  const mini = Math.min(devicePixelRatio, 1.25); let qualite = Math.min(devicePixelRatio, 2), lent = 0, nb = 0, W, H, portrait, etire = 1, larg = [], rayons, elev, dist, ech;
  function cadrer() {
    W = stage.clientWidth; H = stage.clientHeight; portrait = W < 900; const dpr = qualite;
    rendu.setPixelRatio(dpr); rendu.setSize(W, H, false); cam.aspect = W / H; etoiles.uniforms.d.value = dpr;
    rayons = portrait ? [3.1, 4.1, 3.35, 4.35, 2.85, 3.85, 3.6] : [3.5, 5.8, 4.3, 6.3, 3.9, 6.05, 5.1];
    const etroit = W < 600; etire = etroit ? 1.32 : 1; elev = portrait ? (etroit ? 1.02 : .85) : .6; ech = portrait ? .9 : .96;
    const R0 = Math.max(...rayons), t = Math.tan(cam.fov * PI / 360), utile = portrait ? .8 : .94;
    dist = Math.max((R0 + (etroit ? .55 : 1)) / (t * cam.aspect), (R0 * etire * Math.sin(elev) + 1.3) / (t * utile)) + R0 * Math.cos(elev) * .45;
    anneaux.forEach((a, i) => { a.geometry.dispose(); const e = dist * t / H * 1.1; a.geometry = new T.RingGeometry(rayons[i] - e, rayons[i] + e, 220); a.scale.y = etire; }); roches.scale.set(portrait ? .68 : 1, 1, (portrait ? .68 : 1) * etire);
    larg = liens.map(l => l.firstChild.offsetWidth / 2 + 8);
    liens.forEach(l => l.style.setProperty("--t", Math.round(Math.min(180, Math.max(84, 2 * ech * H / (2 * dist * t)))) + "px"));
  }

  /* ---------- Mouvement ---------- */
  let angle = 0, elan = 0, survol = -1, tire = null, bouge = false, foc = actif() >= 0 ? 1 : 0, dernier = Math.max(actif(), 0), vire = 0, temps = 0, avant = 0, vu = true, pret = false, sx = 0, sy = 0, mx = 0, my = 0;
  const pos = V(0, 0, 0), vise = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), q = V(0, 0, 0);
  liens.forEach((l, i) => { const on = () => survol = i, off = () => survol = -1; l.addEventListener("pointerenter", e => e.pointerType === "mouse" && on()); l.addEventListener("pointerleave", off); l.addEventListener("focus", on); l.addEventListener("blur", off); });
  stage.addEventListener("pointerdown", e => { if (e.target.closest("header,button,.tete a")) return; tire = { x: e.clientX, d: 0 }; bouge = false; });
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } if (!tire) return; const d = e.clientX - tire.x; tire.x = e.clientX; tire.d += Math.abs(d); if (tire.d > 6) bouge = true; if (actif() >= 0) vire += d * .01; else { elan = d * .0035; angle -= elan; } });
  ["pointerup", "pointercancel"].forEach(n => addEventListener(n, () => tire = null));
  $("planetes").addEventListener("click", e => { if (bouge) { e.preventDefault(); e.stopPropagation(); bouge = false; } }, true);

  function image(ms) {
    requestAnimationFrame(image); const brut = ms - avant, dt = Math.min(brut / 1000, .05); avant = ms; if (pret && (!vu || document.hidden)) return;
    const act = actif(), ouvert = act >= 0, v = calme || !pret ? 1 : 1 - Math.exp(-dt * 4.2); if (ouvert) dernier = act;
    if (!calme) { temps += dt; sx += (mx - sx) * dt * 2; sy += (my - sy) * dt * 2; }
    if (!ouvert && !tire) { if (!calme && survol < 0) angle -= dt * .07; angle -= elan; elan *= .94; } if (!ouvert) vire *= .9;
    foc += ((ouvert ? 1 : 0) - foc) * v;
    O.forEach((g, i) => {
      const u = g.userData, r = rayons[i], th = ANG[i] + angle, moi = ouvert && i === act; g.position.set(Math.cos(th) * r, Math.sin(temps * .9 + i * 1.7) * .1, Math.sin(th) * r * etire);
      u.k += ((survol === i && !ouvert ? 1.18 : 1) - u.k) * Math.min(1, dt * 9 + (calme ? 1 : 0)); u.s += ((!ouvert || moi ? 1 : 0) - u.s) * v; g.scale.setScalar(Math.max(.0001, u.s * u.k * ech)); g.visible = u.s > .01;
      g.rotation.set((1 - foc) * -.12 + Math.sin(temps * .4 + i * 2) * .05, -.2 + Math.sin(temps * .5 + i) * .26 + (moi ? vire : 0), Math.sin(temps * .33 + i * 3) * .05);
    });
    const l = 1 - foc; soleil.visible = foc < .985; soleil.scale.setScalar(Math.max(.0001, l * (portrait ? .95 : 1))); boule.rotation.y = temps * .05; chaud.t.value = temps; chaud.o.value = l * l;
    trait.opacity = .26 * l; anneaux.forEach(x => x.visible = foc < .98); roches.visible = foc < .9; roches.rotation.y = angle * .7;
    drone.position.set(Math.cos(temps * .6) * 1.35, 1.02 + Math.sin(temps * 1.3) * .07, .35 + Math.sin(temps * .6) * .65); drone.rotation.set(.06, Math.sin(temps * .5) * .6, Math.sin(temps * .6) * .1); if (!calme) helices.forEach(h => h.rotation.y += dt * 34);

    a.set(sx * 1.6 * l, Math.sin(elev) * dist, Math.cos(elev) * dist); const o = O[dernier].position; b.set(o.x, .02, o.z); const d = portrait ? Math.max(6.6, 4.1 / cam.aspect + 3.6) : 6.1;
    if (ouvert) { a.set(b.x, b.y + d * .2, b.z + d * .98); q.copy(b); } else q.set(0, portrait ? 0 : -.1, 0);
    if (!pret) { pos.copy(a); vise.copy(q); } else { pos.lerp(a, v); vise.lerp(q, v); }
    lueur.position.set((b.x + 2.8) * foc, (b.y + 1) * foc, (b.z - 2) * foc); key.position.set(-6 + vise.x, 9, 11 + vise.z); key.target.position.set(vise.x, 0, vise.z); key.target.updateMatrixWorld();
    cam.position.copy(pos); cam.lookAt(vise);
    const ox = portrait ? 0 : -.07 - .16 * foc, oy = portrait ? -.1 + .3 * foc : .02 - .02 * foc; cam.setViewOffset(W, H, ox * W, oy * H, W, H); cam.updateMatrixWorld();
    ciel.position.copy(pos); ciel.rotation.set(sy * .05, temps * .004 + sx * .06, 0); couronne.quaternion.copy(cam.quaternion);
    if (!ouvert) liens.forEach((n, i) => { const g = O[i], t = parseFloat(n.style.getPropertyValue("--t")); q.copy(g ? g.position : soleil.position); if (!g) q.y -= .75; q.project(cam); n.style.transform = `translate(${(Math.min(W - larg[i], Math.max(larg[i], (q.x + 1) / 2 * W)) - t / 2).toFixed(1)}px,${((1 - q.y) / 2 * H - t * (g ? (W < 600 ? .3 : .36) : .5)).toFixed(1)}px)`; n.style.zIndex = Math.round((1 - q.z) * 1e4); });
    if (pret && ms > 0 && brut < 250) { lent += brut; if (++nb === 40) { if (lent / nb > 24 && qualite > mini) { qualite = Math.max(mini, qualite - .25); cadrer(); } lent = nb = 0; } }
    rendu.render(scene, cam); if (!pret) document.body.classList.add("gl"); pret = true;
  }
  new ResizeObserver(cadrer).observe(stage); new IntersectionObserver(e => vu = e[0].isIntersecting).observe(stage);
  cadrer(); image(performance.now());
};
