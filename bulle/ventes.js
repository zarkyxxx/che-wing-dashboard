// (30/12, « voir et sélectionner de quel jeu proviennent les articles vendus ») Les articles vendus : par jeu, par période, et les dernières ventes. m.ventes vient de ventes.json, toujours chiffré.
// (30/12, « voir le nom et l'image de profil des acheteurs, et ceux qui ont le plus dépensé ») V.ach = { id: [pseudo, photo] }, V.achJ = [[jour, jeu, id, ventes, Robux]].
import { h, etat, boule, choix, lien, NB } from './outils.js';
import { f } from '../commun/donnees.js';
const jourDe = (k) => { const d = new Date(Date.now() - k * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const PERIODES = [[1, 'Aujourd’hui'], [7, '7 jours'], [30, '30 jours']], s = (n, mot) => `${f.n(n)}${NB}${mot}${n > 1 ? 's' : ''}`;
const profil = (id) => ({ href: `https://www.roblox.com/users/${id}/profile`, target: '_blank', rel: 'noopener' });
// ventes(jeu ou null) -> <section> ou null. Avec un jeu : seulement ses articles, sans le choix du jeu.
export function ventes(fixe) {
  const m = etat.m, V = m.ventes; if (!V) return null; const vend = m.jeux.filter((g) => V.jours.some((x) => String(x[1]) === String(g.id))); if (fixe ? !vend.includes(fixe) : !vend.length) return null;
  const F = { g: fixe || null, j: 7, tout: false, plus: false }, dit = h('p.v-dit', { role: 'status' }), liste = h('ol.v-liste'), plus = h('button.bouton', { type: 'button', onclick: () => { F.tout = !F.tout; range(); } }), der = h('div.v-der'), gros = h('div.v-gros'), A = V.ach || {};
  const qui = (id) => (A[id] && A[id][0]) || 'Joueur inconnu', tete = (id) => { const p = A[id] && A[id][1], i = h('span.v-tete', { 'aria-hidden': 'true' }); if (p) { const g = h('img', { src: 'https://tr.rbxcdn.com/' + p, alt: '', width: 150, height: 150, loading: 'lazy', decoding: 'async' }); g.addEventListener('error', () => g.remove(), { once: true }); i.append(g); } return i; };
  const garde = (id) => (F.g ? String(F.g.id) === String(id) : true), jeu = (id) => m.jeu(id);
  function range() {
    const bas = jourDe(F.j - 1), M = new Map(); let n = 0, r = 0;
    for (const [j, id, nom, type, q, x] of V.jours) if (j >= bas && garde(id)) { const k = id + '|' + nom, o = M.get(k) || { id, nom, type, q: 0, r: 0 }; o.q += q; o.r += x; M.set(k, o); n += q; r += x; }
    const L = [...M.values()].sort((a, b) => b.r - a.r || b.q - a.q), max = Math.max(...L.map((x) => x.r), 1), S = F.tout ? L : L.slice(0, 6);
    dit.replaceChildren(...(n ? [h('b', f.n(r)), ` Robux reçus, ${s(n, 'vente')}`] : ['Aucune vente ', { 1: 'aujourd’hui', 7: 'depuis 7 jours', 30: 'depuis 30 jours' }[F.j], '.']));
    liste.replaceChildren(...S.map((x) => { const g = jeu(x.id), i = h('i'); i.style.width = Math.max(1, (x.r / max) * 100) + '%'; return h('li', { class: fixe ? 'seul' : null }, !fixe && g && boule(g), h('span.v-nom', h('b', x.nom), h('small', `${s(x.q, 'vente')}${!fixe && !F.g && g ? ', ' + g.nom : ''}`)), h('span.v-r', f.n(x.r), h('small', 'Robux')), h('span.v-piste', { 'aria-hidden': 'true' }, i)); }));
    plus.hidden = L.length <= 6; plus.textContent = F.tout ? 'Voir moins' : `Voir les ${L.length} articles`;
    const B = new Map(); for (const [j, id, a, q, x] of V.achJ || []) if (j >= bas && garde(id)) { const o = B.get(a) || { a, q: 0, r: 0 }; o.q += q; o.r += x; B.set(a, o); }
    const G = [...B.values()].filter((x) => x.r > 0).sort((a, b) => b.r - a.r || b.q - a.q).slice(0, 10), rx = (x) => `${f.n(x)}${NB}Robux`; gros.hidden = !G.length;
    gros.replaceChildren(h('h3', 'Les plus gros acheteurs'), h('ol', G.slice(0, F.plus ? 10 : 5).map((x) => h('li', h('a', profil(x.a), tete(x.a), h('span.v-qui', h('b', qui(x.a)), h('small', s(x.q, 'achat'))), h('span.v-q', rx(x.r)))))), G.length > 5 ? h('button.bouton', { type: 'button', onclick: () => { F.plus = !F.plus; range(); } }, F.plus ? 'Voir moins' : `Voir les ${G.length} premiers`) : '');
    const D = V.recentes.filter((x) => garde(x[1])).slice(0, 6); der.hidden = !D.length; der.replaceChildren(h('h3', 'Dernières ventes'), h('ul', D.map(([t, id, nom, x, a]) => h('li', h('a', profil(a), tete(a), h('span.v-qui', h('b', qui(a)), h('small', nom + (!fixe && !F.g && jeu(id) ? ', ' + jeu(id).nom : ''))), h('span.v-q', rx(x), h('small', f.ilya(t))))))));
  }
  const billes = fixe || vend.length < 2 ? null : h('div.billes', { role: 'group', 'aria-label': 'Choisir un jeu' }), prend = (g) => (e) => { F.g = g; F.tout = F.plus = false; for (const b of billes.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); range(); };
  if (billes) billes.append(h('button.tous', { type: 'button', 'aria-pressed': 'true', onclick: prend(null) }, 'Tous'), ...vend.map((g) => h('button', { type: 'button', 'aria-label': g.nom, title: g.nom, 'aria-pressed': 'false', onclick: prend(g) }, boule(g))));
  range(); return h('section.s-ventes' + (fixe ? '.large' : ''), h('div.titre', h('h2', 'Articles vendus'), choix(PERIODES, F.j, (v) => { F.j = v; F.tout = false; range(); }, 'Période')), billes, dit, h('div.v-duo', h('div', liste, plus), h('div', gros, der)), h('p.v-note', `Robux reçus par le groupe, après la part de Roblox. Relevé ${f.quel(Date.parse(V.maj))} à ${f.heure(Date.parse(V.maj))}.`)); }
