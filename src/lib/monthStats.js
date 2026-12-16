import { IELTS_DAILY_TASKS, DAILY_SCHOOL } from '../data/tasks'
import { getMockTasks, getExtraTask } from '../data/schedule'

export function getDayIeltsTasks(date) {
  const wd = date.getDay()
  const key = date.toISOString().slice(0, 10)
  return [
    ...IELTS_DAILY_TASKS.filter((t) => !t.extra),
    ...IELTS_DAILY_TASKS.filter((t) => t.extra),
    ...getMockTasks(wd, key),
    ...[getExtraTask(wd, key)].filter(Boolean),
  ]
}

export function getDayTasks(date) {
  return [...getDayIeltsTasks(date), ...DAILY_SCHOOL]
}

export function pctDone(tasks, doneIds) {
  if (tasks.length === 0) return 0
  const n = tasks.filter((t) => doneIds.includes(t.id)).length
  return Math.round((n / tasks.length) * 100)
}

export function dayStats(dayLog, date) {
  const key = date.toISOString().slice(0, 10)
  const done = dayLog[key]?.done ?? []
  const ielts = getDayIeltsTasks(date)
  const all = getDayTasks(date)
  return {
    ieltsPct: pctDone(ielts, done),
    dayPct: pctDone(all, done),
  }
}

export function countFullDaysThisMonth(dayLog, now = new Date()) {
  const y = now.getFullYear(), m = now.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  let count = 0
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d)
    const key = date.toISOString().slice(0, 10)
    const done = dayLog[key]?.done ?? []
    const all = getDayTasks(date)
    if (all.length > 0 && all.every((t) => done.includes(t.id))) count++
  }
  return count
}

export function countFullIeltsDaysThisMonth(dayLog, now = new Date()) {
  const y = now.getFullYear(), m = now.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  let count = 0
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d)
    const key = date.toISOString().slice(0, 10)
    const done = dayLog[key]?.done ?? []
    const ielts = getDayIeltsTasks(date)
    if (ielts.length > 0 && ielts.every((t) => done.includes(t.id))) count++
  }
  return count
}

// --- ВРЕМЯ НА IELTS ---
// timeLog: { [dateKey]: { [taskId]: minutes } }
export function minutesForTask(task, timeLog, dateKey) {
  const custom = timeLog?.[dateKey]?.[task.id]
  if (typeof custom === 'number' && custom >= 0) return custom
  return task.defaultMinutes ?? 0
}

export function dayMinutes(date, timeLog) {
  const key = date.toISOString().slice(0, 10)
  const tasks = getDayIeltsTasks(date)
  return tasks.reduce((sum, t) => sum + minutesForTask(t, timeLog, key), 0)
}

export function weekMinutes(now, timeLog) {
  const d = new Date(now)
  const day = d.getDay()
  const diff = day === 0 ? 6 : day - 1
  const monday = new Date(d)
  monday.setDate(d.getDate() - diff)
  let total = 0
  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday)
    cur.setDate(monday.getDate() + i)
    total += dayMinutes(cur, timeLog)
  }
  return total
}

export function monthMinutes(now, timeLog) {
  const y = now.getFullYear(), m = now.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  let total = 0
  for (let d = 1; d <= daysInMonth; d++) {
    total += dayMinutes(new Date(y, m, d), timeLog)
  }
  return total
}

export function totalMinutes(timeLog) {
  let total = 0
  for (const dateKey of Object.keys(timeLog || {})) {
    for (const minutes of Object.values(timeLog[dateKey])) {
      total += minutes || 0
    }
  }
  return total
}

export function fmtDuration(min) {
  if (!min) return '0 min'
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} h`
  return `${h} h ${m} min`
}