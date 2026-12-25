import { useState } from 'react'
import { BudgetHeader } from '@/features/budgets'
import { createBackup, parseBackup, type Backup } from '@/local/backup'
import { localStore } from '@/local/storage'
import { getDb } from '@/shared/api/http'
import { LAST_BACKUP_KEY as LAST_KEY, scheduleReminders } from '@/shared/lib/reminders'
import { Button, Sheet } from '@/shared/ui'

const dateTime = (iso: string) => new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(iso))
const isCancelled = (e: unknown) => (e as { code?: string } | null)?.code === 'CANCELLED'

/** Android only. */
export default function BackupPage() {
  const [last, setLast] = useState(() => localStorage.getItem(LAST_KEY))
  const [candidate, setCandidate] = useState<Backup | null>(null)
  const [message, setMessage] = useState<{ ok: boolean; text: string }>()
  const [busy, setBusy] = useState(false)

  const run = (work: () => Promise<void>) => () => {
    setBusy(true); setMessage(undefined)
    work().catch((e: unknown) => { if (!isCancelled(e)) setMessage({ ok: false, text: e instanceof Error && e.message ? e.message : 'No se pudo completar. Intenta de nuevo.' }) })
      .finally(() => setBusy(false))
  }

  const save = run(async () => {
    const now = new Date()
    const { uri } = await localStore.pickBackupTarget({ name: `zentra-${now.toISOString().slice(0, 10)}.json` })
    await localStore.writeBackup({ uri, content: await createBackup(await getDb(), now) })
    localStorage.setItem(LAST_KEY, now.toISOString()); setLast(now.toISOString())
    void scheduleReminders().catch(() => undefined)
    setMessage({ ok: true, text: 'Copia guardada.' })
  })
  const choose = run(async () => setCandidate(await parseBackup((await localStore.readBackup()).content)))
  const restore = run(async () => {
    const backup = candidate!
    setCandidate(null)
    await (await getDb()).import(backup.data)
    window.location.replace('/') // every screen starts again from the restored data
  })

  return (
    <section>
      <BudgetHeader kick="Datos" title="Copia de seguridad" backTo="/settings" />
      <p className="text-[14px] leading-[20px] text-muted">Tus datos están solo en este teléfono. Si lo pierdes o desinstalas Zentra, la única forma de recuperarlos es una copia guardada en otro lugar, como Google Drive.</p>
      <p className="mt-4 text-[14px] text-text">{last ? `Última copia: ${dateTime(last)}` : 'Todavía no has guardado ninguna copia.'}</p>
      <div className="mt-6 space-y-3">
        <Button className="w-full" disabled={busy} onPress={save}>Guardar una copia</Button>
        <Button className="w-full" variant="secondary" disabled={busy} onPress={choose}>Restaurar una copia</Button>
      </div>
      {message && <p role={message.ok ? 'status' : 'alert'} className={`mt-4 text-[14px] ${message.ok ? 'text-mint' : 'text-danger'}`}>{message.text}</p>}
      <p className="mt-6 text-[13px] leading-[18px] text-muted">El archivo no tiene contraseña: quien lo abra puede leer tus movimientos. Guárdalo en un lugar privado.</p>

      <Sheet open={!!candidate} onClose={() => setCandidate(null)} title="¿Reemplazar tus datos?">
        {candidate && (
          <div className="px-2 pb-2">
            <p className="text-[14px] text-muted">La copia es del {dateTime(candidate.createdAt)} y tiene {candidate.data.transactions?.length ?? 0} movimientos y {candidate.data.captures?.filter((c) => !(c as { transactionId?: string | null }).transactionId).length ?? 0} pagos por clasificar. Todo lo que hay ahora en Zentra se borrará y no se puede deshacer.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="secondary" onPress={() => setCandidate(null)}>Cancelar</Button>
              <Button variant="danger" onPress={restore}>Reemplazar</Button>
            </div>
          </div>
        )}
      </Sheet>
    </section>
  )
}
