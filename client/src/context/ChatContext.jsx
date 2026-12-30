import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { api } from '../utils/api';

export const CHAT_WELCOME_MESSAGE =
  "Hey! I'm Piyush AI. I can help you explore Piyush's background, professional experience, technical skills and projects. What would you like to know?";

export const SUGGESTED_QUESTIONS = [
  'Tell me about Piyush.',
  'What is his Turing experience?',
  'Explain his AI/ML projects.',
  'What programming languages does he know?',
  'Tell me about his AI Resume Analyzer.',
  'How does he use Java for DSA?',
  'What is his latest project?',
  'What are his career interests?',
];

export const FOLLOW_UP_QUESTIONS = [
  'What is his educational background?',
  'Tell me about his RAG and LLM learning.',
  'What is his experience with Python and AI/ML?',
  'Which technologies is he currently learning?',
  'What kind of roles is he interested in?',
];

export const MAX_MESSAGE_CHARS = 2000;

const MAX_HISTORY_MESSAGES = 12;
const REQUEST_TIMEOUT_MS = 45_000;

const ChatContext = createContext(null);

let messageSequence = 0;
const nextMessageId = () => {
  messageSequence += 1;
  return `msg-${Date.now()}-${messageSequence}`;
};

function fallbackMessageForStatus(status) {
  if (status === 429) {
    return "I'm receiving too many questions right now. Please wait a moment and try again.";
  }
  if (status === 413) {
    return 'This conversation has become too long. Please start a new chat and try again.';
  }
  if (status === 400) {
    return "I couldn't process that message. Please try rephrasing it.";
  }
  if (status === 503 || status === 502 || status === 504) {
    return 'The AI assistant is temporarily unavailable. Please try again in a moment.';
  }
  return 'Something went wrong while generating a response. Please try again.';
}

export function ChatProvider({ children }) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [draft, setDraft] = useState('');
  // closed | open | minimized - shared across the floating widget and page
  const [widgetState, setWidgetState] = useState('closed');

  const messagesRef = useRef([]);
  const loadingRef = useRef(false);
  const requestIdRef = useRef(0);
  const abortRef = useRef(null);

  const commitMessages = useCallback((updater) => {
    const next = typeof updater === 'function' ? updater(messagesRef.current) : updater;
    messagesRef.current = next;
    setMessages(next);
  }, []);

  const sendMessage = useCallback(
    async (rawText) => {
      const content = typeof rawText === 'string' ? rawText.trim() : '';
      if (!content || loadingRef.current) {
        return;
      }

      if (content.length > MAX_MESSAGE_CHARS) {
        setError({
          message: `Messages can be up to ${MAX_MESSAGE_CHARS.toLocaleString()} characters. Please shorten your question.`,
          code: 'MESSAGE_TOO_LONG',
          failedMessage: null,
        });
        return;
      }

      const baseMessages = messagesRef.current;
      const history = baseMessages
        .filter((item) => item.role === 'user' || item.role === 'assistant')
        .map(({ role, content: text }) => ({ role, content: text }))
        .slice(-MAX_HISTORY_MESSAGES);

      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;
      loadingRef.current = true;
      setIsLoading(true);
      setError(null);
      setDraft('');

      const userMessage = { id: nextMessageId(), role: 'user', content };
      commitMessages([...baseMessages, userMessage]);

      const controller = new AbortController();
      abortRef.current = controller;
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      try {
        const response = await api.post(
          '/api/chat',
          { message: content, history },
          { signal: controller.signal }
        );

        let data = null;
        try {
          data = await response.json();
        } catch {
          data = null;
        }

        if (requestId !== requestIdRef.current) {
          return;
        }

        if (!response.ok || !data || typeof data.reply !== 'string' || !data.reply.trim()) {
          const requestError = new Error(
            (data && typeof data.error === 'string' && data.error) ||
              fallbackMessageForStatus(response.status)
          );
          requestError.code = data?.code;
          throw requestError;
        }

        const assistantMessage = {
          id: nextMessageId(),
          role: 'assistant',
          content: data.reply.trim(),
        };
        commitMessages([...messagesRef.current, assistantMessage]);
      } catch (requestError) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        const isAbort = requestError?.name === 'AbortError';
        const isNetworkError = requestError instanceof TypeError;
        const message = isAbort
          ? 'The AI assistant took too long to respond. Please try again.'
          : isNetworkError
            ? "I couldn't reach the AI server. Please check your connection and try again."
            : requestError?.message ||
              'Something went wrong while generating a response. Please try again.';

        // Roll back the optimistic user bubble so the visible conversation always
        // contains complete turns; restore the text in the composer for editing.
        commitMessages(baseMessages);
        setDraft((current) => (current ? current : content));
        setError({
          message,
          code:
            requestError?.code ||
            (isAbort ? 'AI_TIMEOUT' : isNetworkError ? 'NETWORK_ERROR' : 'CHAT_ERROR'),
          failedMessage: content,
        });
      } finally {
        clearTimeout(timeoutId);
        if (requestId === requestIdRef.current) {
          abortRef.current = null;
          loadingRef.current = false;
          setIsLoading(false);
        }
      }
    },
    [commitMessages]
  );

  const clearConversation = useCallback(() => {
    requestIdRef.current += 1;
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    loadingRef.current = false;
    setIsLoading(false);
    commitMessages([]);
    setError(null);
    setDraft('');
  }, [commitMessages]);

  const retryLastMessage = useCallback(() => {
    if (error?.failedMessage && !loadingRef.current) {
      return sendMessage(error.failedMessage);
    }
    return undefined;
  }, [error, sendMessage]);

  const dismissError = useCallback(() => setError(null), []);

  const openWidget = useCallback(() => setWidgetState('open'), []);
  const minimizeWidget = useCallback(() => setWidgetState('minimized'), []);
  const closeWidget = useCallback(() => setWidgetState('closed'), []);

  const askQuestion = useCallback(
    (question) => {
      setWidgetState('open');
      return sendMessage(question);
    },
    [sendMessage]
  );

  const value = useMemo(
    () => ({
      messages,
      isLoading,
      error,
      draft,
      setDraft,
      widgetState,
      sendMessage,
      askQuestion,
      retryLastMessage,
      dismissError,
      clearConversation,
      openWidget,
      minimizeWidget,
      closeWidget,
    }),
    [
      messages,
      isLoading,
      error,
      draft,
      widgetState,
      sendMessage,
      askQuestion,
      retryLastMessage,
      dismissError,
      clearConversation,
      openWidget,
      minimizeWidget,
      closeWidget,
    ]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}
