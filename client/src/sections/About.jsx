import { UserRound, Sparkles } from 'lucide-react'
import './About.css'

const focusAreas = ['Software Development', 'AI/ML', 'Data Modeling', 'Problem Solving']

const About = () => {
  return (
    <section id="about" className="about">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <UserRound size={13} aria-hidden="true" />
            Profile
          </span>
          <h2 className="section-title">About Me</h2>
          <p className="section-subtitle">Get to know me better</p>
        </div>
        <div className="about-content">
          <div className="about-card fade-in">
            <div className="about-card-glow" aria-hidden="true"></div>
            <div className="about-card-icon" aria-hidden="true">
              <Sparkles size={22} />
            </div>
            <p className="about-text">
              I&apos;m a Computer Science Engineering student at JC Bose University of Science and Technology,
              YMCA, Faridabad, with a strong passion for software development, data modeling, and AI/ML.
              I previously worked with Turing as a Research Engineering Expert on a project-based
              engagement from September to December 2026, designing and validating datasets and
              analytical benchmarks, evaluating AI systems against quality benchmarks, and working
              with distributed reviewers to standardize evaluation criteria.
            </p>
            <p className="about-text">
              I enjoy solving complex problems, working with data, and evaluating AI outputs against
              quality standards. My goal is to create impactful solutions that bridge the gap between
              technology and real-world challenges.
            </p>
            <div className="about-tags">
              {focusAreas.map((area) => (
                <span key={area} className="about-tag">
                  {area}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
