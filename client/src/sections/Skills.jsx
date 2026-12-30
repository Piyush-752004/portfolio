import { BrainCircuit, Code2, Cpu, Database, LayoutTemplate, Wrench, Sparkles } from 'lucide-react'
import './Skills.css'

const skillCategories = [
  {
    title: 'Programming',
    icon: Code2,
    accent: 'blue',
    skills: ['Java', 'Python'],
  },
  {
    title: 'AI, LLM & RAG',
    icon: BrainCircuit,
    accent: 'violet',
    skills: [
      'Generative AI',
      'Large Language Models',
      'Prompt Engineering',
      'RAG',
      'Embeddings',
      'Vector Search',
      'Qdrant',
      'Groq API',
      'LangChain (learning)',
      'PyTorch (learning)',
    ],
  },
  {
    title: 'Machine Learning & Data Science',
    icon: Sparkles,
    accent: 'cyan',
    skills: [
      'Machine Learning',
      'Scikit-learn',
      'Pandas',
      'NumPy',
      'Matplotlib',
      'Seaborn',
      'Data Modeling',
    ],
  },
  {
    title: 'Web Development',
    icon: LayoutTemplate,
    accent: 'blue',
    skills: ['React.js', 'Node.js', 'Express.js'],
  },
  {
    title: 'Databases',
    icon: Database,
    accent: 'violet',
    skills: ['MySQL', 'PostgreSQL'],
  },
  {
    title: 'Tools',
    icon: Wrench,
    accent: 'cyan',
    skills: ['Git', 'GitHub', 'Jupyter Notebook', 'VS Code', 'Docker', 'Streamlit'],
  },
  {
    title: 'Core Computer Science',
    icon: Cpu,
    accent: 'blue',
    skills: ['Data Structures and Algorithms', 'Object-Oriented Programming', 'DBMS'],
  },
]

const Skills = () => {
  return (
    <section id="skills" className="skills">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Cpu size={13} aria-hidden="true" />
            Technical Toolkit
          </span>
          <h2 className="section-title">Skills</h2>
          <p className="section-subtitle">Technologies and tools I work with</p>
        </div>
        <div className="skills-grid">
          {skillCategories.map((category, index) => {
            const Icon = category.icon
            return (
              <div
                key={category.title}
                className={`skill-category skill-category--${category.accent} fade-in`}
                style={{ animationDelay: `${index * 0.06}s` }}
              >
                <div className="skill-category-head">
                  <span className="skill-category-icon" aria-hidden="true">
                    <Icon size={19} />
                  </span>
                  <h3 className="skill-category-title">{category.title}</h3>
                </div>
                <div className="skill-badges">
                  {category.skills.map((skill) => (
                    <span key={skill} className="skill-badge">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        <p className="skills-note">
          <Sparkles size={14} aria-hidden="true" />
          AI, LLM and RAG topics include ongoing learning and exploration alongside project work.
        </p>
      </div>
    </section>
  )
}

export default Skills
