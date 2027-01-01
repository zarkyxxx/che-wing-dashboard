// Recherche rapide : / ou Ctrl+K sur ordinateur, « Chercher » sur téléphone.
import { f } from '../commun/donnees.js';
import { h, boule, etat, adresse, simple, signe, maj, typo } from './outils.js';
let boite = null, champ, liste, ix = 0, avant = null;
const ECRANS = [['Accueil', ''], ['Argent : la banque, les ventes, les acheteurs', 'argent'], ['Journal des mises à jour', 'journal'], ['Comparer des jeux', 'comparer']];
function construis() {
  champ = h('input', { type: 'search', placeholder: 'Un jeu, une version, un mot…', 'aria-label': 'Chercher', autocomplete: 'off', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'trouve', enterkeyhint: 'go' }); liste = h('ul', { id: 'trouve', role: 'listbox' });
  boite = h('dialog.cherche', { 'aria-label': 'Recherche rapide' }, h('div.dans', h('div.ligne', h('label.champ', signe('loupe'), champ), h('button.fermer', { type: 'button', onclick: () => boite.close() }, 'Fermer')), liste)); document.body.append(boite);
  champ.addEventListener('input', () => { ix = 0; range(); }); boite.addEventListener('click', (e) => { if (e.target === boite) boite.close(); }); boite.addEventListener('close', () => { document.documentElement.classList.remove('fige'); avant?.focus?.({ preventScroll: true }); });
  champ.addEventListener('keydown', (e) => { const L = [...liste.querySelectorAll('a')]; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); ix = (ix + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % Math.max(1, L.length); vise(L); } else if (e.key === 'Enter') { e.preventDefault(); L[ix]?.click(); } }); }
function vise(L = [...liste.querySelectorAll('a')]) { L.forEach((a, i) => { a.classList.toggle('ici', i === ix); a.setAttribute('aria-selected', String(i === ix)); if (i === ix) { a.id = 'choisi'; a.scrollIntoView({ block: 'nearest' }); } else a.removeAttribute('id'); }); champ.setAttribute('aria-activedescendant', L.length ? 'choisi' : ''); }
function range() {
  const m = etat.m, q = simple(champ.value.trim()), va = (href, ...k) => h('li', { role: 'presentation' }, h('a', { href, role: 'option', onclick: (e) => { if (!href.startsWith('#')) return; e.preventDefault(); avant = null; boite.close(); etat.va(href); } }, ...k));
  const R = []; for (const g of m.jeux.filter((g) => !q || simple(g.nom).includes(q))) R.push(va(adresse('jeu', g.id), boule(g), h('span', h('b', g.nom), h('small', maj(g, true))), h('span.combien', f.n(g.enligne))));
  for (const p of m.projets.filter((p) => !q || simple(p.nom).includes(q))) R.push(va(adresse('projet', p.id), boule(p), h('span', h('b', p.nom), h('small', 'En préparation'))));
  if (q.length > 1) for (const n of m.journal.filter((n) => !n.auto && simple([n.version, n.titre, ...n.fait].join(' ')).includes(q)).slice(0, 6)) R.push(va(adresse('journal', n.jeu.id), boule(n.jeu), h('span', h('b', typo(n.titre)), h('small', [n.jeu.nom, n.version, f.ilya(n.t)].filter(Boolean).join(' · ')))));
  for (const [t, k] of ECRANS) if (!q || simple(t).includes(q)) R.push(va(adresse(k), h('span.mot', h('b', t))));
  liste.replaceChildren(...(R.length ? R : [h('li.rien', 'Rien trouvé avec ce mot.')])); vise(); }
export function chercher() { if (!etat.m) return; if (!boite) construis(); if (boite.open) return; avant = document.activeElement; champ.value = ''; ix = 0; range(); document.documentElement.classList.add('fige'); boite.showModal(); champ.focus(); }
addEventListener('keydown', (e) => { const dans = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName); if ((e.key === '/' && !dans && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); chercher(); } });
