import { useState, useMemo } from 'react'
import { useApp } from '../App'
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import type { CalendarEvent, EventType } from '../types'

const eventTypeLabels: Record<EventType, string> = {
  todo: 'Úkol',
  delivery: 'Zásilka',
  milestone: 'Milestone',
}

function EventForm({
  event,
  defaultDate,
  onSave,
  onCancel,
}: {
  event?: CalendarEvent
  defaultDate?: number
  onSave: (e: Omit<CalendarEvent, 'id' | 'createdAt'>) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(event?.title ?? '')
  const [date, setDate] = useState(
    event
      ? new Date(event.date).toISOString().split('T')[0]
      : defaultDate
        ? new Date(defaultDate).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
  )
  const [type, setType] = useState<EventType>(event?.type ?? 'todo')
  const [description, setDescription] = useState(event?.description ?? '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      title,
      date: new Date(date).getTime(),
      type,
      description: description || undefined,
    })
  }

  return (
    <div className="card mb-2">
      <h3 style={{ marginBottom: 16 }}>{event ? 'Upravit událost' : 'Nová událost'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-1">
          <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Název *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div className="grid-2 mb-1">
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Datum *</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Typ</label>
            <select value={type} onChange={(e) => setType(e.target.value as EventType)}>
              <option value="todo">Úkol</option>
              <option value="delivery">Zásilka</option>
              <option value="milestone">Milestone / Odevzdání</option>
            </select>
          </div>
        </div>
        <div className="mb-2">
          <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Popis</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" className="btn-primary">Uložit</button>
          <button type="button" onClick={onCancel} className="btn-secondary">Zrušit</button>
        </div>
      </form>
    </div>
  )
}

export default function CalendarView() {
  const { data, updateData } = useApp()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<CalendarEvent | null>(null)
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [formDate, setFormDate] = useState<number | undefined>(undefined)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1

  const eventsByDate = useMemo(() => {
    const map = new Map<number, CalendarEvent[]>()
    data.calendarEvents.forEach((e) => {
      const d = new Date(e.date)
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate()
        if (!map.has(day)) map.set(day, [])
        map.get(day)!.push(e)
      }
    })
    return map
  }, [data.calendarEvents, year, month])

  const selectedDayEvents = useMemo(() => {
    if (selectedDay === null) return []
    return eventsByDate.get(selectedDay) ?? []
  }, [eventsByDate, selectedDay])

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))
  const goToday = () => setCurrentDate(new Date())

  const handleAdd = async (e: Omit<CalendarEvent, 'id' | 'createdAt'>) => {
    const newEvent: CalendarEvent = {
      ...e,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    }
    await updateData({ ...data, calendarEvents: [...data.calendarEvents, newEvent] })
    setShowForm(false)
    setFormDate(undefined)
  }

  const handleUpdate = async (e: Omit<CalendarEvent, 'id' | 'createdAt'>) => {
    if (!editing) return
    await updateData({
      ...data,
      calendarEvents: data.calendarEvents.map((item) =>
        item.id === editing.id ? { ...item, ...e } : item,
      ),
    })
    setEditing(null)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Opravdu smazat tuto událost?')) {
      await updateData({
        ...data,
        calendarEvents: data.calendarEvents.filter((e) => e.id !== id),
      })
    }
  }

  const monthName = currentDate.toLocaleDateString('cs-CZ', { month: 'long', year: 'numeric' })
  const weekDays = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne']

  const cells: (number | null)[] = []
  for (let i = 0; i < startOffset; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)

  const today = new Date()
  const isToday = (day: number) =>
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear()

  return (
    <div>
      <div className="flex-between mb-2">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Kalendář</h1>
        <button
          onClick={() => {
            setFormDate(undefined)
            setShowForm(true)
          }}
          className="btn-primary"
        >
          <Plus size={16} style={{ marginRight: 4, verticalAlign: 'middle' }} />
          Přidat událost
        </button>
      </div>

      {showForm && (
        <EventForm
          defaultDate={formDate}
          onSave={handleAdd}
          onCancel={() => {
            setShowForm(false)
            setFormDate(undefined)
          }}
        />
      )}

      <div className="card mb-2">
        <div className="flex-between mb-2">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={prevMonth} className="btn-secondary" style={{ padding: 6 }}>
              <ChevronLeft size={18} />
            </button>
            <strong style={{ fontSize: 18, textTransform: 'capitalize', minWidth: 150, textAlign: 'center' }}>
              {monthName}
            </strong>
            <button onClick={nextMonth} className="btn-secondary" style={{ padding: 6 }}>
              <ChevronRight size={18} />
            </button>
          </div>
          <button onClick={goToday} className="btn-secondary">Dnes</button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 2,
          }}
        >
          {weekDays.map((d) => (
            <div
              key={d}
              style={{
                textAlign: 'center',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--text-secondary)',
                padding: '8px 0',
              }}
            >
              {d}
            </div>
          ))}
          {cells.map((day, i) => {
            if (day === null) return <div key={i} style={{ minHeight: 60 }} />
            const dayEvents = eventsByDate.get(day) ?? []
            const isSelected = selectedDay === day
            return (
              <div
                key={i}
                onClick={() => setSelectedDay(isSelected ? null : day)}
                style={{
                  minHeight: 60,
                  border: '1px solid var(--border)',
                  borderRadius: 6,
                  padding: 4,
                  cursor: 'pointer',
                  background: isSelected
                    ? 'var(--bg-tertiary)'
                    : isToday(day)
                      ? 'var(--accent)'
                      : 'var(--bg-primary)',
                  color: isToday(day) && !isSelected ? 'white' : 'var(--text-primary)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <span style={{ fontSize: 12, fontWeight: isToday(day) ? 700 : 400 }}>{day}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {dayEvents.slice(0, 3).map((e) => (
                    <div
                      key={e.id}
                      className={`event-${e.type}`}
                      style={{
                        fontSize: 10,
                        padding: '1px 4px',
                        borderRadius: 3,
                        background: 'var(--bg-secondary)',
                        color: 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {e.title}
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                      +{dayEvents.length - 3}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {selectedDay !== null && (
        <div className="card">
          <div className="flex-between mb-2">
            <h3 style={{ margin: 0 }}>
              Události: {selectedDay}. {monthName}
            </h3>
            <button
              onClick={() => {
                const d = new Date(year, month, selectedDay)
                setFormDate(d.getTime())
                setShowForm(true)
              }}
              className="btn-primary"
              style={{ padding: '6px 12px', fontSize: 13 }}
            >
              <Plus size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              Přidat
            </button>
          </div>
          {selectedDayEvents.length === 0 ? (
            <p className="text-secondary">Žádné události</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {selectedDayEvents.map((e) => (
                <div
                  key={e.id}
                  className={`event-${e.type}`}
                  style={{
                    padding: '8px 12px',
                    background: 'var(--bg-secondary)',
                    borderRadius: 6,
                  }}
                >
                  {editing?.id === e.id ? (
                    <EventForm event={e} onSave={handleUpdate} onCancel={() => setEditing(null)} />
                  ) : (
                    <div className="flex-between">
                      <div>
                        <strong>{e.title}</strong>
                        <span className="badge badge-secondary" style={{ marginLeft: 8 }}>
                          {eventTypeLabels[e.type]}
                        </span>
                        {e.description && (
                          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                            {e.description}
                          </p>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          onClick={() => setEditing(e)}
                          className="btn-secondary"
                          style={{ padding: 4 }}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(e.id)}
                          className="btn-danger"
                          style={{ padding: 4 }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
