// Petits outils partagés par tous les écrans : fabrication du HTML, adresses, périodes, notes du journal.
import { f, cle } from '../commun/donnees.js';
import { MOTS } from '../commun/mots.js';
import { lisible } from './iso.js';
export const $ = (s, p = document) => p.querySelector(s);
export function h(nom, attr = {}, ...enfants) { const [t, ...c] = nom.split('.'), e = document.createElement(t || 'div'); if (c.length) e.className = c.join(' '); for (const [k, v] of Object.entries(attr)) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...enfants.flat(3).filter((x) => x != null && x !== false)); return e; }
export const pose = (hote, ...x) => hote.append(...x.flat(3).filter((e) => e != null && e !== false));
export const calme = matchMedia('(prefers-reduced-motion: reduce)');
export const NB = '\u00a0', FIN = '\u202f';

// ---------- adresses : la clé du groupe reste toujours dans l'adresse
export const lien = (q = '') => '#' + [cle() && 'cle=' + cle(), q].filter(Boolean).join('&');
export function route() { const q = Object.fromEntries(location.hash.slice(1).split('&').filter(Boolean).map((p) => { const i = p.indexOf('='); return i < 0 ? [p, ''] : [p.slice(0, i), decodeURIComponent(p.slice(i + 1))]; })); return 'jeu' in q ? { page: 'jeu', id: q.jeu } : 'journal' in q ? { page: 'journal', id: q.journal } : 'comparer' in q ? { page: 'comparer', ids: q.comparer.split(',').filter(Boolean) } : { page: 'accueil' }; }

// ---------- la période, la même partout
let per = 1; try { per = +sessionStorage.getItem('cwi-periode') || 1; } catch {} const suivent = new Set();
export const periode = () => per; export const surPeriode = (fn) => { suivent.add(fn); return () => suivent.delete(fn); };
export const PERIODES = [[1, '24' + NB + 'h', 'les dernières 24' + NB + 'heures'], [7, '7' + NB + 'jours', 'les 7 derniers jours'], [28, '4' + NB + 'semaines', 'les 4 dernières semaines']];
export function choix(nom, L, actuel, fait) { const g = h('div.choix', { role: 'group', 'aria-label': nom }, L.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === actuel), 'data-v': String(v), onclick: () => { g.regle(v); fait(v); } }, t))); g.regle = (v) => g.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))); return g; }
export function choixPeriode() { const c = choix('Période', PERIODES, per, (v) => { per = v; try { sessionStorage.setItem('cwi-periode', v); } catch {} for (const fn of suivent) fn(v); }); surPeriode((v) => c.regle(v)); return c; }
// les points « joueurs en ligne » d'un jeu ou du groupe, pour la période choisie
export const points = (m, x, p = per) => (p === 28 ? { points: x.picsJour.slice(-28), pas: 864e5, type: 'aire' } : { points: m.courbe(x, p), pas: 36e5, type: 'aire' });

// ---------- textes
export const pl = (n, un, des) => (n > 1 ? des : un);
export function tendance(g) { if (g.delta != null) return { s: g.delta > 0.005 ? 1 : g.delta < -0.005 ? -1 : 0, t: Math.abs(g.delta) < 0.005 ? 'comme hier' : f.delta(g.delta) + ' sur hier' }; return { s: 0, t: suivi24(g) ? 'pic 24' + NB + 'h' + NB + ': ' + f.n(g.pic24) : 'hier' + NB + ': –' }; }
// a-t-on assez de relevés pour parler des dernières 24 heures ? (sinon on ne prétend rien)
export const suivi24 = (g) => g.heures.filter((p) => p[0] > Date.now() - 864e5).length >= 12;
export function maj(g) { return g.derniere ? (g.version ? g.version + ', ' : 'Màj ') + f.ilya(g.derniere) : 'Jamais mis à jour'; }
export const TYPES = { nouveau: ['Nouveau', '#FF9AC6'], corrige: ['Corrigé', '#86DDB6'], reglage: ['Réglage', '#FFD257'], image: ['Image', '#9AD8F2'], interne: ['Interne', '#CBD2D4'] };
export const etiquette = (t) => TYPES[t] && h('span.type', { style: '--t:' + TYPES[t][1] }, TYPES[t][0]);
export function effetTexte(e) { if (!e) return null; const p = Math.round(e.delta * 100); return (p === 0 ? 'Autant de joueurs' : `${f.delta(e.delta)} de joueurs`) + ` sur les ${e.heures}${NB}h suivantes, comparé aux mêmes heures la veille`; }

// ---------- un chiffre et son explication, dépliée au toucher
let num = 0;
export function chiffre(mot, valeur, { k, note, gros, unite } = {}) { const id = 'mot' + ++num, v = h('b.chiffre__v', {}, valeur, unite ? h('small', {}, ' ' + unite) : null), p = k && h('p.chiffre__mot', { id, hidden: true }, MOTS[k]); const e = h('div.chiffre' + (gros ? '.chiffre--gros' : ''), {}, h('div.chiffre__nom', {}, h('span', {}, mot), k && quoi(p, mot)), v, note && h('span.chiffre__note', {}, note), p); e.v = v; return e; }
export function quoi(p, mot) { return h('button.quoi', { type: 'button', 'aria-expanded': 'false', 'aria-controls': p.id, 'aria-label': 'C’est quoi : ' + mot, onclick: (e) => { const b = e.currentTarget, o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(o)); p.hidden = !o; } }, '?'); }
export const fondActuel = () => getComputedStyle(document.documentElement).getPropertyValue('--brique').trim() || '#FFFFFF';
export const trait = (g) => lisible(g.couleur, fondActuel(), 3.2);
export const image = (g, c = '') => { const i = h('img' + c, { src: g.icone || `../img/ic_${g.id}.png`, alt: '', decoding: 'async', width: '64', height: '64' }); i.onerror = () => { i.onerror = null; i.src = `../img/ic_${g.id}.png`; }; return i; };

// ---------- une note de mise à jour (journal complet et fiche d'un jeu)
// espaces insécables devant la ponctuation double et dans les guillemets
export const fr = (s) => String(s).replace(/ ([:;?!»])/g, NB + '$1').replace(/« /g, '«' + NB);
export function note(m, n, { jeu = true, ouvert = false } = {}) {
  const quand = h('time.note__h', { datetime: new Date(n.t).toISOString() }, f.heure(n.t));
  if (n.auto) return h('div.note.note--auto', {}, quand, jeu ? image(n.jeu) : null, h('span.note__t', {}, jeu ? h('a', { href: lien('jeu=' + n.jeu.id) }, n.jeu.nom) : null, jeu ? ' ' : null, n.version ? h('span.note__v', {}, n.version + ' ') : null, h('span.note__sans', {}, n.titre + ', sans note')));
  const ef = m.effet(n), det = h('details.note', { open: ouvert }, h('summary', {}, quand, jeu ? image(n.jeu) : null, h('span.note__t', {}, h('strong', {}, fr(n.titre)), h('span.note__s', {}, jeu ? n.jeu.nom : null, jeu && n.version ? ' ' : null, n.version ? h('span.note__v', {}, n.version) : null), etiquette(n.type))),
    h('div.note__corps', {}, n.fait.length ? h('ul', {}, n.fait.map((x) => h('li', {}, fr(x)))) : null, ef ? h('p.note__effet', { 'data-s': String(Math.sign(Math.round(ef.delta * 100))) }, h('b', {}, effetTexte(ef)), ` (${f.n(ef.avant)} → ${f.n(ef.apres)} en moyenne).`) : null, h('p.note__qui', {}, n.qui ? `Noté par ${n.qui}. ` : null, jeu ? h('a', { href: lien('jeu=' + n.jeu.id) }, 'Voir le plateau') : null)));
  return det;
}
export const jourLong = (t) => { const d = new Date(t), a = new Date(); const e = Math.round((new Date(a).setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); const s = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); return e === 0 ? 'Aujourd’hui' : e === 1 ? 'Hier' : s[0].toUpperCase() + s.slice(1); };
export function parJours(L) { const J = new Map(); for (const n of L) { const k = new Date(n.t).setHours(0, 0, 0, 0); (J.get(k) || J.set(k, []).get(k)).push(n); } return [...J]; }
export const PAS_PREUVE = 'Ce n’est pas une preuve : une pub ou un week-end peut faire bouger autant qu’une version.';
