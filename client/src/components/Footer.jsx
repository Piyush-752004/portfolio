import { Github, Linkedin, ExternalLink, Mail, Heart } from 'lucide-react'
import './Footer.css'

const Footer = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3 className="footer-logo">Piyush Chauhan</h3>
            <p className="footer-description">
              Computer Science Engineering Student | Software Development & AI/ML
            </p>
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
          </div>
        </div>
        <div className="footer-bottom">
          <p className="footer-copyright">
            © {currentYear} Piyush Chauhan. Built with <Heart size={14} className="footer-heart" /> using React & Vite
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
