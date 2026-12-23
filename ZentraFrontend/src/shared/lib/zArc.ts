/**
 * Port of zentra-design/mocks/zentra-v2.js `zArc` / `zArcTicks`.
 * Geometry ONLY: draws API amounts; never derives semaphore state (BACKEND.md lock).
 */
export interface ArcSegment { v: number }
export interface ArcDash { strokeDasharray: string; strokeDashoffset: number }

/** zArc: 270° span (.75·C); each segment length = span·v/total, offset accumulates. */
export function zArc(r: number, segs: ArcSegment[], total: number): ArcDash[] {
  const C = 2 * Math.PI * r
  const span = 0.75 * C
  let off = 0
  return segs.map((s) => {
    const l = total > 0 ? span * Math.max(0, Math.min(s.v, total)) / total : 0
    const d = { strokeDasharray: `${l} ${C}`, strokeDashoffset: -off }
    off += l
    return d
  })
}

export interface ArcTick { x1: number; y1: number; x2: number; y2: number; major: boolean }

/** zArcTicks: n+1 ticks from 135° over 270°, major every 10. */
export function zArcTicks(r: number, c = r + 14, n = 40): ArcTick[] {
  const out: ArcTick[] = []
  for (let i = 0; i <= n; i++) {
    const a = ((135 + (270 * i) / n) * Math.PI) / 180
    const m = i % 10 === 0
    const r1 = r + 9
    const r2 = r + (m ? 17 : 13)
    out.push({ x1: c + r1 * Math.cos(a), y1: c + r1 * Math.sin(a), x2: c + r2 * Math.cos(a), y2: c + r2 * Math.sin(a), major: m })
  }
  return out
}
