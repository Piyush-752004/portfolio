import express from 'express';
import rateLimit from 'express-rate-limit';
import { ChatError, createChatReply } from '../services/groq.js';

const router = express.Router();

const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_MESSAGES = 12; // six complete user/assistant turns
const MAX_HISTORY_ITEM_CHARS = 8000;
const MAX_HISTORY_TOTAL_CHARS = 20_000;

const chatLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.set('Retry-After', String(Math.ceil((5 * 60 * 1000) / 1000)));
    res.status(429).json({
      error: "You're sending messages too quickly. Please wait a moment and try again.",
      code: 'RATE_LIMITED',
    });
  },
});

/**
 * Validate and normalize the conversation history sent by the browser.
 * Only user/assistant turns are accepted; system or tool roles are rejected.
 * Returns { history } on success or { error } on failure.
 */
export function validateHistory(rawHistory) {
  if (rawHistory === undefined || rawHistory === null) {
    return { history: [] };
  }

  if (!Array.isArray(rawHistory)) {
    return { error: 'Invalid conversation history.' };
  }

  const cleaned = [];
  for (const entry of rawHistory) {
    if (!entry || typeof entry !== 'object') {
      return { error: 'Invalid conversation history.' };
    }

    const { role, content } = entry;
    if (role !== 'user' && role !== 'assistant') {
      return { error: 'Invalid conversation history.' };
    }
    if (typeof content !== 'string') {
      return { error: 'Invalid conversation history.' };
    }

    const trimmed = content.trim();
    if (!trimmed || trimmed.length > MAX_HISTORY_ITEM_CHARS) {
      return { error: 'Invalid conversation history.' };
    }

    const previousRole = cleaned.length > 0 ? cleaned[cleaned.length - 1].role : null;
    if (previousRole === role || (!previousRole && role !== 'user')) {
      return { error: 'Invalid conversation history.' };
    }

    cleaned.push({ role, content: trimmed });
  }

  // History represents completed turns, so it must end with an assistant reply.
  if (cleaned.length > 0 && cleaned[cleaned.length - 1].role !== 'assistant') {
    return { error: 'Invalid conversation history.' };
  }

  // Keep only the most recent complete turns, newest first, within limits.
  const trimmedHistory = [];
  let totalChars = 0;

  for (let index = cleaned.length - 1; index >= 0; index -= 2) {
    const assistantMessage = cleaned[index];
    const userMessage = cleaned[index - 1];
    if (!userMessage || !assistantMessage) {
      break;
    }

    const pairChars = userMessage.content.length + assistantMessage.content.length;
    if (
      trimmedHistory.length + 2 > MAX_HISTORY_MESSAGES ||
      totalChars + pairChars > MAX_HISTORY_TOTAL_CHARS
    ) {
      break;
    }

    trimmedHistory.unshift(userMessage, assistantMessage);
    totalChars += pairChars;
  }

  return { history: trimmedHistory };
}

router.post('/', chatLimiter, async (req, res) => {
  const { message, history: rawHistory } = req.body || {};

  if (typeof message !== 'string') {
    return res.status(400).json({ error: 'Please enter a message.', code: 'INVALID_MESSAGE' });
  }

  const trimmedMessage = message.trim();
  if (!trimmedMessage) {
    return res.status(400).json({ error: 'Please enter a message.', code: 'INVALID_MESSAGE' });
  }

  if (trimmedMessage.length > MAX_MESSAGE_CHARS) {
    return res.status(400).json({
      error: 'Your message is too long. Please keep it under 2,000 characters.',
      code: 'MESSAGE_TOO_LONG',
    });
  }

  const historyResult = validateHistory(rawHistory);
  if (historyResult.error) {
    return res.status(400).json({ error: historyResult.error, code: 'INVALID_HISTORY' });
  }

  try {
    const { reply, model } = await createChatReply({
      message: trimmedMessage,
      history: historyResult.history,
    });

    return res.json({ reply, model });
  } catch (error) {
    if (error instanceof ChatError) {
      if (error.retryAfter) {
        res.set('Retry-After', String(error.retryAfter));
      }
      if (error.status >= 500 || error.status === 429) {
        console.error('Chat request failed:', error.message);
      }
      return res.status(error.status).json({ error: error.publicMessage, code: error.code });
    }

    console.error('Unexpected chat error:', error?.message || error);
    return res.status(500).json({
      error: 'Something went wrong while generating a response. Please try again.',
      code: 'CHAT_ERROR',
    });
  }
});

export default router;
