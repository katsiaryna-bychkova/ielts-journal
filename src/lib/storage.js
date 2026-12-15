const KEY = 'ielts-journal-v2'

export const defaultState = () => ({
  xp: 0,
  coins: 0,
  streak: 0,
  lastActiveDate: null,

  currentBand: 5.0,
  stageMinutes: 0,
  stageTargetMinutes: 60 * 60,
  themeIndex: 0,

  collocations: [],
  koreanWords: [],

  dayLog: {},
  links: {},
  purchases: [],

  // { 'YYYY-MM-DD': { dayFull: true, ieltsFull: true, ieltsBasic: true } }
  rewardClaims: {},
})

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    return { ...defaultState(), ...JSON.parse(raw) }
  } catch {
    return defaultState()
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function todayKey(d = new Date()) {
  return d.toISOString().slice(0, 10)
}

export function addCollocation(state) {
  return {
    ...state,
    collocations: [
      ...state.collocations,
      { id: crypto.randomUUID(), note: '', learnedAt: new Date().toISOString(), lastReviewedAt: null },
    ],
  }
}

export function markCollocationReviewed(state, id) {
  return {
    ...state,
    collocations: state.collocations.map((c) =>
      c.id === id ? { ...c, lastReviewedAt: new Date().toISOString() } : c
    ),
  }
}

export function setTaskLink(state, dateKey, taskId, patch) {
  const day = state.links[dateKey] ?? {}
  return {
    ...state,
    links: {
      ...state.links,
      [dateKey]: {
        ...day,
        [taskId]: { ...(day[taskId] ?? {}), ...patch },
      },
    },
  }
}