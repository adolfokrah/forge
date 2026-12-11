import type { TourStepId } from '../lib/steps'
import { ChatClip } from './clips/ChatClip'
import { ArtifactsClip } from './clips/ArtifactsClip'
import { ConnectorsClip } from './clips/ConnectorsClip'

/** The pretend window for one tour step at time `t`. */
export function TourClip({ id, t }: { id: TourStepId; t: number }): React.JSX.Element {
  if (id === 'chat') return <ChatClip t={t} />
  if (id === 'artifacts') return <ArtifactsClip t={t} />
  return <ConnectorsClip t={t} />
}
