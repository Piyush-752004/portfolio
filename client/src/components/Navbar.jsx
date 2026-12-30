import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, Sun, Moon, Sparkles } from 'lucide-react'
import './Navbar.css'

const sectionLinks = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Experience', href: '#experience' },
  { name: 'Projects', href: '#projects' },
  { name: 'Education', href: '#education' },
  { name: 'Contact', href: '#contact' },
]

const sectionIds = sectionLinks.map((link) => link.href.slice(1))
const AI_ROUTE = '/ai-assistant'

const Navbar = ({ theme, toggleTheme }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const isHome = location.pathname === '/'
  const isAIPage = location.pathname === AI_ROUTE

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (!isHome) {
      setScrolled(true)
      return undefined
    }

    const handleScroll = () => {
      setScrolled(window.scrollY > 24)

      const current = sectionIds.find((id) => {
        const element = document.getElementById(id)
        if (!element) return false
        const rect = element.getBoundingClientRect()
        return rect.top <= 130 && rect.bottom >= 130
      })

      if (current) {
        setActiveSection(current)
      }
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isHome])

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const handleSectionClick = (event, href) => {
    event.preventDefault()
    setIsOpen(false)

    if (isHome) {
      const element = document.querySelector(href)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
      window.history.replaceState(null, '', href)
      setActiveSection(href.slice(1))
    } else {
      navigate(`/${href}`)
    }
  }

  const handleLogoClick = (event) => {
    event.preventDefault()
    setIsOpen(false)

    if (isHome) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      window.history.replaceState(null, '', '#home')
      setActiveSection('home')
    } else {
      navigate('/')
    }
  }

  return (
    <nav
      className={`navbar ${scrolled || !isHome ? 'navbar-scrolled' : ''}`}
      aria-label="Primary navigation"
    >
      <div className="container navbar-container">
        <a
          href="#home"
          className="navbar-logo"
          onClick={handleLogoClick}
          aria-label="Piyush Chauhan — home"
        >
          <span className="navbar-logo-mark" aria-hidden="true">
            P
          </span>
          <span className="logo-gradient">Piyush</span>
        </a>

        <ul className={`navbar-menu ${isOpen ? 'navbar-menu-open' : ''}`} id="primary-navigation">
          {sectionLinks.map((link) => {
            const isActive = isHome && activeSection === link.href.slice(1)
            return (
              <li key={link.name} className="navbar-item">
                <a
                  href={link.href}
                  className={`navbar-link ${isActive ? 'navbar-link-active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(event) => handleSectionClick(event, link.href)}
                >
                  {link.name}
                </a>
              </li>
            )
          })}
          <li className="navbar-item navbar-item-ai">
            <Link
              to={AI_ROUTE}
              className={`navbar-link navbar-ai-link ${isAIPage ? 'navbar-ai-link-active' : ''}`}
              aria-current={isAIPage ? 'page' : undefined}
              onClick={() => setIsOpen(false)}
            >
              <Sparkles size={14} aria-hidden="true" />
              AI Assistant
            </Link>
          </li>
        </ul>

        <div className="navbar-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setIsOpen((previous) => !previous)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            aria-controls="primary-navigation"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
