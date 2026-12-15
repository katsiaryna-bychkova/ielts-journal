import { supabase } from './supabase'

const TABLE = 'user_state'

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
})

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser()
  if (error) return null
  return data?.user ?? null
}

export async function loadState() {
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
    // Пользователь новый — создаём пустое состояние
    const fresh = defaultState()
    await saveState(fresh)
    return fresh
  }

  return { ...defaultState(), ...data.state }
}

export async function saveState(state) {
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
    options: {
      emailRedirectTo: window.location.origin,
    },
  })
  return { error }
}

export async function signOut() {
  await supabase.auth.signOut()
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