// Petits outils partagés par les écrans du design « Classement ».
import { f } from '../commun/donnees.js';
export const $ = (id) => document.getElementById(id), H = 36e5, J = 864e5, NB = '\u00a0';
export const calme = matchMedia('(prefers-reduced-motion: reduce)'), large = matchMedia('(min-width: 1220px)');

export function h(nom, attrs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...enfants.flat().filter((x) => x != null && x !== false && x !== ''));
  return e;
}
const NS = 'http://www.w3.org/2000/svg';
export const svg = (nom, attrs, ...enfants) => { const e = document.createElementNS(NS, nom); for (const k in attrs) e.setAttribute(k, attrs[k]); e.append(...enfants); return e; };
export const garde = { lit: (k) => { try { return sessionStorage.getItem('cwi-tab-' + k); } catch { return null; } }, met: (k, v) => { try { v == null ? sessionStorage.removeItem('cwi-tab-' + k) : sessionStorage.setItem('cwi-tab-' + k, v); } catch {} } };
export const simple = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// La flèche s'incline avec l'ampleur : à plat = stable, à la verticale = doublé (ou tombé à zéro).
export function fleche(d) {
  const s = h('span', { class: 'fl', 'aria-hidden': 'true' }); s.append(svg('svg', { viewBox: '0 0 16 16', width: 16, height: 16 }, svg('path', { d: 'M1.5 6.6H8V2.4L15 8l-7 5.6V9.4H1.5z', fill: 'currentColor' })));
  s.firstChild.style.transform = `rotate(${Math.round(-90 * Math.max(-1, Math.min(1, d)))}deg)`; return s;
}
export const sens = (d) => (d == null ? '' : d >= 0.02 ? 'hausse' : d <= -0.02 ? 'baisse' : 'stable');

// ---------- mises en forme : toujours la même forme, pour que les valeurs s'alignent d'une ligne à l'autre
export const duree = (v) => { if (v == null) return '–'; const s = Math.round(v * 60); return `${Math.floor(s / 60)}${NB}min${NB}${String(s % 60).padStart(2, '0')}`; };
export const pct1 = (v) => (v == null ? '–' : (v * 100).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + NB + '%');
// Les notes sont tapées au clavier : apostrophes courbes et espaces insécables à l'affichage.
export const typo = (s) => String(s ?? '').replace(/'/g, '’').replace(/ ([:;!?»%$€])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (s|h|min|j|px|ms|Robux|joueurs?|jours?|%)(?=[\s.,;)]|$)/g, '$1\u00a0$2');
export const age = (t) => (t ? f.ilya(t).replace('il y a ', '').replace(' ', NB) : '–'); // « 2 h » (le titre de la colonne dit déjà « il y a »)
export const quandMaj = (g) => (g.derniere ? (g.version ? g.version + ', ' : '') + f.ilya(g.derniere) : 'mise à jour inconnue');

// ---------- le compteur à rouleaux : chaque chiffre glisse vers le suivant, comme un tableau d'affichage
export function rouleau(hote) {
  const lu = h('span', { class: 'lu' }), vu = h('span', { class: 'rl', 'aria-hidden': 'true' }), C = []; // C[0] = les unités
  let texte = null; hote.replaceChildren(vu, lu);
  return (v) => {
    const s = f.n(v); if (s === texte) return; texte = s; lu.textContent = s; hote.dataset.chiffres = s.replace(/\D/g, '').length || 1;
    const L = [...s].reverse(); while (C.length > L.length) C.pop().remove();
    L.forEach((c, i) => {
      const chiffre = c >= '0' && c <= '9';
      if (!C[i] || (C[i].className === 'c') !== chiffre) {
        const n = chiffre ? h('span', { class: 'c' }, h('span', {}, '0\n1\n2\n3\n4\n5\n6\n7\n8\n9')) : h('span', { class: 's' }, c);
        if (C[i]) C[i].replaceWith(n); else vu.prepend(n); C[i] = n; if (chiffre) n.offsetWidth;
      }
      if (chiffre) { C[i].firstChild.style.transitionDelay = i * 45 + 'ms'; C[i].firstChild.style.transform = `translateY(${-c}em)`; } else C[i].textContent = c;
    });
  };
}

// ---------- mini-courbe : toutes sur la même fenêtre de temps, donc comparables verticalement
export function etincelle(hote, P, jours) {
  const t1 = Date.now(), t0 = t1 - jours * J, trou = jours === 28 ? 1.6 * J : 3.2 * H, L = P.filter((p) => p[1] != null && p[0] >= t0 - H), max = Math.max(10, ...L.map((p) => p[1]));
  if (!L.length) { hote.replaceChildren(); return; }
  const x = (t) => Math.max(0, ((t - t0) / (t1 - t0)) * 100), y = (v) => 100 - (v / max) * 100;
  let d = ''; L.forEach((p, i) => { d += (i && p[0] - L[i - 1][0] < trou ? 'L' : 'M') + x(p[0]).toFixed(2) + ' ' + y(p[1]).toFixed(1); });
  const fin = L[L.length - 1], pt = h('i', { class: 'pt' }); pt.style.top = y(fin[1]) + '%'; pt.style.left = x(fin[0]) + '%';
  const s = svg('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' }); if (L.length < 3) s.append(svg('path', { d: 'M0 100H100', class: 'inconnu', 'vector-effect': 'non-scaling-stroke' })); // pas encore d'historique : un pointillé
  s.append(svg('path', { d, 'vector-effect': 'non-scaling-stroke' })); hote.replaceChildren(s, pt);
}

// ---------- explications : un « ? » discret, une bulle à la demande
let bulle = null;
export function fermeBulle() { if (!bulle) return false; bulle.b.setAttribute('aria-expanded', 'false'); bulle.p.remove(); bulle = null; return true; }
export function aide(titre, mot, hote) {
  const b = h('button', { type: 'button', class: 'q', 'aria-expanded': 'false' }, h('span', {}, titre), h('i', { 'aria-hidden': 'true' }, '?'), h('span', { class: 'lu' }, ', explication'));
  b.addEventListener('click', (e) => { e.stopPropagation(); const deja = bulle?.b === b; fermeBulle(); if (deja) return; const p = h('p', { class: 'bulle', role: 'status' }, mot); (hote || b.parentElement).append(p); bulle = { b, p }; b.setAttribute('aria-expanded', 'true'); });
  return b;
}
document.addEventListener('click', (e) => { if (bulle && !bulle.p.contains(e.target)) fermeBulle(); });

// ---------- choix à un seul trait (périodes, mesures, types) : options = [[valeur, texte, inactif?]…]
export function bascule(hote, options, valeur, change) {
  hote.classList.add('bascule'); hote.setAttribute('role', 'group');
  hote.replaceChildren(...options.map(([v, s, off]) => h('button', { type: 'button', 'aria-pressed': String(v === valeur), disabled: off, onclick: (e) => { for (const b of hote.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); change(v); } }, s)));
  return hote;
}
export const PERIODES = [[1, '24 h'], [7, '7 jours'], [28, '4 semaines']];

// ---------- glisser : on note où sont les blocs, on change la page, puis chacun rejoint sa place (transform seulement)
export function glisse(change, { ordre = false } = {}) {
  if (calme.matches || document.hidden) return change();
  const vis = (e) => e.getClientRects().length > 0, B = [...document.querySelectorAll('[data-g]')].filter(vis), T = [...document.querySelectorAll('[data-t]')].filter(vis), ou = new Map(B.map((e) => [e, e.getBoundingClientRect().top])), taille = new Map(T.map((e) => [e, e.getBoundingClientRect().height]));
  change();
  for (const e of [...B, ...T]) for (const a of e.getAnimations()) if (a.id === 'glisse') a.cancel();
  const borne = innerHeight * 0.9, vers = new Map(B.map((e) => [e, e.getBoundingClientRect().top])), hs = new Map(T.map((e) => [e, e.getBoundingClientRect().height])), reg = { duration: 580, easing: 'cubic-bezier(.22,.8,.2,1)', id: 'glisse' };
  for (const e of B) {
    if (!e.isConnected) continue; const d = Math.max(-borne, Math.min(borne, ou.get(e) - vers.get(e))); if (Math.abs(d) < 0.5) continue;
    if (ordre && e.classList.contains('equipe')) e.style.zIndex = d > 0 ? 3 : 2; // celui qui monte passe devant
    const a = e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], reg); a.id = 'glisse'; a.onfinish = a.oncancel = () => { e.style.zIndex = ''; };
  }
  for (const e of T) { const k = taille.get(e) / hs.get(e); if (!isFinite(k) || !k || Math.abs(k - 1) < 0.03) continue; const a = e.animate([{ transform: `scale(${k})` }, { transform: 'none' }], reg); a.id = 'glisse'; }
}
export const blason = (g, t = false) => h('span', { class: 'blason', 'data-t': t ? '' : null }, h('img', { src: g.icone, alt: '', width: 64, height: 64, decoding: 'async' }));
