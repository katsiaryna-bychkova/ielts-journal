import { IELTS_DAILY_TASKS, DAILY_SCHOOL } from '../data/tasks'
import { getMockTask, getExtraTask } from '../data/schedule'

export function getDayTasks(date) {
  const weekday = date.getDay()
  const dateKey = date.toISOString().slice(0, 10)
  const dyn = [getMockTask(weekday, dateKey), getExtraTask(weekday, dateKey)].filter(Boolean)
  return [
    ...IELTS_DAILY_TASKS.filter((t) => !t.extra),
    ...IELTS_DAILY_TASKS.filter((t) => t.extra),
    ...dyn,
    ...DAILY_SCHOOL,
  ]
}

export function getDayIeltsTasks(date) {
  const weekday = date.getDay()
  const dateKey = date.toISOString().slice(0, 10)
  const dyn = [getMockTask(weekday, dateKey), getExtraTask(weekday, dateKey)].filter(Boolean)
  return [
    ...IELTS_DAILY_TASKS.filter((t) => !t.extra),
    ...IELTS_DAILY_TASKS.filter((t) => t.extra),
    ...dyn,
  ]
}

export function countFullDaysThisMonth(dayLog, now = new Date()) {
  const year = now.getFullYear()
  const month = now.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  let count = 0

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d)
    const key = date.toISOString().slice(0, 10)
    const done = dayLog[key]?.done ?? []
    const tasks = getDayTasks(date)
    if (tasks.length > 0 && tasks.every((t) => done.includes(t.id))) {
      count++
    }
  }
  return count
}

export function countFullIeltsDaysThisMonth(dayLog, now = new Date()) {
  const year = now.getFullYear()
  const month = now.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  let count = 0

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d)
    const key = date.toISOString().slice(0, 10)
    const done = dayLog[key]?.done ?? []
    const tasks = getDayIeltsTasks(date)
    if (tasks.length > 0 && tasks.every((t) => done.includes(t.id))) {
      count++
    }
  }
  return count
}