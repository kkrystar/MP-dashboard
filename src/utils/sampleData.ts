import type { AppData, Component, ComponentList, TodoItem, CalendarEvent } from '../types'

const now = Date.now()
const day = 24 * 60 * 60 * 1000

export function getSampleData(): AppData {
  const components: Component[] = [
    {
      id: 'comp-1',
      name: 'Raspberry Pi 4',
      eshopUrl: 'https://example.com/rpi4',
      datasheetUrl: 'https://example.com/rpi4-datasheet',
      status: 'mám',
      price: 1200,
      quantity: 1,
      note: 'Hlavní řídící jednotka',
      createdAt: now - 5 * day,
      updatedAt: now - 2 * day,
    },
    {
      id: 'comp-2',
      name: 'BME280 sensor',
      eshopUrl: 'https://example.com/bme280',
      datasheetUrl: 'https://example.com/bme280-datasheet',
      status: 'zapojeno',
      price: 150,
      quantity: 1,
      note: 'Měření teploty, vlhkosti a tlaku',
      createdAt: now - 4 * day,
      updatedAt: now - 1 * day,
    },
    {
      id: 'comp-3',
      name: 'SSD 256GB',
      eshopUrl: 'https://example.com/ssd',
      status: 'objednáno',
      price: 800,
      quantity: 1,
      createdAt: now - 1 * day,
      updatedAt: now - 1 * day,
    },
  ]

  const list: ComponentList = {
    id: 'list-1',
    name: 'Hlavní varianta',
    components,
    createdAt: now - 5 * day,
    updatedAt: now - 1 * day,
  }

  const todos: TodoItem[] = [
    {
      id: 'todo-1',
      title: 'Naprogramovat čtení dat ze senzoru',
      dueDate: now + 3 * day,
      priority: 'high',
      completed: false,
      createdAt: now - 3 * day,
      updatedAt: now - 3 * day,
    },
    {
      id: 'todo-2',
      title: 'Napsat dokumentaci k hardwaru',
      dueDate: now + 7 * day,
      priority: 'medium',
      completed: false,
      createdAt: now - 2 * day,
      updatedAt: now - 2 * day,
    },
    {
      id: 'todo-3',
      title: 'Otestovat napájení',
      priority: 'low',
      completed: true,
      createdAt: now - 5 * day,
      updatedAt: now - 1 * day,
    },
  ]

  const calendarEvents: CalendarEvent[] = [
    {
      id: 'event-1',
      title: 'Odevzdání dokumentace',
      date: now + 14 * day,
      type: 'milestone',
      description: 'Finální verze dokumentace projektu',
      createdAt: now - 1 * day,
    },
    {
      id: 'event-2',
      title: 'Přijde zásilka SSD',
      date: now + 2 * day,
      type: 'delivery',
      createdAt: now - 1 * day,
    },
    {
      id: 'event-3',
      title: 'Prezentace projektu',
      date: now + 21 * day,
      type: 'milestone',
      createdAt: now - 1 * day,
    },
  ]

  return {
    componentLists: [list],
    activeListId: list.id,
    codeFiles: [
      {
        id: 'code-1',
        name: 'main.py',
        language: 'python',
        content: '# Hlavní program\nprint("Hello from MP Dashboard!")\n',
        createdAt: now - 2 * day,
        updatedAt: now - 2 * day,
      },
    ],
    records: [
      {
        id: 'rec-1',
        title: 'První test senzoru',
        content: 'Dnes jsem úspěšně otestoval BME280 senzor. Hodnoty se zdají být správné.',
        date: now - 2 * day,
        createdAt: now - 2 * day,
        updatedAt: now - 2 * day,
      },
    ],
    calendarEvents,
    todos,
  }
}
