import { IELTS_DAILY_TASKS, DAILY_SCHOOL } from '../data/tasks'
import { getTodayScheduleTasks, getTodayExtraEnglishTasks } from '../data/schedule'
import { localDateKey } from './date'

export const HOMEWORK_TASK_ID = 'english-homework'

export function getHomeworkTask(dateKey, state) {
  if (!state?.homework?.[dateKey]) return null
  return {
    id: HOMEWORK_TASK_ID,
    title: 'Homework from English tutor',
    xp: 30,
    coins: 5,
    kind: 'checkbox',
    defaultMinutes: 0,
  }
}

// --- Английские задачи дня (для IELTS scale → 8.0 и Time on IELTS) ---
export function getDayEnglishTasks(date, customSchedule, state) {
  const wd = date.getDay()
  const key = localDateKey(date)
  const homeworkTask = getHomeworkTask(key, state)
  return [
    ...IELTS_DAILY_TASKS.filter((t) => !t.extra),
    ...IELTS_DAILY_TASKS.filter((t) => t.extra),
    ...getTodayScheduleTasks(wd, key, customSchedule),
    ...getTodayExtraEnglishTasks(key, state),
    ...(homeworkTask ? [homeworkTask] : []),
  ]
}

// --- Все задачи дня (для Day productivity и dayPct) ---
export function getDayTasks(date, customSchedule, state) {
  return [...getDayEnglishTasks(date, customSchedule, state), ...DAILY_SCHOOL]
}

// Обратная совместимость
export function getDayIeltsTasks(date, customSchedule, state) {
  return getDayEnglishTasks(date, customSchedule, state)
}

// --- Снапшоты: стабильный расчёт для прошлых дат ---
export function getDayEnglishTasksSnapshot(dateKey, state) {
  const snap = state.dayLog?.[dateKey]?.tasks
  let list

  if (Array.isArray(snap) && snap.length > 0) {
    list = [...snap]
  } else {
    const [y, m, d] = dateKey.split('-').map(Number)
    list = getDayEnglishTasks(new Date(y, m - 1, d), state.schedule, state)
  }

  const homeworkTask = getHomeworkTask(dateKey, state)
  if (homeworkTask) {
    const idx = list.findIndex((t) => t.id === homeworkTask.id)
    if (idx >= 0) list[idx] = { ...list[idx], ...homeworkTask }
    else list.push(homeworkTask)
  } else {
    list = list.filter((t) => t.id !== HOMEWORK_TASK_ID)
  }

  return list
}

export function getDayTasksSnapshot(dateKey, state) {
  return [...getDayEnglishTasksSnapshot(dateKey, state), ...DAILY_SCHOOL]
}

export function pctDone(tasks, doneIds) {
  if (tasks.length === 0) return 0
  const n = tasks.filter((t) => doneIds.includes(t.id)).length
  return Math.round((n / tasks.length) * 100)
}

export function dayStats(dayLog, date, customSchedule, state) {
  const key = localDateKey(date)
  const done = dayLog[key]?.done ?? []
  const english = getDayEnglishTasksSnapshot(key, state)
  const all = getDayTasksSnapshot(key, state)
  return { ieltsPct: pctDone(english, done), dayPct: pctDone(all, done) }
}

export function countFullDaysThisMonth(dayLog, now = new Date(), customSchedule, state) {
  const y = now.getFullYear(), m = now.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  let count = 0
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d)
    const key = localDateKey(date)
    const done = dayLog[key]?.done ?? []
    const all = getDayTasksSnapshot(key, state)
    if (all.length > 0 && all.every((t) => done.includes(t.id))) count++
  }
  return count
}

export function countFullIeltsDaysThisMonth(dayLog, now = new Date(), customSchedule, state) {
  const y = now.getFullYear(), m = now.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  let count = 0
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d)
    const key = localDateKey(date)
    const done = dayLog[key]?.done ?? []
    const english = getDayEnglishTasksSnapshot(key, state)
    if (english.length > 0 && english.every((t) => done.includes(t.id))) count++
  }
  return count
}

export function minutesForTask(task, timeLog, dateKey) {
  const custom = timeLog?.[dateKey]?.[task.id]
  if (typeof custom === 'number' && custom >= 0) return custom
  return task.defaultMinutes ?? task.minutes ?? 0
}

// Старые данные без снапшота: считаем всё, что записано в timeLog за день
function dayMinutesDoneLegacy(dateKey, timeLog) {
  const day = timeLog?.[dateKey] ?? {}
  return Object.values(day).reduce((s, v) => s + (typeof v === 'number' ? v : 0), 0)
}

export function dayMinutesDone(date, timeLog, dayLog, customSchedule, state) {
  const key = localDateKey(date)
  const snap = state.dayLog?.[key]?.tasks
  if (!Array.isArray(snap) || snap.length === 0) {
    return dayMinutesDoneLegacy(key, timeLog)
  }
  const done = dayLog?.[key]?.done ?? []
  return getDayEnglishTasksSnapshot(key, state)
    .filter((t) => done.includes(t.id))
    .reduce((sum, t) => sum + minutesForTask(t, timeLog, key), 0)
}

export function dayMinutesPlanned(date, timeLog, customSchedule, state) {
  const key = localDateKey(date)
  return getDayEnglishTasksSnapshot(key, state)
    .reduce((sum, t) => sum + minutesForTask(t, timeLog, key), 0)
}

export function weekMinutesDone(now, timeLog, dayLog, customSchedule, state) {
  const d = new Date(now)
  const day = d.getDay()
  const diff = day === 0 ? 6 : day - 1
  const monday = new Date(d)
  monday.setDate(d.getDate() - diff)
  let total = 0
  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday)
    cur.setDate(monday.getDate() + i)
    total += dayMinutesDone(cur, timeLog, dayLog, customSchedule, state)
  }
  return total
}

export function monthMinutesDone(now, timeLog, dayLog, customSchedule, state) {
  const y = now.getFullYear(), m = now.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  let total = 0
  for (let d = 1; d <= daysInMonth; d++) {
    total += dayMinutesDone(new Date(y, m, d), timeLog, dayLog, customSchedule, state)
  }
  return total
}

export function totalMinutesDone(timeLog, dayLog, customSchedule, state) {
  let total = 0
  const keys = new Set([...Object.keys(timeLog || {}), ...Object.keys(dayLog || {})])
  for (const key of keys) {
    const [y, m, d] = key.split('-').map(Number)
    const date = new Date(y, m - 1, d)
    total += dayMinutesDone(date, timeLog, dayLog, customSchedule, state)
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