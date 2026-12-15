import { getStageInfo, MILESTONES } from '../lib/ielts'

export default function IeltsProgress({ currentBand, stageMinutes, stageTargetMinutes }) {
  const info = getStageInfo(currentBand, stageMinutes, stageTargetMinutes)
  return (
    <div className="card">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-2xl">IELTS scale → 8.0</h2>
        <span className="text-3xl font-display text-moss">{info.overallBand.toFixed(1)}</span>
      </div>
      <div className="mt-4 relative h-4 bg-sage/40 rounded-full">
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
        Stage <b>{info.from.toFixed(1)} → {info.to.toFixed(1)}</b>: {Math.round(info.fraction * 100)}%
        ({Math.round(stageMinutes)} / {stageTargetMinutes} min)
      </p>
    </div>
  )
}