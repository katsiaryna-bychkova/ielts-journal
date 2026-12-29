import { useState } from 'react'
import { todayKey } from '../lib/storage'
import { localDateKey } from '../lib/date'

export default function Habits({ state, setState }) {
  const [newHabit, setNewHabit] = useState('')

  const habits = state.habits ?? []
  const habitLog = state.habitLog ?? {}

  // Последние 7 дней (включая сегодня)
  const days = []
  const today = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    days.push({ key: localDateKey(d), label: d.toLocaleDateString('en-US', { weekday: 'short' }) })
  }

  const toggleHabit = (habitId, dateKey) => {
    setState((prev) => {
      const log = { ...(prev.habitLog ?? {}) }
      const row = { ...(log[habitId] ?? {}) }
      const was = !!row[dateKey]
      if (was) delete row[dateKey]
      else row[dateKey] = true
      log[habitId] = row

      // Проверяем «3 подряд» (последние 3 дня, включая dateKey)
      let coins = prev.coins
      const rewards = { ...(prev.habitRewardsClaimed ?? {}) }
      const d = new Date(dateKey + 'T00:00:00')
      const last3 = []
      for (let i = 0; i < 3; i++) {
        const c = new Date(d)
        c.setDate(d.getDate() - i)
        last3.push(localDateKey(c))
      }
      const all3 = last3.every((k) => row[k])
      if (all3 && rewards[habitId] !== dateKey) {
        coins += 3
        rewards[habitId] = dateKey
      }

      return { ...prev, habitLog: log, coins, habitRewardsClaimed: rewards }
    })
  }

  const addHabit = () => {
    const title = newHabit.trim()
    if (!title) return
    setState((prev) => ({
      ...prev,
      habits: [...(prev.habits ?? []), { id: crypto.randomUUID(), title }],
    }))
    setNewHabit('')
  }

  const removeHabit = (id) => {
    setState((prev) => ({
      ...prev,
      habits: (prev.habits ?? []).filter((h) => h.id !== id),
    }))
  }

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <h1 className="font-display text-3xl md:text-4xl">Habits</h1>

      <div className="card">
        <div className="flex gap-2 mb-4">
          <input
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addHabit()}
            placeholder="new habit…"
            className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white text-sm"
          />
          <button className="btn text-xs" onClick={addHabit}>Add</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="text-left py-2 pr-2 font-medium text-ink/60">Habit</th>
                {days.map((d) => (
                  <th key={d.key} className="text-center px-1 py-2 text-xs text-ink/50 font-normal">
                    {d.label}
                  </th>
                ))}
                <th></th>
              </tr>
            </thead>
            <tbody>
              {habits.map((h) => (
                <tr key={h.id} className="border-t border-black/5">
                  <td className="py-2 pr-2">{h.title}</td>
                  {days.map((d) => {
                    const checked = !!habitLog[h.id]?.[d.key]
                    return (
                      <td key={d.key} className="text-center px-1 py-2">
                        <button
                          onClick={() => toggleHabit(h.id, d.key)}
                          className={`w-6 h-6 rounded-md border transition ${
                            checked ? 'bg-moss border-moss text-white' : 'border-ink/20 hover:bg-sage/40'
                          }`}
                        >
                          {checked ? '✓' : ''}
                        </button>
                      </td>
                    )
                  })}
                  <td className="text-right">
                    <button onClick={() => removeHabit(h.id)} className="text-ink/40 hover:text-red-500 text-xs">×</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-ink/50 mt-3">
          Три дня подряд по одной привычке — +3 🪙.
        </p>
      </div>
    </div>
  )
}