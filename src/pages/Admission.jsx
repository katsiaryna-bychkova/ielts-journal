import { LIFE_BY_WEEKDAY } from '../data/schedule'

const ADMISSION_LABELS = {
  admission: 'Admission prep (info, courses, essays, paper)',
}

export default function Admission() {
  const weekday = new Date().getDay()
  const items = (LIFE_BY_WEEKDAY[weekday] ?? []).filter((i) => i === 'admission')

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <h1 className="font-display text-3xl md:text-4xl">Admission</h1>
      <p className="text-ink/70 text-sm md:text-base">Korea University · GKS · motivation letter, papers, courses.</p>

      <div className="card">
        <h3 className="font-display text-xl mb-2">Today by schedule</h3>
        {items.length === 0 ? (
          <p className="text-sm text-ink/50">Nothing scheduled today.</p>
        ) : (
          <ul className="flex gap-2 flex-wrap">
            {items.map((i) => (
              <li key={i} className="px-3 py-1 rounded-full bg-sage text-ink text-sm">{ADMISSION_LABELS[i] ?? i}</li>
            ))}
          </ul>
        )}
        <p className="text-xs text-ink/50 mt-3">
          Admission — 2 times a week: info/courses/essays and a paper for publication.
        </p>
      </div>
    </div>
  )
}