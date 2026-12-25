import { useEffect, useRef } from 'react'
import { isNative } from '@/shared/lib/platform'
import { receiptReader } from '@/shared/lib/receiptReader'
import { useReceiptReader } from './useReceiptReader'

/** Opens the receipts that arrive with "Compartir" from another app, with Zentra closed or already open. */
export function SharedReceipts() {
  const { read } = useReceiptReader()
  const readRef = useRef(read)
  readRef.current = read
  useEffect(() => {
    if (!isNative) return
    void readRef.current('takeShared')
    const listener = receiptReader.addListener('shared', () => void readRef.current('takeShared'))
    return () => { void listener.then((l) => l.remove()) }
  }, [])
  return null
}
