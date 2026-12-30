// La créature du logo et sa bulle. Contour repris du PNG du groupe (420×420), courbe par courbe.
const NS = 'http://www.w3.org/2000/svg';
export const calme = matchMedia('(prefers-reduced-motion: reduce)');
export const svg = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
const CORPS = 'M28.9 208C38.1 234.9 68 248.5 95 247.5C102.7 247.2 110.5 245.6 117.4 243C104.5 267.3 76.4 283.9 49.3 281C50.2 290 56.6 298.6 63.1 305C101 342.7 164.9 337.7 209.1 315C219.7 309.6 229.8 302.4 239.5 295C276 270 334.8 240 333.4 179.5C332.6 153 324.5 128.2 309 108.8C290 84.9 261.5 70 231 68.2C182.4 65.3 137.2 90.2 113 132.3C101.6 152.2 97.4 174.8 80 191C69.2 201 54.9 207.6 40 208.2C36 208.3 32.4 208.3 28.9 208Z';
export const BOUCHE = [233, 252]; // là où la bulle tient (repère du logo)
const GOMME = 'M-6 -27C6 -33 17 -24 27 -29C38 -34 45 -20 39 -10C35 -3 47 4 45 14C43 25 30 21 24 28C18 36 6 37 0 29C-6 22 -19 27 -24 17C-28 8 -17 3 -20 -6C-23 -16 -16 -22 -6 -27Z';

// dessin de la créature ; etat 'dort' : yeux fermés
export function dessine(etat) {
  const s = svg('svg', { viewBox: '0 0 420 420', class: 'creature', 'aria-hidden': 'true' }), g = svg('g', { class: 'corps' }, s);
  svg('path', { d: CORPS, fill: 'var(--creme)' }, g);
  svg('ellipse', { cx: BOUCHE[0] + 14, cy: BOUCHE[1] + 2, rx: 11, ry: 14, fill: 'var(--prune)', class: 'bouche' }, g);
  const y = svg('g', { class: 'yeux' }, g);
  if (etat === 'dort') for (const d of ['M196 158Q216 178 238 160', 'M256 141Q273 158 291 143']) svg('path', { d, fill: 'none', stroke: 'var(--prune)', 'stroke-width': 9, 'stroke-linecap': 'round' }, y);
  else for (const [cx, cy, rx, ry] of [[217.2, 158.9, 17.9, 39.6], [272.6, 141.7, 14.9, 33.9]]) { const o = svg('g', { class: 'oeil' }, y); svg('ellipse', { cx, cy, rx, ry, transform: `rotate(-11.6 ${cx} ${cy})`, fill: 'var(--prune)' }, o); }
  svg('path', { d: GOMME, fill: 'var(--rose)', class: 'collee', transform: `translate(${BOUCHE[0] + 8} ${BOUCHE[1]})` }, svg('g', { class: 'colle' }, g));
  if (etat === 'logo') { svg('circle', { cx: 300, cy: 253, r: 78, fill: 'var(--prune)' }, s); svg('circle', { cx: 308, cy: 256.5, r: 77.500, fill: 'var(--rose)' }, s); }
  return s;
}

// regard et clignements, communs à toutes les créatures de la page
let vise = null;
export function regard() {
  const ici = () => [...document.querySelectorAll('.creature .yeux')].filter((e) => e.getClientRects().length);
  const pose = (x, y) => { for (const e of ici()) { const r = e.closest('svg').getBoundingClientRect(), a = x == null ? 0 : x - (r.left + r.width * 0.58), b = x == null ? 0 : y - (r.top + r.height * 0.36), l = Math.hypot(a, b) || 1, k = Math.min(1, l / 160); const m = e.closest('.miroir') ? -1 : 1; e.style.transform = x == null ? '' : `translate(${((a / l) * 7 * k * m).toFixed(1)}px,${((b / l) * 6 * k).toFixed(1)}px)`; } };
  addEventListener('pointermove', (e) => { pose(e.clientX, e.clientY); clearTimeout(vise); vise = setTimeout(() => pose(null), 2600); }, { passive: true });
  addEventListener('pointerdown', (e) => { pose(e.clientX, e.clientY); clearTimeout(vise); vise = setTimeout(() => pose(null), 1600); }, { passive: true });
  if (calme.matches) return;
  const cligne = () => { if (!document.hidden) { for (const y of ici()) { const s = y.closest('svg'); s.classList.add('cligne'); setTimeout(() => s.classList.remove('cligne'), 120); } } setTimeout(cligne, Math.random() < 0.2 ? 260 : 2600 + Math.random() * 3800); };
  setTimeout(cligne, 1800);
}

// ---------- la grande scène de l'accueil : créature + bulle dont la surface suit le nombre de joueurs
const BASE = { l: 390, h: 440, s: 0.71, ox: -6, oy: -40, R: 146, phi: 62, mini: 62 }; // mesures sur un écran de 390 de large, tout est mis à l'échelle ensuite
export class Scene {
  constructor(hote, texte) {
    this.hote = hote; const d = (c, p) => { const e = document.createElement('div'); e.className = c; p.append(e); return e; };
    this.anneau = svg('svg', { class: 'anneau', 'aria-hidden': 'true' }, hote); this.cercle = svg('circle', { class: 'rec' }, this.anneau); this.arc = svg('path', { id: 'arc-record', fill: 'none' }, this.anneau); const t = svg('text', {}, this.anneau); this.mot = svg('textPath', { href: '#arc-record', startOffset: '50%', 'text-anchor': 'middle' }, t);
    this.bete = dessine(); hote.append(this.bete);
    this.souffle = d('souffle', hote); this.croissant = d('croissant', this.souffle); this.dessous = d('nb dessous', this.souffle); this.peau = d('peau', this.souffle); this.dessus = d('nb dessus', this.peau);
    for (const n of [this.dessous, this.dessus]) { n.setAttribute('aria-hidden', 'true'); d('v', n); d('l', n).textContent = 'joueurs en ligne'; }
    this.eclats = d('eclats', hote); this.bouton = document.createElement('button'); this.bouton.className = 'touche'; this.bouton.type = 'button'; this.bouton.setAttribute('aria-label', 'Faire éclater la bulle'); hote.append(this.bouton); this.bouton.addEventListener('click', () => this.eclate());
    this.r = 0; this.v = 0; this.o = 0; this.ov = 0; this.but = 0; this.n = null; this.rec = null; this.mode = 'charge'; this.t = 0; this.visible = true;
    new ResizeObserver(() => this.mesure()).observe(hote); new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; hote.classList.toggle('repos', !this.visible); if (this.visible) this.lance(); }).observe(hote);
    this.mesure(); this.lance();
  }
  mesure() {
    const W = this.hote.clientWidth, H = this.hote.clientHeight; if (!W || !H) return; const u = Math.min(W / BASE.l, H / BASE.h), dx = (W - BASE.l * u) / 2, dy = Math.max(0, (H - BASE.h * u) / 2), s = BASE.s * u; this.u = u; this.R = BASE.R * u; this.mini = BASE.mini * u;
    this.M = [dx + BASE.ox * u + BOUCHE[0] * s, dy + BASE.oy * u + BOUCHE[1] * s]; this.bete.style.cssText = `width:${420 * s}px;height:${420 * s}px;left:${dx + BASE.ox * u}px;top:${dy + BASE.oy * u}px`; this.hote.style.setProperty('--u', u.toFixed(4)); this.hote.style.setProperty('--gx', dx + 'px'); this.hote.style.setProperty('--gy', dy + 'px');
    this.souffle.style.transformOrigin = `${this.M[0]}px ${this.M[1]}px`; this.anneau.setAttribute('viewBox', `0 0 ${W} ${H}`); this.anneau.setAttribute('width', W); this.anneau.setAttribute('height', H);
    const [cx, cy] = this.centre(this.R), q = this.R + (u > 1.2 ? 24 : 17); this.cercle.setAttribute('cx', cx); this.cercle.setAttribute('cy', cy); this.cercle.setAttribute('r', this.R); this.arc.setAttribute('d', `M${cx - q} ${cy}A${q} ${q} 0 0 0 ${cx + q} ${cy}`);
    if (this.n != null) { this.but = this.rayon(this.n); if (this.mode === 'pose') this.r = this.but; this.chiffre(); } this.peint(); }
  // plus la bulle est grosse, plus elle pèse : elle descend de la bouche
  centre(r) { const a = (BASE.phi * Math.min(1, 0.05 + r / (this.R * 0.6)) * Math.PI) / 180; return [this.M[0] + r * Math.cos(a), this.M[1] + r * Math.sin(a)]; }
  rayon(n) { return Math.max(this.mini, this.R * Math.sqrt(Math.min(1, n / Math.max(1, this.rec)))); } // surface proportionnelle au nombre de joueurs
  chiffre(txt) { const v = this.dessus.firstChild, w = this.dessous.firstChild; if (txt != null) { v.textContent = w.textContent = txt; } const L = Math.max(1, String(this.lg || v.textContent).length), r = this.but, petite = r < 92 * this.u, t = Math.min(r * (petite ? 0.8 : 0.98), (r * 1.62) / (L * (this.large || 0.6))); this.hote.classList.toggle('petite', petite); if (!this.taille || Math.abs(t / this.taille - 1) > 0.05 || !this.fixe) { this.taille = t; for (const n of [this.dessus, this.dessous]) n.style.setProperty('--t', t.toFixed(1) + 'px'); } const [x, y] = this.centre(r); for (const n of [this.dessus, this.dessous]) n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; Object.assign(this.bouton.style, { width: 2 * r + 'px', height: 2 * r + 'px', left: x - r + 'px', top: y - r + 'px' }); }
  montre(n, rec, texte, mot) { // nouveau nombre ; la bulle rejoint sa taille toute seule
    const av = this.n; this.n = n; this.rec = rec; this.lg = texte; this.but = this.rayon(n); this.mot.textContent = mot || ''; this.chiffre(); this.hote.classList.add('pret');
    if (this.mode === 'charge') { this.mode = 'pose'; if (calme.matches) this.r = this.but; } else if (av != null && n > av && !calme.matches) { this.v += this.R * 0.9; this.ov += 1.1; } if (calme.matches) this.r = this.but; this.lance(); }
  lance() { if (this.fil || document.hidden) { if (document.hidden) document.addEventListener('visibilitychange', () => this.lance(), { once: true }); return; } this.t = performance.now(); const pas = (t) => { const dt = Math.min(0.032, (t - this.t) / 1e3); this.t = t; const bouge = this.avance(dt, t); this.peint(); this.fil = bouge && this.visible && !document.hidden ? requestAnimationFrame(pas) : 0; if (!this.fil && document.hidden) document.addEventListener('visibilitychange', () => this.lance(), { once: true }); }; this.fil = requestAnimationFrame(pas); }
  avance(dt, t) {
    if (this.mode === 'charge') { this.r = this.u ? (calme.matches ? 44 : 34 + 16 * Math.sin(t / 420)) * this.u : 0; this.o = calme.matches ? 0 : 0.03 * Math.sin(t / 190); return !calme.matches; }
    if (this.mode === 'vide') { this.r = 0; return false; }
    for (let i = 0; i < 2; i++) { const h = dt / 2; this.v += ((this.but - this.r) * 95 - this.v * 10.5) * h; this.r = Math.max(0, this.r + this.v * h); this.ov += (-this.o * 210 - this.ov * 6.5) * h; this.o += this.ov * h; }
    if (Math.abs(this.but - this.r) < 0.15 && Math.abs(this.v) < 1 && Math.abs(this.o) < 0.0008 && Math.abs(this.ov) < 0.01) { this.r = this.but; this.v = this.o = this.ov = 0; return false; } return true; }
  peint() { if (!this.M) return; const [x, y] = this.centre(this.r), o = this.o + Math.max(-0.06, Math.min(0.06, this.v / 9000)), a = Math.max(0, this.r * (1 + o)), b = Math.max(0, this.r * (1 - o)); this.peau.style.clipPath = `ellipse(${a.toFixed(2)}px ${b.toFixed(2)}px at ${x.toFixed(2)}px ${y.toFixed(2)}px)`; const k = Math.min(9 * this.u * 0.71, this.r * 0.12); this.croissant.style.clipPath = `ellipse(${(a + k * 0.2).toFixed(2)}px ${(b + k * 0.2).toFixed(2)}px at ${(x - k).toFixed(2)}px ${(y - k * 0.35).toFixed(2)}px)`; }
  // le petit plaisir : elle éclate, colle au museau, la créature mâche et souffle de nouveau
  eclate() {
    if (this.mode !== 'pose') return; const [cx, cy] = this.centre(this.r), r = this.r; if (calme.matches) { this.peau.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], 500); return; }
    this.mode = 'vide'; this.r = this.v = this.o = this.ov = 0; this.peint(); this.hote.classList.add('pouf'); const E = this.eclats; E.replaceChildren();
    const s = svg('svg', { viewBox: '-130 -130 260 260', class: 'dechire' }, E); Object.assign(s.style, { width: 2.6 * r + 'px', height: 2.6 * r + 'px', left: cx - 1.3 * r + 'px', top: cy - 1.3 * r + 'px' }); const N = 11, P = []; for (let i = 0; i < N * 2; i++) { const a = (i / (N * 2)) * 2 * Math.PI + 0.2, q = i % 2 ? 74 + Math.random() * 10 : 108 + Math.random() * 20; P.push([q * Math.cos(a), q * Math.sin(a)]); } let d = ''; P.forEach((p, i) => { const n = P[(i + 1) % P.length], m = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]; d += (i ? '' : `M${m.map((v) => v.toFixed(1))}`) + ''; const z = P[(i + 2) % P.length], w = [(n[0] + z[0]) / 2, (n[1] + z[1]) / 2]; d += `Q${n.map((v) => v.toFixed(1))} ${w.map((v) => v.toFixed(1))}`; }); svg('path', { d: d + 'Z M56 0A56 56 0 1 0 -56 0A56 56 0 1 0 56 0Z', fill: 'var(--rose)', 'fill-rule': 'evenodd' }, s);
    s.animate([{ transform: 'scale(.92)', opacity: 1 }, { transform: 'scale(1.14)', opacity: 1, offset: 0.99 }, { transform: 'scale(1.14)', opacity: 0 }], { duration: 130, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' });
    for (let i = 0; i < 13; i++) { const a = (i / 13) * 2 * Math.PI + Math.random() * 0.4, e = document.createElement('i'), t = r * (0.09 + Math.random() * 0.13), x = cx + r * 0.9 * Math.cos(a), y = cy + r * 0.9 * Math.sin(a), l = r * (0.35 + Math.random() * 0.5); e.style.cssText = `width:${t * 2}px;height:${t * (1.3 + Math.random())}px;left:${x - t}px;top:${y - t * 0.8}px`; E.append(e); const X = l * Math.cos(a), Y = l * Math.sin(a), rot = (a * 180) / Math.PI;
      e.animate([{ transform: `rotate(${rot}deg) scale(1)` }, { transform: `translate(${X}px,${Y - 8}px) rotate(${rot + 40}deg) scale(1)`, offset: 0.4, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${X * 1.25}px,${Y + r * 0.7}px) rotate(${rot + 130}deg) scale(0)` }], { duration: 560 + Math.random() * 260, easing: 'cubic-bezier(.1,.8,.4,1)', fill: 'forwards' }); }
    clearTimeout(this.suite); this.suite = setTimeout(() => { this.hote.classList.remove('pouf'); E.replaceChildren(); this.mode = 'pose'; this.r = 4; this.v = 0; this.ov = 1.6; this.lance(); }, 1150);
  }
  panne() { this.mode = 'vide'; this.r = 0; this.peint(); this.hote.classList.add('rate'); }
  recharge() { this.hote.classList.remove('rate'); this.mode = 'charge'; this.lance(); }
}
