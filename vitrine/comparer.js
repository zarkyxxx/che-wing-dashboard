// Vitrine, le comparateur : deux ou trois affiches face à face, leur largeur suit la mesure choisie, et leurs courbes sur le même axe.
import { f, suite } from '../commun/donnees.js';
import { H, J, N, RESERVE, T, adresse, bord, borne, etat, frise, h, heure, icone, large, largeur, largeurTexte, periodes, somme, teinte } from './base.js';
import { superpose } from './dessins.js';

const der = (L) => (L && L.length ? L[L.length - 1] : null);
const MESURES = {
  enligne: { nom: 'En ligne', format: N, valeur: (g) => [g.enligne, 'joueurs en ligne'], points: (g, j) => (j === 28 ? g.picsJour.filter((p) => p[0] > Date.now() - 29 * J) : etat.m.courbe(g, j)) },
  joueurs: { nom: 'Joueurs par jour', prive: true, format: N, valeur: (g) => [g.resume.joueursHier, `joueurs ${g.resume.quand || ''}`], points: (g, j) => g.prive.joueurs.slice(-j) },
  temps: { nom: 'Temps de jeu', prive: true, format: f.min, valeur: (g) => [g.resume.temps, `par joueur ${der(g.prive.temps) ? f.quel(der(g.prive.temps)[0]) : ''}`], points: (g, j) => g.prive.temps.slice(-j) },
  robux: { nom: 'Robux', prive: true, format: N, valeur: (g) => [g.resume.robuxHier, `Robux ${der(g.prive.robux) ? f.quel(der(g.prive.robux)[0]) : ''}`], points: (g, j) => g.prive.robux.slice(-j) } };
let mesure = 'enligne';

export function comparer(hote, q, { retour }) {
  const m = etat.m; let pris = (q.comparer || '').split(',').map(Number).filter((id) => m.jeu(id)).slice(0, 3); if (!pris.length) pris = m.jeux.slice(0, 2).map((g) => g.id); if (!m.ouvert) mesure = 'enligne';
  const face = h('.face'), dessin = h(''), gauche = h('.c-periodes'), graphe = superpose(dessin, () => (large.matches ? borne(220, innerHeight * 0.34, 420) : 250)), dit = h('p.j-dit', { texte: 'Deux ou trois jeux, une seule mesure.' });
  const jeux = frise(() => pris, (id) => { if (pris.includes(id)) { if (pris.length > 1) pris = pris.filter((x) => x !== id); } else pris = [...pris, id].slice(-3); history.replaceState(null, '', adresse('comparer=' + pris.join(','))); rends(true); }, 'Choisir deux ou trois jeux');
  const boutons = Object.entries(MESURES).filter(([, x]) => m.ouvert || !x.prive).map(([k, x]) => h('button', { type: 'button', texte: x.nom, 'aria-pressed': k === mesure, onclick: (e) => { mesure = k; boutons.forEach((b) => b.setAttribute('aria-pressed', b === e.target)); per(); rends(true); } }));
  const per = () => gauche.replaceChildren(h('h2', { texte: MESURES[mesure].nom }), periodes(() => rends(true), mesure === 'enligne' ? [1, 7, 28] : [7, 28]));
  hote.replaceChildren(h('article.deux.comparer', {}, h('header.d-cote', {}, h('.haut', {}, h('a', { href: adresse(), texte: 'Tous les jeux', onclick: retour }), h('button', { type: 'button', texte: 'Chercher', onclick: () => dispatchEvent(new Event('vitrine-chercher')) })), h('h1.titre', { texte: 'Comparer' }), dit, jeux, boutons.length > 1 ? h('.choix.c-mesures', { role: 'group', 'aria-label': 'Mesure' }, boutons) : h('p.note-bas', { texte: RESERVE() })), h('.d-corps', {}, face, h('section.c-courbes', {}, h('.barre', {}, gauche), dessin), h('footer.pied', {}, h('p', { texte: `Relevé de ${heure(m.maj)}` }), h('a', { href: '../' + suite(), texte: 'Changer de design' })))));
  function rends(change) {
    const M = MESURES[mesure], G = pris.map((id) => m.jeu(id)), V = G.map((g) => M.valeur(g)), tot = somme(V, (v) => v[0] || 0), A = face.clientWidth || innerWidth, min = A * (G.length === 3 ? 0.24 : 0.32), reste = A - min * G.length, W = V.map(([v]) => min + (tot ? (reste * (v || 0)) / tot : reste / G.length)), j = mesure === 'enligne' ? etat.jours : etat.jours === 28 ? 28 : 7;
    const t = V.map(([v]) => T(M.format(v))), tel = !large.matches, F = Math.min(tel ? 150 : 170, ...W.map((w, i) => (w - (tel ? 24 : 44)) / Math.max(0.5, largeur(t[i])))), nomF = Math.min(tel ? 32 : 46, ...W.map((w, i) => (w - (tel ? 24 : 44)) / largeur(G[i].nom)));
    face.replaceChildren(...G.map((g, i) => h('a.duel.fine' + (V[i][0] ? '' : '.dort'), { style: `width:${W[i]}px`, ...teinte(g), href: adresse('jeu=' + g.id) }, h('.d-img', {}, icone(g)), h('.d-aplat', {}, h('i.trame'), h('b.titre', { texte: g.nom, style: `font-size:${nomF}px` }), h('b.nb', { texte: t[i], style: `font-size:${F}px;margin-left:${bord(t[i]) * F}px` }), h('span', { texte: T(V[i][1]) })))));
    jeux._peint(); graphe.maj(G.map((g) => ({ jeu: g, points: M.points(g, j) })), { format: M.format, nom: M.nom, jours: j, pas: mesure === 'enligne' && j !== 28 ? H : J }, change); }
  per(); rends(true); return { nom: 'Comparer', maj: () => { if (mesure === 'enligne') rends(); }, taille: () => rends(true) };
}
