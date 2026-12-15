import { fmtDateKey } from '../lib/date'

export default function CalendarHeatmap({ dayLog }) {
  const days = []
  const today = new Date()
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    const done = dayLog[key]?.done?.length ?? 0
    days.push({ key, done })
  }
  return (
    <div className="card">
      <h3 className="font-display text-xl mb-3">Last 4 weeks</h3>
      <div className="grid grid-cols-7 gap-2">
        {days.map((d) => (
          <div
            key={d.key}
            title={`${fmtDateKey(d.key)}: ${d.done} tasks`}
            className="h-8 rounded-lg"
            style={{ background: `rgba(63,90,52,${Math.min(1, d.done / 8) * 0.8 + 0.05})` }}
          />
        ))}
      </div>
    </div>
  )
}