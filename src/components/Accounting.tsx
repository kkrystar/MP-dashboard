import { useState, useMemo, useRef } from 'react'
import { useApp } from '../App'
import { Plus, Pencil, Trash2, Camera, Upload, X } from 'lucide-react'
import type { Purchase } from '../types'

function PurchaseForm({
  purchase,
  onSave,
  onCancel,
}: {
  purchase?: Purchase
  onSave: (p: Omit<Purchase, 'id' | 'createdAt'>) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(purchase?.name ?? '')
  const [amount, setAmount] = useState(purchase?.amount.toString() ?? '')
  const [date, setDate] = useState(
    purchase ? new Date(purchase.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
  )
  const [image, setImage] = useState<string | undefined>(purchase?.receiptImage)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setImage(ev.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      name,
      amount: parseFloat(amount) || 0,
      date: new Date(date).getTime(),
      receiptImage: image,
    })
  }

  return (
    <div className="card mb-2">
      <h3 style={{ marginBottom: 16 }}>{purchase ? 'Upravit nákup' : 'Nový nákup'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-1">
          <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Název *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="grid-2 mb-1">
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Částka (Kč) *</label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Datum *</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
        </div>
        <div className="mb-2">
          <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Fotografie účtenky</label>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleImage}
            style={{ display: 'none' }}
          />
          <input
            type="file"
            accept="image/*"
            capture="environment"
            ref={cameraInputRef}
            onChange={handleImage}
            style={{ display: 'none' }}
          />
          {image ? (
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <img
                src={image}
                alt="Účtenka"
                style={{ maxWidth: 200, maxHeight: 200, borderRadius: 8, border: '1px solid var(--border)' }}
              />
              <button
                type="button"
                onClick={() => setImage(undefined)}
                style={{
                  position: 'absolute',
                  top: -8,
                  right: -8,
                  background: 'var(--danger)',
                  color: 'white',
                  borderRadius: '50%',
                  padding: 4,
                  display: 'flex',
                }}
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: 4 }}
              >
                <Upload size={16} /> Z souboru
              </button>
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: 4 }}
              >
                <Camera size={16} /> Fotoaparát
              </button>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" className="btn-primary">Uložit</button>
          <button type="button" onClick={onCancel} className="btn-secondary">Zrušit</button>
        </div>
      </form>
    </div>
  )
}

export default function Accounting() {
  const { data, updateData } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Purchase | null>(null)

  const totalSpent = useMemo(
    () => data.purchases.reduce((sum, p) => sum + p.amount, 0),
    [data.purchases],
  )
  const totalComponentsCost = useMemo(
    () => data.components.reduce((sum, c) => sum + c.price * (c.quantity ?? 1), 0),
    [data.components],
  )
  const difference = totalSpent - totalComponentsCost

  const sorted = useMemo(
    () => [...data.purchases].sort((a, b) => b.date - a.date),
    [data.purchases],
  )

  const handleAdd = async (p: Omit<Purchase, 'id' | 'createdAt'>) => {
    const newPurchase: Purchase = {
      ...p,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    }
    await updateData({ ...data, purchases: [...data.purchases, newPurchase] })
    setShowForm(false)
  }

  const handleUpdate = async (p: Omit<Purchase, 'id' | 'createdAt'>) => {
    if (!editing) return
    await updateData({
      ...data,
      purchases: data.purchases.map((item) =>
        item.id === editing.id ? { ...item, ...p } : item,
      ),
    })
    setEditing(null)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Opravdu smazat tento nákup?')) {
      await updateData({
        ...data,
        purchases: data.purchases.filter((p) => p.id !== id),
      })
    }
  }

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' })

  return (
    <div>
      <div className="flex-between mb-2">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Účetnictví</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={16} style={{ marginRight: 4, verticalAlign: 'middle' }} />
          Přidat nákup
        </button>
      </div>

      {showForm && (
        <PurchaseForm onSave={handleAdd} onCancel={() => setShowForm(false)} />
      )}

      <div className="grid-3 mb-3">
        <div className="card">
          <div className="text-secondary" style={{ fontSize: 14, marginBottom: 4 }}>Utraceno celkem</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--danger)' }}>
            {totalSpent.toLocaleString('cs-CZ')} Kč
          </div>
        </div>
        <div className="card">
          <div className="text-secondary" style={{ fontSize: 14, marginBottom: 4 }}>Hodnota komponent</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--accent)' }}>
            {totalComponentsCost.toLocaleString('cs-CZ')} Kč
          </div>
        </div>
        <div className="card">
          <div className="text-secondary" style={{ fontSize: 14, marginBottom: 4 }}>Rozdíl (další náklady)</div>
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: difference > 0 ? 'var(--warning)' : 'var(--success)',
            }}
          >
            {difference > 0 ? '+' : ''}{difference.toLocaleString('cs-CZ')} Kč
          </div>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="text-secondary">Žádné nákupy</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {sorted.map((p) => (
            <div key={p.id} className="card">
              {editing?.id === p.id ? (
                <PurchaseForm purchase={p} onSave={handleUpdate} onCancel={() => setEditing(null)} />
              ) : (
                <>
                  <div className="flex-between mb-1">
                    <div>
                      <strong style={{ fontSize: 16 }}>{p.name}</strong>
                      <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                        {formatDate(p.date)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 18, color: 'var(--danger)' }}>
                        {p.amount.toLocaleString('cs-CZ')} Kč
                      </strong>
                      <button
                        onClick={() => setEditing(p)}
                        className="btn-secondary"
                        style={{ padding: 6 }}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="btn-danger"
                        style={{ padding: 6 }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  {p.receiptImage && (
                    <a href={p.receiptImage} target="_blank" rel="noopener noreferrer">
                      <img
                        src={p.receiptImage}
                        alt="Účtenka"
                        style={{
                          maxWidth: 150,
                          maxHeight: 150,
                          borderRadius: 8,
                          border: '1px solid var(--border)',
                          marginTop: 8,
                          cursor: 'pointer',
                        }}
                      />
                    </a>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
