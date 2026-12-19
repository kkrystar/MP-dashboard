import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { AppData } from '../types'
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
  return data ?? { ...emptyAppData }
}

export async function saveAppData(data: AppData): Promise<void> {
  const db = await getDB()
  await db.put('data', data, DATA_KEY)
}

export async function clearAppData(): Promise<void> {
  const db = await getDB()
  await db.delete('data', DATA_KEY)
}
