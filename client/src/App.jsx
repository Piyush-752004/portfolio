import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { ChatProvider } from './context/ChatContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import FloatingChat from './components/FloatingChat'
import Hero from './sections/Hero'
import AISection from './sections/AISection'
import About from './sections/About'
import Skills from './sections/Skills'
import Experience from './sections/Experience'
import Projects from './sections/Projects'
import Education from './sections/Education'
import Achievements from './sections/Achievements'
import Contact from './sections/Contact'
import AIAssistant from './pages/AIAssistant'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import NotFound from './pages/NotFound'
import './App.css'

const ScrollToHash = () => {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) return undefined

    const id = decodeURIComponent(hash.slice(1))
    const timer = window.setTimeout(() => {
      const element = document.getElementById(id)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 80)

    return () => window.clearTimeout(timer)
  }, [pathname, hash])

  return null
}

const PortfolioHome = ({ theme, toggleTheme }) => {
  return (
    <div className="app">
      <Navbar theme={theme} toggleTheme={toggleTheme} />
      <main>
        <Hero />
        <AISection />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Education />
        <Achievements />
        <Contact />
      </main>
      <Footer />
      <FloatingChat />
    </div>
  )
}

function App() {
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem('theme')
      return savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'dark'
    } catch {
      return 'dark'
    }
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // Ignore storage restrictions (private browsing).
    }
  }, [theme])

  const toggleTheme = () => {
    setTheme((previousTheme) => (previousTheme === 'dark' ? 'light' : 'dark'))
  }

  return (
    <Router>
      <ChatProvider>
        <ScrollToHash />
        <Routes>
          <Route path="/" element={<PortfolioHome theme={theme} toggleTheme={toggleTheme} />} />
          <Route
            path="/ai-assistant"
            element={<AIAssistant theme={theme} toggleTheme={toggleTheme} />}
          />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route
            path="*"
            element={<NotFound theme={theme} toggleTheme={toggleTheme} />}
          />
        </Routes>
      </ChatProvider>
    </Router>
  )
}

export default App
