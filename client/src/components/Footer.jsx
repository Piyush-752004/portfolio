import { Link } from 'react-router-dom'
import {
  Github,
  Linkedin,
  ExternalLink,
  Mail,
  Heart,
  Sparkles,
  MessageSquareText,
} from 'lucide-react'
import { useChat } from '../context/ChatContext'
import './Footer.css'

const Footer = () => {
  const currentYear = new Date().getFullYear()
  const { openWidget } = useChat()

  return (
    <footer className="footer">
      <div className="footer-glow" aria-hidden="true"></div>
      <div className="container">
        <div className="footer-content">
          <div className="footer-section footer-brand">
            <h3 className="footer-logo">Piyush Chauhan</h3>
            <p className="footer-description">
              Computer Science Engineering Student | Software Development &amp; AI/ML
            </p>
            <p className="footer-tagline">
              Building practical AI and software projects, and learning in public.
            </p>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Explore</h4>
            <ul className="footer-nav">
              <li>
                <Link to="/ai-assistant" className="footer-nav-link footer-nav-link--ai">
                  <Sparkles size={15} aria-hidden="true" />
                  AI Assistant
                </Link>
              </li>
              <li>
                <a href="#projects" className="footer-nav-link">
                  Projects
                </a>
              </li>
              <li>
                <a href="#experience" className="footer-nav-link">
                  Experience
                </a>
              </li>
              <li>
                <a href="#contact" className="footer-nav-link">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Connect</h4>
            <div className="footer-social">
              <a
                href="https://github.com/Piyush-752004"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
                aria-label="GitHub"
              >
                <Github size={18} />
              </a>
              <a
                href="https://www.linkedin.com/in/piyush-chauhan-1b92322a8"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
                aria-label="LinkedIn"
              >
                <Linkedin size={18} />
              </a>
              <a
                href="https://leetcode.com/u/Piyushchauhan123/"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-link"
                aria-label="LeetCode"
              >
                <ExternalLink size={18} />
              </a>
              <a
                href="mailto:piyushchauhan752004@gmail.com"
                className="footer-social-link"
                aria-label="Email"
              >
                <Mail size={18} />
              </a>
            </div>
            <button type="button" className="footer-ai-btn" onClick={openWidget}>
              <MessageSquareText size={15} aria-hidden="true" />
              Chat with My AI
            </button>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {currentYear} Piyush Chauhan. Built with{' '}
            <Heart size={14} className="footer-heart" aria-hidden="true" /> using React &amp; Vite
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
