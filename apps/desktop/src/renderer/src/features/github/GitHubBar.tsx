import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useGitHubProject } from './hooks/useGitHubProject'
import { useGitHubBarState } from './hooks/useGitHubBarState'
import { useGitHubMenu } from './hooks/useGitHubMenu'
import { PublishDialog } from './components/PublishDialog'
import { GitHubSyncBar } from './components/GitHubSyncBar'

/** The control in the project's tab bar: connect GitHub, save a first copy, or keep in sync. */
export function GitHubBar({ projectId }: { projectId: string }): React.JSX.Element {
  const { account, status: s, startSignIn, openUrl } = useGitHubProject(projectId)
  const bar = useGitHubBarState()
  const { dialog, setDialog, saveAnchor, setSaveAnchor } = bar
  const { menu, setMenu, ref, menuRef, anchor } = useGitHubMenu()

  if (!account)
    return (
      <Button variant="secondary" style={{ height: 24 }} onClick={() => void startSignIn()}>
        <Icon name="github" size={14} /> Connect GitHub
      </Button>
    )

  if (!s || !s.connected)
    return (
      <>
        <span ref={setSaveAnchor} className="pub-anchor">
          <Button
            style={{ height: 24 }}
            onClick={() => setDialog(dialog === 'publish' ? null : 'publish')}
          >
            <Icon name="github" size={14} /> Save to GitHub
          </Button>
        </span>
        {dialog === 'publish' && (
          <PublishDialog
            projectId={projectId}
            anchor={saveAnchor}
            onClose={() => setDialog(null)}
          />
        )}
      </>
    )

  return (
    <GitHubSyncBar
      projectId={projectId}
      s={s}
      bar={bar}
      menu={menu}
      setMenu={setMenu}
      barRef={ref}
      menuRef={menuRef}
      anchor={anchor}
      openUrl={openUrl}
    />
  )
}
