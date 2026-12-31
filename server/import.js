// npm run import-problems -- path/to/set.csv
import { mkdirSync, readFileSync } from 'node:fs';
import { basename, extname } from 'node:path';
import { openDb } from './db.js';
import { readSheet } from './bank.js';
import { dataDir, dbFile } from './paths.js';

const file = process.argv[2];
if (!file) {
  console.error('Say which file to import, for example: npm run import-problems -- data/my-set.csv');
  process.exit(1);
}
let text;
try { text = readFileSync(file, 'utf8'); } catch (err) {
  console.error(`Could not read ${file}: ${err.message}`);
  process.exit(1);
}
const { problems, errors } = readSheet(text);
if (errors.length) {
  console.error(`Nothing was imported. Fix ${errors.length === 1 ? 'this' : `these ${errors.length} things`} first:`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
const name = basename(file, extname(file));
mkdirSync(dataDir, { recursive: true });
const db = openDb(dbFile);
const { added, updated, removed } = db.saveSet(name, problems);
db.close();
console.log(`Imported "${name}": ${added} added, ${updated} updated, ${removed} removed. It now has ${problems.length} problems.`);
