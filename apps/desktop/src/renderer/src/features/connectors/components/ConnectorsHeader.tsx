import { Icon } from '@renderer/components/ui/Icon'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@renderer/components/ui/input-group'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { PILL } from '../lib/classes'

/** The Connectors page's top (frames: .hd): title, what connectors are for, search and categories. */
export function ConnectorsHeader({
  query,
  setQuery,
  categories,
  category,
  setCategory
}: {
  query: string
  setQuery: (query: string) => void
  categories: string[]
  category: string | null
  setCategory: (category: string | null) => void
}): React.JSX.Element {
  return (
    <div className="app-drag flex-none">
      <h1 className="text-[30px] leading-[1.2] font-normal tracking-[-0.03em] text-paper">
        Connectors
      </h1>
      <p className="mt-1 mb-[14px] max-w-[60ch] text-[14.5px] leading-[1.6] text-text-muted">
        Give this project new powers: a database, payments, email, your issues. Add one and just ask
        for it in the chat.
      </p>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <InputGroup className="h-8 w-[220px] rounded-[8px] border-line bg-ink-2 shadow-none dark:bg-ink-2">
          <InputGroupAddon className="pl-[10px] text-text-faint">
            <Icon name="search" className="size-[14px]" />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search connectors"
            aria-label="Search connectors"
            className="text-[13.5px] placeholder:text-text-faint"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </InputGroup>
        <ToggleGroup
          type="single"
          spacing={0.5}
          aria-label="Category"
          value={category ?? 'all'}
          onValueChange={(v) => v && setCategory(v === 'all' ? null : v)}
          className="flex-wrap"
        >
          <ToggleGroupItem value="all" className={PILL}>
            All
          </ToggleGroupItem>
          {categories.map((c) => (
            <ToggleGroupItem key={c} value={c} className={PILL}>
              {c}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </div>
  )
}
