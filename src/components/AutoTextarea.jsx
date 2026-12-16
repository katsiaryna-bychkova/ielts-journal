import { useEffect, useRef } from 'react'

// Textarea, которая растёт по мере ввода, но не выше maxRows строк (дальше — скролл)
export default function AutoTextarea({ value, onChange, onBlur, maxRows = 20, className = '', ...props }) {
  const ref = useRef(null)

  const resize = () => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    const lineHeight = 20 // ~1.25rem
    const maxHeight = maxRows * lineHeight
    el.style.height = Math.min(el.scrollHeight, maxHeight) + 'px'
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden'
  }

  useEffect(() => {
    resize()
  }, [value])

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => {
        onChange?.(e)
        resize()
      }}
      onBlur={onBlur}
      rows={2}
      className={`w-full px-3 py-2 rounded-xl border border-black/10 text-sm bg-white resize-none ${className}`}
      {...props}
    />
  )
}