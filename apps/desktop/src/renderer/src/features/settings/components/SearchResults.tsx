import type { Project } from '@shared/models'
import type { NavGroup } from '../lib/settings-nav'
import { SectionPage } from './SectionPage'

/** Every page the search matches, under its group's name. */
export function SearchResults({
  results,
  query,
  project
}: {
  results: NavGroup[]
  query: string
  project: Project | null
}): React.JSX.Element {
  if (!results.length)
    return <p className="text-[13.5px] text-text-muted">No settings match “{query.trim()}”.</p>
  return (
    <div className="flex flex-col gap-10">
      {results.map((g) => (
        <div key={g.id} className="flex flex-col gap-10">
          <div className="-mb-8 text-[11px] font-medium text-text-faint">{g.label}</div>
          {g.sections.map((s) => (
            <div key={s.id}>
              <SectionPage id={s.id} project={project} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
