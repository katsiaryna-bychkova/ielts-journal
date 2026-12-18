function clampPct(n) {
  return Math.max(0, Math.min(100, Math.round(n)))
}

function sliderColor(p) {
  if (p < 35) return '#9bbf95'
  if (p < 60) return '#6fa16a'
  if (p < 85) return '#4f8a4a'
  return '#2f6b35'
}

export function GoalCharacter({ pct, variant = 'admission' }) {
  const p = clampPct(pct)
  const happy = p >= 75
  const mid = p >= 35 && p < 75
  const sleepy = p < 35

  const face = variant === 'career' ? (
    <svg viewBox="0 0 64 64" className="w-9 h-9 shrink-0 drop-shadow-sm">
      <circle cx="32" cy="34" r="20" fill="#f6e7c8" stroke="#2b2a28" strokeWidth="2" />
      <path d="M15 25 Q32 8 49 25 Q43 17 32 16 Q21 17 15 25Z" fill="#3f5a34" stroke="#2b2a28" strokeWidth="1.5" />
      <rect x="22" y="29" width="20" height="9" rx="4.5" fill="none" stroke="#2b2a28" strokeWidth="1.7" />
      <circle cx="27" cy="33.5" r="1.7" fill="#2b2a28" />
      <circle cx="37" cy="33.5" r="1.7" fill="#2b2a28" />
      {happy && <path d="M25 44 Q32 50 39 44" fill="none" stroke="#2b2a28" strokeWidth="2" strokeLinecap="round" />}
      {mid && <path d="M26 46 H38" fill="none" stroke="#2b2a28" strokeWidth="2" strokeLinecap="round" />}
      {sleepy && <path d="M26 46 Q32 43 38 46" fill="none" stroke="#2b2a28" strokeWidth="2" strokeLinecap="round" />}
      <path d="M12 34 H6 M52 34 H58" stroke="#2b2a28" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 64 64" className="w-9 h-9 shrink-0 drop-shadow-sm">
      <path d="M18 24 Q32 6 46 24" fill="none" stroke="#2b2a28" strokeWidth="2" />
      <circle cx="32" cy="34" r="20" fill="#f6e7c8" stroke="#2b2a28" strokeWidth="2" />
      <path d="M22 20 Q32 28 42 20" fill="#3f5a34" stroke="#2b2a28" strokeWidth="1.5" />
      <path d="M46 22 L53 13 L50 26" fill="#d6a63c" stroke="#2b2a28" strokeWidth="1.3" strokeLinejoin="round" />
      {happy && (
        <>
          <path d="M22 33 Q26 28 30 33" fill="none" stroke="#2b2a28" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M34 33 Q38 28 42 33" fill="none" stroke="#2b2a28" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M25 44 Q32 51 39 44" fill="none" stroke="#2b2a28" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {mid && (
        <>
          <circle cx="26" cy="34" r="1.8" fill="#2b2a28" />
          <circle cx="38" cy="34" r="1.8" fill="#2b2a28" />
          <path d="M27 45 Q32 47 37 45" fill="none" stroke="#2b2a28" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {sleepy && (
        <>
          <path d="M23 34 H29 M35 34 H41" stroke="#2b2a28" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M28 46 H36" stroke="#2b2a28" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M48 14 l3 -4 M52 18 l5 -2" stroke="#8e6c8a" strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  )

  return <div className="flex items-center gap-0.5">{face}</div>
}

export function GoalSlider({ pct, variant }) {
  const p = clampPct(pct)
  const color = sliderColor(p)

  return (
    <div className="card">
      <div className="relative h-4 bg-sage/40 rounded-full mt-2">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all"
          style={{ width: `${p}%`, background: color }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 transition-all"
          style={{ left: `calc(${p}% - 18px)` }}
        >
          <GoalCharacter pct={p} variant={variant} />
        </div>
      </div>

      <div className="flex justify-between text-[11px] text-ink/45 mt-1.5">
        <span>{variant === 'career' ? 'unemployed' : 'dream'}</span>
        <span>{p}%</span>
        <span>{variant === 'career' ? 'work' : 'Korea University'}</span>
      </div>
    </div>
  )
}