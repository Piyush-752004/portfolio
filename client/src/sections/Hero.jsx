import { ArrowRight, Download, Github, Linkedin, ExternalLink } from 'lucide-react'
import './Hero.css'

const Hero = () => {
  return (
    <section id="home" className="hero">
      <div className="hero-bg-decoration">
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
            Hi, I'm <span className="hero-title-gradient">Piyush Chauhan</span>
          </h1>
          <p className="hero-headline">
            Computer Science Engineering Student | Software Development & AI/ML
          </p>
          <p className="hero-description">
            A Computer Science Engineering student at JC Bose University, Faridabad, passionate about
            building scalable software solutions and exploring the frontiers of AI and Machine Learning.
            I thrive on turning complex problems into elegant, efficient code.
          </p>
          <div className="hero-cta">
            <a href="#projects" className="btn btn-primary">
              Explore My Work
              <ArrowRight size={18} />
            </a>
            <a href="#contact" className="btn btn-secondary">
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
            <div className="hero-image-glow"></div>
            <img
              src="/images/profile.jpeg"
              alt="Portrait of Piyush Chauhan"
              className="hero-image"
            />
            <div className="hero-image-border"></div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
