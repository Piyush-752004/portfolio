import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db/pool.js';
import { config } from '../config.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

function parseMessageId(value) {
  if (!/^\d+$/.test(String(value))) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      username.trim().length === 0 ||
      username.length > 100 ||
      password.length === 0 ||
      password.length > 200
    ) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const { rows } = await pool.query(
      'SELECT id, username, password_hash FROM admins WHERE username = $1',
      [username.trim()]
    );
    const admin = rows[0];

    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const validPassword = await bcrypt.compare(password, admin.password_hash);

    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    await pool.query('UPDATE admins SET last_login = NOW() WHERE id = $1', [admin.id]);

    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      config.jwtSecret,
      {
        algorithm: 'HS256',
        expiresIn: '24h',
        issuer: config.jwtIssuer,
        audience: config.jwtAudience,
      }
    );

    return res.json({ success: true, token, username: admin.username });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ error: 'Login failed.' });
  }
});

// Get all messages (protected)
router.get('/messages', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, email, subject, message, status, created_at
       FROM messages
       ORDER BY created_at DESC, id DESC`
    );

    return res.json({ messages: rows });
  } catch (error) {
    console.error('Error fetching messages:', error.message);
    return res.status(500).json({ error: 'Failed to fetch messages.' });
  }
});

// Get single message (protected)
router.get('/messages/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseMessageId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid message ID.' });
    }

    const { rows } = await pool.query('SELECT * FROM messages WHERE id = $1', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    return res.json({ message: rows[0] });
  } catch (error) {
    console.error('Error fetching message:', error.message);
    return res.status(500).json({ error: 'Failed to fetch message.' });
  }
});

// Mark message as read/unread (protected)
router.patch('/messages/:id/status', authenticateToken, async (req, res) => {
  try {
    const id = parseMessageId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid message ID.' });
    }

    const { status } = req.body || {};

    if (!['read', 'unread'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be "read" or "unread".' });
    }

    const { rows } = await pool.query(
      `UPDATE messages
       SET status = $1
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    return res.json({ success: true, message: rows[0] });
  } catch (error) {
    console.error('Error updating message status:', error.message);
    return res.status(500).json({ error: 'Failed to update message status.' });
  }
});

// Delete message (protected)
router.delete('/messages/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseMessageId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'Invalid message ID.' });
    }

    const { rowCount } = await pool.query('DELETE FROM messages WHERE id = $1', [id]);

    if (rowCount === 0) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    return res.json({ success: true, message: 'Message deleted successfully.' });
  } catch (error) {
    console.error('Error deleting message:', error.message);
    return res.status(500).json({ error: 'Failed to delete message.' });
  }
});

export default router;
