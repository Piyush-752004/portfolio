import { config } from '../config.js';
import { loadKnowledgeBase } from '../knowledge/loader.js';
import { buildChatMessages } from '../knowledge/prompt.js';

const MODELS_TTL_MS = 10 * 60 * 1000;
const PREFERRED_MODEL = 'openai/gpt-oss-120b';
// Only used when the preferred model is missing from the account's live model
// list. Every fallback is still verified against Groq's /models response.
const FALLBACK_MODELS = [
  'openai/gpt-oss-20b',
  'qwen/qwen3.8-27b',
  'llama-3.3-70b-versatile',
];

const PLACEHOLDER_KEY = 'your_groq_api_key_here';

let modelsCache = null;
let loggedFallbackFor = null;
let lastResolvedModel = null;

export class ChatError extends Error {
  constructor({ status = 500, code = 'AI_ERROR', publicMessage, logMessage, retryAfter = null }) {
    super(logMessage || publicMessage || 'Chat service error');
    this.name = 'ChatError';
    this.status = status;
    this.code = code;
    this.publicMessage = publicMessage || 'The AI assistant is temporarily unavailable. Please try again in a moment.';
    this.retryAfter = retryAfter;
  }
}

export function isGroqConfigured() {
  return Boolean(config.groqApiKey) && config.groqApiKey !== PLACEHOLDER_KEY;
}

function unavailableError(logMessage) {
  return new ChatError({
    status: 503,
    code: 'AI_UNAVAILABLE',
    publicMessage: 'The AI assistant is temporarily unavailable. Please try again in a moment.',
    logMessage,
  });
}

function parseRetryAfter(headerValue, errorData) {
  const seconds = Number(headerValue);
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.min(120, Math.max(1, Math.ceil(seconds)));
  }
  const ms = Date.parse(headerValue || '');
  if (Number.isFinite(ms)) {
    return Math.min(120, Math.max(1, Math.ceil((ms - Date.now()) / 1000)));
  }
  const retryAfter = Number(errorData?.error?.retry_after ?? errorData?.retry_after);
  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    return Math.min(120, Math.max(1, Math.ceil(retryAfter)));
  }
  return 20;
}

function describeGroqError(data) {
  const error = data?.error || {};
  const parts = [error.message, error.code, error.type].filter(Boolean);
  return parts.join(' | ').replace(/\s+/g, ' ').slice(0, 300) || 'No error details returned.';
}

async function requestGroq(pathname, { method = 'GET', body, timeoutMs = 15_000 } = {}) {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    let response;
    try {
      response = await fetch(`${config.groqApiBaseUrl}${pathname}`, {
        method,
        headers: {
          Authorization: `Bearer ${config.groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
    } catch (error) {
      if (timedOut) {
        throw new ChatError({
          status: 504,
          code: 'AI_TIMEOUT',
          publicMessage: 'The AI assistant took too long to respond. Please try again.',
          logMessage: `Groq request timed out after ${timeoutMs}ms (${pathname}).`,
        });
      }
      throw unavailableError(`Groq request failed (${pathname}): ${error.message}`);
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      if (timedOut) {
        throw new ChatError({
          status: 504,
          code: 'AI_TIMEOUT',
          publicMessage: 'The AI assistant took too long to respond. Please try again.',
          logMessage: `Groq response timed out after ${timeoutMs}ms (${pathname}).`,
        });
      }
      data = null;
    }

    return {
      ok: response.ok,
      status: response.status,
      data,
      retryAfterHeader: response.headers.get('retry-after'),
    };
  } finally {
    clearTimeout(timer);
  }
}

export function clearModelCache() {
  modelsCache = null;
  loggedFallbackFor = null;
  lastResolvedModel = null;
}

async function getActiveModelIds({ forceRefresh = false } = {}) {
  if (!forceRefresh && modelsCache && modelsCache.expiresAt > Date.now()) {
    return modelsCache.ids;
  }

  const { ok, status, data, retryAfterHeader } = await requestGroq('/models', { timeoutMs: 10_000 });

  if (!ok) {
    const details = describeGroqError(data);
    if (status === 401 || status === 403) {
      throw unavailableError(`Groq rejected the configured API key (${status}). Check GROQ_API_KEY on the server. ${details}`);
    }
    if (status === 429) {
      const retryAfter = parseRetryAfter(retryAfterHeader, data);
      throw new ChatError({
        status: 429,
        code: 'RATE_LIMITED',
        publicMessage: "I'm receiving too many questions right now. Please wait a moment and try again.",
        logMessage: `Groq /models rate limit reached (429). Retry after ${retryAfter}s.`,
        retryAfter,
      });
    }
    throw unavailableError(`Groq /models failed with status ${status}: ${details}`);
  }

  const list = Array.isArray(data?.data) ? data.data : [];
  const ids = new Set(
    list
      .filter((model) => model && typeof model.id === 'string' && model.active !== false)
      .map((model) => model.id)
  );

  if (ids.size === 0) {
    throw unavailableError('Groq /models returned no active models.');
  }

  modelsCache = { ids, expiresAt: Date.now() + MODELS_TTL_MS };
  return ids;
}

/**
 * Pick the configured model if Groq currently lists it as active; otherwise use
 * the first supported fallback that Groq reports as active.
 */
export async function resolveModel({ forceRefresh = false } = {}) {
  if (!isGroqConfigured()) {
    throw unavailableError('GROQ_API_KEY is missing or still set to the placeholder value.');
  }

  const ids = await getActiveModelIds({ forceRefresh });
  const preferred = config.groqModel || PREFERRED_MODEL;
  const candidates = [preferred, ...FALLBACK_MODELS.filter((model) => model !== preferred)];
  const model = candidates.find((candidate) => ids.has(candidate));

  if (!model) {
    throw unavailableError(
      `No supported Groq model is active for this account. Tried: ${candidates.join(', ')}.`
    );
  }

  if (model !== preferred && loggedFallbackFor !== `${preferred}->${model}`) {
    loggedFallbackFor = `${preferred}->${model}`;
    console.warn(`[ai] Preferred Groq model "${preferred}" is unavailable; using "${model}" instead.`);
  }

  lastResolvedModel = model;
  return model;
}

export function getLastResolvedModel() {
  return lastResolvedModel;
}

function buildRequestPayload(model, messages) {
  const payload = {
    model,
    messages,
    temperature: 0.5,
    top_p: 0.9,
    max_completion_tokens: 1200,
    stream: false,
  };

  // Keep reasoning effort low for responsiveness and never return chain-of-thought
  // text to the browser.
  if (model.startsWith('openai/gpt-oss')) {
    payload.reasoning_effort = 'low';
    payload.include_reasoning = false;
  } else if (model.startsWith('qwen/')) {
    payload.reasoning_effort = 'low';
    payload.include_reasoning = false;
  }

  return payload;
}

function mapGroqCompletionError({ status, data, retryAfterHeader }) {
  const details = describeGroqError(data);
  const normalized = details.toLowerCase();

  if (status === 401 || status === 403) {
    return unavailableError(`Groq authentication failed (${status}). Check GROQ_API_KEY on the server. ${details}`);
  }

  if (status === 429) {
    const retryAfter = parseRetryAfter(retryAfterHeader, data);
    return new ChatError({
      status: 429,
      code: 'RATE_LIMITED',
      publicMessage: "I'm receiving too many questions right now. Please wait a moment and try again.",
      logMessage: `Groq rate limit reached (429). Retry after ${retryAfter}s. ${details}`,
      retryAfter,
    });
  }

  if (status === 413 || normalized.includes('context_length') || normalized.includes('context length') || normalized.includes('too large') || normalized.includes('too many tokens')) {
    return new ChatError({
      status: 413,
      code: 'CONVERSATION_TOO_LONG',
      publicMessage: 'This conversation has become too long for the AI service. Please start a new chat and try again.',
      logMessage: `Groq rejected the request as too large (${status}). ${details}`,
    });
  }

  if (status === 400 || status === 404 || status === 422) {
    return new ChatError({
      status: 502,
      code: 'AI_BAD_REQUEST',
      publicMessage: "I couldn't process that request. Try rephrasing your question or start a new chat.",
      logMessage: `Groq rejected the completion request (${status}). ${details}`,
    });
  }

  return new ChatError({
    status: 502,
    code: 'AI_UNAVAILABLE',
    publicMessage: 'The AI service is temporarily unavailable. Please try again in a moment.',
    logMessage: `Groq completion failed with status ${status}. ${details}`,
  });
}

function sanitizeReply(content) {
  if (typeof content !== 'string') {
    return '';
  }
  return content
    .replace(/^\s+|\s+$/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .slice(0, 8000);
}

/**
 * Generate a reply for one validated chat turn.
 *
 * @param {{ message: string, history: Array<{role: 'user'|'assistant', content: string}> }} input
 */
export async function createChatReply({ message, history = [] }) {
  if (!isGroqConfigured()) {
    throw unavailableError('GROQ_API_KEY is missing or still set to the placeholder value.');
  }

  let knowledge;
  try {
    knowledge = await loadKnowledgeBase();
  } catch (error) {
    throw unavailableError(`Knowledge base could not be loaded: ${error.message}`);
  }

  let model = await resolveModel();
  let messages = buildChatMessages({ knowledgeText: knowledge.text, history, message });
  let result = await requestGroq('/chat/completions', {
    method: 'POST',
    body: buildRequestPayload(model, messages),
    timeoutMs: 40_000,
  });

  // If Groq retired the model between cache refreshes, refresh the live model
  // list and retry once with an active model.
  if (!result.ok && (result.status === 400 || result.status === 404)) {
    const details = describeGroqError(result.data).toLowerCase();
    if (details.includes('model')) {
      console.warn(`[ai] Groq rejected model "${model}"; refreshing the active model list.`);
      const refreshedIds = await getActiveModelIds({ forceRefresh: true });
      const preferred = config.groqModel || PREFERRED_MODEL;
      const candidates = [preferred, ...FALLBACK_MODELS.filter((item) => item !== preferred)];
      const nextModel = candidates.find((candidate) => refreshedIds.has(candidate));

      if (nextModel && nextModel !== model) {
        model = nextModel;
        messages = buildChatMessages({ knowledgeText: knowledge.text, history, message });
        result = await requestGroq('/chat/completions', {
          method: 'POST',
          body: buildRequestPayload(model, messages),
          timeoutMs: 40_000,
        });
      }
    }
  }

  if (!result.ok) {
    throw mapGroqCompletionError(result);
  }

  const choice = result.data?.choices?.[0];
  const reply = sanitizeReply(choice?.message?.content);

  if (!reply) {
    throw new ChatError({
      status: 502,
      code: 'AI_EMPTY_RESPONSE',
      publicMessage: "I wasn't able to generate a response just now. Please try asking again.",
      logMessage: `Groq returned an empty completion. finish_reason=${choice?.finish_reason || 'unknown'}`,
    });
  }

  lastResolvedModel = model;
  return { reply, model };
}
