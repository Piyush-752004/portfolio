import { Trophy, Code, Users, Award } from 'lucide-react'
import './Achievements.css'

const achievements = [
  {
    icon: Code,
    text: 'Solved 100+ Data Structures and Algorithms problems'
  },
  {
    icon: Trophy,
    text: 'Built 2+ Python and machine-learning projects'
  },
  {
    icon: Users,
    text: 'Conducted code reviews and guided peers on OOP, DBMS, and DSA best practices'
  },
  {
    icon: Award,
    text: 'Earned a micro1 certificate for outstanding technical performance during the micro1 AI Interview, September 2026'
  }
]

const Achievements = () => {
  return (
    <section id="achievements" className="achievements">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Achievements</h2>
          <p className="section-subtitle">Milestones and recognition</p>
        </div>
        <div className="achievements-grid">
          {achievements.map((achievement, index) => {
            const Icon = achievement.icon
            return (
              <div key={index} className="achievement-card fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="achievement-icon">
                  <Icon size={22} />
                </div>
                <p className="achievement-text">{achievement.text}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default Achievements
