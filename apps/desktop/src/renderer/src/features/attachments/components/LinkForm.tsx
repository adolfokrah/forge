import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from '@renderer/components/ui/input-group'

/** The website link field, in place under "Website link" (.lf): https://, the address, Add. */
export function LinkForm({
  link,
  setLink,
  onSubmit
}: {
  link: string
  setLink: (text: string) => void
  onSubmit: (e: React.FormEvent) => void
}): React.JSX.Element {
  return (
    <form onSubmit={onSubmit} className="mr-[8px] mb-[6px] ml-[42px]">
      <InputGroup className="h-8 rounded-[7px] border-text-faint bg-ink dark:bg-ink">
        <InputGroupAddon className="pr-0 pl-[10px] text-[13.5px] font-normal text-text-faint">
          https://
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Website link"
          autoFocus
          placeholder="example.com"
          value={link.replace(/^https?:\/\//i, '')}
          // Typing here must not jump around the menu (it moves by letters).
          onKeyDown={(e) => e.stopPropagation()}
          onChange={(e) => setLink(e.target.value)}
          className="h-8 px-[2px] text-[13.5px] placeholder:text-text-dim"
        />
        <InputGroupAddon align="inline-end" className="pr-[4px]">
          <InputGroupButton
            type="submit"
            disabled={!link.trim()}
            className="h-6 rounded-[6px] bg-paper px-[10px] text-[13px] font-medium text-ink hover:bg-paper/90 hover:text-ink"
          >
            Add
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}
