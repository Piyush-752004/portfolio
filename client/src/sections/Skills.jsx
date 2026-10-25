import './Skills.css'

const skillCategories = [
  {
    title: 'Programming',
    skills: ['Java', 'Python']
  },
  {
    title: 'Web Development',
    skills: ['React.js', 'Node.js', 'Express.js']
  },
  {
    title: 'Machine Learning & Data Science',
    skills: ['Machine Learning', 'Scikit-learn', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Data Modeling']
  },
  {
    title: 'Databases',
    skills: ['MySQL', 'PostgreSQL']
  },
  {
    title: 'Tools',
    skills: ['Git', 'GitHub', 'Jupyter Notebook', 'VS Code']
  },
  {
    title: 'Core Computer Science',
    skills: ['Data Structures and Algorithms', 'Object-Oriented Programming', 'DBMS']
  }
]

const Skills = () => {
  return (
    <section id="skills" className="skills">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Skills</h2>
          <p className="section-subtitle">Technologies and tools I work with</p>
        </div>
        <div className="skills-grid">
          {skillCategories.map((category, index) => (
            <div key={index} className="skill-category fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
              <h3 className="skill-category-title">{category.title}</h3>
              <div className="skill-badges">
                {category.skills.map((skill) => (
                  <span key={skill} className="skill-badge">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Skills
