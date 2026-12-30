import { ArrowRight, Github, Linkedin, ExternalLink, Sparkles, Bot } from 'lucide-react'
import { useChat } from '../context/ChatContext'
import './Hero.css'

const Hero = () => {
  const { openWidget } = useChat()

  return (
    <section id="home" className="hero">
      <div className="hero-bg-decoration" aria-hidden="true">
        <div className="hero-orb hero-orb-1"></div>
        <div className="hero-orb hero-orb-2"></div>
        <div className="hero-grid"></div>
      </div>

      <div className="container hero-container">
        <div className="hero-content fade-in">
          <div className="hero-badge">
            <span className="hero-badge-dot"></span>
            Available for opportunities
          </div>

          <h1 className="hero-title">
            Hi, I&apos;m <span className="hero-title-gradient">Piyush Chauhan</span>
          </h1>

          <p className="hero-headline">
            Computer Science Engineering Student | Software Development &amp; AI/ML
          </p>

          <p className="hero-description">
            A Computer Science Engineering student at JC Bose University, Faridabad, passionate about
            building scalable software solutions and exploring the frontiers of AI and Machine Learning.
            I thrive on turning complex problems into elegant, efficient code.
          </p>

          <div className="hero-cta">
            <a href="#projects" className="btn btn-primary btn-lg">
              Explore My Work
              <ArrowRight size={18} />
            </a>
            <button type="button" className="btn btn-ai btn-lg" onClick={openWidget}>
              <Sparkles size={17} />
              Chat with My AI
            </button>
            <a href="#contact" className="btn btn-secondary btn-lg">
              Contact Me
            </a>
          </div>

          <div className="hero-social">
            <span className="hero-social-label">Find me on</span>
            <div className="hero-social-links">
              <a
                href="https://github.com/Piyush-752004"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-social-link"
                aria-label="GitHub profile"
              >
                <Github size={20} />
              </a>
              <a
                href="https://www.linkedin.com/in/piyush-chauhan-1b92322a8"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-social-link"
                aria-label="LinkedIn profile"
              >
                <Linkedin size={20} />
              </a>
              <a
                href="https://leetcode.com/u/Piyushchauhan123/"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-social-link"
                aria-label="LeetCode profile"
              >
                <ExternalLink size={20} />
              </a>
            </div>
          </div>
        </div>

        <div className="hero-image-container fade-in">
          <div className="hero-image-frame">
            <div className="hero-image-glow" aria-hidden="true"></div>

            <div className="hero-image-card">
              <picture>
                <source
                  type="image/webp"
                  srcSet="/images/profile-640.webp 640w, /images/profile-1000.webp 1000w"
                  sizes="(max-width: 640px) 86vw, (max-width: 968px) 360px, 420px"
                />
                <img
                  src="/images/profile.jpeg"
                  alt="Portrait of Piyush Chauhan, Computer Science Engineering student focused on software development and AI/ML"
                  className="hero-image"
                  width="1000"
                  height="1282"
                  fetchpriority="high"
                  decoding="async"
                />
              </picture>
            </div>

            <div className="hero-floating-badge">
              <Sparkles size={14} aria-hidden="true" />
              AI/ML · GenAI · RAG
            </div>

            <button
              type="button"
              className="hero-ai-chip"
              onClick={openWidget}
              aria-label="Open Piyush AI chat"
            >
              <span className="hero-ai-chip-icon" aria-hidden="true">
                <Bot size={17} />
              </span>
              <span>Ask Piyush AI</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
