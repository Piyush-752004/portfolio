import { ExternalLink, Github, CalendarDays, FolderCode, Sparkles } from 'lucide-react'
import { useChat } from '../context/ChatContext'
import './Projects.css'

const projects = [
  {
    title: 'Piyush AI \u2014 AI Candidate Chatbot',
    badge: 'Latest',
    duration: 'Development initiative',
    description:
      'An AI-powered assistant integrated into this portfolio to help recruiters and visitors learn about Piyush\u2019s education, professional experience, skills, projects and interests through natural-language conversation.',
    features: [
      'Conversational answers grounded in Piyush\u2019s profile knowledge base',
      'Follow-up questions with conversation context',
      'React frontend with a Node.js and Express API',
      'Server-side Groq LLM integration',
    ],
    technologies: ['React.js', 'Node.js', 'Express.js', 'Groq API', 'LLMs'],
    chatAction: true,
  },
  {
    title: 'Real-Time Fraud Detection & Transaction Risk Scoring System',
    description:
      'A machine-learning project designed to predict potentially fraudulent credit card transactions and assign risk levels.',
    technologies: [
      'Python',
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'XGBoost',
      'SHAP',
      'FastAPI',
      'PostgreSQL',
      'Streamlit',
      'Docker',
    ],
    features: [
      'Compare Logistic Regression, Random Forest, and XGBoost',
      'Evaluate using F1-score and PR-AUC',
      'Explain predictions with SHAP',
      'Support API-based predictions',
      'Use PostgreSQL and a Streamlit dashboard in the project design',
    ],
    liveDemo: 'https://frontend-flax-five-4qzcl70sk5.vercel.app/',
    featured: true,
  },
  {
    title: 'AI Resume Analyzer and Job Recommendation System',
    badge: 'Completed',
    duration: 'May 2025 \u2013 July 2025',
    description:
      'An application that analyses an uploaded resume against a job description, provides a similarity/matching result, and recommends jobs based on text similarity.',
    features: [
      'Resume upload and text extraction',
      'Resume and job-description comparison using NLP',
      'TF-IDF vectorization with cosine similarity',
      'Matching percentage and job recommendations',
    ],
    technologies: ['Python', 'NLP', 'Scikit-learn', 'Streamlit', 'Pandas', 'NumPy'],
    github: 'https://github.com/Piyush-752004/Ai-resume-analyzer',
  },
  {
    title: 'House Price Prediction Using Machine Learning',
    description: 'A machine-learning project for estimating house prices from property features.',
    technologies: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'Matplotlib', 'Seaborn'],
    features: [
      'Data preprocessing and missing-value handling',
      'Categorical encoding and feature scaling',
      'Compare Linear Regression and Random Forest Regressor',
      'Evaluate using RMSE, MAE, and R\u00B2',
      'Visualize model performance and feature importance',
    ],
    duration: 'August 2025 \u2013 October 2025',
  },
  {
    title: 'Frontend Quiz Application',
    description:
      'An interactive frontend quiz application designed to provide a simple, engaging quiz experience.',
    technologies: ['HTML', 'CSS', 'JavaScript'],
  },
]

const badgeClassFor = (label) => {
  if (label === 'Latest') return 'project-badge project-badge--latest'
  if (label === 'Completed') return 'project-badge project-badge--completed'
  return 'project-badge'
}

const Projects = () => {
  const { openWidget } = useChat()

  return (
    <section id="projects" className="projects">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <FolderCode size={13} aria-hidden="true" />
            Selected Work
          </span>
          <h2 className="section-title">Projects</h2>
          <p className="section-subtitle">Some of my recent work</p>
        </div>

        <div className="projects-grid">
          {projects.map((project, index) => {
            const badgeLabel = project.badge || (project.featured ? 'Featured' : null)
            const hasActions = Boolean(project.liveDemo || project.github || project.chatAction)

            return (
              <article
                key={project.title}
                className="project-card fade-in"
                style={{ animationDelay: `${index * 0.07}s` }}
              >
                <div className="project-card-header">
                  <span className="project-number">{String(index + 1).padStart(2, '0')}</span>
                  {badgeLabel && <span className={badgeClassFor(badgeLabel)}>{badgeLabel}</span>}
                </div>

                <h3 className="project-title">{project.title}</h3>

                {project.duration && (
                  <p className="project-duration">
                    <CalendarDays size={13} aria-hidden="true" />
                    {project.duration}
                  </p>
                )}

                <p className="project-description">{project.description}</p>

                {project.features && (
                  <ul className="project-features">
                    {project.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                )}

                <div className="project-tech">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="project-tech-badge">
                      {tech}
                    </span>
                  ))}
                </div>

                {hasActions && (
                  <div className="project-actions">
                    {project.liveDemo && (
                      <a
                        href={project.liveDemo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-sm"
                        aria-label={`View live demo of ${project.title}`}
                      >
                        <ExternalLink size={15} aria-hidden="true" />
                        Live Demo
                      </a>
                    )}
                    {project.github && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                        aria-label={`View GitHub repository for ${project.title}`}
                      >
                        <Github size={15} aria-hidden="true" />
                        GitHub
                      </a>
                    )}
                    {project.chatAction && (
                      <button
                        type="button"
                        className="btn btn-ai btn-sm"
                        onClick={openWidget}
                      >
                        <Sparkles size={15} aria-hidden="true" />
                        Chat with Piyush AI
                      </button>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default Projects
