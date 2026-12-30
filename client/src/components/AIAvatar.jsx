import { Bot, Sparkles } from 'lucide-react'
import './AIAvatar.css'

const AIAvatar = ({ size = 'md', pulse = false, className = '' }) => {
  const classes = [
    'ai-avatar',
    `ai-avatar--${size}`,
    pulse ? 'ai-avatar--pulse' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes} aria-hidden="true">
      <span className="ai-avatar-ring" />
      <Bot className="ai-avatar-bot" strokeWidth={1.9} />
      <Sparkles className="ai-avatar-sparkle" strokeWidth={2.2} />
    </span>
  )
}

export default AIAvatar
