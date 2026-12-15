export const IELTS_THEMES = [
  {
    id: 'environment',
    title: 'Environment',
    description:
      'Climate, pollution, animal extinction, recycling, sustainable development, urban ecology.',
  },
  {
    id: 'education',
    title: 'Education',
    description:
      'Schools and universities, online learning, exams, the role of teachers, education for children vs adults.',
  },
  {
    id: 'technology',
    title: 'Technology',
    description:
      'The internet, social media, AI, gadgets, the impact of technology on work, communication and thinking.',
  },
  {
    id: 'crime',
    title: 'Crime & Law',
    description:
      'Causes of crime, punishment, prisons, prevention, the role of police, cybercrime.',
  },
  {
    id: 'health',
    title: 'Health',
    description:
      'Physical and mental health, sport, nutrition, stress, medicine, lifestyle.',
  },
  {
    id: 'society',
    title: 'Society & Work',
    description:
      'Work and career, unemployment, work–life balance, urbanisation, social inequality.',
  },
]

export function getCourseStart(now = new Date()) {
  const d = new Date(now)
  const day = d.getDay()
  const diff = day === 0 ? 6 : day - 1
  d.setDate(d.getDate() - diff)
  d.setHours(0, 0, 0, 0)
  return d
}

export function getCurrentTheme(now = new Date()) {
  const start = getCourseStart(now)
  const msPerWeek = 7 * 86400000
  const weeksSinceStart = Math.floor((now - start) / msPerWeek)
  const cycleWeek = ((weeksSinceStart % 7) + 7) % 7

  if (cycleWeek === 6) {
    return { theme: null, isReview: true, weekNumber: cycleWeek + 1, totalWeeks: 7 }
  }

  const theme = IELTS_THEMES[cycleWeek]
  return { theme, isReview: false, weekNumber: cycleWeek + 1, totalWeeks: 7 }
}