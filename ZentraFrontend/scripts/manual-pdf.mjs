// Builds the user manual as a PDF: node scripts/manual-pdf.mjs <output.pdf> [path to Edge or Chrome]
// Needs the dev server running. The screenshots use made-up data (manual-demo.json).
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { MANUAL } from '../src/pages/manual/manual.ts'

const APP = 'http://localhost:5173', PORT = 9333
const out = resolve(process.argv[2] ?? 'manual.pdf')
const browser = process.argv[3] ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const { data } = JSON.parse(readFileSync(new URL('./manual-demo.json', import.meta.url), 'utf8'))
const db = Object.fromEntries(Object.entries(data).flatMap(([collection, rows]) => rows.map((r) => [`${collection}/${r.id}`, { collection, id: r.id, json: JSON.stringify(r) }])))
const today = '2026-12-24T14:30:00Z'

const click = (text) => `[...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(${JSON.stringify(text)})).click()`
const type = (label, value) => `(() => { const i = [...document.querySelectorAll('input')].find((x) => (x.closest('label,div')?.textContent ?? '').includes(${JSON.stringify(label)}) || x.placeholder.includes(${JSON.stringify(label)}) || x.getAttribute('aria-label')?.includes(${JSON.stringify(label)}));
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(value)}); i.dispatchEvent(new Event('input', { bubbles: true })) })()`
const SHOTS = {
  inicio: { path: '/' },
  'nuevo-gasto': { path: '/transactions/new', run: [type('gastaste', '18500')] },
  comprobante: { path: '/receipts/new', run: [type('Monto', '45900'), type('Persona', 'Camila Rojas'), type('Almuerzo', 'Almuerzo del viernes')] },
  editar: { path: '/transactions', run: [click('Camila Rojas')] },
  'mes-nuevo': { path: '/', now: '2027-01-02T14:30:00Z' },
  fijos: { path: '/fixed' }, reporte: { path: '/report' }, deben: { path: '/loans' },
}

const profile = mkdtempSync(join(tmpdir(), 'zentra-manual-'))
const child = spawn(browser, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

async function connect() {
  let target
  for (let k = 0; k < 40 && !target; k++) { await wait(250); target = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => undefined) }
  if (!target) throw new Error('The browser did not start.')
  const ws = new WebSocket(target.webSocketDebuggerUrl), pending = new Map()
  let id = 0
  await new Promise((r) => { ws.onopen = r })
  ws.onmessage = ({ data: raw }) => { const m = JSON.parse(raw); const p = pending.get(m.id); if (p) { pending.delete(m.id); if (m.error) p.reject(new Error(m.error.message)); else p.resolve(m.result) } }
  return (method, params = {}) => new Promise((resolve, reject) => { pending.set(++id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })) })
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const list = (tag, items) => (items ? `<${tag}>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>` : '')
const page = (shots, font, logo) => `<!doctype html><html lang="es"><meta charset="utf-8"><title>Manual de usuario de Zentra</title><style>
@font-face{font-family:Figtree;src:url(data:font/woff2;base64,${font});font-weight:300 900}
@page{size:A4;margin:18mm 17mm}
*{box-sizing:border-box}body{margin:0;font:400 11pt/1.5 Figtree;color:#171A42}
.cover{height:258mm;margin:0;background:#1B1F4B;color:#fff;border-radius:7mm;padding:20mm 16mm;display:flex;flex-direction:column;justify-content:space-between;break-after:page}
.cover svg{width:24mm;height:24mm}.cover h1{font-size:40pt;line-height:1.05;letter-spacing:-.03em;margin:0 0 5mm}.cover p{font-size:14pt;color:#BCC1EC;margin:0;max-width:110mm}
.toc{break-after:page}.toc ol{columns:2;column-gap:12mm;padding-left:6mm;font-size:12pt;line-height:2}.toc a{color:inherit;text-decoration:none}
h2{font-size:20pt;line-height:1.2;letter-spacing:-.02em;margin:0 0 3mm;break-after:avoid}
section{break-inside:avoid;margin:0 0 11mm;display:grid;gap:9mm}section.shot{grid-template-columns:1fr 52mm;align-items:start}
section>*{min-width:0}img{width:52mm;border-radius:4mm;display:block;border:.3mm solid #C9CEEF}
p{margin:0 0 3mm}ol,ul{margin:0 0 3mm;padding-left:6mm}li{margin-bottom:1.6mm}ol li::marker{font-weight:700;color:#3A47D5}ul{color:#535988}
</style><div class="cover">${logo}<div><h1>Manual de usuario</h1><p>Zentra ${version}. Tu plata en sobres, sin internet y solo en tu teléfono.</p></div></div>
<div class="toc"><h2>Contenido</h2><ol>${MANUAL.map((s) => `<li><a href="#${s.id}">${esc(s.title)}</a></li>`).join('')}</ol></div>
${MANUAL.map((s) => `<section id="${s.id}"${s.image ? ' class="shot"' : ''}><div><h2>${esc(s.title)}</h2>${s.intro ? `<p>${esc(s.intro)}</p>` : ''}${list('ol', s.steps)}${list('ul', s.notes)}</div>${s.image ? `<img alt="" src="data:image/png;base64,${shots[s.image]}">` : ''}</section>`).join('')}</html>`

try {
  const send = await connect()
  const evaluate = async (expression) => {
    const { exceptionDetails, result } = await send('Runtime.evaluate', { expression, awaitPromise: true })
    if (exceptionDetails) throw new Error(`${expression.slice(0, 80)}: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`)
    return result.value
  }
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 851, deviceScaleFactor: 2, mobile: true })
  const shots = {}
  for (const [name, { path, run = [], now = today }] of Object.entries(SHOTS)) {
    const { identifier } = await send('Page.addScriptToEvaluateOnNewDocument', { source: `
      { const Real = Date, shift = new Real(${JSON.stringify(now)}) - Real.now()
        globalThis.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + shift) } static now() { return Real.now() + shift } } }
      localStorage.setItem('zentra-dev-db', ${JSON.stringify(JSON.stringify(db))})` })
    await send('Page.navigate', { url: APP + path })
    await wait(1800)
    for (const step of run) { await evaluate(step); await wait(700) }
    await evaluate('document.activeElement?.blur()')
    shots[name] = (await send('Page.captureScreenshot', { format: 'png' })).data
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier })
  }
  const font = readFileSync(new URL('../node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2', import.meta.url)).toString('base64')
  const logo = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8')
  const html = join(profile, 'manual.html')
  writeFileSync(html, page(shots, font, logo))
  await send('Emulation.clearDeviceMetricsOverride')
  await send('Page.navigate', { url: `file:///${html.replaceAll('\\', '/')}` })
  await wait(1500)
  const { data: pdf } = await send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, generateDocumentOutline: true, generateTaggedPDF: true })
  writeFileSync(out, Buffer.from(pdf, 'base64'))
  console.log(out)
} finally {
  child.kill()
  await wait(800)
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 })
}
