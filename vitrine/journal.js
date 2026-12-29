// Vitrine, le journal : toutes les mises à jour, rangées par jour. Les images des jeux servent de filtres.
import { suite } from '../commun/donnees.js';
import { PREUVE, TYPES, adresse, etat, frise, h, heure, jourLong, muettes, note, simple } from './base.js';

export function journal(hote, q, { retour }) {
  const m = etat.m, F = { jeu: +q.pour || null, type: null, texte: '' }; let montre = 60;
  const liste = h('.j-liste', { 'aria-live': 'polite' }), dit = h('p.j-dit'), champ = h('input', { type: 'search', placeholder: 'Chercher dans le journal', 'aria-label': 'Chercher dans le journal', autocomplete: 'off', oninput: () => { F.texte = simple(champ.value.trim()); montre = 60; rends(); } });
  const presents = new Set(m.journal.map((n) => n.type)), types = Object.entries(TYPES).filter(([k]) => presents.has(k)).map(([k, n]) => h('button', { type: 'button', texte: n, 'aria-pressed': false, onclick: (e) => { F.type = F.type === k ? null : k; types.forEach((b) => b.setAttribute('aria-pressed', b === e.target && F.type === k)); rends(); } }));
  const jeux = frise(() => (F.jeu ? [F.jeu] : []), (id) => { F.jeu = F.jeu === id ? null : id; montre = 60; rends(); }, 'Filtrer par jeu');
  hote.replaceChildren(h('article.deux', {}, h('header.d-cote', {}, h('.haut', {}, h('a', { href: adresse(), texte: 'Tous les jeux', onclick: retour }), h('button', { type: 'button', texte: 'Chercher', onclick: () => dispatchEvent(new Event('vitrine-chercher')) })), h('h1.titre', { texte: 'Journal' }), dit, jeux, types.length > 0 && h('.choix.j-types', { role: 'group', 'aria-label': 'Filtrer par type' }, types), h('.champ', {}, champ), h('p.note-bas.j-preuve', { texte: m.ouvert ? PREUVE : 'Le détail des mises à jour est réservé au groupe : ouvre le lien complet.' })), h('.d-corps', {}, liste, h('footer.pied', {}, h('p', { texte: `Relevé de ${heure(m.maj)}` }), h('a', { href: '../' + suite(), texte: 'Changer de design' })))));
  function rends() {
    const L = m.journal.filter((n) => (!F.jeu || n.jeu.id === F.jeu) && (!F.type || n.type === F.type) && (!F.texte || simple([n.titre, n.version, n.jeu.nom, n.qui, TYPES[n.type], ...n.fait].join(' ')).includes(F.texte))), vus = L.slice(0, montre), avec = L.filter((n) => !n.auto).length;
    dit.textContent = L.length ? `${L.length} mise${L.length > 1 ? 's' : ''} à jour${avec && avec < L.length ? `, dont ${avec} avec une note` : ''}` : 'Rien ne correspond.'; let jour = null, bloc = null, suite = []; liste.replaceChildren(); const vide = () => { if (suite.length) bloc.append(muettes(suite)); suite = []; };
    for (const n of vus) { const j = jourLong(n.t); if (j !== jour) { vide(); jour = j; bloc = h('.notes'); liste.append(h('section.jour', {}, h('h2', { texte: j }), bloc)); } if (n.auto) suite.push(n); else { vide(); bloc.append(note(n, { ouverte: q.note === n.id || (F.texte.length > 2 && vus.length < 6) })); } }
    vide();
    if (!L.length) liste.append(h('p.vide', { texte: 'Aucune mise à jour ne correspond. Enlève un filtre ou change les mots cherchés.' })); if (L.length > montre) liste.append(h('button.gros', { type: 'button', texte: 'Voir la suite', onclick: () => { montre += 60; rends(); } })); }
  rends(); if (q.note) requestAnimationFrame(() => document.getElementById('note-' + q.note)?.scrollIntoView({ block: 'center' }));
  return { nom: 'Journal' };
}
