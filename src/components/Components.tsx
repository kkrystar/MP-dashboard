import { useState, useMemo } from 'react'
import { useApp } from '../App'
import { Plus, Pencil, Trash2, Search, ExternalLink, FileText, Check, X } from 'lucide-react'
import type { Component, ComponentStatus, ComponentList } from '../types'

const statuses: ComponentStatus[] = [
  'neobjednáno',
  'objednáno',
  'mám',
  'zapojeno',
  'otestováno',
  'problém',
]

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
  const [status, setStatus] = useState<ComponentStatus>(component?.status ?? 'neobjednáno')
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
  const [showListForm, setShowListForm] = useState(false)
  const [newListName, setNewListName] = useState('')
  const [renaming, setRenaming] = useState(false)
  const [renameValue, setRenameValue] = useState('')

  const activeList =
    data.componentLists.find((l) => l.id === data.activeListId) ?? data.componentLists[0] ?? null

  const updateList = async (
    listId: string,
    updater: (list: ComponentList) => ComponentList,
  ) => {
    const componentLists = data.componentLists.map((l) =>
      l.id === listId ? { ...updater(l), updatedAt: Date.now() } : l,
    )
    await updateData({ ...data, componentLists })
  }

  const switchList = async (id: string) => {
    await updateData({ ...data, activeListId: id })
  }

  const createList = async () => {
    const name = newListName.trim()
    if (!name) return
    const now = Date.now()
    const list: ComponentList = {
      id: crypto.randomUUID(),
      name,
      components: [],
      createdAt: now,
      updatedAt: now,
    }
    await updateData({
      ...data,
      componentLists: [...data.componentLists, list],
      activeListId: list.id,
    })
    setNewListName('')
    setShowListForm(false)
  }

  const startRename = () => {
    if (!activeList) return
    setRenameValue(activeList.name)
    setRenaming(true)
  }

  const submitRename = async () => {
    const name = renameValue.trim()
    if (activeList && name) {
      await updateList(activeList.id, (l) => ({ ...l, name }))
    }
    setRenaming(false)
  }

  const deleteList = async (list: ComponentList) => {
    if (
      !confirm(
        `Opravdu smazat seznam „${list.name}" včetně ${list.components.length} komponent?`,
      )
    ) {
      return
    }
    const componentLists = data.componentLists.filter((l) => l.id !== list.id)
    const activeListId =
      data.activeListId === list.id ? (componentLists[0]?.id ?? null) : data.activeListId
    await updateData({ ...data, componentLists, activeListId })
  }

  const filtered = useMemo(() => {
    let result = activeList?.components ?? []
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
  }, [activeList, search, filterStatus, sortBy])

  const totalPrice = useMemo(
    () => (activeList?.components ?? []).reduce((sum, c) => sum + c.price * (c.quantity ?? 1), 0),
    [activeList],
  )

  const handleAdd = async (c: Omit<Component, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!activeList) return
    const now = Date.now()
    const newComponent: Component = {
      ...c,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    await updateList(activeList.id, (l) => ({
      ...l,
      components: [...l.components, newComponent],
    }))
    setShowForm(false)
  }

  const handleUpdate = async (c: Omit<Component, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!activeList || !editing) return
    await updateList(activeList.id, (l) => ({
      ...l,
      components: l.components.map((item) =>
        item.id === editing.id ? { ...item, ...c, updatedAt: Date.now() } : item,
      ),
    }))
    setEditing(null)
  }

  const handleDelete = async (id: string) => {
    if (!activeList) return
    if (confirm('Opravdu smazat tuto komponentu?')) {
      await updateList(activeList.id, (l) => ({
        ...l,
        components: l.components.filter((c) => c.id !== id),
      }))
    }
  }

  return (
    <div>
      <div className="flex-between mb-2">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Komponenty</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary"
          disabled={!activeList}
        >
          <Plus size={16} style={{ marginRight: 4, verticalAlign: 'middle' }} />
          Přidat komponentu
        </button>
      </div>

      <div className="card mb-2">
        <div className="flex-between mb-1">
          <strong>Seznamy</strong>
          <button
            onClick={() => setShowListForm(!showListForm)}
            className="btn-secondary"
            style={{ padding: '6px 12px', fontSize: 13 }}
          >
            <Plus size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
            Nový seznam
          </button>
        </div>

        {showListForm && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="Název seznamu (např. Verze B)"
              onKeyDown={(e) => e.key === 'Enter' && createList()}
              autoFocus
            />
            <button onClick={createList} className="btn-primary" style={{ flexShrink: 0 }}>
              Vytvořit
            </button>
            <button
              onClick={() => {
                setShowListForm(false)
                setNewListName('')
              }}
              className="btn-secondary"
              style={{ flexShrink: 0 }}
            >
              Zrušit
            </button>
          </div>
        )}

        {data.componentLists.length === 0 ? (
          <p className="text-secondary" style={{ fontSize: 14 }}>
            Zatím žádné seznamy. Vytvoř první pro začátek.
          </p>
        ) : (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {data.componentLists.map((list) => {
              const isActive = activeList?.id === list.id
              return (
                <button
                  key={list.id}
                  onClick={() => switchList(list.id)}
                  className={isActive ? 'btn-primary' : 'btn-secondary'}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  {isActive && <Check size={14} />}
                  {list.name} ({list.components.length})
                </button>
              )
            })}
          </div>
        )}

        {activeList && (
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            {renaming ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submitRename()}
                  autoFocus
                />
                <button onClick={submitRename} className="btn-primary" style={{ flexShrink: 0 }}>
                  <Check size={16} />
                </button>
                <button
                  onClick={() => setRenaming(false)}
                  className="btn-secondary"
                  style={{ flexShrink: 0 }}
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={startRename}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: 13 }}
                >
                  <Pencil size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                  Přejmenovat „{activeList.name}"
                </button>
                <button
                  onClick={() => deleteList(activeList)}
                  className="btn-danger"
                  style={{ padding: '6px 12px', fontSize: 13 }}
                >
                  <Trash2 size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                  Smazat seznam
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {showForm && activeList && (
        <ComponentForm onSave={handleAdd} onCancel={() => setShowForm(false)} />
      )}

      {activeList && (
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
      )}

      {!activeList ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="text-secondary">Nejprve vytvoř seznam komponent</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="text-secondary">
            {activeList.components.length === 0
              ? `Seznam „${activeList.name}" je prázdný`
              : 'Žádné komponenty neodpovídají filtru'}
          </p>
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

      {activeList && activeList.components.length > 0 && (
        <div className="card" style={{ marginTop: 16, background: 'var(--bg-secondary)' }}>
          <div className="flex-between">
            <strong>Celkem ({activeList.name}):</strong>
            <strong style={{ fontSize: 20, color: 'var(--accent)' }}>
              {totalPrice.toLocaleString('cs-CZ')} Kč
            </strong>
          </div>
        </div>
      )}
    </div>
  )
}
