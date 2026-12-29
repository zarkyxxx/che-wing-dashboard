// Le journal des mises à jour : l'écran complet (filtres, recherche) et la partie d'un jeu dans sa fiche.
import { f } from '../commun/donnees.js';
import { h, boule, etat, lien, phraseCoffre, choix, simple, signe, adresse, typo, NB, J } from './outils.js';
export const TYPES = { nouveau: 'nouveauté', corrige: 'correction', reglage: 'réglage', image: 'image', interne: 'interne' };
const jourLong = (t) => { const d = new Date(t).setHours(0, 0, 0, 0), a = new Date().setHours(0, 0, 0, 0), k = Math.round((a - d) / J), s = new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); return k === 0 ? 'Aujourd’hui' : k === 1 ? 'Hier' : s[0].toUpperCase() + s.slice(1); };
// l'effet d'une version : deux bulles (avant, après) à la même échelle, et la phrase
export function effet(n) { const e = etat.m.effet(n); if (!e) return null; const mx = Math.max(e.avant, e.apres), T = 38, d = (v) => Math.max(6, T * Math.sqrt(v / mx)).toFixed(1), plat = Math.abs(e.delta) < 0.03;
  return h('p.effet', h('span.bulles', { 'aria-hidden': 'true' }, h('i', { style: `width:${d(e.avant)}px;height:${d(e.avant)}px` }), h('i.apres', { style: `width:${d(e.apres)}px;height:${d(e.apres)}px` })), h('span', h('b', plat ? 'Autant de joueurs' : `${f.delta(e.delta)} de joueurs`), ` sur les ${e.heures}${NB}h suivantes, comparé aux mêmes heures la veille`)); }
const court = (t) => new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
export function note(n, { jeu = true, ouverte = false } = {}) {
  if (n.auto) return h('li.auto', jeu && boule(n.jeu), h('p', jeu ? h('b', n.jeu.nom) : null, h('span', `${n.titre}${etat.m.ouvert ? ', sans note' : ''}, ${n.nombre > 1 ? 'la dernière ' : ''}à ${f.heure(n.t)}${n.version ? ` (${n.version})` : ''}`)));
  const e = effet(n), tete = [h('span.meta', [jeu && n.jeu.nom, n.version, TYPES[n.type] || null, !jeu && court(n.t)].filter(Boolean).join(' · ')), h('b.quoi-de-neuf', typo(n.titre))];
  const corps = n.fait.length ? h('details', { open: ouverte ? '' : null }, h('summary', ...tete, h('span.plus', { 'aria-hidden': 'true' })), h('div.detail', n.fait.length > 1 ? h('ul', n.fait.map((x) => h('li', typo(x)))) : h('p', typo(n.fait[0])), h('p.qui-a', `En ligne à ${f.heure(n.t)}${n.qui ? ', note de ' + n.qui : ''}`))) : h('div.seule', ...tete);
  return h('li.note', jeu && boule(n.jeu), h('div', corps, e)); }
const nb = (L) => { const n = L.reduce((a, x) => a + (x.nombre || 1), 0); return `${n} mise${n > 1 ? 's' : ''} à jour`; };
const PRUDENCE = 'L’effet affiché n’est pas une preuve' + NB + ': une pub ou un week-end comptent aussi.';
function parJour(L, o) { const G = []; for (const n of L) { const j = jourLong(n.t); if (!G.length || G[G.length - 1][0] !== j) G.push([j, []]); G[G.length - 1][1].push(n); } return G.map(([j, N]) => h('div.jour', h('h3', j), h('ul.notes', N.map((n) => note(n, o))))); }

export function ecranJournal(hote, jeuVoulu) {
  const m = etat.m, F = { jeu: jeuVoulu ? m.jeu(jeuVoulu) || null : null, type: null, mot: '' }, liste = h('div.liste'), compte = h('p.compte', { role: 'status' }); let max = 30;
  const passe = (n) => (!F.jeu || n.jeu === F.jeu) && (!F.type || n.type === F.type) && (!F.mot || simple([n.jeu.nom, n.version, n.titre, ...n.fait, n.qui].join(' ')).includes(F.mot));
  const range = () => { const L = m.journal.filter(passe), V = L.slice(0, max); compte.textContent = L.length ? `${nb(L)}${F.jeu ? ' de ' + F.jeu.nom : ''}. ${V.some((n) => !n.auto && m.effet(n)) ? PRUDENCE : ''}` : ''; liste.replaceChildren(...(L.length ? [...parJour(V, { jeu: true, ouverte: !!F.mot }), L.length > max && h('button.bouton', { type: 'button', onclick: () => { max += 40; range(); } }, 'Voir les plus anciennes')].filter(Boolean) : [h('p.calme', F.mot || F.type || F.jeu ? 'Rien ne correspond. Essaie un autre mot ou enlève un filtre.' : 'Aucune mise à jour connue pour l’instant.')])); };
  const billes = h('div.billes', { role: 'group', 'aria-label': 'Choisir un jeu' }), dep = (b) => { for (const x of billes.children) x.setAttribute('aria-pressed', String(x === b)); };
  billes.append(h('button.tous', { type: 'button', 'aria-pressed': String(!F.jeu), onclick: (e) => { F.jeu = null; dep(e.currentTarget); max = 30; range(); history.replaceState(history.state, '', adresse('journal')); } }, 'Tous'), ...m.jeux.map((g) => h('button', { type: 'button', 'aria-label': g.nom, title: g.nom, 'aria-pressed': String(F.jeu === g), onclick: (e) => { F.jeu = g; dep(e.currentTarget); max = 30; range(); history.replaceState(history.state, '', adresse('journal', g.id)); } }, boule(g))));
  const champ = h('input', { type: 'search', placeholder: 'Un mot, une version…', 'aria-label': 'Chercher dans le journal', autocomplete: 'off', enterkeyhint: 'search' }); let t; champ.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { F.mot = simple(champ.value.trim()); max = 30; range(); }, 120); });
  const notes = m.journal.some((n) => !n.auto), genres = Object.keys(TYPES).filter((k) => m.journal.some((n) => n.type === k));
  hote.replaceChildren(...[h('h1.titre-page', 'Journal'), m.ouvert ? null : phraseCoffre('Les notes des mises à jour sont réservées'), h('div.filtres', notes && h('label.champ', signe('loupe'), champ), billes, genres.length > 1 && choix([[null, 'Tout'], ...genres.map((k) => [k, { nouveau: 'Nouveautés', corrige: 'Corrections', reglage: 'Réglages', image: 'Images', interne: 'Interne' }[k]])], null, (v) => { F.type = v; max = 30; range(); }, 'Choisir un type')), compte, liste].filter(Boolean)); range(); }
// les dernières versions d'un jeu, dans sa fiche : les notes, et une ligne pour celles qui n'en ont pas
export function journalDuJeu(g) {
  const m = etat.m, N = g.journal.filter((n) => !n.auto).slice(0, 3), A = g.journal.filter((n) => n.auto && (!N.length || n.t > N[0].t)); if (!g.journal.length) return null;
  const q = [...new Set(A.map((n) => f.quel(n.t)))], sans = A.length ? h('p.sous', `${nb(A)}${m.ouvert ? ' sans note' : ''}${N.length ? ' depuis la dernière note' : ''}${NB}: ${q.slice(0, 3).join(', ')}${q.length > 3 ? ' et avant.' : q.at(-1).endsWith('.') ? '' : '.'}`) : null;
  return h('section.large.s-journal', h('h2', 'Mises à jour'), sans, N.length ? h('ul.notes', N.map((n) => note(n, { jeu: false }))) : null, N.some((n) => m.effet(n)) ? h('p.prudence', PRUDENCE) : null, m.ouvert ? lien('a.bouton', 'journal', g.id, 'Tout son journal') : null); }
// l'accueil : la dernière note de trois jeux différents
export function dernieres() { const m = etat.m, vu = new Set(), L = m.journal.filter((n) => (m.ouvert ? !n.auto : true) && !vu.has(n.jeu) && vu.add(n.jeu)).slice(0, 3);
  return h('div', h('ul.fil-maj', L.map((n) => h('li', lien('a', 'journal', n.jeu.id, boule(n.jeu), h('span', h('small', [n.jeu.nom, n.version, f.ilya(n.t)].filter(Boolean).join(' · ')), h('b', typo(n.titre))))))), lien('a.bouton', 'journal', null, 'Tout le journal')); }
