// Le journal : toutes les mises à jour, du plus récent au plus ancien, rangées par jour.
import { h, pose, lien, choix, note, parJours, jourLong, TYPES, PAS_PREUVE } from './outils.js';
const sans = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function journal(hote, { m, r, bas }) {
  let jeu = r.id && m.jeu(r.id) ? r.id : '', type = '', mot = '', combien = 40; const liste = h('div.jours'), compte = h('p.aide', { role: 'status' });
  const chJeu = h('select', { 'aria-label': 'Jeu', onchange: (e) => { jeu = e.target.value; history.replaceState(null, '', lien('journal' + (jeu ? '=' + jeu : ''))); fais(); } }, h('option', { value: '' }, 'Tous les jeux'), m.jeux.map((g) => h('option', { value: String(g.id), selected: String(g.id) === jeu }, g.nom)));
  const chMot = h('input', { type: 'search', placeholder: 'Chercher un mot', 'aria-label': 'Chercher dans le journal', oninput: (e) => { mot = sans(e.target.value.trim()); fais(); } });
  const a = Object.keys(TYPES).filter((t) => m.journal.some((n) => n.type === t)), chType = a.length ? choix('Type', [['', 'Tout'], ...a.map((t) => [t, TYPES[t][0]])], '', (v) => { type = v; fais(); }) : null;
  function fais() {
    const L = m.journal.filter((n) => (!jeu || String(n.jeu.id) === jeu) && (!type || n.type === type) && (!mot || sans([n.titre, n.version, n.jeu.nom, n.qui, ...n.fait].filter(Boolean).join(' ')).includes(mot)));
    compte.textContent = L.length ? `${L.length} mise${L.length > 1 ? 's' : ''} à jour` : 'Rien ne correspond. Essaie un autre mot ou un autre jeu.';
    liste.replaceChildren(...parJours(L.slice(0, combien)).map(([j, N]) => h('section.jour', {}, h('h2', {}, jourLong(j)), h('div.brique.notes', {}, N.map((n) => note(m, n, { ouvert: !!mot })))))); if (L.length > combien) liste.append(h('button.bouton', { type: 'button', onclick: () => { combien += 40; fais(); } }, 'Voir la suite'));
  }
  pose(hote, h('header.entete', {}, h('h1', {}, 'Journal'), h('p', {}, 'Ce qui a changé dans chaque jeu, version par version.')), m.ouvert ? null : h('p.ferme.brique', {}, 'Le détail des mises à jour est réservé au groupe : ouvre le lien complet. Ici, seulement les dates.'), h('div.filtres', {}, chJeu, m.ouvert ? chMot : null, chType), compte, liste, m.journal.some((n) => m.effet(n)) ? h('p.aide', {}, PAS_PREUVE) : null, bas()); fais();
}
