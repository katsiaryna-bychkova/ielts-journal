import { COINS_DAY_FULL, COINS_IELTS_FULL } from '../lib/game'

// 10 эмоций по 10%
function CatMood({ pct }) {
  const idx = Math.min(9, Math.floor(pct / 10))

  // 0..9
  const moods = [
    'cry-hard',     // 0–10
    'cry',          // 10–20
    'sad',          // 20–30
    'down',         // 30–40
    'neutral',      // 40–50
    'calm',         // 50–60
    'okay',         // 60–70
    'happy',        // 70–80
    'very-happy',   // 80–90
    'love',         // 90–100
  ]
  const mood = moods[idx]

  const eyes = {
    'cry-hard': (
      <>
        <path d="M8 12 q2 -3 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M16 12 q2 -3 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M9 14 q-1 4 0 6" stroke="#5c7ea6" strokeWidth="1.8" fill="none" />
        <path d="M19 14 q1 4 0 6" stroke="#5c7ea6" strokeWidth="1.8" fill="none" />
        <path d="M12 20 q2 -1 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
      </>
    ),
    'cry': (
      <>
        <path d="M8 12 q2 -3 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M16 12 q2 -3 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M9 14 q-1 3 0 5" stroke="#5c7ea6" strokeWidth="1.5" fill="none" />
        <path d="M19 14 q1 3 0 5" stroke="#5c7ea6" strokeWidth="1.5" fill="none" />
      </>
    ),
    'sad': (
      <>
        <circle cx="10" cy="12" r="1.3" fill="#2b2a28" />
        <circle cx="18" cy="12" r="1.3" fill="#2b2a28" />
        <path d="M12 19 q2 -2 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
      </>
    ),
    'down': (
      <>
        <circle cx="10" cy="13" r="1.3" fill="#2b2a28" />
        <circle cx="18" cy="13" r="1.3" fill="#2b2a28" />
        <path d="M12 19 h4" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
      </>
    ),
    'neutral': (
      <>
        <circle cx="10" cy="12" r="1.5" fill="#2b2a28" />
        <circle cx="18" cy="12" r="1.5" fill="#2b2a28" />
        <path d="M12 18 h4" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
      </>
    ),
    'calm': (
      <>
        <path d="M8 12 q2 -2 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M16 12 q2 -2 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M12 18 h4" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
      </>
    ),
    'okay': (
      <>
        <path d="M8 12 q2 -2 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M16 12 q2 -2 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M12 18 q2 1 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
      </>
    ),
    'happy': (
      <>
        <path d="M8 12 q2 -3 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M16 12 q2 -3 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M11 18 q3 3 6 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
      </>
    ),
    'very-happy': (
      <>
        <path d="M8 12 q2 -3 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M16 12 q2 -3 4 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
        <path d="M10 17 q4 4 8 0" stroke="#2b2a28" strokeWidth="1.6" fill="none" />
      </>
    ),
    'love': (
      <>
        <path d="M10 11 c-1 -2 -3 -1 -3 1 c0 1.5 3 3 3 3 s3 -1.5 3 -3 c0 -2 -2 -3 -3 -1z" fill="#b56576" />
        <path d="M18 11 c-1 -2 -3 -1 -3 1 c0 1.5 3 3 3 3 s3 -1.5 3 -3 c0 -2 -2 -3 -3 -1z" fill="#b56576" />
        <path d="M11 18 q3 3 6 0" stroke="#2b2a28" strokeWidth="1.5" fill="none" />
      </>
    ),
  }[mood]

  return (
    <svg viewBox="0 0 32 32" className="w-7 h-7" aria-label={`cat ${mood}`}>
      <ellipse cx="16" cy="16" rx="12" ry="11" fill="#f6e7c8" stroke="#2b2a28" strokeWidth="1.5" />
      <path d="M6 10 L9 4 L12 9" fill="#f6e7c8" stroke="#2b2a28" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M26 10 L23 4 L20 9" fill="#f6e7c8" stroke="#2b2a28" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 16 h3 M4 19 h3 M28 16 h-3 M28 19 h-3" stroke="#2b2a28" strokeWidth="1" />
      {eyes}
    </svg>
  )
}

export default function DayProgress({ doneCount, totalCount, claimedToday, ieltsClaimed }) {
  const pct = totalCount === 0 ? 0 : Math.min(100, Math.round((doneCount / totalCount) * 100))
  const full = doneCount >= totalCount && totalCount > 0

  return (
    <div className="card">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-2xl">Day productivity</h2>
        <span className="text-2xl font-display text-moss">{pct}%</span>
      </div>

      <div className="mt-4 relative h-4 bg-sage/40 rounded-full">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all"
          style={{ width: `${pct}%`, background: full ? '#d6a63c' : '#3f5a34' }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 transition-all"
          style={{ left: `calc(${pct}% - 14px)` }}
        >
          <CatMood pct={pct} />
        </div>
      </div>

      <div className="flex justify-between text-xs text-ink/60 mt-4">
        <span>{doneCount} of {totalCount} tasks</span>
        <span>
          {claimedToday ? `day closed ✓` : `close all — earn coins +${COINS_DAY_FULL} 🪙`}
        </span>
      </div>
      <div className="flex justify-between text-xs text-ink/60 mt-1">
        <span>All IELTS tasks →</span>
        <span>+{COINS_IELTS_FULL} 🪙 {ieltsClaimed ? '✓' : ''}</span>
      </div>

      {full && (
        <p className="text-sm text-moss mt-2 font-medium">Day closed. Great job, Rina.</p>
      )}
    </div>
  )
}