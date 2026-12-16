import type { BrandId } from '../lib/brands'
import type { TourStepId } from '../lib/steps'
import { ChatClip } from './clips/ChatClip'
import { ArtifactsClip } from './clips/ArtifactsClip'
import { MotionClip } from './clips/MotionClip'
import { PhoneClip } from './clips/PhoneClip'

/** The pretend window for one tour step at time `t` (the websites clip in a brand's colours). */
export function TourClip({
  id,
  t,
  brand,
  assets
}: {
  id: TourStepId
  t: number
  brand?: BrandId
  assets?: string | null
}): React.JSX.Element {
  if (id === 'chat') return <ChatClip t={t} brand={brand} assets={assets} />
  if (id === 'artifacts') return <ArtifactsClip t={t} />
  if (id === 'motion') return <MotionClip t={t} />
  return <PhoneClip t={t} />
}
