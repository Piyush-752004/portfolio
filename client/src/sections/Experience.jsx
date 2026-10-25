import { Briefcase } from 'lucide-react'
import './Experience.css'

const Experience = () => {
  return (
    <section id="experience" className="experience">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Experience</h2>
          <p className="section-subtitle">Where I've worked</p>
        </div>
        <div className="experience-content">
          <div className="experience-card fade-in">
            <div className="experience-header">
              <div className="experience-icon">
                <Briefcase size={24} />
              </div>
              <div className="experience-info">
                <h3 className="experience-role">Research Engineering Expert</h3>
                <p className="experience-company">Turing</p>
                <p className="experience-duration">Present</p>
              </div>
            </div>
            <div className="experience-body">
              <ul className="experience-list">
                <li>Work on specialized AI tasks and data-modeling workflows</li>
                <li>Help build, evaluate, and refine machine-learning pipelines</li>
                <li>Design and validate structured datasets and analytical benchmarks</li>
                <li>Contribute to evaluating model reasoning, accuracy, and performance</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Experience
