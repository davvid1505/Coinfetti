import { copyFileSync, existsSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const seed = fileURLToPath(new URL('seed.json', import.meta.url));
const db = fileURLToPath(new URL('db.json', import.meta.url));

if (process.argv.includes('--reset') || !existsSync(db)) {
  copyFileSync(seed, `${db}.tmp`);
  renameSync(`${db}.tmp`, db);
}
