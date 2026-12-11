import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { PROJECT_SECTIONS } from '../sections'
import { ADMIN_SECTION, BILLING_SECTIONS, SECTIONS } from '../lib/settings-sections'

/** The Settings sidebar: the search box, then each page's sections. */
export function SettingsNav({
  search,
  query,
  setQuery,
  searching,
  current,
  inProject,
  admin,
  go
}: {
  search: React.RefObject<HTMLInputElement | null>
  query: string
  setQuery: (query: string) => void
  searching: boolean
  current: string
  inProject: boolean
  admin: boolean
  go: (id: string) => void
}): React.JSX.Element {
  const navRow = (s: { id: string; icon: string; title: string }): React.JSX.Element => (
    <div
      key={s.id}
      role="button"
      tabIndex={0}
      className={cn('row', !searching && current === s.id && 'selected')}
      onClick={() => go(s.id)}
      onKeyDown={(e) => e.key === 'Enter' && go(s.id)}
    >
      <Icon name={s.icon} size={14} />
      {s.title}
    </div>
  )

  return (
    <nav className="settings-nav" aria-label="Settings sections">
      <div className="settings-search">
        <input
          ref={search}
          className="input"
          type="search"
          placeholder="Search settings"
          aria-label="Search settings"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && query) {
              e.preventDefault()
              e.stopPropagation()
              setQuery('')
            }
          }}
        />
      </div>
      {inProject && (
        <>
          <div className="settings-group">Website</div>
          {PROJECT_SECTIONS.map(navRow)}
        </>
      )}
      <div className="settings-group">Forge</div>
      {SECTIONS.map(navRow)}
      {admin && navRow(ADMIN_SECTION)}
      <div className="settings-group">Billing</div>
      {BILLING_SECTIONS.map(navRow)}
    </nav>
  )
}
