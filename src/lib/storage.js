import { supabase } from './supabase'
import { DEFAULT_HABITS, IELTS_DAILY_TASKS } from '../data/tasks'

const TABLE = 'user_state'
const LOCAL_KEY = 'ielts-journal-local'
const IS_LOCAL = typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')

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
  rewardClaims: {},
  timeLog: {},
  habits: DEFAULT_HABITS,
  habitLog: {},
  habitRewardsClaimed: {},
  schedule: null,
  extraEnglishToday: {},
  englishClass: {},
  careerLog: {},
  admissionLog: {},
  careerTasks: [],
  careerNotes: [],
  admissionTasks: [],
  careerGoals: [],
  admissionGoals: [],
  careerOverallPct: 0,
  admissionOverallPct: 0,
  careerGoalsInitialized: false,
  admissionGoalsInitialized: false,
  careerGoalTitle: '',
  admissionGoalTitle: '',
  basicAutoMarked: {},
  tasks: [],
  recurring: [],
  remindersFired: {},
  taskDoneReward: {},
  dailySchoolReward: {},
  levelRewarded: 1,
})

export function normalizeLogs(log) {
  if (!log) return {}
  const out = {}
  for (const [dateKey, val] of Object.entries(log)) {
    if (!val) continue
    if (Array.isArray(val.entries)) out[dateKey] = val
    else if (val.text || val.minutes) {
      out[dateKey] = {
        entries: [{ id: crypto.randomUUID(), title: val.text || '', minutes: val.minutes || 0, details: '' }],
      }
    }
  }
  return out
}

function normalizePurchases(purchases) {
  if (!Array.isArray(purchases)) return []
  return purchases.map((p) => ({
    ...p,
    details: p.details ?? '',
  }))
}

export async function getCurrentUser() {
  if (IS_LOCAL) return { id: 'local', email: 'local@localhost' }
  const { data, error } = await supabase.auth.getUser()
  if (error) return null
  return data?.user ?? null
}

export async function loadState() {
  if (IS_LOCAL) {
    try {
      const raw = localStorage.getItem(LOCAL_KEY)
      if (!raw) {
        const fresh = defaultState()
        localStorage.setItem(LOCAL_KEY, JSON.stringify(fresh))
        return fresh
      }
      const merged = { ...defaultState(), ...JSON.parse(raw) }
      merged.careerLog = normalizeLogs(merged.careerLog)
      merged.admissionLog = normalizeLogs(merged.admissionLog)
      merged.purchases = normalizePurchases(merged.purchases)
      return merged
    } catch {
      return defaultState()
    }
  }

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData?.user) return null

  const { data, error } = await supabase
    .from(TABLE)
    .select('state')
    .eq('user_id', userData.user.id)
    .maybeSingle()

  if (error) {
    console.error('loadState error:', error)
    return null
  }

  if (!data) {
    const fresh = defaultState()
    await saveState(fresh)
    return fresh
  }

  const merged = { ...defaultState(), ...data.state }
  merged.careerLog = normalizeLogs(merged.careerLog)
  merged.admissionLog = normalizeLogs(merged.admissionLog)
  merged.purchases = normalizePurchases(merged.purchases)
  return merged
}

export async function saveState(state) {
  if (IS_LOCAL) {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(state))
    } catch {}
    return
  }

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData?.user) return

  const { error } = await supabase
    .from(TABLE)
    .upsert({
      user_id: userData.user.id,
      state,
      updated_at: new Date().toISOString(),
    })

  if (error) console.error('saveState error:', error)
}

export async function signInWithEmail(email) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin },
  })
  return { error }
}

export async function signOut() {
  if (IS_LOCAL) return
  await supabase.auth.signOut()
}

export function todayKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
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

export function syncIeltsBasic(doneSet, toggledTask, autoMarkedBefore = []) {
  const basicIds = IELTS_DAILY_TASKS.filter((t) => !t.extra).map((t) => t.id)
  const basicMarker = 'school-ielts-basic'
  let autoMarked = [...autoMarkedBefore]

  if (toggledTask.id === basicMarker) {
    if (doneSet.has(basicMarker)) {
      const newlyAuto = basicIds.filter((id) => !doneSet.has(id))
      newlyAuto.forEach((id) => doneSet.add(id))
      autoMarked = [...new Set([...autoMarked, ...newlyAuto])]
    } else {
      autoMarked.forEach((id) => doneSet.delete(id))
      autoMarked = []
    }
    return { doneSet, autoMarked }
  }

  if (basicIds.includes(toggledTask.id)) {
    autoMarked = autoMarked.filter((id) => id !== toggledTask.id)
    const allDone = basicIds.every((id) => doneSet.has(id))
    if (allDone) doneSet.add(basicMarker)
    else doneSet.delete(basicMarker)
  }

  return { doneSet, autoMarked }
}

const COLORS = [
  '#c99a3c', '#6b8e6b', '#b56576', '#5c7ea6', '#a67c52', '#8e6c8a',
  '#7a9e7e', '#c47d5a', '#5f8a8b', '#9b6b9e', '#8a9a5b', '#b07a5a',
  '#4f6d7a', '#a35d6a', '#6a7b4f', '#7e5a7a',
]

const colorMap = new Map()
const usedColors = new Set()
let colorCounter = 0

export function colorForId(id) {
  if (colorMap.has(id)) return colorMap.get(id)
  // ищем свободный цвет
  for (let i = 0; i < COLORS.length; i++) {
    const c = COLORS[(colorCounter + i) % COLORS.length]
    if (!usedColors.has(c)) {
      colorCounter = (colorCounter + i + 1) % COLORS.length
      usedColors.add(c)
      colorMap.set(id, c)
      return c
    }
  }
  // если все заняты — просто следующий по кругу
  const c = COLORS[colorCounter % COLORS.length]
  colorCounter++
  colorMap.set(id, c)
  return c
}