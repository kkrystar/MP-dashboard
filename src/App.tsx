import { useState, useEffect, createContext, useContext, type ReactNode } from 'react'
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Cpu,
  Wallet,
  Code2,
  BookOpen,
  Calendar,
  CheckSquare,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Download,
  Upload,
  Trash2,
} from 'lucide-react'
import type { AppData } from './types'
import { emptyAppData } from './types'
import { getAppData, saveAppData } from './db/database'
import { isAuthenticated, verifyPassword, login, logout } from './utils/auth'
import { exportData, importData } from './utils/exportImport'
import { getSampleData } from './utils/sampleData'
import Dashboard from './components/Dashboard'
import Components from './components/Components'
import Accounting from './components/Accounting'
import CodeEditor from './components/CodeEditor'
import Records from './components/Records'
import CalendarView from './components/Calendar'
import TodoList from './components/TodoList'

interface AppContextType {
  data: AppData
  updateData: (data: AppData) => Promise<void>
  theme: 'light' | 'dark'
  toggleTheme: () => void
}

const AppContext = createContext<AppContextType | null>(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/componenty', label: 'Komponenty', icon: Cpu },
  { path: '/ucetnictvi', label: 'Účetnictví', icon: Wallet },
  { path: '/kod', label: 'Kód', icon: Code2 },
  { path: '/zaznamy', label: 'Záznamy', icon: BookOpen },
  { path: '/kalendar', label: 'Kalendář', icon: Calendar },
  { path: '/todo', label: 'To-do', icon: CheckSquare },
]

function LoginGate({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const valid = await verifyPassword(password)
    if (valid) {
      login()
      onLogin()
    } else {
      setError('Nesprávné heslo')
    }
    setLoading(false)
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'var(--bg-secondary)',
        padding: 20,
      }}
    >
      <div className="card" style={{ maxWidth: 400, width: '100%' }}>
        <h1 style={{ marginBottom: 8, fontSize: 24 }}>MP Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: 14 }}>
          Zadej heslo pro vstup
        </p>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Heslo"
            autoFocus
            style={{ marginBottom: 12 }}
          />
          {error && (
            <p style={{ color: 'var(--danger)', fontSize: 14, marginBottom: 12 }}>{error}</p>
          )}
          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Ověřuji...' : 'Přihlásit'}
          </button>
        </form>
        <p
          style={{
            color: 'var(--text-secondary)',
            fontSize: 12,
            marginTop: 16,
            textAlign: 'center',
          }}
        >
          Ochrana proti náhodnému pohledu, ne skutečné zabezpečení
        </p>
      </div>
    </div>
  )
}

function AppLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const { theme, toggleTheme, data, updateData } = useApp()

  const handleExport = () => exportData(data)

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const imported = await importData(file)
      await updateData(imported)
      alert('Data úspěšně importována')
    } catch (err) {
      alert(`Chyba importu: ${(err as Error).message}`)
    }
    e.target.value = ''
  }

  const handleClearSample = async () => {
    if (confirm('Opravdu smazat ukázková data?')) {
      await updateData({ ...emptyAppData })
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
    window.location.reload()
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 100,
          }}
        />
      )}

      <aside
        style={{
          width: 240,
          background: 'var(--sidebar-bg)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          left: sidebarOpen ? 0 : -240,
          top: 0,
          bottom: 0,
          zIndex: 101,
          transition: 'left 0.3s',
        }}
        className="sidebar-desktop"
      >
        <div
          style={{
            padding: 20,
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <strong style={{ fontSize: 18 }}>MP Dashboard</strong>
          <button
            onClick={() => setSidebarOpen(false)}
            style={{ background: 'none', padding: 4 }}
            className="sidebar-close"
          >
            <X size={20} />
          </button>
        </div>
        <nav style={{ flex: 1, padding: 12, overflowY: 'auto' }}>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 16px',
                borderRadius: 8,
                marginBottom: 4,
                textDecoration: 'none',
                color: isActive ? 'var(--accent)' : 'var(--text-primary)',
                background: isActive ? 'var(--bg-tertiary)' : 'transparent',
                fontWeight: isActive ? 600 : 400,
              })}
            >
              <item.icon size={20} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div style={{ padding: 12, borderTop: '1px solid var(--border)' }}>
          <button
            onClick={toggleTheme}
            className="btn-secondary"
            style={{ width: '100%', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            {theme === 'light' ? 'Tmavý režim' : 'Světlý režim'}
          </button>
          <button
            onClick={handleLogout}
            className="btn-secondary"
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}
          >
            <LogOut size={16} />
            Odhlásit
          </button>
        </div>
      </aside>

      <div
        style={{
          flex: 1,
          marginLeft: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
        className="main-content"
      >
        <header
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: 'var(--bg-primary)',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="btn-secondary hamburger-btn"
            style={{ padding: 8, display: 'none' }}
          >
            <Menu size={20} />
          </button>
          <strong style={{ fontSize: 16 }} className="header-title">
            MP Dashboard
          </strong>
          <div style={{ flex: 1 }} />
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            style={{ display: 'none' }}
            id="import-file"
          />
          <label htmlFor="import-file">
            <button className="btn-secondary" style={{ padding: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Upload size={16} />
              <span className="btn-label">Import</span>
            </button>
          </label>
          <button
            onClick={handleExport}
            className="btn-secondary"
            style={{ padding: 8, display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <Download size={16} />
            <span className="btn-label">Export</span>
          </button>
          <button
            onClick={toggleTheme}
            className="btn-secondary header-theme-btn"
            style={{ padding: 8 }}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </header>

        <main style={{ flex: 1, padding: 16, overflowY: 'auto' }}>{children}</main>

        <footer
          style={{
            padding: '12px 16px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <button onClick={handleClearSample} className="btn-danger" style={{ padding: '6px 12px', fontSize: 12 }}>
            <Trash2 size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
            Smazat ukázková data
          </button>
        </footer>
      </div>
    </div>
  )
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(isAuthenticated())
  const [data, setData] = useState<AppData>(emptyAppData)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [loading, setLoading] = useState(true)
  const [showSamplePrompt, setShowSamplePrompt] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('mp-theme') as 'light' | 'dark' | null
    if (savedTheme) {
      setTheme(savedTheme)
      document.documentElement.setAttribute('data-theme', savedTheme)
    }
  }, [])

  useEffect(() => {
    if (!authenticated) {
      setLoading(false)
      return
    }
    loadData()
  }, [authenticated])

  const loadData = async () => {
    const loaded = await getAppData()
    const isEmpty =
      loaded.components.length === 0 &&
      loaded.purchases.length === 0 &&
      loaded.codeFiles.length === 0 &&
      loaded.records.length === 0 &&
      loaded.calendarEvents.length === 0 &&
      loaded.todos.length === 0
    if (isEmpty && !localStorage.getItem('mp-sample-dismissed')) {
      setShowSamplePrompt(true)
    }
    setData(loaded)
    setLoading(false)
  }

  const updateData = async (newData: AppData) => {
    setData(newData)
    await saveAppData(newData)
  }

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(newTheme)
    localStorage.setItem('mp-theme', newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
  }

  const handleLoadSample = async () => {
    const sample = getSampleData()
    await updateData(sample)
    setShowSamplePrompt(false)
  }

  const handleDismissSample = () => {
    localStorage.setItem('mp-sample-dismissed', 'true')
    setShowSamplePrompt(false)
  }

  if (!authenticated) {
    return <LoginGate onLogin={() => setAuthenticated(true)} />
  }

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
        }}
      >
        Načítání...
      </div>
    )
  }

  return (
    <AppContext.Provider value={{ data, updateData, theme, toggleTheme }}>
      {showSamplePrompt && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 20,
          }}
        >
          <div className="card" style={{ maxWidth: 400 }}>
            <h2 style={{ marginBottom: 12 }}>Načíst ukázková data?</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
              Chceš načíst ukázková data, abys viděl, jak aplikace vypadá? Můžeš je kdykoliv smazat.
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleLoadSample} className="btn-primary" style={{ flex: 1 }}>
                Načíst ukázku
              </button>
              <button onClick={handleDismissSample} className="btn-secondary" style={{ flex: 1 }}>
                Ne, díky
              </button>
            </div>
          </div>
        </div>
      )}
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/componenty" element={<Components />} />
          <Route path="/ucetnictvi" element={<Accounting />} />
          <Route path="/kod" element={<CodeEditor />} />
          <Route path="/zaznamy" element={<Records />} />
          <Route path="/kalendar" element={<CalendarView />} />
          <Route path="/todo" element={<TodoList />} />
        </Routes>
      </AppLayout>
    </AppContext.Provider>
  )
}
