import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Alert from '../components/Alert'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) {
    return <Navigate to={`/${user.role}`} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const loggedIn = await login(username.trim(), password)
      navigate(`/${loggedIn.role}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="brand-icon large">TS</div>
          <h1>Talabalar Tizimi</h1>
          <p>Taraqqiyot va davomat boshqaruvi</p>
        </div>

        <Alert message={error} onClose={() => setError('')} />

        <form onSubmit={handleSubmit} className="login-form">
          <label>
            Foydalanuvchi nomi
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              required
              autoComplete="username"
            />
          </label>

          <label>
            Parol
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Kirish...' : 'Tizimga kirish'}
          </button>
        </form>

        <div className="login-hint">
          <p>Demo hisoblar:</p>
          <code>admin / admin123</code>
          <code>teacher / teacher123</code>
          <code>Shahzoda / zxcv</code>
        </div>
      </div>
    </div>
  )
}
