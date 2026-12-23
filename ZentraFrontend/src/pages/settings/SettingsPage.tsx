import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme, type Theme } from '@/app/providers/ThemeProvider'
import { BudgetHeader } from '@/features/budgets'
import { isNative } from '@/shared/lib/platform'
import { LuArrowUpRight, LuWallet, LuDatabase, LuMoon, LuShieldCheck, LuSmartphone, LuSun, LogoWordmark, cn } from '@/shared/ui'
import { SettingsRow, SettingsSection } from './components/SettingsSection'

const themes: { value: Theme; label: string; icon: ReactNode }[] = [
  { value: 'dark', label: 'Oscuro', icon: <LuMoon className="size-[18px]" /> },
  { value: 'light', label: 'Claro', icon: <LuSun className="size-[18px]" /> },
]

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()

  return (
    <section>
      <BudgetHeader title="Ajustes" backTo="/" />

      {isNative && (
        <SettingsSection label="Este teléfono">
          <SettingsRow icon={<LuSmartphone className="size-[18px]" />} title="Captura de pagos" hint="Registra solo los avisos de tus bancos" chevron onPress={() => navigate('/settings/capture')} />
          <SettingsRow icon={<LuShieldCheck className="size-[18px]" />} title="Copia de seguridad" hint="Guarda y restaura tus datos" chevron onPress={() => navigate('/settings/backup')} />
        </SettingsSection>
      )}

      <SettingsSection label="Apariencia">
        <div role="group" aria-label="Tema" className="grid grid-cols-2 gap-2 p-2">
          {themes.map((t) => (
            <button key={t.value} type="button" aria-pressed={theme === t.value} onClick={() => setTheme(t.value)}
              className={cn('press flex min-h-12 items-center justify-center gap-2 rounded-[12px] text-[15px] font-semibold', theme === t.value ? 'bg-mint text-mintink' : 'bg-s2 text-text')}>
              {t.icon}{t.label}
            </button>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection label="Datos">
        <SettingsRow icon={<LuDatabase className="size-[18px]" />} title="Catálogos" hint="Categorías, cuentas y más" chevron onPress={() => navigate('/catalogs')} />
        <SettingsRow icon={<LuWallet className="size-[18px]" />} title="Deudas y metas" hint="Lo que debes y lo que ahorras" chevron onPress={() => navigate('/debts')} />
        <SettingsRow icon={<LuArrowUpRight className="size-[18px]" />} title="Simulador de compras" hint="Compara pagar de contado o a cuotas" chevron onPress={() => navigate('/simulator/purchase')} />
      </SettingsSection>

      <div className="mt-10 flex flex-col items-center gap-2"><LogoWordmark /><p className="num text-[12px] text-muted">Versión {__APP_VERSION__}</p></div>
    </section>
  )
}
