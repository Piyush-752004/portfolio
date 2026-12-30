import { Briefcase, Building2 } from 'lucide-react'
import './Experience.css'

const Experience = () => {
  return (
    <section id="experience" className="experience">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Briefcase size={13} aria-hidden="true" />
            Career
          </span>
          <h2 className="section-title">Experience</h2>
          <p className="section-subtitle">Where I&apos;ve worked</p>
        </div>
        <div className="experience-content">
          <div className="experience-card fade-in">
            <div className="experience-glow" aria-hidden="true"></div>
            <div className="experience-header">
              <div className="experience-icon" aria-hidden="true">
                <Briefcase size={25} />
              </div>
              <div className="experience-info">
                <h3 className="experience-role">Project-Based AI Work</h3>
                <p className="experience-company">
                  <Building2 size={16} aria-hidden="true" />
                  Turing
                </p>
                <p className="experience-duration">
                  <span className="experience-duration-dot" aria-hidden="true"></span>
                  Project-based engagement
                </p>
              </div>
            </div>
            <div className="experience-body">
              <ul className="experience-list">
                <li>Work on AI-related project tasks through a project-based engagement with Turing</li>
                <li>Participated in a Turing Earth Science project</li>
                <li>Contribute to research- and evaluation-oriented activities and data processing</li>
                <li>Review task outputs against project requirements and quality standards</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Experience
