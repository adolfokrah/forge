import { X } from '@phosphor-icons/react'
import { useWhatsNewCard } from '../hooks/useWhatsNewCard'
import { WhatsNewCover } from './WhatsNewCover'

/**
 * Sits at the bottom of the sidebar after an update: "What's new in Forge" with a close cross,
 * and a picture of the change below. Clicking anywhere on the card opens the "What's new" dialog.
 */
export function WhatsNewCard(): React.JSX.Element | null {
  const { release, open, dismiss } = useWhatsNewCard()
  if (!release) return null
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="What’s new in Forge"
      onClick={open}
      // Only the card's own Enter: the Close button's Enter belongs to the button.
      onKeyDown={(e) => e.target === e.currentTarget && e.key === 'Enter' && open()}
      className="mb-2 flex cursor-pointer flex-col gap-[9px] rounded-[12px] border border-line bg-ink-3 p-2.5 hover:border-line-soft"
    >
      <div className="flex items-center justify-between pl-0.5">
        <span className="text-[13px] font-medium text-paper">What’s new in Forge</span>
        <button
          type="button"
          aria-label="Close"
          title="Close"
          onClick={(e) => {
            e.stopPropagation()
            dismiss()
          }}
          className="grid size-5 cursor-pointer place-items-center rounded-[6px] text-text-faint hover:bg-ink-hover hover:text-paper"
        >
          <X className="size-3" />
        </button>
      </div>
      <WhatsNewCover />
    </div>
  )
}
