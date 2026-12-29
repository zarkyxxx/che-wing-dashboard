// La page d'un jeu : on est entré dans sa bulle.
import { f, suite } from '../commun/donnees.js';
import { compte } from '../commun/graph.js';
import { dessine } from './creature.js';
import { gomme } from './gomme.js';
import { journalDuJeu } from './journal.js';
import { h, boule, etat, lien, choix, DUREES, marge, phraseCoffre, compare, maj, quoi, chiffre, signe, typo, somme, fin, H, J, NB } from './outils.js';

export function robux(R, auj, combien = 28, evenements) { // R : jours complets
  const d = fin(R), s7 = somme(R.slice(-7)), hote = h('div'); if (!d || !somme(R)) return [h('p.calme', 'Aucun Robux gagné pour l’instant.')];
  requestAnimationFrame(() => gomme(hote, { type: 'dragees', points: R.slice(-combien), pas: J, nom: 'Robux par jour', unite: 'Robux', hauteur: etat.grand ? 230 : 190, evenements, dents: false }));
  return [h('div.duo', h('p', h('b', f.n(d[1])), h('span', `Robux ${f.quel(d[0])}`)), h('p', h('b', f.n(s7)), h('span', 'sur 7 jours'))), auj ? h('p.sous', `Aujourd’hui, pour l’instant${NB}: ${f.n(auj)}`) : null, hote]; }
// sur 100 nouveaux joueurs, combien reviennent : cent boules de gomme
function cent(v) { const n = Math.round(v * 100), g = h('div.cent', { role: 'img', 'aria-label': `${n} sur 100` }); for (let i = 0; i < 100; i++) g.append(h(i < n ? 'i.oui' : 'i')); return g; }
const revient = (v, texte, mot) => h('div.revient', v == null ? null : [cent(v), h('b', v > 0 && v < 0.005 ? 'moins de 1' : f.n(v * 100), h('small', ' sur 100'))], ...quoi(texte, mot), v == null ? h('p.manque', 'Pas encore assez de joueurs pour le savoir.') : null);
const mot = (n) => (n > 1 ? 'joueurs en ligne' : n ? 'joueur en ligne' : 'personne en ce moment');

export function fiche(id, hote0) {
  const m = etat.m, g = m.jeu(id), P = g.prive, r = g.resume, bord = marge(), apres = [], mois = (L) => (L || []).slice(-28), rep = (j) => m.reperes(g, j).map((e) => ({ t: e.t, nom: typo(e.nom) }));
  const n = h('b.nombre'), l = h('span'), d = h('p.tend'), u = h('p.tend.maj'), disque = h('div.disque');
  const tete = h('header.dedans', h('div.miroir', dessine(g.enligne ? '' : 'dort')), disque, h('div.contenu', lien('a.retour', '', null, signe('gauche'), 'Tous les jeux'), h('div.qui', boule(g), h('h1', g.nom)), h('p.direct', n, ' ', l), d, u));
  // la courbe principale
  const hote = h('div.bord'), pts = (v) => (v === 28 ? mois(g.picsJour) : m.courbe(g, v)), plein = (v) => pts(v).some((p) => p[1] > 0); let duree = [1, 7, 28].find((v) => plein(v) && pts(v).length > 2) || [1, 7, 28].find(plein) || 1, courbe = null;
  const nomRecord = () => `${m.ouvert ? 'record' : 'plus haut relevé'}${g.record.v ? ', ' + f.quel(g.record.t) : ''}`;
  const trace = (v) => { duree = v; const o = { pas: v === 28 ? J : H, nom: v === 28 ? 'Le plus de joueurs en même temps, jour par jour' : 'Joueurs en ligne', fin: v !== 28, evenements: rep(v), dents: rep(v).length < 16, bord: marge() }; if (!plein(v)) { hote.replaceChildren(h('p.plat', { 1: 'Personne depuis 24 heures.', 7: 'Personne depuis 7 jours.', 28: 'Personne depuis 4 semaines.' }[v])); courbe = null; } else if (courbe) courbe.maj(pts(v), o); else courbe = gomme(hote, { points: pts(v), unite: 'joueurs', hauteur: etat.grand ? 290 : 230, ...o }); };
  const S = [h('nav.liens.large', { 'aria-label': 'Liens du jeu' }, h('a', { href: g.lien, target: '_blank', rel: 'noopener' }, 'Page du jeu'), h('a', { href: g.stats, target: '_blank', rel: 'noopener' }, 'Creator Hub'), lien('a', 'comparer', [g, ...m.jeux.filter((x) => x !== g)].slice(0, 2).map((x) => x.id).join(','), 'Comparer')),
    h('section.large.s-courbe', h('div.titre', h('h2', 'Les joueurs'), choix(DUREES, duree, trace, 'Durée de la courbe')), hote, h('div.faits', chiffre(f.n(g.pic24), 'pic sur 24 h', 'pic24'), chiffre(g.record.v ? f.n(g.record.v) : '–', nomRecord(), 'record'))), journalDuJeu(g)];
  if (P) {
    const Jr = mois(P.joueurs), dj = fin(Jr), hj = h('div');
    S.push(h('section.s-jour', h('h2', 'Combien par jour'), dj ? [h('div.faits', chiffre(f.n(dj[1]), `joueur${dj[1] > 1 ? 's' : ''} ${f.quel(dj[0])}`, 'joueurs', r.joueursAvant >= 1 && P.joueurs.length > 7 ? `${f.n(r.joueursAvant)} par jour la semaine d’avant` : null)), hj] : h('p.calme', 'Pas encore de journée complète.')));
    if (somme(Jr) > 0) apres.push(() => gomme(hj, { type: 'dragees', points: Jr, pas: J, nom: 'Joueurs par jour', unite: 'joueurs', hauteur: etat.grand ? 230 : 190, evenements: rep(28), dents: false }));
    const pj = P.payeurs.length ? fin(P.payeurs) : null; S.push(h('section.s-robux', h('h2', 'Robux gagnés'), robux(mois(P.robux), r.robuxAuj, 28, rep(28)), pj && somme(P.robux) > 0 ? h('div.faits', chiffre(f.n(pj[1]), `${pj[1] > 1 ? 'personnes ont' : 'personne a'} acheté ${f.quel(pj[0])}`, 'payeurs')) : null));
    S.push(h('section.s-restent', h('h2', `Est-ce qu’ils restent${NB}?`), h('div.faits', chiffre(f.min(r.temps), 'de jeu par joueur' + (P.temps.length ? ' ' + f.quel(fin(P.temps)[0]) : ''), 'temps'), P.partie.length ? chiffre(f.min(fin(P.partie)[1]), 'par connexion', 'partie') : null), h('div.retours', revient(r.retour1, 'reviennent le lendemain', 'retour1'), revient(r.retour7, 'reviennent une semaine après', 'retour7'))));
    if (P.sources.length) { const mx = P.sources[0].part; S.push(h('section.s-sources', h('h2', 'D’où ils viennent'), h('ul.sources', P.sources.slice(0, 6).map((x) => h('li', h('span', x.nom), h('b', x.part < 0.005 ? '<' + NB + '1' + NB + '%' : f.pct(x.part)), h('span.piste', h('i', { style: `transform:scaleX(${Math.max(0.012, x.part / mx).toFixed(4)})` }))))), h('div', quoi('sur les 7 derniers jours', 'sources')))); }
  } else S.push(h('section.large', phraseCoffre('Les Robux, le temps de jeu et les notes sont réservés')));
  S.push(h(P && r.pub7.depense > 0 ? 'section.s-avis' : 'section.s-avis.large', h('h2', 'Ce qu’ils en pensent'), h('div.faits', chiffre(f.pct(g.aime), 'de pouces levés', 'aime', g.plus + g.moins ? `${f.n(g.plus)} pour, ${f.n(g.moins)} contre` : 'aucun vote'), chiffre(f.court(g.favoris), 'favoris', 'favoris'), chiffre(f.court(g.visites), 'visites', 'visites'))));
  if (P && r.pub7.depense > 0) S.push(h('section.s-pub', h('h2', 'La pub, sur 7 jours'), h('div.faits', chiffre(f.dollar(r.pub7.depense), 'dépensés', 'pubDepense'), chiffre(f.court(r.pub7.clics), 'clics', 'pubClics'), chiffre(f.court(r.pub7.vues), 'affichages', 'pubVues'))));
  const s = m.jeux[(m.jeux.indexOf(g) + 1) % m.jeux.length], bas = h('footer.pied', lien('a.suivant', 'jeu', s.id, boule(s), h('span', h('small', 'Jeu suivant'), h('b', s.nom))), h('p', `Chiffres relevés ${f.ilya(m.maj)}, à ${f.heure(m.maj)}.`), h('p', h('a', { href: '../' + suite() }, 'Changer de design')));
  hote0.replaceChildren(tete, h('main.feuille', h('div.grille', S), bas));
  // le disque géant : la créature, en haut à droite, tient par la bouche une bulle qui remplit l'écran
  const W = tete.clientWidth, HH = tete.clientHeight, gd = etat.grand, haut = parseFloat(getComputedStyle(tete).paddingTop) || 0, ray = gd ? Math.max(W * 0.86, HH * 0.62) : Math.max(W * 0.8, 300), L = gd ? Math.min(W * 0.31, 250) : Math.min(W * 0.27, 170), a = (-60 * Math.PI) / 180, cx = W - (gd ? 26 : 8) - L * 0.68 - ray * Math.cos(a), cy = haut + (gd ? 48 : 18) + L * 0.61 - ray * Math.sin(a), z = tete.querySelector('.miroir'), cote = (L / 305) * 420;
  Object.assign(disque.style, { width: 2 * ray + 'px', height: 2 * ray + 'px', left: cx - ray + 'px', top: cy - ray + 'px' }); Object.assign(z.style, { width: cote + 'px', height: cote + 'px', left: cx + ray * Math.cos(a) + 'px', top: cy + ray * Math.sin(a) + 'px' });
  const [pic, rec] = hote0.querySelectorAll('.s-courbe .fait');
  const vif = () => { pic.firstChild.textContent = f.n(g.pic24); if (g.record.v) { rec.firstChild.textContent = f.n(g.record.v); rec.querySelector('.quoi span').textContent = nomRecord(); } compte(n, g.enligne); l.textContent = mot(g.enligne); const c = compare(g.enligne, g.hier); d.textContent = c ? `${c.join(' ')} à la même heure (${f.n(g.hier)})` : ''; u.textContent = maj(g, true); if (courbe && duree < 28) courbe.maj(pts(duree)); };
  trace(duree); apres.forEach((x) => x()); vif(); return { id: String(g.id), maj: vif, disque, tete }; }
