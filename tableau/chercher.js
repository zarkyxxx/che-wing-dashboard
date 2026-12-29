// Recherche rapide : « / » ou Ctrl+K, et le bouton « Chercher ». Une liste unique : jeux, écrans, classements, notes du journal.
import { f, suite } from '../commun/donnees.js';
import { h, blason, simple, quandMaj, typo } from './outils.js';

export function recherche(ctx) {
  const { m, etat, COLS } = ctx, champ = h('input', { type: 'text', id: 'mots-tout', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'trouves', 'aria-autocomplete': 'list', placeholder: 'Un jeu, une version, un mot…', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'go' }), liste = h('div', { id: 'trouves', role: 'listbox', 'aria-label': 'Résultats' }), d = h('dialog', { class: 'chercher', 'aria-label': 'Recherche rapide' }, h('div', { class: 'ch-boite' }, h('div', { class: 'ch-champ' }, h('label', { class: 'lu', for: 'mots-tout' }, 'Chercher'), champ, h('button', { type: 'button', onclick: () => d.close() }, 'Fermer')), liste)); document.body.append(d);
  let L = [], ix = 0;
  const jeu = (g) => ({ t: g.nom, s: `${f.n(g.enligne)} en ligne, ${quandMaj(g)}`, g, va: () => ctx.va({ jeu: g.id }) });
  function calcule() {
    const q = simple(champ.value.trim()), ok = (x) => !q || q.split(/\s+/).every((w) => simple(x).includes(w)), G = [];
    G.push(['Jeux', m.jeux.filter((g) => ok(g.nom)).map(jeu)]);
    const deux = m.jeux.slice(0, 2); G.push(['Aller à', [{ t: 'Classement', va: () => ctx.va({}) }, { t: 'Journal des mises à jour', va: () => ctx.va({ vue: 'journal' }) }, { t: `Comparer ${deux.map((g) => g.nom).join(' et ')}`, va: () => ctx.va({ vue: 'comparer', ids: deux.map((g) => g.id) }) }, { t: ctx.sombre() ? 'Passer en clair' : 'Passer en sombre', va: ctx.theme }, { t: 'Changer de design', va: () => { location.href = '../' + suite(); } }].filter((x) => ok(x.t))]);
    if (q) G.push(['Classer par', Object.entries(COLS).filter(([, c]) => c.v && ok('classer par ' + c.titre + ' ' + c.phrase)).map(([k, c]) => ({ t: c.titre, s: c.phrase, va: () => { if (etat.vue !== 'classement' || etat.ouvert) ctx.va({}); ctx.trie(k, true); } }))]);
    if (q.length > 1) G.push(['Journal', m.journal.filter((n) => !n.auto && ok([n.version, n.titre, n.jeu.nom, ...n.fait].join(' '))).slice(0, 8).map((n) => ({ t: typo(n.titre), g: n.jeu, s: `${n.version ? n.version + ', ' : ''}${f.ilya(n.t)}`, va: () => { ctx.chercheJournal(champ.value.trim()); ctx.va({ vue: 'journal' }); } }))]);
    return G.filter(([, x]) => x.length);
  }
  function dessine() {
    L = []; const G = calcule(); liste.replaceChildren(...G.map(([nom, X]) => h('div', { role: 'group', 'aria-label': nom }, h('p', { class: 'ch-nom', 'aria-hidden': 'true' }, nom), X.map((x) => { const i = L.push(x) - 1; x.el = h('div', { role: 'option', id: 'tr' + i, class: 'ch-l', onclick: () => choisit(i), onpointermove: () => { if (ix !== i) { ix = i; marque(); } } }, x.g ? blason(x.g) : '', h('span', { class: 'ch-t' }, x.t), x.s ? h('small', {}, x.s) : ''); return x.el; }))));
    if (!L.length) liste.replaceChildren(h('p', { class: 'ch-rien' }, 'Rien trouvé. Essaie le nom d’un jeu ou une version.')); ix = 0; liste.scrollTop = 0; marque();
  }
  function marque(suit) { L.forEach((x, i) => x.el.setAttribute('aria-selected', String(i === ix))); champ.setAttribute('aria-activedescendant', L.length ? 'tr' + ix : ''); if (suit) L[ix]?.el.scrollIntoView({ block: 'nearest' }); }
  function choisit(i) { const x = L[i]; if (!x) return; d.close(); x.va(); }
  champ.addEventListener('input', dessine); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === champ) { e.preventDefault(); choisit(ix); } const p = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (p && L.length) { e.preventDefault(); ix = (ix + p + L.length) % L.length; marque(true); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); d.close(); } });
  const ouvre = () => { if (d.open) return; champ.value = ''; d.showModal(); dessine(); champ.focus(); };
  addEventListener('keydown', (e) => { const saisie = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName); if ((e.key === '/' && !saisie && !e.ctrlKey && !e.metaKey) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); ouvre(); } });
  return { ouvre, ouverte: () => d.open };
}
