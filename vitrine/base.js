// Vitrine : les briques partagées par tous les écrans (création d'éléments, couleurs, cadrages, petites phrases, notes du journal).
import { compte } from '../commun/graph.js';
import { f, cle } from '../commun/donnees.js';
import { MOTS } from '../commun/mots.js';

export const NOIR = '#12100E', CRAIE = '#F2EBDD', H = 36e5, J = 864e5;
export const etat = { m: null, jours: 1 }; // jours : la période choisie (1, 7 ou 28), la même sur tous les écrans
export const calme = matchMedia('(prefers-reduced-motion: reduce)'), large = matchMedia('(min-width: 900px)');
export const $ = (s, p = document) => p.querySelector(s), borne = (a, v, b) => Math.min(b, Math.max(a, v)), somme = (L, k = (x) => x) => L.reduce((a, x) => a + k(x), 0);
// espaces insécables du français (avant % : ; ! ?, dans les guillemets) et « avant-hier » qui ne se coupe pas
export const T = (s) => String(s).replace(/\u202f/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/ ([»%:;!?])/g, '\u00a0$1').replace(/avant-hier/g, 'avant\u2011hier'), N = (v) => T(f.n(v)), pluriel = (n, un, des) => (n === 1 || n === 0 ? un : des);
export const simple = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// h('a.classe', { href, texte, onclick, '--c': … }, enfants…) : jamais d'innerHTML
export function h(q, props, ...enfants) {
  const [t, ...c] = q.split('.'), e = document.createElement(t || 'div'); if (c.length) e.className = c.join(' ');
  for (const k in props || {}) { const v = props[k]; if (k.startsWith('aria-') && v != null) { e.setAttribute(k, String(v)); continue; } if (v == null || v === false) continue; if (k === 'texte') e.textContent = v; else if (k.startsWith('--')) e.style.setProperty(k, v); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
  e.append(...enfants.flat(2).filter((x) => x != null && x !== false)); return e;
}
export const s = (t, a, p) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };

// ---------- adresses : la clé reste toujours devant
export const adresse = (x) => { const c = cle(), p = []; if (c) p.push('cle=' + c); if (x) p.push(x); return '#' + p.join('&'); };
export const lieu = () => Object.fromEntries(location.hash.slice(1).split('&').filter(Boolean).map((x) => { const i = x.indexOf('='); return i < 0 ? [x, ''] : [x.slice(0, i), decodeURIComponent(x.slice(i + 1))]; }));

// ---------- couleurs : encre noire ou craie, celle qui se lit le mieux sur l'aplat du jeu
const rvb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), lum = (c) => { const [r, v, b] = rvb(c).map((x) => x / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * v + 0.0722 * b; };
const ecart = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export const encre = (c) => (ecart(c, NOIR) >= ecart(c, CRAIE) ? NOIR : CRAIE), teinte = (g) => ({ '--c': g.couleur, '--e': encre(g.couleur) });
export const proches = (a, b) => Math.hypot(...rvb(a).map((x, i) => x - rvb(b)[i])) < 50;

// ---------- la trame : 14 rangs de points qui grossissent jusqu'à remplir
export function trame() { let d = ''; for (let i = 0; i < 14; i++) { const r = (0.5 + 5.9 * (i / 13) ** 0.9).toFixed(2), y = i * 6 + 4; for (const x of i % 2 ? [6] : [0, 12]) d += `<circle cx='${x}' cy='${y}' r='${r}'/>`; }
  document.documentElement.style.setProperty('--trame', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='12' height='84'>${d}</svg>`)}")`); }

// ---------- mesurer les chiffres (League Gothic) pour les poser au plus grand, alignés sur le bord du dessin
const pinceau = document.createElement('canvas').getContext('2d'), mesure = (t) => { pinceau.font = '100px "League Gothic"'; return pinceau.measureText(t); };
export const largeur = (t) => mesure(t).width / 100, bord = (t) => mesure(t).actualBoundingBoxLeft / 100, haut = () => mesure('0').actualBoundingBoxAscent / 100 || 0.73;
export const largeurTexte = (t, taille = 13, gras = 600) => { pinceau.font = `${gras} ${taille}px "Libre Franklin"`; return pinceau.measureText(t).width; };

// ---------- images. Où regarder dans chaque icône (x, y) ; « b » : part utile en hauteur quand le bas porte un bandeau ; « m » : le même repère dans la miniature
const CADRE = {
  10768375095: { x: 0.76, y: 0.35, m: [0.76, 0.4] }, 10778103631: { x: 0.44, y: 0.22, b: 0.865, m: [0.5, 0.5] }, 10782253660: { x: 0.5, y: 0.4, m: [0.5, 0.35] },
  10784080237: { x: 0.52, y: 0.5, m: [0.5, 0.55] }, 10791704627: { x: 0.44, y: 0.5, m: [0.66, 0.5] }, 10792023038: { x: 0.6, y: 0.35, m: [0.5, 0.5] },
  10792296584: { x: 0.56, y: 0.45, m: [0.42, 0.45] }, 10793393819: { x: 0.5, y: 0.62, m: [0.5, 0.5] }, 10796177441: { x: 0.47, y: 0.4, m: [0.5, 0.6] } };
export const cadre = (g) => ({ x: 0.5, y: 0.5, b: 1, m: [0.5, 0.5], ...CADRE[g.id] });
export const image = (src, g, props) => h('img', { src, alt: '', decoding: 'async', referrerpolicy: 'no-referrer', ...props, onerror: (e) => { const l = g ? `../img/ic_${g.id}.png` : '../img/groupe.png'; if (!e.target.dataset.secours) { e.target.dataset.secours = 1; e.target.src = l; } } });
export const icone = (g) => { const c = cadre(g), i = image(g.icone, g); Object.assign(i.style, { width: '100%', height: 100 / c.b + '%', objectFit: 'cover', objectPosition: c.x * 100 + '% ' + c.y * 100 + '%', top: 0, left: 0 }); return i; };

// ---------- petites phrases, seulement à partir de ce qu'on sait
export const heure = (t) => { const d = new Date(t); return `${d.getHours()}\u00a0h\u00a0${String(d.getMinutes()).padStart(2, '0')}`; };
export const fraicheur = () => (etat.m.vivant() ? 'en ce moment' : f.ilya(etat.m.maj));
export const tendance = (g) => (g.delta == null ? (g.hier == null ? '' : `${N(g.hier)} hier, même heure`) : Math.abs(g.delta) < 0.03 ? 'autant qu’hier, même heure' : `${f.delta(g.delta)} par rapport à hier, même heure`);
export function sommeil(g) { const p = [...g.picsJour].reverse().find((x) => x[1] > 0), r = g.resume; if (p) return `Dernière fois : ${N(p[1])} ${pluriel(p[1], 'joueur', 'joueurs')} ${f.quel(p[0])}`; if (r?.joueursHier) return `${N(r.joueursHier)} ${pluriel(r.joueursHier, 'joueur', 'joueurs')} ${r.quand}`; return 'Aucun joueur relevé ces derniers jours'; }
export const derniere = (g, court) => (g.derniere ? `${g.version ? g.version + ', ' : ''}${g.version ? 'mis à jour' : 'Mis à jour'} ${f.ilya(g.derniere)}` : court ? '' : 'Dernière mise à jour inconnue');
export const lignes = (e, a, ...L) => e.replaceChildren(h('b', { texte: T(a) }), ...L.filter(Boolean).flatMap((x) => [h('br'), T(x)]));
export const RESERVE = () => (etat.m.mauvaiseCle ? 'Ce lien n’est plus bon : demande le nouveau pour voir les Robux et le temps de jeu.' : 'Les Robux et le temps de jeu sont réservés au groupe : ouvre le lien complet.');

// ---------- 24 h, 7 jours, 4 semaines : toujours à droite, au-dessus de la courbe
export function periodes(change, choix = [1, 7, 28]) { const B = choix.map((j) => h('button', { type: 'button', texte: { 1: '24 h', 7: '7 jours', 28: '4 semaines' }[j], onclick: () => { etat.jours = j; peint(); change(j); } })), peint = () => B.forEach((b, i) => b.setAttribute('aria-pressed', choix[i] === (choix.includes(etat.jours) ? etat.jours : choix[0]))); peint(); return h('.choix', { role: 'group', 'aria-label': 'Période' }, B); }

// ---------- un chiffre, son nom, et son explication si on la demande
export function aide(k) { const p = h('p.mot', { texte: MOTS[k], hidden: true }), b = h('button.q', { type: 'button', 'aria-expanded': 'false', 'aria-label': 'Que veut dire ce chiffre ?', onclick: () => { p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden); } }, h('span', { texte: '?' })); return [b, p]; }
// le « ? » reste collé au dernier mot
export const etiquette = (nom, bouton) => h('p.et' + (bouton ? '.avec' : ''), { texte: T(nom) }, bouton);
export function chiffre(v, nom, k, cl = '', note) { const a = k ? aide(k) : []; return h('.chiffre' + (cl ? '.' + cl : ''), {}, h('b.nb', { texte: T(v) }), etiquette(nom, a[0]), note && h('p.note-bas', { texte: T(note) }), a[1]); }
// aucun chiffre ne sort de sa colonne : s'il est trop long, il rétrécit juste ce qu'il faut
export function ajuste(p) { const L = [...p.querySelectorAll('.nb')]; for (const e of L) if (!e.dataset.fixe) e.style.fontSize = ''; const M = L.map((e) => [e, e.clientWidth, e.scrollWidth, parseFloat(getComputedStyle(e).fontSize)]); for (const [e, c, w, t] of M) if (c && w > c + 1 && !e.dataset.fixe) e.style.fontSize = Math.floor((t * c) / w) + 'px'; }
export function titre(t, k) { const a = k ? aide(k) : []; return h('.tt', {}, h('h2', { texte: t }, a[0]), a[1]); }

// ---------- la frise des jeux : les images servent de boutons. Ce qui n'est pas choisi passe en gris.
export function frise(choisi, change, nom) { const e = h('.frise', { role: 'group', 'aria-label': nom }); const peint = () => { const L = choisi(); e.classList.toggle('tri', L.length > 0); [...e.children].forEach((b) => b.setAttribute('aria-pressed', L.includes(+b.dataset.id))); };
  for (const g of etat.m.jeux) e.append(h('button', { type: 'button', 'data-id': g.id, 'aria-label': g.nom, title: g.nom, '--c': g.couleur, onclick: () => { change(g.id); peint(); } }, icone(g))); peint(); e._peint = peint; return e; }

// ---------- le journal
export const TYPES = { nouveau: 'Nouveau', corrige: 'Corrigé', reglage: 'Réglage', image: 'Image', interne: 'Interne' };
export const PREUVE = 'L’effet compare les joueurs en ligne après la mise à jour aux mêmes heures la veille. Ce n’est pas une preuve : une pub ou un week-end compte aussi.';
export function jourLong(t) { const d = new Date(t).setHours(0, 0, 0, 0), a = new Date().setHours(0, 0, 0, 0), k = Math.round((a - d) / J), x = k === 0 ? 'aujourd’hui' : k === 1 ? 'hier' : new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); return x[0].toUpperCase() + x.slice(1); }
// une note : l'image du jeu, l'aplat avec la version, le titre ; les phrases et l'effet se déplient
export function note(n, { jeu = true, ouverte = false } = {}) {
  const g = n.jeu, quand = jeu ? heure(n.t) : `${jourLong(n.t).toLowerCase()} à ${heure(n.t)}`;
  const e = etat.m.effet(n), v = n.version || heure(n.t), meta = [jeu && g.nom, quand, n.qui && 'par ' + n.qui].filter(Boolean).join(', ');
  return h('details.note' + (jeu ? '' : '.seule'), { ...teinte(g), id: 'note-' + n.id, open: ouverte }, h('summary', {}, h('.n-img', {}, jeu && icone(g), h('b.n-v', { texte: v, '--k': Math.min(1, 2.2 / largeur(v)) })), h('.n-txt', {}, h('b.n-titre', { texte: T(n.titre) }), n.fait.length > 0 && h('p.n-apercu', { texte: T(n.fait[0]) }), h('span', {}, h('b', { texte: (TYPES[n.type] || 'Mise à jour') + (jeu ? '. ' : ', ') }), T(meta))), e && h('.n-eff', {}, h('b', { texte: T(Math.abs(e.delta) < 0.005 ? '=' : f.delta(e.delta)) }), h('span', { texte: 'de joueurs' })), h('i.n-plus', { 'aria-hidden': 'true' })),
    h('.n-fait', {}, n.fait.length ? h('ul', {}, n.fait.map((x) => h('li', { texte: T(x) }))) : h('p', { texte: 'Pas de détail pour cette mise à jour.' }), h('p.n-dit', { texte: T(effet(e, n)) })));
}
// les mises à jour sans note qui se suivent tiennent sur une ligne : l'image du jeu et l'heure
export const muettes = (L) => h('.muettes', {}, h('span', { texte: etat.m.ouvert ? 'En ligne, sans note' : 'Mises à jour en ligne' }), h('ul', {}, L.map((n) => h('li', { ...teinte(n.jeu), id: 'note-' + n.id, title: n.jeu.nom }, h('.n-img', {}, icone(n.jeu)), h('span.cache', { texte: n.jeu.nom }), `${n.version ? n.version + ', ' : ''}${heure(n.t)}`))));
function effet(e, n) { if (!e) return Date.now() - n.t < 7 * H ? 'Trop tôt pour voir un effet sur les joueurs.' : 'Pas assez de joueurs pour mesurer un effet.'; const d = Math.abs(e.delta) < 0.005 ? 'Autant de joueurs' : `${f.delta(e.delta)} de joueurs`; return `${d} sur les ${e.heures} h suivantes, comparé aux mêmes heures la veille (${N(e.avant)} puis ${N(e.apres)} en moyenne).`; }

// le premier chiffre s'affiche tel quel (jamais un faux petit nombre qui grimpe) ; ensuite, seul un vrai changement fait rouler le compteur
export function roule(e, v) { if (e._d) return compte(e, v, N); e._v = v; e._d = 1; e.textContent = N(v); }

// coffre fermé, l'historique public peut être tout neuf : pas de « pic » ni de « record » tirés d'un ou deux relevés
export const surs = (g) => ({ pic: etat.m.ouvert || g.heures.filter((p) => p[0] > Date.now() - 864e5).length >= 12, record: etat.m.ouvert || g.picsJour.length > 2 });
