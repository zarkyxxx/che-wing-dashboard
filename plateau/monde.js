// La vie d'un plateau : autant d'habitants que de joueurs en ligne. Les positions sont en plots, indépendantes de l'affichage.
import { TENUES } from './persos.js';
import { hasard } from './iso.js';
const h = Math.random, entre = (a, b) => a + h() * (b - a), PALIERS = [1, 2, 3, 4, 5, 10, 20, 25, 50, 100, 200, 500, 1000, 5000, 1e4];

export class Monde {
  constructor(id, N, M, objets) {
    this.N = N; this.M = M; this.objets = objets; this.gens = []; this.eclats = []; this.ratio = 1; this.temps = 0;
    // places réparties régulièrement (suite R2) : que l'on soit 3 ou 200, le plateau reste bien rempli
    this.places = []; const r = hasard(id), d = r(), e = r(); this.max = Math.floor((N - 1.8) * (M - 1.6) * 0.74);
    for (let i = 0; this.places.length < this.max && i < 4000; i++) { const x = 1.35 + ((d + i * 0.7548776662) % 1) * (N - 1.95), y = 1.05 + ((e + i * 0.569840291) % 1) * (M - 1.65); if (this.libre(x, y)) this.places.push([x, y]); }
    this.max = this.places.length;
  }
  libre(x, y, m = 0.42) { return x > 1.2 && y > 0.95 && x < this.N - 0.4 && y < this.M - 0.4 && !this.objets.some(({ r }) => x > r[0] - m && x < r[2] + m && y > r[1] - m && y < r[3] + m); }
  voie(x0, y0, x1, y1, m = 0.4) { const a = Math.min(x0, x1), b = Math.max(x0, x1), c = Math.min(y0, y1), d = Math.max(y0, y1); return !this.objets.some(({ r }) => b > r[0] - m && a < r[2] + m && d > r[1] - m && c < r[3] + m); }
  chemin(p, x, y) { const A = this.voie(p.x, p.y, x, p.y) && this.voie(x, p.y, x, y), B = this.voie(p.x, p.y, p.x, y) && this.voie(p.x, y, x, y); if (!A && !B) return null; return A && (!B || h() < 0.5) ? [[x, p.y], [x, y]] : [[p.x, y], [x, y]]; }
  // combien de joueurs ? tout de suite (au chargement) ou en arrivant du ciel
  cible(n, direct = true) {
    if (Math.ceil(n / this.ratio) > this.max || (this.ratio > 1 && Math.ceil(n / PALIERS[PALIERS.indexOf(this.ratio) - 1]) < this.max * 0.85)) { this.ratio = PALIERS.find((p) => Math.ceil(n / p) <= this.max) || 1e5; }
    const veut = n > 0 ? Math.max(1, Math.round(n / this.ratio)) : 0, la = this.gens.filter((p) => p.etat !== 'part'), dif = veut - la.length;
    if (dif > 0) { const pris = new Set(la.map((p) => p.i)); let i = 0; for (let k = 0; k < dif; k++) { while (pris.has(i)) i++; pris.add(i); const [x, y] = this.places[i % this.places.length], p = { i, tenue: Math.floor(h() * TENUES), x, y, z: 0, dir: h() < 0.5 ? 0 : 1, etat: 'pause', t: entre(0, 3.5), vit: entre(0.85, 1.5), phase: h(), gomme: 0, a: 1 }; if (!direct) Object.assign(p, { etat: 'arrive', z: 6.6, t: 0, retard: k * Math.min(0.35, 4 / dif) + h() * 0.2, gomme: 1, a: 0, bal: h() * 6 }); this.gens.push(p); } }
    else if (dif < 0) { for (const [k, p] of la.sort(() => h() - 0.5).slice(0, -dif).entries()) { if (direct) this.gens.splice(this.gens.indexOf(p), 1); else Object.assign(p, { etat: 'part', t: -k * Math.min(0.35, 4 / -dif), z: 0, bal: h() * 6 }); } }
    return dif;
  }
  decide(p) {
    const q = h(); if (q < 0.7) { let c = null; for (let k = 0; k < 6 && !c; k++) { const loin = h() < 0.12, o = loin ? this.places[Math.floor(h() * this.places.length)] : this.places[p.i % this.places.length], x = o[0] + (loin ? 0 : entre(-2.6, 2.6)), y = o[1] + (loin ? 0 : entre(-2.6, 2.6)); if (this.libre(x, y)) c = this.chemin(p, x, y); } if (c) { p.etat = 'marche'; p.route = c; return; } }
    if (q < 0.84) { p.etat = 'saut'; p.t = 0; p.fois = h() < 0.4 ? 2 : 1; } else if (q < 0.93) { p.etat = 'gomme'; p.t = 0; } else p.etat = 'pause', p.t = entre(0.6, 2.5); if (p.dir > 1) p.dir = h() < 0.5 ? 0 : 1;
  }
  avance(dt) {
    this.temps += dt; let fini = false;
    for (const p of this.gens) {
      if (p.etat === 'pause') { if ((p.t -= dt) <= 0) this.decide(p); }
      else if (p.etat === 'marche') { let reste = p.vit * dt; p.phase = (p.phase + dt * p.vit * 0.95) % 1; while (reste > 0 && p.route.length) { const [x, y] = p.route[0], dx = x - p.x, dy = y - p.y, d = Math.abs(dx) + Math.abs(dy); if (d > 0.001) p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3; if (d <= reste) { p.x = x; p.y = y; p.route.shift(); reste -= d; } else { if (Math.abs(dx) > Math.abs(dy)) p.x += Math.sign(dx) * reste; else p.y += Math.sign(dy) * reste; reste = 0; } } if (!p.route.length) { p.etat = 'pause'; p.t = entre(0.2, 2.6); if (h() < 0.6 && p.dir > 1) p.dir = h() < 0.5 ? 0 : 1; } }
      else if (p.etat === 'saut') { p.t += dt / 0.46; if (p.t >= 1) { p.t = 0; p.z = 0; if (--p.fois <= 0) { p.etat = 'pause'; p.t = entre(0.4, 2); } } else p.z = 2.6 * p.t * (1 - p.t); }
      else if (p.etat === 'gomme') { p.t += dt; p.gomme = Math.min(1, p.t / 1.7) * 0.62; if (p.t > 2.2) { p.gomme = 0; this.eclate(p, 0.62); p.etat = 'pause'; p.t = entre(0.8, 2.4); } }
      else if (p.etat === 'arrive') { if ((p.retard -= dt) > 0) continue; p.t += dt; p.z = Math.max(0, 6.6 - p.t * 2.8); p.a = Math.min(1, (6.6 - p.z) / 2.2); if (!p.z) { p.gomme = 0; p.a = 1; this.eclate(p, 1); p.etat = 'saut'; p.t = 0.35; p.fois = 1; } }
      else if (p.etat === 'part') { p.t += dt; if (p.t < 0) continue; p.dir = p.dir > 1 ? p.dir - 1 & 1 : p.dir; p.gomme = Math.min(1, p.t / 0.9); if (p.t > 0.9) { p.z = Math.min(7, ((p.t - 0.9) ** 1.4) * 2.6); p.a = Math.max(0, Math.min(1, (6.6 - p.z) / 2.4)); if (p.z >= 6.6) fini = p.parti = true; } }
    }
    if (fini) this.gens = this.gens.filter((p) => !p.parti);
    if (this.eclats.length) { for (const e of this.eclats) e.t += dt / 0.38; this.eclats = this.eclats.filter((e) => e.t < 1); }
  }
  eclate(p, r) { this.eclats.push({ x: p.x, y: p.y, z: p.z, r, t: 0, dir: p.dir }); }
}
