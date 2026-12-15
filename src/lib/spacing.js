import { fmtDayMonth, daysBetween } from './date'

export const INTERVALS = [1, 3, 7, 14, 30]

export function getReviewInfo(learnedAtISO, lastReviewedAtISO, now = new Date()) {
  const daysSinceLearned = daysBetween(learnedAtISO, now)
  const learnedLabel = fmtDayMonth(learnedAtISO)

  const hit = INTERVALS.filter((d) => d <= daysSinceLearned)
  const nextInterval = INTERVALS.find((d) => d > daysSinceLearned) ?? null

  if (hit.length === 0) {
    return {
      due: false,
      intervalsHit: [],
      nextInterval,
      reason: `learned ${learnedLabel} · review in ${nextInterval} d.`,
    }
  }

  const lastReviewed = lastReviewedAtISO ? new Date(lastReviewedAtISO) : null
  const lastHit = hit[hit.length - 1]

  if (!lastReviewed) {
    return {
      due: true,
      intervalsHit: hit,
      nextInterval,
      reason: `learned ${learnedLabel} · due: day ${lastHit}`,
    }
  }

  const daysSinceReview = daysBetween(lastReviewedAtISO, now)
  const reviewLabel = fmtDayMonth(lastReviewedAtISO)

  if (daysSinceReview >= lastHit) {
    return {
      due: true,
      intervalsHit: hit,
      nextInterval,
      reason: `learned ${learnedLabel} · last review ${reviewLabel} · due (day ${lastHit})`,
    }
  }

  return {
    due: false,
    intervalsHit: hit,
    nextInterval,
    reason: `learned ${learnedLabel} · review in ${lastHit - daysSinceReview} d.`,
  }
}

export function getDueItems(items) {
  const now = new Date()
  return items
    .map((it) => ({ ...it, review: getReviewInfo(it.learnedAt, it.lastReviewedAt, now) }))
    .filter((it) => it.review.due)
    .map((it) => ({ ...it, reason: it.review.reason }))
}