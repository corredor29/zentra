import { describe, expect, it } from 'vitest'
import { parseReceipt, type ReceiptText } from './receipt'

const NOW = new Date('2026-12-24T18:00:00Z')
/** Each row is one height; "|" separates columns, which the reader returns as different lines. */
const receipt = (...rows: string[]): ReceiptText[] => rows.flatMap((row, i) => row.split('|').map((text, c) => ({ text, left: c * 500, top: i * 60 + c * 3, bottom: i * 60 + 40 + c * 3 })))
const read = (...rows: string[]) => parseReceipt(receipt(...rows).reverse(), NOW)

describe('leer un comprobante', () => {
  it('con etiquetas a la izquierda y valores a la derecha', () => {
    expect(read('9:41', '¡Transferencia exitosa!', '$ 45.900', 'Para|Juan Perez', 'Banco|Nequi', 'Llave|3001234567', 'Fecha|23 dic 2026, 8:15 p. m.', 'Mensaje|Mercado de la semana', 'Costo de la transferencia|$ 0'))
      .toEqual({ amount: 45_900, recipient: 'Juan Perez', reason: 'Mercado de la semana', day: '2026-12-23', time: '20:15', isInflow: false, isAmountDoubtful: false })
  })
  it('con cada valor debajo de su etiqueta', () => {
    expect(read('Enviaste', '$20.000,00', 'Destinatario', 'MARIA LOPEZ', 'Número de cuenta', '123456789', 'Fecha', '05/12/2026', 'Hora', '14:32', 'Descripción', 'Almuerzo', 'Saldo disponible', '$ 900.000'))
      .toEqual({ amount: 20_000, recipient: 'Maria Lopez', reason: 'Almuerzo', day: '2026-12-05', time: '14:32', isInflow: false, isAmountDoubtful: false })
  })
  it('en una sola frase', () => {
    expect(read('Transferiste $1.250.000 a Ana Ruiz', 'el 1 de diciembre de 2026 a las 07:05 a.m.')).toMatchObject({ amount: 1_250_000, recipient: 'Ana Ruiz', day: '2026-12-01', time: '07:05' })
  })
  it('usa el total y no la comisión, aunque el lector confunda $ con S', () => {
    expect(read('S 80.000', 'Comisión|$ 6.500', 'Comercio: Éxito Laureles')).toMatchObject({ amount: 80_000, recipient: 'Éxito Laureles' })
  })
  it('arregla los espacios y las letras O dentro del monto, y no propone uno absurdo', () => {
    for (const text of ['$ 45.9 00', '$ 45 . 900', '$ 45.90O', '$45.9OO', '$ 45 900']) expect(read(text).amount).toBe(45_900)
    expect(read('$ 45.9000')).toMatchObject({ amount: 45_900, isAmountDoubtful: true })
    expect(read('$ 1.250.000')).toMatchObject({ amount: 1_250_000, isAmountDoubtful: false })
    expect(read('$ 45.9').amount).toBeUndefined()
  })
  it('sin año toma la fecha más reciente que ya pasó', () => {
    expect(read('28 de diciembre').day).toBe('2025-12-28')
    expect(read('Dic 20 10:05').day).toBe('2026-12-20')
  })
  it('deja vacío lo que no encuentra en vez de inventarlo', () => {
    expect(read('9:41', 'Compartir', 'Volver al inicio')).toEqual({ amount: undefined, recipient: undefined, reason: undefined, day: undefined, time: undefined, isInflow: false, isAmountDoubtful: false })
    expect(read('Para', 'Cuenta de ahorros', 'Fecha|45/13/2026')).toMatchObject({ recipient: undefined, day: undefined })
  })
  it('avisa cuando es dinero recibido', () => expect(read('Recibiste $50.000', 'De|Ana Ruiz').isInflow).toBe(true))
})
