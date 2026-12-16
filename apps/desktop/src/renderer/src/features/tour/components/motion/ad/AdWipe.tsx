import { easeInOutCubic } from '../../../lib/ease'

/** A colour block that sweeps across, covering a cut and then clearing it. */
export function AdWipe({
  progress,
  colour
}: {
  progress: number
  colour: string
}): React.JSX.Element {
  const p = easeInOutCubic(progress)
  // In from the left over the first half, out to the right over the second.
  const x = p < 0.5 ? -100 + p * 200 : (p - 0.5) * 200
  return (
    <div className="sd-ad-wipe" style={{ background: colour, transform: `translateX(${x}%)` }} />
  )
}
