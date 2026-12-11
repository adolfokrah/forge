import { Icon } from '@renderer/components/ui/Icon'
import { useProjectGlance } from './hooks/useProjectGlance'

/** The open project at a glance: GitHub, the live site, and the AI while it writes. */
export function StatusProjectItems({ projectId }: { projectId: string }): React.JSX.Element {
  const { gh, site, writing, name } = useProjectGlance(projectId)
  return (
    <>
      <span className="sb-item" title={gh?.connected ? `On GitHub: ${gh.fullName}` : undefined}>
        <Icon name="github" size={14} />
        {gh?.connected ? gh.fullName : 'Not on GitHub'}
      </span>
      <span className="sb-item" title={site ? site.url : undefined}>
        <Icon name="globe" size={14} />
        {site ? site.url.replace(/^https:\/\//, '') : 'Not live'}
      </span>
      {writing && (
        <span className="sb-item">
          <Icon name="loading" spin size={14} />
          {name} is writing…
        </span>
      )}
    </>
  )
}
