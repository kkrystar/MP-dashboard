import { useState, useMemo } from 'react'
import { useApp } from '../App'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import type { Record } from '../types'

function RecordForm({
  record,
  onSave,
  onCancel,
}: {
  record?: Record
  onSave: (r: Omit<Record, 'id' | 'createdAt' | 'updatedAt'>) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState(record?.title ?? '')
  const [content, setContent] = useState(record?.content ?? '')
  const [date, setDate] = useState(
    record ? new Date(record.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      title,
      content,
      date: new Date(date).getTime(),
    })
  }

  return (
    <div className="card mb-2">
      <h3 style={{ marginBottom: 16 }}>{record ? 'Upravit záznam' : 'Nový záznam'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="grid-2 mb-1">
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Nadpis *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Datum *</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
        </div>
        <div className="mb-2">
          <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Text *</label>
          <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={6} required />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" className="btn-primary">Uložit</button>
          <button type="button" onClick={onCancel} className="btn-secondary">Zrušit</button>
        </div>
      </form>
    </div>
  )
}

export default function Records() {
  const { data, updateData } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Record | null>(null)
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    let result = [...data.records].sort((a, b) => b.date - a.date)
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (r) => r.title.toLowerCase().includes(q) || r.content.toLowerCase().includes(q),
      )
    }
    return result
  }, [data.records, search])

  const handleAdd = async (r: Omit<Record, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = Date.now()
    const newRecord: Record = {
      ...r,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    await updateData({ ...data, records: [...data.records, newRecord] })
    setShowForm(false)
  }

  const handleUpdate = async (r: Omit<Record, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!editing) return
    await updateData({
      ...data,
      records: data.records.map((item) =>
        item.id === editing.id ? { ...item, ...r, updatedAt: Date.now() } : item,
      ),
    })
    setEditing(null)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Opravdu smazat tento záznam?')) {
      await updateData({
        ...data,
        records: data.records.filter((r) => r.id !== id),
      })
    }
  }

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div>
      <div className="flex-between mb-2">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Záznamy</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={16} style={{ marginRight: 4, verticalAlign: 'middle' }} />
          Nový záznam
        </button>
      </div>

      {showForm && (
        <RecordForm onSave={handleAdd} onCancel={() => setShowForm(false)} />
      )}

      <div className="card mb-2">
        <div style={{ position: 'relative' }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Hledat v záznamech..."
            style={{ paddingLeft: 34 }}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="text-secondary">
            {search ? 'Nic neodpovídá hledání' : 'Žádné záznamy'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((r) => (
            <div key={r.id} className="card">
              {editing?.id === r.id ? (
                <RecordForm record={r} onSave={handleUpdate} onCancel={() => setEditing(null)} />
              ) : (
                <>
                  <div className="flex-between mb-1">
                    <div>
                      <strong style={{ fontSize: 16 }}>{r.title}</strong>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {formatDate(r.date)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        onClick={() => setEditing(r)}
                        className="btn-secondary"
                        style={{ padding: 6 }}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="btn-danger"
                        style={{ padding: 6 }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <p style={{ whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.7 }}>{r.content}</p>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
