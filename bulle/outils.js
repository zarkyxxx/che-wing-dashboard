// Petits outils partagés par les écrans du design « Bulle ».
import { f, cle } from '../commun/donnees.js';
import { MOTS } from '../commun/mots.js';
export const H = 36e5, J = 864e5, NB = '\u00a0', $ = (i) => document.getElementById(i);
export const h = (sel, a, ...k) => { const [t, ...c] = sel.split('.'), e = document.createElement(t || 'div'); if (c.length) e.className = c.join(' '); if (a != null && (a.nodeType || Array.isArray(a) || typeof a !== 'object')) { k.unshift(a); a = null; } for (const x in a) if (x === 'onclick') e.addEventListener('click', a[x]); else if (a[x] != null && a[x] !== false) e.setAttribute(x, a[x]); e.append(...k.flat(3).filter((x) => x != null && x !== false && x !== '')); return e; };
export const etat = { m: null, grand: true, va: null }; // va(adresse, élément touché) : posé par app.js
// adresses : la clé du groupe reste toujours dedans
export const adresse = (quoi, v) => { const p = [cle() && 'cle=' + cle(), quoi && (v ? quoi + '=' + v : quoi)].filter(Boolean).join('&'); return p ? '#' + p : '#'; };
export const lis = () => { const r = {}; for (const x of location.hash.slice(1).split('&')) { const [k, v] = x.split('='); r[k] = v ?? ''; } return r; };
export const lien = (sel, quoi, v, ...k) => { const a = h(sel, { href: adresse(quoi, v) }, ...k); a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); etat.va(adresse(quoi, v), a.querySelector('.rond')); }); return a; };
export function boule(g) { if (g.projet) return h('span.boule.projet', { 'aria-hidden': 'true' }, h('span.rond', h('span', g.nom.split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase()))); const i = h('img', { src: g.icone, alt: '', width: 512, height: 512, decoding: 'async' }); i.addEventListener('error', () => { i.src = `../img/ic_${g.id}.png`; }, { once: true }); return h('span.boule', h('span.rond', i)); }
// une durée ou une mesure à choisir : [[valeur, texte]…]
export function choix(L, val, fn, nom) { const g = h('div.choix', { role: 'group', 'aria-label': nom }); for (const [v, t] of L) g.append(h('button', { type: 'button', 'aria-pressed': String(v === val), onclick: (e) => { for (const b of g.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); fn(v); } }, t)); return g; }
export const DUREES = [[1, '24 h'], [7, '7 jours'], [28, '4 semaines']], DIRECT = 0.125, DUREES_D = [[DIRECT, 'Direct'], ...DUREES]; // (30/12) Direct : les 3 dernières heures, minute par minute
export const marge = () => parseFloat(getComputedStyle(document.querySelector('.feuille')).paddingLeft) || 20;
// textes venus du journal : espaces insécables devant : ; ! ? % et dans les guillemets
export const typo = (s) => String(s ?? '').replace(/(\p{L})'/gu, '$1’').replace(/« /g, '«' + NB).replace(/ (?=[»:;!?%])/g, NB);
export const phraseCoffre = (quoi = 'Les Robux et le temps de jeu sont réservés') => h('p.coffre', etat.m.mauvaiseCle ? 'Ce lien n’est plus bon. Demande le nouveau lien complet au groupe.' : quoi + ' au groupe' + NB + ': ouvre le lien complet.');
// « 2,1 fois plus qu’hier » ou « +27 % sur hier » : [gros, suite], null si rien à comparer
export function compare(n, hier) { if (hier == null || hier < 5) return null; const q = n / hier, d = Math.round((q - 1) * 100); return q >= 2 ? [q.toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' fois plus', 'qu’hier'] : d === 0 ? ['Pareil', 'qu’hier'] : [f.delta(q - 1), 'sur hier']; }
export const maj = (g, long) => (!g.derniere ? '' : g.version ? `${g.version}, ${long ? 'mis à jour ' : ''}${f.ilya(g.derniere)}` : `mis à jour ${f.ilya(g.derniere)}`);
export function quoi(texte, mot) { const p = h('span.explique', { hidden: '' }, MOTS[mot] || ''), b = h('button.quoi', { type: 'button', 'aria-expanded': 'false', onclick: () => { p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); } }, h('span', ...String(texte).split(/(avant-hier)/).map((x) => (x === 'avant-hier' ? h('span.uni', x) : x))), h('i', { 'aria-hidden': 'true' }, '?')); return [b, p]; }
export const chiffre = (v, texte, mot, sous) => h('div.fait', h('b', v), ...quoi(texte, mot), sous && h('small', sous));
export const somme = (L) => L.reduce((a, p) => a + p[1], 0), fin = (L) => L[L.length - 1];
export const simple = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const NS = 'http://www.w3.org/2000/svg', D = { gauche: 'M2.500 12L13 2.500V8.200H21.500V15.800H13V21.500Z', bien: 'M12 2.500L21.500 13H15.800V21.500H8.200V13H2.500Z', mal: 'M12 21.500L2.500 11H8.200V2.500H15.800V11H21.500Z', loupe: 'M10 2.500a7.500 7.500 0 1 0 4.300 13.650l4.700 4.700a1.950 1.950 0 0 0 2.760-2.760l-4.700-4.700A7.500 7.500 0 0 0 10 2.500zm0 3.400a4.100 4.100 0 1 1 0 8.200a4.100 4.100 0 0 1 0-8.200z' };
export function signe(k, nom) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'signe'); if (nom) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', nom); } else s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(NS, 'path'); p.setAttribute('d', D[k]); s.append(p); return s; }
