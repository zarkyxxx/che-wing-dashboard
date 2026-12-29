// Vitrine : les trois dessins maison. pile (tout le groupe), silhouette (un jeu, à l'encre), superpose (comparer).
import { f } from '../commun/donnees.js';
import { joli } from '../commun/graph.js';
import { H, J, N, T, borne, calme, etat, h, largeurTexte, proches, s, somme } from './base.js';

const heureDe = (t) => new Date(t).getHours();
// repères du temps sous une courbe : [instant, texte]
function temps(t0, t1, jours, L) { const R = []; if (jours === 1) { for (let t = Math.ceil(t0 / H) * H; t <= t1; t += H) if (heureDe(t) % 6 === 0) R.push([t, heureDe(t) + ' h']); } else if (jours === 7) { const d = new Date(t0); d.setHours(24, 0, 0, 0); for (; d <= t1; d.setDate(d.getDate() + 1)) R.push([+d, d.toLocaleDateString('fr-FR', { weekday: 'short' })]); } else { const p = Math.max(1, Math.ceil((t1 - t0) / J / (L < 420 ? 4 : 6))); for (let t = t0; t <= t1; t += p * J) R.push([t, f.jourCourt(t + 12 * H)]); } return R; }
function axe(svg, R, x, L, y) { let fin = -99; for (const [t, n] of R) { const X = x(t), w = largeurTexte(n, 13, 400), debut = X - w / 2 < 0 ? 0 : X - w / 2; if (debut < fin + 12 || debut + w > L) continue; const e = s('text', { x: debut, y }, svg); e.textContent = n; fin = debut + w; } }
// le survol, le toucher et les flèches du clavier, communs aux deux grands dessins
function survol(svg, G, montre, cache) { let ix = -1; const va = (i) => { const g = G(); if (g) montre((ix = borne(0, i, g.pts.length - 1))); }, vise = (e) => { const g = G(); if (!g) return; const X = e.clientX - svg.getBoundingClientRect().left; let b = 0; g.pts.forEach((t, i) => { if (Math.abs(g.x(t) - X) < Math.abs(g.x(g.pts[b]) - X)) b = i; }); va(b); }, fin = () => { ix = -1; cache(); };
  svg.addEventListener('pointermove', vise); svg.addEventListener('pointerdown', vise); svg.addEventListener('pointerleave', fin); svg.addEventListener('blur', fin); svg.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && G()) { e.preventDefault(); e.stopPropagation(); va((ix < 0 ? G().pts.length - 1 : ix) + d); } }); return () => ix >= 0; }
const place = (bulle, X, L) => { bulle.style.transform = `translateX(${borne(0, X - bulle.offsetWidth / 2, Math.max(0, L - bulle.offsetWidth))}px)`; bulle.style.opacity = 1; };
const instant = (t, jours, dernier) => (dernier && jours !== 28 ? 'maintenant' : jours === 28 ? f.jour(t + 12 * H) : `${f.jour(t)}, ${heureDe(t)} h`);

// tous les jeux empilés, chacun dans sa couleur : la hauteur totale est le nombre de joueurs du groupe
export function pile(hote, haut) {
  const box = h('.pile'), svg = s('svg', { tabindex: 0, role: 'img' }, box), bulle = h('.bulle'); box.append(bulle); hote.replaceChildren(box); let neuf = true, G = null, L0 = 0;
  function trace() {
    const m = etat.m, jours = etat.jours, L = box.clientWidth; if (!L) return; L0 = L; svg.replaceChildren(); bulle.style.opacity = 0; G = null; const Hh = haut(); svg.setAttribute('viewBox', `0 0 ${L} ${Hh}`); svg.setAttribute('height', Hh);
    // 4 semaines : le plus haut de chaque jeu, jour par jour, additionné (Roblox ne garde pas les heures aussi longtemps)
    const pts = jours === 28 ? [...new Set(m.jeux.flatMap((g) => g.picsJour.map((p) => p[0])))].filter((t) => t > Date.now() - 29 * J).sort((a, b) => a - b) : m.courbe(m.total, jours).map((p) => p[0]);
    if (pts.length < 2) { const t = s('text', { x: 0, y: 20 }, svg); t.textContent = 'La courbe se dessine au fil des heures.'; svg.setAttribute('viewBox', `0 0 ${L} 30`); svg.setAttribute('height', 30); return; }
    const der = pts.length - 1, valeurs = m.jeux.map((g) => { const M = new Map(jours === 28 ? g.picsJour : g.heures); return pts.map((t, i) => (i === der && jours !== 28 ? g.enligne : M.get(t) ?? 0)); }), tot = pts.map((_, i) => somme(valeurs, (v) => v[i]));
    const max = Math.max(...tot, 1), Y = joli(max, 2), top = Y[Y.length - 1], bas = 24, hh = Hh - bas - 16, x = (t) => ((t - pts[0]) / (pts[der] - pts[0])) * L, y = (v) => 16 + hh - (v / top) * hh;
    for (const v of Y.slice(1)) { const Yv = Math.round(y(v)) + 0.5; s('line', { x1: 0, x2: L, y1: Yv, y2: Yv }, svg); const t = s('text', { x: 0, y: Yv - 5 }, svg); t.textContent = N(v); }
    let sol = pts.map(() => 0); const couches = s('g', neuf ? { class: 'neuf' } : {}, svg);
    m.jeux.forEach((g, k) => { const v = valeurs[k]; if (Math.max(...v) < max * 0.004) return; const dessus = sol.map((a, i) => a + v[i]); s('path', { fill: g.couleur, d: 'M' + dessus.map((a, i) => x(pts[i]).toFixed(1) + ' ' + y(a).toFixed(1)).join('L') + 'L' + sol.map((a, i) => x(pts[i]).toFixed(1) + ' ' + y(a).toFixed(1)).reverse().join('L') + 'Z' }, couches); sol = dessus; });
    axe(svg, temps(pts[0], pts[der], jours, L), x, L, Hh - 3); const im = tot.indexOf(Math.max(...tot)); svg.setAttribute('aria-label', `Joueurs du groupe sur ${{ 1: '24 heures', 7: '7 jours', 28: '4 semaines' }[jours]}. Dernier point : ${N(tot[der])}. Plus haut : ${N(tot[im])}, ${instant(pts[im], jours)}.`);
    const regle = s('line', { class: 'regle', y1: 8, y2: 16 + hh, visibility: 'hidden' }, svg); G = { pts, x, L, regle, tot, valeurs }; neuf = false; }
  const occupe = survol(svg, () => G, (i) => { const m = etat.m, X = G.x(G.pts[i]); G.regle.setAttribute('x1', X); G.regle.setAttribute('x2', X); G.regle.setAttribute('visibility', 'visible'); const q = m.jeux.map((g, k) => [g.nom, G.valeurs[k][i]]).filter((e) => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3); bulle.replaceChildren(h('b', { texte: `${N(G.tot[i])} ${etat.jours === 28 ? 'au plus haut' : 'joueurs'}` }), h('', { texte: instant(G.pts[i], etat.jours, i === G.pts.length - 1) }), ...q.map((e) => h('', { texte: `${e[0]} : ${N(e[1])}` }))); place(bulle, X, G.L); }, () => { bulle.style.opacity = 0; G?.regle.setAttribute('visibility', 'hidden'); });
  new ResizeObserver(() => { if (Math.abs(box.clientWidth - L0) > 1) trace(); }).observe(box);
  return { maj(change) { if (change) neuf = !calme.matches; if (change || !occupe()) trace(); } };
}

// la silhouette des dernières 24 h d'un jeu, pleine, à l'encre ; les mises à jour sont des entailles dans le bas
export function silhouette(hote, g, L, Hh) {
  if (L < 40) return;
  const pts = etat.m.courbe(g, 1), mx = pts.reduce((a, p) => (p[1] > a[1] ? p : a), pts[0]); hote.replaceChildren();
  if (pts.length < 3 || !mx[1]) { hote.append(h('p', { texte: g.enligne ? 'Trop récent pour une courbe : elle se dessine au fil des heures.' : 'Personne depuis 24 heures.' })); return; }
  const t0 = pts[0][0], t1 = pts[pts.length - 1][0], svg = s('svg', { viewBox: `0 0 ${L} ${Hh + 20}`, height: Hh + 20, 'aria-hidden': 'true' }, hote), x = (t) => ((t - t0) / (t1 - t0)) * L, y = (v) => Hh - (v / mx[1]) * (Hh - 20);
  s('path', { d: `M0 ${Hh}L` + pts.map((p) => x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join('L') + `L${L} ${Hh}Z` }, svg); s('line', { x1: 0, x2: L, y1: Hh, y2: Hh }, svg);
  const X = x(mx[0]), dit = mx[0] === t1 ? `${N(mx[1])} maintenant, le plus haut` : `${N(mx[1])} à ${heureDe(mx[0])} h`, demi = largeurTexte(dit) / 2, a = s('text', { x: borne(0, X - demi, L - demi * 2), y: y(mx[1]) - 7, 'font-weight': 600 }, svg); a.textContent = dit;
  for (const e of etat.m.reperes(g, 1)) if (e.t > t0) s('path', { class: 'entaille', d: `M${x(e.t).toFixed(1)} ${Hh - 9}l6 11h-12z` }, svg);
  const g1 = s('text', { x: 0, y: Hh + 17 }, svg), g2 = s('text', { x: L, y: Hh + 17, 'text-anchor': 'end' }, svg); g1.textContent = 'il y a 24 h'; g2.textContent = 'maintenant';
}

// deux ou trois jeux sur le même axe, chacun nommé au bout de sa courbe
export function superpose(hote, haut) {
  const box = h('.super'), svg = s('svg', { tabindex: 0, role: 'img' }, box), bulle = h('.bulle'), vide = h('p.vide', { hidden: true }); box.append(bulle, vide); hote.replaceChildren(box); let S = [], o = {}, G = null, L0 = 0;
  const coupe = (nom) => { const M = nom.split(' '); if (nom.length < 13 || M.length < 2) return [nom]; let k = 1; for (let i = 1; i < M.length; i++) if (Math.abs(M.slice(0, i).join(' ').length - nom.length / 2) < Math.abs(M.slice(0, k).join(' ').length - nom.length / 2)) k = i; return [M.slice(0, k).join(' '), M.slice(k).join(' ')]; };
  function trace() {
    const L = box.clientWidth; if (!L) return; L0 = L; svg.replaceChildren(); bulle.style.opacity = 0; G = null; const U = S.filter((x) => x.points.length > 1), pts = [...new Set(U.flatMap((x) => x.points.map((p) => p[0])))].sort((a, b) => a - b); vide.hidden = U.length > 0; svg.style.display = U.length ? '' : 'none'; if (!U.length) { vide.textContent = 'Pas encore assez de relevés pour tracer ces courbes.'; return; }
    const Hh = haut(), noms = U.map((x) => coupe(x.jeu.nom)), marge = Math.ceil(Math.max(...noms.flat().map((n) => largeurTexte(n)))) + 26, max = Math.max(...U.flatMap((x) => x.points.map((p) => p[1])), 0.001), Y = joli(max, 3), top = Y[Y.length - 1], w = L - marge, hh = Hh - 24 - 18, t0 = pts[0], t1 = pts[pts.length - 1], x = (t) => ((t - t0) / (t1 - t0 || 1)) * w, y = (v) => 18 + hh - (v / top) * hh;
    svg.setAttribute('viewBox', `0 0 ${L} ${Hh}`); svg.setAttribute('height', Hh); for (const v of Y) { const Yv = Math.round(y(v)) + 0.5; s('line', { x1: 0, x2: w, y1: Yv, y2: Yv }, svg); if (v) { const t = s('text', { x: 0, y: Yv - 5 }, svg); t.textContent = T(o.format(v)); } }
    axe(svg, temps(t0, t1, o.jours, w), x, w, Hh - 3);
    const bouts = U.map((q, i) => { const pointille = U.slice(0, i).some((z) => proches(z.jeu.couleur, q.jeu.couleur)); let d = ''; q.points.forEach((p, k) => { d += (k && p[0] - q.points[k - 1][0] <= o.pas * 3.2 ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1); }); s('path', { class: 'trait', d, stroke: q.jeu.couleur, ...(pointille ? { 'stroke-dasharray': '9 5' } : {}) }, svg); const p = q.points[q.points.length - 1]; s('rect', { x: x(p[0]) - 5, y: y(p[1]) - 5, width: 10, height: 10, fill: q.jeu.couleur }, svg); return { q, n: noms[i], x: x(p[0]), y: y(p[1]), Y: y(p[1]), h: noms[i].length * 16 + 24 }; });
    // les noms s'écartent s'ils se touchent
    bouts.sort((a, b) => a.y - b.y); for (let k = 0; k < 12; k++) for (let i = 1; i < bouts.length; i++) { const a = bouts[i - 1], b = bouts[i], e = (a.h + b.h) / 2 + 4 - (b.Y - a.Y); if (e > 0) { a.Y -= e / 2; b.Y += e / 2; } a.Y = Math.max(a.h / 2, a.Y); b.Y = Math.min(Hh - b.h / 2 - 4, b.Y); }
    for (const b of bouts) { s('path', { class: 'lien', d: `M${b.x + 7} ${b.y}L${w + 18} ${b.Y}` }, svg); const t = s('text', { class: 'fort', x: w + 24, y: b.Y - b.h / 2 + 19 }, svg); t.textContent = T(o.format(b.q.points[b.q.points.length - 1][1])); b.n.forEach((n, i) => { const t = s('text', { class: 'nom', x: w + 24, y: b.Y - b.h / 2 + 36 + i * 16 }, svg); t.textContent = n; }); }
    svg.setAttribute('aria-label', `${o.nom}. ` + U.map((q) => `${q.jeu.nom} : ${o.format(q.points[q.points.length - 1][1])}`).join(', ') + '.'); G = { pts, x, L: w, U, regle: s('line', { class: 'regle', y1: 10, y2: 18 + hh, visibility: 'hidden' }, svg) }; }
  const occupe = survol(svg, () => G, (i) => { const t = G.pts[i], X = G.x(t); G.regle.setAttribute('x1', X); G.regle.setAttribute('x2', X); G.regle.setAttribute('visibility', 'visible'); bulle.replaceChildren(h('b', { texte: instant(t, o.pas === J ? 28 : o.jours, i === G.pts.length - 1) }), ...G.U.map((q) => { const p = q.points.find((z) => z[0] === t); return h('', { texte: `${q.jeu.nom} : ${p ? T(o.format(p[1])) : 'pas de relevé'}` }); })); place(bulle, X, G.L); }, () => { bulle.style.opacity = 0; G?.regle.setAttribute('visibility', 'hidden'); });
  new ResizeObserver(() => { if (Math.abs(box.clientWidth - L0) > 1) trace(); }).observe(box);
  return { maj(series, options, change) { S = series; o = options; if (change || !occupe()) trace(); } };
}
