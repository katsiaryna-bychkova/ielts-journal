import { useMemo, useState } from 'react'
import { localDateKey } from '../lib/date'

const WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function mondayOf(d) {
  const x = new Date(d)
  const day = x.getDay()
  const diff = day === 0 ? 6 : day - 1
  x.setDate(x.getDate() - diff)
  x.setHours(0, 0, 0, 0)
  return x
}

export default function Habits({ state, setState }) {
  const [newHabit, setNewHabit] = useState('')
  const [weekOffset, setWeekOffset] = useState(0)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [monthOffset, setMonthOffset] = useState(0)

  const habits = state.habits ?? []
  const habitLog = state.habitLog ?? {}

  const weekStart = useMemo(() => {
    const m = mondayOf(new Date())
    m.setDate(m.getDate() + weekOffset * 7)
    return m
  }, [weekOffset])

  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart)
      d.setDate(weekStart.getDate() + i)
      return { key: localDateKey(d), label: WEEKDAY_SHORT[i], date: d }
    })
  }, [weekStart])

  const toggleHabit = (habitId, dateKey) => {
    setState((prev) => {
      const log = { ...(prev.habitLog ?? {}) }
      const row = { ...(log[habitId] ?? {}) }
      const was = !!row[dateKey]
      if (was) delete row[dateKey]
      else row[dateKey] = true
      log[habitId] = row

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

  const monthCursor = useMemo(() => {
    const d = new Date()
    d.setMonth(d.getMonth() + monthOffset)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  }, [monthOffset])

  const monthDays = useMemo(() => {
    const y = monthCursor.getFullYear(), m = monthCursor.getMonth()
    const first = new Date(y, m, 1)
    const daysInMonth = new Date(y, m + 1, 0).getDate()
    const firstWd = first.getDay() === 0 ? 6 : first.getDay() - 1
    return { y, m, daysInMonth, firstWd }
  }, [monthCursor])

  const todayKey = localDateKey(new Date())
  const weekLabel = `${weekStart.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })} — ${new Date(weekStart.getTime() + 6 * 86400000).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}`

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl md:text-4xl">Habits</h1>
        <button className="btn-ghost text-xs" onClick={() => setCalendarOpen(true)}>
          Calendar
        </button>
      </div>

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

        <div className="flex items-center justify-between mb-3">
          <button className="btn-ghost text-xs" onClick={() => setWeekOffset((o) => o - 1)}>← prev week</button>
          <span className="text-xs text-ink/60">{weekLabel}</span>
          <button
            className="btn-ghost text-xs"
            onClick={() => setWeekOffset((o) => Math.min(0, o + 1))}
            disabled={weekOffset >= 0}
          >
            next week →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="text-left py-2 pr-2 font-medium text-ink/60">Habit</th>
                {days.map((d) => (
                  <th key={d.key} className="text-center px-1 py-2 text-xs text-ink/50 font-normal">
                    <div>{d.label}</div>
                    <div className="text-[10px] text-ink/30">{d.date.getDate()}</div>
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
                          } ${d.key === todayKey ? 'ring-2 ring-moss/40' : ''}`}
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

      {calendarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-0 md:p-6"
          onClick={() => setCalendarOpen(false)}
        >
          <div
            className="bg-paper rounded-t-3xl md:rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-4 md:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-2xl">Habits calendar</h2>
              <button onClick={() => setCalendarOpen(false)} className="text-ink/50 hover:text-ink text-2xl leading-none">×</button>
            </div>

            <div className="flex items-center justify-between mb-3">
              <button className="btn-ghost text-xs" onClick={() => setMonthOffset((o) => o - 1)}>← prev</button>
              <span className="text-sm font-medium">
                {monthCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <button
                className="btn-ghost text-xs"
                onClick={() => setMonthOffset((o) => Math.min(0, o + 1))}
                disabled={monthOffset >= 0}
              >
                next →
              </button>
            </div>

            {habits.length === 0 ? (
              <p className="text-sm text-ink/50">No habits yet.</p>
            ) : (
              <div className="space-y-4">
                {habits.map((h) => (
                  <div key={h.id} className="border border-black/5 rounded-2xl p-3">
                    <div className="text-sm font-medium mb-2">{h.title}</div>
                    <div className="grid grid-cols-7 gap-1 text-[10px] text-ink/40 mb-1">
                      {WEEKDAY_SHORT.map((d) => <div key={d} className="text-center">{d}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: monthDays.firstWd }).map((_, i) => (
                        <div key={`e${i}`} />
                      ))}
                      {Array.from({ length: monthDays.daysInMonth }, (_, i) => {
                        const d = new Date(monthDays.y, monthDays.m, i + 1)
                        const key = localDateKey(d)
                        const checked = !!habitLog[h.id]?.[key]
                        return (
                          <button
                            key={key}
                            onClick={() => toggleHabit(h.id, key)}
                            className={`h-8 rounded-md border text-[10px] transition ${
                              checked ? 'bg-moss border-moss text-white' : 'border-black/5 hover:bg-sage/40'
                            } ${key === todayKey ? 'ring-2 ring-moss/50' : ''}`}
                          >
                            {i + 1}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}