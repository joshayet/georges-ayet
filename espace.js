/* Scène 3D de l'accueil : espace, globe, outils en orbite. Tout est modélisé ici, sans fichier externe. */
window.espace = ({ $, calme, actif, plongee = () => 0 }) => {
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

  /* ---------- Globe ---------- */
  // Contours dessinés à la main, en longitude,latitude.
  const TERRES = [
    "-5.9,35.8 -2,35.1 0,35.8 3,36.9 7,37 10,37.3 11,36.8 10.5,35.5 10.2,34.3 11.2,33.2 13.2,32.9 15.3,32.3 16,31.3 18.5,30.5 20,31 20.1,32.3 21.7,32.9 23.1,32.4 25,31.6 28,31.1 30,31.3 31.2,31.6 32.3,31.2 34.3,31.3 34.9,29.5 34.2,27.8 32.6,29.9 33.6,27.9 34.3,26 35.5,24 36.9,22 37.3,20.5 37.4,18.8 38.6,18 39.5,15.6 41.2,14.6 43.1,12.6 43.3,11.5 44.8,10.4 47,11.1 51.1,11.9 51,10.4 49.8,8 48,4.5 46,2.4 43.5,.6 41.6,-1.7 40.2,-2.7 39.2,-4.7 38.8,-6.3 39.4,-7.5 39.5,-9 40.5,-10.7 40.6,-14.5 39.8,-16.4 37,-17.9 34.9,-19.8 35.4,-21.5 35.5,-23.8 32.9,-25.5 32.7,-27.5 31.3,-29.5 29,-32.4 26.5,-33.8 23.5,-34 20,-34.8 18.4,-34.2 18.2,-32 16.8,-29 15.2,-26.8 14.5,-23 13,-20 11.8,-17.8 11.8,-16 12.6,-13.3 13.7,-11 13.3,-9 12.3,-6 11.8,-4.7 9.5,-2.5 8.8,-.8 9.5,1 9.7,3.5 8.9,4.5 7,4.4 6,4.3 5,5.8 4.4,6.35 2.7,6.35 1.2,6.1 1,5.8 -2,4.8 -3.2,5.1 -5,5.1 -7.5,4.35 -9.2,5.5 -11.4,6.9 -12.9,7.9 -13.3,9 -14.8,10.9 -16.7,12.4 -16.8,13.4 -17.5,14.7 -16.5,16 -16.2,19 -17,20.9 -16.2,22.5 -14.8,24.8 -14.4,26.2 -13,27.8 -11.2,28.6 -9.8,29.8 -9.8,31.5 -8.5,33.3 -6.8,34.1",
    "-9,37 -9.5,38.7 -8.8,41 -9.2,43.2 -5,43.6 -1.8,43.4 -1.2,45 -2.5,47.3 -4.7,48.3 -1.6,48.7 -1.9,49.7 .2,49.6 1.7,50.9 4,51.8 5,53.2 8.3,53.7 8.2,57 10.5,57.7 10.5,56 10,54.6 12.5,54.3 14.3,53.9 18.5,54.7 21,55.2 21,57 24,57.2 23.5,59.2 28,59.5 30,60 25,60.2 22.8,59.9 21.3,61 21.5,63 25.3,65 24,65.8 22,65.6 21,64 17.5,62 17.2,60.7 18.8,59.8 16.7,58.5 16.3,56.7 14.3,55.5 12.9,55.5 11.3,58.8 10.5,59.3 8,58.1 5.6,58.8 5,61 7,63 10.5,64.5 13,66.5 16,68.6 20,70 25.5,71 31,70.3 33,69.4 41,67.5 40,66.3 34,66.7 35,64.3 38,64 40,65 44,66 44,68.3 48,67.6 54,68.5 60,68.7 65,69.3 67,68.8 67,71 69.5,73 73,71.5 73,68 75,69 75,72.5 80,73.5 87,75 98,76.2 104,77.7 113,75.8 110,74 114,73.6 127,73.4 131,71 139,71.5 140,72.6 150,71.6 160,69.7 170,69 170,70 180,69 180,65 177.5,64.7 179,62.5 172,60.9 170,60 163.5,59.8 162,58 163,56 160,53 156.7,51 155.6,54 156,57 161,60 163.5,61.6 160,61.8 156,61 154,59.5 149,59.5 143,59.3 135,54.7 141,53 140.3,48.5 135,43.5 131,42.8 129.7,41 127.5,39.5 129.3,37 129,35.2 126.5,34.5 126.7,37.2 125,38 124.7,39.6 121.5,39 122,40.7 118.5,39 119,37.3 122.4,37.2 119.3,35 121.8,31.5 121.8,29 119.5,25.8 117,23.6 113.8,22.2 110.5,21.2 108.3,21.7 106,19.5 107.5,16.5 109.3,13 109,11.4 106.7,10.2 104.8,8.7 105,10.3 102.8,11.6 100.9,13.3 100,13.4 99.3,10.5 100.3,8.3 102.2,6.3 103.4,4 104,1.4 101.3,2.9 100.3,5.8 98.4,8 98.7,11 97.6,16.3 95.3,15.8 94.3,17.5 92,21 91,22.7 88.5,21.7 86.8,21 85,19.5 82.3,16.6 80.2,15.5 80,12.5 79.8,10.3 78,8.2 76.4,9.5 74.7,13.5 73,18 72.7,21 70.5,20.8 69,22.3 67,24.7 61.5,25.1 57.3,25.7 56.7,27 54.5,26.6 51.5,27.8 50,30.1 48,30 48.5,28 50.1,26.6 51.5,24.3 54,24.2 56.3,26.2 56.6,24.3 59.8,22.5 57.8,19 55.2,17.4 52.2,15.6 48.5,14 45,12.8 43.4,12.7 42.7,16.4 39.2,21 37.2,24.8 35,28 34.9,29.5 34.3,31.3 35,32.8 35.9,35 36,36.7 33,36.1 30.5,36.6 27.3,37 26.3,39.3 29,41.1 31.5,41.3 35,42 38,41 41.5,41.5 39,44 37.5,45 39,47.2 35,46.3 36.5,45.3 33.6,44.5 32.6,45.4 33.5,46 31,46.6 29.6,45 28,43 28.2,41.6 26,40.8 23.8,40 22.8,40.4 24,38 23,36.5 21.7,37 21,38.8 19.4,41 19.4,42 16,43.5 13.7,45 12.4,45.3 12.4,44.2 14,42.5 16,41.8 18.4,40.2 17,40.5 17,39 15.7,38 15.7,40 12.5,41.5 10.3,43.5 8.8,44.4 6.5,43.1 3.2,43.2 3,41.8 .2,40 -.2,38.5 -2,36.8 -5.5,36.1 -6.5,37",
    "-168,65.6 -162,66.5 -166,68.4 -156,71.3 -141,69.7 -128,70 -115,68.5 -108,68 -95,68 -94,72 -86,69.5 -82,69 -86,66.3 -94,62 -94.5,59 -92.5,57 -85,55.3 -82.3,53 -80,51.3 -79,54.5 -77,57.5 -78,62.4 -73,62.3 -69.5,59 -65,60 -61.5,56 -56,52.5 -60,50.2 -66,50.2 -65,48 -61,46 -66,44 -70,43.6 -70,41.7 -74,40.5 -76,37 -75.7,35.3 -81,31.7 -80.2,26.5 -81.2,25.2 -82.8,28 -84,30 -89.5,30.2 -90,29.1 -94,29.6 -97.3,27.5 -97.7,22.5 -95.8,18.7 -91.5,18.5 -90.3,21 -87,21.5 -88.2,17 -88.5,15.8 -83.3,15 -83.6,11 -81.5,9 -77.4,8.5 -78,7.5 -80.3,7.4 -83,8.3 -85.7,10.4 -87.6,13 -92.2,14.5 -95,16.2 -99.5,16.6 -105.5,20.3 -105.6,22.6 -109.4,25.7 -113,31 -114.7,31.7 -112,28 -109.5,23.2 -112.2,25 -115,28.5 -117.2,32.6 -120.6,34.6 -122.5,37.5 -124.3,40.3 -124,46.3 -123,49 -128,51.5 -131,55 -135,58.5 -140,59.7 -147,60.9 -152,59.5 -158,56.4 -164,54.7 -158,58.6 -162,59.5 -165.5,62 -161,64.5",
    "-77.4,8.5 -75.5,10.7 -72,12.2 -71.3,10.9 -68,10.7 -62,10.7 -60,8.5 -57,6 -52,4.7 -50,1.2 -48.5,-1 -44.3,-2.6 -39.5,-3 -35.3,-5.3 -34.9,-8 -37.2,-11.2 -39,-13.5 -39.2,-17.6 -41,-22 -44.7,-23.2 -48.6,-26 -48.8,-28.7 -52,-33 -54.9,-35 -58.4,-34 -56.8,-36.4 -58,-38.2 -62.3,-39 -65,-41 -63.7,-42.7 -67.3,-46 -65.8,-47.8 -69,-51 -68.4,-52.6 -65.3,-54.8 -69,-55.4 -74,-52.5 -75.6,-47 -73,-41.8 -73.6,-37.2 -71.5,-32.5 -70.4,-25 -70.3,-18.3 -76.2,-13.9 -79.7,-7.3 -81.3,-4.7 -80,-3 -80.9,-1 -80,.8 -77.3,3.9",
    "-73,78.3 -68,80.3 -60,82 -45,82.8 -30,83.5 -18,80.5 -20,76 -22,71.5 -26,68.7 -38,65.7 -43,60 -48,61 -51.5,64 -53.7,67.5 -51,70 -55,72.5 -59,75.6 -68,76",
    "-80,73.7 -88,73.5 -85,70 -78,70 -73,68 -73,65 -67,62.7 -65,65.5 -62,67 -68,70.3 -75,72.5", "-90,76.5 -80,76 -76,79 -62,82.5 -75,83 -90,81.5 -95,80", "-117,69.3 -106,69 -102,71 -106,73 -117,73.2", "-125,72 -120,71.5 -117,75 -124,74.3",
    "-5.5,50.1 1,51 1.7,52.7 -.2,54 -2,56 -2,57.6 -4,58.6 -6,57 -5,55 -3,54 -4.6,52.8 -5,51.8 -3,51.3", "-10,51.7 -6.3,52.2 -5.8,54.6 -8,55.2 -10,54", "-24,65.5 -22,64 -18.7,63.4 -13.7,65 -16,66.4 -22,66.3", "8.2,39 9.7,39.2 9.5,42.9 8.6,42", "12.5,37.8 15.1,36.7 15.5,38.2 13,38.1", "23.6,35.4 26.2,35.2 24.7,34.9", "32.4,34.8 34.4,35.6 33.5,34.7",
    "49.3,-12 50.5,-15.6 49.7,-16 47.2,-24.9 45.3,-25.5 43.5,-22.5 44.4,-19.8 44.3,-16.3 47,-15.3", "79.8,9.7 81.8,7.5 80.6,6 79.8,7.2",
    "130,31.3 131.8,33.4 135.6,33.5 139,34.7 140.8,35.8 142,39.5 141.3,41.4 139.8,39.8 137,37 133,35.5 131,34.4", "140,41.7 143.2,42 145.6,43.4 141.8,45.4", "142,46.5 143.5,49.5 142.7,54.2 142,52",
    "95.3,5.6 98.3,4 103.8,-1.2 106,-3.2 105.7,-5.8 102.3,-4 98.7,1.7", "105.2,-6.7 108.5,-6.6 112.7,-7 114.4,-8.6 109,-7.7", "109,1.5 111.5,2.6 115,5 117,7 119,5 117.7,1 116,-3.8 111.5,-3.3 110,-1.3", "119,-.5 120.2,1 125,1.5 121,.4 123.3,-1 121.5,-2 122.8,-4.5 121,-2.8 120.4,-5.5 119.5,-3.4", "131,-1 134,-.8 135,-3.3 138,-1.7 144.5,-3.9 147.8,-6 150.7,-10.5 147,-9.4 143,-9.1 138,-8.3 138,-5.7 133,-4 132,-2.8",
    "120.3,16 120.6,18.5 122.2,18.4 121.6,16 124,13 120.8,13.8", "122,7 125.5,9.7 126.4,7.5 125.4,5.7", "120.2,23 121.6,25.2 121,22", "108.7,19.3 110.9,20 109.6,18.3",
    "113.5,-22 114,-26.5 115,-34.2 118,-35 124,-33 129,-31.6 131.3,-31.5 135.8,-34.9 138,-33 138.3,-35.6 140.6,-38 146.3,-39 150,-37.4 151.3,-33.5 153.5,-28.5 152.8,-25 149,-20.5 146,-18.8 145.3,-15 143.5,-14.2 142.5,-10.8 141.5,-13.5 140.8,-17.4 139,-17.3 135.5,-15 136.8,-12.2 132.6,-11.5 129.5,-14.9 126,-14 122.3,-18 117,-20.6", "144.7,-40.8 148.3,-41 147.5,-43.5 146,-43.5", "172.7,-34.5 175.8,-36.7 178.4,-37.7 175.2,-41.6 173.8,-39.2 174.8,-37", "172.7,-40.6 174.2,-41.8 170.7,-45.9 168.4,-46.6 166.6,-45.8",
    "-84.8,22 -80,23 -74.3,20.2 -77.5,19.9 -82,22.3", "-74.3,18.4 -72.8,19.9 -68.5,18.6 -71.5,17.7", "-180,-84 -180,-78 -150,-77 -130,-74 -100,-72.5 -75,-72 -62,-65 -57,-63.4 -61,-70 -62,-75 -35,-78 -15,-72 10,-70 40,-69 55,-66 80,-68 100,-66 130,-66.3 150,-68.5 170,-72 165,-78 180,-78 180,-84 180,-90 -180,-90"];
  const CI = "-7.5,4.35 -7.4,5.5 -8.6,6.5 -8.3,7.6 -8.2,8.5 -7.9,8.8 -8.1,9.5 -8,10.2 -7,10.2 -6.2,10.6 -5.5,10.4 -4.7,9.8 -3.6,9.9 -2.8,9.6 -2.5,8.2 -3.2,6.8 -3.1,5.1 -4,5.25 -5,5.1 -6,4.7", EAUX = ["47,45 51,47 53,45.3 50.5,44.4 53,42 53.5,37 50,37.4 49.5,40.3 47.5,43", "31.8,-.5 34,0 33.5,-2.5 32,-2.5", "-92,46.8 -88,48.8 -84.5,46.6 -88,46.7", "-87.8,42 -86,46 -86.3,42", "-84,45.8 -80,45 -82.3,43"];
  const carte = (() => { const c = document.createElement("canvas"), L = c.width = 4096, H = c.height = 2048, x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, L, H); x.lineJoin = "round";
    const trace = (s, coul, bord) => { x.beginPath(); s.split(" ").forEach((p, i) => { const [a, b] = p.split(","); x[i ? "lineTo" : "moveTo"]((+a + 180) / 360 * L, (90 - b) / 180 * H); }); x.closePath(); x.fillStyle = x.strokeStyle = coul; x.fill(); if (bord) { x.lineWidth = bord; x.stroke(); } };
    x.filter = "blur(2px)"; TERRES.forEach(s => trace(s, "#f00")); EAUX.forEach(s => trace(s, "#000")); trace(CI, "#ff0");
    const t = new T.CanvasTexture(c); t.anisotropy = 8; t.wrapS = T.RepeatWrapping; return t; })();
  const sur = (lon, lat, r) => { const a = lon * PI / 180, b = lat * PI / 180; return V(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, -Math.sin(a) * Math.cos(b) * r); };
  const RAYON = 1.3, air = { t: { value: 0 }, o: { value: 1 }, carte: { value: carte }, sol: { value: V(-.5, .62, .75).normalize() } };
  const globe = new T.Group(), boule = new T.Mesh(new T.SphereGeometry(RAYON, 128, 96), new T.ShaderMaterial({ uniforms: air, vertexShader: "varying vec3 q,m,e;varying vec2 u;void main(){u=uv;q=normalize(position);vec4 w=modelMatrix*vec4(position,1.);m=normalize(mat3(modelMatrix)*normal);e=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: `varying vec3 q,m,e;varying vec2 u;uniform float t;uniform vec3 sol;uniform sampler2D carte;${BRUIT}
    void main(){float lat=asin(clamp(q.y,-1.,1.))*57.2958,lon=(u.x-.5)*360.;
      vec2 trem=vec2(n(q*26.)*.6+n(q*61.)*.4-.5,n(q*26.+7.)*.6+n(q*61.+7.)*.4-.5)*vec2(.0036,.0072);vec3 k=texture2D(carte,u+trem).rgb;float terre=smoothstep(.42,.58,k.r),pays=smoothstep(.4,.6,texture2D(carte,u).g)*terre,cote=smoothstep(.0,.5,k.r);
      float g=fbm(q*7.),f=fbm(q*26.+g*2.),al=abs(lat)+(g-.5)*16.;
      float afro=smoothstep(-22.,-12.,lon)*smoothstep(78.,58.,lon),aus=step(lat,-10.)*smoothstep(110.,120.,lon),asie=smoothstep(55.,75.,lon)*smoothstep(118.,100.,lon)*smoothstep(34.,40.,al)*smoothstep(50.,45.,al);
      float desert=max(smoothstep(12.,18.,al)*smoothstep(37.,30.,al)*max(max(afro*step(0.,lat),aus),afro*smoothstep(26.,12.,lon)*step(lat,0.)*.9),asie*.8);
      desert=max(desert,smoothstep(24.,30.,al)*smoothstep(42.,36.,al)*smoothstep(-122.,-116.,lon)*smoothstep(-98.,-106.,lon)*.8);
      vec3 vert=mix(vec3(.07,.25,.09),vec3(.24,.38,.13),smoothstep(5.,20.,al));vert=mix(vert,vec3(.13,.27,.13),smoothstep(44.,58.,al));
      vec3 sols=mix(vert,vec3(.80,.62,.38),desert)*(.62+f*.8);sols=mix(sols,vec3(.88,.93,.97),max(smoothstep(66.,76.,al),smoothstep(59.,64.,lat)*smoothstep(-60.,-54.,lon)*smoothstep(-15.,-22.,lon)));
      sols=mix(sols,vec3(1.,.44,.09)*(.86+f*.3),pays);
      vec3 mer=mix(vec3(.012,.07,.2),vec3(.03,.2,.38),cote*.9+(g-.4)*.35);
      vec3 l=normalize(sol),v=normalize(e),n0=normalize(m);float jour=dot(n0,l),d=smoothstep(-.25,.9,jour);
      vec3 c=mix(mer,sols,terre)*(.16+d*1.2);c+=(1.-terre)*pow(max(dot(n0,normalize(l+v)),0.),60.)*vec3(.55,.62,.66)*.55;
      float nu=smoothstep(.56,.8,fbm(q*vec3(4.,7.,4.)+n(q*5.+t*.01)*1.2+vec3(t*.008,0.,3.)))*(1.-exp(-pow(distance(vec2(lon,lat),vec2(-5.5,7.5))/16.,2.)));c=mix(c,vec3(.95,.97,1.)*(.14+d),nu*.62);
      float r=1.-max(dot(n0,v),0.);c+=vec3(.25,.55,1.)*pow(r,2.6)*(.25+d*.95);gl_FragColor=vec4(c,1.);}` }));
  const couronne = new T.Mesh(new T.PlaneGeometry(6, 6), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: air, vertexShader: "varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 u;uniform float o;void main(){float r=length(u)*3.,d=max(r-1.26,0.),c=.62+.38*dot(normalize(u+.0001),normalize(vec2(-.6,.8)));gl_FragColor=vec4(vec3(.2,.5,1.)*(exp(-d*9.)*.75+exp(-d*2.6)*.24)*c*smoothstep(3.,2.,r)*o,1.);}` }));
  globe.add(boule, couronne); scene.add(globe);

  /* ---------- Lumière de studio ---------- */
  { const s = new T.Scene(), g = new T.BoxGeometry(1, 1, 1), p = (x, y, z, a, b, c, i, t = [1, 1, 1]) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(...t.map(v => v * i)) })); m.position.set(x, y, z); m.scale.set(a, b, c); s.add(m); };
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(.085, .095, .13), side: T.BackSide })); m.scale.setScalar(20); s.add(m);
    p(-2, 9, 1, 8, .2, 5, 9); p(-9, 3, 3, .2, 9, 3, 8); p(9, 1, 5, .2, 9, .9, 9, [.75, .87, 1]); p(3, 3, 9.5, 3.4, 2.2, .2, 3.4); p(4, -8, -3, 6, .2, 5, .5, [1, .6, .35]); p(7, 2, -9, 5, 5, .2, 1.6, [1, .65, .4]);
    const pm = new T.PMREMGenerator(rendu); scene.environment = pm.fromScene(s, .015).texture; }
  const key = new T.DirectionalLight(0xfff8f0, 1.35); key.position.set(-6, 9, 11); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 36 }); key.shadow.radius = 3; key.shadow.bias = -.0005; key.shadow.normalBias = .015;
  const contre = new T.DirectionalLight(0x7fa6ff, .9); contre.position.set(8, 3, -9);
  const CHAUD = C("#ff9a50"), FROID = C("#7fb2ff"), lueur = new T.PointLight(CHAUD, 1.7, 17, 1.3); scene.add(key, contre, lueur);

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

  /* ---------- Repère : Côte d'Ivoire ---------- */
  const ABJ = sur(-5.5, 7.5, RAYON), repere = (() => { const f = new T.Shape(), r = .2, h = .47, a = Math.asin(r / h), trou = new T.Path(); f.moveTo(0, 0); f.lineTo(Math.cos(a) * r, h - Math.sin(a) * r); f.absarc(0, h, r, -a, PI + a, false); f.closePath(); trou.absarc(0, h, .082, 0, PI * 2, true); f.holes.push(trou);
    const g = new T.ExtrudeGeometry(f, { depth: .05, bevelEnabled: true, bevelSize: .014, bevelThickness: .02, bevelOffset: -.014, bevelSegments: 5, curveSegments: 48 }), p = mesh(g, new T.ShaderMaterial({ vertexShader: "varying vec3 m;void main(){m=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 m;void main(){float d=dot(normalize(m),normalize(vec3(-.5,.7,.6)));gl_FragColor=vec4(vec3(1.,.33,.06)*(.62+.62*max(d,0.))+vec3(.5)*pow(max(d,0.),24.),1.);}" })), blanc = mesh(new T.CircleGeometry(.09, 40), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 0, h, .012); p.castShadow = blanc.castShadow = false; const o = G(p, blanc); o.scale.setScalar(1.3); return o; })();
  const onde = new T.Mesh(new T.RingGeometry(.8, 1, 64), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false })); onde.position.copy(ABJ).multiplyScalar(1.006); onde.quaternion.setFromUnitVectors(V(0, 0, 1), ABJ.clone().normalize()); boule.add(onde); globe.add(repere);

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
    const act = actif(), pl = plongee(), ouvert = act >= 0, v = calme || !pret ? 1 : 1 - Math.exp(-dt * 4.2); if (ouvert) dernier = act;
    if (!calme) { temps += dt; sx += (mx - sx) * dt * 2; sy += (my - sy) * dt * 2; }
    if (!ouvert && !tire) { if (!calme && survol < 0) angle -= dt * .07; angle -= elan; elan *= .94; } if (!ouvert) vire *= .9;
    foc += ((ouvert ? 1 : 0) - foc) * v;
    O.forEach((g, i) => {
      const u = g.userData, r = rayons[i], th = ANG[i] + angle, moi = ouvert && i === act; g.position.set(Math.cos(th) * r, Math.sin(temps * .9 + i * 1.7) * .1, Math.sin(th) * r * etire);
      u.k += ((survol === i && !ouvert ? 1.18 : 1) - u.k) * Math.min(1, dt * 9 + (calme ? 1 : 0)); u.s += ((!ouvert || moi ? 1 : 0) - u.s) * v; g.scale.setScalar(Math.max(.0001, u.s * u.k * ech * Math.max(0, 1 - pl * 2.6))); g.visible = u.s > .01;
      g.rotation.set((1 - foc) * -.12 + Math.sin(temps * .4 + i * 2) * .05, -.2 + Math.sin(temps * .5 + i) * .26 + (moi ? vire : 0), Math.sin(temps * .33 + i * 3) * .05);
    });
    const l = 1 - foc; globe.visible = foc < .985; globe.scale.setScalar(Math.max(.0001, l * (portrait ? 1 : 1.12))); boule.rotation.set(-elev + .03, -PI / 2 - (1 + Math.sin(temps * .32) * 15) * PI / 180, 0); boule.updateMatrix(); air.t.value = temps; air.o.value = l * l;
    { const p = calme ? .5 : temps * .55 % 1; onde.scale.setScalar(.03 + p * .16); onde.material.opacity = (1 - p) * .9; repere.position.copy(ABJ).multiplyScalar(1.015).applyMatrix4(boule.matrix); repere.position.y += calme ? 0 : Math.abs(Math.sin(temps * 2.1)) * .035; }
    trait.opacity = .26 * l * Math.max(0, 1 - pl * 3); anneaux.forEach(x => x.visible = foc < .98); roches.visible = foc < .9; roches.rotation.y = angle * .7;
    drone.position.set(Math.cos(temps * .6) * 1.35, 1.02 + Math.sin(temps * 1.3) * .07, .35 + Math.sin(temps * .6) * .65); drone.rotation.set(.06, Math.sin(temps * .5) * .6, Math.sin(temps * .6) * .1); if (!calme) helices.forEach(h => h.rotation.y += dt * 34);

    a.set(sx * 1.6 * l, Math.sin(elev) * dist, Math.cos(elev) * dist); const o = O[dernier].position; b.set(o.x, .02, o.z); const d = portrait ? Math.max(6.6, 4.1 / cam.aspect + 3.6) : 6.1;
    if (ouvert) { a.set(b.x, b.y + d * .2, b.z + d * .98); q.copy(b); } else q.set(0, portrait ? 0 : -.1, 0);
    if (!pret) { pos.copy(a); vise.copy(q); } else { pos.lerp(a, v); vise.lerp(q, v); }
    lueur.color.copy(FROID).lerp(CHAUD, foc); lueur.position.set((b.x + 2.8) * foc, (b.y + 1) * foc, (b.z - 2) * foc); key.position.set(-6 + vise.x, 9, 11 + vise.z); key.target.position.set(vise.x, 0, vise.z); key.target.updateMatrixWorld();
    cam.position.copy(pos);
    repere.scale.setScalar(1 - .8 * pl);
    if (pl > 0) { // plongée vers la Côte d'Ivoire : la distance fond régulièrement jusqu'au sol
      globe.updateMatrixWorld(true); const cible = ABJ.clone().applyMatrix4(boule.matrixWorld), n = cible.clone().normalize(), u = pos.clone().sub(cible), d0 = u.length();
      u.divideScalar(d0).lerp(n, pl).normalize(); cam.position.copy(cible).addScaledVector(u, Math.pow(d0, 1 - pl) * Math.pow(.62, pl)); cam.lookAt(vise.clone().lerp(cible, Math.min(1, pl * 2.2)));
    } else cam.lookAt(vise);
    const ox = portrait ? 0 : -.07 - .16 * foc, oy = portrait ? -.1 + .3 * foc : .02 - .02 * foc; cam.setViewOffset(W, H, ox * (1 - pl) * W, oy * (1 - pl) * H, W, H); cam.updateMatrixWorld();
    ciel.position.copy(pos); ciel.rotation.set(sy * .05, temps * .004 + sx * .06, 0); couronne.quaternion.copy(cam.quaternion); repere.quaternion.copy(cam.quaternion);
    if (!ouvert) liens.forEach((n, i) => { const g = O[i], t = parseFloat(n.style.getPropertyValue("--t")); q.copy(g ? g.position : globe.position); if (!g) q.y -= .75; q.project(cam); n.style.transform = `translate(${(Math.min(W - larg[i], Math.max(larg[i], (q.x + 1) / 2 * W)) - t / 2).toFixed(1)}px,${((1 - q.y) / 2 * H - t * (g ? (W < 600 ? .3 : .36) : .5)).toFixed(1)}px)`; n.style.zIndex = Math.round((1 - q.z) * 1e4); });
    if (pret && ms > 0 && brut < 250 && !pl) { lent += brut; if (++nb === 40) { if (lent / nb > 24 && qualite > mini) { qualite = Math.max(mini, qualite - .25); cadrer(); } lent = nb = 0; } }
    rendu.render(scene, cam); if (!pret) document.body.classList.add("gl"); pret = true;
  }
  new ResizeObserver(cadrer).observe(stage); new IntersectionObserver(e => vu = e[0].isIntersecting).observe(stage);
  cadrer(); image(performance.now());
};
