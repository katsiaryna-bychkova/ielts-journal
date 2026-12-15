export const MILESTONES = [5.0, 6.0, 7.0, 8.0]

export function getStageInfo(currentBand, doneMinutesThisStage, targetMinutesPerStage = 60 * 60) {
  let stageIndex = 0
  for (let i = 0; i < MILESTONES.length - 1; i++) {
    if (currentBand >= MILESTONES[i] && currentBand < MILESTONES[i + 1]) {
      stageIndex = i
      break
    }
  }
  const from = MILESTONES[stageIndex]
  const to = MILESTONES[stageIndex + 1]
  const fraction = Math.min(1, doneMinutesThisStage / targetMinutesPerStage)
  return {
    from,
    to,
    stageIndex,
    fraction,
    overallBand: from + (to - from) * fraction,
    overallFraction: (stageIndex + fraction) / (MILESTONES.length - 1),
  }
}