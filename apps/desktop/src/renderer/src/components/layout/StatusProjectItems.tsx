import { Icon } from '@renderer/components/ui/Icon'
import { useProjectGlance } from './hooks/useProjectGlance'

/** The open project at a glance: GitHub and the live site. */
export function StatusProjectItems({ projectId }: { projectId: string }): React.JSX.Element {
  const { gh, site } = useProjectGlance(projectId)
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
    </>
  )
}
