import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const BASE = new URL('..', import.meta.url).pathname.replace(/^\//, '');

const assets = [
  { url: 'https://globalpro.solarmanpv.com/static/img/logo.3bb12972.png', dest: 'public/images/logo.png' },
  { url: 'https://globalpro.solarmanpv.com/static/img/favicon.b2ede1be.png', dest: 'public/seo/favicon.png' },
  { url: 'https://globalpro.solarmanpv.com/static/img/qr.fdd3de13.png', dest: 'public/images/qr.png' },
  { url: 'https://globalpro.solarmanpv.com/static/img/userFace.92fb2266.svg', dest: 'public/images/userFace.svg' },
];

mkdirSync(join(BASE, 'public/images'), { recursive: true });
mkdirSync(join(BASE, 'public/seo'), { recursive: true });

async function download(url, dest) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = await res.arrayBuffer();
    const path = join(BASE, dest);
    writeFileSync(path, Buffer.from(buf));
    console.log(`✓ ${dest}`);
  } catch (e) {
    console.error(`✗ ${dest}: ${e.message}`);
  }
}

// 4 at a time
const chunks = [];
for (let i = 0; i < assets.length; i += 4) chunks.push(assets.slice(i, i + 4));
for (const chunk of chunks) await Promise.all(chunk.map(a => download(a.url, a.dest)));
console.log('Done.');
