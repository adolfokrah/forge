import { useState } from 'react'
import type { Section } from '../lib/constants'

/** Which Neon section is shown. */
export function useNeonView(): { section: Section; setSection: (s: Section) => void } {
  const [section, setSection] = useState<Section>('database')
  return { section, setSection }
}
