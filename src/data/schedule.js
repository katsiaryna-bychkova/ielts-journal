// Ротация моков: 2 полных (L,R,W,S) + 1 раз L+S
export function getMockOfTheDay(weekday) {
  const rotations = [
    ['listening', 'reading', 'writing', 'speaking'], // Mon
    null,
    ['listening', 'speaking'],                       // Wed
    null,
    ['listening', 'reading', 'writing', 'speaking'], // Fri
    null,
    null,
  ]
  return rotations[weekday] ?? null
}

export const MOCK_LABELS = {
  listening: 'Listening mock + review',
  reading: 'Reading mock + review',
  writing: 'Writing mock + review',
  speaking: 'Speaking mock + review',
}

// Дефолтное время по частям мока (mock + разбор)
export const MOCK_MINUTES = {
  listening: 60, // 30 + 30
  reading: 90,   // 60 + 30
  writing: 90,   // 60 + 30
  speaking: 45,  // 15 + 30
}

// Допы по дням недели (грамматика, разборы секций, разбор райтинга 1/2)
export const EXTRA_BY_WEEKDAY = {
  1: 'grammar',
  2: 'reading-section-review',
  4: 'writing-task-1',
  5: 'listening-section-review',
  6: 'writing-task-2',
}

export const EXTRA_LABELS = {
  grammar: 'New grammar',
  'reading-section-review': 'Reading section review',
  'listening-section-review': 'Listening section review',
  'writing-task-1': 'Writing Task 1 review',
  'writing-task-2': 'Writing Task 2 review',
}

export const EXTRA_MINUTES = {
  grammar: 60,
  'reading-section-review': 60,
  'listening-section-review': 60,
  'writing-task-1': 60,
  'writing-task-2': 60,
}

export const LIFE_BY_WEEKDAY = {
  1: ['gym'],
  3: ['interviews'],
  4: ['gym'],
  5: ['admission'],
  6: ['interviews'],
  0: ['admission'],
}

// Возвращает задачи мока на день (каждая — отдельная с defaultMinutes)
export function getMockTasks(weekday, dateKey) {
  const parts = getMockOfTheDay(weekday)
  if (!parts) return []
  return parts.map((p) => ({
    id: `mock-${p}-${dateKey}`,
    title: MOCK_LABELS[p],
    xp: 40,
    kind: 'checkbox',
    defaultMinutes: MOCK_MINUTES[p],
    meta: { mockPart: p },
  }))
}

export function getExtraTask(weekday, dateKey) {
  const extra = EXTRA_BY_WEEKDAY[weekday]
  if (!extra) return null
  return {
    id: `extra-${extra}-${dateKey}`,
    title: `Extra: ${EXTRA_LABELS[extra] ?? extra}`,
    xp: 40,
    kind: 'checkbox',
    defaultMinutes: EXTRA_MINUTES[extra] ?? 60,
    meta: { extra },
  }
}