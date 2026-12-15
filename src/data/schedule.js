export function getMockOfTheDay(weekday) {
  const rotations = [
    { full: ['listening', 'reading', 'writing', 'speaking'] },
    null,
    { full: ['listening', 'speaking'] },
    null,
    { full: ['listening', 'reading', 'writing', 'speaking'] },
    null,
    null,
  ]
  return rotations[weekday]?.full ?? null
}

export const EXTRA_BY_WEEKDAY = {
  1: 'grammar',
  2: 'writing-task-1',
  4: 'writing-task-2',
  5: 'writing-review',
  6: 'listening-review',
}

export const EXTRA_LABELS = {
  grammar: 'New grammar',
  'writing-task-1': 'New essay type: Writing Task 1',
  'writing-task-2': 'New essay type: Writing Task 2',
  'writing-review': 'Writing review',
  'listening-review': 'Listening review',
}

export const LIFE_BY_WEEKDAY = {
  1: ['gym'],
  3: ['interviews'],
  4: ['gym'],
  5: ['admission'],
  6: ['interviews'],
  0: ['admission'],
}

export function getMockTask(weekday, dateKey) {
  const mock = getMockOfTheDay(weekday)
  if (!mock) return null
  return {
    id: `mock-${dateKey}`,
    title: `Mock: ${mock.join(' + ')}`,
    xp: 40,
    kind: 'checkbox',
    meta: { mockParts: mock },
  }
}

export function getExtraTask(weekday, dateKey) {
  const extra = EXTRA_BY_WEEKDAY[weekday]
  if (!extra) return null
  return {
    id: `extra-${dateKey}`,
    title: `Extra: ${EXTRA_LABELS[extra] ?? extra}`,
    xp: 40,
    kind: 'checkbox',
    meta: { extra },
  }
}