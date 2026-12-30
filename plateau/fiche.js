// La fiche d'un jeu : le plateau vivant en grand, puis ses chiffres.
import { origine } from '../commun/origine.js';
import { f } from '../commun/donnees.js';
import { graph, compte } from '../commun/graph.js';
import { Vue } from './plateau.js';
import { $, h, suivi24, calme, lien, periode, surPeriode, PERIODES, choixPeriode, points, tendance, maj, trait, chiffre, quoi, note, NB, PAS_PREUVE, pl } from './outils.js';
import { MOTS } from '../commun/mots.js';
const J = 864e5, NS = 'http://www.w3.org/2000/svg';
// 100 plots : un plot plein = un joueur qui revient
function cent(v, titre) { const s = document.createElementNS(NS, 'svg'), n = Math.round(v * 100); s.setAttribute('viewBox', '0 0 200 100'); s.setAttribute('class', 'cent'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', titre); for (let i = 0; i < 100; i++) { const x = (i % 20) * 10 + 5, y = Math.floor(i / 20) * 20 + 10, c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y / 2 + 0); c.setAttribute('r', 3.7); c.setAttribute('class', i < n ? 'plein' : 'creux'); s.append(c); } s.setAttribute('viewBox', '0 0 200 50'); return s; }
const section = (titre, ...x) => h('section.part', {}, titre && h('h2', {}, titre), ...x);
const serie = (hote, L, o) => graph(hote, { type: 'barres', pas: J, points: L.slice(-28), hauteur: 150, ...o });

export function fiche(hote, { m, o, montre, range, dprMax, bas, retour, phase }) {
  const { g, P } = o, r = g.resume, p = g.prive, toiles = h('div.scene__toiles', { 'aria-hidden': 'true' }, h('canvas'), h('canvas')), n = h('b.ile__n'), td = h('span.ile__td'), mj = h('span.ile__maj'), gr = h('span.ile__gr'), col = trait(g); hote.style.setProperty('--g-trait', col); hote.style.setProperty('--jeu', g.couleur);
  const scene = h('section.scene' + (P.inv ? '.scene--inv' : ''), {}, h('a.retour', { href: lien(), onclick: retour }, 'Tous les plateaux'), toiles, h('div.scene__txt', {}, h('h1', {}, g.nom), n, h('span.scene__mot', {}, 'en ligne'), td, gr, mj));
  // les chiffres
  const c1 = h('div'), pic = chiffre('Plus haut en 24' + NB + 'h', '', { k: 'pic24' }), rec = chiffre('Record', '', { k: 'record' }), titre = h('h2', {}, 'Joueurs en ligne'), rep = h('p.aide', {}, 'Chaque triangle est une mise à jour du jeu.');
  const F = h('div.feuille', {});
  F.append(section(null, h('div.barre', {}, titre, choixPeriode()), c1, rep, h('div.chiffres', {}, pic, rec)));
  if (r) {
    if (p.joueurs.length) { const b = h('div'); F.append(section('Joueurs par jour', h('div.chiffres', {}, chiffre(r.quand[0].toUpperCase() + r.quand.slice(1), f.n(r.joueursHier), { k: 'joueurs', gros: true, note: r.joueursAvant ? `${f.n(r.joueursAvant)} par jour la semaine d’avant` : null })), b)); b._fais = () => serie(b, p.joueurs, { nom: 'Joueurs par jour', unite: 'joueurs' }); }
    const T = section('Est-ce qu’ils restent' + NB + '?', h('div.chiffres', {}, chiffre('Temps de jeu par jour', f.min(r.temps), { k: 'temps', gros: true, note: r.quand }), p.partie.length ? chiffre('Durée d’une partie', f.min(p.partie[p.partie.length - 1][1]), { k: 'partie', gros: true, note: r.quand }) : null));
    if (r.retour1 != null || r.retour7 != null) T.append(h('div.retours', {}, [['retour1', r.retour1, 'le lendemain'], ['retour7', r.retour7, 'une semaine plus tard']].map(([k, v, q]) => { const id = 'r-' + k, x = h('p.chiffre__mot', { id, hidden: true }, MOTS[k]); return h('div', {}, h('p.retours__t', {}, v == null ? `Pas assez de joueurs pour savoir qui revient ${q}.` : [h('b', {}, v < 0.005 ? 'Presque aucun' : f.n(v * 100)), ` sur 100 ${v < 0.015 && v >= 0.005 ? 'revient' : 'reviennent'} ${q}`], quoi(x, 'retour ' + q)), v == null ? null : cent(v, `${f.n(v * 100)} sur 100 reviennent ${q}`), x); }))); else T.append(h('p.aide', {}, 'Pas encore assez de joueurs pour savoir combien reviennent.')); F.append(T);
    const aRobux = r.robux7 > 0; const rb = section('Robux gagnés', aRobux ? h('div.chiffres', {}, chiffre(p.robux.length ? cap(f.quel(p.robux[p.robux.length - 1][0])) : 'Hier', f.n(r.robuxHier), { k: 'robux', gros: true }), chiffre('En 7' + NB + 'jours', f.n(r.robux7), { gros: true }), r.payeurs != null ? chiffre('Acheteurs', f.n(r.payeurs), { k: 'payeurs', gros: true }) : null) : h('p.aide', {}, p.robux.length ? 'Aucun Robux gagné sur les 7 derniers jours.' : 'Pas encore de chiffre pour ce jeu.')); if (aRobux) { const b = h('div'); rb.append(b); b._fais = () => serie(b, p.robux, { nom: 'Robux par jour', unite: 'Robux' }); } F.append(rb);
    const src = origine(m, g); if (src) { src.classList.add('part', 'd-ou'); F.append(src); }
  } else F.append(h('section.part', {}, h('p.ferme', {}, m.mauvaiseCle ? 'Ce lien n’est plus bon. ' : null, 'Les Robux et le temps de jeu sont réservés au groupe : ouvre le lien complet.')));
  const vote = g.plus + g.moins, vis = chiffre('Visites', f.n(g.visites), { k: 'visites', gros: true, note: g.visitesAuj ? '+' + f.n(g.visitesAuj) + ' aujourd’hui' : null }), fav = chiffre('Favoris', f.n(g.favoris), { k: 'favoris', gros: true });
  F.append(section('Ce qu’ils en pensent', h('div.chiffres', {}, chiffre('Pouces levés', vote ? f.pct(g.aime) : '–', { k: 'aime', gros: true, note: vote ? `${f.n(g.plus)} pour, ${f.n(g.moins)} contre` : 'aucun vote' }), fav, vis)));
  if (r && (r.pub7.depense > 0 || r.pub7.vues > 0)) F.append(section('Pub des 7 derniers jours', h('div.chiffres', {}, chiffre('Dépensé', f.dollar(r.pub7.depense), { k: 'pubDepense', gros: true }), chiffre('Clics', f.n(r.pub7.clics), { k: 'pubClics', gros: true, note: r.pub7.clics ? f.dollar(r.pub7.depense / r.pub7.clics, 3) + ' le clic' : null }), chiffre('Affichages', f.n(r.pub7.vues), { k: 'pubVues', gros: true }))));
  const notes = g.journal, L = h('div.notes'), n0 = 4; L.append(...notes.slice(0, n0).map((x, i) => ligne(m, x, i === 0))); if (notes.length > n0) L.append(h('a.suite', { href: lien('journal=' + g.id) }, `Voir les ${notes.length} mises à jour`));
  F.append(h('section.part', {}, h('h2', {}, 'Mises à jour'), notes.length ? L : h('p.aide', {}, 'Aucune mise à jour relevée.'), notes.some((x) => m.effet(x)) ? h('p.aide', {}, PAS_PREUVE) : null));
  const autre = m.jeux.find((x) => x !== g); F.append(h('div.liens', {}, h('a.bouton', { href: lien(`comparer=${g.id},${autre.id}`) }, 'Comparer'), h('a.bouton', { href: g.lien, target: '_blank', rel: 'noopener' }, 'Page du jeu'), h('a.bouton', { href: g.stats, target: '_blank', rel: 'noopener' }, 'Creator Hub')));
  hote.append(scene, h('div.cote', {}, F, bas()));
  for (const b of hote.querySelectorAll('div')) b._fais?.();
  // le plateau, de près
  const [a, b] = toiles.children, v = new Vue(P, { sol: a, gens: b }); v.img = o.v.img; const pose = () => { const W = toiles.clientWidth, larg = W >= 700 ? W / (P.N + P.M + 1.2) : (W * (P.grand ? 1.04 : 0.98)) / (P.N + P.M), Hm = innerWidth >= 1180 ? (innerHeight - 250) / ((P.N + P.M) / 2 + 9) : 99, u = Math.min(larg, Hm, 30), q = P.mesure(u), l = ((P.inv ? P.M - P.N : P.N - P.M) / 2) * u; v.regle(u, phase, Math.min(dprMax(), u > 20 ? 2 : 3)); for (const c of [a, b]) { c.style.left = (W / 2 - q.ox - l).toFixed(1) + 'px'; } toiles.style.height = q.h + 'px'; }; pose(); montre(v, toiles);
  let G; const courbe = () => { const q = points(m, g), j = periode(), ev = m.reperes(g, j); rep.hidden = !ev.length || q.points.length < 2; if (G) G.neuf().maj(q.points, { ...q, evenements: ev }); else G = graph(c1, { ...q, nom: 'Joueurs en ligne', unite: 'joueurs', hauteur: 210, evenements: ev }); };
  const direct = (gl) => { const t = tendance(g); if (gl) compte(n, g.enligne); else { n._v = g.enligne; n._d = 1; n.textContent = f.n(g.enligne); } td.textContent = t.t; td.dataset.s = t.s; mj.textContent = maj(g); gr.textContent = P.monde.ratio > 1 ? `1 personnage = ${P.monde.ratio} joueurs` : ''; gr.hidden = P.monde.ratio === 1; pic.v.textContent = suivi24(g) ? f.n(g.pic24) : '–'; rec.v.replaceChildren(g.record.v ? f.n(g.record.v) : '–', g.record.v && g.record.t ? h('small', {}, ' ' + f.quel(g.record.t) + (g.picsJour.length < 3 ? ', relevé depuis peu' : '')) : ''); if (gl) { vis.v.textContent = f.n(g.visites); fav.v.textContent = f.n(g.favoris); if (!c1.matches(':hover')) G.maj(points(m, g).points); if (calme.matches) v.dessine(); } };
  courbe(); direct(false); const off = surPeriode(courbe), vif = () => { if (hote.contains(scene)) direct(true); }; m.sur('direct', vif); const rs = () => pose(); addEventListener('resize', rs);
  return () => { off(); range(v, toiles); removeEventListener('resize', rs); };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
export function ligne(m, x, ouvert) { const e = note(m, x, { jeu: false, ouvert: ouvert && !x.auto }), t = e.querySelector('time'); t.textContent = f.jourCourt(x.t); return e; }
