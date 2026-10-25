import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, User } from 'lucide-react'
import './AdminLogin.css'
import { api } from '../utils/api'

const AdminLogin = () => {
  const [credentials, setCredentials] = useState({ username: '', password: '' })
  const [status, setStatus] = useState({ type: '', message: '' })
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (isLoading) return
    
    if (!credentials.username || !credentials.password) {
      setStatus({ type: 'error', message: 'Please enter username and password.' })
      return
    }
    
    setIsLoading(true)
    setStatus({ type: '', message: '' })
    
    try {
      const response = await api.post('/api/admin/login', credentials)
      let data = {}
      try {
        data = await response.json()
      } catch {
        data = {}
      }
      
      if (response.ok && data.success && data.token) {
        localStorage.setItem('adminToken', data.token)
        localStorage.setItem('adminUsername', data.username)
        navigate('/admin/dashboard')
      } else {
        setStatus({ type: 'error', message: data.error || 'Login failed.' })
      }
    } catch (error) {
      console.error('Login error:', error)
      setStatus({ type: 'error', message: 'Unable to connect to the server. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-container">
        <div className="admin-login-card">
          <div className="admin-login-header">
            <Lock size={32} className="admin-login-icon" />
            <h1 className="admin-login-title">Admin Login</h1>
            <p className="admin-login-subtitle">Access the message dashboard</p>
          </div>
          <form className="admin-login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username" className="form-label">
                <User size={16} />
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                value={credentials.username}
                onChange={handleChange}
                className="form-input"
                required
                disabled={isLoading}
              />
            </div>
            <div className="form-group">
              <label htmlFor="password" className="form-label">
                <Lock size={16} />
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={credentials.password}
                onChange={handleChange}
                className="form-input"
                required
                disabled={isLoading}
              />
            </div>
            {status.message && (
              <div className={`form-status ${status.type === 'error' ? 'form-status-error' : 'form-status-success'}`}>
                {status.message}
              </div>
            )}
            <button type="submit" className="btn btn-primary form-submit" disabled={isLoading}>
              {isLoading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          <a href="/" className="back-to-home">← Back to Portfolio</a>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin
