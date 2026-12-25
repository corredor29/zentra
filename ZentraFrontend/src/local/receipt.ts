/** Turns the text read from a payment receipt into an expense draft. The user always reviews it before saving. */
import { dayOf, isDay, monthKey } from './core'
import { parseCop } from './money'

export interface ReceiptText { text: string; left: number; top: number; bottom: number }
export interface ReceiptDraft {
  amount?: number
  /** The figure came out damaged and was repaired: the user should compare it. */
  isAmountDoubtful: boolean
  recipient?: string
  reason?: string
  /** "YYYY-MM-DD", in Colombia. */
  day?: string
  /** "HH:mm", 24 hours. */
  time?: string
  /** The receipt looks like money coming in, not an expense. */
  isInflow: boolean
}

/** Labels sit on the left and values on the right, and the reader returns them apart: join what shares a height. */
export function toRows(lines: ReceiptText[]): string[] {
  const rows: { middle: number; lines: ReceiptText[] }[] = []
  for (const line of [...lines].sort((a, b) => a.top + a.bottom - b.top - b.bottom)) {
    const middle = (line.top + line.bottom) / 2, row = rows.at(-1)
    if (row && middle - row.middle < (line.bottom - line.top) * 0.5) row.lines.push(line)
    else rows.push({ middle, lines: [line] })
  }
  return rows.map((r) => r.lines.sort((a, b) => a.left - b.left).map((l) => l.text).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean)
}

// ---- Amount ----
const AMOUNT_LABEL = /^(?:valor|monto|total|cu[aá]nto|importe|enviaste|transferiste|pagaste|plata enviada)(?!\p{L})/iu
const NOT_THE_AMOUNT = /costo|comisi[oó]n|4\s?x\s?(?:1000|mil)|gmf|iva|saldo|disponible|tarifa|descuento/iu
/** The reader sometimes takes "$" for an "S"; that is only accepted in front of thousands. */
const MONEY = /\$\s?(\d[\d.,]*)|(?<![\p{L}\d])S\s?(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?)(?!\d)|(?<!\p{L})COP\s?(\d[\d.,]*)|(\d[\d.,]*)\s?(?:COP|pesos)(?!\p{L})/iu

/** Below this it is a misread figure: better to leave it empty than to suggest it. */
const MIN_AMOUNT = 100
/** "$ 45 . 9O0" is how the reader sometimes returns "$ 45.900". */
const tidyAmount = (row: string) => row.replace(/(?<=[$S]\s?)\d[\dOo.,\s]*[\dOo]/g, (n) => n.replace(/\s/g, '').replace(/o/gi, '0'))

/** "$ 45.9000": in large type the reader sometimes repeats the last zero, and no amount has a group of four. */
const EXTRA_ZERO = /(?<=[$S]\s?\d{1,3}(?:[.,]\d{3})*[.,]\d00)0(?!\d)/g

function findAmount(source: string[]): { amount?: number; isAmountDoubtful: boolean } {
  const rows = source.map((row) => tidyAmount(row).replace(EXTRA_ZERO, ''))
  const amounts = rows.flatMap((row, i) => {
    const m = MONEY.exec(row)
    const value = m ? parseCop(m[1] ?? m[2] ?? m[3] ?? m[4]) : 0
    if (value < MIN_AMOUNT || NOT_THE_AMOUNT.test(row)) return []
    const above = rows[i - 1] ?? ''
    if (NOT_THE_AMOUNT.test(above) && !MONEY.test(above)) return []
    return [{ value, repaired: rows[i] !== tidyAmount(source[i]), labelled: AMOUNT_LABEL.test(row) || (AMOUNT_LABEL.test(above) && !MONEY.test(above)) }]
  })
  const best = amounts.find((a) => a.labelled) ?? amounts.sort((a, b) => b.value - a.value)[0]
  return { amount: best?.value, isAmountDoubtful: !!best?.repaired }
}

// ---- People and reason ----
const RECIPIENT = /^(?:para|destinatario|beneficiario|(?:le )?enviaste(?: plata)? a|enviado a|env[ií]o a|transferiste a|transferencia a|pagaste (?:a|en)|a nombre de|nombre(?: del? (?:destinatario|beneficiario|quien recibe))?|qui[eé]n recibe|recibe|recibi[oó]|comercio|establecimiento)(?!\p{L})\s*:?\s*(.*)$/iu
const RECIPIENT_INLINE = /(?:enviaste|transferiste|enviado|pagaste|transferencia|pago)(?!\p{L}).*?\s(?:a|en)\s+(\p{L}.*)$/iu
const REASON = /^(?:mensaje|descripci[oó]n|concepto|motivo|nota|asunto|detalle)(?!\p{L})\s*:?\s*(.*)$/iu
/** Words that start another field of the receipt, so they are never a name nor a reason. */
const FIELD = /^(?:cuenta|n[uú]mero|no\.|tipo|banco|entidad|llave|valor|monto|total|fecha|hora|estado|referencia|comprobante|c[oó]digo|costo|comisi[oó]n|desde|de|origen|destino|producto|ahorros|corriente|celular|tel[eé]fono|documento|c\.?c|listo|exitos[ao]|transferencia|compartir|volver|bre-?b|cus|aprobaci[oó]n|dep[oó]sito|disponible)(?!\p{L})/iu

const isField = (row: string) => FIELD.test(row) || RECIPIENT.test(row) || REASON.test(row)
function toName(raw: string): string | undefined {
  const name = raw.replace(/\s+(?:por|el|con|desde|fue)\s.*$/iu, '').replace(/[^\p{L}\p{N}\s.*&'-]/gu, ' ').replace(/\s+/g, ' ').replace(/[\s.,-]+$/, '').trim().slice(0, 80)
  if (!/\p{L}{2}/u.test(name) || /\d{4}/.test(name) || FIELD.test(name)) return undefined
  return name === name.toUpperCase() ? name.toLowerCase().replace(/(?<!\p{L})\p{L}/gu, (c) => c.toUpperCase()) : name
}
function findRecipient(rows: string[]): string | undefined {
  for (const [i, row] of rows.entries()) {
    const m = RECIPIENT.exec(row)
    if (!m) continue
    const below = rows[i + 1] ?? ''
    const name = m[1] ? toName(m[1]) : isField(below) ? undefined : toName(below)
    if (name) return name
  }
  for (const row of rows) { const name = toName(RECIPIENT_INLINE.exec(row)?.[1] ?? ''); if (name) return name }
  return undefined
}
function findReason(rows: string[]): string | undefined {
  for (const [i, row] of rows.entries()) {
    const m = REASON.exec(row)
    if (!m) continue
    const below = rows[i + 1] ?? ''
    const text = (m[1] || (isField(below) || MONEY.test(below) ? '' : below)).trim()
    if (/\p{L}{2}/u.test(text)) return text.slice(0, 150)
  }
  return undefined
}

// ---- Date and time ----
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MONTH = '(ene|feb|mar|abr|may|jun|jul|ago|sept?|set|oct|nov|dic)\\p{L}*\\.?'
const DAY_MONTH = new RegExp(`(?<!\\d)(\\d{1,2})\\s*(?:de\\s+|[-/]\\s*)?${MONTH}(?:,?\\s*(?:de[l]?\\s+|[-/]\\s*)?(\\d{4}))?`, 'iu')
const MONTH_DAY = new RegExp(`(?<!\\p{L})${MONTH}\\s+(\\d{1,2})(?!\\d)(?:,?\\s*(?:de\\s+)?(\\d{4}))?`, 'iu')
const TIME = /(?<!\d)(\d{1,2}):(\d{2})(?::\d{2})?(?!\d)\s*(?:([ap])\.?\s?m(?!\p{L}))?/iu

function dayIn(row: string, today: string): string | undefined {
  const build = (year: number | undefined, month: number, day: number) => {
    const inYear = (y: number) => `${monthKey(y, month)}-${String(day).padStart(2, '0')}`
    const thisYear = Number(today.slice(0, 4))
    // Without a year it is the last time that day went by
    const value = year ? inYear(year) : inYear(thisYear) > today ? inYear(thisYear - 1) : inYear(thisYear)
    return month >= 1 && month <= 12 && isDay(value) && value <= today ? value : undefined
  }
  const monthOf = (name: string) => MONTHS.indexOf(name.toLowerCase().replace('set', 'sep').slice(0, 3)) + 1
  let m = /(?<!\d)(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?!\d)/.exec(row)
  if (m) return build(+m[1], +m[2], +m[3])
  if ((m = /(?<!\d)(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?!\d)/.exec(row))) return build(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[2], +m[1])
  if ((m = DAY_MONTH.exec(row))) return build(m[3] ? +m[3] : undefined, monthOf(m[2]), +m[1])
  if ((m = MONTH_DAY.exec(row))) return build(m[3] ? +m[3] : undefined, monthOf(m[1]), +m[2])
  return /(?<!\p{L})hoy(?!\p{L})/iu.test(row) ? today : undefined
}
function timeIn(row: string): string | undefined {
  const m = TIME.exec(row)
  if (!m || +m[1] > 23 || +m[2] > 59) return undefined
  const hour = m[3] ? (+m[1] % 12) + (m[3].toLowerCase() === 'p' ? 12 : 0) : +m[1]
  return `${String(hour).padStart(2, '0')}:${m[2]}`
}

export function parseReceipt(lines: ReceiptText[], now = new Date()): ReceiptDraft {
  const rows = toRows(lines), today = dayOf(now), text = rows.join('\n')
  const dated = rows.findIndex((r) => dayIn(r, today))
  // A screenshot starts with the phone's own clock, so the time next to the date goes first
  const timed = rows.map(timeIn)
  const time = (dated >= 0 ? timed[dated] ?? timed[dated + 1] : undefined)
    ?? timed.find((t, i) => t && /hora|[ap]\.?\s?m\b/iu.test(rows[i])) ?? (timed[0] ? timed.slice(1) : timed).filter(Boolean).at(-1)
  return {
    ...findAmount(rows), recipient: findRecipient(rows), reason: findReason(rows), day: dated >= 0 ? dayIn(rows[dated], today) : undefined, time,
    isInflow: /(?<!\p{L})(?:recibiste|te enviaron|te envi[oó]|te transfirieron)(?!\p{L})/iu.test(text) && !/(?<!\p{L})(?:enviaste|transferiste|pagaste)(?!\p{L})/iu.test(text),
  }
}
