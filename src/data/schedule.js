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
}

export const EXTRA_MINUTES = {
  grammar: 60,
  'reading-section-review': 60,
  'listening-section-review': 60,
  'writing-task-1': 60,
  'writing-task-2': 60,
}

export const MAX_COUNT = {
  'extra-grammar': 2,
}

export const DEFAULT_SCHEDULE = {
  1: [
    { id: 'mock-listening', title: MOCK_LABELS.listening, defaultMinutes: MOCK_MINUTES.listening },
    { id: 'mock-reading', title: MOCK_LABELS.reading, defaultMinutes: MOCK_MINUTES.reading },
    { id: 'mock-writing', title: MOCK_LABELS.writing, defaultMinutes: MOCK_MINUTES.writing },
    { id: 'mock-speaking', title: MOCK_LABELS.speaking, defaultMinutes: MOCK_MINUTES.speaking },
    { id: 'extra-grammar', title: `Extra: ${EXTRA_LABELS.grammar}`, defaultMinutes: EXTRA_MINUTES.grammar },
  ],
  2: [
    { id: 'extra-reading-section-review', title: `Extra: ${EXTRA_LABELS['reading-section-review']}`, defaultMinutes: EXTRA_MINUTES['reading-section-review'] },
  ],
  3: [
    { id: 'mock-listening', title: MOCK_LABELS.listening, defaultMinutes: MOCK_MINUTES.listening },
    { id: 'mock-speaking', title: MOCK_LABELS.speaking, defaultMinutes: MOCK_MINUTES.speaking },
  ],
  4: [],
  5: [
    { id: 'mock-listening', title: MOCK_LABELS.listening, defaultMinutes: MOCK_MINUTES.listening },
    { id: 'mock-reading', title: MOCK_LABELS.reading, defaultMinutes: MOCK_MINUTES.reading },
    { id: 'mock-writing', title: MOCK_LABELS.writing, defaultMinutes: MOCK_MINUTES.writing },
    { id: 'mock-speaking', title: MOCK_LABELS.speaking, defaultMinutes: MOCK_MINUTES.speaking },
    { id: 'extra-writing-task-1', title: `Extra: ${EXTRA_LABELS['writing-task-1']}`, defaultMinutes: EXTRA_MINUTES['writing-task-1'] },
  ],
  6: [
    { id: 'extra-listening-section-review', title: `Extra: ${EXTRA_LABELS['listening-section-review']}`, defaultMinutes: EXTRA_MINUTES['listening-section-review'] },
    { id: 'extra-writing-task-2', title: `Extra: ${EXTRA_LABELS['writing-task-2']}`, defaultMinutes: EXTRA_MINUTES['writing-task-2'] },
    { id: 'extra-grammar', title: `Extra: ${EXTRA_LABELS.grammar}`, defaultMinutes: EXTRA_MINUTES.grammar },
  ],
  0: [],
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
  const sched = customSchedule ?? DEFAULT_SCHEDULE
  const list = sched?.[weekday] ?? []
  return list.map((item, idx) => ({
    ...item,
    id: `${item.uid ?? item.id}-${idx}-${dateKey}`,
    xp: 40,
    kind: 'checkbox',
  }))
}