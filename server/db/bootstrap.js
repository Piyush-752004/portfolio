import bcrypt from 'bcryptjs';
import { config } from '../config.js';
import pool from './pool.js';

const BCRYPT_ROUNDS = 12;

export async function syncAdminAccount() {
  if (!config.adminUsername || !config.adminPassword) {
    console.log('Admin bootstrap skipped: ADMIN_USERNAME or ADMIN_PASSWORD is not set.');
    return;
  }

  const existing = await pool.query(
    'SELECT id, password_hash FROM admins WHERE username = $1',
    [config.adminUsername]
  );

  if (existing.rows.length === 0) {
    const passwordHash = await bcrypt.hash(config.adminPassword, BCRYPT_ROUNDS);

    await pool.query(
      `INSERT INTO admins (username, email, password_hash)
       VALUES ($1, $2, $3)`,
      [config.adminUsername, config.adminEmail, passwordHash]
    );

    console.log(`Admin account created: ${config.adminUsername}`);
    return;
  }

  const admin = existing.rows[0];
  const passwordMatches = await bcrypt.compare(config.adminPassword, admin.password_hash);

  if (!passwordMatches) {
    const passwordHash = await bcrypt.hash(config.adminPassword, BCRYPT_ROUNDS);
    await pool.query(
      'UPDATE admins SET password_hash = $1 WHERE id = $2',
      [passwordHash, admin.id]
    );
    console.log(`Admin password synchronized for existing account: ${config.adminUsername}`);
  }
}
