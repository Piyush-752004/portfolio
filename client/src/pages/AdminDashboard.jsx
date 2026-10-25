import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Mail, MailOpen, Trash2, Eye, X } from 'lucide-react'
import './AdminDashboard.css'
import { api } from '../utils/api'

const AdminDashboard = () => {
  const [messages, setMessages] = useState([])
  const [selectedMessage, setSelectedMessage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState({ type: '', message: '' })
  const navigate = useNavigate()
  const token = localStorage.getItem('adminToken')
  const username = localStorage.getItem('adminUsername')

  useEffect(() => {
    if (!token) {
      navigate('/admin')
      return
    }
    fetchMessages()
  }, [token, navigate])

  const fetchMessages = async () => {
    try {
      const response = await api.get('/api/admin/messages', token)
      const data = await response.json()
      
      if (response.ok) {
        setMessages(data.messages || [])
      } else {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('adminToken')
          localStorage.removeItem('adminUsername')
          navigate('/admin')
        }
        setStatus({ type: 'error', message: data.error || 'Failed to fetch messages.' })
      }
    } catch (error) {
      console.error('Error fetching messages:', error)
      setStatus({ type: 'error', message: 'Failed to connect to server.' })
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'unread' ? 'read' : 'unread'
      const response = await api.patch(`/api/admin/messages/${id}/status`, { status: newStatus }, token)
      
      if (response.ok) {
        setMessages(messages.map(msg => 
          msg.id === id ? { ...msg, status: newStatus } : msg
        ))
        if (selectedMessage && selectedMessage.id === id) {
          setSelectedMessage({ ...selectedMessage, status: newStatus })
        }
      }
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const deleteMessage = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) {
      return
    }
    
    try {
      const response = await api.delete(`/api/admin/messages/${id}`, token)
      
      if (response.ok) {
        setMessages(messages.filter(msg => msg.id !== id))
        if (selectedMessage && selectedMessage.id === id) {
          setSelectedMessage(null)
        }
        setStatus({ type: 'success', message: 'Message deleted successfully.' })
        setTimeout(() => setStatus({ type: '', message: '' }), 3000)
      } else {
        const data = await response.json()
        setStatus({ type: 'error', message: data.error || 'Failed to delete message.' })
      }
    } catch (error) {
      console.error('Error deleting message:', error)
      setStatus({ type: 'error', message: 'Failed to connect to server.' })
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUsername')
    navigate('/admin')
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="admin-dashboard-page">
        <div className="loading">Loading...</div>
      </div>
    )
  }

  return (
    <div className="admin-dashboard-page">
      <header className="admin-header">
        <div className="admin-header-content">
          <div className="admin-header-left">
            <h1 className="admin-header-title">Admin Dashboard</h1>
            <p className="admin-header-subtitle">Welcome, {username}</p>
          </div>
          <div className="admin-header-actions">
            <a href="/" className="btn btn-secondary btn-sm">View Portfolio</a>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm">
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="admin-container">
        {status.message && (
          <div className={`admin-status ${status.type === 'error' ? 'admin-status-error' : 'admin-status-success'}`}>
            {status.message}
          </div>
        )}

        <div className="dashboard-layout">
          <div className="messages-list">
            <div className="messages-list-header">
              <h2 className="messages-list-title">Messages ({messages.length})</h2>
            </div>
            {messages.length === 0 ? (
              <div className="no-messages">No messages yet.</div>
            ) : (
              <div className="messages-items">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`message-item ${selectedMessage?.id === msg.id ? 'message-item-active' : ''} ${msg.status === 'unread' ? 'message-item-unread' : ''}`}
                    onClick={() => setSelectedMessage(msg)}
                  >
                    <div className="message-item-header">
                      <span className="message-item-name">{msg.name}</span>
                      <span className="message-item-status">
                        {msg.status === 'unread' ? <Mail size={14} /> : <MailOpen size={14} />}
                      </span>
                    </div>
                    <div className="message-item-subject">{msg.subject}</div>
                    <div className="message-item-date">{formatDate(msg.created_at)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="message-detail">
            {selectedMessage ? (
              <div className="message-detail-card">
                <div className="message-detail-header">
                  <h2 className="message-detail-title">Message Details</h2>
                  <button onClick={() => setSelectedMessage(null)} className="message-detail-close">
                    <X size={20} />
                  </button>
                </div>
                <div className="message-detail-info">
                  <div className="message-detail-row">
                    <span className="message-detail-label">From:</span>
                    <span className="message-detail-value">{selectedMessage.name} ({selectedMessage.email})</span>
                  </div>
                  <div className="message-detail-row">
                    <span className="message-detail-label">Subject:</span>
                    <span className="message-detail-value">{selectedMessage.subject}</span>
                  </div>
                  <div className="message-detail-row">
                    <span className="message-detail-label">Date:</span>
                    <span className="message-detail-value">{formatDate(selectedMessage.created_at)}</span>
                  </div>
                  <div className="message-detail-row">
                    <span className="message-detail-label">Status:</span>
                    <span className="message-detail-value">{selectedMessage.status}</span>
                  </div>
                </div>
                <div className="message-detail-body">
                  <h3 className="message-detail-body-title">Message:</h3>
                  <p className="message-detail-body-text">{selectedMessage.message}</p>
                </div>
                <div className="message-detail-actions">
                  <button
                    onClick={() => markAsRead(selectedMessage.id, selectedMessage.status)}
                    className="btn btn-secondary btn-sm"
                  >
                    {selectedMessage.status === 'unread' ? <><MailOpen size={16} /> Mark as Read</> : <><Mail size={16} /> Mark as Unread</>}
                  </button>
                  <button
                    onClick={() => deleteMessage(selectedMessage.id)}
                    className="btn btn-secondary btn-sm message-delete-btn"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <div className="message-detail-empty">
                <Eye size={48} />
                <p>Select a message to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
