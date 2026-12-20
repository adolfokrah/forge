import { CheckCircle } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'

/** The domain is done: it says so, with the address and a way to open it. */
export function DomainLiveCard({
  hostname,
  also = '',
  onOpen
}: {
  hostname: string
  /** The other half of its pair (www or bare), live with it. */
  also?: string
  onOpen: () => void
}): React.JSX.Element {
  return (
    <div
      role="status"
      className="ml-[34px] flex items-center gap-[10px] rounded-[10px] border border-line bg-ink-3 px-3 py-[10px]"
    >
      <CheckCircle className="size-[18px] flex-none text-git-added-fg" weight="fill" />
      <div className="min-w-0 flex-1">
        <b className="block text-[13.5px] font-medium">
          {also ? `${hostname} and ${also} are live` : `${hostname} is live`}
        </b>
        <small className="block truncate text-[12.5px] text-text-faint">https://{hostname}</small>
      </div>
      <Button size="sm" variant="outline" onClick={onOpen}>
        Open
      </Button>
    </div>
  )
}
