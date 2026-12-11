import { useState } from 'react'

/** The board's short hint (each says when it goes) and its error (it stays until clicked). */
export function useNotices(): {
  hint: string | null
  setHint: (hint: string | null) => void
  error: string | null
  setError: (error: string | null) => void
} {
  const [error, setError] = useState<string | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  return { hint, setHint, error, setError }
}
