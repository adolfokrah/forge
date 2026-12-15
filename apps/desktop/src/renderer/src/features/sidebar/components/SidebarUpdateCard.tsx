import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { useSidebarUpdate } from '../hooks/useSidebarUpdate'

/** Forge's own update at the bottom of the sidebar, when there is something to say. */
export function SidebarUpdateCard(): React.JSX.Element | null {
  const { card, act } = useSidebarUpdate()
  if (!card) return null
  return (
    <button
      type="button"
      disabled={!card.action}
      onClick={act}
      className={cn(
        'flex w-full items-start gap-2.5 rounded-[10px] border border-line bg-ink-3 px-2.5 py-2 text-left text-[12px] text-paper',
        card.action && 'hover:border-line-soft'
      )}
    >
      <Icon name={card.icon} spin={card.spin} size={15} className="mt-px text-brand" />
      <span className="min-w-0">
        <b className="block font-medium">{card.title}</b>
        {card.detail && <small className="block text-[11px] text-text-faint">{card.detail}</small>}
      </span>
    </button>
  )
}
