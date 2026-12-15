import { useUpdateItem } from '@renderer/components/layout/hooks/useUpdateItem'
import { updateCard, type UpdateCard } from '../lib/update-card'

/** The sidebar's update card and its button: restart to install, or open the download. */
export function useSidebarUpdate(): { card: UpdateCard | null; act: () => void } {
  const { s, asked, install } = useUpdateItem()
  const card = updateCard(s, asked)
  const act = (): void => {
    if (card?.action === 'install') install()
    if (card?.action === 'download' && s.state === 'manual') window.open(s.url, '_blank')
  }
  return { card, act }
}
