import { Button } from '@renderer/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@renderer/components/ui/input-group'
import { Spinner } from '@renderer/components/ui/spinner'

/** "Your domain": https:// and the name, then Connect (frames: .lbl, .inrow). */
export function DomainAddField({
  label,
  host,
  setHost,
  busy,
  add
}: {
  label: string
  host: string
  setHost: (host: string) => void
  busy: boolean
  add: () => void
}): React.JSX.Element {
  return (
    <div>
      <label htmlFor="own-domain" className="mb-[6px] block text-[13px] text-text-muted">
        {label}
      </label>
      <div className="flex gap-2">
        <InputGroup className="h-[38px] rounded-[8px] border-line bg-ink shadow-none has-[[data-slot=input-group-control]:focus-visible]:border-text-faint has-[[data-slot=input-group-control]:focus-visible]:ring-[3px] has-[[data-slot=input-group-control]:focus-visible]:ring-brand/20 dark:bg-ink">
          <InputGroupAddon className="pr-0 pl-3 text-[14.5px] font-normal text-text-faint">
            https://
          </InputGroupAddon>
          <InputGroupInput
            id="own-domain"
            value={host}
            placeholder="bakery.com or shop.bakery.com"
            autoFocus
            disabled={busy}
            className="h-full pl-0! text-[14.5px] text-paper placeholder:text-text-faint"
            onChange={(e) => setHost(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && host.trim() && add()}
          />
        </InputGroup>
        <Button className="h-[38px]" size="sm" disabled={busy || !host.trim()} onClick={add}>
          {busy && <Spinner className="size-[14px]" />} Connect
        </Button>
      </div>
      <small className="mt-[6px] block text-[13px] text-text-faint">
        Use your main domain (bakery.com) or a subdomain (shop.bakery.com).
      </small>
    </div>
  )
}
