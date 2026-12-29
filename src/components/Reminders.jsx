import { useEffect, useState } from 'react'
import { todayKey } from '../lib/storage'

export default function Reminders({ state, setState }) {
  const [popup, setPopup] = useState(null)

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date()
      const nowMin = now.getHours() * 60 + now.getMinutes()
      const today = todayKey(now)

      const fired = state.remindersFired ?? {}
      const all = [
        ...(state.tasks ?? []).filter((t) => !t.done && (t.date === today || t.deadline === today)),
        ...(state.recurring ?? []).filter((r) => (r.days ?? []).includes(now.getDay())),
      ]

      for (const t of all) {
        if (!t.time) continue
        const [hh, mm] = t.time.split(':').map(Number)
        const target = hh * 60 + mm
        const diff = target - nowMin
        for (const [label, delta] of [['1h', 60], ['5m', 5]]) {
          const key = `${today}_${t.id}_${label}`
          // срабатываем, когда до события <= delta и ещё не срабатывало
          if (diff <= delta && diff > 0 && !fired[key]) {
            setPopup({ title: t.title, time: t.time, label })
            setState((prev) => ({
              ...prev,
              remindersFired: { ...(prev.remindersFired ?? {}), [key]: true },
            }))
            break
          }
        }
      }
    }, 30000)
    return () => clearInterval(timer)
  }, [state.tasks, state.recurring, state.remindersFired, setState])

  useEffect(() => {
    if (!popup) return
    const t = setTimeout(() => setPopup(null), 8000)
    return () => clearTimeout(t)
  }, [popup])

  if (!popup) return null

  return (
    <div className="fixed bottom-24 md:bottom-6 right-4 md:right-6 z-50">
      <div className="card max-w-xs shadow-lg p-4">
        <p className="text-xs text-ink/50 mb-1">Reminder in {popup.label}</p>
        <p className="text-sm font-medium">{popup.title}</p>
        <p className="text-sm text-ink/60">at {popup.time}</p>
      </div>
    </div>
  )
}