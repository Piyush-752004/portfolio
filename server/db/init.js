import { runMigrations } from './migrate.js';
import { syncAdminAccount } from './bootstrap.js';

export async function initializeDatabase() {
  await runMigrations();
  await syncAdminAccount();
  console.log('PostgreSQL schema is ready.');
}
