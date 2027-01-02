// (30/12) la banque du groupe : Robux disponibles, en attente, Creator Rewards qui arrivent (02/01), et ce que ça donnerait en euros. Mise en page partagée avec origine.css, couleurs de chaque design.
import { f } from './donnees.js'; import { h } from './origine.js';
const TAUX = 0.0038, MINI = 30000, NB = '\u00a0'; // DevEx : 0,0038 $ par Robux gagné, 30 000 Robux au moins (create.roblox.com/docs, lu le 30/12/2026)
export function banque(m) {
  const b = m.banque; if (!b) return null;
  const E = (v) => { const x = v * TAUX * b.euro; return f.n(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)) + NB + '€'; }, R = m.recompenses, venir = R ? R.total : 0, tout = b.dispo + b.attente + venir, manque = MINI - b.dispo;
  const cote = (c, v, mot) => h('p', { class: c }, h('b', {}, f.n(v)), h('span', {}, mot), h('strong', { class: 'ba-e' }, '≈' + NB + E(v)));
  const barre = h('div', { class: 'or-barre', 'aria-hidden': 'true' }); for (const [c, v] of [['or-o', b.dispo], ['or-p', b.attente], ['ba-v', venir]]) if (v > 0) { const i = h('i', { class: c }); i.style.flexGrow = v; barre.append(i); }
  const jauge = h('div', { class: 'ba-jauge', role: 'img', 'aria-label': `${f.n(b.dispo)} Robux disponibles sur ${f.n(MINI)}` }, h('i')); jauge.firstChild.style.width = Math.min(100, (b.dispo / MINI) * 100) + '%';
  const s = h('section', { class: 'origine banque', 'aria-label': 'La banque du groupe' }, h('h2', {}, 'La banque'),
    h('div', { class: 'or-duo' }, cote('or-a', b.dispo, 'Robux disponibles'), cote('or-b', b.attente, 'en attente')), R && arrivent(R, E), barre,
    h('p', { class: 'ba-tout' }, 'En tout ', h('b', {}, f.n(tout) + NB + 'Robux'), ', soit environ ', h('b', {}, E(tout)), ' sur un compte bancaire.', venir > 0 ? h('span', { class: 'ba-dont' }, `Ce total compte ${f.n(venir)}${NB}Robux de Creator Rewards de tous nos jeux, pas encore reçus.`) : null), R && parJeu(R),
    h('div', { class: 'ba-seuil' }, h('p', {}, manque > 0 ? `Encore ${f.n(manque)} Robux disponibles avant de pouvoir retirer` : 'Assez de Robux pour demander un retrait'), jauge, h('p', { class: 'ba-bornes' }, h('span', {}, f.n(b.dispo)), h('span', {}, f.n(MINI)))),
    h('p', { class: 'or-note' }, `Estimation avant impôts et frais, au taux normal de Roblox (0,0038${NB}$ par Robux) et à l’euro du ${f.jourCourt(Date.parse(b.euroLe)).replace(/\.$/, '')}. En attente${NB}: ventes que Roblox garde un moment avant de les verser.${R ? ` Creator Rewards${NB}: ce que Roblox donne au groupe quand des joueurs qui dépensent jouent 10 minutes. C’est une estimation, Roblox la confirme au bout de 60 jours${R.premier > Date.now() ? ` (les premiers vers le ${f.jourCourt(R.premier).replace(/\.$/, '')})` : ''} et peut la corriger.${R.manque.length ? ` Il manque ${R.manque.join(', ')} dans ce relevé.` : ''}` : ''} Relevé ${f.quel(Date.parse(b.maj))} à ${f.heure(Date.parse(b.maj))}${R ? ` (Creator Rewards${NB}: ${f.quel(m.majPrive)} à ${f.heure(m.majPrive)})` : ''}.`));
  return s;
}
// (02/01, « une catégorie qui s'ajoute au total avec les creator rewards de tous nos jeux qui arrivent, et de le préciser »)
const arrivent = (R, E) => h('div', { class: 'ba-venir' }, h('p', {}, h('b', {}, 'Creator Rewards qui arrivent'), h('small', {}, 'tous nos jeux, pas encore reçus')), h('p', { class: 'or-v' }, f.n(R.total), h('strong', { class: 'ba-e' }, '≈' + NB + E(R.total))));
const parJeu = (R) => R.jeux.length ? h('details', { class: 'ba-jeux' }, h('summary', {}, 'Creator Rewards par jeu'), h('ul', {}, R.jeux.map(({ jeu, v }) => h('li', {}, h('img', { src: jeu.icone, alt: '', width: 32, height: 32, loading: 'lazy' }), h('span', {}, jeu.nom), h('b', {}, f.n(v)))))) : null;
