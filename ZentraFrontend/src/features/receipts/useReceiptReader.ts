import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { parseReceipt } from '@/local/receipt'
import { receiptReader } from '@/shared/lib/receiptReader'
import { useSignals } from '@/shared/ui'

/** Reads a receipt and opens the form with what it found. The picture itself never reaches this side. */
export function useReceiptReader() {
  const navigate = useNavigate()
  const { push } = useSignals()
  const [reading, setReading] = useState(false)

  const read = useCallback(async (source: 'pick' | 'takeShared') => {
    setReading(true)
    try {
      const { lines } = await receiptReader[source]()
      if (lines) navigate('/receipts/new', { state: { draft: parseReceipt(lines), key: crypto.randomUUID() } })
    } catch (e) {
      push({ kind: 'DailyLimitUpdated', tone: 'danger', title: 'No pudimos leer el comprobante', body: e instanceof Error ? e.message : undefined })
    } finally { setReading(false) }
  }, [navigate, push])

  return { read, reading }
}
