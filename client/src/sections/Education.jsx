import { GraduationCap } from 'lucide-react'
import './Education.css'

const educationData = [
  {
    degree: 'B.Tech in Computer Science and Engineering',
    institution: 'JC Bose University of Science and Technology, YMCA, Faridabad',
    duration: '2023–2027',
    details: 'CGPA: 8.0/10'
  },
  {
    degree: 'Class XII',
    institution: 'Vidya Mandir Public School, Sector 15, Faridabad',
    duration: '2022',
    details: '84.3%'
  },
  {
    degree: 'Class X',
    institution: 'Vidya Mandir Public School, Sector 15, Faridabad',
    duration: '2020',
    details: '84.6%'
  }
]

const Education = () => {
  return (
    <section id="education" className="education">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Education</h2>
          <p className="section-subtitle">My academic journey</p>
        </div>
        <div className="education-timeline">
          {educationData.map((edu, index) => (
            <div key={index} className="education-item fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="education-marker">
                <GraduationCap size={20} />
              </div>
              <div className="education-card">
                <div className="education-header">
                  <h3 className="education-degree">{edu.degree}</h3>
                  <span className="education-duration">{edu.duration}</span>
                </div>
                <p className="education-institution">{edu.institution}</p>
                <p className="education-details">{edu.details}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Education
