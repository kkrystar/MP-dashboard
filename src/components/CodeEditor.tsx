import { useState, useEffect } from 'react'
import { useApp } from '../App'
import { Plus, Pencil, Trash2, Play, Copy, Download, FileCode } from 'lucide-react'
import CodeMirror from '@uiw/react-codemirror'
import { python } from '@codemirror/lang-python'
import { javascript } from '@codemirror/lang-javascript'
import { oneDark } from '@codemirror/theme-one-dark'
import type { CodeFile } from '../types'

declare global {
  interface Window {
    loadPyodide: (config: { indexURL: string }) => Promise<{
      runPython: (code: string) => Promise<unknown>
      runPythonAsync: (code: string) => Promise<unknown>
      setStdout: (options: { batched: (s: string) => void }) => void
      setStderr: (options: { batched: (s: string) => void }) => void
    }>
  }
}

let pyodideInstance: Awaited<ReturnType<typeof window.loadPyodide>> | null = null

async function getPyodide() {
  if (pyodideInstance) return pyodideInstance
  if (!window.loadPyodide) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js'
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Nepodařilo se načíst Pyodide'))
      document.head.appendChild(script)
    })
  }
  pyodideInstance = await window.loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/',
  })
  return pyodideInstance
}

function CodeFileForm({
  file,
  onSave,
  onCancel,
}: {
  file?: CodeFile
  onSave: (f: Omit<CodeFile, 'id' | 'createdAt' | 'updatedAt'>) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(file?.name ?? '')
  const [language, setLanguage] = useState<'python' | 'javascript' | 'other'>(file?.language ?? 'python')
  const [content, setContent] = useState(file?.content ?? '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({ name, language, content })
  }

  return (
    <div className="card mb-2">
      <h3 style={{ marginBottom: 16 }}>{file ? 'Upravit soubor' : 'Nový soubor'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="grid-2 mb-1">
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Název *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="main.py" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Jazyk</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value as typeof language)}>
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="other">Ostatní</option>
            </select>
          </div>
        </div>
        <div className="mb-2">
          <label style={{ display: 'block', marginBottom: 4, fontSize: 14 }}>Obsah</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            style={{ fontFamily: 'monospace' }}
          />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" className="btn-primary">Uložit</button>
          <button type="button" onClick={onCancel} className="btn-secondary">Zrušit</button>
        </div>
      </form>
    </div>
  )
}

export default function CodeEditor() {
  const { data, updateData, theme } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<CodeFile | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(data.codeFiles[0]?.id ?? null)
  const [content, setContent] = useState('')
  const [output, setOutput] = useState('')
  const [running, setRunning] = useState(false)
  const [pyodideReady, setPyodideReady] = useState(false)

  const selectedFile = data.codeFiles.find((f) => f.id === selectedId)

  useEffect(() => {
    if (selectedFile) {
      setContent(selectedFile.content)
    } else {
      setContent('')
    }
  }, [selectedFile])

  useEffect(() => {
    getPyodide()
      .then(() => setPyodideReady(true))
      .catch((err) => setOutput(`Chyba Pyodide: ${err.message}`))
  }, [])

  const handleAdd = async (f: Omit<CodeFile, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = Date.now()
    const newFile: CodeFile = {
      ...f,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    await updateData({ ...data, codeFiles: [...data.codeFiles, newFile] })
    setSelectedId(newFile.id)
    setShowForm(false)
  }

  const handleUpdate = async (f: Omit<CodeFile, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!editing) return
    await updateData({
      ...data,
      codeFiles: data.codeFiles.map((item) =>
        item.id === editing.id ? { ...item, ...f, updatedAt: Date.now() } : item,
      ),
    })
    setEditing(null)
  }

  const handleContentChange = async (value: string) => {
    setContent(value)
    if (selectedFile) {
      const updated = data.codeFiles.map((f) =>
        f.id === selectedFile.id ? { ...f, content: value, updatedAt: Date.now() } : f,
      )
      await updateData({ ...data, codeFiles: updated })
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Opravdu smazat tento soubor?')) {
      const remaining = data.codeFiles.filter((f) => f.id !== id)
      await updateData({ ...data, codeFiles: remaining })
      if (selectedId === id) {
        setSelectedId(remaining[0]?.id ?? null)
      }
    }
  }

  const handleRun = async () => {
    if (!selectedFile || selectedFile.language !== 'python') {
      setOutput('Pouze Python soubory lze spustit')
      return
    }
    setRunning(true)
    setOutput('Načítám Python prostředí...')
    try {
      const pyodide = await getPyodide()
      setOutput('Spouštím kód...')
      let logs = ''
      pyodide.setStdout({ batched: (s: string) => { logs += s + '\n' } })
      pyodide.setStderr({ batched: (s: string) => { logs += s + '\n' } })
      await pyodide.runPythonAsync(content)
      setOutput(logs || 'Program doběhl bez výstupu')
    } catch (err) {
      setOutput(`Chyba: ${(err as Error).message}`)
    }
    setRunning(false)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(content)
    alert('Zkopírováno do schránky')
  }

  const handleDownload = () => {
    if (!selectedFile) return
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = selectedFile.name
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="flex-between mb-2">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Kód projektu</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={16} style={{ marginRight: 4, verticalAlign: 'middle' }} />
          Nový soubor
        </button>
      </div>

      {showForm && (
        <CodeFileForm onSave={handleAdd} onCancel={() => setShowForm(false)} />
      )}

      {data.codeFiles.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <FileCode size={48} style={{ margin: '0 auto 16px', color: 'var(--text-secondary)' }} />
          <p className="text-secondary">Žádné soubory kódu</p>
          <button onClick={() => setShowForm(true)} className="btn-primary" style={{ marginTop: 16 }}>
            Vytvořit první soubor
          </button>
        </div>
      ) : (
        <div className="grid-2" style={{ gridTemplateColumns: '200px 1fr' }}>
          <div className="card" style={{ padding: 8, maxHeight: 500, overflowY: 'auto' }}>
            {data.codeFiles.map((f) => (
              <div
                key={f.id}
                onClick={() => setSelectedId(f.id)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  background: selectedId === f.id ? 'var(--bg-tertiary)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 4,
                }}
              >
                <span style={{ fontSize: 14, fontWeight: selectedId === f.id ? 600 : 400 }}>
                  {f.name}
                </span>
                <div style={{ display: 'flex', gap: 2 }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setEditing(f)
                    }}
                    style={{ background: 'none', padding: 4, color: 'var(--text-secondary)' }}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(f.id)
                    }}
                    style={{ background: 'none', padding: 4, color: 'var(--danger)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {editing && (
              <CodeFileForm
                file={editing}
                onSave={handleUpdate}
                onCancel={() => setEditing(null)}
              />
            )}

            {selectedFile && (
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div
                  style={{
                    padding: '8px 12px',
                    borderBottom: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <strong>{selectedFile.name}</strong>
                  <span className="badge badge-secondary">{selectedFile.language}</span>
                  <div style={{ flex: 1 }} />
                  {selectedFile.language === 'python' && (
                    <button
                      onClick={handleRun}
                      disabled={running || !pyodideReady}
                      className="btn-success"
                      style={{ padding: '4px 12px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                      <Play size={14} />
                      {running ? 'Běží...' : pyodideReady ? 'Spustit' : 'Načítá se...'}
                    </button>
                  )}
                  <button onClick={handleCopy} className="btn-secondary" style={{ padding: '4px 8px' }}>
                    <Copy size={14} />
                  </button>
                  <button onClick={handleDownload} className="btn-secondary" style={{ padding: '4px 8px' }}>
                    <Download size={14} />
                  </button>
                </div>
                <CodeMirror
                  value={content}
                  height="400px"
                  theme={theme === 'dark' ? oneDark : 'light'}
                  extensions={
                    selectedFile.language === 'python'
                      ? [python()]
                      : selectedFile.language === 'javascript'
                        ? [javascript()]
                        : []
                  }
                  onChange={handleContentChange}
                />
              </div>
            )}

            {output && (
              <div className="card" style={{ background: '#1e1e1e', color: '#d4d4d4' }}>
                <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>Výstup konzole</div>
                <pre
                  style={{
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'monospace',
                    fontSize: 13,
                    maxHeight: 200,
                    overflowY: 'auto',
                  }}
                >
                  {output}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
