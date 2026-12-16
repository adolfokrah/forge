import { Icon } from '@renderer/components/ui/Icon'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@renderer/components/ui/input-group'

/** The address field before the site's tab opens (the preview is starting). */
export function EmptyAddress(): React.JSX.Element {
  return (
    <InputGroup className="h-7 min-w-0 flex-1 rounded-[7px] border-line bg-ink shadow-none dark:bg-ink">
      <InputGroupAddon className="py-0 pl-[10px]">
        <Icon name="globe" className="size-[13px] text-text-faint" />
      </InputGroupAddon>
      <InputGroupInput
        className="h-full px-2 pl-2 text-[14px] placeholder:text-text-faint"
        aria-label="Address"
        placeholder="Your site’s address shows here once it runs"
        disabled
      />
    </InputGroup>
  )
}
