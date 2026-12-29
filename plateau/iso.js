// Boîte à outils du dessin isométrique : couleurs, projection 2:1, boîtes, cylindres.
// Repère d'un plateau : x et y en plots, z en hauteur (1 = un plot). Coin du fond = (0,0). La lumière vient de la gauche.
export const enRVB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const enHex = (r) => '#' + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mele = (a, b, t) => { const A = enRVB(a), B = enRVB(b); return enHex(A.map((v, i) => v + (B[i] - v) * t)); };
const fois = (a, m) => enHex(enRVB(a).map((v, i) => v * m[i]));
export const clair = (c, t) => mele(c, '#FFFFFF', t);
export const ombre = (c, t = 1) => { const k = 1 - t; return fois(c, [0.76 + 0.24 * k, 0.7 + 0.3 * k, 0.78 + 0.22 * k]); }; // ombre un peu froide, jamais noire
const lum = (h) => { const [r, g, b] = enRVB(h).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export function lisible(c, fond, mini = 3.2) { const vers = lum(fond) > 0.35 ? '#1A1020' : '#FFFFFF'; let k = 0, r = c; while (contraste(r, fond) < mini && k < 0.9) r = mele(c, vers, (k += 0.05)); return r; }
// la lumière du moment, appliquée à toutes les couleurs du plateau
const LUM = { jour: null, aube: [1, 0.93, 0.88], soir: [1, 0.86, 0.76], nuit: [0.46, 0.55, 0.7] };
export const teinte = (phase) => { const m = LUM[phase]; if (!m) return (c) => c; const memo = new Map(); return (c) => { let r = memo.get(c); if (!r) memo.set(c, (r = fois(c, m))); return r; }; };

const R2 = Math.SQRT2;
export class Iso {
  // u : moitié de la largeur d'un plot en pixels ; inv : plateau en miroir (le mur passe à droite)
  constructor(x, ox, oy, u, { inv = false, t = (c) => c } = {}) { this.x = x; this.ox = ox; this.oy = oy; this.u = u; this.b = u / 2; this.c = u * 1.08; this.inv = inv; this.t = t; this.uni = null; this.trait = 0.7; }
  p(x, y, z = 0) { if (this.inv) [x, y] = [y, x]; return [this.ox + (x - y) * this.u, this.oy + (x + y) * this.b - z * this.c]; }
  poly(P, col, trait = this.trait) { const g = this.x; if (this.uni) { col = this.uni; trait = this.trait; } g.beginPath(); P.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = col; g.fill(); if (trait) { g.strokeStyle = col; g.lineWidth = trait; g.lineJoin = 'round'; g.stroke(); } }
  // boîte : dessus clair, face gauche pleine, face droite à l'ombre
  box(x, y, z, w, d, h, col, { haut, g, dr } = {}) {
    const c = this.t(col), a = [x, y, x + w, y + d], T = z + h, A = this.inv ? { gau: [[a[2], a[1]], [a[2], a[3]]], dro: [[a[0], a[3]], [a[2], a[3]]] } : { gau: [[a[0], a[3]], [a[2], a[3]]], dro: [[a[2], a[1]], [a[2], a[3]]] };
    const face = (L, k) => this.poly([this.p(...L[0], z), this.p(...L[1], z), this.p(...L[1], T), this.p(...L[0], T)], k);
    face(A.gau, g ? this.t(g) : c); face(A.dro, dr ? this.t(dr) : ombre(c)); this.poly([this.p(a[0], a[1], T), this.p(a[2], a[1], T), this.p(a[2], a[3], T), this.p(a[0], a[3], T)], haut ? this.t(haut) : clair(c, 0.16));
  }
  // rectangle posé à plat
  plat(x, y, w, d, col, z = 0) { this.poly([this.p(x, y, z), this.p(x + w, y, z), this.p(x + w, y + d, z), this.p(x, y + d, z)], this.t(col)); }
  // rectangle sur une face debout : axe 'x' (mur à y constant) ou 'y' (mur à x constant)
  mur(axe, k, a0, z0, a1, z1, col) { const q = axe === 'x' ? (a, z) => this.p(a, k, z) : (a, z) => this.p(k, a, z); this.poly([q(a0, z0), q(a1, z0), q(a1, z1), q(a0, z1)], this.t(col), 0.4); }
  ell(x, y, z, r, col) { const [X, Y] = this.p(x, y, z), g = this.x; g.beginPath(); g.ellipse(X, Y, r * R2 * this.u, r * R2 * this.b, 0, 0, 7); g.fillStyle = this.t(col); g.fill(); }
  cyl(x, y, z, r, h, col, haut) {
    const g = this.x, [X, Y] = this.p(x, y, z), H = h * this.c, rx = r * R2 * this.u, ry = r * R2 * this.b, c = this.t(col);
    g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, Math.PI); g.lineTo(X - rx, Y - H); g.ellipse(X, Y - H, rx, ry, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = c; g.fill();
    g.beginPath(); g.moveTo(X + rx * 0.2, Y + ry * 0.98); g.ellipse(X, Y, rx, ry, 0, 1.37, 0, true); g.lineTo(X + rx, Y - H); g.ellipse(X, Y - H, rx, ry, 0, 0, 1.37); g.closePath(); g.fillStyle = ombre(c); g.fill();
    g.beginPath(); g.ellipse(X, Y - H, rx, ry, 0, 0, 7); g.fillStyle = haut ? this.t(haut) : clair(c, 0.16); g.fill();
  }
  boule(x, y, z, r, col) { const [X, Y] = this.p(x, y, z + r), g = this.x, R = r * this.u * 1.25, c = this.t(col); g.beginPath(); g.arc(X, Y, R, 0, 7); g.fillStyle = ombre(c); g.fill(); g.save(); g.clip(); g.beginPath(); g.arc(X - R * 0.22, Y - R * 0.2, R * 0.98, 0, 7); g.fillStyle = c; g.fill(); g.restore(); return [X, Y, R]; }
  // ombre au sol d'une boîte : aplat franc vers la droite de l'écran
  ombreSol(x, y, w, d, h, col, k = 1) { const L = h * k, [ax, ay] = this.inv ? [-0.42, 1] : [1, -0.42], q = (X, Y) => this.p(X, Y), P = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]], T = [...P, ...P.map(([X, Y]) => [X + ax * L, Y + ay * L])].map(([X, Y]) => q(X, Y)); this.poly(enveloppe(T), col, 0); }
  // image posée debout sur un mur (repère local), de gauche à droite pour l'œil
  image(img, axe, k, a0, z0, larg, haut) { const g = this.x, versDroite = axe === 'x' ? !this.inv : this.inv, dep = versDroite ? a0 : a0 + larg, o = axe === 'x' ? this.p(dep, k, z0 + haut) : this.p(k, dep, z0 + haut), pente = (axe === 'x') !== this.inv ? 1 : -1; g.save(); g.transform(this.u * larg / img.width, (pente * this.b * larg) / img.width, 0, (this.c * haut) / img.height, o[0], o[1]); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0); g.restore(); }
}
function enveloppe(P) { P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const v = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), f = (L) => { const r = []; for (const p of L) { while (r.length > 1 && v(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return [...f(P), ...f(P.reverse())]; }
export function toile(w, h, dpr) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * dpr)); c.height = Math.max(1, Math.round(h * dpr)); const g = c.getContext('2d'); g.scale(dpr, dpr); return [c, g]; }
export const hasard = (g) => () => ((g = (g * 1664525 + 1013904223) >>> 0) / 4294967296); // toujours le même tirage pour un même jeu
