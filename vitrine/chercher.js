// Vitrine, la recherche : touche / ou Ctrl+K. Les jeux, les pages et le journal dans une seule liste.
import { f, suite } from '../commun/donnees.js';
import { N, T, adresse, derniere, etat, h, icone, simple, teinte } from './base.js';

let boite = null;
export function chercher() {
  const m = etat.m; if (!m || boite?.open) return; let L = [], ici = 0;
  const champ = h('input', { type: 'search', placeholder: 'Un jeu, une version, un mot', 'aria-label': 'Chercher', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', role: 'combobox', 'aria-expanded': true, 'aria-controls': 'trouve', oninput: () => { ici = 0; rends(); } }), liste = h('ul.trouve', { id: 'trouve', role: 'listbox' });
  boite = h('dialog.recherche', { 'aria-label': 'Recherche', onclose: () => { boite.remove(); boite = null; } }, h('.r-haut', {}, champ, h('button', { type: 'button', texte: 'Fermer', onclick: () => boite.close() })), liste);
  const pages = [['Journal des mises à jour', 'Ce qui a changé dans chaque jeu', 'journal'], ['Comparer les jeux', 'Deux ou trois jeux sur la même courbe', 'comparer'], ['Le groupe', 'Le total et toutes les affiches', ''], ['Changer de design', 'Revenir au choix des designs', null]];
  function rends() {
    const t = simple(champ.value.trim()), mots = t.split(/\s+/).filter(Boolean), va = (...x) => mots.every((w) => simple(x.join(' ')).includes(w));
    L = [...m.jeux.filter((g) => va(g.nom, g.nomComplet, g.version || '')).map((g) => ({ g, titre: g.nom, sous: `${g.enligne ? N(g.enligne) + ' en ligne' : 'Personne en ligne'}. ${derniere(g, true)}`, href: adresse('jeu=' + g.id) })), ...pages.filter((p) => va(p[0], p[1])).map(([titre, sous, a]) => ({ titre, sous, href: a == null ? '../' + suite() : adresse(a) })), ...(t.length > 1 ? m.journal.filter((n) => !n.auto && va(n.titre, n.version || '', n.jeu.nom, n.fait.join(' '))).slice(0, 12).map((n) => ({ g: n.jeu, titre: T(n.titre), sous: `${n.jeu.nom}${n.version ? ' ' + n.version : ''}, ${f.ilya(n.t)}`, href: adresse('journal&note=' + n.id), petit: true })) : [])];
    liste.replaceChildren(...L.map((x, i) => h('li', { role: 'option', id: 'r' + i, 'aria-selected': i === ici }, h('a' + (x.petit ? '.petit' : ''), { href: x.href, tabindex: -1, ...(x.g ? teinte(x.g) : {}), onclick: () => boite.close(), onpointermove: () => { if (ici !== i) { ici = i; marque(); } } }, h('.n-img', {}, x.g ? icone(x.g) : h('i')), h('', {}, h('b', { texte: x.titre }), h('span', { texte: x.sous })))))); if (!L.length) liste.append(h('li.vide', { texte: 'Rien trouvé. Essaie un autre mot.' })); marque(); }
  function marque() { [...liste.children].forEach((e, i) => e.setAttribute('aria-selected', i === ici)); champ.setAttribute('aria-activedescendant', 'r' + ici); }
  champ.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && L.length) { e.preventDefault(); ici = (ici + d + L.length) % L.length; marque(); liste.children[ici].scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter' && L[ici]) { e.preventDefault(); const x = L[ici].href; boite.close(); location.href = x; } });
  boite.addEventListener('click', (e) => { if (e.target === boite) boite.close(); }); document.body.append(boite); rends(); boite.showModal(); champ.focus();
}
addEventListener('vitrine-chercher', chercher);
addEventListener('keydown', (e) => { const saisie = /INPUT|TEXTAREA/.test(e.target.tagName); if ((e.key === '/' && !saisie && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); chercher(); } });
