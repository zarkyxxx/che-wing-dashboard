// Design « Bulle » : la créature du groupe gonfle une bulle dont la surface suit les joueurs en direct.
import { banque } from '../commun/banque.js';
import { ventes } from './ventes.js';
import { origine } from '../commun/origine.js';
import { charge, f } from '../commun/donnees.js';
import { compte } from '../commun/graph.js';
import { Scene, dessine, regard, calme } from './creature.js';
import { gomme, silhouette } from './gomme.js';
import { ecranJournal, dernieres } from './journal.js';
import { ecranComparer } from './comparer.js';
import { chercher } from './cherche.js';
import { fiche, robux } from './fiche.js';
import { ficheProjet, enPreparation } from './projet.js';
import { $, h, etat, adresse, lis, lien, boule, choix, DUREES_D, DIRECT, marge, phraseCoffre, compare, maj, signe, typo, H, J, NB } from './outils.js';

let m, scene, page = null, ecran = null, lignes = new Map(), courbeG = null, duree = DIRECT, comparaison = null; const hauteurs = {}, large = matchMedia('(min-width:1000px)');

// ---------- accueil : une colonne de boules, surface proportionnelle aux joueurs
const tendance = (g) => (compare(g.enligne, g.hier) || []).join(' ');
function ligne(g) { const n = h('b.n'), t = h('span.tend'), u = h('span.tend.maj'), tr = h('span.trait'), a = lien('a.jeu', 'jeu', g.id, boule(g), h('span.txt', n, h('span.nom', g.nom), t, u), tr), el = h('li', a); lignes.set(g.id, { el, a, b: a.querySelector('.boule'), n, t, u, tr }); return el; }
function liste() { // les jeux où il y a du monde, puis les autres
  const D = etat.grand ? 190 : innerWidth >= 600 ? 190 : Math.min(146, innerWidth * 0.375), top = Math.max(1, m.jeux[0].enligne), V = m.jeux.filter((g) => g.enligne), D0 = m.jeux.filter((g) => !g.enligne); lignes = new Map();
  $('liste').replaceChildren(...[V.length && h('ol.jeux', V.map(ligne)), D0.length && h('h3.personne', V.length ? 'Personne en ce moment' : 'Personne nulle part en ce moment'), D0.length && h('ol.jeux.calmes', D0.map(ligne))].filter(Boolean));
  for (const g of m.jeux) { const L = lignes.get(g.id); L.n0 = g.enligne; L.base = g.enligne ? Math.max(etat.grand ? 60 : 52, D * Math.sqrt(g.enligne / top)) : etat.grand ? 48 : 40; L.gros = L.base >= 92; L.el.style.setProperty('--d', L.base.toFixed(1) + 'px'); L.el.className = !g.enligne ? 'dort' : L.gros ? 'gros' : 'petit'; }
  remplis(); for (const g of m.jeux) { const L = lignes.get(g.id), P = m.courbe(g, 1); if (P.length < 3) { L.tr.replaceChildren(h('small', 'pas encore de courbe')); continue; } silhouette(L.tr, P, { h: L.gros ? (etat.grand ? 72 : 34) : etat.grand ? 38 : 18 }); } }
function remplis(vif) {
  const top = Math.max(1, ...m.jeux.map((g) => g.enligne)), D = Math.max(...[...lignes.values()].map((x) => x.base)); for (const g of m.jeux) { const L = lignes.get(g.id); if (!L) continue; compte(L.n, g.enligne); L.t.textContent = tendance(g); L.u.textContent = maj(g, etat.grand); L.a.setAttribute('aria-label', `${g.nom} : ${f.n(g.enligne)} joueurs en ligne. ${tendance(g)} ${maj(g, true)}`); if (vif && L.n0) L.b.style.transform = `scale(${Math.min(1.2, Math.max(52, D * Math.sqrt(g.enligne / top)) / L.base).toFixed(3)})`; }
  const ol = $('liste').querySelector('ol:not(.calmes)'); if (!vif || !ol) return; const av = [...ol.children], ap = m.jeux.map((g) => lignes.get(g.id)?.el).filter((e) => av.includes(e)); if (ap.every((e, i) => e === av[i])) return; const y = new Map(av.map((e) => [e, e.offsetTop])); ol.append(...ap); if (!calme.matches) for (const e of ap) { const d = y.get(e) - e.offsetTop; if (d) e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,1.3,.5,1)' }); } }
const enveloppe = (e) => { if (e) e.classList.add('s-origine'); return e || ''; };
const SENS = { bien: 'en hausse', mal: 'en baisse' };
function bouge() { const L = m.essentiel(6).filter((p) => p.jeu).slice(0, 4); return L.length ? h('ul.bouge', L.map((p) => h('li', lien('a', 'jeu', p.jeu.id, boule(p.jeu), h('span', h('b', p.jeu.nom, SENS[p.ton] && signe(p.ton, SENS[p.ton])), p.texte))))) : h('p.calme', m.total.heures.length < 48 ? 'Pas encore assez de relevés pour voir ce qui bouge.' : `Rien de spécial${NB}: tout est dans les habitudes.`); }
const ptsG = () => (duree === 28 ? m.total.picsJour.slice(-28) : m.courbe(m.total, duree)), optG = () => ({ pas: duree === 28 ? J : duree < 1 ? 6e5 : H, fin: duree !== 28, bord: marge(), evenements: m.journal.filter((n) => !n.jeu.projet && n.t > Date.now() - duree * J).map((n) => ({ t: n.t, nom: `${n.jeu.nom}${n.version ? ' ' + n.version : ''}${NB}: ${typo(n.titre)}` })) });
function accueil() {
  const hote = h('div.bord'); $('p-accueil').replaceChildren(...[
    h('section.s-jeux', m.mauvaiseCle && phraseCoffre(), h('h2', 'Qui joue à quoi'), h('div', { id: 'liste' })), m.projets.length && enPreparation(m.projets),
    h('section.s-bouge', h('h2', 'Ce qui a bougé'), bouge()),
    h('section.s-courbe', h('div.titre', h('h2', 'Tout le groupe'), choix(DUREES_D, duree, (v) => { duree = v; courbeG.maj(ptsG(), optG()); }, 'Durée de la courbe')), hote),
    h('section.s-robux', h('h2', 'Robux gagnés'), m.ouvert ? robux(m.total.robux, m.total.robuxAuj) : phraseCoffre(), m.ouvert && lien('a.bouton', 'argent', null, 'La banque et les ventes')),
    m.ouvert && enveloppe(origine(m, null, { lien: (g) => adresse('jeu', g.id) })),
    h('section.s-maj', h('h2', 'Dernières mises à jour'), dernieres()),
    h('footer.pied', h('p.devise2', { lang: 'en' }, 'We chew gum and create worlds.'), h('p.releve'))].filter(Boolean));
  liste(); courbeG = gomme(hote, { points: ptsG(), nom: 'Joueurs en ligne, tout le groupe', unite: 'joueurs', hauteur: etat.grand ? 300 : 230, ...optG() }); }
// ---------- l'argent (30/12, « c'est où la banque, je trouve pas » : elle était 2 écrans et demi plus bas sur l'accueil)
function ecranArgent(hote) { hote.replaceChildren(...[h('h1.titre-page', 'Argent'), m.ouvert ? null : phraseCoffre('La banque et les ventes sont réservées'), enveloppe(banque(m)), m.ouvert && h('section.s-robux', h('h2', 'Robux gagnés'), robux(m.total.robux, m.total.robuxAuj)), ventes(null)].filter(Boolean)); }
const pied = () => h('footer.pied', h('p.releve'));
const age = () => { const e = $('etat'); if (m && e) e.textContent = m.vivant() ? `en direct, il y a ${Math.max(0, Math.round((Date.now() - m.direct) / 1000))}${NB}s` : 'relevé ' + f.ilya(m.maj); }; setInterval(() => { if (!document.hidden) age(); }, 1000);
function direct() { // seuls les textes et la taille des bulles changent : la page ne saute jamais
  const t = m.total, c = compare(t.enligne, t.hier), r = t.record; age(); scene.montre(t.enligne, r.v, f.n(t.enligne), r.v == null ? '' : t.enligne >= r.v ? (m.ouvert ? 'record du groupe battu' : 'au plus haut depuis les relevés') : `${m.ouvert ? 'record' : 'plus haut relevé'}${NB}: ${f.n(r.v)} joueurs, ${f.jourCourt(r.t)}`); for (const e of document.querySelectorAll('#scene .nb .v')) compte(e, t.enligne);
  $('dit').replaceChildren(...(c ? [h('strong', c[0]), ' ', h('span', `${c[1]} à la même heure (${f.n(t.hier)})`)] : t.pic24 == null ? [] : [h('strong', f.n(t.pic24)), ' ', h('span', `au plus haut depuis 24${NB}h`)]));
  for (const p of document.querySelectorAll('.releve')) p.textContent = `Chiffres relevés ${f.ilya(m.maj)}, à ${f.heure(m.maj)}. ${m.vivant() ? 'Les joueurs en ligne se mettent à jour tout seuls.' : 'Le direct ne répond pas pour le moment.'}`; }
// les tailles des boules changent peu d'un relevé à l'autre : on les refait seulement au premier direct ou si un jeu bouge vraiment, sans déplacer ce qui est lu
function reprend() { const b = m.jeux.some((g) => { const L = lignes.get(g.id); return !L || (L.n0 > 0) !== (g.enligne > 0) || (Math.max(g.enligne, L.n0) >= 12 && Math.abs(Math.sqrt(g.enligne / (L.n0 || 1)) - 1) > 0.3); }); if (!b) return false; const e = $('liste'), h0 = e.offsetHeight, dessus = e.getBoundingClientRect().bottom < 0; liste(); if (dessus) scrollBy(0, e.offsetHeight - h0); return true; }
function vif() { direct(); if (page) page.maj(); else if (ecran === 'accueil') { if (!reprend()) remplis(true); if (duree < 28) courbeG?.maj(ptsG()); } else comparaison?.maj(); }

// ---------- passer d'un écran à l'autre. Une boule touchée grossit jusqu'à devenir la page du jeu
const geo = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width }; };
function voile(de, a, img, ms, envers) { const v = h('div.passage', img && h('img', { src: img, alt: '' })), petit = { transform: `translate(${de.x - a.x}px,${de.y - a.y}px) scale(${de.d / a.d})` }, plein = { transform: 'none' }; Object.assign(v.style, { width: a.d + 'px', height: a.d + 'px', left: a.x - a.d / 2 + 'px', top: a.y - a.d / 2 + 'px' }); document.body.append(v); v.firstChild?.animate(envers ? [{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], { duration: ms, fill: 'both' }); return v.animate(envers ? [plein, petit] : [petit, plein], { duration: ms, easing: envers ? 'cubic-bezier(.5,0,.2,1)' : 'cubic-bezier(.55,0,.15,1)', fill: 'both' }).finished.then(() => v); }
const entre = (e, d = 0) => { if (e && !calme.matches) e.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: d, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); };
const TITRES = { accueil: 'Che-wing Industries', argent: 'Argent · Che-wing Industries', journal: 'Journal · Che-wing Industries', comparer: 'Comparer · Che-wing Industries' };
etat.va = (href, rond) => { const img = rond?.querySelector('img')?.src, de = rond && { ...geo(rond), img }; hauteurs[cleEcran()] = scrollY; if (href === location.hash) return; if (!lis0(href).length && history.state?.dela && page) { history.back(); return; } history.pushState({ dela: ecran === 'accueil' && !page }, '', href); route(de); };
const lis0 = (href) => Object.keys(Object.fromEntries(href.slice(1).split('&').filter((x) => x && !x.startsWith('cle=')).map((x) => [x, 1]))), cleEcran = () => (page ? 'jeu' + page.id : ecran);
async function route(de, garde) {
  const r = lis(), g = (r.jeu && m.jeu(r.jeu)) || (r.projet && m.projet(r.projet)), but = g ? 'jeu' : 'argent' in r ? 'argent' : 'journal' in r ? 'journal' : 'comparer' in r ? 'comparer' : 'accueil', R = document.documentElement;
  if (g && page?.id === String(g.id) && !garde) return; const avant = page, venait = ecran; R.dataset.ecran = but; document.title = g ? g.nom + ' · Che-wing Industries' : TITRES[but]; document.querySelector('meta[name=theme-color]').setAttribute('content', '#1C0017'); for (const a of document.querySelectorAll('[data-vers]')) a.toggleAttribute('aria-current', a.dataset.vers === but); for (const a of document.querySelectorAll('[data-vers][aria-current]')) a.setAttribute('aria-current', 'page');
  if (g) { $('commun').hidden = true; $('jeu').hidden = false; comparaison = null; page = (g.projet ? ficheProjet : fiche)(g.id, $('jeu'), m); scrollTo(0, 0);
    if (de && !calme.matches) { const p = page; p.tete.classList.add('attend'); entre($('jeu').querySelector('.feuille'), 160); const v = await voile(de, geo(p.disque), de.img, 460); p.tete.classList.remove('attend'); v.remove(); } return; }
  const d = avant && geo(avant.disque); page = null; $('jeu').hidden = true; $('jeu').replaceChildren(); $('commun').hidden = false; ecran = but; comparaison = null; for (const k of ['accueil', 'argent', 'journal', 'comparer']) $('p-' + k).hidden = k !== but;
  if (but === 'argent') { ecranArgent($('ecran-argent')); $('bandeau').firstChild.textContent = 'Argent'; } else if (but === 'journal') { ecranJournal($('ecran-journal'), r.journal); $('bandeau').firstChild.textContent = 'Journal'; } else if (but === 'comparer') { comparaison = ecranComparer($('ecran-comparer'), r.comparer.split(',')); $('bandeau').firstChild.textContent = 'Comparer'; } else { liste(); if (duree < 28) courbeG?.maj(ptsG()); }
  direct(); scrollTo(0, garde ? garde.y : but === 'accueil' ? hauteurs.accueil || 0 : 0); if (venait && venait !== but && !avant) entre($('p-' + but)); scene.mesure(); scene.lance();
  const L = avant && but === 'accueil' && lignes.get(+avant.id), c = L?.b.querySelector('.rond'); if (c) { const q = geo(c); if (!calme.matches && q.y > -q.d && q.y < innerHeight + q.d) { L.b.style.opacity = 0; const v = await voile(q, d, c.querySelector('img').src, 380, true); L.b.style.opacity = ''; v.remove(); } L.a.focus({ preventScroll: true }); } }

// ---------- départ
history.scrollRestoration = 'manual'; etat.grand = large.matches; scene = new Scene($('scene')); $('bandeau').append(h('span', 'Journal'), dessine('logo')); regard();
for (const b of document.querySelectorAll('[data-cherche]')) b.addEventListener('click', chercher);
async function demarre() {
  try { m = etat.m = await charge(); } catch (e) { scene.panne(); $('dit').replaceChildren(h('strong', 'Raté'), ' ', h('span', 'les chiffres ne sont pas arrivés. Vérifie ta connexion.'), h('button.encore', { type: 'button', onclick: () => { scene.recharge(); $('dit').replaceChildren(h('strong', 'Une seconde'), ' ', h('span', 'on gonfle les chiffres…')); demarre(); } }, 'Réessayer')); return; }
  for (const a of document.querySelectorAll('[data-vers]')) { a.href = adresse(a.dataset.vers === 'accueil' ? '' : a.dataset.vers); a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (a.dataset.vers === ecran && !page) scrollTo({ top: 0, behavior: calme.matches ? 'auto' : 'smooth' }); else etat.va(a.getAttribute('href')); }); }
  accueil(); for (const k of ['argent', 'journal', 'comparer']) $('p-' + k).append(pied()); document.documentElement.classList.add('charge'); await route(); m.sur('direct', vif); m.demarre(); addEventListener('popstate', () => route());
  let w = innerWidth, t; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(() => { etat.grand = large.matches; accueil(); route(null, { y: scrollY }); }, 180); }); }
demarre();
