import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import { env } from '../config/env.js';

const databasePath = path.resolve(env.DATABASE_PATH);

fs.mkdirSync(path.dirname(databasePath), {
  recursive: true,
});

export const db = new Database(databasePath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');