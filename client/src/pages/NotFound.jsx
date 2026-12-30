import { Link } from 'react-router-dom'
import { ArrowLeft, Sparkles } from 'lucide-react'
import Navbar from '../components/Navbar'
import './NotFound.css'

const NotFound = ({ theme, toggleTheme }) => {
  return (
    <div className="not-found-page">
      <Navbar theme={theme} toggleTheme={toggleTheme} />
      <main className="not-found-main">
        <div className="not-found-card fade-in">
          <span className="not-found-code">404</span>
          <h1 className="not-found-title">This page went off the grid</h1>
          <p className="not-found-text">
            The page you are looking for doesn&apos;t exist or may have been moved. Let&apos;s get
            you back to Piyush&apos;s portfolio.
          </p>
          <div className="not-found-actions">
            <Link to="/" className="btn btn-primary">
              <ArrowLeft size={17} />
              Back to Portfolio
            </Link>
            <Link to="/ai-assistant" className="btn btn-ai">
              <Sparkles size={17} />
              Ask Piyush AI
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}

export default NotFound
