import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fmtDateKey, localDateKey } from '../lib/date'
import { dayStats, monthMinutesDone, fmtDuration } from '../lib/monthStats'
import DayModal from './DayModal'

export default function Months({ state, setState }) {
  const [openDay, setOpenDay] = useState(null)
  const [offset, setOffset] = useState(0)

  const cursor = useMemo(() => {
    const d = new Date()
    d.setMonth(d.getMonth() + offset)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  }, [offset])

  const y = cursor.getFullYear()
  const m = cursor.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()

  const days = []
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d)
    const key = localDateKey(date)
    const st = dayStats(state.dayLog, date, state.schedule, state)
    days.push({ key, date, ...st })
  }

  const totalMin = monthMinutesDone(cursor, state.timeLog, state.dayLog, state.schedule, state)
  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl md:text-4xl">Months</h1>
        <Link to="/" className="btn-ghost text-xs">← Back home</Link>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <button className="btn-ghost text-xs" onClick={() => setOffset((o) => o - 1)}>← prev</button>
          <h2 className="font-display text-xl">{monthLabel}</h2>
          <button className="btn-ghost text-xs" onClick={() => setOffset((o) => Math.min(0, o + 1))}>next →</button>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((d) => {
            const intensity = Math.min(1, d.dayPct / 100)
            return (
              <button
                key={d.key}
                onClick={() => setOpenDay(d.key)}
                title={`${fmtDateKey(d.key)} — day ${d.dayPct}% / IELTS ${d.ieltsPct}%`}
                className="h-12 rounded-lg text-[10px] leading-tight text-ink/80 flex flex-col items-center justify-center hover:ring-2 hover:ring-moss/40 transition"
                style={{ background: `rgba(63,90,52,${intensity * 0.6 + 0.06})` }}
              >
                <span>{fmtDateKey(d.key)}</span>
                <span className="tabular-nums">{d.ieltsPct}% / {d.dayPct}%</span>
              </button>
            )
          })}
        </div>

        <p className="text-xs text-ink/50 mt-3">
          IELTS time this month: <b>{fmtDuration(totalMin)}</b>. Click a day to open and edit.
        </p>
      </div>

      {openDay && (
        <DayModal
          dateKey={openDay}
          state={state}
          setState={setState}
          onClose={() => setOpenDay(null)}
        />
      )}
    </div>
  )
}