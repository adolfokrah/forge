import { useGitHubProject } from './hooks/useGitHubProject'
import { useGitHubBarState } from './hooks/useGitHubBarState'
import { useGitHubMenu } from './hooks/useGitHubMenu'
import { PublishDialog } from './components/PublishDialog'
import { GitHubSyncBar } from './components/GitHubSyncBar'
import { SaveSetupMenu } from './components/SaveSetupMenu'

/** Save in the pane's tab row: connect GitHub, save a first copy, or keep in sync. */
export function GitHubBar({ projectId }: { projectId: string }): React.JSX.Element {
  const { account, status: s, startSignIn, openUrl } = useGitHubProject(projectId)
  const bar = useGitHubBarState()
  const { dialog, setDialog, saveAnchor, setSaveAnchor } = bar
  const { menu, setMenu, onOpenChange } = useGitHubMenu()

  if (account && s?.connected)
    return (
      <GitHubSyncBar
        projectId={projectId}
        s={s}
        bar={bar}
        menu={menu}
        setMenu={setMenu}
        onOpenChange={onOpenChange}
        openUrl={openUrl}
      />
    )

  return (
    <>
      <SaveSetupMenu
        signedIn={!!account}
        triggerRef={setSaveAnchor}
        connect={() => void startSignIn()}
        save={() => setDialog('publish')}
      />
      {dialog === 'publish' && (
        <PublishDialog projectId={projectId} anchor={saveAnchor} onClose={() => setDialog(null)} />
      )}
    </>
  )
}
