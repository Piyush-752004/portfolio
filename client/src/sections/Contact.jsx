import { useState } from 'react'
import { Mail, Github, Linkedin, ExternalLink, Send, CheckCircle2, AlertCircle } from 'lucide-react'
import './Contact.css'
import { api } from '../utils/api'

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [status, setStatus] = useState({ type: '', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (isSubmitting) {
      return
    }

    // Basic validation
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setStatus({ type: 'error', message: 'Please fill in all fields.' })
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' })
      return
    }

    setIsSubmitting(true)
    setStatus({ type: '', message: '' })

    try {
      const response = await api.post('/api/contact', formData)
      let data = {}
      try {
        data = await response.json()
      } catch {
        data = {}
      }

      if (response.ok && data.success) {
        setStatus({
          type: 'success',
          message: 'Message sent successfully! Your message has been saved.',
        })
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: '',
        })
      } else {
        setStatus({
          type: 'error',
          message: data.error || 'Failed to send message. Please try again.',
        })
      }
    } catch (error) {
      console.error('Error submitting form:', error)
      setStatus({
        type: 'error',
        message: 'Failed to connect to server. Please make sure the backend is running.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section id="contact" className="contact">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">
            <Mail size={13} aria-hidden="true" />
            Contact
          </span>
          <h2 className="section-title">Get In Touch</h2>
          <p className="section-subtitle">Let&apos;s work together</p>
        </div>
        <div className="contact-content">
          <div className="contact-info fade-in">
            <h3 className="contact-info-title">Connect with me</h3>
            <p className="contact-info-description">
              Feel free to reach out for opportunities, collaborations, or just to say hi!
            </p>
            <div className="contact-links">
              <a href="mailto:piyushchauhan752004@gmail.com" className="contact-link">
                <div className="contact-link-icon">
                  <Mail size={20} />
                </div>
                <div className="contact-link-text">
                  <span className="contact-link-label">Email</span>
                  <span className="contact-link-value">piyushchauhan752004@gmail.com</span>
                </div>
              </a>
              <a
                href="https://github.com/Piyush-752004"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link"
              >
                <div className="contact-link-icon">
                  <Github size={20} />
                </div>
                <div className="contact-link-text">
                  <span className="contact-link-label">GitHub</span>
                  <span className="contact-link-value">github.com/Piyush-752004</span>
                </div>
              </a>
              <a
                href="https://www.linkedin.com/in/Piyush-chauhan-1b92322a8"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link"
              >
                <div className="contact-link-icon">
                  <Linkedin size={20} />
                </div>
                <div className="contact-link-text">
                  <span className="contact-link-label">LinkedIn</span>
                  <span className="contact-link-value">linkedin.com/in/Piyush-chauhan-1b92322a8</span>
                </div>
              </a>
              <a
                href="https://leetcode.com/u/Piyushchauhan123/"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link"
              >
                <div className="contact-link-icon">
                  <ExternalLink size={20} />
                </div>
                <div className="contact-link-text">
                  <span className="contact-link-label">LeetCode</span>
                  <span className="contact-link-value">leetcode.com/u/Piyushchauhan123/</span>
                </div>
              </a>
            </div>
          </div>

          <div className="contact-form-container fade-in">
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="form-input"
                  autoComplete="name"
                  required
                  disabled={isSubmitting}
                />
              </div>
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="form-input"
                  autoComplete="email"
                  required
                  disabled={isSubmitting}
                />
              </div>
              <div className="form-group">
                <label htmlFor="subject" className="form-label">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="form-input"
                  required
                  disabled={isSubmitting}
                />
              </div>
              <div className="form-group">
                <label htmlFor="message" className="form-label">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="5"
                  required
                  disabled={isSubmitting}
                ></textarea>
              </div>
              {status.message && (
                <div
                  className={`form-status ${
                    status.type === 'error' ? 'form-status-error' : 'form-status-success'
                  }`}
                  role={status.type === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                >
                  {status.type === 'error' ? (
                    <AlertCircle size={17} aria-hidden="true" />
                  ) : (
                    <CheckCircle2 size={17} aria-hidden="true" />
                  )}
                  <span>{status.message}</span>
                </div>
              )}
              <button type="submit" className="btn btn-primary form-submit" disabled={isSubmitting}>
                <Send size={18} />
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Contact
