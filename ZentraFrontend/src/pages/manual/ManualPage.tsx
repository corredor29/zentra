import { BudgetHeader } from '@/features/budgets'
import { LuChevronDown } from '@/shared/ui'
import { MANUAL } from './manual'

export default function ManualPage() {
  return (
    <section>
      <BudgetHeader title="Manual de usuario" kick="Toca un tema para abrirlo" backTo="/settings" />
      <div className="s1 divide overflow-hidden">
        {MANUAL.map((s) => (
          <details key={s.id} className="group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[16px] font-semibold text-text [&::-webkit-details-marker]:hidden">
              {s.title}<LuChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
            </summary>
            <div className="space-y-3 px-4 pb-5 text-[15px] leading-[22px] text-text">
              {s.intro && <p>{s.intro}</p>}
              {s.steps && <ol className="list-decimal space-y-2 pl-5 marker:font-bold marker:text-mint">{s.steps.map((x) => <li key={x}>{x}</li>)}</ol>}
              {s.notes && <ul className="list-disc space-y-2 pl-5 text-muted">{s.notes.map((x) => <li key={x}>{x}</li>)}</ul>}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
