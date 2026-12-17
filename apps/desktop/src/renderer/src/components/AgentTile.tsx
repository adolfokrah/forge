import { useAgentTile } from '@renderer/hooks/useAgentTile'

/** An AI helper's square brand tile. */
export function AgentTile({
  id,
  ...img
}: { id: string } & Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'>): React.JSX.Element {
  const src = useAgentTile(id)
  return <img src={src} {...img} />
}
