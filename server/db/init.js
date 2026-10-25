import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'portfolio.db');
const db = new Database(dbPath);

db.pragma('foreign_keys = ON');

function initDB() {
  try {
    console.log('Initializing SQLite database...');
    
    // Create tables
    db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        status TEXT DEFAULT 'unread' CHECK(status IN ('unread', 'read')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        ip_address TEXT
      );
      
      CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_login DATETIME
      );
      
      CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status);
      CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
    `);
    
    console.log('Schema created successfully');
    
    // Create admin user if credentials provided
    if (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) {
      const hashedPassword = bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10);
      
      const checkStmt = db.prepare('SELECT * FROM admins WHERE username = ?');
      const existingAdmin = checkStmt.get(process.env.ADMIN_USERNAME);
      
      if (!existingAdmin) {
        const insertStmt = db.prepare('INSERT INTO admins (username, email, password_hash) VALUES (?, ?, ?)');
        insertStmt.run(
          process.env.ADMIN_USERNAME, 
          process.env.ADMIN_EMAIL || 'admin@portfolio.local', 
          hashedPassword
        );
        console.log(`Admin user '${process.env.ADMIN_USERNAME}' created successfully`);
      } else {
        console.log(`Admin user '${process.env.ADMIN_USERNAME}' already exists`);
      }
    }
    
    console.log('Database initialization complete!');
    console.log(`Database location: ${dbPath}`);
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  } finally {
    db.close();
  }
}

initDB();
