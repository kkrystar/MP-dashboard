export type ComponentStatus = 'objednáno' | 'mám' | 'zapojeno' | 'otestováno' | 'problém'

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

export interface Purchase {
  id: string
  name: string
  amount: number
  date: number
  receiptImage?: string
  createdAt: number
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
  components: Component[]
  purchases: Purchase[]
  codeFiles: CodeFile[]
  records: Record[]
  calendarEvents: CalendarEvent[]
  todos: TodoItem[]
}

export const emptyAppData: AppData = {
  components: [],
  purchases: [],
  codeFiles: [],
  records: [],
  calendarEvents: [],
  todos: [],
}
