import { useEffect, useState } from 'react'
import { store } from './lib/store'
import { Ico } from './components/Ico'
import { GarageArt } from './components/GarageArt'
import { useToast } from './components/Toast'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Clients } from './pages/Clients'
import { Vehicles } from './pages/Vehicles'
import { Jobs } from './pages/Jobs'
import { Appointments } from './pages/Appointments'
import { Inventory } from './pages/Inventory'
import { Invoices } from './pages/Invoices'
import { Services } from './pages/Services'
import { Settings } from './pages/Settings'
import { Reports } from './pages/Reports'
import { getSession, logout as doLogout } from './lib/auth'
import { GlobalSearch } from './components/GlobalSearch'
import { NotificationBell } from './components/NotificationBell'

const NAV = [
  { id: 'dashboard', label: 'Dashboard', ico: 'dashboard', section: 'Operação' },
  { id: 'jobs', label: 'Ordens de reparação', ico: 'wrench', section: 'Operação' },
  { id: 'appointments', label: 'Agenda', ico: 'calendar', section: 'Operação' },
  { id: 'reports', label: 'Relatórios', ico: 'bar', section: 'Operação' },
  { id: 'clients', label: 'Clientes', ico: 'users', section: 'Cadastros' },
  { id: 'vehicles', label: 'Viaturas', ico: 'car', section: 'Cadastros' },
  { id: 'services', label: 'Serviços', ico: 'wrench', section: 'Cadastros' },
  { id: 'inventory', label: 'Stock', ico: 'package', section: 'Gestão' },
  { id: 'invoices', label: 'Faturação', ico: 'receipt', section: 'Gestão' },
  { id: 'settings', label: 'Configurações', ico: 'settings', section: 'Sistema' },
]

const THEME_KEY = 'oficina.theme'

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {}
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function App() {
  const [session, setSession] = useState(getSession())
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    applyTheme(theme)
    try { localStorage.setItem(THEME_KEY, theme) } catch {}
  }, [theme])

  if (!session) {
    return <Login onLogin={setSession} />
  }

  return <Shell session={session} setSession={setSession} theme={theme} setTheme={setTheme} />
}

function Shell({ session, setSession, theme, setTheme }) {
  const [data, setData] = useState(store.getState())
  const [page, setPage] = useState('dashboard')
  const [navOpen, setNavOpen] = useState(false)
  const toast = useToast()

  useEffect(() => store.subscribe(setData), [])

  const sections = ['Operação', 'Cadastros', 'Gestão', 'Sistema']

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard data={data} onNav={setPage} />
      case 'jobs': return <Jobs data={data} toast={toast.show} />
      case 'appointments': return <Appointments data={data} toast={toast.show} />
      case 'reports': return <Reports data={data} toast={toast.show} />
      case 'clients': return <Clients data={data} toast={toast.show} />
      case 'vehicles': return <Vehicles data={data} toast={toast.show} />
      case 'services': return <Services data={data} toast={toast.show} />
      case 'inventory': return <Inventory data={data} toast={toast.show} />
      case 'invoices': return <Invoices data={data} toast={toast.show} />
      case 'settings': return <Settings data={data} toast={toast.show} session={session} />
      default: return null
    }
  }

  const counts = {
    jobs: data.jobs?.filter(j => j.status !== 'concluido' && j.status !== 'cancelado').length || 0,
    appointments: data.appointments?.filter(a => a.status === 'agendado' || a.status === 'confirmado').length || 0,
    inventory: data.inventory?.filter(p => p.qty <= p.min).length || 0,
  }

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')
  const handleLogout = () => {
    doLogout()
    setSession(null)
  }

  return (
    <div className="app">
      <aside className={`sidebar ${navOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <div className="brand-glyph">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
                <circle cx="12" cy="12" r="4" />
              </svg>
            </div>
            <div className="brand-name">OFICINA</div>
          </div>
          <div className="brand-tag">Garage HQ · v1.1</div>
        </div>

        {sections.map(sec => {
          const items = NAV.filter(n => n.section === sec)
          if (!items.length) return null
          return (
            <div key={sec}>
              <div className="nav-section-label">{sec}</div>
              {items.map(n => (
                <button
                  key={n.id}
                  className={`nav-item ${page === n.id ? 'active' : ''}`}
                  onClick={() => { setPage(n.id); setNavOpen(false) }}
                >
                  <span className="ico">{Ico[n.ico]()}</span>
                  {n.label}
                  {n.id === 'jobs' && counts.jobs > 0 && <span className="count">{counts.jobs}</span>}
                  {n.id === 'appointments' && counts.appointments > 0 && <span className="count">{counts.appointments}</span>}
                  {n.id === 'inventory' && counts.inventory > 0 && <span className="count">{counts.inventory}</span>}
                </button>
              ))}
            </div>
          )
        })}

        <div className="sidebar-footer">
          <div className="avatar">{session.avatar}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="user-name">{session.name}</div>
            <div className="user-role">{session.role}</div>
          </div>
          <button className="icon-btn ghost" onClick={handleLogout} title="Sair">
            {Ico.logOut()}
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setNavOpen(o => !o)}>
            {Ico.settings()}
          </button>
          <GlobalSearch data={data} onNav={setPage} />
          <div className="topbar-spacer" />
          <NotificationBell data={data} onNav={setPage} />
          <button className="icon-btn ghost" onClick={toggleTheme} title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}>
            {theme === 'dark' ? Ico.sun() : Ico.moon()}
          </button>
        </div>
        {renderPage()}
      </main>

      {toast.node}
    </div>
  )
}
