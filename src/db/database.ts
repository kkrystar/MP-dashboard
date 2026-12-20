import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { AppData, Component, ComponentList } from '../types'
import { emptyAppData } from '../types'

interface MPDashboardDB extends DBSchema {
  data: {
    key: string
    value: AppData
  }
}

const DB_NAME = 'mp-dashboard'
const DB_VERSION = 1
const DATA_KEY = 'app-data'

let dbPromise: Promise<IDBPDatabase<MPDashboardDB>> | null = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<MPDashboardDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        db.createObjectStore('data')
      },
    })
  }
  return dbPromise
}

export async function getAppData(): Promise<AppData> {
  const db = await getDB()
  const data = await db.get('data', DATA_KEY)
  if (!data) return { ...emptyAppData }

  const legacy = data as AppData & { components?: Component[] }
  if (!Array.isArray(legacy.componentLists) && Array.isArray(legacy.components)) {
    const now = Date.now()
    const list: ComponentList = {
      id: crypto.randomUUID(),
      name: 'Hlavní',
      components: legacy.components,
      createdAt: now,
      updatedAt: now,
    }
    const migrated: AppData = {
      componentLists: [list],
      activeListId: list.id,
      codeFiles: legacy.codeFiles ?? [],
      records: legacy.records ?? [],
      calendarEvents: legacy.calendarEvents ?? [],
      todos: legacy.todos ?? [],
    }
    await saveAppData(migrated)
    return migrated
  }

  return data
}

export async function saveAppData(data: AppData): Promise<void> {
  const db = await getDB()
  await db.put('data', data, DATA_KEY)
}

export async function clearAppData(): Promise<void> {
  const db = await getDB()
  await db.delete('data', DATA_KEY)
}
