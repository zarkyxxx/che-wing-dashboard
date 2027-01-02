// Relève les chiffres du groupe et écrit donnees/*.json. Tourne tout seul sur GitHub (.github/workflows/releve.yml).
//   public.json : ce que tout le monde peut voir sur Roblox.  ccu.json : l'historique des joueurs en ligne que NOUS enregistrons.
//   prive.json  : Robux, temps de jeu, retours, pub… CHIFFRÉ (coffre.mjs). Seulement si la clé Roblox en lecture seule (ROBLOX_CLE) est là.
import fs from 'node:fs'; import path from 'node:path'; import { ferme } from './coffre.mjs';
const GROUPE = 148340074, ICI = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), D = process.env.DONNEES || path.join(ICI, '../../donnees');
const lis = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')); } catch { return d; } };
const ecris = (f, o) => { fs.mkdirSync(D, { recursive: true }); fs.writeFileSync(path.join(D, f), JSON.stringify(o)); };
const dors = (ms) => new Promise((r) => setTimeout(r, ms));
async function J(u, o) { for (let k = 0; ; k++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(15000), ...o }); if (r.ok) return await r.json(); if (k >= 4 || (r.status < 500 && r.status !== 429)) throw new Error(r.status + ' ' + u.slice(0, 90)); } catch (e) { if (k >= 4 || /^4(?!29)/.test(e.message)) throw e; } await dors(1500 * (k + 1)); } }

async function publics() {
  const L = []; let cur = '';
  do { const r = await J(`https://games.roblox.com/v2/groups/${GROUPE}/gamesV2?accessFilter=Public&limit=50&sortOrder=Asc${cur ? '&cursor=' + cur : ''}`); L.push(...r.data); cur = r.nextPageCursor; } while (cur);
  const ids = L.map((x) => x.id).join(',');
  const [g, v, ic, th, gr, gi] = await Promise.all([J('https://games.roblox.com/v1/games?universeIds=' + ids), J('https://games.roblox.com/v1/games/votes?universeIds=' + ids),
    J(`https://thumbnails.roblox.com/v1/games/icons?universeIds=${ids}&size=512x512&format=Png`), J(`https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${ids}&countPerUniverse=1&defaults=true&size=768x432&format=Png`),
    J('https://groups.roblox.com/v1/groups/' + GROUPE), J(`https://thumbnails.roblox.com/v1/groups/icons?groupIds=${GROUPE}&size=420x420&format=Png`)]);
  const avant = lis('public.json', { jeux: [] });
  return { maj: new Date().toISOString(), groupe: { nom: gr.name, devise: gr.description, membres: gr.memberCount, logo: gi.data[0]?.imageUrl || avant.groupe?.logo || null },
    jeux: g.data.map((x) => { const w = v.data.find((y) => y.id === x.id) || {}, a = avant.jeux.find((y) => y.id === x.id) || {};
      return { id: x.id, place: x.rootPlaceId, nom: x.name, cree: x.created, modifie: x.updated, enligne: x.playing, visites: x.visits, favoris: x.favoritedCount, plus: w.upVotes || 0, moins: w.downVotes || 0,
        icone: ic.data.find((y) => y.targetId === x.id)?.imageUrl || a.icone || null, mini: th.data.find((y) => y.universeId === x.id)?.thumbnails?.[0]?.imageUrl || a.mini || null }; }) };
}

// s : un point par relevé pendant 3 jours [minute, joueurs, visites] ; h : le plus haut de chaque heure pendant 45 jours ; j : le plus haut de chaque jour ; r : record
function historique(p) {
  const H = lis('ccu.json', { depuis: p.maj, jeux: {} }), t = Date.parse(p.maj), m = Math.floor(t / 6e4), he = Math.floor(t / 36e5), jo = p.maj.slice(0, 10);
  const pose = (cle, v, vis) => { const x = (H.jeux[cle] ||= { s: [], h: [], j: [], r: [0, 0] });
    x.s = x.s.filter((a) => a[0] > m - 4320 && a[0] !== m); x.s.push(vis === undefined ? [m, v] : [m, v, vis]);
    const haut = (L, k, max) => { const d = L[L.length - 1]; if (d && d[0] === k) d[1] = Math.max(d[1], v); else L.push([k, v]); if (L.length > max) L.splice(0, L.length - max); };
    haut(x.h, he, 1080); haut(x.j, jo, 2000); if (v > x.r[0]) x.r = [v, m]; };
  for (const g of p.jeux) pose(g.id, g.enligne, g.visites);
  pose('total', p.jeux.reduce((a, g) => a + g.enligne, 0), p.jeux.reduce((a, g) => a + g.visites, 0)); return H;
}

export const MESURES = [['DailyActiveUsers', 'D', 28], ['Visits', 'D', 28], ['AveragePlayTimeMinutesPerDAU', 'D', 28], ['AverageSessionLengthMinutes', 'D', 28], ['ForwardD1Retention', 'D', 28], ['ForwardD7Retention', 'D', 28], ['DailyRevenue', 'D', 28], ['PayingUsers', 'D', 28],
  ['SponsoredAdsClicks', 'D', 28], ['SponsoredAdsImpressions', 'D', 28], ['SponsoredAdsSpendUsd', 'D', 28], ['PeakConcurrentPlayers', 'D', 27], ['PeakConcurrentPlayers', 'H', 7], ['ItemMonetizationRevenue', 'H', 7],
  // (31/12) l'accueil de Roblox : combien de fois il montre le jeu, combien jouent vraiment. Quelques heures de retard, contre 1 à 2 jours pour Sources
  ['ThumbnailImpressions', 'H', 3], ['ThumbnailQualifiedPlays', 'H', 3], ['ThumbnailImpressions', 'D', 28], ['ThumbnailQualifiedPlays', 'D', 28]];
async function prives(ids, cle) {
  const B = 'https://apis.roblox.com/analytics-query-api/', T = { 'x-api-key': cle, 'Content-Type': 'application/json' }, fin = new Date(Math.ceil(Date.now() / 36e5) * 36e5), z = (d) => d.toISOString().slice(0, 19) + 'Z'; let refus = 0, tour = 0;
  // (30/12) Roblox refuse au-delà de quelques dizaines de demandes par minute : une toutes les 2,2 s, et on réessaie (avant : 29 mesures sur 144 perdues)
  const file_ = async () => { const t = Math.max(Date.now(), tour); tour = t + 2200; await dors(t - Date.now()); }, sur = async (fn) => { for (let k = 0; ; k++) try { return await fn(); } catch (e) { if (k >= 4 || /^40[134]/.test(e.message)) throw e; await dors(6000 * (k + 1)); } };
  const demande = async (id, corps) => { let r = await sur(async () => { await file_(); return J(`${B}v1/universes/${id}/metrics`, { method: 'POST', headers: T, body: JSON.stringify(corps) }); }); for (let k = 0; k < 12 && !r.done; k++) { await dors(2500); r = await sur(() => J(B + r.path, { headers: T })); } if (r.error || !r.done) throw new Error('requête ' + (r.error?.code || 'trop longue')); return r.response?.values || []; };
  const o = {}, rates = [], file = ids.flatMap((id) => [...MESURES.map((m) => [id, m]), [id, ['Sources']], [id, ['SourcesD']], [id, ['Recompenses']]]);
  await Promise.all([1, 2, 3].map(async () => { while (file.length) { const [id, [m, g, j]] = file.shift(); const x = (o[id] ||= {});
    try {
      if (m === 'Sources') { const f = new Date(Math.floor(Date.now() / 864e5) * 864e5); x.Sources = (await demande(id, { metric: 'UniqueUsersWithPlaySessions', granularity: 'None', breakdown: ['AcquisitionSource'], startTime: z(new Date(f - 7 * 864e5)), endTime: z(f) })).map((v) => [v.breakdowns[0].value, v.dataPoints[0]?.value || 0]); continue; }
      // (30/12) la même chose jour par jour, pour voir l'organique et la pub bouger : [jour de départ, { source : [joueurs…] }]
      if (m === 'SourcesD') { const d = new Date(Math.floor(Date.now() / 864e5 - 28) * 864e5), s = {}; for (const v of await demande(id, { metric: 'UniqueUsersWithPlaySessions', granularity: 'OneDay', breakdown: ['AcquisitionSource'], startTime: z(d), endTime: z(fin) })) { const a = []; for (const p of v.dataPoints || []) a[Math.round((Date.parse(p.time) - d) / 864e5)] = p.value; s[v.breakdowns[0].value] = Array.from(a, (y) => y ?? null); } x.SourcesD = [d.toISOString().slice(0, 13), s]; continue; }
      // (02/01) Creator Rewards qui arrivent : seulement les jours « Projected ». Roblox les confirme au bout de 60 jours, puis ils passent dans « en attente » (banque.json) : les compter encore ferait doublon. [[jour, Robux]]
      if (m === 'Recompenses') { const d = new Date(Math.floor(Date.now() / 864e5 - 120) * 864e5); x.Recompenses = ((await demande(id, { metric: 'PayoutRobuxV2', granularity: 'OneDay', startTime: z(d), endTime: z(fin) }))[0]?.dataPoints || []).filter((p) => p.status === 'Projected' && p.value).map((p) => [p.time.slice(0, 10), Math.round(p.value)]); continue; }
      const pas = g === 'H' ? 36e5 : 864e5, deb = g === 'H' ? new Date(fin - j * 864e5) : new Date(Math.floor(Date.now() / 864e5 - j) * 864e5), a = [];
      for (const p of (await demande(id, { metric: m, granularity: g === 'H' ? 'OneHour' : 'OneDay', startTime: z(deb), endTime: z(fin) }))[0]?.dataPoints || []) a[Math.round((Date.parse(p.time) - deb) / pas)] = Math.round(p.value * 1e4) / 1e4;
      x[m + g] = [deb.toISOString().slice(0, 13), Array.from(a, (v) => v ?? null)];
    } catch (e) { x[m + (g || '')] = null; if (!/^(Thumbnail|Recompenses)/.test(m)) rates.push(id + ' ' + m + (g || '')); // l'accueil et les Creator Rewards sont un plus : leur absence ne bloque pas le reste
      console.log('manque', id, m + (g || ''), e.message.slice(0, 60)); if (/^40[13]/.test(e.message)) refus++; } } }));
  if (refus > ids.length * 8) throw new Error('clé Roblox refusée (droits ou jeux manquants)'); return { maj: new Date().toISOString(), jeux: o, manque: rates };
}

// (30/12) « node outils/releve.mjs prive <dossier> » : seulement les chiffres privés (5 min environ), dans leur propre robot (prive.yml). Rien n'est écrit s'il en manque, sauf celles qui manquaient déjà la fois d'avant (Roblox ne les donne pas : pic de joueurs de petits jeux), ou si les anciens chiffres ont plus de 12 h.
if (process.argv[2] === 'prive') {
  const cle = (process.env.ROBLOX_CLE || '').trim(), age = Date.now() - Date.parse(lis('prive.json', {}).maj || 0), S = process.argv[3], dit = (e, q) => fs.writeFileSync(path.join(S, 'etat_prive.json'), JSON.stringify({ cle: !!cle, erreur: e, ...(q && { manques: q }) })), connus = new Set(lis('etat.json', {}).manques || []); let vus;
  if (!cle) dit(null); else if (age < 55 * 6e4 && !process.env.FORCE) console.log('chiffres privés : déjà frais'); else try { const p = await publics(), { manque, ...r } = await prives(p.jeux.map((x) => x.id), cle); vus = manque; const neufs = manque.filter((x) => !connus.has(x)); if (neufs.length && age < 12 * 36e5) throw new Error(neufs.length + ' mesures manquées, anciens chiffres gardés'); fs.writeFileSync(path.join(S, 'prive.json'), JSON.stringify(await ferme(r, JSON.parse(fs.readFileSync(path.join(ICI, 'cle_publique.json'), 'utf8'))))); dit(null, vus); console.log('chiffres privés : à jour (chiffrés)'); } catch (e) { dit(String(e.message).slice(0, 120), vus); console.log('chiffres privés : ' + e.message); }
} else if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const p = await publics(); ecris('public.json', p); const H = historique(p); ecris('ccu.json', H); console.log(p.jeux.length + ' jeux, ' + p.jeux.reduce((a, g) => a + g.enligne, 0) + ' en ligne');
  // dates de mise à jour vues chez Roblox : une ligne par changement (les notes des IA sont dans la branche « journal »)
  const V = lis('versions.json', {}); for (const g of p.jeux) { const L = (V[g.id] ||= []), t = Date.parse(g.modifie); if (t && !L.some((x) => Math.abs((x[0] || x) - t) < 6e4)) L.push([t]); if (L.length > 400) L.splice(0, L.length - 400); } ecris('versions.json', V);
  const etat = lis('etat.json', {});
  etat.maj = p.maj; ecris('etat.json', etat);
}
