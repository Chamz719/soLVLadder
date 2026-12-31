import { join } from 'node:path';

// The database keeps its original file name so existing accounts carry over.
export const dataDir = process.env.DATA_DIR || 'data';
export const dbFile = join(dataDir, 'elomath.db');
