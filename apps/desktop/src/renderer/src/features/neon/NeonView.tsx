import { useState } from 'react'
import { cn } from '@renderer/lib/cn'
import { DatabaseView } from '@renderer/features/database/DatabaseView'
import { FilesView } from './FilesView'

const SECTIONS = [
  { id: 'database', label: 'Database' },
  { id: 'files', label: 'Storage' }
] as const

type Section = (typeof SECTIONS)[number]['id']

/** Everything the site keeps in Neon, one section at a time. */
export function NeonView({ projectId }: { projectId: string }): React.JSX.Element {
  const [section, setSection] = useState<Section>('database')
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
        ) : (
          <FilesView projectId={projectId} />
        )}
      </div>
    </div>
  )
}
