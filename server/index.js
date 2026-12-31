import { mkdirSync } from 'node:fs';
import { createApp } from './app.js';
import { dataDir, dbFile } from './paths.js';

const port = Number(process.env.PORT) || 3000;
mkdirSync(dataDir, { recursive: true });
createApp({ dbFile }).server.listen(port, () => console.log(`soLVLadder is running at http://localhost:${port}`));
