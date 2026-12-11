import { useState } from 'react'
import type { Version } from '@shared/models'

/** The version being previewed in the History tab, if any. */
export function useHistoryView(): {
  previewing: Version | null
  setPreviewing: (v: Version | null) => void
} {
  const [previewing, setPreviewing] = useState<Version | null>(null)
  return { previewing, setPreviewing }
}
