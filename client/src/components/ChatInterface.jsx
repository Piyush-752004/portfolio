import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowUpRight,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react'
import AIAvatar from './AIAvatar'
import MessageContent from './MessageContent'
import {
  CHAT_WELCOME_MESSAGE,
  FOLLOW_UP_QUESTIONS,
  MAX_MESSAGE_CHARS,
  SUGGESTED_QUESTIONS,
  useChat,
} from '../context/ChatContext'
import './ChatInterface.css'

const WIDGET_SUGGESTION_COUNT = 4

const ChatInterface = ({ variant = 'page', onMinimize, onClose }) => {
  const {
    messages,
    isLoading,
    error,
    draft,
    setDraft,
    sendMessage,
    retryLastMessage,
    dismissError,
    clearConversation,
  } = useChat()

  const isPage = variant === 'page'
  const scrollRef = useRef(null)
  const inputRef = useRef(null)

  const hasConversation = messages.length > 0 || draft.length > 0 || Boolean(error)

  const focusInput = useCallback(() => {
    // Avoid popping up the on-screen keyboard on phones and tablets when
    // a chat opens or a suggested question is tapped.
    const hasFinePointer =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!hasFinePointer) return
    inputRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    focusInput()
  }, [focusInput])

  // Keep the newest message, typing indicator and errors in view. When the
  // conversation is empty, start from the top so the welcome heading is never
  // clipped above the scroll area.
  useEffect(() => {
    const container = scrollRef.current
    if (!container) return
    if (messages.length === 0 && !isLoading && !error) {
      container.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    container.scrollTo({
      top: container.scrollHeight,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }, [messages, isLoading, error])

  // Grow the textarea with its content up to a fixed maximum height.
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [draft])

  const submitText = useCallback(
    (text) => {
      const value = String(text ?? '').trim()
      if (!value || isLoading) return
      focusInput()
      sendMessage(value)
    },
    [focusInput, isLoading, sendMessage]
  )

  const handleSubmit = (event) => {
    event.preventDefault()
    if (isLoading) return
    submitText(draft)
  }

  const handleKeyDown = (event) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    if (event.nativeEvent?.isComposing) return
    event.preventDefault()
    if (!isLoading) {
      submitText(draft)
    }
  }

  const handleReset = () => {
    clearConversation()
    focusInput()
  }

  const askedQuestions = useMemo(
    () =>
      new Set(
        messages
          .filter((message) => message.role === 'user')
          .map((message) => message.content.trim().toLowerCase())
      ),
    [messages]
  )

  const followUps = useMemo(
    () => FOLLOW_UP_QUESTIONS.filter((question) => !askedQuestions.has(question.toLowerCase())),
    [askedQuestions]
  )

  const lastMessage = messages[messages.length - 1]
  const showFollowUps =
    messages.length > 0 &&
    !isLoading &&
    !error &&
    lastMessage?.role === 'assistant' &&
    followUps.length > 0

  const visibleSuggestions = isPage ? SUGGESTED_QUESTIONS : SUGGESTED_QUESTIONS.slice(0, WIDGET_SUGGESTION_COUNT)
  const visibleFollowUps = followUps.slice(0, isPage ? 4 : 3)
  const EmptyTitleTag = isPage ? 'h1' : 'h2'

  const errorNotice = error ? (
    <div className="chat-error" role="alert">
      <span className="chat-error-icon" aria-hidden="true">
        <AlertCircle size={18} />
      </span>
      <div className="chat-error-body">
        <p className="chat-error-message">{error.message}</p>
        <div className="chat-error-actions">
          {error.failedMessage && (
            <button
              type="button"
              className="chat-error-btn chat-error-btn--retry"
              onClick={retryLastMessage}
              disabled={isLoading}
            >
              <RefreshCw size={14} />
              Try again
            </button>
          )}
          <button type="button" className="chat-error-btn" onClick={dismissError}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  ) : null

  return (
    <div className={`chat-interface chat-interface--${variant}`}>
      <header className="chat-topbar">
        <div className="chat-topbar-inner">
          <div className="chat-identity">
            <AIAvatar size={isPage ? 'md' : 'sm'} />
            <div className="chat-identity-text">
              <span className="chat-identity-name">PIYUSH AI</span>
              <span className="chat-identity-subtitle">
                Your personal AI guide to Piyush Chauhan.
              </span>
            </div>
          </div>

          <div className="chat-topbar-actions">
            <button
              type="button"
              className="chat-icon-btn"
              onClick={handleReset}
              disabled={!hasConversation}
              aria-label="New chat"
              title="New chat"
            >
              <Plus size={17} />
              <span className="chat-btn-label">New chat</span>
            </button>
            <button
              type="button"
              className="chat-icon-btn"
              onClick={handleReset}
              disabled={!hasConversation}
              aria-label="Clear conversation"
              title="Clear conversation"
            >
              <Trash2 size={16} />
              <span className="chat-btn-label">Clear</span>
            </button>
            {!isPage && onMinimize && (
              <button
                type="button"
                className="chat-icon-btn chat-icon-btn--square"
                onClick={onMinimize}
                aria-label="Minimize chat"
                title="Minimize chat"
              >
                <Minus size={18} />
              </button>
            )}
            {!isPage && onClose && (
              <button
                type="button"
                className="chat-icon-btn chat-icon-btn--square"
                onClick={onClose}
                aria-label="Close chat"
                title="Close chat"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      </header>

      <div
        className="chat-scroll"
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-label="Conversation with Piyush AI"
      >
        <div className="chat-scroll-inner">
          {messages.length === 0 ? (
            <div className="chat-empty">
              <AIAvatar size={isPage ? 'xl' : 'lg'} pulse />

              <div className="chat-empty-copy">
                {isPage && (
                  <span className="chat-empty-eyebrow">
                    <Sparkles size={13} />
                    AI Portfolio Assistant
                  </span>
                )}
                <EmptyTitleTag className="chat-empty-title">
                  Ask me anything about Piyush
                </EmptyTitleTag>
                <div className="chat-row chat-row-assistant chat-row-welcome">
                  <AIAvatar size="sm" />
                  <div className="chat-bubble chat-bubble-assistant chat-bubble-welcome">
                    <MessageContent text={CHAT_WELCOME_MESSAGE} />
                  </div>
                </div>
              </div>

              <div className="chat-suggestions">
                <div className="chat-suggestions-head">
                  <span className="chat-suggestions-label">
                    <Sparkles size={13} />
                    Suggested questions
                  </span>
                  {!isPage && <span className="chat-suggestions-hint">Tap to ask</span>}
                </div>
                <div className="chat-suggestions-grid">
                  {visibleSuggestions.map((question, index) => (
                    <button
                      key={question}
                      type="button"
                      className="chat-suggestion"
                      style={{ animationDelay: `${index * 45}ms` }}
                      onClick={() => submitText(question)}
                      disabled={isLoading}
                    >
                      <span>{question}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </button>
                  ))}
                </div>
                {!isPage && (
                  <Link to="/ai-assistant" className="chat-more-link" onClick={onClose}>
                    See all suggested questions
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                )}
              </div>

              {errorNotice}
            </div>
          ) : (
            <div className="chat-messages">
              {messages.map((message) => (
                <div key={message.id} className={`chat-row chat-row-${message.role}`}>
                  {message.role === 'assistant' && <AIAvatar size="sm" />}
                  <div className={`chat-bubble chat-bubble-${message.role}`}>
                    {message.role === 'assistant' ? (
                      <MessageContent text={message.content} />
                    ) : (
                      <p className="chat-user-text">{message.content}</p>
                    )}
                  </div>
                  {message.role === 'user' && (
                    <span className="chat-user-avatar" aria-hidden="true">
                      <User size={15} />
                    </span>
                  )}
                </div>
              ))}

              {isLoading && (
                <div
                  className="chat-row chat-row-assistant chat-row-typing"
                  role="status"
                  aria-live="polite"
                >
                  <AIAvatar size="sm" />
                  <div className="chat-bubble chat-bubble-assistant chat-typing-bubble">
                    <span className="chat-typing-dots" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                    <span className="chat-typing-label">Piyush AI is typing…</span>
                  </div>
                </div>
              )}

              {errorNotice}

              {showFollowUps && (
                <div className="chat-followups">
                  <span className="chat-followups-label">
                    <Sparkles size={13} />
                    Follow-up questions
                  </span>
                  <div className="chat-followups-list">
                    {visibleFollowUps.map((question) => (
                      <button
                        key={question}
                        type="button"
                        className="chat-followup-chip"
                        onClick={() => submitText(question)}
                        disabled={isLoading}
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <form className="chat-composer" onSubmit={handleSubmit}>
        <div className="chat-composer-inner">
          <div className="chat-input-box">
            <textarea
              ref={inputRef}
              id={isPage ? 'ai-assistant-input' : 'piyush-ai-widget-input'}
              className="chat-input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about Piyush's experience, projects or skills..."
              rows={1}
              maxLength={MAX_MESSAGE_CHARS}
              aria-label="Message Piyush AI"
              autoComplete="off"
              spellCheck="true"
            />
            <button
              type="submit"
              className="chat-send-btn"
              disabled={!draft.trim() || isLoading}
              aria-label={isLoading ? 'Piyush AI is responding' : 'Send message'}
              title={isLoading ? 'Please wait for the current response' : 'Send message'}
            >
              {isLoading ? (
                <Loader2 size={18} className="chat-spin" />
              ) : (
                <Send size={17} />
              )}
            </button>
          </div>
          <div className="chat-composer-meta">
            <span className="chat-composer-hint">Enter to send · Shift + Enter for a new line</span>
            <span className="chat-composer-powered">Powered by Groq</span>
          </div>
        </div>
      </form>
    </div>
  )
}

export default ChatInterface
