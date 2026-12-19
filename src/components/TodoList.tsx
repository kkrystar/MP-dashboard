import { useState, useMemo } from 'react'
import { useApp } from '../App'
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp, Calendar as CalendarIcon } from 'lucide-react'
import type { TodoItem } from '../types'

type Priority = 'low' | 'medium' | 'high'

const priorityLabels: Record<Priority, string> = {
  low: 'Nízká',
  medium: 'Střední',
  high: 'Vysoká',
}

function TodoForm({
  todo,
  onSave,
  onCancel,
}: {
  todo?: TodoItem
  onSave: (t: Omit<TodoItem, 'id' | 'createdAt' | 'updatedAt'>) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(todo?.title ?? '')
  const [dueDate, setDueDate] = useState(
    todo?.dueDate ? new Date(todo.dueDate).toISOString().split('T')[0] : '',
  )
  const [priority, setPriority] = useState<Priority>(todo?.priority ?? 'medium')
  const [completed, setCompleted] = useState(todo?.completed ?? false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      title,
      dueDate: dueDate ? new Date(dueDate).getTime() : undefined,
      priority,
      completed,
    })
  }

  return (
    <div className="card mb-2">
      <h3 style={{ marginBottom: 16 }}>{todo ? 'Upravit úkol' : 'Nový úkol'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-1">
          <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Název *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div className="grid-2 mb-1">
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Termín</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Priorita</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              <option value="low">Nízká</option>
              <option value="medium">Střední</option>
              <option value="high">Vysoká</option>
            </select>
          </div>
        </div>
        <div className="mb-2">
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={completed}
              onChange={(e) => setCompleted(e.target.checked)}
              style={{ width: 'auto' }}
            />
            Dokončeno
          </label>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" className="btn-primary">Uložit</button>
          <button type="button" onClick={onCancel} className="btn-secondary">Zrušit</button>
        </div>
      </form>
    </div>
  )
}

export default function TodoList() {
  const { data, updateData } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<TodoItem | null>(null)
  const [showCompleted, setShowCompleted] = useState(false)

  const active = useMemo(
    () =>
      data.todos
        .filter((t) => !t.completed)
        .sort((a, b) => {
          const priorityOrder = { high: 0, medium: 1, low: 2 }
          if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[a.priority] - priorityOrder[b.priority]
          }
          if (a.dueDate && b.dueDate) return a.dueDate - b.dueDate
          if (a.dueDate) return -1
          if (b.dueDate) return 1
          return b.createdAt - a.createdAt
        }),
    [data.todos],
  )

  const completed = useMemo(
    () =>
      data.todos
        .filter((t) => t.completed)
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [data.todos],
  )

  const handleAdd = async (t: Omit<TodoItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = Date.now()
    const newTodo: TodoItem = {
      ...t,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    await updateData({ ...data, todos: [...data.todos, newTodo] })
    setShowForm(false)
  }

  const handleUpdate = async (t: Omit<TodoItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!editing) return
    await updateData({
      ...data,
      todos: data.todos.map((item) =>
        item.id === editing.id ? { ...item, ...t, updatedAt: Date.now() } : item,
      ),
    })
    setEditing(null)
  }

  const toggleComplete = async (todo: TodoItem) => {
    await updateData({
      ...data,
      todos: data.todos.map((t) =>
        t.id === todo.id ? { ...t, completed: !t.completed, updatedAt: Date.now() } : t,
      ),
    })
  }

  const handleDelete = async (id: string) => {
    if (confirm('Opravdu smazat tento úkol?')) {
      await updateData({
        ...data,
        todos: data.todos.filter((t) => t.id !== id),
      })
    }
  }

  const formatDueDate = (ts: number) => {
    const days = Math.ceil((ts - Date.now()) / (24 * 60 * 60 * 1000))
    const date = new Date(ts).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' })
    if (days < 0) return { text: `po termínu (${date})`, color: 'var(--danger)' }
    if (days === 0) return { text: `dnes (${date})`, color: 'var(--warning)' }
    if (days === 1) return { text: `zítra (${date})`, color: 'var(--warning)' }
    return { text: date, color: 'var(--text-secondary)' }
  }

  const renderTodo = (todo: TodoItem) => {
    const due = todo.dueDate ? formatDueDate(todo.dueDate) : null
    return (
      <div key={todo.id} className="card" style={{ padding: '12px 16px' }}>
        {editing?.id === todo.id ? (
          <TodoForm todo={todo} onSave={handleUpdate} onCancel={() => setEditing(null)} />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleComplete(todo)}
              style={{ width: 20, height: 20, cursor: 'pointer', flexShrink: 0 }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 15,
                  textDecoration: todo.completed ? 'line-through' : 'none',
                  color: todo.completed ? 'var(--text-secondary)' : 'var(--text-primary)',
                  wordBreak: 'break-word',
                }}
              >
                {todo.title}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                <span
                  className={`badge priority-${todo.priority}`}
                  style={{ fontSize: 11 }}
                >
                  {priorityLabels[todo.priority]}
                </span>
                {due && (
                  <span
                    style={{
                      fontSize: 12,
                      color: due.color,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <CalendarIcon size={12} />
                    {due.text}
                  </span>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
              <button
                onClick={() => setEditing(todo)}
                className="btn-secondary"
                style={{ padding: 6 }}
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => handleDelete(todo.id)}
                className="btn-danger"
                style={{ padding: 6 }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="flex-between mb-2">
        <h1 className="page-title" style={{ marginBottom: 0 }}>To-do list</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={16} style={{ marginRight: 4, verticalAlign: 'middle' }} />
          Přidat úkol
        </button>
      </div>

      {showForm && (
        <TodoForm onSave={handleAdd} onCancel={() => setShowForm(false)} />
      )}

      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, marginBottom: 8, color: 'var(--text-secondary)' }}>
          Aktivní ({active.length})
        </h2>
        {active.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 24 }}>
            <p className="text-secondary">Žádné aktivní úkoly</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {active.map(renderTodo)}
          </div>
        )}
      </div>

      {completed.length > 0 && (
        <div>
          <button
            onClick={() => setShowCompleted(!showCompleted)}
            className="btn-secondary"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}
          >
            <span>Dokončené ({completed.length})</span>
            {showCompleted ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
          {showCompleted && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {completed.map(renderTodo)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
