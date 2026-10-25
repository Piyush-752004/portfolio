import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultSqlitePath = path.join(__dirname, '..', 'data', 'portfolio.db');
const sqlitePath = process.argv[2] ? path.resolve(process.argv[2]) : defaultSqlitePath;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required.');
}

if (!fs.existsSync(sqlitePath)) {
  console.log('No local SQLite database found. Nothing to import.');
  process.exit(0);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const sqlite = new DatabaseSync(sqlitePath, { readOnly: true });

try {
  const rows = sqlite
    .prepare('SELECT name, email, subject, message, status, created_at, ip_address FROM messages ORDER BY id')
    .all();

  let imported = 0;
  let skipped = 0;

  for (const row of rows) {
    const status = row.status === 'read' ? 'read' : 'unread';
    const createdAt = row.created_at ? new Date(`${String(row.created_at).replace(' ', 'T')}Z`) : null;
    const validCreatedAt = createdAt && !Number.isNaN(createdAt.getTime()) ? createdAt : null;

    const exists = await pool.query(
      `SELECT 1 FROM messages
       WHERE name = $1 AND email = $2 AND subject = $3
         AND message = $4 AND created_at = $5
       LIMIT 1`,
      [row.name, row.email, row.subject, row.message, validCreatedAt]
    );

    if (exists.rowCount > 0) {
      skipped += 1;
      continue;
    }

    await pool.query(
      `INSERT INTO messages (name, email, subject, message, status, created_at, ip_address)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6, NOW()), $7)`,
      [row.name, row.email, row.subject, row.message, status, validCreatedAt, row.ip_address]
    );
    imported += 1;
  }

  console.log(`Local SQLite import complete: ${imported} imported, ${skipped} already present.`);
} finally {
  sqlite.close();
  await pool.end();
}
