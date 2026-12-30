import express from 'express';
import cors from 'cors';
import { assertServerConfig, config } from './config.js';
import contactRoutes from './routes/contact.js';
import adminRoutes from './routes/admin.js';
import chatRoutes from './routes/chat.js';
import pool from './db/pool.js';
import { initializeDatabase } from './db/init.js';
import { loadKnowledgeBase } from './knowledge/loader.js';
import { isGroqConfigured } from './services/groq.js';

assertServerConfig();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const allowedOrigins = new Set([
  config.frontendUrl,
  ...(config.isProduction
    ? []
    : ['http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173']),
]);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Health check database error:', error.message);
    return res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  console.error('Unhandled server error:', err.message);
  return res.status(500).json({ error: 'Something went wrong!' });
});

try {
  await initializeDatabase();

  try {
    const knowledge = await loadKnowledgeBase();
    console.log(`Knowledge base loaded: ${knowledge.charCount} characters, ${knowledge.sections.length} sections.`);
  } catch (error) {
    console.warn(`Knowledge base unavailable at startup: ${error.message}`);
  }

  if (isGroqConfigured()) {
    console.log(`AI assistant configured (preferred model: ${config.groqModel}).`);
  } else {
    console.warn('AI assistant not configured: set GROQ_API_KEY in server/.env or the deployment environment.');
  }

  app.listen(config.port, '0.0.0.0', () => {
    console.log(`Server running on port ${config.port}`);
  });
} catch (error) {
  console.error('Failed to start server:', error.message);
  process.exit(1);
}
