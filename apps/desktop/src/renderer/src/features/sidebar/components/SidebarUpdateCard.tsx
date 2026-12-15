import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { useSidebarUpdate } from '../hooks/useSidebarUpdate'

/** Forge's own update at the bottom of the sidebar, when there is something to say. */
export function SidebarUpdateCard(): React.JSX.Element | null {
  const { card, act } = useSidebarUpdate()
  if (!card) return null
  return (
    <Button
      variant="outline"
      disabled={!card.action}
      onClick={act}
      className={cn(
        'h-auto w-full items-start justify-start gap-2.5 rounded-[10px] border-line bg-ink-3 px-2.5 py-2 text-left text-[13px] font-normal whitespace-normal text-paper hover:bg-ink-3 disabled:opacity-100',
        card.action && 'hover:border-line-soft'
      )}
    >
      <Icon name={card.icon} spin={card.spin} className="mt-px size-[15px] text-brand" />
      <span className="min-w-0">
        <b className="block font-medium">{card.title}</b>
        {card.detail && <small className="block text-[12px] text-text-faint">{card.detail}</small>}
      </span>
    </Button>
  )
}
