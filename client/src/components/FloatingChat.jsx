import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Bot } from 'lucide-react'
import ChatInterface from './ChatInterface'
import { useChat } from '../context/ChatContext'
import './FloatingChat.css'

const FloatingChat = () => {
  const { widgetState, openWidget, minimizeWidget, closeWidget, messages } = useChat()
  const location = useLocation()
  const isAIPage = location.pathname === '/ai-assistant'

  // The dedicated page already displays the full assistant.
  useEffect(() => {
    if (isAIPage && widgetState !== 'closed') {
      closeWidget()
    }
  }, [isAIPage, widgetState, closeWidget])

  // Prevent the page behind the full-screen mobile chat sheet from scrolling.
  useEffect(() => {
    if (isAIPage || widgetState !== 'open') return undefined

    const mediaQuery = window.matchMedia('(max-width: 640px)')
    const applyScrollLock = () => {
      document.body.style.overflow = mediaQuery.matches ? 'hidden' : ''
    }

    applyScrollLock()
    mediaQuery.addEventListener?.('change', applyScrollLock)

    return () => {
      mediaQuery.removeEventListener?.('change', applyScrollLock)
      document.body.style.overflow = ''
    }
  }, [isAIPage, widgetState])

  // Escape closes the floating assistant.
  useEffect(() => {
    if (widgetState !== 'open') return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeWidget()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [widgetState, closeWidget])

  if (isAIPage) return null

  const isOpen = widgetState === 'open'
  const isMinimized = widgetState === 'minimized'
  const launcherLabel = isMinimized ? 'Continue chat with Piyush AI' : 'Ask Piyush AI'

  return (
    <>
      {isOpen && (
        <section
          id="floating-chat-panel"
          className="floating-chat-panel"
          role="dialog"
          aria-label="Piyush AI chat assistant"
        >
          <ChatInterface variant="widget" onMinimize={minimizeWidget} onClose={closeWidget} />
        </section>
      )}

      {!isOpen && (
        <button
          type="button"
          className={`floating-chat-launcher ${isMinimized ? 'floating-chat-launcher--minimized' : ''}`}
          onClick={openWidget}
          aria-label={launcherLabel}
          title={launcherLabel}
        >
          <span className="floating-chat-launcher-icon" aria-hidden="true">
            <Bot size={23} strokeWidth={2} />
            {isMinimized && messages.length > 0 && <span className="floating-chat-launcher-dot" />}
          </span>
          <span className="floating-chat-launcher-label">{launcherLabel}</span>
        </button>
      )}
    </>
  )
}

export default FloatingChat
