import { useNavigate } from 'react-router-dom'
import { Pressable } from './Pressable'

function BackIcon() {
  return <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m15 18-6-6 6-6" /></svg>
}

export interface DetailHeaderProps { title: string; subtitle?: string; fallbackTo?: string }

/** Full-screen push header with back control (mobile). */
export function DetailHeader({ title, subtitle, fallbackTo = '/' }: DetailHeaderProps) {
  const navigate = useNavigate()
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate(fallbackTo, { replace: true })
  }
  return (
    <div className="mb-4 flex items-start gap-1">
      <Pressable aria-label="Atrás" className="-ml-3 rounded-full text-ink" onPress={goBack}><BackIcon /></Pressable>
      <div className="min-w-0 pt-2">
        <h1 className="text-h2 font-bold text-ink">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
    </div>
  )
}
