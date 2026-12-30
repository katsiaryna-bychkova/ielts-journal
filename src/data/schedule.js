export const MOCK_LABELS = {
  listening: 'Listening mock + review',
  reading: 'Reading mock + review',
  writing: 'Writing mock + review',
  speaking: 'Speaking mock + review',
}

export const MOCK_MINUTES = {
  listening: 60,
  reading: 90,
  writing: 90,
  speaking: 45,
}

export const EXTRA_LABELS = {
  grammar: 'New grammar',
  'reading-section-review': 'Reading section review',
  'listening-section-review': 'Listening section review',
  'writing-task-1': 'Writing Task 1 review',
  'writing-task-2': 'Writing Task 2 review',
  shadowing: 'Shadowing (accent & speed)',
}

export const EXTRA_MINUTES = {
  grammar: 60,
  'reading-section-review': 60,
  'listening-section-review': 60,
  'writing-task-1': 60,
  'writing-task-2': 60,
  shadowing: 30,
}

// Доп. английские задания (добавляются на вкладке IELTS, попадают в Scheduled for today)
export const EXTRA_ENGLISH_TASKS = [
  { id: 'en-than-then', title: 'Sort out when to use than vs then', minutes: 30 },
  { id: 'en-numbers-spelling', title: 'Practise numbers and letters (names, phone numbers, time, price, streets, cities, locations)', minutes: 30 },
  { id: 'en-es-s', title: 'When to add -es / -s after a verb or noun', minutes: 30 },
  { id: 'en-days-months', title: 'Days of the week and months', minutes: 30 },
  { id: 'en-dictation-mistakes', title: 'Dictation on words I made mistakes in', minutes: 30 },
  { id: 'en-shadowing-30', title: 'Shadowing — accent & speaking speed', minutes: 30 },
]

export const MAX_COUNT = {
  'mock-listening': 2,
  'mock-reading': 2,
  'mock-writing': 2,
  'mock-speaking': 2,
  'extra-grammar': 2,
  'extra-reading-section-review': 1,
  'extra-listening-section-review': 1,
  'extra-writing-task-1': 1,
  'extra-writing-task-2': 1,
  'extra-shadowing': 2,
}

export const DEFAULT_SCHEDULE = {
  1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 0: [],
}

export const LIFE_BY_WEEKDAY = {
  1: ['gym'],
  3: ['interviews'],
  4: ['gym'],
  5: ['admission'],
  6: ['interviews'],
  0: ['admission'],
}

export function getTodayScheduleTasks(weekday, dateKey, customSchedule) {
  if (!customSchedule) return []
  const list = customSchedule?.[weekday] ?? []
  return list.map((item, idx) => ({
    ...item,
    id: `${item.uid ?? item.id}-${idx}-${dateKey}`,
    xp: 40,
    kind: 'checkbox',
    defaultMinutes: item.defaultMinutes ?? 0,
  }))
}

// Доп. английские задания на сегодня
export function getTodayExtraEnglishTasks(dateKey, state) {
  const list = state?.extraEnglishToday?.[dateKey] ?? []
  return list.map((item) => ({
    ...item,
    id: item.id,
    xp: 30,
    coins: 5,
    kind: 'checkbox',
    defaultMinutes: item.minutes ?? item.defaultMinutes ?? 30,
  }))
}