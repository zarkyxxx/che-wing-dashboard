// Les habitants : petits bonshommes en blocs, préparés une fois pour toutes dans des planches (4 directions × 9 poses).
import { Iso, toile } from './iso.js';
const P = ['#F2C9A1', '#C98F62', '#8A5A3C', '#F6D9BC', '#5E3B28', '#E3AE7C'], N = '#22252B', B = '#FFF8EA';
// tenue : peau, haut, bas, coiffe, couleur de la coiffe, sac à dos
const T = [
  [0, '#E4453A', '#2B3A4A', 'cheveux', '#5B3420'], [1, '#FFFFFF', '#3E6FA8', 'casquette', '#E4453A'], [2, '#F6B728', '#3B2F2A', 'long', '#1E1614'], [3, '#2E9E6B', '#E9DFC8', 'cheveux', '#D9A441'],
  [4, '#FF7A3D', '#24343B', 'bonnet', '#FFF8EA'], [5, '#2C7FB8', '#22252B', 'long', '#7A3F22', '#E4453A'], [0, '#FFD9E6', '#C2316F', 'oreilles', '#FFFFFF'], [1, '#22252B', '#22252B', 'haut', '#22252B'],
  [3, '#8FD3C1', '#5C4A3A', 'casque', '#FFC21A'], [2, '#F25C8A', '#FFF8EA', 'cheveux', '#120E0D'], [0, '#FFC21A', '#2D5D8C', 'casquette', '#2D5D8C', '#2E9E6B'], [4, '#FFFFFF', '#B5342B', 'cheveux', '#0F0C0B'],
  [5, '#6B8E23', '#3A2C22', 'chapeau', '#8A5A2B'], [3, '#C8323C', '#C8323C', 'bonnet', '#C8323C'], [1, '#F4E3B5', '#7B4A2B', 'long', '#C65A26'], [0, '#3AA6A0', '#1F3440', 'cheveux', '#F07FB0'],
  [2, '#FF9F1C', '#FFFFFF', 'couronne', '#FFC21A'], [5, '#D7DEE2', '#4A5560', 'casque', '#E4453A'], [3, '#1F5D50', '#C9A227', 'casquette', '#FFF8EA'], [4, '#F28AB2', '#33485A', 'long', '#2A1912', '#FFC21A'],
  [0, '#5A6B3A', '#2A2E22', 'cheveux', '#8C8C8C'], [1, '#E4453A', '#FFF8EA', 'oreilles', '#F2A5C0'],
];
export const TENUES = T.length, POSES = 9; // 0 debout, 1-6 marche, 7 bras levés, 8 mâche

function dessine(g, i, dir, pose, ox, oy, u, t, encre) {
  const [ip, haut, bas, coiffe, cc, sac] = T[i], peau = P[ip], boites = [], b = (al, ac, z, dl, dc, h, col) => boites.push([al, ac, z, dl, dc, h, col]);
  const f = pose >= 1 && pose <= 6 ? ((pose - 1) / 6) * Math.PI * 2 : null, s = f == null ? 0 : Math.sin(f), l1 = f == null ? 0 : Math.max(0, Math.cos(f)) * 0.13, l2 = f == null ? 0 : Math.max(0, -Math.cos(f)) * 0.13, bob = f == null ? 0 : Math.abs(Math.cos(f)) * 0.07, leve = pose === 7;
  b(s * 0.2, -0.17, l1, 0.32, 0.31, 0.62 - l1 * 0.4, bas); b(-s * 0.2, 0.17, l2, 0.32, 0.31, 0.62 - l2 * 0.4, bas);
  const z = 0.6 + bob; b(0, 0, z, 0.38, 0.68, 0.74, haut); if (sac) b(-0.29, 0, z + 0.1, 0.22, 0.5, 0.52, sac);
  const bras = (ac, dec) => { if (leve) { b(0.04, ac, z + 0.5, 0.26, 0.23, 0.46, haut); b(0.04, ac, z + 0.94, 0.25, 0.22, 0.18, peau); } else { b(dec * 0.5, ac, z + 0.26, 0.28, 0.23, 0.48, haut); b(dec, ac, z + 0.06, 0.27, 0.22, 0.22, peau); } }; bras(-0.46, -s * 0.2); bras(0.46, s * 0.2);
  const zt = z + 0.74, ht = 0.54; b(0, 0, zt, 0.52, 0.54, ht, peau); const T0 = zt + ht;
  if (coiffe === 'cheveux' || coiffe === 'long') { b(-0.02, 0, T0 - 0.1, 0.6, 0.62, 0.2, cc); b(-0.26, 0, coiffe === 'long' ? zt - 0.28 : zt + 0.14, 0.14, 0.6, coiffe === 'long' ? 0.8 : 0.36, cc); }
  else if (coiffe === 'casquette') { b(0, 0, T0 - 0.08, 0.58, 0.6, 0.24, cc); b(0.42, 0, T0 - 0.08, 0.3, 0.52, 0.09, cc); }
  else if (coiffe === 'bonnet') { b(0, 0, T0 - 0.1, 0.6, 0.62, 0.14, B); b(0, 0, T0 + 0.04, 0.54, 0.56, 0.22, cc); b(0, 0, T0 + 0.26, 0.2, 0.2, 0.17, B); }
  else if (coiffe === 'haut') { b(0, 0, T0 - 0.04, 0.8, 0.82, 0.08, cc); b(0, 0, T0 + 0.04, 0.48, 0.5, 0.12, '#E4453A'); b(0, 0, T0 + 0.16, 0.48, 0.5, 0.34, cc); }
  else if (coiffe === 'chapeau') { b(0, 0, T0 - 0.04, 0.88, 0.9, 0.08, cc); b(0, 0, T0 + 0.04, 0.5, 0.52, 0.24, cc); }
  else if (coiffe === 'casque') { b(0.06, 0, T0 - 0.08, 0.74, 0.66, 0.08, cc); b(0, 0, T0, 0.56, 0.58, 0.2, cc); b(0, 0, T0 + 0.2, 0.56, 0.16, 0.07, cc); }
  else if (coiffe === 'couronne') { b(0, 0, T0 - 0.03, 0.56, 0.58, 0.16, cc); for (const [a, c] of [[-0.2, -0.2], [-0.2, 0.2], [0.2, -0.2], [0.2, 0.2]]) b(a, c, T0 + 0.13, 0.15, 0.15, 0.15, cc); }
  else if (coiffe === 'oreilles') { b(0, 0, T0 - 0.06, 0.56, 0.58, 0.1, cc); b(-0.04, -0.15, T0 + 0.04, 0.12, 0.16, 0.5, cc); b(-0.04, 0.15, T0 + 0.04, 0.12, 0.16, 0.5, cc); }
  // du fond vers l'avant, puis de bas en haut
  const M = [([a, c]) => [a, c], ([a, c]) => [-c, a], ([a, c]) => [-a, -c], ([a, c]) => [c, -a]][dir], L = boites.map(([al, ac, z0, dl, dc, h, col]) => { const [cx, cy] = M([al, ac]), [w, d] = dir % 2 ? [dc, dl] : [dl, dc]; return { x: cx - w / 2, y: cy - d / 2, z: z0, w, d, h, col, k: z0 >= T0 - 0.12 ? 100 + z0 : z0 >= zt - 0.3 && !leve ? 50 + (cx + cy) : cx + cy + z0 * 0.4 }; }).sort((a, q) => a.k - q.k);
  const I = new Iso(g, ox, oy, u, { t }); I.uni = encre; I.trait = u * 0.17; for (const o of L) I.box(o.x, o.y, o.z, o.w, o.d, o.h, o.col); I.uni = null; I.trait = 0.35;
  let visage = false; const oeil = () => { visage = true; if (dir > 1) return; const k = 0.262, z1 = zt + 0.24, axe = dir ? 'x' : 'y'; for (const c of [-0.13, 0.13]) I.mur(axe, k, c - 0.05, z1, c + 0.05, z1 + 0.17, N); if (u >= 15) I.mur(axe, k, -0.1, zt + 0.1, 0.1, zt + 0.15, N); };
  for (const o of L) { I.box(o.x, o.y, o.z, o.w, o.d, o.h, o.col); if (!visage && o.col === peau && o.h === ht) oeil(); }
}
// une planche par tenue, faite seulement quand on en a besoin
export class Planches {
  constructor(u, dpr, t, encre) { Object.assign(this, { u, dpr, t, encre, w: Math.ceil(u * 2.5), h: Math.ceil(u * 3.6), faites: [] }); this.ax = this.w / 2; this.ay = this.h - Math.ceil(u * 0.55); }
  fais(i) { const [c, g] = toile(this.w * POSES, this.h * 4, this.dpr); for (let d = 0; d < 4; d++) for (let p = 0; p < POSES; p++) dessine(g, i, d, p, p * this.w + this.ax, d * this.h + this.ay, this.u, this.t, this.encre); return (this.faites[i] = c); }
  pose(g, i, dir, pose, X, Y) { const c = this.faites[i] || this.fais(i), k = this.dpr; g.drawImage(c, pose * this.w * k, dir * this.h * k, this.w * k, this.h * k, X - this.ax, Y - this.ay, this.w, this.h); }
}
