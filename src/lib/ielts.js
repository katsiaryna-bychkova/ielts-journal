const HALF_STEP_HOURS = {
  5.0: 160,
  5.5: 160,
  6.0: 200,
  6.5: 200,
  7.0: 240,
  7.5: 240,
}

export const MIN_BAND = 5.0
export const MAX_BAND = 8.0
export const MILESTONES = [5.0, 6.0, 7.0, 8.0]

export function computeBandProgress({ mockAverage, hoursDone }) {
  const avg = mockAverage != null ? Math.min(MAX_BAND, Math.max(MIN_BAND, mockAverage)) : null
  const hours = Math.max(0, hoursDone || 0)

  let band = MIN_BAND
  let hoursLeft = hours
  let hoursSpentThisStep = 0
  let hoursNeededThisStep = HALF_STEP_HOURS[5.0]

  while (band < MAX_BAND) {
    const nextHalf = Math.min(MAX_BAND, band + 0.5)
    const need = HALF_STEP_HOURS[band] ?? 160

    if (avg != null && avg >= nextHalf) {
      band = nextHalf
      hoursSpentThisStep = 0
      hoursNeededThisStep = HALF_STEP_HOURS[band] ?? need
      continue
    }

    hoursSpentThisStep = Math.min(hoursLeft, need)
    hoursLeft -= hoursSpentThisStep
    hoursNeededThisStep = need

    if (hoursSpentThisStep >= need) {
      band = nextHalf
      hoursSpentThisStep = 0
      hoursNeededThisStep = HALF_STEP_HOURS[band] ?? need
      continue
    }
    break
  }

  const from = band
  const to = Math.min(MAX_BAND, band + 0.5)
  const need = HALF_STEP_HOURS[from] ?? 160
  const hoursFraction = Math.min(1, hoursSpentThisStep / need)
  const mockFraction = (avg != null && avg > from)
    ? Math.min(1, (avg - from) / (to - from))
    : 0

  const stageFraction = Math.max(hoursFraction, mockFraction)
  const overallBand = from + stageFraction * (to - from)
  const overallFraction = (overallBand - MIN_BAND) / (MAX_BAND - MIN_BAND)

  // Целый этап: 5→6, 6→7, 7→8
  let integerFrom = Math.floor(overallBand)
  if (integerFrom < 5) integerFrom = 5
  if (integerFrom >= 8) integerFrom = 7
  const integerTo = integerFrom + 1

  const integerFraction = Math.min(1, Math.max(0, overallBand - integerFrom))

  // Часы, нужные на целый этап (сумма двух полу-шагов)
  const integerHoursNeeded =
    (HALF_STEP_HOURS[integerFrom] ?? 160) +
    (HALF_STEP_HOURS[integerFrom + 0.5] ?? 160)

  // Сколько часов уже потрачено внутри текущего целого этапа (приближённо)
  const hoursSpentInInteger =
    Math.round(integerFraction * integerHoursNeeded)

  return {
    band: overallBand,
    overallFraction,
    integerFrom,
    integerTo,
    integerFraction,
    integerHoursNeeded,
    integerHoursSpent: hoursSpentInInteger,
    hoursDone: hours,
  }
}