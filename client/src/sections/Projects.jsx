import { ExternalLink, Github, Eye } from 'lucide-react'
import './Projects.css'

const projects = [
  {
    id: 1,
    title: 'Frontend Quiz Application',
    description: 'An interactive frontend quiz application designed to provide a simple, engaging quiz experience.',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    liveDemo: null,
    github: null,
    featured: false
  },
  {
    id: 2,
    title: 'Real-Time Fraud Detection & Transaction Risk Scoring System',
    description: 'A machine-learning project designed to predict potentially fraudulent credit card transactions and assign risk levels.',
    technologies: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'XGBoost', 'SHAP', 'FastAPI', 'PostgreSQL', 'Streamlit', 'Docker'],
    features: [
      'Compare Logistic Regression, Random Forest, and XGBoost',
      'Evaluate using F1-score and PR-AUC',
      'Explain predictions with SHAP',
      'Support API-based predictions',
      'Use PostgreSQL and a Streamlit dashboard in the project design'
    ],
    liveDemo: 'https://frontend-flax-five-4qzcl70sk5.vercel.app/',
    github: null,
    featured: true
  },
  {
    id: 3,
    title: 'House Price Prediction Using Machine Learning',
    description: 'A machine-learning project for estimating house prices from property features.',
    technologies: ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'Matplotlib', 'Seaborn'],
    features: [
      'Data preprocessing and missing-value handling',
      'Categorical encoding and feature scaling',
      'Compare Linear Regression and Random Forest Regressor',
      'Evaluate using RMSE, MAE, and R²',
      'Visualize model performance and feature importance'
    ],
    liveDemo: null,
    github: null,
    duration: 'August 2025 – October 2025',
    featured: false
  }
]

const Projects = () => {
  return (
    <section id="projects" className="projects">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Projects</h2>
          <p className="section-subtitle">Some of my recent work</p>
        </div>
        <div className="projects-grid">
          {projects.map((project, index) => (
            <article key={project.id} className="project-card fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="project-card-header">
                <div className="project-number">{String(project.id).padStart(2, '0')}</div>
                {project.featured && <span className="project-badge">Featured</span>}
              </div>
              <h3 className="project-title">{project.title}</h3>
              {project.duration && <p className="project-duration">{project.duration}</p>}
              <p className="project-description">{project.description}</p>
              {project.features && (
                <ul className="project-features">
                  {project.features.map((feature, idx) => (
                    <li key={idx}>{feature}</li>
                  ))}
                </ul>
              )}
              <div className="project-tech">
                {project.technologies.map((tech) => (
                  <span key={tech} className="project-tech-badge">{tech}</span>
                ))}
              </div>
              <div className="project-actions">
                {project.liveDemo ? (
                  <a
                    href={project.liveDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                    aria-label="View live demo"
                  >
                    <ExternalLink size={16} />
                    Live Demo
                  </a>
                ) : (
                  <span className="btn btn-secondary btn-sm" aria-disabled="true">
                    <Eye size={16} />
                    View Details
                  </span>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                    aria-label="View GitHub repository"
                  >
                    <Github size={16} />
                    GitHub
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Projects
