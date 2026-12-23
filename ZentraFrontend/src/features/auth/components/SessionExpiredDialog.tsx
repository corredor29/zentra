import { Button, Sheet } from '@/shared/ui'

export interface SessionExpiredDialogProps {
  open: boolean
  onRelogin: () => void
}

export function SessionExpiredDialog({ open, onRelogin }: SessionExpiredDialogProps) {
  return (
    <Sheet open={open} onClose={onRelogin} title="Tu sesión expiró" dismissible={false}>
      <div className="flex flex-col gap-4 px-2 pb-2">
        <p className="text-base text-ink-2">Por seguridad, vuelve a iniciar sesión para continuar.</p>
        <Button size="lg" fullWidth onPress={onRelogin}>Iniciar sesión</Button>
      </div>
    </Sheet>
  )
}
