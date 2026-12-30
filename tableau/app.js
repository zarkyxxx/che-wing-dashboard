// « Classement » : les jeux du groupe comme un championnat, dans une seule table en direct.
// Deux règles tiennent tout le design : le jaune ne veut dire qu'une chose (en ce moment même),
// et le filet sous chaque ligne est aussi une mesure (la barre proportionnelle de la colonne triée).
import { banque } from '../commun/banque.js';
import { origine } from '../commun/origine.js';
import { charge, f, suite, cle } from '../commun/donnees.js';
import { graph } from '../commun/graph.js';
import { MOTS } from '../commun/mots.js';
import { $, H, J, NB, h, svg, calme, large, garde, fleche, sens, duree, pct1, age, quandMaj, rouleau, etincelle, aide, fermeBulle, bascule, PERIODES, glisse, blason } from './outils.js';
import { ecranJournal, listeNotes } from './journal.js';
import { ecranComparer } from './comparer.js';
import { recherche } from './chercher.js';

const page = $('page'), LIGNES = new Map(), RESERVE = 'Les Robux et le temps de jeu sont réservés au groupe\u00a0: ouvre le lien complet.';
let m, COLS, CHOIX, etat, gGroupe = null, majTotal, majMini, ecartTotal, ctx, journal, comparer, chercher;

async function demarre() {
  try { m = await charge(); } catch (e) { return panne(e); }
  colonnes();
  const tri = garde.lit('tri'), j = +garde.lit('jours');
  etat = { tri: COLS[tri]?.v ? tri : 'enligne', inverse: false, jours: [7, 28].includes(j) ? j : 1, vue: 'classement', ouvert: null };
  if (!large.matches && !CHOIX.includes(etat.tri)) etat.tri = 'enligne';
  ctx = { m, etat, depuisQuand, adresse, va, aller, courbeDe, reserve: () => (m.mauvaiseCle ? 'Ce lien n’est plus bon. ' : '') + RESERVE, trie, theme: () => $('theme').click(), sombre: estSombre, COLS };
  $('depart').hidden = true; page.classList.remove('attend'); for (const id of ['choix', 'classement', 'pied', 'groupe', 'robux']) $(id).hidden = false;
  journal = ecranJournal(ctx, $('v-journal')); ctx.chercheJournal = (x) => journal.cherche(x); comparer = ecranComparer(ctx, $('v-comparer')); chercher = recherche(ctx);
  tete(); titres(); lignes(); periode(); pied(); place(); classe(); direct(true); robux(); navigation();
  history.scrollRestoration = 'manual'; applique(false);
  if (garde.lit('y') && history.state?.y == null) scrollTo(0, +garde.lit('y')); garde.met('y', null);
  addEventListener('popstate', () => applique(true)); addEventListener('pagehide', () => garde.met('y', Math.round(scrollY)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented && !chercher.ouverte() && !fermeBulle() && etat.ouvert) ferme(); });
  large.addEventListener('change', () => { if (!large.matches && !CHOIX.includes(etat.tri)) etat.tri = 'enligne'; place(); titres(); classe(); courbes(); robux(); });
  new ResizeObserver(curseur).observe($('choix')); document.fonts?.ready.then(curseur);
  m.sur('direct', () => direct(false)); m.demarre(); setInterval(() => { if (!document.hidden) { etatDirect(); ages(); } }, 5000);
  addEventListener('resize', () => { if (gGroupe && large.matches) gGroupe.maj(courbeDe(m.total, etat.jours), { hauteur: hauteurGroupe() }); });
}
function panne(e) {
  const d = $('depart'); d.hidden = false; $('etat').textContent = 'Hors ligne'; d.classList.add('panne'); page.classList.add('en-panne');
  d.replaceChildren(h('p', {}, e?.message || 'Impossible de charger les chiffres. Vérifie ta connexion.'), h('button', { type: 'button', class: 'bouton', onclick: () => location.reload() }, 'Réessayer'));
}

// ---------- adresses : la clé du groupe reste toujours dans l'adresse
function adresse(r = {}) {
  const c = cle(), p = [c && 'cle=' + c, r.vue === 'journal' && 'journal' + (r.de ? '&de=' + r.de : ''), r.vue === 'comparer' && 'comparer' + (r.ids?.length ? '=' + r.ids.join(',') : ''), r.jeu && 'jeu=' + r.jeu].filter(Boolean).join('&');
  return p ? '#' + p : location.pathname + location.search;
}
function route() {
  const p = new Map(location.hash.slice(1).split('&').map((x) => { const i = x.indexOf('='); return i < 0 ? [x, ''] : [x.slice(0, i), x.slice(i + 1)]; })), id = (x) => (x && m.jeu(x) ? m.jeu(x).id : null);
  if (p.has('journal')) return { vue: 'journal', de: id(p.get('de')) };
  if (p.has('comparer')) return { vue: 'comparer', ids: [...new Set(p.get('comparer').split(',').map(id).filter(Boolean))].slice(0, 3) };
  return { vue: 'classement', jeu: id(p.get('jeu')) };
}
function va(r, remplace) {
  const accueil = etat.vue === 'classement' && !etat.ouvert; if (remplace) history.replaceState(history.state, '', adresse(r)); else { history.replaceState({ ...history.state, y: Math.round(scrollY) }, ''); history.pushState({ accueil }, '', adresse(r)); } applique(true);
}
// pose sur un vrai lien : le clic simple reste dans la page, le reste (nouvel onglet…) garde son comportement normal
function aller(a, r, avant) { const vise = () => (typeof r === 'function' ? r() : r); a.href = adresse(vise()); a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); avant?.(); va(vise()); }); return a; }

function applique(anime) {
  const r = route(), y = history.state?.y; fermeBulle();
  for (const a of $('nav').querySelectorAll('a')) { const la = a.dataset.vue === r.vue; la ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }
  if (r.vue !== etat.vue || r.vue !== 'classement') {
    const change = r.vue !== etat.vue; etat.vue = r.vue; page.dataset.vue = r.vue; for (const v of ['classement', 'journal', 'comparer']) $('v-' + v).hidden = v !== r.vue;
    if (r.vue === 'journal') journal.montre(r); if (r.vue === 'comparer') comparer.montre(r);
    if (change) { if (r.vue === 'classement') { ouvre(r.jeu, false); courbes(); curseur(); } scrollTo(0, y ?? 0); if (anime && !calme.matches) $('v-' + r.vue).animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); if (r.vue === 'classement' && r.jeu && y == null) cadre(LIGNES.get(r.jeu).art); }
  } else ouvre(r.jeu, anime);
  titrePage();
}
function titrePage() { document.title = `${f.n(m.total.enligne)} en ligne · ${etat.ouvert && etat.vue === 'classement' ? m.jeu(etat.ouvert).nom : { classement: 'Classement', journal: 'Journal', comparer: 'Comparer' }[etat.vue]}`; }

function navigation() {
  aller($('marque'), { vue: 'classement' }); for (const a of $('nav').querySelectorAll('a')) aller(a, () => (a.dataset.vue === 'comparer' ? { vue: 'comparer', ids: comparer.choisis() } : { vue: a.dataset.vue }));
  $('b-chercher').addEventListener('click', () => chercher.ouvre());
}
const sombreSys = matchMedia('(prefers-color-scheme: dark)'), estSombre = () => (document.documentElement.dataset.theme || (sombreSys.matches ? 'sombre' : 'clair')) === 'sombre';

// Coffre fermé, l'historique public est plus court : un record n'y vaut que depuis le premier relevé, et il faut le dire.
function depuisQuand() { const T = m.jeux.flatMap((g) => [g.picsJour[0], g.heures[0], g.releves[0]]).filter(Boolean).map((p) => p[0]); return T.length ? 'depuis ' + f.quel(Math.max(Math.min(...T), 0)) : null; }
// ---------- les colonnes : ce qu'on compare. « ok » dit si le jeu est classé (assez de joueurs, chiffre connu)
function colonnes() {
  const q = m.total.quand || 'dernier jour', ref = m.ouvert && m.total.joueurs.length ? m.total.joueurs[m.total.joueurs.length - 1][0] : null, duJour = (g) => g.resume && g.resume.jourHier === ref, du = m.ouvert ? null : depuisQuand();
  const C = {
    enligne: { titre: 'En ligne', sous: 'maintenant', court: 'En ligne', phrase: 'Classés par joueurs en ligne', v: (g) => g.enligne, mot: MOTS.enligne, ok: (g) => g.enligne > 0 },
    evo: { titre: 'Évolution', sous: 'sur 24 h', phrase: 'Classés par évolution sur 24 h', v: (g) => g.delta, mot: 'Les joueurs en ligne comparés à hier à la même heure. S’il y avait moins de 5 joueurs hier, un pourcentage ne voudrait rien dire : il n’est pas affiché.' },
    courbe: {},
    record: { titre: 'Record', sous: du || 'à la fois', court: 'Record', phrase: 'Classés par record de joueurs à la fois' + (du ? ', ' + du : ''), v: (g) => (g.record.v > 0 ? g.record.v : null), mot: MOTS.record },
    joueurs: { titre: 'Par jour', sous: q, court: 'Par jour', phrase: `Joueurs différents par jour, ${q}`, v: (g) => (duJour(g) ? g.resume.joueursHier : null), mot: MOTS.joueurs },
    temps: { titre: 'Temps de jeu', sous: q, court: 'Temps', phrase: `Temps de jeu par joueur, ${q}`, v: (g) => (duJour(g) ? g.resume.temps : null), t: duree, mot: MOTS.temps + ' Sous 30 joueurs dans la journée, le jeu est hors classement : quelques personnes suffiraient à tout fausser.', ok: (g) => g.resume.joueursHier >= 30 },
    retour1: { titre: 'Retours', sous: 'le lendemain', court: 'Retours', phrase: 'Reviennent le lendemain, sur 7 jours', v: (g) => g.resume?.retour1, t: pct1, mot: MOTS.retour1 },
    robux7: { titre: 'Robux', sous: 'en 7 jours', court: 'Robux', phrase: 'Robux gagnés en 7 jours', v: (g) => g.resume?.robux7, mot: MOTS.robux, ok: (g) => g.resume.robux7 > 0 },
    pic24: { titre: 'Pic', sous: 'en 24 h', phrase: 'Classés par pic des 24 h', v: (g) => g.pic24, mot: MOTS.pic24, ok: (g) => g.pic24 > 0 },
    visites: { titre: 'Visites', sous: 'en tout', court: 'Visites', phrase: 'Visites depuis le début', v: (g) => g.visites, mot: MOTS.visites },
    aime: { titre: 'Pouces levés', sous: 'dès 20 votes', court: 'Pouces', phrase: 'Part de pouces levés, dès 20 votes', v: (g) => g.aime, t: (v) => f.pct(v), mot: MOTS.aime, ok: (g) => g.plus + g.moins >= 20 },
    favoris: { titre: 'Favoris', sous: 'en tout', court: 'Favoris', phrase: 'Mis en favori', v: (g) => g.favoris, mot: MOTS.favoris },
    maj: { titre: 'Mise à jour', sous: 'il y a', phrase: 'De la mise à jour la plus récente à la plus ancienne', v: (g) => (g.derniere ? g.derniere - Date.now() : null), t: (v) => age(Date.now() + v), mot: 'Le temps écoulé depuis la dernière version mise en ligne chez Roblox. Plus le trait est long, plus le jeu attend.' },
  };
  COLS = Object.fromEntries((m.ouvert ? ['enligne', 'evo', 'courbe', 'record', 'joueurs', 'temps', 'retour1', 'robux7', 'maj'] : ['enligne', 'evo', 'courbe', 'record', 'visites', 'aime', 'pic24', 'favoris', 'maj']).map((k) => [k, C[k]]));
  CHOIX = m.ouvert ? ['enligne', 'joueurs', 'temps', 'retour1', 'robux7'] : ['enligne', 'record', 'visites', 'aime', 'favoris'];
}
const courbeDe = (x, j) => (j === 28 ? x.picsJour.slice(-28) : m.courbe(x, j));

// ---------- le haut : total, repères, thème
function tete() {
  majTotal = rouleau($('total')); majMini = rouleau($('mini')); ecartTotal = h('span', { class: 'ecart', 'aria-hidden': 'true' }); $('total').append(ecartTotal);
  const b = $('theme'), peint = () => { const t = estSombre() ? 'Passer en clair' : 'Passer en sombre'; b.setAttribute('aria-label', t); b.title = t; requestAnimationFrame(() => document.querySelector('meta[name=theme-color]').setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--barre').trim())); };
  b.addEventListener('click', () => { const v = estSombre() ? 'clair' : 'sombre'; document.documentElement.dataset.theme = v; try { (v === 'sombre') === sombreSys.matches ? localStorage.removeItem('cwi-tableau-theme') : localStorage.setItem('cwi-tableau-theme', v); } catch {} peint(); });
  sombreSys.addEventListener('change', () => { try { if (!localStorage.getItem('cwi-tableau-theme')) delete document.documentElement.dataset.theme; } catch {} peint(); }); peint();
}
function reperes() {
  const t = m.total, d = t.delta;
  $('reperes').replaceChildren(h('p', { class: 'grand ' + sens(d) }, d == null ? '' : fleche(d), d == null ? '–' : f.delta(d)), h('p', { class: 'contre' }, t.hier == null ? 'Pas de relevé hier à cette heure' : `${f.n(t.hier)} hier à la même heure`), h('p', { class: 'petit' }, 'Pic des 24 h ', h('b', {}, f.n(t.pic24))));
}
function etatDirect() { const v = m.vivant(); $('etat').textContent = v ? 'En direct' : 'Relevé ' + f.ilya(m.maj); page.classList.toggle('pas-direct', !v); }
// Le trait sous le total se remplit jusqu'au prochain relevé (15 s), comme un chronomètre.
function chrono() { const c = $('chrono'); c.getAnimations().forEach((a) => a.cancel()); if (m.vivant() && !calme.matches) c.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 15000, fill: 'forwards' }); }

const hauteurGroupe = () => (large.matches ? Math.max(118, $('groupe').clientHeight - $('groupe').firstElementChild.offsetHeight - 16) : 190);
function periode() { bascule($('periode'), PERIODES, etat.jours, choisitJours); }
function choisitJours(j) { etat.jours = j; garde.met('jours', j); periode(); titres(); courbes(true); }
function courbes(neuf) {
  if (etat.vue !== 'classement') return; const j = etat.jours, P = courbeDe(m.total, j), hote = $('courbe-groupe'), ev = m.journal.filter((n) => n.t > Date.now() - j * J && (j === 1 || !n.auto)).map((n) => ({ t: n.t, nom: `${n.jeu.nom} : ${n.version || n.titre}` })), plus = { pas: j === 28 ? J : H, fin: j !== 28, evenements: ev };
  if (!gGroupe) gGroupe = graph(hote, { points: P, nom: 'Joueurs en ligne dans tout le groupe', unite: 'joueurs', hauteur: hauteurGroupe(), tableau: !large.matches, ...plus });
  else if (neuf || !hote.matches(':hover')) { if (neuf) gGroupe.neuf(); gGroupe.maj(P, plus); }
  for (const g of m.jeux) etincelle(LIGNES.get(g.id).courbe, courbeDe(g, j), j);
}

// ---------- Robux du groupe : les barres foncées sont les 7 jours du total
function robux() {
  const o = m.ouvert && origine(m, null, { lien: (g) => adresse({ jeu: g.id }) }); const b = banque(m); $('origine').hidden = !o && !b; $('origine').replaceChildren(...[b, o].filter(Boolean));
  const s = $('robux'); s.replaceChildren(); if (!m.ouvert) { s.append(h('p', { class: 'reserve' }, ctx.reserve())); return; }
  const t = m.total, auj = m.jeux.some((g) => g.prive?.robuxHeures.some((p) => p[0] >= new Date().setHours(0, 0, 0, 0))), q = t.robux.length ? f.quel(t.robux[t.robux.length - 1][0]) : null, hote = h('div', { class: 'g-robux' });
  s.append(h('div', { class: 'ligne-titre' }, h('h2', {}, aide('Robux gagnés', MOTS.robux, s))), h('p', { class: 'grand' }, f.n(t.robux7), h('small', {}, ' en 7 jours')), h('p', { class: 'contre' }, q ? `${f.n(t.robuxHier)} ${q}` : '', auj ? `, ${f.n(t.robuxAuj)} aujourd’hui` : ''), hote);
  graph(hote, { type: 'barres', points: t.robux.slice(-28), pas: J, nom: 'Robux gagnés par jour', unite: 'Robux', hauteur: large.matches ? Math.max(76, s.getBoundingClientRect().bottom - hote.getBoundingClientRect().top - 14) : 170, tableau: !large.matches });
}

// Sur téléphone, les notes, la courbe du groupe et les Robux passent sous le classement.
function place() { if (large.matches) { $('tete').prepend($('notes')); $('tete').append($('groupe'), $('robux')); } else $('suite').append($('notes'), $('groupe'), $('robux')); gGroupe = null; }

// ---------- les titres de colonnes (ordinateur) et la bande de choix (téléphone)
function titres() {
  const c = COLS[etat.tri], leg = h('div', { role: 'columnheader', class: 'legende' }); leg.append(aide(c.phrase, c.mot, leg));
  $('titres').replaceChildren(leg, ...Object.entries(COLS).map(([k, x]) => {
    if (k === 'courbe') return h('div', { role: 'columnheader', class: 'ti c-courbe' }, h('span', { class: 'nom-col' }, { 1: 'Dernières 24 h', 7: '7 derniers jours', 28: '4 dernières semaines' }[etat.jours]), h('small', {}, etat.jours === 28 ? 'le pic de chaque jour' : 'jusqu’à maintenant'));
    const la = k === etat.tri; return h('div', { role: 'columnheader', class: 'ti c-' + k + (la ? ' la' : ''), 'aria-sort': la ? (etat.inverse ? 'ascending' : 'descending') : null }, h('button', { type: 'button', onclick: () => trie(k), 'data-k': k }, h('span', { class: 'nom-col' }, x.titre, h('i', { class: 'tri' + (etat.inverse ? ' inverse' : ''), 'aria-hidden': 'true' })), h('small', {}, x.sous)));
  }));
  const ch = $('choix'); if (!ch.children.length) ch.append(...CHOIX.map((k) => h('button', { type: 'button', 'data-k': k, onclick: () => k !== etat.tri && trie(k) }, COLS[k].court)), h('span', { class: 'curseur', 'aria-hidden': 'true' }));
  for (const b of ch.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.k === etat.tri)); curseur();
}
function curseur() { const b = $('choix').querySelector('[aria-pressed=true]'), c = $('choix').querySelector('.curseur'); if (c) c.style.transform = b ? `translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth / 100})` : 'scaleX(0)'; }
function trie(k, force) {
  if (k === etat.tri && !force) etat.inverse = !etat.inverse; else { etat.tri = k; etat.inverse = false; } garde.met('tri', etat.tri);
  const foyer = document.activeElement?.dataset?.k; fermeBulle(); glisse(() => { titres(); classe(); }, { ordre: true }); if (foyer) $('titres').querySelector(`[data-k="${foyer}"]`)?.focus({ preventScroll: true });
}

// ---------- les lignes
function lignes() {
  const t = $('classement');
  for (const g of m.jeux) {
    const o = { g }, cel = (k, ...x) => (o[k] = h('div', { role: 'cell', class: 'cel c-' + k }, ...x));
    o.place = h('span', { class: 'rang' }); o.mouv = h('i', { class: 'mouv', 'aria-hidden': 'true' }); o.note = h('sup', { class: 'renvoi' }); o.lien = aller(h('a', { class: 'nom', 'aria-expanded': 'false' }, h('span', {}, g.nom)), () => ({ jeu: g.id }));
    o.lien.addEventListener('click', (e) => { if (!(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); e.stopImmediatePropagation(); touche(g.id); } }, { capture: true });
    o.nb = h('span', { class: 'nb', 'data-t': '' }); o.ecart = h('span', { class: 'ecart', 'aria-hidden': 'true' }); o.dit = rouleau(o.nb); o.courbe = h('div', { class: 'trace' }); o.trait = h('span', { class: 'trait', 'aria-hidden': 'true' }); o.age = h('span', { class: 'age' });
    o.ligne = h('div', { role: 'row', class: 'ligne' }, h('div', { role: 'cell', class: 'cel c-place' }, o.place, o.mouv), h('div', { role: 'rowheader', class: 'cel c-jeu' }, blason(g, true), h('span', { class: 'nom-l' }, o.lien, o.note)),
      cel('enligne', o.nb, h('span', { class: 'en-ligne' }, ' en ligne'), o.ecart), cel('evo'), h('div', { role: 'cell', class: 'cel c-courbe' }, o.courbe, h('span', { class: 'fermer', 'aria-hidden': 'true' }, 'Fermer')),
      ...Object.keys(COLS).filter((k) => !['enligne', 'evo', 'courbe'].includes(k)).map((k) => cel(k)), o.age, o.trait);
    o.art = h('article', { role: 'rowgroup', class: 'equipe', 'data-g': '' }, o.ligne); LIGNES.set(g.id, o); t.append(o.art);
  }
  t.append(h('p', { class: 'mode-emploi', 'data-g': '' }, 'Le trait épais sous chaque jeu mesure la colonne choisie. Touche une ligne pour l’ouvrir.'));
}
function valeur(o, k, g) {
  const c = COLS[k], v = c.v(g), ok = v != null && (!c.ok || c.ok(g)); o[k].classList.toggle('hors', !ok);
  o[k].replaceChildren(h('span', { class: 'v' }, v == null ? '–' : (c.t || f.n)(v)), k === 'maj' && g.version ? h('small', {}, g.version) : '');
}
function ages() { for (const g of m.jeux) { const o = LIGNES.get(g.id); o.age.textContent = g.derniere ? (g.version || 'maj') + (g.version ? ', ' : ' ') + f.ilya(g.derniere) : ''; o.age.title = 'Dernière mise à jour : ' + quandMaj(g); } }

// Range les jeux sur la colonne choisie. La hauteur dépend de la place, jamais du jeu : la page ne saute pas quand ça bouge.
function ordre() {
  const c = COLS[etat.tri], base = m.jeux.map((g) => ({ g, v: c.v(g), ok: c.v(g) != null && (!c.ok || c.ok(g)) })), L = base.filter((x) => x.ok).sort((a, b) => b.v - a.v), reste = base.filter((x) => !x.ok).sort((a, b) => (b.v ?? -1) - (a.v ?? -1));
  L.forEach((x, i) => { x.place = i && L[i - 1].v === x.v ? L[i - 1].place : i + 1; }); return { L: [...(etat.inverse ? [...L].reverse() : L), ...reste], max: Math.max(1e-9, ...L.map((x) => Math.abs(x.v))) };
}
function classe() {
  const { L, max } = ordre(), t = $('classement'), foyer = document.activeElement, emploi = t.querySelector('.mode-emploi'); page.dataset.tri = etat.tri;
  L.forEach(({ g, v, ok, place }, i) => {
    const o = LIGNES.get(g.id); o.art.dataset.r = i === 0 || g.id === etat.ouvert ? 1 : i < 3 ? 2 : 3; o.place.textContent = ok ? place : '–'; o.rang = place; o.art.classList.toggle('hors-jeu', !ok); o.art.classList.toggle('vide', !g.enligne);
    o.trait.style.transform = `scaleX(${ok ? Math.max(0.0015, Math.abs(v) / max) : 0})`; for (const k of Object.keys(COLS)) if (o[k] && k !== 'courbe') o[k].classList.toggle('choisi', k === etat.tri);
  });
  // on ne déplace que ce qui a changé de place, pour garder le focus et la lecture
  let avant = t.firstElementChild; for (const { g } of L) { const a = LIGNES.get(g.id).art; if (avant.nextElementSibling !== a) avant.after(a); avant = a; } if (t.lastElementChild !== emploi) t.append(emploi);
  if (foyer && foyer !== document.activeElement && t.contains(foyer)) foyer.focus({ preventScroll: true });
}
function evolution(o, g) { const d = g.delta; o.evo.className = 'cel c-evo ' + (sens(d) || 'inconnu') + (etat.tri === 'evo' ? ' choisi' : ''); o.evo.title = d == null ? '' : `contre ${f.n(g.hier)} hier à la même heure`; o.evo.replaceChildren(...(d == null ? [h('span', { class: 'v' }, '–')] : [fleche(d), h('span', { class: 'v' }, f.delta(d))])); }
function signale(e, d) { if (!d) return; e.textContent = (d > 0 ? '+' : '−') + f.n(Math.abs(d)); e.getAnimations().forEach((a) => a.cancel()); e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.04 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 13000 }); }

// ---------- à chaque relevé
function direct(premier) {
  // l'écart ne se montre qu'entre deux relevés qui se suivent : après un vieux relevé (arrivée, onglet endormi), « −120 » ferait croire à une chute soudaine
  const suivi = !premier && Date.now() - (etat.tDirect || 0) < 9e4; if (!premier) etat.tDirect = Date.now();
  const total = m.total.enligne; if (suivi) signale(ecartTotal, total - (etat.total ?? total)); etat.total = total; majTotal(total); majMini(total); reperes(); etatDirect(); if (!premier) chrono(); titrePage();
  for (const g of m.jeux) { const o = LIGNES.get(g.id); if (suivi && o.vu != null) signale(o.ecart, g.enligne - o.vu); o.vu = g.enligne; o.dit(g.enligne); evolution(o, g); for (const k of Object.keys(COLS)) if (!['enligne', 'evo', 'courbe'].includes(k)) valeur(o, k, g); } ages();
  const avant = [...$('classement').querySelectorAll('.equipe')], rangs = new Map([...LIGNES].map(([id, o]) => [id, o.rang])), futur = ordre().L.map((x) => LIGNES.get(x.g.id).art);
  if (premier || etat.vue !== 'classement' || futur.every((a, i) => a === avant[i])) classe(); else {
    const ouv = etat.ouvert && LIGNES.get(etat.ouvert).art; glisse(() => { const y = ouv && ouv.getBoundingClientRect().top; classe(); if (ouv) scrollBy(0, ouv.getBoundingClientRect().top - y); }, { ordre: true }); // le jeu ouvert reste sous les yeux
    for (const [id, o] of LIGNES) { const a = rangs.get(id), b = o.rang; if (a && b && a !== b) { o.mouv.className = 'mouv ' + (b < a ? 'monte' : 'descend'); o.mouv.getAnimations().forEach((x) => x.cancel()); o.mouv.animate([{ opacity: 0 }, { opacity: 1, offset: 0.03 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: 40000 }); } }
  }
  notes(); if (!premier) courbes(false); if (etat.ouvert) LIGNES.get(etat.ouvert).detail?.maj(); if (!premier && etat.vue === 'comparer') comparer.maj();
}

// ---------- « ce qui a bougé » : des renvois, comme au bas d'un horaire (a, b, c, d)
function notes() {
  const N = m.essentiel(5).filter((n) => n.jeu).slice(0, 4); if (N.length < 2) return dernieres(); const cleN = N.map((n) => n.texte).join('|'); if (cleN === etat.notes) return; etat.notes = cleN; for (const o of LIGNES.values()) o.note.textContent = '';
  $('liste-notes').replaceChildren(...N.map((n, i) => {
    const l = 'abcd'[i], s = n.ton === 'info' ? '' : n.ton === 'bien' ? 'hausse' : 'baisse'; if (n.jeu) LIGNES.get(n.jeu.id).note.textContent = l;
    return h('li', { class: s }, h('span', { class: 'lettre' }, l), h('p', {}, n.jeu ? aller(h('a', {}, n.jeu.nom), { jeu: n.jeu.id }) : h('b', {}, 'Tout le groupe'), s ? fleche(s === 'hausse' ? 0.5 : -0.5) : null, h('span', { class: 'texte' }, n.texte)));
  })); $('notes').hidden = !N.length; if (large.matches) for (const b = $('notes'), l = $('liste-notes'); l.children.length > 2 && b.scrollHeight > b.clientHeight + 1;) l.lastChild.remove(); // jamais de phrase coupée
}
// Pas encore assez d'histoire pour des phrases (coffre fermé, premiers jours) : les dernières mises à jour, elles, sont toujours connues.
function dernieres() {
  const L = m.jeux.filter((g) => g.derniere).sort((a, b) => b.derniere - a.derniere).slice(0, 5); $('t-notes').textContent = 'Dernières mises à jour'; $('notes').hidden = !L.length; $('notes').classList.add('dates');
  $('liste-notes').replaceChildren(...L.map((g) => h('li', {}, aller(h('a', {}, g.nom), { jeu: g.id }), h('span', { class: 'contre' }, quandMaj(g)))));
}
function pied() { $('pied').replaceChildren(h('p', {}, `Relevé de ${f.heure(m.maj)}, puis en direct toutes les 15 secondes.`, m.majPrive ? ` Robux et temps de jeu\u00a0: relevé de ${f.heure(m.majPrive)}.` : ''), h('p', { class: 'devise', lang: 'en' }, 'We chew gum and create worlds.'), h('a', { href: '../' + suite() }, 'Changer de design')); }

// ---------- ouvrir un jeu : la ligne se déplie sur place, l'adresse change, « Retour » referme
function touche(id) { if (etat.ouvert === id) ferme(); else va({ jeu: id }, !!etat.ouvert); }
function ferme() { if (history.state?.accueil) history.back(); else va({ vue: 'classement' }); }
function ouvre(id, anime) {
  const avant = etat.ouvert; if ((id || null) === (avant || null)) return;
  const change = () => {
    if (avant) replie(LIGNES.get(avant), anime); etat.ouvert = id || null; page.classList.toggle('a-ouvert', !!id); classe(); ages();
    if (id) { const o = LIGNES.get(id); o.art.classList.add('ouvert'); o.lien.setAttribute('aria-expanded', 'true'); o.detail = detail(m.jeu(id), anime); o.art.append(o.detail.el); o.detail.trace(); cadre(o.art); } else if (history.state?.y != null) scrollTo(0, history.state.y);
  };
  if (anime) glisse(change); else change();
}
function replie(o, anime) {
  o.art.classList.remove('ouvert'); o.lien.setAttribute('aria-expanded', 'false'); const el = o.detail?.el; o.detail = null; if (!el) return; if (!anime || calme.matches || document.hidden) return el.remove();
  el.classList.add('part'); el.setAttribute('aria-hidden', 'true'); const a = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); a.onfinish = a.oncancel = () => el.remove();
}
function cadre(art) { const r = art.getBoundingClientRect(), haut = large.matches ? $('marque').parentElement.offsetHeight : 0; if (r.height > innerHeight - haut || !large.matches) scrollBy(0, r.top - haut); else if (r.bottom > innerHeight) scrollBy(0, r.bottom - innerHeight); else if (r.top < haut) scrollBy(0, r.top - haut); }

// ---------- le jeu en grand
function detail(g, anime) {
  const r = g.resume, P = g.prive, G = [], el = h('div', { role: 'row', class: 'detail' + (anime ? ' entre' : '') }), boite = h('div', { role: 'cell', 'aria-colspan': 10, class: 'd-grille' }); el.append(boite);
  const bloc = (cl, titre, mot, ...x) => { const s = h('section', { class: 'b ' + cl }); s.append(h('h3', {}, mot ? aide(titre, mot, s) : titre), ...x.flat().filter(Boolean)); return s; };
  const courbe = (o) => { const e = h('div', { class: 'dessin' }); G.push(() => graph(e, { tableau: false, ...o })); return e; };
  const rang = (nom, val, part) => { const t = h('span', { class: 'jauge', 'aria-hidden': 'true' }); if (part != null) { const i = h('i'); i.style.transform = `scaleX(${Math.max(0, Math.min(1, part))})`; t.append(i); } return h('li', {}, h('span', {}, nom), h('b', {}, val), t); };

  // 1. dans la colonne jaune : tout ce qui se compte en joueurs à la fois
  const d1 = h('div', { class: 'd-direct' }), fait = (titre, mot) => { const v = h('b'), n = h('small'), e = h('div', { class: 'fait' }, h('h3', {}, aide(titre, mot, d1)), v, n); d1.append(e); return (a, b) => { v.textContent = a; n.textContent = b || ''; }; };
  const fHier = fait('Hier', 'Le nombre de joueurs en ligne hier à la même heure.'), fPic = fait('Pic 24 h', MOTS.pic24), fRec = fait('Record', MOTS.record);

  // 2. la grande courbe, avec un triangle à chaque mise à jour
  let gros = null; const hote = h('div', { class: 'dessin' }), bas = h('div', { 'aria-label': 'Durée de la courbe' }), plus = () => (etat.jours === 28 ? { pas: J, fin: false, nom: 'Pic de joueurs par jour' } : { pas: H, fin: true, nom: 'Joueurs en ligne' }), ev = () => ({ evenements: m.reperes(g, etat.jours) });
  bascule(bas, PERIODES, etat.jours, (j) => { choisitJours(j); gros.neuf().maj(courbeDe(g, j), { ...plus(), ...ev() }); });
  G.push(() => { gros = graph(hote, { points: courbeDe(g, etat.jours), unite: 'joueurs', hauteur: large.matches ? 200 : 210, ...plus(), ...ev() }); });
  const s0 = h('section', { class: 'b b-courbe' }); s0.append(h('div', { class: 'ligne-titre' }, h('h3', {}, aide('Joueurs en ligne', MOTS.enligne + ' Sur 4 semaines, chaque point est le pic du jour. Un triangle marque chaque mise à jour.', s0)), bas), hote);
  const d2 = h('div', { class: 'd-suite' }, s0);

  // 3. ses mises à jour, sous la courbe qu'elles ont peut-être fait bouger
  const sj = h('section', { class: 'b b-journal' }, h('div', { class: 'ligne-titre' }, h('h3', {}, 'Mises à jour'), g.derniere ? h('p', { class: 'contre' }, 'Dernière\u00a0: ' + quandMaj(g)) : ''));
  if (g.journal.length) { sj.append(listeNotes(ctx, g.journal, { max: 3, jeu: false })); if (g.journal.length > 1) sj.append(aller(h('a', { class: 'lien' }, 'Tout le journal du jeu'), { vue: 'journal', de: g.id })); } else sj.append(h('p', { class: 'rien' }, 'Aucune mise à jour relevée pour l’instant.'));

  // 4. les chiffres réservés
  if (P && r) {
    const hv = large.matches ? 128 : 150, peu = r.joueursHier != null && r.joueursHier < 30, q = r.quand || '', dj = r.joueursAvant >= 20 && r.joueursHier != null ? r.joueursHier / r.joueursAvant - 1 : null, partie = P.partie.length ? P.partie[P.partie.length - 1][1] : null;
    d2.append(
      bloc('b-joueurs', 'Joueurs par jour', MOTS.joueurs, h('p', { class: 'val' }, f.n(r.joueursHier), h('small', {}, ' ' + q)), h('p', { class: 'contre ' + sens(dj) }, dj == null ? (P.joueurs.length < 3 ? 'Pas encore de semaine à comparer.' : 'Trop peu de monde pour comparer à la semaine.') : [fleche(dj), h('b', {}, f.delta(dj)), ' face à la semaine d’avant']), courbe({ type: 'barres', points: P.joueurs.slice(-28), pas: J, nom: 'Joueurs par jour', unite: 'joueurs', hauteur: hv })),
      bloc('b-temps', 'Temps de jeu', MOTS.temps, h('p', { class: 'val' }, f.min(r.temps), h('small', {}, ' par joueur')), h('p', { class: 'contre' }, peu ? `Calculé sur ${f.n(r.joueursHier)} joueur${r.joueursHier > 1 ? 's' : ''} seulement (${q}).` : partie == null ? q : `${q}, une connexion dure ${f.min(partie)}`), courbe({ points: P.temps.slice(-28), pas: J, fin: false, nom: 'Temps de jeu par joueur', format: (v) => (v === 0 ? '0' : f.min(v)), hauteur: hv })),
      bloc('b-robux', 'Robux par jour', MOTS.robux, h('p', { class: 'val' }, f.n(r.robux7), h('small', {}, ' en 7 jours')), !P.robux.some((p) => p[1]) ? null : h('p', { class: 'contre' }, r.robuxHier == null ? '' : `${f.n(r.robuxHier)} ${q}`, r.payeurs ? `, ${f.n(r.payeurs)} acheteur${r.payeurs > 1 ? 's' : ''}` : ''), P.robux.some((p) => p[1]) ? courbe({ type: 'barres', points: P.robux.slice(-28), pas: J, nom: 'Robux par jour', unite: 'Robux', hauteur: hv }) : h('p', { class: 'rien' }, 'Rien n’a encore été vendu dans ce jeu.')),
      jours(P),
      r.pub7.vues || r.pub7.clics || r.pub7.depense ? bloc('b-pub', 'Pub, 7 derniers jours', `${MOTS.pubVues} ${MOTS.pubClics} ${MOTS.pubDepense}`, h('ul', { class: 'mesures' }, rang('Affichages', f.n(r.pub7.vues)), rang('Clics', f.n(r.pub7.clics)), rang('Dépense', f.dollar(r.pub7.depense)), r.pub7.clics >= 10 ? rang('Prix d’un clic', f.dollar(r.pub7.depense / r.pub7.clics, 3)) : null)) : '', sj);
  } else d2.append(sj, h('p', { class: 'reserve' }, m.ouvert ? 'Roblox ne donne pas encore de chiffres détaillés pour ce jeu.' : ctx.reserve()));

  // 5. la fiche publique
  const votes = g.plus + g.moins, d3 = h('div', { class: 'd-fiche' }), img = g.mini ? h('img', { src: g.mini, alt: '', width: 768, height: 432, class: 'vignette', loading: 'lazy' }) : null; if (img) img.addEventListener('error', () => img.remove());
  const pub = bloc('b-public', 'La page du jeu', `${MOTS.aime} ${MOTS.favoris} ${MOTS.visites}`), fPub = h('ul', { class: 'mesures' }), autre = m.jeux.find((x) => x !== g); pub.append(fPub);
  d3.append(...[img, h('div', { class: 'liens' }, h('a', { class: 'bouton', href: g.lien, target: '_blank', rel: 'noopener' }, 'Page du jeu'), h('a', { class: 'bouton', href: g.stats, target: '_blank', rel: 'noopener' }, 'Creator Hub'), aller(h('a', { class: 'bouton' }, 'Comparer'), { vue: 'comparer', ids: [g.id, autre.id] })), pub, ...(P && r ? [
    bloc('b-retours', 'Reviennent jouer', null, cent('Le lendemain', r.retour1, MOTS.retour1), cent('Une semaine après', r.retour7, MOTS.retour7)),
    ((o) => { if (o) o.classList.add('b', 'b-sources'); return o; })(origine(m, g, { titre: h('h3', {}, 'D’où ils viennent') })),
  ] : [])].filter(Boolean)); boite.append(d1, d2, d3);

  function maj(premier) {
    fHier(f.n(g.hier), 'même heure'); fPic(f.n(g.pic24), 'au plus haut'); fRec(g.record.v > 0 ? f.n(g.record.v) : '–', g.record.v > 0 && g.record.t ? (m.ouvert ? f.quel(g.record.t) : depuisQuand()) : '');
    fPub.replaceChildren(rang('Pouces levés', !votes ? '–' : votes < 20 ? `${f.n(g.plus)} sur ${f.n(votes)}` : `${f.pct(g.aime)} de ${f.n(votes)}`, votes >= 20 ? g.aime : null), rang('Favoris', f.n(g.favoris)), rang('Visites', f.n(g.visites))); if (!premier && gros && etat.jours !== 28 && !hote.matches(':hover')) gros.maj(courbeDe(g, etat.jours));
  }
  maj(true); return { el, maj: () => maj(false), trace: () => G.forEach((x) => x()) };
}
// Un seul tableau pour les trois graphiques du dessus : une ligne par jour.
function jours(P) {
  const T = [...new Set([...P.joueurs, ...P.temps, ...P.robux].map((p) => p[0]))].sort((a, b) => b - a).slice(0, 28); if (!T.length) return '';
  const v = (S, t) => S.find((p) => p[0] === t)?.[1] ?? null, d = h('details', { class: 'b b-jours' }, h('summary', {}, 'Voir ces chiffres jour par jour'));
  d.addEventListener('toggle', () => { if (d.open && d.children.length < 2) d.append(h('table', {}, h('thead', {}, h('tr', {}, ['Jour', 'Joueurs', 'Temps de jeu', 'Robux'].map((x) => h('th', { scope: 'col' }, x)))), h('tbody', {}, T.map((t) => h('tr', {}, h('th', { scope: 'row' }, f.jour(t + 12 * H)), h('td', {}, f.n(v(P.joueurs, t))), h('td', {}, duree(v(P.temps, t))), h('td', {}, f.n(v(P.robux, t)))))))); }); return d;
}
// Sur 100 nouveaux joueurs, combien reviennent : cent traits, ceux qui reviennent sont pleins.
function cent(titre, v, mot) {
  const e = h('div', { class: 'cent' }), s = svg('svg', { viewBox: '0 0 298 34', width: 298, height: 34, 'aria-hidden': 'true' }), t = h('p', {}); t.append(aide(titre, mot, e), h('b', {}, pct1(v))); e.append(t); if (v == null) { e.append(h('p', { class: 'rien' }, 'Pas encore assez de joueurs pour le dire.')); return e; }
  for (let i = 0; i < 100; i++) { const x = (i % 50) * 6, y = i < 50 ? 0 : 19, plein = Math.max(0, Math.min(1, v * 100 - i)); s.append(svg('rect', { x, y, width: 4, height: 15, class: 'un' })); if (plein > 0) s.append(svg('rect', { x, y: y + 15 * (1 - plein), width: 4, height: 15 * plein, class: 'plein' })); } e.append(s); return e;
}

demarre();
