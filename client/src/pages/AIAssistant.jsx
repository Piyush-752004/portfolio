import Navbar from '../components/Navbar'
import ChatInterface from '../components/ChatInterface'
import './AIAssistant.css'

const AIAssistant = ({ theme, toggleTheme }) => {
  return (
    <div className="ai-page">
      <Navbar theme={theme} toggleTheme={toggleTheme} />
      <main className="ai-page-main">
        <ChatInterface variant="page" />
      </main>
    </div>
  )
}

export default AIAssistant
