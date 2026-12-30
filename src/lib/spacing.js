import { fmtDayMonth, daysBetween, localDateKey } from './date'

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

// Для календаря: статус карточки на конкретный день
export function getCardStatusOnDay(card, dateKey) {
  if (!card?.learnedAt) return 'none'
  const learnedKey = localDateKey(new Date(card.learnedAt))
  if (dateKey < learnedKey) return 'none'
  if (dateKey === learnedKey) return 'learned'

  const d = new Date(dateKey + 'T00:00:00')
  const info = getReviewInfo(card.learnedAt, card.lastReviewedAt, d)
  if (info.due) return 'due'

  // если в этот день карточка была отмечена как review
  if (card.lastReviewedAt) {
    const revKey = localDateKey(new Date(card.lastReviewedAt))
    if (revKey === dateKey) return 'reviewed'
  }
  return 'scheduled'
}

// Карточки, которые нужно повторить / изучить в конкретный день
export function getCardsForDay(cards, dateKey) {
  return cards.filter((c) => {
    const st = getCardStatusOnDay(c, dateKey)
    return st === 'due'
  })
}