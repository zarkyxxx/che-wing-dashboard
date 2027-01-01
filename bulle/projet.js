// (01/01) Un jeu en préparation, pas encore public : une ligne sur l'accueil, et sa page (où on en est, ce qui attend une réponse, le journal, de quoi reprendre le travail).
import { f } from '../commun/donnees.js';
import { dessine } from './creature.js';
import { journalDuJeu } from './journal.js';
import { pose } from './fiche.js';
import { h, boule, lien, signe, typo, NB } from './outils.js';
const MOT = { fait: 'fait', encours: 'en cours', afaire: 'à faire' }, finies = (p) => p.etapes.filter((e) => e.etat === 'fait').length, ici = (p) => p.etapes.find((e) => e.etat === 'encours') || p.etapes.find((e) => e.etat === 'afaire');
const rang = (p) => h('span.rang', { role: 'img', 'aria-label': `${finies(p)} étapes finies sur ${p.etapes.length}` }, p.etapes.map((e) => h('i.' + e.etat)));

export const enPreparation = (P) => h('section.s-prep', h('h2', 'En préparation'), h('ul.fil-maj', P.map((p) => h('li', lien('a', 'projet', p.id, boule(p), h('span', h('b', p.nom), h('small', ici(p) ? `En ce moment${NB}: ${typo(ici(p).nom)}` : 'Prêt à sortir'), rang(p)))))));

export function ficheProjet(id, hote, m) {
  const p = m.projet(id), n = finies(p), disque = h('div.disque'), quand = h('p.tend.maj');
  const tete = h('header.dedans', h('div.miroir', dessine('')), disque, h('div.contenu', lien('a.retour', '', null, signe('gauche'), 'Tous les jeux'), h('div.qui', boule(p), h('h1', p.nom)), h('p.direct', h('b.nombre', String(n)), ' ', h('span', `étape${n > 1 ? 's' : ''} finie${n > 1 ? 's' : ''} sur ${p.etapes.length}`)), h('p.tend', 'En préparation, pas encore public'), quand));
  const S = [h('section.large', h('h2', 'Le jeu'), h('p.calme', typo(p.phrase))),
    h('section', h('h2', 'Où on en est'), h('ol.etapes', p.etapes.map((e) => h('li.' + e.etat, h('i', { 'aria-hidden': 'true' }), h('span', typo(e.nom)), h('small', MOT[e.etat]))))),
    p.equipe.length ? h('section.large', h('h2', 'Qui fait quoi'), h('dl.equipe', p.equipe.map((x) => h('div', h('dt', typo(x.qui)), h('dd', typo(x.fait)))))) : null,
    p.attend.length ? h('section', h('h2', 'Attend une réponse'), h('ul.detail', p.attend.map((x) => h('li', typo(x))))) : null, journalDuJeu(p),
    p.reprise.length ? h('section.large.s-reprise', h('h2', 'Pour reprendre le travail'), h('p.sous', `Écrit pour l’IA ou la personne qui continue${NB}; l’outil du journal donne le même texte.`), p.reprise.map((r) => h('details', h('summary', h('b', typo(r.titre)), h('span.plus', { 'aria-hidden': 'true' })), h('ul.detail', r.lignes.map((x) => h('li', typo(x))))))) : null];
  hote.replaceChildren(tete, h('main.feuille', h('div.grille', S), h('footer.pied', lien('a', '', null, 'Tous les jeux'))));
  const maj = () => { quand.textContent = `fiche mise à jour ${f.ilya(p.maj)}`; }; pose(tete, disque); maj(); return { id: String(p.id), maj, disque, tete }; }
