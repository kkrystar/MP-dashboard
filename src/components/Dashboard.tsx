import { useMemo } from 'react'
import { useApp } from '../App'
import { CheckCircle2, Clock, AlertCircle, TrendingUp, Calendar, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ComponentStatus } from '../types'

const statusProgress: Record<ComponentStatus, number> = {
  objednáno: 0.25,
  mám: 0.5,
  zapojeno: 0.75,
  otestováno: 1,
  problém: 0.5,
}

export default function Dashboard() {
  const { data } = useApp()

  const stats = useMemo(() => {
    const totalComponents = data.components.length
    const completedComponents = data.components.filter((c) => c.status === 'otestováno').length
    const componentProgress =
      totalComponents > 0
        ? data.components.reduce((sum, c) => sum + statusProgress[c.status], 0) / totalComponents
        : 0

    const totalTodos = data.todos.length
    const completedTodos = data.todos.filter((t) => t.completed).length
    const todoProgress = totalTodos > 0 ? completedTodos / totalTodos : 0

    const overallProgress = (componentProgress + todoProgress) / 2

    return {
      overallProgress: Math.round(overallProgress * 100),
      totalComponents,
      completedComponents,
      totalTodos,
      completedTodos,
      totalSpent: data.purchases.reduce((sum, p) => sum + p.amount, 0),
      totalComponentsCost: data.components.reduce(
        (sum, c) => sum + c.price * (c.quantity ?? 1),
        0,
      ),
    }
  }, [data])

  const recentActivity = useMemo(() => {
    const activities: { date: number; label: string; type: string; link: string }[] = []

    data.components.forEach((c) => {
      activities.push({
        date: c.updatedAt,
        label: `Komponenta: ${c.name}`,
        type: 'Komponenta',
        link: '/componenty',
      })
    })
    data.records.forEach((r) => {
      activities.push({
        date: r.updatedAt,
        label: `Záznam: ${r.title}`,
        type: 'Záznam',
        link: '/zaznamy',
      })
    })
    data.todos.forEach((t) => {
      activities.push({
        date: t.updatedAt,
        label: `Úkol: ${t.title}`,
        type: 'Úkol',
        link: '/todo',
      })
    })
    data.calendarEvents.forEach((e) => {
      activities.push({
        date: e.createdAt,
        label: `Událost: ${e.title}`,
        type: 'Kalendář',
        link: '/kalendar',
      })
    })

    return activities.sort((a, b) => b.date - a.date).slice(0, 10)
  }, [data])

  const upcomingDeadlines = useMemo(() => {
    const now = Date.now()
    const deadlines: { date: number; label: string; type: string }[] = []

    data.todos
      .filter((t) => !t.completed && t.dueDate && t.dueDate >= now)
      .forEach((t) => {
        deadlines.push({ date: t.dueDate!, label: t.title, type: 'Úkol' })
      })

    data.calendarEvents
      .filter((e) => e.date >= now)
      .forEach((e) => {
        deadlines.push({ date: e.date, label: e.title, type: e.type })
      })

    return deadlines.sort((a, b) => a.date - b.date).slice(0, 5)
  }, [data])

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>

      <div className="grid-3 mb-3">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <TrendingUp size={24} color="var(--accent)" />
            <span className="text-secondary" style={{ fontSize: 14 }}>Celkový progress</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--accent)' }}>
            {stats.overallProgress}%
          </div>
          <div
            style={{
              height: 8,
              background: 'var(--bg-tertiary)',
              borderRadius: 4,
              marginTop: 8,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${stats.overallProgress}%`,
                height: '100%',
                background: 'var(--accent)',
                transition: 'width 0.3s',
              }}
            />
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <CheckCircle2 size={24} color="var(--success)" />
            <span className="text-secondary" style={{ fontSize: 14 }}>Komponenty</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 700 }}>
            {stats.completedComponents}
            <span style={{ fontSize: 18, color: 'var(--text-secondary)' }}> / {stats.totalComponents}</span>
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
            otestováno
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <Clock size={24} color="var(--warning)" />
            <span className="text-secondary" style={{ fontSize: 14 }}>Úkoly</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 700 }}>
            {stats.completedTodos}
            <span style={{ fontSize: 18, color: 'var(--text-secondary)' }}> / {stats.totalTodos}</span>
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
            dokončeno
          </div>
        </div>
      </div>

      <div className="grid-2 mb-3">
        <div className="card">
          <h2 style={{ fontSize: 18, marginBottom: 16 }}>Poslední aktivita</h2>
          {recentActivity.length === 0 ? (
            <p className="text-secondary">Zatím žádná aktivita</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recentActivity.map((a, i) => (
                <Link
                  key={i}
                  to={a.link}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 0',
                    borderBottom: i < recentActivity.length - 1 ? '1px solid var(--border)' : 'none',
                    textDecoration: 'none',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 14 }}>{a.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{a.type}</div>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {formatDate(a.date)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 style={{ fontSize: 18, marginBottom: 16 }}>Blížící se termíny</h2>
          {upcomingDeadlines.length === 0 ? (
            <p className="text-secondary">Žádné blížící se termíny</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {upcomingDeadlines.map((d, i) => {
                const daysUntil = Math.ceil((d.date - Date.now()) / (24 * 60 * 60 * 1000))
                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 0',
                      borderBottom: i < upcomingDeadlines.length - 1 ? '1px solid var(--border)' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {d.type === 'milestone' ? (
                        <AlertCircle size={16} color="var(--danger)" />
                      ) : (
                        <Calendar size={16} color="var(--accent)" />
                      )}
                      <span style={{ fontSize: 14 }}>{d.label}</span>
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        padding: '2px 8px',
                        borderRadius: 12,
                        background: daysUntil <= 3 ? 'var(--danger)' : 'var(--bg-tertiary)',
                        color: daysUntil <= 3 ? 'white' : 'var(--text-primary)',
                      }}
                    >
                      {daysUntil === 0 ? 'dnes' : daysUntil === 1 ? 'zítra' : `za ${daysUntil} dní`}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>Finance</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-secondary">Utraceno celkem:</span>
              <strong>{stats.totalSpent.toLocaleString('cs-CZ')} Kč</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-secondary">Hodnota komponent:</span>
              <strong>{stats.totalComponentsCost.toLocaleString('cs-CZ')} Kč</strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 8,
                borderTop: '1px solid var(--border)',
              }}
            >
              <span>Rozdíl:</span>
              <strong style={{ color: stats.totalSpent > stats.totalComponentsCost ? 'var(--warning)' : 'var(--success)' }}>
                {(stats.totalSpent - stats.totalComponentsCost).toLocaleString('cs-CZ')} Kč
              </strong>
            </div>
          </div>
          <Link to="/ucetnictvi" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 12, color: 'var(--accent)', textDecoration: 'none', fontSize: 14 }}>
            Zobrazit účetnictví <ArrowRight size={14} />
          </Link>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>Rychlé akce</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Link to="/componenty" style={{ textDecoration: 'none' }}>
              <button className="btn-secondary" style={{ width: '100%', textAlign: 'left' }}>
                + Přidat komponentu
              </button>
            </Link>
            <Link to="/todo" style={{ textDecoration: 'none' }}>
              <button className="btn-secondary" style={{ width: '100%', textAlign: 'left' }}>
                + Přidat úkol
              </button>
            </Link>
            <Link to="/kalendar" style={{ textDecoration: 'none' }}>
              <button className="btn-secondary" style={{ width: '100%', textAlign: 'left' }}>
                + Přidat událost
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
