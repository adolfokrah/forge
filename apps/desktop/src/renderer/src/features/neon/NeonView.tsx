import { cn } from '@renderer/lib/cn'
import { DatabaseView } from '@renderer/features/database/DatabaseView'
import { FilesView } from './FilesView'
import { AccountsView } from './AccountsView'
import { SECTIONS } from './lib/constants'
import { useNeonView } from './hooks/useNeonView'

/** Everything the site keeps in Neon, one section at a time. */
export function NeonView({ projectId }: { projectId: string }): React.JSX.Element {
  const { section, setSection } = useNeonView()
  return (
    <div className="neon-view">
      <div className="billing-tabs neon-tabs" role="tablist">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={section === s.id}
            className={cn(section === s.id && 'on')}
            onClick={() => setSection(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="neon-body">
        {section === 'database' ? (
          <DatabaseView projectId={projectId} />
        ) : section === 'files' ? (
          <FilesView projectId={projectId} />
        ) : (
          <AccountsView projectId={projectId} />
        )}
      </div>
    </div>
  )
}
