// Vitrine, l'accueil : le mur d'affiches (ordinateur) ou une affiche par écran (téléphone). Le groupe a le même contenu des deux côtés.
import { banque } from '../commun/banque.js';
import { origine } from '../commun/origine.js';
import { f, suite } from '../commun/donnees.js';
import { $, CRAIE, N, NOIR, RESERVE, T, adresse, bord, borne, cadre, calme, derniere, encre, etat, fraicheur, h, haut, heure, icone, image, largeur, largeurTexte, lignes, periodes, pluriel, roule, somme, sommeil, surs, teinte, tendance } from './base.js';
import { pile, silhouette } from './dessins.js';

const boutonChercher = (texte = 'Chercher') => h('button.chercher', { type: 'button', texte, onclick: () => dispatchEvent(new Event('vitrine-chercher')) });

function groupe(tel) {
  const m = etat.m, t = m.total, nb = h('b.nb.groupe-nb', { texte: '–' }), dit = h('p.compare'), dessin = h(''), releve = h('p');
  const courbe = pile(dessin, () => (tel ? borne(86, innerHeight * 0.15, 150) : borne(130, innerHeight * 0.19, 230)));
  const e = h('section.groupe' + (m.ouvert ? '' : '.ferme'), { 'aria-label': 'Le groupe' },
    h('.marque', {}, image('../img/groupe.png', null, { width: 40, height: 40 }), h('h1', { texte: m.groupe?.nom || 'Che-wing Industries' }), tel && boutonChercher()),
    !tel && h('nav.liens-haut', { 'aria-label': 'Pages' }, h('a', { href: adresse('journal'), texte: 'Journal' }), h('a', { href: adresse('comparer'), texte: 'Comparer' }), h('span', {}, boutonChercher(), h('kbd', { texte: '/' }))),
    h('.tete', {}, nb, dit), h('.vagues', {}, h('.barre', {}, h('h2', { texte: 'Qui jouait' }), periodes(() => courbe.maj(true))), dessin), argent(), bouge(tel ? 2 : 3), !tel && banque(m), !tel && m.ouvert && origine(m, null, { lien: (g) => adresse('jeu=' + g.id), sansJours: true }),
    !tel && h('footer.pied', {}, releve, h('a', { href: '../' + suite(), texte: 'Changer de design' })));
  function taille() { const L = tel ? innerWidth - 80 : e.clientWidth - 52, l = largeur(N(t.enligne)), F = Math.min(L / Math.max(l - 0.05, 0.8), innerHeight * (tel ? (innerHeight < 650 ? 0.21 : innerHeight < 760 ? 0.24 : 0.27) : 0.34)); nb.style.fontSize = F + 'px'; nb.style.marginLeft = bord(N(t.enligne)) * F + 'px'; }
  return { e, taille, releve, maj() { taille(); roule(nb, t.enligne); lignes(dit, `${pluriel(t.enligne, 'joueur', 'joueurs')} en ligne ${fraicheur()}`, t.delta != null && `${f.delta(t.delta)} par rapport à hier, même heure (${N(t.hier)})`); courbe.maj(); releve.textContent = `Relevé de ${heure(m.maj)}`; } };
}
function argent() {
  const m = etat.m, t = m.total; if (!m.ouvert) return h('p.reserve', { texte: RESERVE() });
  const d = t.robux[t.robux.length - 1], auj = m.jeux.some((g) => g.prive.robuxHeures.some((p) => p[0] >= new Date().setHours(0, 0, 0, 0)));
  return h('section.robux', { 'aria-label': 'Robux gagnés' }, h('', {}, h('b.nb', { texte: N(d ? d[1] : null) }), h('p', { texte: `Robux ${d ? f.quel(d[0]) : ''}${auj ? `, ${N(t.robuxAuj)} aujourd’hui` : ''}` })), h('', {}, h('b.nb', { texte: N(t.robux.length ? t.robux7 : null) }), h('p', { texte: 'en 7 jours' })));
}
function bouge(n) {
  const m = etat.m, L = m.essentiel(n + 1).filter((p) => p.jeu).slice(0, n), d = m.journal[0];
  return h('section.nouvelles', { 'aria-label': 'Ce qui a bougé' }, h('.barre', {}, h('h2', { texte: 'Ce qui a bougé' }), h('a.vers', { href: adresse('journal'), texte: 'Journal' })),
    h('ul.bouge', {}, L.map((p) => h('li', {}, h('a', { href: adresse('jeu=' + p.jeu.id) }, image(p.jeu.icone, p.jeu), h('span', {}, h('b', { texte: p.jeu.nom + '. ' }), T(p.texte))))), d && h('li.maj', {}, h('a', { href: adresse('journal') }, image(d.jeu.icone, d.jeu), h('span', {}, h('b', { texte: `${d.jeu.nom}${d.version ? ' ' + d.version : ''}, ${f.ilya(d.t)}. ` }), d.auto ? 'Mise à jour en ligne.' : T(d.titre))))));
}

// ---------- ordinateur : les affiches se recouvrent ; on ne déplace que des calques (transform), jamais la mise en page
export function mur(accueil) {
  const m = etat.m, CAP = haut(), G = groupe(false), scene = h('nav.mur.depart', { 'aria-label': 'Les jeux' }), page = h('.mur-page', {}, G.e, scene); let ouvert = null, dernier = '', geo = [], depart = true; accueil.replaceChildren(page);
  const B = new Map(m.jeux.map((g) => [g.id, bande(g)])); for (const g of m.jeux) scene.append(B.get(g.id).e);
  function bande(g) {
    const o = { g, img: h('.b-img', {}, image(g.icone, g)), nuit: h('.b-nuit'), aplat: h('.b-aplat', {}, h('i.trame')), dos: h('span.b-dos', { 'aria-hidden': 'true' }), nom: h('h2.b-nom.titre', { texte: g.nom }), nb: h('b.b-nb.nb', { texte: '–' }), tend: h('p.b-tend'), stats: h('ul.b-stats'), sil: h('.sil'), sl: '' };
    o.plus = h('.b-plus', {}, o.stats, o.sil); o.e = h('a.bande', { ...teinte(g), href: adresse('jeu=' + g.id), onfocus: () => { if (o.e.matches(':focus-visible')) choisis(g.id); }, onblur: () => choisis(null) }, o.img, o.nuit, o.aplat, o.dos, o.nom, o.nb, o.tend, o.plus); return o; }
  function largeurs(A, repos) {
    const L = m.jeux, tot = m.total.enligne, base = L.map((g) => (g.enligne > 0 ? borne(84, A * 0.085, 170) : borne(50, A * 0.052, 100))), k = Math.min(1, A / somme(base)), reste = Math.max(0, A - somme(base)), w = L.map((g, i) => base[i] * k + (tot ? (reste * g.enligne) / tot : reste / L.length)), o = L.findIndex((g) => g.id === ouvert); if (o < 0 || repos) return w;
    const W = Math.max(w[o], borne(430, A * 0.45, 720)), min = 44, q = Math.max(0, (A - W - min * (L.length - 1)) / (A - w[o] - min * (L.length - 1))); return w.map((x, i) => (i === o ? W : min + (x - min) * q)); }
  function place() {
    const A = scene.clientWidth, Hh = scene.clientHeight; if (!A) return; const w = largeurs(A), repos = largeurs(A, true), F = Math.min(340, Hh * 0.33), hs = borne(70, Hh * 0.13, 150); let x = 0; geo = [];
    m.jeux.forEach((g, i) => {
      const b = B.get(g.id), W = depart ? A / m.jeux.length : w[i], dort = !g.enligne, mode = g.id === ouvert ? 'ouvert' : W >= 190 ? 'large' : 'dos', c = cadre(g), nbL = largeur(N(g.enligne)) * F, pad = mode === 'dos' ? 10 : 20;
      // un chiffre seul n'est jamais plus gros que deux chiffres : la taille suit la largeur, donc les joueurs
      const nbM = Math.max(nbL, largeur('00') * F), k = mode === 'ouvert' ? Math.min(1, (W * 0.56) / nbL) : Math.min(1, (W - pad * 2) / nbM), cap = F * CAP * k, basO = 20 + hs + 20 + 26, nomL = largeur(g.nom) * 42, kn = Math.min(1, (W - 40) / nomL), hNom = 34 * kn, basL = 80;
      const besoin = mode === 'ouvert' ? basO + cap + 18 + hNom + 44 : basL + cap + 18 + hNom + 44, hi = mode === 'dos' ? W * 1.7 : Math.min(Hh - besoin, mode === 'ouvert' ? 620 : W * 1.7, 700);
      const S = Math.max(W, (hi + 10) / c.b), ix = borne(W - S, W / 2 - c.x * S, 0), iy = borne(Math.min(0, hi + 10 - S * c.b), hi / 2 - c.y * S, 0), yn = mode === 'ouvert' ? basO : mode === 'dos' ? 20 : basL;
      b.e.dataset.mode = mode; b.e.classList.toggle('serre', W < 260); b.e.classList.toggle('dort', dort); b.e.classList.toggle('fine', repos[i] < 190); b.e.style.zIndex = i + 1; b.e.style.transform = `translateX(${x}px)`; b.img.style.transform = `translate(${ix}px,${iy}px) scale(${S / 640})`; b.nuit.style.opacity = dort ? (mode === 'ouvert' ? 0.1 : 0.3) : 0; b.aplat.style.transform = `translateY(${depart ? 0 : hi}px)`;
      const df = dort ? 36 : 46; b.dos.style.setProperty('--df', df + 'px'); b.dos.style.transform = `translate(${(W - df) / 2}px,${W * 1.7 + 16}px)`; const hd = Hh - W * 1.7 - 40 - (dort ? 0 : cap + 16); b.dos.style.height = hd + 'px'; if (b.dos.lastChild?.tagName === 'SMALL') b.dos.lastChild.hidden = largeur(g.nom) * df + largeurTexte(b.dos.lastChild.textContent, 14, 500) + 30 > hd;
      b.nb.style.fontSize = F + 'px'; b.nb.style.transform = `translate(${mode === 'dos' ? (W - nbL * k) / 2 : pad + bord(N(g.enligne)) * F * k}px,${-yn}px) scale(${k})`; b.nom.style.transform = `translate(${mode === 'dos' ? 10 : 20}px,${-(yn + cap + 18)}px) scale(${mode === 'dos' ? 0.8 : kn})`;
      if (mode === 'ouvert') { b.stats.style.cssText = `left:${20 + nbL * k + 24}px;bottom:${basO}px;height:${cap}px;width:${W - 40 - nbL * k - 20}px`; b.sil.style.width = W - 40 + 'px'; const sig = [Math.round(W), hs, g.enligne].join(); if (b.sl !== sig) { b.sl = sig; silhouette(b.sil, g, W - 40, hs); } }
      geo.push([x, x + W, g.id]); x += W; }); }
  function chiffres() {
    for (const g of m.jeux) {
      const b = B.get(g.id), t = tendance(g), r = g.resume, L = []; roule(b.nb, g.enligne); b.dos.replaceChildren(h('b', { texte: g.nom }), g.derniere ? h('small', { texte: `${g.version ? g.version + ', ' : ''}${f.ilya(g.derniere)}` }) : ''); b.tend.replaceChildren(t ? h('b', { texte: g.delta == null ? T(t) : T(f.delta(g.delta)) + ' en un jour' }) : '', h('span.long', { texte: derniere(g, true) }), g.derniere ? h('span.court', { texte: (g.version ? g.version + ', ' : '') + f.ilya(g.derniere) }) : '');
      b.e.setAttribute('aria-label', `${g.nom} : ${g.enligne ? `${N(g.enligne)} ${pluriel(g.enligne, 'joueur', 'joueurs')} en ligne${t ? ', ' + t : ''}` : 'personne en ce moment'}. ${derniere(g)}`);
      if (g.enligne) { if (g.delta != null) L.push([f.delta(g.delta), 'par rapport à hier, même heure']); else if (g.hier != null) L.push([N(g.hier), 'hier, même heure']); if (surs(g).pic) L.push([N(g.pic24), 'au plus haut en 24 h']); } else { const p = [...g.picsJour].reverse().find((q) => q[1] > 0); if (p) L.push([N(p[1]), `au plus haut ${f.quel(p[0])}`]); if (r?.joueursHier != null) L.push([N(r.joueursHier), `${pluriel(r.joueursHier, 'joueur', 'joueurs')} ${r.quand}`]); else L.push([N(g.visites), 'visites depuis le début']); }
      if (g.derniere) L.push([g.version || f.ilya(g.derniere).replace('il y a ', ''), g.version ? 'mis à jour ' + f.ilya(g.derniere) : 'depuis la dernière mise à jour']); b.stats.replaceChildren(...L.map(([v, n]) => h('li', {}, h('b.nb', { texte: T(v) }), h('span', { texte: n })))); } }
  function choisis(id) { if (id === ouvert) return; ouvert = id; place(); }
  // la bande est cherchée dans la géométrie visée, pas sous le pointeur : rien ne tremble pendant le mouvement
  scene.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const X = e.clientX - scene.getBoundingClientRect().left, p = X + ',' + e.clientY; if (p === dernier) return; dernier = p; const c = geo.find((z) => X >= z[0] && X < z[1]); if (c) choisis(c[2]); }); scene.addEventListener('pointerleave', () => choisis(null));
  const RO = new ResizeObserver(() => { G.taille(); place(); }); RO.observe(scene); const leve = () => { if (depart) { depart = false; place(); setTimeout(() => scene.classList.remove('depart'), calme.matches ? 0 : 340); } };
  G.maj(); chiffres(); place(); scene.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(leve)); setTimeout(leve, 200);
  return { maj() { G.maj(); chiffres(); place(); }, garde: () => scrollY, rends: (y) => { ouvert = null; place(); scrollTo(0, y); }, fin: () => RO.disconnect(), reperes(id) { const b = B.get(id); return b && { image: b.img, aplat: b.aplat, nb: b.nb }; } };
}

// ---------- téléphone : une affiche par écran, et la table des matières dont la hauteur dit qui a du monde
export function fil(accueil) {
  const m = etat.m, G = groupe(true), defile = h('.fil', { tabindex: -1 }, G.e, m.banque && h('.or-ecran', {}, banque(m)), m.ouvert && ((o) => o && h('.or-ecran', {}, o))(origine(m, null, { lien: (g) => adresse('jeu=' + g.id) }))), table = h('nav.table', { 'aria-label': 'Aller à un jeu' }), A = new Map(); accueil.replaceChildren(defile, table);
  const va = (e) => { const d = Math.abs(e.offsetTop - defile.scrollTop) / innerHeight; defile.scrollTo({ top: e.offsetTop, behavior: d > 1.5 || calme.matches ? 'instant' : 'smooth' }); };
  const t0 = h('button.tranche', { type: 'button', 'aria-label': 'Le groupe', '--c': NOIR, '--e': CRAIE, onclick: () => va(G.e) }, h('.t-img', {}, image('../img/groupe.png', null, { style: 'width:100%;height:100%;object-fit:cover' }))); table.append(t0);
  for (const g of m.jeux) { const o = { g, nb: h('b.nb', { texte: '–' }), dit: h('p.dit'), sil: h('.sil'), tnb: h('b.nb') }; o.e = h('a.affiche', { ...teinte(g), href: adresse('jeu=' + g.id), 'data-id': g.id }, h('.a-img', {}, icone(g)), h('.a-aplat', {}, h('i.trame'), h('h2.titre', { texte: g.nom }), o.nb, o.dit, o.sil, h('p.suite', { texte: 'Tous ses chiffres' }))); o.t = h('button.tranche', { type: 'button', ...teinte(g), onclick: () => va(o.e) }, h('.t-img', {}, icone(g)), o.tnb); A.set(g.id, o); }
  const generique = h('footer.generique', {}, h('nav', { 'aria-label': 'Pages' }, h('a.titre', { href: adresse('journal'), texte: 'Journal des mises à jour' }), h('a.titre', { href: adresse('comparer'), texte: 'Comparer les jeux' }), h('a.titre', { href: '../' + suite(), texte: 'Changer de design' })), G.releve);
  const ordre = () => { for (const g of m.jeux) { const o = A.get(g.id); defile.append(o.e); table.append(o.t); } defile.append(generique); }; ordre();
  const IO = new IntersectionObserver((L) => { for (const x of L) if (x.isIntersecting) { x.target.classList.add('vu'); for (const b of table.children) b.setAttribute('aria-current', false); (x.target === G.e ? t0 : A.get(+x.target.dataset.id)?.t)?.setAttribute('aria-current', true); } else x.target.classList.remove('vu'); }, { root: defile, threshold: 0.6 }); IO.observe(G.e); for (const o of A.values()) IO.observe(o.e);
  function maj() {
    G.maj(); const seul = !m.total.enligne;
    for (const g of m.jeux) {
      const o = A.get(g.id), dort = !g.enligne, n = N(g.enligne), F = Math.min((innerWidth - 80) / Math.max(0.8, largeur(n) - 0.05), innerHeight * 0.27) * (dort ? 0.6 : 1); o.e.classList.toggle('dort', dort); o.t.classList.toggle('dort', dort); o.t.style.flexGrow = seul ? 1 : g.enligne; o.tnb.hidden = dort; o.tnb.textContent = n; o.t.setAttribute('aria-label', `${g.nom}, ${dort ? 'personne' : n + ' en ligne'}`);
      o.nb.style.setProperty('--f', F + 'px'); o.nb.style.marginLeft = bord(n) * F + 'px'; roule(o.nb, g.enligne); lignes(o.dit, dort ? `Personne ${fraicheur()}` : `${pluriel(g.enligne, 'joueur', 'joueurs')} en ligne ${fraicheur()}`, dort ? sommeil(g) : tendance(g), derniere(g, true)); o.sil.hidden = dort && !m.courbe(g, 1).some((p) => p[1] > 0); if (!o.sil.hidden) silhouette(o.sil, g, innerWidth - 80, borne(44, innerHeight * 0.1, 96)); }
    // si le classement change, on ne range que lorsque personne n'est en train de faire défiler
    if (defile.scrollTop < 10 && m.jeux.some((g, i) => +defile.querySelectorAll('.affiche')[i]?.dataset.id !== g.id)) ordre(); }
  let w0 = 0; const RO = new ResizeObserver(() => { const w = innerWidth + 'x' + innerHeight; if (w !== w0) { w0 = w; maj(); } }); maj(); RO.observe(defile);
  return { maj, garde: () => defile.scrollTop, rends: (y) => { defile.scrollTo({ top: y, behavior: 'instant' }); }, fin: () => { IO.disconnect(); RO.disconnect(); }, reperes(id) { const o = A.get(id); return o && { image: $('.a-img', o.e), aplat: $('.a-aplat', o.e), nb: o.nb }; } };
}
