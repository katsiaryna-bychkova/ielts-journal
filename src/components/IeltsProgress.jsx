import { computeBandProgress, MILESTONES } from '../lib/ielts'

function fmtHoursMinutes(min) {
  const total = Math.max(0, Math.round(min))
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${m} min`
  if (m === 0) return `${h} h`
  return `${h} h ${m} min`
}

export default function IeltsProgress({ mockAverage, hoursDone }) {
  const info = computeBandProgress({ mockAverage, hoursDone })

  return (
    <div className="card">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-2xl">IELTS scale → 8.0</h2>
        <span className="text-2xl font-display text-moss">{info.band.toFixed(1)}</span>
      </div>

      <div className="mt-4 relative h-4 bg-sage/40 rounded-full overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-moss rounded-full"
          style={{ width: `${info.overallFraction * 100}%` }}
        />
        {MILESTONES.map((m, i) => (
          <div
            key={m}
            className="absolute -top-1 w-1 h-6 bg-ink/20"
            style={{ left: `${(i / (MILESTONES.length - 1)) * 100}%` }}
          />
        ))}
      </div>

      <div className="flex justify-between text-xs text-ink/60 mt-2">
        {MILESTONES.map((m) => <span key={m}>{m.toFixed(1)}</span>)}
      </div>

      <p className="mt-3 text-sm text-ink/70">
        Stage <b>{info.integerFrom}.0 → {info.integerTo}.0</b>:{' '}
        {Math.round(info.integerFraction * 100)}%
        ({fmtHoursMinutes(info.integerMinutesSpent)} / {fmtHoursMinutes(info.integerMinutesNeeded)})
      </p>
    </div>
  )
}