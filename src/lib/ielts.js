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
  const totalMinutes = Math.max(0, Math.round((hoursDone || 0) * 60))
  let minutesLeft = totalMinutes

  let band = MIN_BAND
  let minutesSpentThisStep = 0
  let minutesNeededThisStep = HALF_STEP_HOURS[5.0] * 60

  // аккумулятор реально потраченных минут в текущем целом этапе
  let minutesSpentInInteger = 0
  let integerFromTracked = Math.floor(band)

  while (band < MAX_BAND) {
    const nextHalf = Math.min(MAX_BAND, band + 0.5)
    const needMin = (HALF_STEP_HOURS[band] ?? 160) * 60

    // mock «бесплатно» поднимает band
    if (avg != null && avg >= nextHalf) {
      band = nextHalf
      minutesSpentThisStep = 0
      minutesNeededThisStep = (HALF_STEP_HOURS[band] ?? 160) * 60
      // при переходе на новый целый этап сбрасываем аккумулятор
      const newInteger = Math.floor(band)
      if (newInteger !== integerFromTracked) {
        integerFromTracked = newInteger
        minutesSpentInInteger = 0
      }
      continue
    }

    const spend = Math.min(minutesLeft, needMin)
    minutesLeft -= spend
    minutesSpentThisStep = spend
    minutesNeededThisStep = needMin
    minutesSpentInInteger += spend

    if (spend >= needMin) {
      band = nextHalf
      minutesSpentThisStep = 0
      minutesNeededThisStep = (HALF_STEP_HOURS[band] ?? 160) * 60
      const newInteger = Math.floor(band)
      if (newInteger !== integerFromTracked) {
        integerFromTracked = newInteger
        minutesSpentInInteger = 0
      }
      continue
    }
    break
  }

  const from = band
  const to = Math.min(MAX_BAND, band + 0.5)
  const needMin = (HALF_STEP_HOURS[from] ?? 160) * 60
  const hoursFraction = Math.min(1, minutesSpentThisStep / needMin)
  const mockFraction = (avg != null && avg > from)
    ? Math.min(1, (avg - from) / (to - from))
    : 0

  const stageFraction = Math.max(hoursFraction, mockFraction)
  const overallBand = from + stageFraction * (to - from)
  const overallFraction = (overallBand - MIN_BAND) / (MAX_BAND - MIN_BAND)

  let integerFrom = Math.floor(overallBand)
  if (integerFrom < 5) integerFrom = 5
  if (integerFrom >= 8) integerFrom = 7
  const integerTo = integerFrom + 1
  const integerFraction = Math.min(1, Math.max(0, overallBand - integerFrom))

  const integerMinutesNeeded =
    ((HALF_STEP_HOURS[integerFrom] ?? 160) +
     (HALF_STEP_HOURS[integerFrom + 0.5] ?? 160)) * 60

  // реально потраченные минуты в текущем целом этапе
  // если integerFrom совпадает с тем, что мы трекали — берём аккумулятор,
  // иначе (mock перескочил этап) — считаем по fraction как fallback
  const integerMinutesSpent = (integerFrom === integerFromTracked)
    ? minutesSpentInInteger
    : Math.round(integerFraction * integerMinutesNeeded)

  return {
    band: overallBand,
    overallFraction,
    integerFrom,
    integerTo,
    integerFraction,
    integerHoursNeeded: Math.round(integerMinutesNeeded / 60),
    integerMinutesNeeded,
    integerMinutesSpent,
    integerHoursSpent: Math.round(integerMinutesSpent / 60),
    hoursDone: totalMinutes,
    minutesDone: totalMinutes,
  }
}