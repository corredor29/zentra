import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme, type Theme } from '@/app/providers/ThemeProvider'
import { useAuth } from '@/app/providers/AuthProvider'
import { BudgetHeader } from '@/features/budgets'
import { isNative } from '@/shared/lib/platform'
import { Button, LuArrowUpRight, LuWallet, LuCheck, LuDatabase, LuLogOut, LuMoon, LuShieldCheck, LuSmartphone, LuSun, LogoWordmark, Sheet } from '@/shared/ui'
import { SettingsRow, SettingsSection } from './components/SettingsSection'

function initials(name?: string | null, email?: string | null): string {
  const src = name?.trim() || email?.split('@')[0] || ''
  const parts = src.split(/[\s._-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '·'
}

const themes: { value: Theme; label: string; icon: ReactNode }[] = [
  { value: 'dark', label: 'Oscuro', icon: <LuMoon className="size-[18px]" /> },
  { value: 'light', label: 'Claro', icon: <LuSun className="size-[18px]" /> },
]

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [confirmLogout, setConfirmLogout] = useState(false)
  const name = user?.fullName?.trim()

  return (
    <section className="pb-40">
      <BudgetHeader kick="Cuenta" title="Ajustes" />

      <SettingsSection index="01" label="Perfil">
        <div className="flex min-h-[72px] items-center gap-3 px-4 py-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mintsoft text-[16px] font-semibold text-mint" aria-hidden>
            {initials(name, user?.email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[16px] font-semibold text-ink">{name || user?.email || 'Sin sesión'}</p>
            {name && user?.email && <p className="truncate text-[13px] text-muted">{user.email}</p>}
            {user?.userId && <p className="num mt-0.5 truncate text-[11px] text-muted">ID {user.userId.slice(0, 8)}…</p>}
          </div>
        </div>
      </SettingsSection>

      <SettingsSection index="02" label="Seguridad">
        <SettingsRow icon={<LuShieldCheck className="size-[18px]" />} title="Dispositivos y sesiones"
          hint="Revisa y cierra las sesiones activas en otros dispositivos" chevron onPress={() => navigate('/auth/devices')} />
        {isNative && <SettingsRow icon={<LuSmartphone className="size-[18px]" />} title="Captura de pagos" hint="Registra solo los avisos de tus bancos" chevron onPress={() => navigate('/settings/capture')} />}
      </SettingsSection>

      <SettingsSection index="03" label="Apariencia" note="El tema claro es provisional; su paridad visual llegará más adelante.">
        <div role="group" aria-label="Tema">
          {themes.map((t) => (
            <SettingsRow key={t.value} icon={t.icon} title={t.label} ariaPressed={theme === t.value}
              trailing={theme === t.value ? <LuCheck className="size-5 text-mint" aria-label="Activo" /> : undefined}
              onPress={() => setTheme(t.value)} />
          ))}
        </div>
      </SettingsSection>

      <SettingsSection index="04" label="Datos">
        <SettingsRow icon={<LuDatabase className="size-[18px]" />} title="Catálogos" hint="Categorías, cuentas y más" chevron onPress={() => navigate('/catalogs')} />
        <SettingsRow icon={<LuWallet className="size-[18px]" />} title="Deudas y metas" hint="Deudas · metas" chevron onPress={() => navigate('/debts')} />
        <SettingsRow icon={<LuArrowUpRight className="size-[18px]" />} title="Simulador" hint="¿Y si pago extra?" chevron onPress={() => navigate('/simulator')} />
      </SettingsSection>

      <SettingsSection index="05" label="Sesión">
        <SettingsRow icon={<LuLogOut className="size-[18px]" />} title="Cerrar sesión" hint="Cierra la sesión en este dispositivo" danger onPress={() => setConfirmLogout(true)} />
      </SettingsSection>

      <div className="mt-10 flex flex-col items-center gap-2"><LogoWordmark /><p className="num text-[12px] text-muted">Versión {__APP_VERSION__}</p></div>

      <Sheet open={confirmLogout} onClose={() => setConfirmLogout(false)} title="¿Cerrar sesión?">
        <div className="px-2 pb-2">
          <p className="text-[14px] text-muted">Tendrás que iniciar sesión de nuevo en este dispositivo. Tus otras sesiones seguirán activas.</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button variant="secondary" onPress={() => setConfirmLogout(false)}>Cancelar</Button>
            <Button variant="danger" onPress={() => { setConfirmLogout(false); logout() }}>Cerrar sesión</Button>
          </div>
        </div>
      </Sheet>
    </section>
  )
}
