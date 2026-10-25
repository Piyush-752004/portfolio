import express from 'express';
import rateLimit from 'express-rate-limit';
import db from '../db/pool.js';

const router = express.Router();

// Rate limiting for contact form
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: { error: 'Too many messages sent. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', contactLimiter, async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Server-side validation
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    if (typeof name !== 'string' || typeof email !== 'string' || 
        typeof subject !== 'string' || typeof message !== 'string') {
      return res.status(400).json({ error: 'Invalid input format.' });
    }

    // Trim and validate
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length === 0 || trimmedName.length > 100) {
      return res.status(400).json({ error: 'Name must be between 1 and 100 characters.' });
    }

    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    if (trimmedSubject.length === 0 || trimmedSubject.length > 200) {
      return res.status(400).json({ error: 'Subject must be between 1 and 200 characters.' });
    }

    if (trimmedMessage.length === 0 || trimmedMessage.length > 5000) {
      return res.status(400).json({ error: 'Message must be between 1 and 5000 characters.' });
    }

    const ipAddress = req.ip || req.connection.remoteAddress;

    // Insert message into database using parameterized query
    const stmt = db.prepare(
      'INSERT INTO messages (name, email, subject, message, ip_address) VALUES (?, ?, ?, ?, ?)'
    );
    const result = stmt.run(trimmedName, trimmedEmail, trimmedSubject, trimmedMessage, ipAddress);

    res.status(201).json({ 
      success: true, 
      message: 'Message sent successfully!',
      id: result.lastInsertRowid
    });
  } catch (error) {
    console.error('Error saving message:', error);
    res.status(500).json({ error: 'Failed to send message. Please try again.' });
  }
});

export default router;
