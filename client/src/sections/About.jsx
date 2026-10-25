import './About.css'

const About = () => {
  return (
    <section id="about" className="about">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">About Me</h2>
          <p className="section-subtitle">Get to know me better</p>
        </div>
        <div className="about-content">
          <div className="about-card fade-in">
            <p className="about-text">
              I'm a Computer Science Engineering student at JC Bose University of Science and Technology,
              YMCA, Faridabad, with a strong passion for software development, data modeling, and AI/ML.
              As a Research Engineering Expert at Turing, I work on specialized AI tasks, data-modeling
              workflows, and help build, evaluate, and refine machine-learning pipelines.
            </p>
            <p className="about-text">
              I enjoy solving complex problems, designing structured datasets, and contributing to
              evaluating model reasoning, accuracy, and performance. My goal is to create impactful
              solutions that bridge the gap between technology and real-world challenges.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
