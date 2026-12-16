import { CaretRight as ChevronRight, DeviceMobile } from '@phosphor-icons/react'
import { Item } from '@renderer/components/ui/item'
import { showSite } from '@renderer/features/preview/lib/show-site'

/** The phone app changed while its QR code wasn't showing: opens it, to try on the phone. */
export function AppCard({ projectId }: { projectId: string }): React.JSX.Element {
  return (
    <Item
      asChild
      variant="outline"
      className="mt-[4px] flex w-full items-center gap-[12px] rounded-[12px] border-line bg-ink-2 px-[12px] py-[10px] text-left hover:border-text-faint"
    >
      <button
        type="button"
        title="Show the code to open it on your phone"
        onClick={() => showSite(projectId)}
      >
        <span className="grid size-9 flex-none place-items-center rounded-[9px] bg-ink-3 text-paper">
          <DeviceMobile className="size-[18px]" />
        </span>
        <span className="min-w-0 text-[13.5px]">
          <b className="block truncate font-medium">Your app</b>
          <small className="block truncate text-[12.5px] text-text-faint">
            It updates by itself in Expo Go
          </small>
        </span>
        <span className="ml-auto flex flex-none items-center gap-[5px] text-[13px] text-text-muted">
          Open on your phone <ChevronRight className="size-3" />
        </span>
      </button>
    </Item>
  )
}
