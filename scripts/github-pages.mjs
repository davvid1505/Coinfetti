import { copyFileSync } from 'node:fs';

const folder = 'dist/coinfetti/browser';

copyFileSync(`${folder}/index.csr.html`, `${folder}/index.html`);
copyFileSync(`${folder}/index.csr.html`, `${folder}/404.html`);
