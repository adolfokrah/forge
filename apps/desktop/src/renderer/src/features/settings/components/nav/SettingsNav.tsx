import { MagnifyingGlass as Search } from '@phosphor-icons/react'
import type { Project } from '@shared/models'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@renderer/components/ui/input-group'
import type { NavGroup } from '../../lib/settings-nav'
import { SettingsNavGroup } from './SettingsNavGroup'

/** The Settings nav: the search box, then Forge's, the project's and Billing's pages. */
export function SettingsNav({
  searchRef,
  query,
  setQuery,
  onSearchKeyDown,
  groups,
  current,
  project,
  go
}: {
  searchRef: React.RefObject<HTMLInputElement | null>
  query: string
  setQuery: (query: string) => void
  onSearchKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
  groups: NavGroup[]
  /** The page shown; null while searching. */
  current: string | null
  project: Project | null
  go: (id: string) => void
}): React.JSX.Element {
  return (
    <nav
      aria-label="Settings sections"
      className="h-full overflow-y-auto bg-ink px-[10px] pt-[calc(18px+var(--shell-top))] pb-[18px]"
    >
      <InputGroup className="mb-2 h-8 rounded-[8px] border-line bg-ink-2 px-[10px] shadow-none dark:bg-ink-2">
        <InputGroupAddon className="p-0 text-text-faint">
          <Search className="size-[14px]" />
        </InputGroupAddon>
        <InputGroupInput
          ref={searchRef}
          type="search"
          placeholder="Search settings"
          aria-label="Search settings"
          className="h-auto p-0 text-[13.5px] text-paper placeholder:text-text-faint md:text-[13.5px] [&::-webkit-search-cancel-button]:appearance-none"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onSearchKeyDown}
        />
      </InputGroup>
      {groups.map((g) => (
        <SettingsNavGroup
          key={g.id}
          group={g}
          current={current}
          project={g.id === 'project' ? project : null}
          go={go}
        />
      ))}
    </nav>
  )
}
