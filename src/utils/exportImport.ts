import type { AppData } from '../types'

export function exportData(data: AppData): void {
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `mp-dashboard-backup-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function importData(file: File): Promise<AppData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string) as AppData
        if (validateAppData(data)) {
          resolve(data)
        } else {
          reject(new Error('Neplatný formát dat'))
        }
      } catch {
        reject(new Error('Chyba při čtení JSON souboru'))
      }
    }
    reader.onerror = () => reject(new Error('Chyba při čtení souboru'))
    reader.readAsText(file)
  })
}

function validateAppData(data: unknown): data is AppData {
  if (typeof data !== 'object' || data === null) return false
  const d = data as Record<string, unknown>
  return (
    Array.isArray(d.components) &&
    Array.isArray(d.purchases) &&
    Array.isArray(d.codeFiles) &&
    Array.isArray(d.records) &&
    Array.isArray(d.calendarEvents) &&
    Array.isArray(d.todos)
  )
}
