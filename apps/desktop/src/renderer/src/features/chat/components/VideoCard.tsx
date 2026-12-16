import { useVideoCard } from '../hooks/useVideoCard'
import { VideoCardView } from './VideoCardView'

/** A video the AI made while the person was on another tab: its still and name; opens it in Motion. */
export function VideoCard({
  projectId,
  id,
  ready
}: {
  projectId: string
  id: string
  ready: boolean
}): React.JSX.Element {
  const { poster, loading, name, open } = useVideoCard({ projectId, id, ready })
  return (
    <VideoCardView
      name={name}
      loading={loading}
      onOpen={open}
      picture={
        poster ? (
          <img src={poster} alt="" className="absolute inset-0 block size-full object-cover" />
        ) : null
      }
    />
  )
}
