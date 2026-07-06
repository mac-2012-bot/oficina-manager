import { useState } from 'react'
import { login } from '../lib/auth'
import { Ico } from '../components/Ico'

export function Login({ onLogin }) {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    setTimeout(() => {
      const r = login(username.trim(), password)
      if (r.ok) {
        onLogin(r.session)
      } else {
        setError(r.error)
        setLoading(false)
      }
    }, 300)
  }

  const fillDemo = (u, p) => {
    setUsername(u)
    setPassword(p)
  }

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-blob login-blob-1" />
        <div className="login-blob login-blob-2" />
        <div className="login-blob login-blob-3" />
      </div>

      <div className="login-card">
        <div className="login-brand">
          <div className="login-logo">
            <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
              <circle cx="12" cy="12" r="4" />
            </svg>
          </div>
          <div>
            <h1 className="login-title">OFICINA</h1>
            <p className="login-subtitle">Garage HQ · Gestão profissional</p>
          </div>
        </div>

        <form onSubmit={submit} className="login-form">
          <div className="field">
            <label>Utilizador</label>
            <div className="input-wrap">
              <span className="input-ico">{Ico.users()}</span>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="o seu nome de utilizador"
                autoComplete="username"
              />
            </div>
          </div>

          <div className="field">
            <label>Palavra-passe</label>
            <div className="input-wrap">
              <span className="input-ico">{Ico.lock()}</span>
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              <button type="button" className="input-trailing" onClick={() => setShowPwd(s => !s)}>
                {showPwd ? Ico.eyeOff() : Ico.eye()}
              </button>
            </div>
          </div>

          {error && <div className="login-error">⚠ {error}</div>}

          <button type="submit" className="btn primary big login-submit" disabled={loading}>
            {loading ? 'A entrar...' : 'Entrar'}
            {!loading && <span style={{ marginLeft: 8 }}>{Ico.arrowRight()}</span>}
          </button>
        </form>

        <div className="login-demo">
          <div className="login-demo-label">Acesso rápido (demo):</div>
          <div className="login-demo-grid">
            <button type="button" className="demo-pill" onClick={() => fillDemo('admin', 'admin123')}>
              <strong>admin</strong>
              <span>Gerente</span>
            </button>
            <button type="button" className="demo-pill" onClick={() => fillDemo('mecanico', 'mecanico123')}>
              <strong>mecanico</strong>
              <span>Mecânico</span>
            </button>
            <button type="button" className="demo-pill" onClick={() => fillDemo('rececao', 'rececao123')}>
              <strong>rececao</strong>
              <span>Receção</span>
            </button>
          </div>
        </div>

        <div className="login-footer">
          v1.1.0 · Sessão segura · {new Date().getFullYear()} © Oficina Manager
        </div>
      </div>
    </div>
  )
}
