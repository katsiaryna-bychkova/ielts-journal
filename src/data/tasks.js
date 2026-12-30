// IELTS daily basics: defaultMinutes — если пользователь не указал своё время
export const IELTS_DAILY_TASKS = [
  { id: 'ielts-collocations-20', title: '20 new collocations (cards)', xp: 30, kind: 'collocations', defaultMinutes: 40 },
  { id: 'ielts-collocations-review', title: 'Collocation review (spaced repetition)', xp: 30, kind: 'collocations-review', defaultMinutes: 30 },
  { id: 'ielts-daily-dictation', title: 'Daily Dictation', xp: 25, kind: 'checkbox', defaultMinutes: 30 },
  { id: 'ielts-shadowing-bbc', title: 'Shadowing BBC 6 Minute English', xp: 10, kind: 'link', defaultMinutes: 6 },
  { id: 'ielts-speaking-mock-review', title: 'Speaking mock review (YouTube video)', xp: 30, kind: 'link', defaultMinutes: 45 },
  { id: 'ielts-paraphrase-20', title: 'Paraphrase 20 sentences in 3 ways', xp: 30, kind: 'checkbox', defaultMinutes: 60 },

  { id: 'ielts-topic-videos-3', title: '3 topic videos + retelling (spoken/written)', xp: 40, extra: true, kind: 'link', defaultMinutes: 120 },
  { id: 'ielts-topic-articles-3', title: '3 topic articles (≥300 words) + retelling', xp: 40, extra: true, kind: 'link', defaultMinutes: 120 },
]

// Default habits (можно добавлять свои)
export const DEFAULT_HABITS = [
  { id: 'habit-sleep-8', title: 'Slept 8 hours' },
  { id: 'habit-water-2l', title: 'Drank water (2 L)' },
  { id: 'habit-no-junk', title: 'No junk food' },
]

export const DAILY_SCHOOL = [
  { id: 'school-ielts-basic', title: 'IELTS basic tasks', xp: 20, coins: 10, kind: 'checkbox' },
  { id: 'school-stretch', title: 'Warm-up + short stretching', xp: 10, kind: 'checkbox' },
  { id: 'school-korean-10', title: '10 new Korean words', xp: 15, kind: 'checkbox' },
  { id: 'school-sleep-23', title: 'Go to bed before 00:00', xp: 10, kind: 'checkbox' },
  { id: 'school-wake-7', title: 'Wake up before 8:00', xp: 10, kind: 'checkbox' },
  { id: 'school-meals-3', title: 'Three proper meals', xp: 5, kind: 'checkbox' },
  { id: 'school-pills', title: 'Take all your pills', xp: 10, kind: 'checkbox' },
]

export const REVIEW_HINT = 'Review on days 1, 3, 7, 14 and 30 after learning.'