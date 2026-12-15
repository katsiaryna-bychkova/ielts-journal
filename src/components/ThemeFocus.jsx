import { getCurrentTheme } from '../data/themes'

export default function ThemeFocus() {
  const { theme, isReview, weekNumber, totalWeeks } = getCurrentTheme()

  return (
    <div className="card">
      <div className="flex items-baseline justify-between mb-2">
        <h3 className="font-display text-xl">Weekly focus</h3>
        <span className="text-xs text-ink/50">week {weekNumber} of {totalWeeks}</span>
      </div>

      {isReview ? (
        <>
          <p className="text-base font-medium text-moss">Review all topics</p>
          <p className="text-sm text-ink/70 mt-1">
            Review week: go through all 6 topics, revise collocations and retellings.
          </p>
        </>
      ) : (
        <>
          <p className="text-base font-medium text-moss">{theme.title}</p>
          <p className="text-sm text-ink/70 mt-1 leading-relaxed">{theme.description}</p>
        </>
      )}
    </div>
  )
}