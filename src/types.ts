export type ComponentStatus =
  | 'neobjednáno'
  | 'objednáno'
  | 'mám'
  | 'zapojeno'
  | 'otestováno'
  | 'problém'

export interface Component {
  id: string
  name: string
  eshopUrl?: string
  datasheetUrl?: string
  status: ComponentStatus
  price: number
  quantity?: number
  note?: string
  createdAt: number
  updatedAt: number
}

export interface ComponentList {
  id: string
  name: string
  components: Component[]
  createdAt: number
  updatedAt: number
}

export interface CodeFile {
  id: string
  name: string
  language: 'python' | 'javascript' | 'other'
  content: string
  createdAt: number
  updatedAt: number
}

export interface Record {
  id: string
  title: string
  content: string
  date: number
  createdAt: number
  updatedAt: number
}

export type EventType = 'todo' | 'delivery' | 'milestone'

export interface CalendarEvent {
  id: string
  title: string
  date: number
  type: EventType
  description?: string
  createdAt: number
}

export interface TodoItem {
  id: string
  title: string
  dueDate?: number
  priority: 'low' | 'medium' | 'high'
  completed: boolean
  createdAt: number
  updatedAt: number
}

export interface AppData {
  componentLists: ComponentList[]
  activeListId: string | null
  codeFiles: CodeFile[]
  records: Record[]
  calendarEvents: CalendarEvent[]
  todos: TodoItem[]
}

export const emptyAppData: AppData = {
  componentLists: [],
  activeListId: null,
  codeFiles: [],
  records: [],
  calendarEvents: [],
  todos: [],
}
