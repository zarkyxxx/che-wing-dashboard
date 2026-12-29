// Un plateau de construction : ses plots, son mur des dernières heures, son panneau, son objet… et la fenêtre (Vue) qui le montre avec ses habitants.
import { Iso, teinte, clair, ombre, mele, toile, hasard } from './iso.js';
import { Planches } from './persos.js';
import { Monde } from './monde.js';
import { objetDe, TRANSAT } from './objets.js';
const EP = 1.15, S2 = Math.SQRT2, GOMME = '#FF2F8E', OMBRE = { jour: [0.95, 'rgba(38,16,48,.26)'], aube: [1.9, 'rgba(70,24,50,.22)'], soir: [2, 'rgba(60,14,40,.28)'], nuit: [0.8, 'rgba(2,8,18,.42)'] };
const images = new Map();
export function icone(g) { let p = images.get(g.id); if (!p) images.set(g.id, (p = new Promise((ok) => { const L = [g.icone, `../img/ic_${g.id}.png`].filter(Boolean), i = new Image(); i.onload = () => ok(i); i.onerror = () => (L.length ? (i.src = L.shift()) : ok(null)); i.src = L.shift(); }))); return p; }

export class Plateau {
  constructor(jeu, cote, inv) {
    const r = hasard(jeu.id); for (let i = 0; i < 4; i++) r(); const d = cote > 11 ? Math.round(r() * 2 - 1) : 0;
    this.jeu = jeu; this.inv = inv; this.N = cote + d; this.M = cote - d; this.grand = cote > 11; const o = objetDe(jeu.id), pl = (f, x, y) => ({ f, r: [x, y, x + f.L, y + f.P] });
    this.pan = this.grand ? { l: 6.6, x: this.N - 7.6, z: 1.9 } : { l: 4.5, x: this.N - 5, z: 1.35 };
    this.objets = [this.grand ? pl(o, 1.7, 1.5) : pl(o, 1.35, this.M - o.P - 0.9)]; if (jeu.enligne === 0) this.objets.push(pl(TRANSAT, this.N - 3.2, this.M - 3.4));
    this.objets.sort((a, b) => a.r[0] + a.r[1] - b.r[0] - b.r[1]); this.herbes = jeu.enligne < 3 && !this.grand ? [[this.N - 0.6, this.M - 0.7], [0.8 + this.N * 0.4, this.M - 0.5]].map(([x, y]) => ({ x, y, k: r() * 6 })) : [];
    this.monde = new Monde(jeu.id, this.N, this.M, this.objets); this.monde.cible(jeu.enligne); this.heures = [];
    this.lampes = this.grand ? [[1.6, this.M - 1.4, 3.3], [this.N - 1.3, 1.5, 3.3], [this.N - 1.6, this.M - 1.5, 3.6]] : [[this.N - 0.9, 1.6, 3.4]];
  }
  // hauteur de tête : ce qui dépasse au-dessus du coin du fond, en plots
  get tete() { return this.grand ? 6.4 : 6.3; }
  mesure(u) { const c = u * 1.08, g = (this.inv ? this.N : this.M) * u + u * 1.4, d = (this.inv ? this.M : this.N) * u + u * 1.4, h = this.tete * c, b = EP * c + 2.6 * c; return { l: g + d, h: h + (this.N + this.M) * (u / 2) + b, ox: g, oy: h }; }
}

const plots = (I, N, M, col, dessus) => { const g = I.x, u = I.u, r = 0.3, rx = r * S2 * u, ry = rx / 2, H = 0.2 * I.c, ch = ombre(col, 0.55), omb = ombre(col, 0.8), cl = clair(col, 0.2); for (const [k, f] of [[omb, 0], [ch, 1], [cl, 2]]) { g.fillStyle = k; g.beginPath(); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const [X, Y] = I.p(i + 0.5, j + 0.5); if (f === 0) { g.moveTo(X + rx * 1.5, Y + ry * 0.35); g.ellipse(X + rx * 0.5, Y + ry * 0.35, rx, ry, 0, 0, 7); } else if (f === 1) { g.moveTo(X + rx, Y); g.ellipse(X, Y, rx, ry, 0, 0, Math.PI); g.lineTo(X - rx, Y - H); g.lineTo(X + rx, Y - H); } else { g.moveTo(X + rx, Y - H); g.ellipse(X, Y - H, rx, ry, 0, 0, 7); } } g.fill(); } };

export function dessineSol(g, P, u, ox, oy, phase, img) {
  const { N, M, inv, jeu, pan } = P, t = teinte(phase), I = new Iso(g, ox, oy, u, { inv, t }), nuit = phase === 'nuit', coul = jeu.couleur, [lon, omb] = OMBRE[phase];
  // le dessous : deux assises de briques plus petites
  for (const [m, z, h, k] of [[2.1, -EP - 1.9, 0.95, 0.62], [1, -EP - 0.95, 0.95, 0.42]]) { const c = mele(coul, '#3A2036', k); I.box(m, m, z, N - 2 * m, M - 2 * m, h, c, { haut: c }); }
  const base = mele(coul, '#2A1230', 0.06), cote = mele(coul, '#2A1230', 0.14); I.box(0, 0, -EP, N, M, EP, base, { haut: base, g: cote });
  // joints des briques sur la tranche
  g.lineWidth = Math.max(0.7, u * 0.06); const joint = (axe, L, k) => { g.strokeStyle = ombre(t(coul), axe === (inv ? 'x' : 'y') ? 1.9 : 1.1); g.beginPath(); for (let i = 2; i < L; i += 2) { const a = axe === 'x' ? I.p(i, k, 0) : I.p(k, i, 0), b = axe === 'x' ? I.p(i, k, -EP) : I.p(k, i, -EP); g.moveTo(...a); g.lineTo(...b); } g.stroke(); }; joint('x', N, M); joint('y', M, N);
  g.save(); g.beginPath(); for (const [i, q] of [[0, 0], [N, 0], [N, M], [0, M]].entries()) { const [X, Y] = I.p(q[0], q[1]); i ? g.lineTo(X, Y - (i === 0 ? 4 : 0)) : g.moveTo(X, Y); } g.closePath(); g.clip();
  plots(I, N, M, t(base));
  // la nuit : des ronds de lumière à bord net, où le plateau retrouve sa couleur du jour
  if (nuit) for (const [x, y, r] of P.lampes) { g.save(); const [X, Y] = I.p(x, y); g.beginPath(); g.ellipse(X, Y, r * S2 * u, r * S2 * I.b, 0, 0, 7); g.clip(); const J = new Iso(g, ox, oy, u, { inv, t: (c) => mele(c, '#FFD98A', 0.12) }); J.plat(0, 0, N, M, base); plots(J, N, M, J.t(base)); g.restore(); }
  // ombres franches des objets
  const H = P.heures, n = H.length, hm = P.grand ? 3.9 : 2.1, y0 = 0.45, pas = (M - 0.9) / Math.max(1, n), som = Math.max(1, ...H.map((v) => v ?? 0));
  I.ombreSol(pan.x, 0.15, pan.l, 0.35, pan.z + pan.l * 0.7, omb, lon * 0.55); for (const o of P.objets) I.ombreSol(...[o.r[0], o.r[1], o.f.L, o.f.P], o.f.H * 0.8, omb, lon * 0.6);
  g.restore();
  // le mur : une colonne par heure, la dernière (maintenant) en rose gomme
  const mur = mele(coul, '#FFFFFF', 0.72); if (n > 1) for (let i = 0; i < n; i++) { const k = inv ? i : n - 1 - i, v = H[k], y = y0 + i * pas; if (v == null) continue; const h = Math.max(0.1, (v / som) * hm), c = k === n - 1 ? GOMME : mur; if (nuit && c === GOMME) I.t = (q) => mele(t(q), q, 0.7); I.box(0.25, y, 0, 0.72, pas * 0.86, h, c); I.t = t; if (u > 8 && pas > 0.45) { g.strokeStyle = ombre(t(c), 1.5); g.lineWidth = 0.7; g.beginPath(); for (let z = 0.6; z < h - 0.15; z += 0.6) { g.moveTo(...I.p(0.97, y, z)); g.lineTo(...I.p(0.97, y + pas * 0.86, z)); } g.stroke(); } }
  // le panneau et l'icône du jeu
  const { l, x, z } = pan; for (const a of [x + l * 0.14, x + l * 0.8]) I.box(a, 0.2, 0, 0.32, 0.28, z, '#2B3138'); I.box(x, 0.15, z, l, 0.36, l, '#2B3138'); if (nuit) I.t = (c) => c; I.mur('x', 0.52, x + 0.16, z + 0.16, x + l - 0.16, z + l - 0.16, '#FFF8EA'); if (img) I.image(img, 'x', 0.53, x + 0.36, z + 0.36, l - 0.72, l - 0.72); I.t = t;
  if (P.recent) { const a = x + l * 0.5, T = z + l, k = P.grand ? 1 : 0.8; I.box(a - 0.07, 0.26, T, 0.14, 0.14, 1.5 * k, '#2B3138'); I.poly([I.p(a + (inv ? 0 : 0.07), 0.33, T + 1.5 * k), I.p(a + (inv ? -1.5 : 1.5) * k, 0.33, T + 1.1 * k), I.p(a + (inv ? 0 : 0.07), 0.33, T + 0.7 * k)], nuit ? GOMME : t(GOMME)); }
}
function lampadaire(g, P, u, ox, oy, phase, [x, y]) { const I = new Iso(g, ox, oy, u, { inv: P.inv, t: teinte(phase) }); I.box(x - 0.16, y - 0.16, 0, 0.32, 0.32, 0.25, '#2B3138'); I.box(x - 0.07, y - 0.07, 0.25, 0.14, 0.14, 2.5, '#2B3138'); if (phase === 'nuit') I.t = (c) => c; I.box(x - 0.24, y - 0.24, 2.7, 0.48, 0.48, 0.42, phase === 'nuit' ? '#FFE08A' : '#FFF8EA'); I.t = teinte(phase); I.box(x - 0.3, y - 0.3, 3.12, 0.6, 0.6, 0.12, '#2B3138'); }

// La fenêtre sur un plateau : une toile fixe (le sol) et une toile vivante (les habitants)
export class Vue {
  constructor(P, hote) { this.P = P; this.sol = hote.sol; this.gens = hote.gens; this.vu = false; this.pret = false; }
  regle(u, phase, dpr) {
    const P = this.P, m = P.mesure(u); Object.assign(this, { u, phase, dpr, m }); for (const c of [this.sol, this.gens]) { c.width = Math.round(m.l * dpr); c.height = Math.round(m.h * dpr); c.style.width = m.l + 'px'; c.style.height = m.h + 'px'; } this.g = this.gens.getContext('2d');
    const cle = u.toFixed(2) + phase + dpr, com = Vue.planches.get(cle) || { ref: 0, sombre: new Planches(u, Math.min(dpr, 2.5), teinte(phase), phase === 'nuit' ? '#050D14' : '#2A1A2E'), clair: phase === 'nuit' ? new Planches(u, Math.min(dpr, 2.5), (c) => mele(c, '#FFD98A', 0.1), '#2A1A2E') : null }; if (this.cle !== cle) { this.lache(); com.ref++; Vue.planches.set(cle, com); this.cle = cle; this.pl = com; }
    // les objets debout, préparés à part pour que l'on puisse passer devant et derrière
    this.pieces = [...P.objets.map((o) => ({ r: o.r, h: o.f.H, f: (I, g) => o.f.f(I, o.r[0], o.r[1], phase === 'nuit') })), ...P.lampes.map((l) => ({ r: [l[0] - 0.3, l[1] - 0.3, l[0] + 0.3, l[1] + 0.3], h: 3.4, lampe: l }))].map((o) => { const I = new Iso(null, m.ox, m.oy, u, { inv: P.inv }), C = [[o.r[0], o.r[1]], [o.r[2], o.r[1]], [o.r[2], o.r[3]], [o.r[0], o.r[3]]].map(([x, y]) => I.p(x, y)), X = Math.min(...C.map((c) => c[0])) - u, Y = Math.min(...C.map((c) => c[1])) - (o.h + 0.4) * I.c - u * 0.3, l = Math.max(...C.map((c) => c[0])) + u - X, h = Math.max(...C.map((c) => c[1])) + u * 0.6 - Y, [c, g] = toile(l, h, dpr); g.translate(-X, -Y); if (o.lampe) lampadaire(g, P, u, m.ox, m.oy, phase, o.lampe); else o.f(new Iso(g, m.ox, m.oy, u, { inv: P.inv, t: teinte(phase) }), g); return { r: o.r, c, X, Y, l: c.width / dpr, h: c.height / dpr }; }).sort((a, b) => a.r[0] + a.r[1] - b.r[0] - b.r[1]);
    this.peintSol(); this.pret = true; this.dessine();
  }
  peintSol() { const g = this.sol.getContext('2d'); g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, this.m.l, this.m.h); dessineSol(g, this.P, this.u, this.m.ox, this.m.oy, this.phase, this.img); if (!this.img) icone(this.P.jeu).then((i) => { if (i && !this.img) { this.img = i; this.peintSol(); } }); }
  lache() { if (!this.pl) return; if (--this.pl.ref <= 0) Vue.planches.delete(this.cle); this.pl = null; }
  dessine() {
    const { g, m, u, P, dpr, phase } = this, W = P.monde, I = new Iso(g, m.ox, m.oy, u, { inv: P.inv }), [lon, omb] = OMBRE[phase], t = teinte(phase), T = W.temps, inv = P.inv; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, m.l, m.h);
    const L = W.gens; for (const p of L) { p.k = p.x + p.y; p.rang = 0; for (let i = 0; i < this.pieces.length; i++) { const r = this.pieces[i].r; if (p.x >= r[2] || p.y >= r[3]) p.rang = i + 1; } } L.sort((a, b) => a.k - b.k);
    // toutes les ombres d'un seul tenant, coupées au bord du plateau
    g.save(); g.beginPath(); for (const [i, q] of [[0, 0], [P.N, 0], [P.N, P.M], [0, P.M]].entries()) { const [X, Y] = I.p(q[0], q[1]); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); g.clip(); g.beginPath(); const sx = 1.42 * u * lon, sy = 0.29 * u * lon, e = 0.24 * u;
    for (const p of L) { if (p.a <= 0) continue; const [X, Y] = I.p(p.x, p.y), z = p.z, k = Math.max(0.2, 1 - z / 9), a = X + z * sx * 0.42, b = Y + z * sy * 0.42; if (z > 1.2) { g.moveTo(a + u * 0.5 * k, b); g.ellipse(a, b, u * 0.55 * k, u * 0.28 * k, 0, 0, 7); continue; } g.moveTo(a, b - e); g.lineTo(a + sx, b + sy - e); g.lineTo(a + sx + e * 0.8, b + sy); g.lineTo(a + sx, b + sy + e); g.lineTo(a, b + e); g.closePath(); } g.fillStyle = omb; g.fill(); g.restore();
    // les touffes d'herbe qui bougent
    for (const h of P.herbes) { const [X, Y] = I.p(h.x, h.y), w = Math.sin(T * 1.7 + h.k) * 0.16 + Math.sin(T * 0.6 + h.k) * 0.12; for (const [dx, H, pen, c] of [[-0.32, 0.62, -0.3, '#3F9B4A'], [0.3, 0.7, 0.32, '#3F9B4A'], [-0.1, 1.05, -0.08, '#5CBF5A'], [0.14, 0.86, 0.16, '#4DAE50']]) { g.beginPath(); g.moveTo(X + (dx - 0.12) * u, Y); g.quadraticCurveTo(X + (dx + pen * 0.3) * u, Y - H * 0.6 * u, X + (dx + pen + w * H) * u, Y - H * u * 1.2); g.quadraticCurveTo(X + (dx + pen * 0.3 + 0.14) * u, Y - H * 0.5 * u, X + (dx + 0.14) * u, Y); g.closePath(); g.fillStyle = t(c); g.fill(); } }
    let r = 0; const S = this.pieces.length, piece = (o) => g.drawImage(o.c, o.X, o.Y, o.l, o.h); const G = [...L].sort((a, b) => a.rang - b.rang || a.k - b.k);
    for (const p of G) { while (r < p.rang) piece(this.pieces[r++]); this.un(g, p, I, u, phase, inv, t); } while (r < S) piece(this.pieces[r++]);
    for (const e of W.eclats) { const [X, Y] = I.p(e.x, e.y, e.z + 1.6), q = 1 - (1 - e.t) ** 2; g.fillStyle = phase === 'nuit' ? mele(t(GOMME), GOMME, 0.65) : t(GOMME); for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, R = (0.35 + q * 0.75) * e.r * u * 1.15; g.beginPath(); g.arc(X + Math.cos(a) * R, Y + Math.sin(a) * R + q * q * u * 0.25, Math.max(0.1, (1 - e.t) * u * 0.17), 0, 7); g.fill(); } }
  }
  un(g, p, I, u, phase, inv, t) {
    if (p.a <= 0) return; let planche = this.pl.sombre, tb = t; if (phase === 'nuit' && p.z < 1) for (const [x, y, r] of this.P.lampes) if ((p.x - x) ** 2 + (p.y - y) ** 2 < r * r) { planche = this.pl.clair; tb = (c) => c; break; }
    const dir = inv ? p.dir ^ 1 : p.dir, vol = p.etat === 'arrive' || (p.etat === 'part' && p.z > 0), bal = vol ? Math.sin(p.t * 2.2 + p.bal) * 0.25 * Math.min(1, p.z) : 0, [X0, Y] = I.p(p.x, p.y, p.z), X = X0 + bal * u, pose = p.etat === 'marche' ? 1 + (Math.floor(p.phase * 6) % 6) : p.etat === 'saut' && p.z > 0.12 ? 7 : 0;
    if (p.a < 1) g.globalAlpha = p.a; planche.pose(g, p.tenue, dir, pose, X, Y);
    if (p.gomme > 0) { const R = p.gomme * u * 0.98, dx = dir === 0 || dir === 3 ? 1 : -1, bas = vol || p.etat === 'part', bx = X + dx * (0.3 * u + R * (bas ? 0.35 : 0.8)), by = Y - 1.52 * I.c - (bas ? R * 0.75 : R * 0.1); g.beginPath(); g.arc(bx, by, R, 0, 7); g.fillStyle = phase === 'nuit' ? mele(tb(GOMME), GOMME, 0.65) : tb(GOMME); g.fill(); g.beginPath(); g.ellipse(bx - R * 0.36, by - R * 0.4, R * 0.24, R * 0.15, -0.7, 0, 7); g.fillStyle = tb('#FFB3D6'); g.fill(); }
    g.globalAlpha = 1;
  }
}
Vue.planches = new Map();
