// Le cœur commun aux trois designs : charge les relevés, ouvre le coffre, suit les joueurs en direct, calcule les tendances.
// Usage : import { charge } from '../commun/donnees.js'; const m = await charge(); m.sur('direct', () => …); m.demarre();
const LOCAL = /^(localhost|127\.|192\.168\.)/.test(location.hostname), BASE = LOCAL ? '/donnees/' : 'https://raw.githubusercontent.com/zarkyxxx/che-wing-dashboard/donnees/';
const PUBLIQUE = new URL('../outils/cle_publique.json', import.meta.url), H = 36e5, J = 864e5;
export const COULEURS = { 10768375095: '#E65AA8', 10778103631: '#D2691E', 10782253660: '#C8202F', 10784080237: '#1F5FE0', 10791704627: '#E9B200', 10792023038: '#4A9BE8', 10792296584: '#E0A100', 10793393819: '#17B3A3', 10796177441: '#3F9B33' };
const SOURCES = { HomeRecommendation: 'Accueil Roblox', Friends: 'Amis', ContinueToPlay: 'Reviennent jouer', Search: 'Recherche', SponsoredAds: 'Pub', SearchAds: 'Pub', CrossGame: 'Autres jeux', Charts: 'Classements', Curation: 'Sélections Roblox', Others: 'Autre' };

// ---------- lien secret : …#cle=XXXX (gardé dans l'appareil, laissé dans l'adresse pour l'écran d'accueil de l'iPhone)
export function cle() { const m = location.hash.match(/cle=([\w-]{43})/); try { if (m) localStorage.setItem('cwi-cle', m[1]); return m ? m[1] : localStorage.getItem('cwi-cle'); } catch { return m && m[1]; } }
export function oublie() { try { localStorage.removeItem('cwi-cle'); } catch {} location.hash = ''; }
export const suite = () => (cle() ? '#cle=' + cle() : ''); // à ajouter aux liens entre designs
const un = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function ouvre(f, pu, d) {
  const S = crypto.subtle, EC = { name: 'ECDH', namedCurve: 'P-256' };
  const pr = await S.importKey('jwk', { kty: 'EC', crv: 'P-256', ...pu, d, ext: true }, EC, false, ['deriveBits']), pb = await S.importKey('jwk', { kty: 'EC', crv: 'P-256', x: f.x, y: f.y, ext: true }, EC, false, []);
  const k = await S.importKey('raw', await S.deriveBits({ name: 'ECDH', public: pb }, pr, 256), 'HKDF', false, ['deriveKey']);
  const a = await S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: un(f.sel), info: new TextEncoder().encode('che-wing') }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const clair = await S.decrypt({ name: 'AES-GCM', iv: un(f.iv) }, a, un(f.c));
  return JSON.parse(await new Response(new Blob([clair]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}
const lis = async (f, base = BASE) => { try { const r = await fetch(base + f + '?' + Math.floor(Date.now() / 6e4), { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } };

// ---------- mise en forme (français)
const nf = new Intl.NumberFormat('fr-FR');
export const f = {
  n: (v) => (v == null ? '–' : nf.format(Math.round(v))),
  court: (v) => (v == null ? '–' : v < 1e4 ? nf.format(Math.round(v)) : v < 1e6 ? nf.format(Math.round(v / (v < 1e5 ? 100 : 1e3)) / (v < 1e5 ? 10 : 1)) + ' k' : nf.format(Math.round(v / 1e4) / 100) + ' M'),
  pct: (v, d = 0) => (v == null ? '–' : (v * 100).toLocaleString('fr-FR', { maximumFractionDigits: d }) + ' %'),
  delta: (v) => (v == null || !isFinite(v) ? '' : (v > 0 ? '+' : v < 0 ? '−' : '') + nf.format(Math.abs(Math.round(v * 100))) + ' %'),
  min: (v) => (v == null ? '–' : v < 1 ? Math.round(v * 60) + ' s' : Math.floor(v) + ' min' + (Math.round((v % 1) * 60) >= 1 && v < 10 ? ' ' + String(Math.round((v % 1) * 60) % 60).padStart(2, '0') : '')),
  dollar: (v, d = 2) => (v == null ? '–' : v.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d }) + ' $'),
  heure: (t) => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', ' h '),
  jour: (t) => new Date(t).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }),
  jourCourt: (t) => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
  // jour complet le plus récent (Roblox compte en jours UTC) : « hier », « avant-hier » ou « le 28 déc. »
  // (30/12) un point de journée (0 h UTC pile) garde sa date ; un instant prend la date d'ici, sinon entre 0 h et 1 h « aujourd'hui » devenait « hier »
  quel: (t) => { const ici = new Date(t), d = t % J === 0 ? ici.toISOString().slice(0, 10) : `${ici.getFullYear()}-${String(ici.getMonth() + 1).padStart(2, '0')}-${String(ici.getDate()).padStart(2, '0')}`, l = (k) => { const x = new Date(Date.now() - k * J); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; }; return d === l(0) ? 'aujourd’hui' : d === l(1) ? 'hier' : d === l(2) ? 'avant-hier' : 'le ' + new Date(t + 12 * H).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); },
  ilya: (t) => { const s = Math.max(0, (Date.now() - t) / 1e3); return s < 50 ? 'à l’instant' : s < 3600 ? 'il y a ' + Math.round(s / 60) + ' min' : s < 86400 ? 'il y a ' + Math.round(s / 3600) + ' h' : 'il y a ' + Math.round(s / 86400) + ' j'; },
};
export const propre = (n) => n.replace(/\[[^\]]*\]/g, '').replace(/[\p{Extended_Pictographic}\uFE0F⚡]/gu, '').replace(/\s+/g, ' ').trim() || n;

// ---------- calculs
const serie = (x, pas) => { if (!x || !x[1]) return []; const d = Date.parse(x[0] + ':00:00Z'); return x[1].map((v, i) => [d + i * pas, v]).filter((p) => p[1] != null && p[0] < Date.now()); };
const der = (L) => (L.length ? L[L.length - 1][1] : null), moy = (L) => (L.length ? L.reduce((a, p) => a + p[1], 0) / L.length : null), som = (L) => L.reduce((a, p) => a + p[1], 0);
// arrivées par jour et par source : [[jour, { nom : joueurs }]…], les noms de Roblox traduits et regroupés
const arrivees = (x) => { if (!x || !x[1]) return []; const d = Date.parse(x[0] + ':00:00Z'), M = new Map(); for (const [k, L] of Object.entries(x[1])) L.forEach((v, i) => { if (v == null) return; const t = d + i * J, o = M.get(t) || {}, n = SOURCES[k] || 'Autre'; o[n] = (o[n] || 0) + v; M.set(t, o); }); return [...M].filter((p) => p[0] < Date.now()).sort((a, b) => a[0] - b[0]); };
const minuit = () => new Date().setHours(0, 0, 0, 0);
function courbeH(nous, eux) { // pics heure par heure : Roblox d'abord, puis nos relevés
  const m = new Map(); for (const [t, v] of eux) m.set(Math.floor(t / H), v); for (const [k, v] of nous) m.set(k, Math.max(v, m.get(k) ?? 0)); return [...m].sort((a, b) => a[0] - b[0]).map(([k, v]) => [k * H, Math.round(v)]); }
// (30/12) les heures de Roblox sont des pics d'une heure entière : la valeur « à cette heure-ci » se lit entre les deux milieux d'heure voisins, sans saut à la demie
function entre(L, t) { const u = t - H / 2, a = L.find((p) => p[0] <= u && u < p[0] + H), b = a && L.find((p) => p[0] === a[0] + H); return a ? [t, Math.round(b ? a[1] + (b[1] - a[1]) * ((u - a[0]) / H) : a[1])] : null; }
function pres(L, t, tol) { let b = null; for (const p of L) if (Math.abs(p[0] - t) <= tol && (!b || Math.abs(p[0] - t) < Math.abs(b[0] - t))) b = p; return b; }

export async function charge() {
  const JOURNAL = LOCAL ? '/donnees/' : BASE.replace('/donnees/', '/journal/'), [pub, ccu, etat, coffre, vers, jou, pu, bq, vt, prj] = await Promise.all([lis('public.json'), lis('ccu.json'), lis('etat.json'), lis('prive.json'), lis('versions.json'), lis('journal.json', JOURNAL), fetch(PUBLIQUE).then((r) => r.json()).catch(() => null), cle() ? lis('banque.json') : null, cle() ? lis('ventes.json') : null, cle() ? lis('projets.json', JOURNAL) : null]);
  if (!pub) throw new Error('Impossible de charger les chiffres. Vérifie ta connexion.');
  let pr = null, mauvaise = false; const c = cle(); if (c && coffre && pu) { try { pr = await ouvre(coffre, pu, c); } catch { mauvaise = true; } }
  let banque = null; if (pr && bq) try { banque = await ouvre(bq, pu, c); } catch {}
  let ventes = null; if (pr && vt) try { ventes = await ouvre(vt, pu, c); } catch {}
  const m = { maj: Date.parse(pub.maj), direct: null, majPrive: pr ? Date.parse(pr.maj) : null, ouvert: !!pr, banque, ventes, mauvaiseCle: mauvaise, cleRoblox: !!etat?.cle, groupe: pub.groupe, jeux: [], total: {}, phrases: [] };
  const hist = (id) => (ccu && ccu.jeux[id]) || { s: [], h: [], j: [], r: [0, 0] };

  m.jeux = pub.jeux.map((g) => {
    const h = hist(g.id), x = (pr && pr.jeux[g.id]) || null, o = { id: g.id, nom: propre(g.nom), nomComplet: g.nom, lien: 'https://www.roblox.com/games/' + g.place, stats: 'https://create.roblox.com/dashboard/creations/experiences/' + g.id + '/overview', icone: g.icone, mini: g.mini, couleur: COULEURS[g.id] || '#8A7A86',
      cree: Date.parse(g.cree), modifie: Date.parse(g.modifie), enligne: g.enligne, visites: g.visites, favoris: g.favoris, plus: g.plus, moins: g.moins, aime: g.plus + g.moins ? g.plus / (g.plus + g.moins) : null };
    o.releves = h.s.map(([t, v]) => [t * 6e4, v]); o.heures = courbeH(h.h, serie(x?.PeakConcurrentPlayersH, H)); // 7 jours et plus
    const jm = new Map(serie(x?.PeakConcurrentPlayersD, J).map(([t, v]) => [new Date(t).toISOString().slice(0, 10), v])); for (const [d, v] of h.j) jm.set(d, Math.max(v, jm.get(d) ?? 0));
    for (const [t, v] of o.heures) { const d = new Date(t).toISOString().slice(0, 10); jm.set(d, Math.max(v, jm.get(d) ?? 0)); } o.picsJour = [...jm].sort().map(([d, v]) => [Date.parse(d + 'T00:00Z'), Math.round(v)]);
    o.record = o.picsJour.reduce((a, p) => (p[1] > a.v ? { v: p[1], t: p[0] } : a), { v: 0, t: null }); if (h.r[0] >= o.record.v && h.r[0]) o.record = { v: h.r[0], t: h.r[1] * 6e4 };
    const deb = h.s.find((p) => p[0] * 6e4 >= minuit() - 12e5); o.visitesAuj = deb && deb[2] != null && deb[0] * 6e4 < minuit() + 36e5 ? g.visites - deb[2] : null;
    o.prive = x && { joueurs: serie(x.DailyActiveUsersD, J), temps: serie(x.AveragePlayTimeMinutesPerDAUD, J), partie: serie(x.AverageSessionLengthMinutesD, J), retour1: serie(x.ForwardD1RetentionD, J), retour7: serie(x.ForwardD7RetentionD, J), robux: serie(x.DailyRevenueD, J), payeurs: serie(x.PayingUsersD, J), robuxHeures: serie(x.ItemMonetizationRevenueH, H),
      pub: { clics: serie(x.SponsoredAdsClicksD, J), vues: serie(x.SponsoredAdsImpressionsD, J), depense: serie(x.SponsoredAdsSpendUsdD, J) }, sources: [], arrivees: arrivees(x.SourcesD),
      accueil: x.ThumbnailImpressionsH && { vues: serie(x.ThumbnailImpressionsH, H), parties: serie(x.ThumbnailQualifiedPlaysH, H), vuesJ: serie(x.ThumbnailImpressionsD, J), partiesJ: serie(x.ThumbnailQualifiedPlaysD, J) } };
    if (o.prive) { const s = {}; for (const [k, v] of x.Sources || []) s[SOURCES[k] || 'Autre'] = (s[SOURCES[k] || 'Autre'] || 0) + v; const t = Object.values(s).reduce((a, b) => a + b, 0); o.prive.sources = Object.entries(s).filter((e) => e[1] > 0).sort((a, b) => b[1] - a[1]).map(([nom, v]) => ({ nom, v, part: v / t }));
      const P = o.prive; o.resume = { joueursHier: der(P.joueurs), jourHier: P.joueurs.length ? P.joueurs[P.joueurs.length - 1][0] : null, quand: P.joueurs.length ? f.quel(P.joueurs[P.joueurs.length - 1][0]) : null, joueursAvant: moy(P.joueurs.slice(-8, -1)), temps: der(P.temps), retour1: pondere(P.retour1, P.joueurs, 7), retour7: pondere(P.retour7, P.joueurs, 14), robuxHier: der(P.robux), robux7: som(P.robux.slice(-7)), robuxAuj: som(P.robuxHeures.filter((p) => p[0] >= minuit())), payeurs: der(P.payeurs),
        pub7: { clics: som(P.pub.clics.slice(-7)), vues: som(P.pub.vues.slice(-7)), depense: som(P.pub.depense.slice(-7)) } }; } else o.resume = null;
    return o; });

  // ---------- (02/01) Creator Rewards qui arrivent, tous jeux réunis : gagnés, mais pas encore confirmés par Roblox (60 jours). null tant que le relevé ne les donne pas.
  m.recompenses = null; if (pr) { const L = m.jeux.map((g) => ({ jeu: g, L: pr.jeux[g.id]?.Recompenses })), su = L.filter((x) => x.L); if (su.length) { const jeux = su.map((x) => ({ jeu: x.jeu, v: som(x.L) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v), dates = su.flatMap((x) => x.L.map((p) => p[0])).sort();
    m.recompenses = { jeux, total: jeux.reduce((a, x) => a + x.v, 0), manque: L.filter((x) => !x.L).map((x) => x.jeu.nom), premier: dates.length ? Date.parse(dates[0] + 'T00:00Z') + 60 * J : null }; } }

  // ---------- (01/01) les jeux en préparation, pas encore publics : une fiche écrite par les IA (outils/journal.mjs projet), chiffrée. Ils ne comptent dans aucun chiffre.
  // Un projet sorti (même nom qu'un jeu public, ou « sorti » = son numéro) disparaît d'ici et ses notes passent sur le vrai jeu.
  m.projets = []; const sortis = new Map(), nu = (s) => propre(s).normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (pr && prj) await Promise.all(prj.projets.map(async (x) => { try { const e = await ouvre(x.c, pu, c), g = m.jeux.find((y) => y.id === e.sorti || nu(y.nom) === nu(e.nom)); if (g) sortis.set(x.id, g); else m.projets.push({ id: x.id, projet: true, nom: e.nom, phrase: e.phrase, etapes: e.etapes || [], equipe: e.equipe || [], attend: e.attend || [], reprise: e.reprise || [], t: x.t, maj: x.maj, heures: [], journal: [] }); } catch {} })); m.projets.sort((a, b) => b.maj - a.maj);

  // ---------- journal des mises à jour : les notes écrites par les IA (outils/journal.mjs), complétées par les dates vues chez Roblox
  m.journal = []; if (pr && jou) await Promise.all(jou.notes.map(async (x) => { try { const e = await ouvre(x.c, pu, c), g = m.jeux.find((y) => y.id === x.jeu) || sortis.get(x.jeu) || m.projets.find((y) => y.id === x.jeu); if (g) m.journal.push({ id: x.id, t: x.t, jeu: g, version: e.version, type: e.type, titre: e.titre, fait: e.fait || [], qui: e.qui, auto: false }); } catch {} }));
  // (30/12) les mises à jour sans note : regroupées par jeu et par jour (« 3 mises à jour en ligne »), avec leurs numéros quand Roblox les a donnés
  // (30/12) seulement les vraies versions, numérotées : la date « modifié » de Roblox change aussi sans publication (« 7 mises à jour sans note » alors qu'il y en avait 2). Elle ne sert plus que pour un jeu sans aucune version connue.
  for (const g of m.jeux) { const paquet = new Map(), W = [...((vers && vers[g.id]) || [])].filter((x) => Array.isArray(x) && x[1]), L = W.length ? W : g.modifie ? [[g.modifie]] : []; g.vraies = W.length ? W[W.length - 1][0] : null;
    for (const [t, v] of L) { if (m.journal.some((n) => n.jeu === g && !n.auto && (v ? n.version === 'v' + v : Math.abs(n.t - t) < 9e5))) continue; const d = new Date(t).toDateString(), p = paquet.get(d) || { n: 0, t: 0, v: null, premier: v }; p.n++; if (t >= p.t) { p.t = t; p.v = v || null; } else if (v) p.premier = v; paquet.set(d, p); }
    for (const [d, p] of paquet) m.journal.push({ id: g.id + '-' + p.t, t: p.t, jeu: g, version: p.v ? 'v' + p.v : null, type: null, titre: p.n > 1 ? p.n + ' mises à jour en ligne' : 'Mise à jour en ligne', nombre: p.n, fait: [], qui: null, auto: true }); }
  m.journal.sort((a, b) => b.t - a.t); for (const g of m.jeux) { g.journal = m.journal.filter((n) => n.jeu === g); g.derniere = Math.max(g.vraies || g.modifie || 0, g.journal[0]?.t || 0) || null; g.version = g.journal[0]?.version || null; } for (const p of m.projets) p.journal = m.journal.filter((n) => n.jeu === p);

  const T = hist('total'); m.total.releves = T.s.map(([t, v]) => [t * 6e4, v]); const hm = new Map(); for (const g of m.jeux) for (const [t, v] of g.heures) hm.set(t, (hm.get(t) || 0) + v); m.total.heures = [...hm].sort((a, b) => a[0] - b[0]);
  const jj = new Map(); for (const [t, v] of m.total.heures) { const d = new Date(t).toISOString().slice(0, 10); jj.set(d, Math.max(v, jj.get(d) ?? 0)); } m.total.picsJour = [...jj].sort().map(([d, v]) => [Date.parse(d + 'T00:00Z'), v]);
  if (m.ouvert) { const add = (k) => { const x = new Map(); for (const g of m.jeux) for (const [t, v] of g.prive[k]) x.set(t, (x.get(t) || 0) + v); return [...x].sort((a, b) => a[0] - b[0]); }; m.total.robux = add('robux'); m.total.joueurs = add('joueurs'); const s = (k) => m.jeux.reduce((a, g) => a + (g.resume?.[k] || 0), 0); m.total.robuxAuj = s('robuxAuj'); m.total.robuxHier = der(m.total.robux); m.total.robux7 = s('robux7'); m.total.joueursHier = der(m.total.joueurs); m.total.quand = m.total.joueurs.length ? f.quel(m.total.joueurs[m.total.joueurs.length - 1][0]) : null; m.total.pub7 = m.jeux.reduce((a, g) => a + (g.resume?.pub7.depense || 0), 0); }
  const suivi = {}; m.sur = (k, fn) => { (suivi[k] ||= []).push(fn); return m; }; const dis = (k) => (suivi[k] || []).forEach((fn) => fn(m));

  m.recalcule = () => { const t = Date.now(); for (const g of m.jeux) { g.pic24 = Math.max(g.enligne, ...g.heures.filter((p) => p[0] > t - J - H).map((p) => p[1])); const a = pres(g.releves, t - J, 12e5) || entre(g.heures, t - J); g.hier = a ? a[1] : null; g.delta = g.hier >= 5 ? g.enligne / g.hier - 1 : null; g.actif = g.enligne > 0; if (g.enligne > g.record.v) g.record = { v: g.enligne, t }; }
    const o = m.total; o.enligne = m.jeux.reduce((a, g) => a + g.enligne, 0); o.visites = m.jeux.reduce((a, g) => a + g.visites, 0); const a = pres(o.releves, t - J, 12e5) || entre(o.heures, t - J); o.hier = a ? a[1] : null; o.delta = o.hier >= 5 ? o.enligne / o.hier - 1 : null; o.pic24 = Math.max(o.enligne, ...o.heures.filter((p) => p[0] > t - J - H).map((p) => p[1])); o.record = o.picsJour.reduce((x, p) => (p[1] > x.v ? { v: p[1], t: p[0] } : x), { v: o.enligne, t }); for (const g of m.jeux) if (g.record.v > o.record.v) o.record = { ...g.record };
    // (30/12) coffre fermé : le pic et le record ne viennent que des relevés publics ; tant qu'il n'y en a pas assez, « – » plutôt qu'un faux record (1 jour pour le pic, 7 jours pour le record)
    if (!m.ouvert) { const d = o.releves[0]?.[0] || t; for (const x of [o, ...m.jeux]) { if (t - d < 23 * H) x.pic24 = null; if (t - d < 7 * J) x.record = { v: null, t: null }; } }
    m.jeux.sort((x, y) => y.enligne - x.enligne || (y.resume?.joueursHier || 0) - (x.resume?.joueursHier || 0) || y.visites - x.visites); m.phrases = phrases(m); };
  m.recalcule();

  // ---------- direct : toutes les 10 s (Roblox change son chiffre environ une fois par minute), seulement quand la page est regardée. Relais public (RoProxy) : on ne lui envoie que les numéros des jeux.
  // (30/12, « je veux les stats en direct, surtout le CCU ») chaque minute regardée est gardée 3 h sur l'appareil : la courbe « Direct » les ajoute aux relevés du robot
  const DIR = 'cwi-direct', range = (x, t, v) => { if (v == null) return; const k = x.releves.findIndex((p) => p[0] > t); k < 0 ? x.releves.push([t, v]) : x.releves.splice(k, 0, [t, v]); }; let vues = [];
  try { vues = (JSON.parse(localStorage.getItem(DIR)) || []).filter((p) => p[0] > Date.now() - 3 * H && p[0] <= Date.now()); for (const [t, v] of vues) { for (const g of m.jeux) range(g, t, v[g.id]); range(m.total, t, Object.values(v).reduce((a, b) => a + b, 0)); } } catch { vues = []; }
  const ids = m.jeux.map((g) => g.id).join(','); let rate = 0, dernier = 0, minuteur = null;
  async function vivant() { if (document.hidden) return; try { const r = await fetch('https://games.roproxy.com/v1/games?universeIds=' + ids, { cache: 'no-store', signal: AbortSignal.timeout(9000) }); if (!r.ok) throw 0; const L = (await r.json()).data; if (!L?.length) throw 0; const t = Date.now();
      for (const x of L) { const g = m.jeux.find((y) => y.id === x.id); if (g) { g.enligne = x.playing; g.visites = Math.max(g.visites, x.visits); g.favoris = x.favoritedCount; } }
      if (L.length >= m.jeux.length && (!vues.length || t - vues[vues.length - 1][0] > 55e3)) { const v = {}; for (const x of L) v[x.id] = x.playing; vues = [...vues.filter((p) => p[0] > t - 3 * H), [t, v]]; for (const g of m.jeux) range(g, t, v[g.id]); range(m.total, t, L.reduce((a, x) => a + x.playing, 0)); try { localStorage.setItem(DIR, JSON.stringify(vues)); } catch {} }
      m.direct = t; rate = 0; m.recalcule(); dis('direct'); } catch { if (++rate >= 3) { m.direct = null; const p = await lis('public.json'); if (p && Date.parse(p.maj) > m.maj) { m.maj = Date.parse(p.maj); for (const x of p.jeux) { const g = m.jeux.find((y) => y.id === x.id); if (g) { g.enligne = x.enligne; g.visites = x.visites; } } m.recalcule(); } dis('direct'); } } dernier = Date.now(); }
  m.demarre = () => { if (minuteur) return m; vivant(); minuteur = setInterval(vivant, 10e3); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - dernier > 8e3) vivant(); }); setInterval(() => { if (!document.hidden && Date.now() - m.debut > 30 * 6e4) location.reload(); }, 6e4); return m; }; m.debut = Date.now();
  // courbe à afficher : m.courbe(jeu ou m.total, nombre de jours). Un pic par heure, et le dernier point est le direct (donc égal au grand chiffre affiché)
  // moins d'un jour (j = 0.125, « Direct ») : tous les relevés, pas seulement un pic par heure
  m.courbe = (x, j = 1) => { const t = Date.now(); if (j < 1) return [...x.releves.filter((p) => p[0] >= t - j * J && p[0] < t - 2e4), [t, x.enligne]]; const h = Math.floor(t / H) * H; return [...x.heures.filter((p) => p[0] >= t - j * J - H && p[0] < h), [t, x.enligne]]; };
  // ce que les joueurs ont fait après une mise à jour : joueurs en ligne, en moyenne sur les heures qui suivent (24 au plus), comparés aux MÊMES heures la veille. null s'il est trop tôt ou s'il y a trop peu de monde.
  // Ce n'est pas une preuve : une pub ou un week-end peut faire bouger autant qu'une version. L'écrire à côté du chiffre.
  m.effet = (n) => { const d = Math.ceil(n.t / H) * H, a = [], b = []; for (let k = 0; k < 24; k++) { const x = n.jeu.heures.find((p) => p[0] === d + k * H), y = n.jeu.heures.find((p) => p[0] === d + k * H - J); if (x && y && d + k * H < Math.floor(Date.now() / H) * H) { a.push(x[1]); b.push(y[1]); } } if (a.length < 6) return null; const s = (L) => L.reduce((p, q) => p + q, 0) / L.length, av = s(b), ap = s(a); return av < 5 ? null : { avant: av, apres: ap, delta: ap / av - 1, heures: a.length }; };
  // repères à poser sur une courbe : graph(…, { evenements: m.reperes(jeu, 7) })
  m.reperes = (g, j) => g.journal.filter((n) => n.t > Date.now() - j * J).map((n) => ({ t: n.t, nom: (n.version ? n.version + ' : ' : '') + n.titre }));
  // les n phrases les plus utiles, une par jeu au plus
  m.essentiel = (n = 4) => { const vu = new Set(), L = []; for (const p of m.phrases) { const k = p.jeu ? p.jeu.id : 0; if (!vu.has(k)) { vu.add(k); L.push(p); if (L.length === n) break; } } return L; };
  // (30/12) d'où viennent les joueurs : part organique et part de la pub sur les n derniers jours connus. null si on ne sait rien (coffre fermé, pas encore relevé)
  // (31/12) l'accueil de Roblox, presque en direct : un jeu, ou tout le groupe ; h et j = [instant, fois montré, vraies parties], jour = les 24 dernières heures connues
  m.accueil = (g) => { const L = (g ? [g] : m.jeux).map((x) => x.prive?.accueil).filter(Boolean); if (!L.length) return null;
    const joint = (a, b) => { const T = new Map(); for (const x of L) { for (const [t, v] of x[a]) (T.get(t) || T.set(t, [0, 0]).get(t))[0] += v; for (const [t, v] of x[b]) if (T.has(t)) T.get(t)[1] += v; } return [...T].sort((p, q) => p[0] - q[0]).map(([t, v]) => [t, ...v]); };
    const h = joint('vues', 'parties').slice(-24), j = joint('vuesJ', 'partiesJ'); if (!h.length) return null; const s = (k) => h.reduce((x, p) => x + p[k], 0);
    return { h, j, jour: { vues: s(1), parties: s(2), taux: s(1) ? s(2) / s(1) : null }, fin: h[h.length - 1][0] + H, debut: j.find((p) => p[1] >= 100)?.[0] ?? null }; };
  m.origine = (g, n = 7) => { const T = new Map(); for (const x of g ? [g] : m.jeux) for (const [t, s] of x.prive?.arrivees || []) { const o = T.get(t) || {}; for (const k in s) o[k] = (o[k] || 0) + s[k]; T.set(t, o); }
    const ref = Math.max(...m.jeux.flatMap((x) => (x.prive?.arrivees || []).slice(-1).map((p) => p[0]))), jours = [...T].sort((a, b) => a[0] - b[0]), der = jours.filter((p) => p[0] > ref - n * J), // les mêmes jours pour tous les jeux
      s = {}; if (!der.length) return null; for (const [, x] of der) for (const k in x) s[k] = (s[k] || 0) + x[k]; const total = Object.values(s).reduce((a, b) => a + b, 0), pub = s.Pub || 0, somme = (x) => Object.values(x).reduce((a, b) => a + b, 0);
    return { total, pub, orga: total - pub, part: total ? 1 - pub / total : null, jours: der.length, fin: der[der.length - 1][0], L: Object.entries(s).filter((e) => e[1] > 0).map(([nom, v]) => ({ nom, v, part: v / total, pub: nom === 'Pub' })).sort((a, b) => b.v - a.v), serie: jours.map(([t, x]) => [t, somme(x) - (x.Pub || 0), x.Pub || 0]) }; };
  m.vivant = () => m.direct && Date.now() - m.direct < 6e4; m.jeu = (id) => m.jeux.find((g) => String(g.id) === String(id)); m.projet = (id) => m.projets.find((p) => p.id === id); return m;
}
// retours : moyenne des derniers jours, pesée par le nombre de joueurs (un jour à 2 joueurs ne doit pas donner « 50 % »). Moins de 30 joueurs : pas assez pour conclure.
function pondere(R, P, n) { let a = 0, b = 0; for (const [t, v] of R.slice(-n)) { const p = P.find((x) => x[0] === t); if (p) { a += v * p[1]; b += p[1]; } } return b >= 30 ? a / b : null; }

// ---------- ce qui a bougé : des phrases calculées, jamais inventées. ton : bien | mal | info
function phrases(m) {
  const L = [], pousse = (poids, ton, jeu, texte) => L.push({ poids, ton, jeu, texte }), t = Date.now();
  if (m.total.delta != null && Math.abs(m.total.delta) >= 0.15 && Math.abs(m.total.enligne - m.total.hier) >= 10) pousse(60 + Math.min(30, Math.abs(m.total.delta) * 40), m.total.delta > 0 ? 'bien' : 'mal', null, `${f.delta(m.total.delta)} de joueurs en ligne par rapport à hier à la même heure (${f.n(m.total.hier)}).`);
  for (const g of m.jeux) { const r = g.resume;
    if (g.record.v >= 20 && g.record.t && t - g.record.t < J * 1.3 && g.picsJour.length > 2) pousse(90 + Math.min(9, g.record.v / 100), 'bien', g, `Record battu : ${f.n(g.record.v)} joueurs en même temps (${f.quel(g.record.t)}).`);
    if (r && r.joueursHier != null && r.joueursAvant >= 40 && Math.abs(r.joueursHier / r.joueursAvant - 1) >= 0.25 && t - r.jourHier < 3.2 * J) { const d = r.joueursHier / r.joueursAvant - 1; pousse(50 + Math.min(35, Math.abs(d) * 20), d > 0 ? 'bien' : 'mal', g, `${f.n(r.joueursHier)} joueurs ${r.quand}, ${d > 0 && d >= 1 ? 'soit ' + (r.joueursHier / r.joueursAvant).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' fois plus que d’habitude' : f.delta(d) + ' par rapport à la semaine'}.`); }
    if (r && r.retour1 != null && r.joueursHier >= 100) pousse(35, 'info', g, `Sur 100 nouveaux joueurs, ${(r.retour1 * 100).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} reviennent le lendemain.`);
    if (r && r.pub7.depense >= 3 && r.pub7.clics >= 50) pousse(40, 'info', g, `Pub des 7 derniers jours : ${f.dollar(r.pub7.depense, 0)}, ${f.n(r.pub7.clics)} clics.`);
    if (r && r.robux7 >= 200 && m.total.robux7) { const p = r.robux7 / m.total.robux7; if (p > 0.5) pousse(45, 'info', g, `${p > 0.995 ? 'Presque tous les' : f.pct(p) + ' des'} Robux de la semaine viennent d’ici.`); } }
  return L.sort((a, b) => b.poids - a.poids);
}
