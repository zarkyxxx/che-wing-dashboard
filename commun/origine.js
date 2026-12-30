// (30/12, demande de l'utilisateur : « voir d'où viennent les joueurs, de l'organique ou autre ») Le bloc « D'où viennent les joueurs », le même dans les quatre designs.
// origine(m, jeu ou null pour le groupe, { lien: (g) => adresse, titre: élément }) -> <section> ou null si on ne sait rien. Couleurs : --or-orga --or-pub --or-fond --or-doux --or-ligne (style.css du design).
import { f } from './donnees.js';
const NB = '\u00a0', pct = (v) => (v > 0 && v < 0.01 ? 'moins de 1' : v > 0.99 && v < 1 ? 'plus de 99' : Math.round(v * 100)) + NB + '%';
const DIT = { 'Accueil Roblox': 'Roblox montre le jeu tout seul', Amis: 'en rejoignant un ami', 'Reviennent jouer': 'connaissaient déjà le jeu', Recherche: 'ont cherché le jeu', Pub: 'ont cliqué sur une pub payée', 'Autres jeux': 'envoyés par un autre jeu', Classements: 'depuis les classements', 'Sélections Roblox': 'mis en avant par Roblox', Autre: 'Roblox ne précise pas' };
export const h = (sel, a, ...k) => { const [t, ...c] = sel.split('.'), e = document.createElement(t); if (c.length) e.className = c.join(' '); for (const [x, v] of Object.entries(a || {})) if (v != null) x === 'style' ? (e.style.cssText = v) : e.setAttribute(x, v); e.append(...k.flat().filter((x) => x != null && x !== false)); return e; };
const partage = (o) => h('div.or-barre', { 'aria-hidden': 'true' }, o.orga ? h('i.or-o', { style: `flex-grow:${o.orga}` }) : null, o.pub ? h('i.or-p', { style: `flex-grow:${o.pub}` }) : null);

function jours(o) { // une colonne par jour : organique en bas, pub au-dessus ; la ligne du dessous lit le jour touché
  const S = o.serie.slice(-14), max = Math.max(1, ...S.map((x) => x[1] + x[2])), lu = h('p.or-lu', { 'aria-live': 'polite' }), C = [];
  const lis = (i) => { const [t, a, b] = S[i]; C.forEach((c, k) => c.setAttribute('aria-pressed', String(k === i))); lu.replaceChildren(h('b', {}, f.jourCourt(t)), ` : ${f.n(a)} organique${a > 1 ? 's' : ''}, ${f.n(b)} par la pub`); };
  S.forEach(([t, a, b], i) => { const c = h('button.or-j', { type: 'button', 'aria-label': `${f.jourCourt(t)} : ${f.n(a)} organiques, ${f.n(b)} par la pub` }, b ? h('i.or-p', { style: `height:${((b / max) * 100).toFixed(2)}%` }) : null, a ? h('i.or-o', { style: `height:${((a / max) * 100).toFixed(2)}%` }) : null); c.addEventListener('click', () => lis(i)); c.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') lis(i); }); c.addEventListener('focus', () => lis(i)); C.push(c); });
  lis(S.length - 1); return h('div.or-jours', {}, h('h3', {}, 'Jour par jour'), h('div.or-cols', { role: 'group', 'aria-label': 'Arrivées jour par jour' }, C), lu); }

// (31/12, « pourquoi y'a pas écrit organique page d'accueil ») ce que l'accueil de Roblox montre tout seul, avec quelques heures de retard au lieu de deux jours
const taux = (v) => (v == null ? '–' : (v * 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + NB + '%'), H1 = 36e5, hh = (t) => new Date(t).getHours() + NB + 'h';
export function accueil(m, g) {
  const a = m.accueil?.(g); if (!a) return null; const b = h('div.or-accueil', {}, h('h3', {}, 'Sur l’accueil de Roblox', h('small', {}, 'gratuit, organique')));
  if (!a.jour.vues) { b.append(h('p.or-note', {}, `Roblox ne montre pas encore ${g ? 'ce jeu' : 'vos jeux'} sur son accueil (vérifié jusqu’à ${hh(a.fin)}).`)); return b; }
  const max = Math.max(...a.h.map((x) => x[1])), lu = h('p.or-lu', { 'aria-live': 'polite' }), C = [];
  const lis = (i) => { const [t, v, p] = a.h[i]; C.forEach((c, k) => c.setAttribute('aria-pressed', String(k === i))); lu.replaceChildren(h('b', {}, `${hh(t)} à ${hh(t + H1)}`), v ? ` : montré ${f.n(v)} fois, ${f.n(p)} vraie${p > 1 ? 's' : ''} partie${p > 1 ? 's' : ''} (${taux(p / v)})` : ' : pas montré'); };
  a.h.forEach(([t, v], i) => { const c = h('button.or-j', { type: 'button', 'aria-label': `${hh(t)} : montré ${f.n(v)} fois` }, h('i.or-o', { style: `height:${((v / max) * 100).toFixed(2)}%` })); c.addEventListener('click', () => lis(i)); c.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') lis(i); }); c.addEventListener('focus', () => lis(i)); C.push(c); });
  lis(a.h.length - 1);
  b.append(h('div.or-trois', {}, [[f.n(a.jour.vues), 'fois montré'], [f.n(a.jour.parties), 'vraies parties'], [taux(a.jour.taux), 'jouent ensuite']].map(([v, d]) => h('p', {}, h('b', {}, v), h('span', {}, d)))),
    h('div.or-cols', { role: 'group', 'aria-label': 'Heure par heure' }, C), lu, h('p.or-note', {}, `Sur 24 heures, jusqu’à ${hh(a.fin)}. Roblox donne ces chiffres avec quelques heures de retard.`));
  return b; }

export function origine(m, g, { lien, titre, sansJours } = {}) {
  const o = m.origine(g); if (!o || !o.total) return null;
  const s = h('section.origine', {}, titre || h('h2', {}, 'D’où viennent les joueurs'));
  const ac = accueil(m, g); if (ac) s.append(ac, h('h3.or-sous', {}, 'Toutes les arrivées'));
  s.append(h('div.or-duo', {}, h('p.or-a', {}, h('b', {}, pct(o.part)), h('span', {}, 'organique')), h('p.or-b', {}, h('b', {}, pct(1 - o.part)), h('span', {}, 'pub'))), partage(o),
    h('p.or-note', {}, `Sur ${o.jours} jour${o.jours > 1 ? 's' : ''}, jusqu’au ${f.jourCourt(o.fin).replace(/\.$/, '')}. Organique${NB}: venus sans pub payée. Roblox donne ces chiffres avec un ou deux jours de retard.${g && o.total < 20 ? ` Seulement ${f.n(o.total)} arrivée${o.total > 1 ? 's' : ''} : trop peu pour conclure.` : ''}`));
  const D = h('div.or-detail'); s.append(D); const mx = Math.max(...o.L.map((x) => x.part));
  if (g) D.append(h('ul.or-liste', {}, o.L.map((x) => h('li' + (x.pub ? '.pub' : ''), {}, h('span.or-nom', {}, h('b', {}, x.nom), h('small', {}, DIT[x.nom] || '')), h('span.or-v', {}, pct(x.part)), h('i.or-piste', { 'aria-hidden': 'true' }, h('i', { style: `width:${Math.max(1, (x.part / mx) * 100).toFixed(1)}%` }))))));
  else { const L = m.jeux.map((x) => [x, m.origine(x)]).filter((x) => x[1] && x[1].total >= 20).sort((a, b) => b[1].total - a[1].total); // moins de 20 arrivées : un pourcentage ne voudrait rien dire
    D.append(h('ul.or-jeux', {}, L.map(([x, y]) => h('li', {}, h('a', { href: lien ? lien(x) : '#' }, h('img', { src: x.icone, alt: '', width: 40, height: 40, loading: 'lazy' }), h('span.or-nom', {}, h('b', {}, x.nom), h('small', {}, `${f.n(y.total)} arrivées, surtout ${y.L[0].nom === 'Pub' ? 'la pub' : y.L[0].nom === 'Amis' ? 'les amis' : y.L[0].nom === 'Accueil Roblox' ? 'l’accueil Roblox' : y.L[0].nom === 'Reviennent jouer' ? 'des habitués' : y.L[0].nom.toLowerCase()}`)), h('span.or-v', {}, pct(y.part), h('small', {}, ' organique')), partage(y))))) ); }
  if (o.serie.length > 1 && !sansJours) D.append(jours(o)); return s; }
