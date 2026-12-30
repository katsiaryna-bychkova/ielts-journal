const HALF_STEP_HOURS = {
  5.0: 60,   5.5: 60,    // 5.0 → 6.0 = 120 h
  6.0: 90,   6.5: 90,    // 6.0 → 7.0 = 180 h
  7.0: 130,  7.5: 130,   // 7.0 → 8.0 = 260 h
}

export const MIN_BAND = 5.0
export const MAX_BAND = 8.0
export const MILESTONES = [5.0, 6.0, 7.0, 8.0]

function hoursNeededToReach(avg) {
  if (avg == null) return null
  let band = MIN_BAND
  let minutes = 0
  while (band < MAX_BAND && band + 0.5 <= avg) {
    minutes += (HALF_STEP_HOURS[band] ?? 60) * 60
    band += 0.5
  }
  return minutes
}

export function computeBandProgress({ mockAverage, hoursDone }) {
  const avg = mockAverage != null ? Math.min(MAX_BAND, Math.max(MIN_BAND, mockAverage)) : null
  const totalMinutes = Math.max(0, Math.round((hoursDone || 0) * 60))

  // Сколько минут нужно «бесплатно» до avg (mock already counts)
  const mockMinutes = hoursNeededToReach(avg) ?? 0

  // Начинаем с учётом mock: band = avg (не ниже MIN_BAND), минуты тратятся на следующие полшага
  let band = Math.max(MIN_BAND, avg ?? MIN_BAND)
  let minutesLeft = Math.max(0, totalMinutes - mockMinutes)

  let minutesSpentThisStep = 0
  let minutesNeededThisStep = (HALF_STEP_HOURS[band] ?? 60) * 60

  let integerFrom = Math.floor(band)
  if (integerFrom < 5) integerFrom = 5
  if (integerFrom >= 8) integerFrom = 7

  let minutesSpentInInteger = 0
  {
    let b = MIN_BAND
    while (b < band) {
      const nextHalf = Math.min(MAX_BAND, b + 0.5)
      const need = (HALF_STEP_HOURS[b] ?? 60) * 60
      if (Math.floor(b) === integerFrom) {
        minutesSpentInInteger += need
      }
      b = nextHalf
    }
  }
  minutesSpentInInteger += minutesSpentThisStep

  while (band < MAX_BAND) {
    const nextHalf = Math.min(MAX_BAND, band + 0.5)
    const needMin = (HALF_STEP_HOURS[band] ?? 60) * 60

    const spend = Math.min(minutesLeft, needMin)
    minutesLeft -= spend
    minutesSpentThisStep = spend
    minutesNeededThisStep = needMin

    if (Math.floor(band) === integerFrom) {
      minutesSpentInInteger += spend
    }

    if (spend >= needMin) {
      band = nextHalf
      minutesSpentThisStep = 0
      minutesNeededThisStep = (HALF_STEP_HOURS[band] ?? 60) * 60

      const newInteger = Math.floor(band)
      if (newInteger !== integerFrom) {
        integerFrom = newInteger
        minutesSpentInInteger = 0
      }
      continue
    }
    break
  }

  const from = band
  const to = Math.min(MAX_BAND, band + 0.5)
  const needMin = (HALF_STEP_HOURS[from] ?? 60) * 60
  const hoursFraction = Math.min(1, minutesSpentThisStep / needMin)

  const overallBand = from + hoursFraction * (to - from)
  const overallFraction = (overallBand - MIN_BAND) / (MAX_BAND - MIN_BAND)

  let displayIntegerFrom = Math.floor(overallBand)
  if (displayIntegerFrom < 5) displayIntegerFrom = 5
  if (displayIntegerFrom >= 8) displayIntegerFrom = 7
  const displayIntegerTo = displayIntegerFrom + 1
  const displayIntegerFraction = Math.min(1, Math.max(0, overallBand - displayIntegerFrom))

  const integerMinutesNeeded =
    ((HALF_STEP_HOURS[displayIntegerFrom] ?? 60) +
     (HALF_STEP_HOURS[displayIntegerFrom + 0.5] ?? 60)) * 60

  let minutesBeforeInteger = 0
  {
    let b = MIN_BAND
    while (b < displayIntegerFrom) {
      const nextHalf = Math.min(MAX_BAND, b + 0.5)
      minutesBeforeInteger += (HALF_STEP_HOURS[b] ?? 60) * 60
      b = nextHalf
    }
  }
  const integerMinutesSpent = Math.max(0, Math.min(
    integerMinutesNeeded,
    totalMinutes - minutesBeforeInteger
  ))

  return {
    band: overallBand,
    overallFraction,
    integerFrom: displayIntegerFrom,
    integerTo: displayIntegerTo,
    integerFraction: displayIntegerFraction,
    integerHoursNeeded: Math.round(integerMinutesNeeded / 60),
    integerMinutesNeeded,
    integerMinutesSpent,
    integerHoursSpent: Math.round(integerMinutesSpent / 60),
    hoursDone: totalMinutes / 60,
    minutesDone: totalMinutes,
  }
}