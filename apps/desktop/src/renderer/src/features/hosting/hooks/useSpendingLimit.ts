import { useState } from 'react'
import type { BillingUsage } from '@shared/models'
import { setSpendingCap } from '@renderer/queries/hosting'

/** Pro's spending limit: the typed dollars, and saving or removing it. */
export function useSpendingLimit(
  usage: BillingUsage,
  onChanged: () => void
): {
  dollars: string
  setDollars: (dollars: string) => void
  busy: boolean
  error: string | null
  save: (cents: number | null) => Promise<void>
  value: number
  valid: boolean
} {
  const [dollars, setDollars] = useState(usage.cap === null ? '' : String(usage.cap / 100))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const save = async (cents: number | null): Promise<void> => {
    setBusy(true)
    setError(null)
    const r = await setSpendingCap(cents)
    setBusy(false)
    if (!r.success) return setError(r.error.message)
    if (cents === null) setDollars('')
    onChanged()
  }
  const value = Number(dollars)
  const valid = dollars.trim() !== '' && Number.isFinite(value) && value >= 0 && value <= 10_000
  return { dollars, setDollars, busy, error, save, value, valid }
}
