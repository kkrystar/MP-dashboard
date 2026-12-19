import { useState, useMemo } from 'react'
import { useApp } from '../App'
import { Plus, Pencil, Trash2, Search, ExternalLink, FileText } from 'lucide-react'
import type { Component, ComponentStatus } from '../types'

const statuses: ComponentStatus[] = ['objednáno', 'mám', 'zapojeno', 'otestováno', 'problém']

function ComponentForm({
  component,
  onSave,
  onCancel,
}: {
  component?: Component
  onSave: (c: Omit<Component, 'id' | 'createdAt' | 'updatedAt'>) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(component?.name ?? '')
  const [eshopUrl, setEshopUrl] = useState(component?.eshopUrl ?? '')
  const [datasheetUrl, setDatasheetUrl] = useState(component?.datasheetUrl ?? '')
  const [status, setStatus] = useState<ComponentStatus>(component?.status ?? 'objednáno')
  const [price, setPrice] = useState(component?.price.toString() ?? '')
  const [quantity, setQuantity] = useState(component?.quantity?.toString() ?? '1')
  const [note, setNote] = useState(component?.note ?? '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      name,
      eshopUrl: eshopUrl || undefined,
      datasheetUrl: datasheetUrl || undefined,
      status,
      price: parseFloat(price) || 0,
      quantity: parseInt(quantity) || 1,
      note: note || undefined,
    })
  }

  return (
    <div className="card mb-2">
      <h3 style={{ marginBottom: 16 }}>{component ? 'Upravit komponentu' : 'Nová komponenta'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-1">
          <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Název *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="grid-2 mb-1">
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Odkaz na e-shop</label>
            <input
              type="url"
              value={eshopUrl}
              onChange={(e) => setEshopUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Datasheet</label>
            <input
              type="url"
              value={datasheetUrl}
              onChange={(e) => setDatasheetUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
        </div>
        <div className="grid-2 mb-1">
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Stav</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as ComponentStatus)}>
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Cena (Kč) *</label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="grid-2 mb-1">
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Počet ks</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
        </div>
        <div className="mb-2">
          <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Poznámka</label>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" className="btn-primary">Uložit</button>
          <button type="button" onClick={onCancel} className="btn-secondary">Zrušit</button>
        </div>
      </form>
    </div>
  )
}

export default function Components() {
  const { data, updateData } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Component | null>(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<ComponentStatus | 'all'>('all')
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'status'>('name')

  const filtered = useMemo(() => {
    let result = data.components
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (c) => c.name.toLowerCase().includes(q) || c.note?.toLowerCase().includes(q),
      )
    }
    if (filterStatus !== 'all') {
      result = result.filter((c) => c.status === filterStatus)
    }
    result = [...result].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      if (sortBy === 'price') return b.price - a.price
      if (sortBy === 'status') return statuses.indexOf(a.status) - statuses.indexOf(b.status)
      return 0
    })
    return result
  }, [data.components, search, filterStatus, sortBy])

  const totalPrice = useMemo(
    () => data.components.reduce((sum, c) => sum + c.price * (c.quantity ?? 1), 0),
    [data.components],
  )

  const handleAdd = async (c: Omit<Component, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = Date.now()
    const newComponent: Component = {
      ...c,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    await updateData({ ...data, components: [...data.components, newComponent] })
    setShowForm(false)
  }

  const handleUpdate = async (c: Omit<Component, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!editing) return
    await updateData({
      ...data,
      components: data.components.map((item) =>
        item.id === editing.id ? { ...item, ...c, updatedAt: Date.now() } : item,
      ),
    })
    setEditing(null)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Opravdu smazat tuto komponentu?')) {
      await updateData({
        ...data,
        components: data.components.filter((c) => c.id !== id),
      })
    }
  }

  return (
    <div>
      <div className="flex-between mb-2">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Komponenty</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={16} style={{ marginRight: 4, verticalAlign: 'middle' }} />
          Přidat komponentu
        </button>
      </div>

      {showForm && (
        <ComponentForm onSave={handleAdd} onCancel={() => setShowForm(false)} />
      )}

      <div className="card mb-2">
        <div className="grid-3">
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Hledat</label>
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Název nebo poznámka..."
                style={{ paddingLeft: 34 }}
              />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Stav</label>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as ComponentStatus | 'all')}>
              <option value="all">Vše</option>
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Řadit podle</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
              <option value="name">Název</option>
              <option value="price">Cena</option>
              <option value="status">Stav</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="text-secondary">Žádné komponenty</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((c) => (
            <div key={c.id} className="card">
              {editing?.id === c.id ? (
                <ComponentForm
                  component={c}
                  onSave={handleUpdate}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <>
                  <div className="flex-between mb-1">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 16 }}>{c.name}</strong>
                      <span className={`badge status-${c.status}`}>{c.status}</span>
                      {c.quantity && c.quantity > 1 && (
                        <span className="badge badge-secondary">×{c.quantity}</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        onClick={() => setEditing(c)}
                        className="btn-secondary"
                        style={{ padding: 6 }}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="btn-danger"
                        style={{ padding: 6 }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 14, color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)', fontSize: 16 }}>
                      {(c.price * (c.quantity ?? 1)).toLocaleString('cs-CZ')} Kč
                    </strong>
                    {c.eshopUrl && (
                      <a
                        href={c.eshopUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--accent)', textDecoration: 'none' }}
                      >
                        <ExternalLink size={14} /> E-shop
                      </a>
                    )}
                    {c.datasheetUrl && (
                      <a
                        href={c.datasheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--accent)', textDecoration: 'none' }}
                      >
                        <FileText size={14} /> Datasheet
                      </a>
                    )}
                  </div>
                  {c.note && (
                    <p style={{ marginTop: 8, fontSize: 14, color: 'var(--text-secondary)' }}>{c.note}</p>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="card mt-2" style={{ marginTop: 16, background: 'var(--bg-secondary)' }}>
        <div className="flex-between">
          <strong>Celkem:</strong>
          <strong style={{ fontSize: 20, color: 'var(--accent)' }}>
            {totalPrice.toLocaleString('cs-CZ')} Kč
          </strong>
        </div>
      </div>
    </div>
  )
}
