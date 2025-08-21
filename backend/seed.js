// seed.js
import fs from 'fs/promises';
import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'recipes.db');
const JSON_PATH = path.join(process.cwd(), 'recipes.json');

function numOrNull(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string') {
    const t = v.trim();
    if (!t) return null;
    if (t.toLowerCase() === 'nan') return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

async function main(){
  const raw = await fs.readFile(JSON_PATH, 'utf8');
  const arr = JSON.parse(raw);
  if (!Array.isArray(arr)) throw new Error('expected array');

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cuisine TEXT,
      title TEXT NOT NULL,
      rating REAL,
      prep_time INTEGER,
      cook_time INTEGER,
      total_time INTEGER,
      description TEXT,
      nutrients TEXT,
      serves TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_rating ON recipes (rating DESC);
    CREATE INDEX IF NOT EXISTS idx_total_time ON recipes (total_time);
    CREATE INDEX IF NOT EXISTS idx_title ON recipes (title);
    CREATE INDEX IF NOT EXISTS idx_cuisine ON recipes (cuisine);
  `);

  const insert = db.prepare(`
    INSERT INTO recipes (cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves)
    VALUES (@cuisine, @title, @rating, @prep_time, @cook_time, @total_time, @description, @nutrients, @serves)
  `);

  const stmt = db.transaction((rows) => {
    for (const r of rows) {
      const data = {
        cuisine: r.cuisine ?? null,
        title: (r.title ?? '').toString().trim(),
        rating: numOrNull(r.rating),
        prep_time: numOrNull(r.prep_time),
        cook_time: numOrNull(r.cook_time),
        total_time: numOrNull(r.total_time),
        description: r.description ?? null,
        nutrients: r.nutrients ? JSON.stringify(r.nutrients) : null,
        serves: r.serves ?? null
      };
      if (!data.title) continue;
      insert.run(data);
    }
  });

  // clear existing rows then insert
  db.exec('DELETE FROM recipes;');
  stmt(arr);

  console.log('Seeded', db.prepare('SELECT COUNT(*) AS c FROM recipes').get().c, 'rows');
  db.close();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
