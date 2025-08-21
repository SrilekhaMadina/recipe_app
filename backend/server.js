// server.js
import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'recipes.db');
if (!fs.existsSync(DB_PATH)) {
  console.error('Database not found. Run `npm run seed` first (seed creates recipes.db).');
  process.exit(1);
}

const db = new Database(DB_PATH, { readonly: true });
const app = express();
app.use(cors());
app.use(express.json());

// helper: parse numeric filters like ">=400" or "<= 400" or "200"
function parseNumFilter(s) {
  if (!s) return null;
  const m = String(s).trim().match(/^(>=|<=|>|<|=)?\s*(\d+(\.\d+)?)$/);
  if (!m) return null;
  return { op: m[1] || '=', value: Number(m[2]) };
}

// helper to extract calories integer from nutrients JSON stored as text
// uses regexp to remove non-digits
function caloriesSqlFragment() {
  // nutrients is JSON text in DB; extract calories value: json_extract(nutrients,'$.calories') might not exist in all sqlite builds.
  // We'll use regexp_replace equivalent not available—so we use substrings: use json_extract if available.
  // better-sqlite3 built with JSON1 usually supports json_extract
  return `CAST(
    REPLACE(
      REPLACE(
        json_extract(nutrients, '$.calories'), ' kcal', ''
      ), ' kcal.', ''
    ) AS INTEGER
  )`;
}

// GET /api/recipes?page=1&limit=10
app.get('/api/recipes', (req, res) => {
  const page = Math.max(1, parseInt(req.query.page || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '10', 10)));
  const offset = (page - 1) * limit;

  const totalRow = db.prepare('SELECT COUNT(*) AS c FROM recipes').get();
  const total = totalRow.c;

  const rows = db.prepare(`
    SELECT id, cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves
    FROM recipes
    ORDER BY rating DESC NULLS LAST
    LIMIT ? OFFSET ?
  `).all(limit, offset);

  // parse nutrients JSON string back to object
  const data = rows.map(r => ({ ...r, nutrients: r.nutrients ? JSON.parse(r.nutrients) : null }));

  res.json({ page, limit, total, data });
});

// GET /api/recipes/search?calories=<=400&title=pie&rating=>=4.5
app.get('/api/recipes/search', (req, res) => {
  const q = req.query;
  const params = [];
  let where = '1=1';

  if (q.title) {
    where += ' AND LOWER(title) LIKE ?';
    params.push(`%${String(q.title).toLowerCase()}%`);
  }
  if (q.cuisine) {
    where += ' AND cuisine = ?';
    params.push(q.cuisine);
  }
  const ratingFilter = parseNumFilter(q.rating);
  if (ratingFilter) {
    where += ` AND rating ${ratingFilter.op} ?`;
    params.push(ratingFilter.value);
  }
  const totalFilter = parseNumFilter(q.total_time);
  if (totalFilter) {
    where += ` AND total_time ${totalFilter.op} ?`;
    params.push(totalFilter.value);
  }
  const caloriesFilter = parseNumFilter(q.calories);
  if (caloriesFilter) {
    // use json_extract to get string, then strip non-digits via SUBSTR / regexp if not present - assume calories format like "389 kcal"
    // This implementation attempts to cast numeric prefix
    where += ` AND (${caloriesSqlFragment()}) ${caloriesFilter.op} ?`;
    params.push(caloriesFilter.value);
  }

  // pagination
  const page = Math.max(1, parseInt(q.page || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(q.limit || '50', 10)));
  const offset = (page - 1) * limit;

  const totalRow = db.prepare(`SELECT COUNT(*) as c FROM recipes WHERE ${where}`).get(...params);
  const total = totalRow.c;

  const rows = db.prepare(`
    SELECT id, cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves
    FROM recipes
    WHERE ${where}
    ORDER BY rating DESC NULLS LAST
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  const data = rows.map(r => ({ ...r, nutrients: r.nutrients ? JSON.parse(r.nutrients) : null }));

  res.json({ page, limit, total, data });
});

app.get('/health', (_, res) => res.json({ ok: true }));

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
