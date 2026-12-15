import { useState } from 'react'
import { openConnectorLink } from '@renderer/queries/connectors'
import { NEON_SITE, type Section } from '../lib/constants'

/** Which Neon section is shown, and opening Neon itself. */
export function useNeonView(): {
  section: Section
  setSection: (s: Section) => void
  openNeon: () => void
} {
  const [section, setSection] = useState<Section>('database')
  return { section, setSection, openNeon: () => void openConnectorLink('neon', NEON_SITE) }
}
