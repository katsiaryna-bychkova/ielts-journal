import { IELTS_DAILY_TASKS, DAILY_SCHOOL } from '../data/tasks'
import { getTodayScheduleTasks } from '../data/schedule'

export function getDayIeltsTasks(date, customSchedule) {
  const wd = date.getDay()
  const key = date.toISOString().slice(0, 10)
  return [
    ...IELTS_DAILY_TASKS.filter((t) => !t.extra),
    ...IELTS_DAILY_TASKS.filter((t) => t.extra),
    ...getTodayScheduleTasks(wd, key, customSchedule),
  ]
}

export function getDayTasks(date, customSchedule) {
  return [...getDayIeltsTasks(date, customSchedule), ...DAILY_SCHOOL]
}

export function pctDone(tasks, doneIds) {
  if (tasks.length === 0) return 0
  const n = tasks.filter((t) => doneIds.includes(t.id)).length
  return Math.round((n / tasks.length) * 100)
}

export function dayStats(dayLog, date, customSchedule) {
  const key = date.toISOString().slice(0, 10)
  const done = dayLog[key]?.done ?? []
  const ielts = getDayIeltsTasks(date, customSchedule)
  const all = getDayTasks(date, customSchedule)
  return { ieltsPct: pctDone(ielts, done), dayPct: pctDone(all, done) }
}

export function countFullDaysThisMonth(dayLog, now = new Date(), customSchedule) {
  const y = now.getFullYear(), m = now.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  let count = 0
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d)
    const key = date.toISOString().slice(0, 10)
    const done = dayLog[key]?.done ?? []
    const all = getDayTasks(date, customSchedule)
    if (all.length > 0 && all.every((t) => done.includes(t.id))) count++
  }
  return count
}

export function countFullIeltsDaysThisMonth(dayLog, now = new Date(), customSchedule) {
  const y = now.getFullYear(), m = now.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  let count = 0
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d)
    const key = date.toISOString().slice(0, 10)
    const done = dayLog[key]?.done ?? []
    const ielts = getDayIeltsTasks(date, customSchedule)
    if (ielts.length > 0 && ielts.every((t) => done.includes(t.id))) count++
  }
  return count
}

export function minutesForTask(task, timeLog, dateKey) {
  const custom = timeLog?.[dateKey]?.[task.id]
  if (typeof custom === 'number' && custom >= 0) return custom
  return task.defaultMinutes ?? 0
}

export function dayMinutesDone(date, timeLog, dayLog, customSchedule) {
  const key = date.toISOString().slice(0, 10)
  const done = dayLog?.[key]?.done ?? []
  const tasks = getDayIeltsTasks(date, customSchedule)
  return tasks
    .filter((t) => done.includes(t.id))
    .reduce((sum, t) => sum + minutesForTask(t, timeLog, key), 0)
}

export function dayMinutesPlanned(date, timeLog, customSchedule) {
  const key = date.toISOString().slice(0, 10)
  const tasks = getDayIeltsTasks(date, customSchedule)
  return tasks.reduce((sum, t) => sum + minutesForTask(t, timeLog, key), 0)
}

export function weekMinutesDone(now, timeLog, dayLog, customSchedule) {
  const d = new Date(now)
  const day = d.getDay()
  const diff = day === 0 ? 6 : day - 1
  const monday = new Date(d)
  monday.setDate(d.getDate() - diff)
  let total = 0
  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday)
    cur.setDate(monday.getDate() + i)
    total += dayMinutesDone(cur, timeLog, dayLog, customSchedule)
  }
  return total
}

export function monthMinutesDone(now, timeLog, dayLog, customSchedule) {
  const y = now.getFullYear(), m = now.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  let total = 0
  for (let d = 1; d <= daysInMonth; d++) {
    total += dayMinutesDone(new Date(y, m, d), timeLog, dayLog, customSchedule)
  }
  return total
}

export function totalMinutesDone(timeLog, dayLog, customSchedule) {
  let total = 0
  const keys = new Set([...Object.keys(timeLog || {}), ...Object.keys(dayLog || {})])
  for (const key of keys) {
    const date = new Date(key + 'T00:00:00')
    total += dayMinutesDone(date, timeLog, dayLog, customSchedule)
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