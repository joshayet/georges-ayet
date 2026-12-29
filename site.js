{
const D = window.PORTFOLIO, R = D.rubriques, $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calme = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- Pages ---------- */
const FORMATS = { photo: ["Photo", "1600 × 2000 px"], mobile: ["Écran", "1080 × 2280 px"], web: ["Page web", "1920 × 1240 px"], affiche: ["Affiche", "1500 × 2000 px"],
  carre: ["Visuel", "1080 × 1080 px"], post: ["Publication", "1080 × 1350 px"], large: ["Visuel", "1800 × 1200 px"], video: ["Vidéo", "1920 × 1080 px"], reel: ["Reel", "1080 × 1920 px"] };
const icone = f => /video|reel/.test(f) ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>'
  : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 17l5-5 4 4 3-3 6 5"/><circle cx="15.5" cy="8.5" r="1.5"/></svg>';
const cadre = (src, f, alt, ratio, drive, entier) => {
  if (/^https:/.test(drive || "")) return `<a class="cadre renvoi" href="${esc(drive)}" target="_blank" rel="noopener" aria-label="Voir la vidéo sur Google Drive : ${esc(alt)}"><img src="${esc(src)}" alt="" loading="lazy"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l12 7-12 7z"/></svg></i><span>Voir sur Google Drive</span></a>`;
  if (!src) return `<div class="cadre">${icone(f)}<b>${FORMATS[f][0]} à venir</b>${FORMATS[f][1]}</div>`;
  if (/\.(mp4|webm)$/i.test(src)) return `<div class="cadre film"${ratio ? ` style="aspect-ratio:${esc(ratio)}"` : ""}><video src="${esc(src)}" poster="${esc(src.replace(/\.\w+$/, ".jpg"))}" controls playsinline preload="none" aria-label="${esc(alt)}"></video></div>`;
  return `<div class="cadre${entier ? " entier" : ""}"${ratio ? ` style="aspect-ratio:${esc(ratio)}"` : ""}><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"><button type="button" data-zoom aria-label="Agrandir : ${esc(alt)}"></button></div>`;
};
const infos = p => {
  const l = [["Client", p.client], ["Objectif", p.objectif], ["Rôle", p.role], ["Résultat", p.resultat]].filter(x => x[1]);
  if (!p.titre && !p.note && !l.length && !p.lien) return "";
  return `<div class="infos">${p.titre ? `<h3>${esc(p.titre)}</h3>` : ""}${p.note ? `<p>${esc(p.note)}</p>` : ""}${l.length ? `<dl>${l.map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join("")}</dl>` : ""}${/^https?:/.test(p.lien || "") ? `<p><a href="${esc(p.lien)}">Voir le projet en ligne</a></p>` : ""}</div>`;
};
const CADENAS = '<svg class="cadenas" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.5a5 5 0 0 1 10 0V10M5.5 10h13v10h-13zM12 14v2.5"/></svg>';
const PROJETS = R.flatMap(r => r.sous).flatMap(s => s.dossiers || []);
const dossier = d => `<article><${d.images ? `button type="button" data-projet="${PROJETS.indexOf(d)}"` : d.coffre ? `button type="button" data-coffre="${esc(d.coffre)}"` : `a href="${esc(d.lien)}"`} class="dossier" style="--c:${esc(d.couleur)};--f:${esc(d.feuille)}"><span class="objet" aria-hidden="true"><i class="ombre"></i><span class="flotte"><span class="volume"><i class="dos"></i><i class="feuille vierge"></i><span class="feuille"><img class="logo${d.plein ? " plein" : ""}" src="${esc(d.logo)}" alt=""><img class="capture" src="${esc(d.capture || d.images[0])}" alt=""></span><i class="rabat"><b>${esc(d.titre)}</b>${d.coffre ? CADENAS : ""}</i></span></span></span><span class="legende"><h3>${esc(d.titre)}</h3><span>${esc(d.note)}</span><u>${d.images ? `Voir les ${d.images.length} visuels` : d.coffre ? "Projet personnel, ouvrir avec le code" : "Ouvrir le site"}</u></span></${d.coffre || d.images ? "button" : "a"}></article>`;
// Vitrine : une seule image flotte, avec son ombre au sol. La toucher à droite montre la suivante, à gauche la précédente.
function vitrine(el, items, nom) {
  el.classList.add("vit"); el.setAttribute("role", "group"); el.setAttribute("aria-label", nom);
  el.innerHTML = `<div class="vit-scene"></div><div class="vit-bas"><button type="button" class="vit-fl" aria-label="Image précédente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="vit-texte" aria-live="polite"></div><button type="button" class="vit-fl" aria-label="Image suivante"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div><button type="button" class="vit-grand">Agrandir</button>`;
  const scene = el.querySelector(".vit-scene"), texte = el.querySelector(".vit-texte"), fl = el.querySelectorAll(".vit-fl"), n = items.length;
  let k = -1, piece = null, x0 = null, glisse = false;
  const charger = i => { const im = new Image(); im.src = items[(i + n) % n].src; };
  const aller = (i, sens) => {
    if (sens < 0 && i < 0) i = n - 1; i = (i + n) % n; if (i === k) return;
    const vieux = piece, d = items[i], avait = vieux && document.activeElement === vieux; k = i;
    scene.querySelectorAll(".part").forEach(p => p.remove());
    piece = document.createElement("button"); piece.type = "button"; piece.className = "piece"; piece.setAttribute("aria-label", d.titre + ", image " + (i + 1) + " sur " + n + ". Voir la suivante");
    piece.innerHTML = `<span class="leve"><span class="plan"><img src="${esc(d.src)}" alt="" draggable="false"></span></span><i class="sol"></i>`;
    scene.append(piece); if (avait) piece.focus({ preventScroll: true });
    texte.innerHTML = `<b>${esc(d.titre)}</b>${d.note ? `<span>${esc(d.note)}</span>` : ""}<small>${i + 1} / ${n}</small>`;
    if (vieux) {
      vieux.classList.add("part"); vieux.tabIndex = -1; vieux.setAttribute("aria-hidden", "true");
      if (calme || !sens) vieux.remove(); else {
        const o = { duration: 620, easing: "cubic-bezier(.5,0,.2,1)", fill: "both" };
        vieux.animate([{ transform: "none", opacity: 1 }, { transform: `translateX(${-70 * sens}%) rotateY(${38 * sens}deg) scale(.7)`, opacity: 0 }], o).onfinish = () => vieux.remove();
        piece.animate([{ transform: `translateX(${70 * sens}%) rotateY(${-38 * sens}deg) scale(.7)`, opacity: 0 }, { transform: "none", opacity: 1 }], { ...o, fill: "backwards" });
      }
    }
    charger(i + 1); charger(i - 1);
  };
  const gauche = e => { const r = piece.getBoundingClientRect(); return e.clientX < r.left + r.width * .35 && k > 0; };
  scene.addEventListener("click", e => { const p = e.target.closest(".piece"); if (!p || p !== piece || glisse) return; if (e.detail && gauche(e)) aller(k - 1, -1); else aller(k + 1, 1); });
  scene.addEventListener("pointerdown", e => { x0 = e.clientX; glisse = false; });
  scene.addEventListener("pointerup", e => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 40) { glisse = true; setTimeout(() => glisse = false, 60); aller(k + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); } });
  scene.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || !piece) return; piece.style.cursor = gauche(e) ? "w-resize" : "e-resize"; if (calme) return; const r = scene.getBoundingClientRect(); scene.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 22 + "deg"); scene.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 12 + "deg"); });
  scene.addEventListener("pointerleave", () => { scene.style.removeProperty("--rx"); scene.style.removeProperty("--ry"); });
  el.addEventListener("keydown", e => { if (e.key === "ArrowRight") aller(k + 1, 1); else if (e.key === "ArrowLeft") aller(k - 1, -1); });
  fl[0].addEventListener("click", () => aller(k - 1, -1)); fl[1].addEventListener("click", () => aller(k + 1, 1));
  el.querySelector(".vit-grand").addEventListener("click", () => { const b = $("zoom").querySelector("img"); b.src = items[k].src; b.alt = items[k].titre; $("zoom").showModal(); });
  aller(0, 0); return i => aller(i, i > k ? 1 : -1);
}
let vaVitrine = null;
const telephone = (s, i) => { const p = s.projets[0]; return `<section class="sous espace" id="sous-${i}"><h2>${esc(s.nom)}</h2><div class="demo"><div class="tel" data-tel><div class="tel-flotte"><div class="tel-corps">${"<i></i>".repeat(14)}<div class="tel-face"><div class="tel-ecran">${p.medias.map((m, k) => `<img src="${esc(m)}" alt="${esc(p.titre + ", " + p.ecrans[k])}" draggable="false"${k ? "" : ' class="vue"'}>`).join("")}</div></div></div></div></div>
  <div class="tel-texte"><h3>${esc(p.titre)}</h3><p>${esc(p.note)}</p><div class="tel-liste">${p.ecrans.map((e, k) => `<button type="button" data-ecran="${k}" aria-pressed="${!k}"><b>${k + 1}</b>${esc(e)}</button>`).join("")}</div><div class="tel-actions"><button type="button" data-pause></button><button type="button" data-grand>Agrandir l'écran</button></div></div></div></section>`; };
let arreterTel = () => {};
function lancerTel() { // les écrans défilent ; survol, glissement du doigt, boutons et pause
  arreterTel(); arreterTel = () => {};
  const t = document.querySelector("[data-tel]"); if (!t) return;
  const bloc = t.parentElement, im = [...t.querySelectorAll("img")], bt = [...bloc.querySelectorAll("[data-ecran]")], pause = bloc.querySelector("[data-pause]"), ecran = t.querySelector(".tel-ecran");
  let k = 0, marche = !calme, survol = false, visible = true, depart = null;
  const dire = () => { pause.textContent = marche ? "Mettre en pause" : "Lancer le défilement"; bloc.classList.toggle("marche", marche); };
  const aller = (n, sens) => {
    n = (n + im.length) % im.length; if (n === k) return;
    im.forEach(x => x.getAnimations().forEach(a => a.cancel()));
    const o = { duration: calme ? 0 : 700, easing: "cubic-bezier(.65,0,.2,1)" }, v = { visibility: "visible" };
    im[k].animate([{ ...v, transform: "none" }, { ...v, transform: `translateX(${-100 * sens}%)` }], o); im[n].animate([{ ...v, transform: `translateX(${100 * sens}%)` }, { ...v, transform: "none" }], o);
    im[k].classList.remove("vue"); im[n].classList.add("vue"); k = n; bt.forEach((b, j) => b.setAttribute("aria-pressed", j === k));
  };
  let h = 0; const relancer = () => { clearInterval(h); h = setInterval(() => marche && !survol && visible && !document.hidden && aller(k + 1, 1), 3200); };
  const oeil = new IntersectionObserver(e => visible = e[0].isIntersecting); oeil.observe(t);
  bt.forEach((b, j) => b.addEventListener("click", () => { aller(j, j > k ? 1 : -1); relancer(); }));
  pause.addEventListener("click", () => { marche = !marche; dire(); relancer(); });
  bloc.querySelector("[data-grand]").addEventListener("click", () => { const b = $("zoom").querySelector("img"); b.src = im[k].src; b.alt = im[k].alt; $("zoom").showModal(); });
  t.addEventListener("pointerenter", e => survol = e.pointerType === "mouse"); t.addEventListener("pointerleave", () => { survol = false; t.style.removeProperty("--rx"); t.style.removeProperty("--ry"); });
  t.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || calme) return; const r = t.getBoundingClientRect(); t.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 40 + "deg"); t.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 16 + "deg"); });
  ecran.addEventListener("pointerdown", e => { depart = e.clientX; ecran.setPointerCapture(e.pointerId); });
  ecran.addEventListener("pointerup", e => { const d = e.clientX - depart; if (depart !== null && Math.abs(d) > 30) { aller(k + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); relancer(); } depart = null; });
  ecran.addEventListener("pointercancel", () => depart = null);
  dire(); relancer(); arreterTel = () => { clearInterval(h); oeil.disconnect(); };
}
const libre = p => `<div class="libre"${p.base ? ` style="--b:${p.base}px"` : ""}>${p.medias.map((m, k) => `<div class="cadre" style="--r:${p.ratios[k]}"><img src="${esc(m)}" alt="${esc(p.titre + ", " + (k + 1))}" loading="lazy"><button type="button" data-zoom aria-label="Agrandir : ${esc(p.titre + ", " + (k + 1))}"></button></div>`).join("")}</div>`;
const section = (s, i) => {
  if (s.telephone) return telephone(s, i);
  if (s.dossiers) return `<section class="sous espace" id="sous-${i}"><h2>${esc(s.nom)}</h2><div class="dossiers n${s.dossiers.length}">${s.dossiers.map(dossier).join("")}</div></section>`;
  if (s.format === "libre") return `<section class="sous" id="sous-${i}"><h2>${esc(s.nom)}</h2><div class="projets serie">${s.projets.map(p => `<article>${infos(p)}${libre(p)}</article>`).join("")}</div></section>`;
  const serie = s.projets.some(p => p.medias.length > 1);
  return `<section class="sous" id="sous-${i}"><h2>${esc(s.nom)}</h2><div class="projets ${serie ? "serie" : "un"} p-${s.format}">${s.projets.map(p => {
    const f = p.format || s.format, g = `<div class="grille ${f}">${p.medias.map((m, k) => cadre(m, f, p.titre ? p.titre + (p.medias.length > 1 ? ", " + (k + 1) : "") : `${s.nom}, ${k + 1}`, p.ratio, p.drive, p.entier)).join("")}</div>`;
    if (f === "libre") return `<article>${infos(p)}${libre(p)}</article>`;
    return `<article class="a-${f}">${serie ? infos(p) + g : g + infos(p)}</article>`;
  }).join("")}</div></section>`;
};

$("planetes").innerHTML = R.map(r => `<a href="#${r.id}" draggable="false"><span>${esc(r.nom)}</span></a>`).join("") + '<a href="#profil" draggable="false"><span>Profil</span></a>';
$("plan").innerHTML = R.map(r => `<a href="#${r.id}">${esc(r.nom)}</a>`).join("");
$("portrait").innerHTML = D.portrait ? `<img class="photo-profil" src="${esc(D.portrait)}" alt="Portrait de Georges Ayet" width="720" height="1156">` : cadre("", "photo", "").replace("Photo à venir", "Portrait à venir");
{ // Les logos se montrent au survol, au clavier, ou d'un appui sur mobile.
  const b = $("b-outils"), t = b.parentElement, met = v => { t.classList.toggle("la", v); b.setAttribute("aria-expanded", v); };
  t.addEventListener("pointerenter", e => e.pointerType === "mouse" && met(true)); t.addEventListener("pointerleave", e => e.pointerType === "mouse" && met(false));
  b.addEventListener("focus", () => b.matches(":focus-visible") && met(true)); b.addEventListener("blur", () => met(false));
  let doigt = false; b.addEventListener("pointerdown", e => doigt = e.pointerType !== "mouse"); b.addEventListener("click", () => { if (doigt) met(!t.classList.contains("la")); });
}
{
  const c = D.contact, tel = c.whatsapp.replace(/\D/g, "");
  const LOGOS = { // logos officiels, posés sur des planètes à leurs couleurs
    email: '<g transform="translate(12 12) scale(.27) translate(-96 -75)"><path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.320 2.690 6 6 6"/><path fill="#34a853" d="M120 108h14c3.320 0 6-2.690 6-6V59l-20 15"/><path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.420-8.470-11.650-14.400-7.200"/><path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/><path fill="#c5221f" d="M52 51v8l20 15V48l-5.600-4.200c-5.940-4.450-14.400-.22-14.400 7.200"/></g>',
    whatsapp: '<path fill="#fff" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',
    linkedin: '<path fill="#fff" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>',
    instagram: '<path fill="#fff" d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/>',
    facebook: '<path fill="#fff" d="M13.500 23v-9.500h3.200l.5-3.700h-3.700V7.400c0-1.070.3-1.800 1.830-1.800h1.970V2.290c-.34-.04-1.500-.14-2.850-.14-2.820 0-4.750 1.720-4.750 4.880V9.800H6.500v3.700h3.200V23z"/>' };
  $("liens").innerHTML = [["email", "E-mail : " + c.email, c.email && "mailto:" + c.email], ["whatsapp", "WhatsApp : " + c.whatsapp, tel && "https://wa.me/" + tel], ["linkedin", "LinkedIn", c.linkedin], ["instagram", "Instagram", c.instagram], ["facebook", "Facebook", c.facebook]]
    .filter(x => /^(https:|mailto:)/.test(x[2] || "")).map(x => `<a class="astre a-${x[0]}" href="${esc(x[2])}" title="${esc(x[1])}" aria-label="${esc(x[1])}"><svg viewBox="0 0 24 24" aria-hidden="true">${LOGOS[x[0]]}</svg></a>`).join("");
}

let actif = -1, premier = true;
function route() {
  const h = location.hash.slice(1), i = R.findIndex(r => r.id === h);
  const change = i !== actif; actif = i;
  if (h === "contact") { actif = premier ? -1 : actif; }
  document.body.classList.toggle("ouvert", i >= 0);
  $("tete").hidden = $("rubrique").hidden = i < 0; $("accueil-suite").hidden = i >= 0;
  if (i >= 0 && change) {
    const r = R[i], s = r.sous.filter(x => x.ouvert), n = R[(i + 1) % R.length];
    $("tete").innerHTML = `<a href="#accueil">Retour au système</a><h1 tabindex="-1">${esc(r.nom)}</h1><p>${esc(r.texte)}</p><div class="puces">${s.map((x, k) => `<button type="button" data-va="${k}">${esc(x.nom)}</button>`).join("")}</div>`;
    $("rubrique").innerHTML = (r.vitrine ? `<section class="sous salle" id="sous-0"><h2 class="cache">${esc(r.nom)}</h2><div id="vitrine"></div></section>` : s.map(section).join("")) + `<div class="suite"><a href="#accueil">Retour au système</a><a href="#${n.id}">Suivant : ${esc(n.nom)}</a></div>`;
    lancerTel(); vaVitrine = null;
    if (r.vitrine) {
      const debut = [], items = []; s.forEach(x => { debut.push(items.length); x.projets.forEach(p => p.medias.forEach(m => items.push({ src: m, titre: p.titre, note: p.note || x.nom }))); });
      const va = vitrine($("vitrine"), items, r.nom); vaVitrine = j => va(debut[j]);
    }
    scrollTo({ top: 0, behavior: "instant" });
    $("tete").querySelector("h1").focus({ preventScroll: true });
  } else if (i < 0) {
    const e = ["profil", "expertise", "contact", "contenu"].includes(h) && $(h);
    if (e) e.scrollIntoView(); else if (!premier) scrollTo({ top: 0, behavior: change ? "instant" : "smooth" });
  }
  premier = false;
}
addEventListener("hashchange", route); route();
document.addEventListener("play", e => document.querySelectorAll("video").forEach(v => v !== e.target && v.pause()), true); // une vidéo à la fois

const zoom = $("zoom");
document.addEventListener("click", e => {
  const v = e.target.closest("[data-va]"), z = e.target.closest("[data-zoom]");
  if (v && vaVitrine) { vaVitrine(+v.dataset.va); $("sous-0").scrollIntoView(); } else if (v) $("sous-" + v.dataset.va).scrollIntoView();
  if (z) { const a = z.previousElementSibling, b = zoom.querySelector("img"); b.src = a.src; b.alt = a.alt; zoom.showModal(); }
  if (e.target === zoom || e.target.id === "fermer") zoom.close();
  const l = e.target.closest('a[href^="#"]');           // re-clic sur la même ancre
  if (l && l.getAttribute("href") === location.hash) route();
});

{ // Dossiers : le dossier cliqué passe au premier plan, s'ouvre, puis mène au site. Échap ou un clic à côté annule.
  let ouvert = null, minuterie = 0;
  const voile = document.createElement("div"); voile.className = "voile"; voile.setAttribute("role", "status"); document.body.append(voile);
  const code = document.createElement("form"); code.className = "code"; code.setAttribute("role", "dialog"); code.setAttribute("aria-modal", "true"); code.setAttribute("aria-labelledby", "code-titre"); code.noValidate = true;
  code.innerHTML = '<label id="code-titre" for="code-champ">Projet personnel : entrez le code d\'accès</label><div><input id="code-champ" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="code-erreur"><button class="btn">Ouvrir</button></div><p id="code-erreur" role="alert"></p><button type="button" class="annuler">Annuler</button>';
  document.body.append(code); const champ = code.querySelector("input"), erreur = code.querySelector("p");
  const octets = x => Uint8Array.from(atob(x), c => c.charCodeAt(0));
  const dechiffrer = async (coffre, mot) => {
    const [sel, iv, corps] = coffre.split(".").map(octets), base = await crypto.subtle.importKey("raw", new TextEncoder().encode(mot), "PBKDF2", false, ["deriveKey"]);
    const cle = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: sel, iterations: 400000 }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, cle, corps));
  };
  const pochette = document.createElement("dialog"); pochette.className = "pochette"; pochette.setAttribute("aria-labelledby", "pochette-titre"); document.body.append(pochette);
  let origine = null;
  const montrer = a => { // le contenu du dossier, image par image
    const d = PROJETS[+a.dataset.projet]; origine = a;
    pochette.innerHTML = `<header class="poch-tete"><div><h2 id="pochette-titre">${esc(d.titre)}</h2><p>${esc(d.note)}</p></div><button type="button" class="poch-fermer">Fermer</button></header><div class="poch-vit"></div>`;
    vitrine(pochette.querySelector(".poch-vit"), d.images.map((m, k) => ({ src: m, titre: d.legendes[k] })), d.titre);
    pochette.showModal(); pochette.querySelector(".piece").focus({ preventScroll: true });
  };
  pochette.addEventListener("click", e => { if (e.target.closest(".poch-fermer")) pochette.close(); });
  pochette.addEventListener("close", () => { fermer(); pochette.innerHTML = ""; if (origine && origine.isConnected) origine.focus({ preventScroll: true }); });
  addEventListener("hashchange", () => pochette.open && pochette.close());
  const partir = (a, lien, delai) => { voile.textContent = "Ouverture de " + a.querySelector("h3").textContent + "…"; minuterie = setTimeout(() => { if (self === top) location.assign(lien); else { open(lien, "_blank", "noopener"); fermer(); } }, delai); };
  code.addEventListener("submit", async e => {
    e.preventDefault(); const a = ouvert, mot = champ.value.trim(); if (!a || code.dataset.occupe) return;
    if (!mot) { erreur.textContent = "Entrez le code pour ouvrir ce projet."; champ.focus(); return; }
    code.dataset.occupe = 1; erreur.textContent = "";
    let lien = ""; try { lien = await dechiffrer(a.dataset.coffre, mot); } catch { }
    delete code.dataset.occupe; if (ouvert !== a) return;
    if (!/^https:/.test(lien)) { erreur.textContent = "Code incorrect. Essayez encore."; champ.select(); champ.focus(); code.classList.remove("non"); void code.offsetWidth; code.classList.add("non"); return; }
    code.classList.remove("la"); a.classList.remove("ferme"); a.focus({ preventScroll: true }); partir(a, lien, 1300);
  });
  code.querySelector(".annuler").addEventListener("click", () => fermer());
  document.addEventListener("focusin", e => { if (code.classList.contains("la") && !code.contains(e.target)) champ.focus(); });
  const fermer = () => { const rendre = code.classList.contains("la") && ouvert; code.classList.remove("la", "non"); champ.value = erreur.textContent = ""; if (rendre && rendre.isConnected) rendre.focus({ preventScroll: true }); clearTimeout(minuterie); voile.classList.remove("la"); voile.textContent = ""; if (ouvert) { const a = ouvert; ouvert = null; a.classList.remove("devant", "ferme"); a.classList.add("retour"); setTimeout(() => a.classList.remove("retour"), 700); } };
  document.addEventListener("click", e => {
    if (e.target.closest(".code")) return;
    const a = e.target.closest(".dossier"), verrou = a && a.dataset.coffre;
    const projet = a && a.dataset.projet !== undefined;
    if (projet && calme) return montrer(a);
    if (!a || !verrou && !projet && (calme || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) { if (ouvert && !a) fermer(); return; }
    e.preventDefault();
    if (ouvert) return a === ouvert ? undefined : fermer();
    const r = a.querySelector(".objet").getBoundingClientRect(), L = document.documentElement.clientWidth, H = innerHeight;
    const k = Math.min(1.75, L * .84 / r.width, H * (verrou ? .4 : .5) / r.height);
    a.style.setProperty("--dx", L / 2 - r.left - r.width / 2 + "px"); a.style.setProperty("--dy", H * (verrou ? .45 : .59) - r.top - r.height / 2 + "px"); a.style.setProperty("--k", k);
    ouvert = a; a.classList.remove("retour"); a.classList.add("devant");
    voile.classList.add("la");
    if (verrou) { a.classList.add("ferme"); code.classList.add("la"); champ.focus({ preventScroll: true }); return; }
    if (projet) { voile.textContent = "Ouverture de " + a.querySelector("h3").textContent + "…"; minuterie = setTimeout(() => montrer(a), 1000); return; }
    partir(a, a.href, 1500);
  });
  addEventListener("keydown", e => e.key === "Escape" && ouvert && fermer());
  addEventListener("hashchange", fermer); addEventListener("pagehide", () => clearTimeout(minuterie)); addEventListener("pageshow", e => e.persisted && fermer());
  document.addEventListener("pointermove", e => { // le dossier se tourne vers la souris
    const a = e.pointerType === "mouse" && !calme && e.target.closest(".dossier"); if (!a || a === ouvert) return;
    const r = a.getBoundingClientRect(); a.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 34 + "deg"); a.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 16 + "deg");
  });
  document.addEventListener("pointerout", e => { const a = e.target.closest(".dossier"); if (a && !a.contains(e.relatedTarget)) { a.style.removeProperty("--rx"); a.style.removeProperty("--ry"); } });
}

/* ---------- Voyage : on plonge vers la Côte d'Ivoire, puis une voix de bord lit la présentation ---------- */
let plonge = 0;
{
  const stage = $("stage"), profil = $("profil"), titre = profil.querySelector("h2"), blanc = document.createElement("div"); blanc.className = "arrivee"; document.body.append(blanc);
  const bulle = document.createElement("div"); bulle.className = "bulle"; bulle.innerHTML = '<canvas aria-hidden="true"></canvas><button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-lire" d="M8 5l11 7-11 7z"/><path class="i-stop" d="M7 7h10v10H7z"/></svg><span></span></button>';
  titre.before(bulle); const toile = bulle.querySelector("canvas"), bouton = bulle.querySelector("button"), libelle = bouton.querySelector("span");

  /* La voix : celle du navigateur du visiteur, posée sur une ambiance de cabine. */
  const synth = window.speechSynthesis; let etat = "", tour = 0, garde = [], minuteur = 0, dejaLu = false, son = null, cabine = null, force = 0, cibleForce = 0, image = 0;
  const met = (e, texte) => { etat = e; bulle.dataset.etat = e; const m = e === "parle" || e === "attente" ? "Arrêter" : dejaLu ? "Réécouter" : "Écouter"; libelle.textContent = texte || m; bouton.setAttribute("aria-label", texte || m + " la présentation"); };
  const voixFr = () => { const v = synth.getVoices().filter(x => /^fr/i.test(x.lang)), note = x => (/premium|enhanced|natural|neural|améliorée/i.test(x.name) ? 4 : 0) + (/google|denise|aur[ée]lie|audrey|am[ée]lie|marie|julie|hortense/i.test(x.name) ? 2 : 0) + (/^fr.FR/i.test(x.lang) ? 1 : 0); return v.sort((a, b) => note(b) - note(a))[0]; };
  const deverrouille = () => { // les navigateurs n'autorisent le son qu'après un geste
    try { son = son || new (window.AudioContext || window.webkitAudioContext)(); son.resume(); } catch { }
    if (synth && !etat.match(/parle|attente/)) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); }
  };
  const ambiance = oui => {
    if (!son || son.state !== "running") return; const t = son.currentTime;
    if (!oui) { if (cabine) { const c = cabine; cabine = null; c.g.gain.setTargetAtTime(0, t, .25); setTimeout(() => c.s.forEach(x => x.stop()), 1500); } return; }
    if (cabine) return;
    [[880, 0], [1320, .13]].forEach(([f, d]) => { const o = son.createOscillator(), g = son.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.07, t + d + .015); g.gain.exponentialRampToValueAtTime(.0005, t + d + .3); o.connect(g).connect(son.destination); o.start(t + d); o.stop(t + d + .32); });
    const g = son.createGain(), f = son.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 210; g.gain.value = 0; g.gain.setTargetAtTime(.05, t, .5); f.connect(g).connect(son.destination);
    cabine = { g, s: [55, 82.6, 110.4].map(h => { const o = son.createOscillator(); o.type = "sawtooth"; o.frequency.value = h; o.connect(f); o.start(); return o; }) };
  };
  const arrete = (texte) => { tour++; clearTimeout(minuteur); if (synth && /parle|attente/.test(etat)) synth.cancel(); garde = []; ambiance(false); cibleForce = 0; met("pret", texte); };
  const lit = () => {
    if (!synth) return; const moi = ++tour, v = voixFr();
    if (!v && synth.getVoices().length) return met("pret", "Voix indisponible");
    synth.cancel(); met("attente"); ambiance(true);
    const phrases = ["Destination atteinte : Abidjan, Côte d'Ivoire.", ...[titre, ...profil.querySelectorAll("h2 ~ p")].flatMap(e => e.textContent.trim().match(/[^.!?]+[.!?]*/g) || [])];
    garde = phrases.map((p, i) => { const u = new SpeechSynthesisUtterance(p.trim()); u.lang = "fr-FR"; if (v) u.voice = v; u.pitch = .8; u.rate = .96;
      u.onstart = () => { if (moi !== tour) return; clearTimeout(minuteur); dejaLu = true; if (etat !== "parle") met("parle"); cibleForce = .8; anime(); };
      u.onboundary = () => { if (moi === tour) { force = 1; cibleForce = .6 + Math.random() * .4; } };
      u.onend = () => { if (moi !== tour) return; cibleForce = .12; if (i === phrases.length - 1) arrete(); };
      u.onerror = () => { if (moi === tour) arrete(); };
      return u; });
    setTimeout(() => { if (moi === tour) garde.forEach(u => synth.speak(u)); }, son && son.state === "running" ? 420 : 0);
    minuteur = setTimeout(() => moi === tour && arrete(), 4500);
  };
  /* L'onde : des barres qui vibrent tant que la voix parle. */
  const anime = () => { cancelAnimationFrame(image); image = requestAnimationFrame(trace); };
  const trace = ms => {
    const L = toile.clientWidth, H = toile.clientHeight, d = Math.min(devicePixelRatio || 1, 2), x = toile.getContext("2d"); if (!L) return;
    if (toile.width !== Math.round(L * d)) { toile.width = Math.round(L * d); toile.height = Math.round(H * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, L, H);
    force += (cibleForce - force) * .09; const n = Math.floor(L / 8), t = calme ? 0 : ms / 1000;
    for (let i = 0; i < n; i++) { const p = i / (n - 1) * 2 - 1, env = Math.pow(Math.cos(p * Math.PI / 2), 1.2), v = Math.abs(Math.sin(i * .62 + t * 9) * .5 + Math.sin(i * 1.37 - t * 13) * .32 + Math.sin(i * .23 + t * 5.3) * .3), h = 4 + v * env * force * (H - 6);
      x.fillStyle = Math.abs(p) < .42 ? "#ec6a1f" : "#7fb2ff"; x.globalAlpha = .45 + env * .55; x.beginPath(); const X = (L - n * 8) / 2 + i * 8 + 2, Y = (H - h) / 2; x.moveTo(X + 2, Y); x.arcTo(X + 4, Y, X + 4, Y + h, 2); x.arcTo(X + 4, Y + h, X, Y + h, 2); x.arcTo(X, Y + h, X, Y, 2); x.arcTo(X, Y, X + 4, Y, 2); x.fill(); }
    if (etat === "parle" || force > .02) image = requestAnimationFrame(trace);
  };
  if (!synth) bulle.hidden = true; else { met("pret"); synth.getVoices(); new ResizeObserver(anime).observe(toile); }
  const bascule = () => { bulle.classList.remove("appel"); if (/parle|attente/.test(etat)) return arrete(); try { son = son || new (window.AudioContext || window.webkitAudioContext)(); son.resume().then(() => /parle|attente/.test(etat) && ambiance(true)); } catch { } lit(); };
  bouton.addEventListener("click", bascule);
  profil.addEventListener("click", e => bulle.classList.contains("appel") && !e.target.closest("a,button") && bascule()); // le son attend un premier geste
  new IntersectionObserver(e => { const la = e[e.length - 1].isIntersecting;
    if (!la) { if (/parle|attente/.test(etat)) arrete(); return; }
    if (dejaLu || etat !== "pret" || stage.getBoundingClientRect().bottom > innerHeight * .5) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return bulle.classList.add("appel");
    lit(); }, { threshold: .6 }).observe(bulle);
  document.addEventListener("visibilitychange", () => document.hidden && /parle|attente/.test(etat) && arrete()); addEventListener("pagehide", () => synth && synth.cancel());
  document.addEventListener("play", () => /parle|attente/.test(etat) && arrete(), true);

  /* Le zoom : au clic sur le globe, ou en descendant depuis l'accueil. */
  let enCours = false, molette = 0, fin = 0;
  const possible = () => !calme && actif < 0 && document.body.classList.contains("gl") && !document.querySelector("dialog[open]");
  const enBas = () => scrollY < stage.offsetHeight * .4 && scrollY + innerHeight >= stage.offsetHeight - 8;
  const pars = () => {
    if (enCours) return; enCours = true; document.body.classList.add("plonge"); const debut = performance.now(), duree = 2600;
    const pas = ms => { const p = Math.min(1, Math.max(0, (ms - debut) / duree)); plonge = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; blanc.style.opacity = Math.max(0, (p - .8) / .2);
      if (p < 1) return requestAnimationFrame(pas);
      history.pushState(null, "", "#profil"); profil.scrollIntoView({ behavior: "instant" }); titre.tabIndex = -1; titre.focus({ preventScroll: true });
      plonge = 0; enCours = false; fin = performance.now(); document.body.classList.remove("plonge"); blanc.style.transition = "opacity .7s"; blanc.style.opacity = 0; setTimeout(() => blanc.style.transition = "", 750); };
    requestAnimationFrame(pas);
  };
  $("planetes").lastElementChild.addEventListener("click", e => { if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; deverrouille(); if (!possible()) return; e.preventDefault(); e.stopPropagation(); pars(); });
  addEventListener("wheel", e => { const t = performance.now(), suite = t - molette < 160; molette = t;
    if (enCours || suite && t - fin < 1500) return e.preventDefault();       // l'élan du geste ne dépasse pas la présentation
    if (e.deltaY > 0 && !e.ctrlKey && Math.abs(e.deltaY) > Math.abs(e.deltaX) && possible() && enBas()) { e.preventDefault(); pars(); } }, { passive: false });
  let doigt = null; addEventListener("touchstart", e => doigt = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null, { passive: true });
  addEventListener("touchmove", e => { if (enCours) return e.cancelable && e.preventDefault(); if (!doigt || !e.cancelable || !possible() || !enBas()) return;
    const dx = doigt[0] - e.touches[0].clientX, dy = doigt[1] - e.touches[0].clientY; if (dy > 0 && dy > Math.abs(dx)) { e.preventDefault(); if (dy > 22) pars(); } }, { passive: false });
  addEventListener("touchend", () => enCours && deverrouille());
  addEventListener("keydown", e => { if (!["ArrowDown", "PageDown", " "].includes(e.key)) return; if (enCours) return e.preventDefault(); if (e.target === document.body && possible() && enBas()) { e.preventDefault(); deverrouille(); pars(); } });
}

const lettres = document.fonts ? Promise.race([Promise.all([document.fonts.load('40px "Krona One"'), document.fonts.load("500 30px Poppins")]), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
lettres.catch(() => {}).then(() => { try { if (window.THREE) espace({ $, calme, actif: () => actif, plongee: () => plonge }); } catch (e) { console.error(e); document.body.classList.remove("gl"); } });
}
