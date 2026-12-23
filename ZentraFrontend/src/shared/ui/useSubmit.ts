import { useState } from 'react'

/** Runs a form action once at a time and keeps the message of its last failure. */
export function useSubmit(action: () => Promise<void>, fallbackError: string) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const submit = async () => {
    if (saving) return
    setSaving(true); setError(undefined)
    try { await action() } catch (e) {
      setError(e instanceof Error ? e.message : fallbackError)
    } finally { setSaving(false) }
  }
  return { saving, error, submit }
}
