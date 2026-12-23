import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme, type Theme } from '@/app/providers/ThemeProvider'
import { BudgetHeader } from '@/features/budgets'
import { isNative } from '@/shared/lib/platform'
import { LuArrowUpRight, LuWallet, LuCheck, LuDatabase, LuMoon, LuShieldCheck, LuSmartphone, LuSun, LogoWordmark } from '@/shared/ui'
import { SettingsRow, SettingsSection } from './components/SettingsSection'

const themes: { value: Theme; label: string; icon: ReactNode }[] = [
  { value: 'dark', label: 'Oscuro', icon: <LuMoon className="size-[18px]" /> },
  { value: 'light', label: 'Claro', icon: <LuSun className="size-[18px]" /> },
]

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()

  return (
    <section className="pb-40">
      <BudgetHeader kick="Zentra" title="Ajustes" />

      {isNative && (
        <SettingsSection index="01" label="Este teléfono">
          <SettingsRow icon={<LuSmartphone className="size-[18px]" />} title="Captura de pagos" hint="Registra solo los avisos de tus bancos" chevron onPress={() => navigate('/settings/capture')} />
          <SettingsRow icon={<LuShieldCheck className="size-[18px]" />} title="Copia de seguridad" hint="Guarda y restaura tus datos" chevron onPress={() => navigate('/settings/backup')} />
        </SettingsSection>
      )}

      <SettingsSection index="02" label="Apariencia" note="El tema claro es provisional; su paridad visual llegará más adelante.">
        <div role="group" aria-label="Tema">
          {themes.map((t) => (
            <SettingsRow key={t.value} icon={t.icon} title={t.label} ariaPressed={theme === t.value}
              trailing={theme === t.value ? <LuCheck className="size-5 text-mint" aria-label="Activo" /> : undefined}
              onPress={() => setTheme(t.value)} />
          ))}
        </div>
      </SettingsSection>

      <SettingsSection index="03" label="Datos">
        <SettingsRow icon={<LuDatabase className="size-[18px]" />} title="Catálogos" hint="Categorías, cuentas y más" chevron onPress={() => navigate('/catalogs')} />
        <SettingsRow icon={<LuWallet className="size-[18px]" />} title="Deudas y metas" hint="Deudas · metas" chevron onPress={() => navigate('/debts')} />
        <SettingsRow icon={<LuArrowUpRight className="size-[18px]" />} title="Simulador" hint="¿Y si pago extra?" chevron onPress={() => navigate('/simulator')} />
      </SettingsSection>

      <div className="mt-10 flex flex-col items-center gap-2"><LogoWordmark /><p className="num text-[12px] text-muted">Versión {__APP_VERSION__}</p></div>
    </section>
  )
}
