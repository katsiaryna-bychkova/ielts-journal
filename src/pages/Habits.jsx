import HabitList from '../components/HabitList'
import { DAILY_SCHOOL } from '../data/tasks'
import { todayKey } from '../lib/storage'

export default function Habits({ state, setState }) {
  const key = todayKey()
  const doneIds = state.dayLog[key]?.done ?? []

  const toggle = (task) => {
    setState((prev) => {
      const log = { ...prev.dayLog }
      const cur = new Set(log[key]?.done ?? [])
      let deltaXp = 0
      let deltaCoins = 0
      if (cur.has(task.id)) {
        cur.delete(task.id)
        deltaXp = -task.xp
        deltaCoins = -(task.coins ?? 0)
      } else {
        cur.add(task.id)
        deltaXp = task.xp
        deltaCoins = task.coins ?? 0
      }
      log[key] = { done: [...cur] }
      return {
        ...prev,
        dayLog: log,
        xp: Math.max(0, prev.xp + deltaXp),
        coins: Math.max(0, prev.coins + deltaCoins),
      }
    })
  }

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <h1 className="font-display text-3xl md:text-4xl">Habits</h1>
      <HabitList tasks={DAILY_SCHOOL} doneIds={doneIds} onToggle={toggle} />
    </div>
  )
}