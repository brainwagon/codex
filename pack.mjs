// Optional: run "node pack.mjs" to make a single offline, shareable card.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const file = path => new URL(path, import.meta.url);
const read = path => readFileSync(file(path), 'utf8');
const types = { webp: 'image/webp', svg: 'image/svg+xml', mp3: 'audio/mpeg' };

const html = read('index.html')
  .replace('<link rel="stylesheet" href="card.css">', () => '<style>\n' + read('card.css') + '</style>')
  .replace('<script defer src="card.js"></script>', '')
  .replace('</body>', () => '<script>\n' + read('card.js') + '</script>\n</body>')
  .replace(/assets\/[\w-]+\.(webp|svg|mp3)/g, (path, ext) =>
    'data:' + types[ext] + ';base64,' + readFileSync(file(path)).toString('base64'));

mkdirSync(file('dist'), {recursive: true});
writeFileSync(file('dist/A-Christmas-Wish.html'), html);
