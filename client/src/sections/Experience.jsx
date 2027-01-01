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
                <h3 className="experience-role">Research Engineering Expert</h3>
                <p className="experience-company">
                  <Building2 size={16} aria-hidden="true" />
                  Turing
                </p>
                <div className="experience-meta">
                  <span className="experience-duration">
                    <span className="experience-duration-dot" aria-hidden="true"></span>
                    September 2026 – December 2026
                  </span>
                  <span className="experience-engagement">
                    Previous project-based engagement · approximately 4 months
                  </span>
                </div>
              </div>
            </div>
            <div className="experience-body">
              <ul className="experience-list">
                <li>
                  Designed and validated structured datasets and analytical benchmarks to identify
                  failure trends and support root-cause analysis.
                </li>
                <li>
                  Evaluated AI system behaviour, accuracy, and edge-case reliability against strict
                  quality benchmarks.
                </li>
                <li>
                  Worked with distributed reviewers to standardize evaluation criteria, document
                  findings, and resolve technical discrepancies.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Experience
