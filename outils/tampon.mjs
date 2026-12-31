// (31/12) à lancer avant chaque mise en ligne du site : node outils/tampon.mjs
// Colle une empreinte (?v=…) à chaque style et chaque module de bulle/index.html. Sans elle, un navigateur gardait
// jusqu'à 10 minutes l'ancien style avec la nouvelle page. Un fichier qui n'a pas changé garde son adresse.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const R = path.dirname(path.dirname(fileURLToPath(import.meta.url))), page = path.join(R, 'bulle/index.html');
const empreinte = (rel) => createHash('sha1').update(fs.readFileSync(path.join(R, 'bulle', rel), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
let s = fs.readFileSync(page, 'utf8').replace(/\n<script type="importmap">[^\n]*/g, '');
const modules = {};
s = s.replace(/(href|src)="([^":?]+\.(?:css|js))(?:\?v=\w+)?"/g, (_, a, f) => { const v = `${f}?v=${empreinte(f)}`; if (f.endsWith('.js')) modules[f.startsWith('.') ? f : './' + f] = v.startsWith('.') ? v : './' + v; return `${a}="${v}"`; });
// les modules s'importent entre eux sans empreinte : la carte les renvoie vers la bonne adresse. Elle doit être AVANT le premier modulepreload.
s = s.replace('<!-- vite -->', () => `<!-- vite -->\n<script type="importmap">${JSON.stringify({ imports: modules })}</script>`);
fs.writeFileSync(page, s); console.log(Object.keys(modules).length + ' modules et ' + (s.match(/\.css\?v=/g) || []).length + ' styles tamponnés');
