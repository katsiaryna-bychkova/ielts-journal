import { fmtDateKey, localDateKey } from '../lib/date'
import { dayStats } from '../lib/monthStats'
import { Link } from 'react-router-dom'

export default function CalendarHeatmap({ dayLog, schedule, state, onOpenDay }) {
  const days = []
  const today = new Date()
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = localDateKey(d)
    const { ieltsPct, dayPct } = dayStats(dayLog, d, schedule, state)
    days.push({ key, ieltsPct, dayPct, date: d })
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display text-xl">Last 4 weeks</h3>
        <Link to="/months" className="text-xs text-moss underline">
          View all months →
        </Link>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {days.map((d) => {
          const intensity = Math.min(1, d.dayPct / 100)
          return (
            <button
              key={d.key}
              onClick={() => onOpenDay?.(d.key)}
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
      <p className="text-[10px] text-ink/40 mt-2">In a cell: IELTS % / day %. Click — open day.</p>
    </div>
  )
}