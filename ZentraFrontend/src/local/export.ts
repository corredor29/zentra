import type { MonthReport } from './report'

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
export const monthTitle = (r: { year: number; month: number }) => `${MONTHS[r.month - 1]} ${r.year}`
const cop = (n: number) => `${n < 0 ? '-' : ''}$ ${Math.round(Math.abs(n)).toLocaleString('es-CO').replace(/\s/g, ' ')}`
const at = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', hour12: false, ...options }).format(new Date(iso))
const dayText = (iso: string) => at(iso, { year: 'numeric', month: '2-digit', day: '2-digit' })
const timeText = (iso: string) => at(iso, { hour: '2-digit', minute: '2-digit' })

// ---- Excel: a .xlsx is a ZIP of small XML files ----
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc32 = (bytes: Uint8Array) => { let c = 0xffffffff; for (const b of bytes) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }

/** Files stored without compression. */
function zip(files: [name: string, content: string][]): Uint8Array {
  const text = new TextEncoder(), parts: Uint8Array[] = [], directory: Uint8Array[] = []
  let offset = 0
  const record = (size: number, write: (v: DataView) => void) => { const b = new Uint8Array(size); write(new DataView(b.buffer)); return b }
  for (const [name, content] of files) {
    const path = text.encode(name), data = text.encode(content), crc = crc32(data)
    const common = (v: DataView, from: number) => { v.setUint16(from, 20, true); v.setUint16(from + 8, 0x21, true); v.setUint32(from + 10, crc, true); v.setUint32(from + 14, data.length, true); v.setUint32(from + 18, data.length, true); v.setUint16(from + 22, path.length, true) }
    parts.push(record(30, (v) => { v.setUint32(0, 0x04034b50, true); common(v, 4) }), path, data)
    directory.push(record(46, (v) => { v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); common(v, 6); v.setUint32(42, offset, true) }), path)
    offset += 30 + path.length + data.length
  }
  const size = directory.reduce((n, p) => n + p.length, 0)
  const end = record(22, (v) => { v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, offset, true) })
  return concat([...parts, ...directory, end])
}
function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) { out.set(p, at); at += p.length }
  return out
}

type Cell = string | number | null
// eslint-disable-next-line no-control-regex
const xml = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const sheet = (widths: number[], rows: Cell[][]) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${
  widths.map((w, k) => `<col min="${k + 1}" max="${k + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${
  rows.map((row, r) => `<row r="${r + 1}">${row.map((c, k) => {
    const ref = `${String.fromCharCode(65 + k)}${r + 1}`
    if (c === null) return ''
    return typeof c === 'number' ? `<c r="${ref}" s="1"><v>${c}</v></c>` : `<c r="${ref}" t="inlineStr"${r === 0 ? ' s="2"' : ''}><is><t xml:space="preserve">${xml(c)}</t></is></c>`
  }).join('')}</row>`).join('')}</sheetData></worksheet>`

export function reportToXlsx(r: MonthReport): Uint8Array {
  const sheets: [string, string][] = [
    ['Resumen', sheet([30, 18, 18, 18], [
      [monthTitle(r), 'Gastado', 'Mes anterior', 'Sobre'],
      ...r.categories.map((c): Cell[] => [c.name, c.spent, c.previousSpent, c.limit]),
      ['Total gastado', r.spent, r.previousSpent, null], ['Cuotas de deuda', r.debtPaid], ['Ahorro para metas', r.saved], ['Ingresos recibidos', r.receivedIncome],
    ])],
    ['Personas', sheet([34, 18, 10], [['Persona o comercio', 'Total', 'Pagos'], ...r.people.map((p): Cell[] => [p.name, p.total, p.count])])],
    ['Movimientos', sheet([12, 8, 34, 34, 22, 20, 16], [
      ['Fecha', 'Hora', 'Persona o descripción', 'Motivo', 'Sobre', 'Cuenta', 'Monto'],
      ...r.movements.map((m): Cell[] => [dayText(m.occurredAt), timeText(m.occurredAt), m.description, m.reason, m.category, m.account, m.amount]),
    ])],
  ]
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
  const rel = (id: number, type: string, target: string) => `<Relationship Id="rId${id}" Type="${office}/${type}" Target="${target}"/>`
  const rels = (body: string) => `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${body}</Relationships>`
  const kind = 'application/vnd.openxmlformats-officedocument.spreadsheetml'
  return zip([
    ['[Content_Types].xml', `${head}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${kind}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${kind}.styles+xml"/>${sheets.map((_, k) => `<Override PartName="/xl/worksheets/sheet${k + 1}.xml" ContentType="${kind}.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', rels(rel(1, 'officeDocument', 'xl/workbook.xml'))],
    ['xl/workbook.xml', `${head}<workbook xmlns="${main}" xmlns:r="${office}"><sheets>${sheets.map(([name], k) => `<sheet name="${name}" sheetId="${k + 1}" r:id="rId${k + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', rels(sheets.map((_, k) => rel(k + 1, 'worksheet', `worksheets/sheet${k + 1}.xml`)).join('') + rel(sheets.length + 1, 'styles', 'styles.xml'))],
    ['xl/styles.xml', `${head}<styleSheet xmlns="${main}"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf numFmtId="164" xfId="0" applyNumberFormat="1"/><xf fontId="1" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...sheets.map(([, content], k): [string, string] => [`xl/worksheets/sheet${k + 1}.xml`, content]),
  ])
}

// ---- PDF: text and rules with the fonts every reader has ----
const PAGE = { width: 595, height: 842, margin: 48 }
/** Helvetica widths of the characters an amount uses; the rest is estimated to cut long names. */
const WIDTHS: Record<string, number> = { ' ': 278, '.': 278, ',': 278, '-': 333, '$': 556, '%': 889 }
const widthOf = (s: string, size: number) => [...s].reduce((w, c) => w + (WIDTHS[c] ?? (/[ilj'|]/.test(c) ? 240 : /[mwMW]/.test(c) ? 860 : /[A-ZÁÉÍÓÚÑ]/.test(c) ? 700 : 556)), 0) * size / 1000
const fit = (s: string, max: number, size: number) => { if (widthOf(s, size) <= max) return s; let t = s; while (t && widthOf(`${t}...`, size) > max) t = t.slice(0, -1); return `${t.trimEnd()}...` }
/** Latin-1 covers Spanish; anything else (an emoji in a reason) becomes "?". */
const pdfText = (s: string) => [...s.normalize('NFC')].map((c) => { const n = c.codePointAt(0)!; return n > 255 ? '?' : n < 32 ? ' ' : c }).join('').replace(/[\\()]/g, '\\$&')

export function reportToPdf(r: MonthReport): Uint8Array {
  const pages: string[] = []
  let page = '', y = 0
  const right = PAGE.width - PAGE.margin
  const open = () => { page = ''; y = PAGE.height - PAGE.margin }
  const close = () => { pages.push(page) }
  const room = (height: number) => { if (y - height < PAGE.margin) { close(); open() } }
  const text = (s: string, x: number, size: number, bold = false, gray = 0) => { page += `BT /F${bold ? 2 : 1} ${size} Tf ${gray} g ${x.toFixed(2)} ${y.toFixed(2)} Td (${pdfText(s)}) Tj ET\n` }
  const rightText = (s: string, x: number, size: number, bold = false, gray = 0) => text(s, x - widthOf(s, size), size, bold, gray)
  const rule = () => { page += `0.85 G 0.6 w ${PAGE.margin} ${(y - 6).toFixed(2)} m ${right} ${(y - 6).toFixed(2)} l S\n` }
  const heading = (s: string, columns: [string, number][] = []) => {
    room(64); y -= 30; text(s, PAGE.margin, 13, true); for (const [c, x] of columns) rightText(c, x, 9, false, 0.4); rule(); y -= 20
  }
  const line = (label: string, values: [string, number][], bold = false) => {
    room(18); text(fit(label, values[0][1] - widthOf(values[0][0], 10) - PAGE.margin - 12, 10), PAGE.margin, 10, bold)
    for (const [v, x] of values) rightText(v, x, 10, bold); y -= 17
  }

  open()
  y -= 14; text(`Zentra: ${monthTitle(r)}`, PAGE.margin, 20, true); y -= 18
  text(r.isPartial ? `Del 1 al ${r.untilDay}. El mes anterior se compara hasta el mismo día.` : 'Mes completo.', PAGE.margin, 10, false, 0.4)
  heading('Resumen')
  line('Gastado', [[cop(r.spent), right]], true)
  if (r.previousSpent !== null) line('Gastado el mes anterior', [[cop(r.previousSpent), right]])
  line('Cuotas de deuda', [[cop(r.debtPaid), right]]); line('Ahorro para metas', [[cop(r.saved), right]]); line('Ingresos recibidos', [[cop(r.receivedIncome), right]])
  if (r.categories.length) {
    heading('Por sobre', [['Sobre', 340], ['Mes anterior', 445], ['Gastado', right]])
    for (const c of r.categories) line(c.name, [[c.limit === null ? '-' : cop(c.limit), 340], [cop(c.previousSpent), 445], [cop(c.spent), right]])
  }
  if (r.people.length) {
    heading('Por persona o comercio', [['Pagos', 445], ['Total', right]])
    for (const p of r.people) line(p.name, [[String(p.count), 445], [cop(p.total), right]])
  }
  if (r.movements.length) {
    heading('Movimientos')
    for (const m of r.movements) {
      room(30)
      line(`${dayText(m.occurredAt).split('-').reverse().join('/')}  ${m.description}`, [[cop(m.amount), right]])
      y += 4; text(fit([m.category, m.reason].filter(Boolean).join(' - '), right - PAGE.margin - 60, 8.5), PAGE.margin + 58, 8.5, false, 0.4); y -= 16
    }
  }
  close()

  const latin1 = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0))
  const kids = pages.map((_, k) => `${5 + k * 2} 0 R`).join(' ')
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`,
    ...['Helvetica', 'Helvetica-Bold'].map((f) => `<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`),
    ...pages.flatMap((content, k) => {
      const footer = `BT /F1 8 Tf 0.5 g ${PAGE.margin} 28 Td (P\u00e1gina ${k + 1} de ${pages.length}) Tj ET\n`
      return [
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + k * 2} 0 R >>`,
        `<< /Length ${content.length + footer.length} >>\nstream\n${content}${footer}endstream`,
      ]
    }),
  ]
  let body = '%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n'
  const offsets = objects.map((o, k) => { const at = body.length; body += `${k + 1} 0 obj\n${o}\nendobj\n`; return at })
  const start = body.length
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`
  return latin1(body)
}
