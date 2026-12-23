import type { CSSProperties, HTMLAttributes } from 'react'
import { cn } from './cn'

type SkProps = HTMLAttributes<HTMLDivElement> & {
  soft?: boolean
}

/** Atom: `.sk` with mint shimmer ::after (1.4s). prefers-reduced-motion → static via CSS. */
export function Sk({ className, soft, style, ...rest }: SkProps) {
  return <div aria-hidden className={cn('sk', soft && 'sk-soft', className)} style={style} {...rest} />
}

function SkRow({ w1 = '55%', w2 = '80%', amt = 40 }: { w1?: string; w2?: string; amt?: number }) {
  return (
    <li className="sk-row">
      <Sk className="sk-tile" />
      <div>
        <Sk className="sk-lg" style={{ width: w1 }} />
        <Sk className="sk-line mt-2" style={{ width: w2 }} />
      </div>
      <Sk className="sk-lg" style={{ width: amt, justifySelf: 'end' } as CSSProperties} />
    </li>
  )
}

/** Home loading — mirrors DailyLimitHero + ticker + amber + bento g4 + category rows. */
export function HomeSkeleton() {
  return (
    <div className="relative z-10" aria-busy="true" aria-label="Cargando inicio">
      <p className="k-idx mt-5"><b>01</b> HOY · Restante en vivo</p>
      <section className="relative mt-2">
        <Sk className="sk-arc absolute -right-[40px] top-[10px]" />
        <Sk className="sk-num mt-2" style={{ width: '68%' }} />
        <div className="mt-4 flex gap-2">
          <Sk className="sk-chip" style={{ width: 96, height: 24 }} />
          <Sk className="sk-line" style={{ width: 90, alignSelf: 'center' }} />
        </div>
        <div className="mt-5 grid grid-cols-[1.4fr_1fr] gap-3">
          <div>
            <Sk className="sk-line" style={{ width: 72 }} />
            <Sk className="sk-lg mt-2" style={{ width: 120 }} />
          </div>
          <div className="flex flex-col items-end text-right">
            <Sk className="sk-line" style={{ width: 56 }} />
            <Sk className="sk-line mt-2" style={{ width: 80 }} />
          </div>
        </div>
      </section>

      <div className="mt-5 flex h-[34px] items-center gap-3 border-y hair px-1">
        <Sk style={{ width: 8, height: 8, borderRadius: 99, border: 0 }} />
        <Sk className="sk-line flex-1" />
      </div>

      <div
        className="mt-3 flex items-center gap-3 rounded-r-[10px] border-l-2 border-[rgba(251,191,36,.25)] px-3 py-3"
        style={{ background: 'rgba(251,191,36,.04)' }}
      >
        <Sk className="sk-tile" style={{ width: 28, height: 28 }} />
        <div className="flex-1">
          <Sk className="sk-line" style={{ width: '70%' }} />
          <Sk className="sk-line mt-2" style={{ width: '40%' }} />
        </div>
      </div>

      <p className="k-idx mt-7"><b>02</b> Mes · Bento</p>
      <div className="g4 mt-3">
        <Sk className="c3 r2 rad-a" style={{ minHeight: 112, borderRadius: '20px 6px 20px 20px' }} />
        <Sk className="c1 rad-b" style={{ minHeight: 52, borderRadius: '6px 20px 20px 6px' }} />
        <Sk className="c1" style={{ minHeight: 52, borderRadius: 14 }} />
        <Sk className="c2" style={{ minHeight: 64, borderRadius: 14 }} />
        <Sk className="c2" style={{ minHeight: 64, borderRadius: '20px 6px 20px 20px' }} />
      </div>

      <p className="k-idx mt-7"><b>03</b> Categorías</p>
      <ul className="mt-1">
        <SkRow w1="55%" w2="80%" />
        <SkRow w1="48%" w2="70%" />
        <SkRow w1="62%" w2="75%" />
        <SkRow w1="40%" w2="65%" />
      </ul>
    </div>
  )
}

/** Transactions loading — title · 4 chips · day kickers · ~8 rows. */
export function TransactionsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Cargando movimientos">
      <div className="flex gap-2 overflow-hidden">
        <Sk className="sk-chip" style={{ width: 72 }} />
        <Sk className="sk-chip" style={{ width: 110 }} />
        <Sk className="sk-chip" style={{ width: 108 }} />
        <Sk className="sk-chip" style={{ width: 96 }} />
      </div>
      <div className="mt-6"><Sk className="sk-line" style={{ width: 88 }} /></div>
      <ul className="mt-3 border-t hair">
        <SkRow w1="70%" w2="45%" amt={56} />
        <SkRow w1="55%" w2="40%" amt={48} />
        <SkRow w1="62%" w2="50%" amt={60} />
      </ul>
      <div className="mt-6"><Sk className="sk-line" style={{ width: 100 }} /></div>
      <ul className="mt-3 border-t hair">
        <SkRow w1="58%" w2="42%" amt={72} />
        <SkRow w1="48%" w2="38%" amt={52} />
        <SkRow w1="66%" w2="44%" amt={56} />
        <SkRow w1="52%" w2="36%" amt={48} />
        <SkRow w1="60%" w2="40%" amt={54} />
      </ul>
    </div>
  )
}
