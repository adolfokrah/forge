import { useAppCard } from '../hooks/useAppCard'
import { AppCardView } from './AppCardView'

/** The mobile app changed while its QR code wasn't showing: opens it, to try on the phone. */
export function AppCard({ projectId }: { projectId: string }): React.JSX.Element {
  const { open } = useAppCard(projectId)
  return <AppCardView onOpen={open} />
}
