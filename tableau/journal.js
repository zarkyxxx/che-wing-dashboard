// Le journal des mises à jour, composé comme un tableau d'horaires : l'heure, le jeu, ce qui a changé, et l'effet mesuré.
import { f } from '../commun/donnees.js';
import { H, J, NB, h, fleche, sens, aide, bascule, glisse, blason, simple, large, typo } from './outils.js';

export const TYPES = { nouveau: 'Nouveau', corrige: 'Corrigé', reglage: 'Réglage', image: 'Image', interne: 'Interne' };
const PRUDENCE = 'Les joueurs en ligne pendant les heures qui suivent (24 au plus), comparés aux mêmes heures la veille. Ce n’est pas une preuve\u00a0: une pub ou un week-end compte aussi.';
const jourLocal = (t) => new Date(t).setHours(0, 0, 0, 0);
function nomJour(t) {
  const d = Math.round((jourLocal(Date.now()) - jourLocal(t)) / J), s = new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); return d === 0 ? 'Aujourd’hui, ' + s : d === 1 ? 'Hier, ' + s : s[0].toUpperCase() + s.slice(1);
}
const net = (d) => (Math.abs(d) < 0.05 ? 'stable' : sens(d)); // moins de 5 % d'écart : rien de net
const effets = new Map(), effet = (m, n) => { const k = effets.get(n.id); if (k && Date.now() - k.a < 6e4) return k.e; const e = m.effet(n); effets.set(n.id, { e, a: Date.now() }); return e; };
export function phraseEffet(m, n) {
  const e = effet(m, n); if (!e) return Date.now() - n.t < 8 * H ? 'Effet\u00a0: trop tôt pour le mesurer, il faut au moins 6\u00a0heures.' : 'Effet\u00a0: pas assez de monde ou de relevés pour le mesurer.';
  return `${net(e.delta) === 'stable' ? 'À peu près autant' : f.delta(e.delta)} de joueurs sur les ${e.heures}${NB}h suivantes, comparé aux mêmes heures la veille (${f.n(e.apres)} en moyenne contre ${f.n(e.avant)}).`;
}

// Les mises à jour sans note d'un même jeu, le même jour, tiennent en une seule ligne.
function regroupe(L) {
  const R = []; for (const n of L) { const k = n.auto && R.find((x) => x.auto && x.jeu === n.jeu && jourLocal(x.t) === jourLocal(n.t)); if (k) k.nb++; else R.push({ ...n, nb: 1 }); } return R;
}
// le chevron reste collé au dernier mot
const deplie = (s) => { const i = s.lastIndexOf(' ') + 1; return [h('span', {}, s.slice(0, i)), h('span', { class: 'n-fin' }, s.slice(i))]; };
function ligne(ctx, n, jeu) {
  const { m, aller } = ctx, e = effet(m, n), s = e && net(e.delta), art = h('article', { class: 'note' + (n.auto ? ' auto' : '') + (jeu ? '' : ' sans-jeu'), 'data-g': '' });
  const titre = n.auto ? h('p', { class: 'n-titre' }, (n.nb > 1 ? `${n.nb} mises à jour en ligne` : 'Mise à jour en ligne') + (m.ouvert ? ', sans note' : '')) : h('button', { type: 'button', class: 'n-titre', 'aria-expanded': 'false' }, ...deplie(typo(n.titre)));
  art.append(h('div', { class: 'n-ligne' }, h('time', { datetime: new Date(n.t).toISOString() }, jeu ? f.heure(n.t) : f.jourCourt(n.t) + ', ' + f.heure(n.t)), jeu ? h('span', { class: 'n-jeu' }, blason(n.jeu), aller(h('a', {}, n.jeu.nom), { jeu: n.jeu.id })) : '',
    h('span', { class: 'n-version' }, n.version || ''), titre, h('span', { class: 'n-type' }, TYPES[n.type] || ''), h('span', { class: 'n-effet ' + (s || '') }, e ? [fleche(e.delta), h('span', { class: 'v' }, s === 'stable' ? 'stable' : f.delta(e.delta))] : '')));
  if (!n.auto) titre.addEventListener('click', () => {
    const ouvert = titre.getAttribute('aria-expanded') === 'true'; glisse(() => {
      titre.setAttribute('aria-expanded', String(!ouvert)); art.classList.toggle('dit', !ouvert); art.querySelector('.n-detail')?.remove(); if (ouvert) return;
      art.append(h('div', { class: 'n-detail' }, n.fait.length ? h('ul', {}, n.fait.map((x) => h('li', {}, typo(x)))) : '', h('p', { class: 'n-phrase' }, phraseEffet(m, n)), n.qui ? h('p', { class: 'n-qui' }, 'Noté par ' + n.qui) : ''));
    });
  });
  return art;
}
// La liste d'un jeu, dans sa fiche
export function listeNotes(ctx, L, { max = 99 } = {}) {
  const R = regroupe(L), avec = R.filter((n) => !n.auto).length, e = h('div', { class: 'n-liste courte' }, R.slice(0, max).map((n) => ligne(ctx, n, false)));
  if (R.slice(0, max).some((n) => effet(ctx.m, n))) e.append(h('p', { class: 'n-prudence' }, 'L’effet compare les joueurs en ligne aux mêmes heures la veille. Ce n’est pas une preuve\u00a0: une pub ou un week-end compte aussi.')); if (!avec && !ctx.m.ouvert) e.append(h('p', { class: 'n-prudence' }, 'Le détail des versions est réservé au groupe.')); return e;
}

export function ecranJournal(ctx, hote) {
  const { m } = ctx, F = { de: null, type: null, mots: '', n: 60 }; let pret = false, liste, champ, motEffet, bJeux, bTypes, compte;
  const garde = (n, sauf) => (sauf === 'de' || !F.de || n.jeu.id === F.de) && (sauf === 'type' || !F.type || (F.type === 'auto' ? n.auto : n.type === F.type)) && (!F.mots || simple([n.titre, n.version, n.jeu.nom, TYPES[n.type], n.qui, ...n.fait].join(' ')).includes(simple(F.mots)));
  function monte() {
    pret = true; champ = h('input', { type: 'search', id: 'mots-journal', placeholder: 'Un mot, une version…', autocomplete: 'off', enterkeyhint: 'search', oninput: () => { F.mots = champ.value.trim(); F.n = 60; dessine(); } }); bJeux = h('div', { class: 'f-jeux', role: 'group', 'aria-label': 'Filtrer par jeu', 'data-deborde': '' }); bTypes = h('div', { class: 'f-types', role: 'group', 'aria-label': 'Filtrer par type' }); compte = h('p', { class: 'f-compte', role: 'status' }); liste = h('div', { class: 'n-liste' });
    const tete = h('div', { class: 'n-tete' }); tete.append(h('span', {}, 'Heure'), h('span', {}, 'Jeu'), h('span', {}, 'Version'), h('span', { class: 't-quoi' }, 'Ce qui a changé'), motEffet = aide('Effet', PRUDENCE, tete));
    hote.append(h('div', { class: 'filtres' }, h('h2', {}, 'Journal des mises à jour'), m.ouvert ? h('label', { class: 'champ', for: 'mots-journal' }, h('span', { class: 'lu' }, 'Chercher dans le journal'), champ) : h('p', { class: 'reserve' }, 'Ici, seulement les dates. Le détail des versions est réservé au groupe\u00a0: ouvre le lien complet.'), bJeux, m.ouvert ? bTypes : '', compte), h('div', { class: 'n-colonne' }, tete, liste));
  }
  const bouton = (texte, n, la, clic, g) => h('button', { type: 'button', 'aria-pressed': String(la), class: n ? null : 'rien-ici', onclick: clic }, g ? blason(g) : '', h('span', {}, texte), h('small', {}, String(n)));
  function dessine() {
    const base = m.journal, L = regroupe(base.filter((n) => garde(n))), foyer = [...hote.querySelectorAll('.filtres button')].indexOf(document.activeElement);
    bJeux.replaceChildren(bouton('Tous les jeux', base.filter((n) => garde(n, 'de')).length, !F.de, () => ctx.va({ vue: 'journal' }, true)), ...[...m.jeux].sort((a, b) => (b.derniere || 0) - (a.derniere || 0)).map((g) => bouton(g.nom, base.filter((n) => n.jeu === g && garde(n, 'de')).length, F.de === g.id, () => ctx.va({ vue: 'journal', de: F.de === g.id ? null : g.id }, true), g)));
    bTypes.replaceChildren(...[[null, 'Tout'], ...Object.entries(TYPES), ['auto', 'Sans note']].map(([k, s]) => bouton(s, base.filter((n) => garde(n, 'type') && (!k || (k === 'auto' ? n.auto : n.type === k))).length, F.type === k, () => { F.type = k; F.n = 60; dessine(); })));
    if (foyer >= 0) hote.querySelectorAll('.filtres button')[foyer]?.focus({ preventScroll: true });
    compte.textContent = L.length ? '' : 'Rien ne correspond. Essaie un autre mot ou un autre filtre.'; const E = []; let j = null;
    for (const n of L.slice(0, F.n)) { const d = jourLocal(n.t); if (d !== j) { j = d; E.push(h('h3', { 'data-g': '' }, nomJour(n.t))); } E.push(ligne(ctx, n, true)); }
    if (L.length > F.n) E.push(h('button', { type: 'button', class: 'bouton', onclick: () => { F.n += 60; dessine(); } }, 'Voir plus ancien')); liste.replaceChildren(...E); motEffet.hidden = !liste.querySelector('.n-effet .v'); motEffet.parentNode.classList.toggle('sans-effet', motEffet.hidden);
  }
  return { montre(r) { if (!pret) monte(); F.de = r.de || null; F.n = 60; dessine(); if (!large.matches && F.de) { const b = bJeux.querySelector('[aria-pressed=true]'); bJeux.scrollLeft = b.offsetLeft - 60; } }, cherche(mots) { if (!pret) monte(); F.mots = mots; champ.value = mots; F.type = null; } };
}
