import { useEffect, useRef, useState } from 'react'

function pad(n) { return String(n).padStart(2, '0') }

export default function TimeField({ value, onChange }) {
  const [text, setText] = useState('')
  const pickerRef = useRef(null)

  useEffect(() => {
    if (!value) { setText(''); return }
    setText(value)
  }, [value])

  // Приводим строку к HH:MM или null (только при blur/пикере)
  const normalize = (raw) => {
    if (!raw || !raw.trim()) return null
    const digits = raw.replace(/\D/g, '')
    if (digits.length === 0) return null
    if (digits.length <= 2) {
      const h = Math.min(23, parseInt(digits, 10))
      return `${pad(h)}:00`
    }
    const h = Math.min(23, parseInt(digits.slice(0, 2), 10))
    const m = Math.min(59, parseInt(digits.slice(2, 4).padEnd(2, '0'), 10))
    return `${pad(h)}:${pad(m)}`
  }

  const handleChange = (raw) => {
    // Только цифры и двоеточие
    let v = raw.replace(/[^\d:]/g, '')

    // Если введено ровно 2 цифры (и двоеточия ещё нет) — добавим двоеточие
    const digitsOnly = v.replace(/\D/g, '')
    if (digitsOnly.length === 2 && !v.includes(':')) {
      v = `${v}:`
    }

    setText(v)

    // Пока пользователь вводит — не нормализуем и не вызываем onChange,
    // кроме случая, когда введены 4 цифры (полное время)
    if (digitsOnly.length >= 4) {
      const n = normalize(v)
      if (n) onChange(n)
    } else if (digitsOnly.length === 0) {
      onChange('')
    }
  }

  const handleBlur = () => {
    const n = normalize(text)
    if (!n) { setText(''); onChange(''); return }
    setText(n)
    onChange(n)
  }

  const openPicker = () => {
    if (!pickerRef.current) return
    pickerRef.current.value = value || ''
    if (pickerRef.current.showPicker) pickerRef.current.showPicker()
    else pickerRef.current.click()
  }

  return (
    <div className="relative inline-block">
      <input
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={handleBlur}
        placeholder="HH:MM"
        inputMode="numeric"
        className="w-32 pl-3 pr-9 py-2 rounded-full border border-black/10 bg-white text-sm tabular-nums"
      />
      <button
        type="button"
        onClick={openPicker}
        aria-label="pick time"
        className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 grid place-items-center text-ink/50 hover:text-ink"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      </button>

      <input
        ref={pickerRef}
        type="time"
        value={value || ''}
        onChange={(e) => {
          if (!e.target.value) return
          setText(e.target.value)
          onChange(e.target.value)
        }}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  )
}