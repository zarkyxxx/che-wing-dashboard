// Plateau : chaque jeu est un plateau de construction, et chaque habitant est un joueur en ligne.
import { banque } from '../commun/banque.js';
import { origine } from '../commun/origine.js';
import { charge, f, suite, cle } from '../commun/donnees.js';
import { graph, compte } from '../commun/graph.js';
import { Plateau, Vue } from './plateau.js';
import { TONS, phaseDe, ciel } from './ciel.js';
import { lisible } from './iso.js';
import { $, h, pose, calme, lien, route, periode, surPeriode, PERIODES, choixPeriode, points, tendance, suivi24, fr, maj, image, NB, chiffre } from './outils.js';
import { fiche } from './fiche.js';
import { journal } from './journal.js';
import { comparer } from './comparer.js';
import { recherche } from './chercher.js';

const racine = document.documentElement, dprMax = () => Math.min(innerWidth < 700 ? 3 : 2, devicePixelRatio || 1);
let m, phase, iles = [], page = null, sortie = null; const vues = new Set();

// ---------- le ciel et ses couleurs
let astre;
function cielNeuf() { astre?.remove(); astre = ciel($('#ciel'), phase); poseAstre(); }
// Le soleil et la lune défilent avec la page et se logent là où il n'y a jamais de texte. Seul le grand soleil bas (aube, soir) reste au fond d'un petit écran : tous les textes y sont foncés.
function poseAstre() {
  const petit = innerWidth < 1180; if (petit && (phase === 'aube' || phase === 'soir')) { $('#ciel').firstChild.after(astre); return; }
  if (!petit) { document.body.append(astre); return; }
  const place = page === 'jeu' ? $('.scene') : page === 'accueil' ? $('.total__mot') : null; astre.style.left = astre.style.top = ''; if (place) place.append(astre); else astre.remove();
}
function habille() {
  phase = phaseDe(); const T = TONS[phase]; for (const k of ['encre', 'doux', 'brique', 'bas', 'trait', 'fort', 'surfort', 'hausse', 'baisse']) racine.style.setProperty('--' + k, T[k]); T.bandes.forEach((c, i) => racine.style.setProperty('--ciel' + i, c));
  racine.style.setProperty('--rose', lisible('#FF2F8E', T.brique, 4.6)); racine.style.setProperty('--ligne', lisible('#FF2F8E', T.brique, 3.2)); racine.dataset.phase = phase; $('meta[name=theme-color]').content = T.bandes[0]; cielNeuf();
}

// ---------- la boucle : elle ne tourne que pour les plateaux visibles, et s'arrête si la page est cachée
let av = 0, tour = 0, lent = 0; const oeil = new IntersectionObserver((L) => { for (const e of L) { const v = e.target._vue; if (v) v.vu = e.isIntersecting; } reveille(); }, { rootMargin: '40px' });
function reveille() { if (!tour && !document.hidden && !calme.matches && [...vues].some((v) => v.vu)) { av = performance.now(); tour = requestAnimationFrame(boucle); } }
function boucle(t) {
  tour = 0; if (document.hidden) return; const dt = Math.min(0.06, (t - av) / 1000), L = [...vues].filter((v) => v.vu && v.pret); if (!L.length) return;
  if (lent > 24 && t - av < 30) { tour = requestAnimationFrame(boucle); return; } av = t; const d = performance.now(); for (const w of new Set(L.map((v) => v.P.monde))) w.avance(dt); for (const v of L) v.dessine(); lent = lent * 0.95 + (performance.now() - d > 13 ? 2 : 0); tour = requestAnimationFrame(boucle);
}
document.addEventListener('visibilitychange', reveille); calme.addEventListener?.('change', () => { for (const v of vues) v.dessine(); reveille(); });
function montre(v, e) { vues.add(v); e._vue = v; oeil.observe(e); } function range(v, e) { vues.delete(v); oeil.unobserve(e); v.lache(); }

// ---------- accueil
const heuresDe = (g) => { const p = periode(); if (p === 1) { const t0 = Math.floor(Date.now() / 36e5) * 36e5, M = new Map(g.heures), pas = 1, L = []; for (let i = 23; i > 0; i -= pas) L.push(M.get(t0 - i * 36e5) ?? null); return [...L, g.enligne]; } const j = Math.floor(Date.now() / 864e5) * 864e5, M = new Map(g.picsJour); return Array.from({ length: p }, (_, i) => (i === p - 1 ? Math.max(M.get(j) ?? 0, g.enligne) : M.get(j - (p - 1 - i) * 864e5) ?? null)); };
const tel = innerWidth < 1180, COTES = tel ? [[15, 18], [13, 17], [9, 10], [8, 8], [8, 8]] : [[15, 18], [13, 17], [11, 12], [9, 10], [8, 9]], cote = (g, i) => { let [a, b] = COTES[Math.min(i, 4)]; if (tel && i > 1 && g.enligne > 40) [a, b] = [12, 16]; return Math.max(a, Math.min(b, Math.ceil(Math.sqrt(g.enligne / 0.55) + 2))); };
function ileDe(g, i) {
  const P = ((c) => new Plateau(g, c, innerWidth < 700 ? i % 2 === 1 && c > 11 : tel ? i === 0 : i % 2 === 1))(cote(g, i)), sol = h('canvas.ile__sol'), gens = h('canvas.ile__gens'), n = h('b.ile__n'), td = h('span.ile__td'), mj = h('span.ile__maj'), gr = h('span.ile__gr'), a = h('a.ile' + (P.inv ? '.ile--inv' : '') + (P.grand ? '.ile--grand' : '') + (g.enligne ? '' : '.ile--vide'), { href: lien('jeu=' + g.id) }, h('span.ile__flotte', { 'aria-hidden': 'true', style: `animation-delay:${-i * 1.7}s;animation-duration:${7 + (i % 3)}s` }, sol, gens), h('span.ile__zone'), h('span.ile__txt', {}, n, h('span.ile__nom', {}, g.nom), td, gr, mj)), v = new Vue(P, { sol, gens }), o = { g, P, v, a, n, td, mj, gr, rang: i, li: h('li', {}, a) };
  P.heures = heuresDe(g); P.recent = Date.now() - g.derniere < 864e5; a.addEventListener('click', () => { sortie = o; }); montre(v, a); textes(o, false); return o;
}
function textes(o, glisse = true) {
  const { g, n, td, P } = o, t = tendance(g); if (glisse || o.pret) compte(n, g.enligne); else { n._v = g.enligne; n._d = 1; n.textContent = f.n(g.enligne); o.pret = 1; } td.textContent = t.t; td.dataset.s = t.s; o.mj.textContent = maj(g); o.gr.textContent = P.monde.ratio > 1 ? `1 personnage = ${P.monde.ratio} joueurs` : ''; o.gr.hidden = P.monde.ratio === 1; o.a.classList.toggle('ile--vide', !g.enligne); o.a.setAttribute('aria-label', `${g.nom} : ${f.n(g.enligne)} en ligne, ${t.t}. ${maj(g)}.`);
}
// où poser les plateaux ? ordinateur : un archipel composé à la main ; téléphone : de haut en bas, en quinconce
const POSES = [[690, 325], [1200, 516], [560, 696], [850, 600], [1035, 184], [1290, 188], [1040, 800], [1290, 790], [816, 822]];
function compose() {
  const ul = $('.archipel'); if (!ul) return; const W = innerWidth, L = ul.clientWidth, dpr = dprMax(); let bas = 0;
  const place = (o, u, cx, haut, T) => { const m0 = o.P.mesure(u), { N, M, inv } = o.P, x = cx - (m0.ox + ((inv ? M - N : N - M) / 2) * u), y = haut - m0.oy, l = ((N + M) / 2) * u, a = o.a; a.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${m0.l}px;height:${m0.h}px`; const tx = $('.ile__txt', a), mar = o.marge ?? 0; tx.style.cssText = `${inv ? 'right' : 'left'}:${(inv ? m0.l - (cx + l - x) : cx - l - x) + mar}px;bottom:${m0.h - m0.oy + (o.P.grand ? 0.2 : 1.4) * u}px;max-width:${o.P.grand ? 'none' : (l + 2.4 * u).toFixed(0) + 'px'}`; const p = (X, Y) => `${X.toFixed(0)}px ${Y.toFixed(0)}px`, c = [m0.ox + ((inv ? M - N : N - M) / 2) * u, m0.oy]; $('.ile__zone', a).style.clipPath = `polygon(${p(c[0], 0)},${p(c[0] + l, m0.oy + l / 2 - 10)},${p(c[0] + l, m0.oy + l / 2 + u * 2)},${p(c[0], m0.oy + l + u * 3)},${p(c[0] - l, m0.oy + l / 2 + u * 2)},${p(c[0] - l, m0.oy + l / 2 - 10)})`; o.v.regle(u, phase, dpr); return haut + l + 3.2 * u; };
  if (W >= 1180) { const H = Math.max(720, innerHeight), s = Math.min(1.7, Math.max(0.74, Math.min((L - 424) / 1012, H / 900))), dx = 402 - 405 * s + (L - 424 - 1012 * s) * 0.5, u = 12.4 * s; ul.style.setProperty('--e', s); iles.forEach((o, i) => { const [x, y] = POSES[i] || [560 + ((i - 9) % 4) * 230, 1090 + Math.floor((i - 9) / 4) * 200], l = ((o.P.N + o.P.M) / 2) * u; o.marge = 0; bas = Math.max(bas, place(o, u, x * s + dx, y * s - l / 2, (o.P.grand ? 128 : 96) * s)); }); ul.style.height = Math.max(bas + 20, 900 * s) + 'px'; }
  else { const deux = W >= 700, s = deux ? Math.min(1.5, W / 620) : 1, u = deux ? W / 73 : (L - 12) / 36.6; ul.style.setProperty('--e', deux ? 1.05 : 1); let y = 0, g = 0, d = 0; const larg = iles.filter((o) => o.P.N + o.P.M >= 26), pt = iles.filter((o) => o.P.N + o.P.M < 26);
    if (deux) { y = 20; larg.forEach((o, i) => { const l = ((o.P.N + o.P.M) / 2) * u; o.marge = 8; y = Math.max(y, place(o, u, i % 2 ? L - l - 10 : l + 10, 150 + i * 70, 128)); }); y += 20; } else for (const o of larg) { o.marge = 8; y = place(o, u, L / 2, y + 140, 140) + 4; }
    g = y + 4; d = y + (deux ? 0 : 62); const col = deux ? 3 : 2, C = deux ? [y, y + 60, y + 20] : [g, d]; pt.forEach((o, i) => { const k = i % col, l = ((o.P.N + o.P.M) / 2) * u, T = 108, cx = deux ? (L / 3) * (k + 0.5) : k ? L - l - 6 : l + 6; o.marge = 6; C[k] = place(o, u, cx, C[k] + T, T) + 14; }); ul.style.height = Math.max(...C, y) + 'px'; }
}
const brique = (e) => { if (e) e.classList.add('brique', 'd-ou'); return e; };
function accueil(hote) {
  const t = m.total, n = h('span.total__n'), td = h('span.total__td'), L = [];
  const etat = h('p.etat', { role: 'status' }), cours = h('div.courbe'), leg = h('p.legende'), rep = h('p.aide', {}, 'Chaque triangle est une mise à jour notée dans le journal.');
  const robux = m.ouvert ? h('section.robux.brique', {}, h('h2', {}, 'Robux gagnés'), h('div.robux__l', {}, ...[t.robuxAuj && [t.robuxAuj, 'aujourd’hui'], [t.robuxHier, t.robux.length ? f.quel(t.robux[t.robux.length - 1][0]) : 'hier'], [t.robux7, 'en 7' + NB + 'jours']].filter(Boolean).slice(-3).map(([v, q]) => h('div', {}, h('b', {}, f.n(v)), h('span', {}, q))))) : h('section.ferme.brique', {}, h('p', {}, m.mauvaiseCle ? 'Ce lien n’est plus bon. ' : null, 'Les Robux et le temps de jeu sont réservés au groupe : ouvre le lien complet.'));
  const E = m.essentiel(6).filter((p) => p.jeu).slice(0, 4), bouge = E.length ? h('section.bouge.brique', {}, h('h2', {}, 'Ce qui a bougé'), h('ul', {}, E.map((p) => h('li', {}, h('a', { href: lien('jeu=' + p.jeu.id) }, image(p.jeu), h('span', {}, h('strong', {}, p.jeu.nom), ' ', p.texte)))))) : null;
  const der = m.journal.slice(0, 5), maje = h('section.recent.brique', {}, h('div.barre', {}, h('h2', {}, 'Mises à jour'), h('a.suite', { href: lien('journal') }, 'Tout le journal')), h('ul', {}, der.map((x) => h('li', {}, h('a', { href: lien('jeu=' + x.jeu.id) }, image(x.jeu), h('span', {}, h('strong', {}, x.jeu.nom + (x.version ? ' ' + x.version : '')), h('span.recent__t', {}, fr(x.titre))), h('time', {}, f.ilya(x.t)))))));
  iles = m.jeux.map(ileDe);
  pose(hote, h('header.haut', {}, h('div.marque', {}, h('img', { src: '../img/groupe.png', alt: '', width: '64', height: '64' }), h('span', {}, 'Che-wing Industries')), etat),
    h('section.total', {}, h('h1', {}, n, h('span.total__mot', {}, 'joueurs en ligne')), td), robux, h('section.monde', { 'aria-label': 'Les jeux' }, h('h2.vh', {}, 'Les jeux'), h('ul.archipel', { 'data-deborde': '' }, iles.map((o) => o.li))), leg, bouge, brique(banque(m)), m.ouvert ? brique(origine(m, null, { lien: (g) => lien('jeu=' + g.id) })) : null,
    h('section.groupe.brique', {}, h('div.barre', {}, h('h2', {}, 'Tout le groupe'), choixPeriode()), cours, rep), maje, bas());
  let G; const courbe = () => { const p = points(m, t); leg.textContent = `Un personnage, c’est un joueur en ligne. Le mur du fond montre ${PERIODES.find((x) => x[0] === periode())[2]}, maintenant en rose. Un drapeau : mis à jour depuis moins de 24${NB}h.`; const ev = m.journal.filter((x) => !x.auto && x.t > Date.now() - periode() * 864e5).map((x) => ({ t: x.t, nom: `${x.jeu.nom}${x.version ? ' ' + x.version : ''} : ${x.titre}` })); rep.hidden = !ev.length || p.points.length < 2; rep.parentElement?.classList.toggle('groupe--court', p.points.length < 2); const o = { ...p, nom: 'Joueurs en ligne', unite: 'joueurs', hauteur: innerWidth < 700 ? 200 : 290, evenements: ev }; if (G) G.neuf().maj(p.points, { ...p, evenements: ev }); else G = graph(cours, o); };
  const direct = (glisse) => { const [a, b] = m.vivant() ? ['vif', 'En direct'] : ['', 'Relevé ' + f.ilya(m.maj)]; etat.className = 'etat ' + a; if (etat.textContent !== b) etat.textContent = b; if (glisse) compte(n, t.enligne); else { n._v = t.enligne; n._d = 1; n.textContent = f.n(t.enligne); } n.style.setProperty('--l', Math.max(3, f.n(t.enligne).length)); td.dataset.s = Math.sign(Math.round((t.delta || 0) * 100)); td.textContent = t.delta == null ? (suivi24(t) ? `jusqu’à ${f.n(t.pic24)} en 24${NB}h` : 'Pas encore de relevé d’hier pour comparer') : `${f.delta(t.delta)} par rapport à hier à la même heure (${f.n(t.hier)})`; };
  direct(false); compose(); courbe(); surPeriode(() => { courbe(); for (const o of iles) { o.P.heures = heuresDe(o.g); o.v.peintSol(); } });
  let premier = true; // le premier relevé en direct corrige la foule d'un coup, les suivants la font arriver ou partir
  m.sur('direct', () => { direct(true); for (const o of iles) { o.P.monde.cible(o.g.enligne, premier || calme.matches || document.hidden); textes(o); if (calme.matches || !o.v.vu) o.v.dessine(); } premier = false; if (page === 'accueil' && !cours.matches(':hover')) G.maj(points(m, t).points); });
}
export const bas = () => h('footer.bas', {}, h('p', {}, `Relevé de ${f.heure(m.maj)}${m.majPrive ? `, chiffres du groupe ${f.ilya(m.majPrive)}` : ''}. Le nombre de joueurs se met à jour toutes les 15 secondes.`), h('a', { href: '../' + suite() }, 'Changer de design'));

// ---------- passer d'un écran à l'autre
const PAGES = { jeu: fiche, journal, comparer }, places = {}; let ferme = null, refaire = false; const nav = h('nav.nav', { 'aria-label': 'Navigation' });
const anim = (e, k, o) => (calme.matches || !e ? Promise.resolve() : e.animate(k, { easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both', ...o }).finished.then((a) => a.cancel(), () => {}));
async function va(premier) {
  const r = route(), A = $('#accueil'), B = $('#jeu'), avant = page, ile = sortie; sortie = null; if (avant) places[avant] = scrollY; page = r.page; racine.dataset.page = page; let o = r.page === 'jeu' ? iles.find((x) => String(x.g.id) === r.id) : null; if (r.page === 'jeu' && !o) { page = 'accueil'; }
  for (const a of nav.querySelectorAll('[data-p]')) a.toggleAttribute('aria-current', a.dataset.p === page); document.title = (o ? o.g.nom + ', ' : page === 'journal' ? 'Journal, ' : page === 'comparer' ? 'Comparer, ' : '') + 'Che-wing Industries';
  const dep = ile && o ? ile.v.sol.getBoundingClientRect() : null, y0 = scrollY; if (ferme) { ferme(); ferme = null; }
  if (page === 'accueil') { B.hidden = true; B.replaceChildren(); A.hidden = false; if (refaire) { refaire = false; compose(); } scrollTo(0, places.accueil || 0); for (const x of iles) x.v.vu = true; reveille(); poseAstre(); if (avant) anim(A, [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 320 }); return; }
  B.replaceChildren(); B.className = 'page page--' + page; B.hidden = false; ferme = PAGES[page](B, { m, o, r, iles, phase, montre, range, dprMax, bas, retour }) || null; poseAstre(); const zoom = dep && !calme.matches;
  if (zoom) { A.style.cssText = `position:fixed;left:0;right:0;top:${-y0}px;pointer-events:none`; A.style.transformOrigin = `${dep.left + dep.width / 2}px ${y0 + dep.top + dep.height / 2}px`; ile.a.style.visibility = 'hidden'; } else A.hidden = true; scrollTo(0, 0);
  if (zoom) { const sc = $('.scene__toiles', B), z = $('canvas', sc).getBoundingClientRect(), k = dep.width / z.width; anim(sc, [{ transform: `translate(${dep.left - z.left}px,${dep.top - z.top}px) scale(${k})` }, { transform: 'none' }], { duration: 520 }); anim($('.scene__txt', B), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 180 }); anim($('.feuille', B), [{ transform: innerWidth < 1180 ? 'translateY(70vh)' : 'translateX(60vw)' }, { transform: 'none' }], { duration: 560 }); await anim(A, [{ transform: 'none', opacity: 1 }, { transform: `scale(${Math.min(2.4, 1 / k)})`, opacity: 0 }], { duration: 420 }); ile.a.style.visibility = ''; A.style.cssText = ''; if (page !== 'accueil') A.hidden = true; } else if (!premier) anim(B, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 240 });
  const t = $('h1', B); if (t && !premier) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
}
const pile = []; const suit = () => { const x = location.hash; if (pile.length > 1 && pile[pile.length - 2] === x) pile.pop(); else if (pile[pile.length - 1] !== x) pile.push(x); };
function retour(e) { if (pile.length > 1) { e.preventDefault(); history.back(); } } // le bouton « retour » de la fiche fait comme celui du téléphone

function navige() { const ch = recherche(m); nav.append(h('a.nav__marque', { href: lien(), 'aria-label': 'Accueil, Che-wing Industries' }, h('img', { src: '../img/groupe.png', alt: '', width: '64', height: '64' }), h('span', {}, 'Che-wing Industries')), h('a', { href: lien(), 'data-p': 'accueil' }, 'Plateaux'), h('a', { href: lien('journal'), 'data-p': 'journal' }, 'Journal'), h('a', { href: lien('comparer=' + m.jeux.slice(0, 2).map((g) => g.id).join(',')), 'data-p': 'comparer' }, 'Comparer'), h('button', { type: 'button', onclick: ch.ouvre }, 'Chercher', h('kbd', {}, '/'))); document.body.append(nav, ch.boite); }

async function depart() {
  const att = $('#attente'); habille(); try { m = await charge(); } catch (e) { att.classList.add('panne'); $('p', att).textContent = e.message || 'Impossible de charger les chiffres.'; att.append(h('button.bouton', { type: 'button', onclick: () => location.reload() }, 'Réessayer')); return; }
  const foule = new URLSearchParams(location.search).get('foule'); if (foule) { const plein = () => { for (const g of m.jeux) g.enligne = Math.round(g.enligne * +foule); m.recalcule(); }; plein(); m.sur('direct', plein); } // essai : ?foule=3
  window.plateau = { m, get iles() { return iles; } };
  history.scrollRestoration = 'manual'; navige(); $('#accueil').hidden = false; accueil($('#accueil')); await va(true); att.classList.add('fini'); setTimeout(() => att.remove(), 400); document.fonts?.ready.then(() => 0);
  suit(); addEventListener('hashchange', () => { suit(); va(false); }); let W = innerWidth, H = innerHeight, tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { if (innerWidth === W && (innerWidth < 1180 || innerHeight === H)) return; W = innerWidth; H = innerHeight; cielNeuf(); if ($('#accueil').hidden) refaire = true; else compose(); }, 160); });
  setInterval(() => { if (phaseDe() !== phase && page === 'accueil') { habille(); compose(); } else if (page === 'accueil') for (const o of iles) { o.mj.textContent = maj(o.g); } }, 6e4); m.demarre();
}
depart();
