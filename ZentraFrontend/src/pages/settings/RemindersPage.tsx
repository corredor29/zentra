import { useEffect, useState } from 'react'
import { BudgetHeader } from '@/features/budgets'
import { bankCapture } from '@/shared/lib/bankCapture'
import { allowReminders, canRemind, loadReminderPrefs, saveReminderPrefs, type ReminderPrefs } from '@/shared/lib/reminders'
import { SelectField, Switch } from '@/shared/ui'

const HOURS = Array.from({ length: 16 }, (_, k) => k + 6).map((h) => ({ id: String(h), name: `${h % 12 || 12}:00 ${h < 12 ? 'a. m.' : 'p. m.'}` }))
const KINDS: { key: 'fixed' | 'installments' | 'envelopes' | 'loans' | 'backup'; label: string; hint: string }[] = [
  { key: 'fixed', label: 'Gastos fijos', hint: 'Dos días antes y el día que vencen' },
  { key: 'installments', label: 'Cuotas de deuda', hint: 'Dos días antes y el día que vencen' },
  { key: 'envelopes', label: 'Sobres casi vacíos', hint: 'Al día siguiente de quedar bajos' },
  { key: 'loans', label: 'Lo que te deben', hint: 'El día que quedaron de pagarte' },
  { key: 'backup', label: 'Copia de seguridad', hint: 'Cada 30 días' },
]

/** Android only. */
export default function RemindersPage() {
  const [prefs, setPrefs] = useState(loadReminderPrefs)
  const [allowed, setAllowed] = useState(true)
  const [error, setError] = useState<string>()

  useEffect(() => {
    const check = () => { if (document.visibilityState === 'visible') void canRemind().then(setAllowed) }
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [])

  const save = (next: ReminderPrefs) => { setPrefs(next); saveReminderPrefs(next).catch(() => setError('No pudimos programar los recordatorios.')) }
  const toggle = async (on: boolean) => {
    setError(undefined)
    if (on) { const ok = await allowReminders(); setAllowed(ok); if (!ok) return }
    save({ ...prefs, on })
  }
  const isOn = prefs.on && allowed

  return (
    <section>
      <BudgetHeader title="Recordatorios" backTo="/settings" />
      <p className="text-[14px] leading-[20px] text-muted">Zentra te avisa aunque esté cerrada. Los avisos no muestran montos.</p>
      <div className="s1 mt-5 overflow-hidden"><Switch label="Activar recordatorios" checked={isOn} onChange={(on) => void toggle(on)} /></div>
      {!allowed && (
        <div className="alert mt-3 p-4">
          <p className="text-[14px] font-medium">El teléfono no deja que Zentra envíe avisos. Permite las notificaciones en la ficha de la app.</p>
          <button type="button" onClick={() => void bankCapture.openAppSettings()} className="cta press mt-3 min-h-11 px-4 text-[14px]">Abrir ficha de la app</button>
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-[14px] text-danger">{error}</p>}
      {isOn && (
        <>
          <h2 className="h-sec mb-3 mt-7">Avísame de</h2>
          <div className="s1 divide overflow-hidden">
            {KINDS.map((k) => <Switch key={k.key} label={k.label} hint={k.hint} checked={prefs[k.key]} onChange={(on) => save({ ...prefs, [k.key]: on })} />)}
          </div>
          <div className="mt-5"><SelectField label="¿A qué hora?" options={HOURS} value={String(prefs.hour)} onChange={(e) => save({ ...prefs, hour: Number(e.target.value) })} /></div>
          <p className="mt-2 px-1 text-[13px] text-muted">Pueden llegar hasta una hora después. En Xiaomi y POCO activa «Inicio automático» para que no se pierdan.</p>
        </>
      )}
    </section>
  )
}
