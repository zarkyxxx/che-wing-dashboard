// Vitrine : on passe d'une affiche à sa page. Les écrans sont dans accueil.js, fiche.js, journal.js, comparer.js et chercher.js.
import { charge } from '../commun/donnees.js';
import { $, adresse, calme, etat, h, large, lieu, trame } from './base.js';
import { fil, mur } from './accueil.js';
import { fiche } from './fiche.js';
import { journal } from './journal.js';
import { comparer } from './comparer.js';
import './chercher.js';

const accueil = $('#accueil'), page = $('#fiche'), TITRE = 'Che-wing Industries, la vitrine';
let vue = null, ecran = null, ici = '', dernierJeu = null, garde = 0, natif = false, profondeur = 0;

// ce que demande l'adresse : '' pour l'accueil, sinon une page
function voulu() { const q = lieu(), g = q.jeu && etat.m.jeu(q.jeu); return g ? { cle: 'jeu' + g.id, g, q } : 'journal' in q ? { cle: 'journal' + (q.note || '') + (q.pour || ''), q, fait: journal } : 'comparer' in q ? { cle: 'comparer', q, fait: comparer } : { cle: '' }; }
const retour = (e) => { if (profondeur > 0) { e.preventDefault(); history.back(); } };
const marque = (o, oui) => { if (!o) return; o.image.style.viewTransitionName = oui ? 'v-image' : ''; o.aplat.style.viewTransitionName = oui ? 'v-aplat' : ''; o.nb.style.viewTransitionName = oui ? 'v-nombre' : ''; };

function route() {
  const v = voulu(); if (v.cle === ici) return; const avant = ici, saute = natif, jeuAvant = dernierJeu; ici = v.cle; natif = false; dernierJeu = v.g?.id || null; let cible = null;
  const fais = () => {
    if (!v.cle) { accueil.hidden = false; page.hidden = true; page.replaceChildren(); ecran = null; vue.rends(garde); vue.maj(); document.title = TITRE; cible = jeuAvant && vue.reperes(jeuAvant); profondeur = 0; return; }
    if (!avant && vue.pret) { garde = vue.garde(); } if (vue.pret) profondeur++; page.hidden = false; accueil.hidden = true; ecran = v.g ? fiche(page, v.g, { retour }) : v.fait(page, v.q, { retour }); if (!v.q.note) scrollTo(0, 0); document.title = `${ecran.nom}, la vitrine`; cible = ecran.reperes; };
  if (!document.startViewTransition || calme.matches || saute || document.hidden || !vue.pret) { fais(); vue.pret = true; return; }
  // l'affiche choisie devient la page (et la page redevient l'affiche)
  const source = v.g && !avant ? vue.reperes(v.g.id) : !v.cle && jeuAvant ? ecran.reperes : null; marque(source, true); const t = document.startViewTransition(() => { marque(source, false); fais(); if (source) marque(cible, true); }); t.finished.finally(() => { marque(cible, false); marque(source, false); });
}
function monte() { vue?.fin(); const cachee = accueil.hidden; accueil.hidden = false; vue = large.matches ? mur(accueil) : fil(accueil); accueil.hidden = cachee; }

async function depart() {
  const att = $('#attente'); trame();
  try { [etat.m] = await Promise.all([charge(), Promise.race([Promise.all([document.fonts.load('100px "League Gothic"', '0123456789'), document.fonts.load('600 13px "Libre Franklin"')]), new Promise((r) => setTimeout(r, 2500))])]); }
  catch { att.classList.add('panne'); $('#attente-texte').textContent = 'Les relevés ne répondent pas. Vérifie ta connexion.'; if (!$('button', att)) att.append(h('button', { type: 'button', texte: 'Réessayer', onclick: () => location.reload() })); return; }
  window.m = etat.m; accueil.hidden = false; monte(); route(); vue.pret = true; att.remove();
  addEventListener('popstate', (e) => { natif = !!e.hasUAVisualTransition; }); addEventListener('hashchange', route); addEventListener('vitrine-route', route);
  large.addEventListener('change', () => { monte(); vue.pret = true; if (ici) { ici = ''; vue.pret = false; route(); } }); let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; ecran?.taille?.(); } });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && ici && !$('dialog[open]')) { location.hash = adresse(); } });
  etat.m.sur('direct', () => { if (ecran) ecran.maj?.(); else vue.maj(); }); etat.m.demarre();
}
depart();
