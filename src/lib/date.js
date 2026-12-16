const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

export function fmtDayMonth(iso) {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`
}

export function fmtDayMonthYear(iso) {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`
}

export function fmtDateKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return `${d} ${MONTHS_SHORT[m - 1]}`
}

export function daysBetween(isoA, isoB = new Date()) {
  return Math.floor((new Date(isoB) - new Date(isoA)) / 86400000)
}

// Локальный ключ даты YYYY-MM-DD (без UTC-сдвига)
export function localDateKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// «15 Dec» или «15 Dec 2025» (если год не текущий)
export function fmtSmartDate(key) {
  if (!key) return ''
  const [y, m, d] = key.split('-').map(Number)
  const now = new Date().getFullYear()
  const base = `${d} ${MONTHS_SHORT[m - 1]}`
  return y === now ? base : `${base} ${y}`
}