import type { Project } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useSiteRow } from '../hooks/useSiteRow'

/** One project's live site; hidden until it's published. */
export function SiteRow({
  project,
  pro
}: {
  project: Project
  pro: boolean
}): React.JSX.Element | null {
  const { site, manage } = useSiteRow(project.id)
  if (!site) return null
  return (
    <div className="provider-card" style={{ marginBottom: 8 }}>
      <div className="pl" style={{ background: 'var(--action)' }}>
        <Icon name="globe" size={16} />
      </div>
      <div>
        <div style={{ color: 'var(--fg-strong)' }}>
          {site.url.replace(/^https:\/\//, '')}{' '}
          <span className="badge" style={{ marginLeft: 4 }}>
            Live
          </span>
        </div>
        <div className="sub">
          {project.name} · {pro ? 'Pro plan' : 'Free plan'}
        </div>
      </div>
      <Button variant="secondary" onClick={manage}>
        Manage
      </Button>
    </div>
  )
}
