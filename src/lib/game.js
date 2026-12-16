export function levelFromXp(xp) {
  const level = Math.floor((xp || 0) / 100) + 1
  const intoLevel = (xp || 0) % 100
  return { level, intoLevel, need: 100 }
}

export const COINS_DAY_FULL = 20
export const COINS_IELTS_FULL = 20
export const COINS_IELTS_BASIC = 10
export const COINS_LEVEL_UP = 10

export const REWARDS = [
  { id: 'tiktok-15', title: 'TikTok 15 minutes', cost: 5, emoji: '📱' },
  { id: 'youtube-30', title: 'YouTube 30 minutes', cost: 10, emoji: '▶️' },
  { id: 'snack', title: 'Sweet or snacks', cost: 10, emoji: '🍫' },
  { id: 'episode', title: 'One episode of a series', cost: 15, emoji: '🎬' },
  { id: 'series-evening', title: 'Series evening (3 episodes)', cost: 40, emoji: '🍿' },
  { id: 'takeout', title: 'Takeout food (pizza/sushi etc.)', cost: 50, emoji: '🍕' },
]