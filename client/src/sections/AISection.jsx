import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import AIAvatar from '../components/AIAvatar'
import { CHAT_WELCOME_MESSAGE, useChat } from '../context/ChatContext'
import './AISection.css'

const exampleQuestions = [
  'Tell me about Piyush.',
  'What is his Turing experience?',
  'Explain his AI/ML projects.',
  'What is his latest project?',
]

const highlights = [
  'Explore his background, education, projects and technical skills',
  'Ask follow-up questions — the conversation keeps its context',
  'Answers stay grounded in Piyush\u2019s profile, and it says when a detail isn\u2019t documented',
]

const AISection = () => {
  const { openWidget, askQuestion, isLoading } = useChat()

  return (
    <section id="meet-ai" className="ai-section" aria-labelledby="meet-ai-title">
      <div className="ai-section-bg" aria-hidden="true"></div>
      <div className="container">
        <div className="section-header ai-section-header">
          <span className="section-eyebrow">
            <Sparkles size={13} aria-hidden="true" />
            AI Assistant
          </span>
          <h2 id="meet-ai-title" className="section-title">
            Meet Piyush AI
          </h2>
          <p className="section-subtitle">Your personal AI guide to Piyush Chauhan.</p>
        </div>

        <div className="ai-showcase fade-in">
          <div className="ai-showcase-info">
            <div className="ai-showcase-identity">
              <AIAvatar size="xl" pulse />
              <div className="ai-showcase-identity-text">
                <span className="ai-showcase-name">PIYUSH AI</span>
                <span className="ai-showcase-role">
                  <Bot size={14} aria-hidden="true" />
                  AI portfolio assistant · Powered by Groq
                </span>
              </div>
            </div>

            <p className="ai-showcase-lead">
              Curious about Piyush&apos;s experience, projects or skills? Skip the scrolling and
              just ask. Piyush AI is a real conversational assistant that answers using
              Piyush&apos;s own profile as its source of truth.
            </p>

            <ul className="ai-showcase-points">
              {highlights.map((point) => (
                <li key={point}>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="ai-showcase-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={openWidget}>
                <MessageSquareText size={18} />
                Chat with My AI
              </button>
              <Link to="/ai-assistant" className="btn btn-secondary btn-lg">
                Open Full Assistant
                <ArrowRight size={17} />
              </Link>
            </div>

            <p className="ai-showcase-note">
              <ShieldCheck size={15} aria-hidden="true" />
              Private by design — the AI runs server-side and never exposes its instructions.
            </p>
          </div>

          <div className="ai-preview" aria-label="Piyush AI preview">
            <div className="ai-preview-topbar">
              <div className="ai-preview-dots" aria-hidden="true">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <div className="ai-preview-title">
                <AIAvatar size="sm" />
                <span>PIYUSH AI</span>
              </div>
              <span className="ai-preview-status">
                <span className="ai-preview-status-dot" aria-hidden="true"></span>
                Online
              </span>
            </div>

            <div className="ai-preview-body">
              <div className="ai-preview-welcome">
                <AIAvatar size="sm" />
                <div className="ai-preview-bubble">
                  <span className="ai-preview-name">PIYUSH AI</span>
                  <p>{CHAT_WELCOME_MESSAGE}</p>
                </div>
              </div>

              <div className="ai-preview-questions">
                <span className="ai-preview-label">
                  <Sparkles size={13} aria-hidden="true" />
                  Try asking
                </span>
                <div className="ai-preview-question-list">
                  {exampleQuestions.map((question) => (
                    <button
                      key={question}
                      type="button"
                      className="ai-preview-question"
                      onClick={() => askQuestion(question)}
                      disabled={isLoading}
                    >
                      <span>{question}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="ai-preview-foot">
              <span>Click a question to ask live</span>
              <Link to="/ai-assistant" className="ai-preview-link">
                Open full chat
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AISection
