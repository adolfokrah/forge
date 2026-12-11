import { BODIES } from './section-bodies'

/** A Settings section's contents. */
export function SectionBody({ id }: { id: string }): React.JSX.Element | null {
  return BODIES[id]?.() ?? null
}
