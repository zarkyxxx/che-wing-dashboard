// Chiffre les données privées. Le dépôt ne contient que la clé PUBLIQUE (cle_publique.json) : elle sait fermer le coffre, pas l'ouvrir.
// La clé privée (43 signes) n'existe que dans le lien donné au groupe : …/#cle=XXXX
import { webcrypto as W } from 'node:crypto';
const te = new TextEncoder(), b64 = (u) => Buffer.from(u).toString('base64url'), un = (s) => new Uint8Array(Buffer.from(s, 'base64url'));
const EC = { name: 'ECDH', namedCurve: 'P-256' };
async function aes(priv, pub, sel) {
  const s = await W.subtle.deriveBits({ name: 'ECDH', public: pub }, priv, 256);
  const k = await W.subtle.importKey('raw', s, 'HKDF', false, ['deriveKey']);
  return W.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: sel, info: te.encode('che-wing') }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function nouvelle() { const p = await W.subtle.generateKey(EC, true, ['deriveBits']); const j = await W.subtle.exportKey('jwk', p.privateKey); return { publique: { x: j.x, y: j.y }, privee: j.d }; }
export async function ferme(objet, publique) {
  const pub = await W.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', ...publique, ext: true }, EC, false, []);
  const e = await W.subtle.generateKey(EC, true, ['deriveBits']), ej = await W.subtle.exportKey('jwk', e.publicKey);
  const sel = W.getRandomValues(new Uint8Array(16)), iv = W.getRandomValues(new Uint8Array(12));
  const flux = new Blob([JSON.stringify(objet)]).stream().pipeThrough(new CompressionStream('gzip')); const clair = await new Response(flux).arrayBuffer();
  const c = await W.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(e.privateKey, pub, sel), clair);
  return { v: 1, maj: objet.maj, x: ej.x, y: ej.y, sel: b64(sel), iv: b64(iv), c: b64(new Uint8Array(c)) };
}
export async function ouvre(f, publique, privee) {
  const priv = await W.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', ...publique, d: privee, ext: true }, EC, false, ['deriveBits']);
  const pub = await W.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: f.x, y: f.y, ext: true }, EC, false, []);
  const clair = await W.subtle.decrypt({ name: 'AES-GCM', iv: un(f.iv) }, await aes(priv, pub, un(f.sel)), un(f.c));
  return JSON.parse(await new Response(new Blob([clair]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}
