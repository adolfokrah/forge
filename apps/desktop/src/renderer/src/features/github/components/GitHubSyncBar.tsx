import type { Dispatch, RefObject, SetStateAction } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { useGitHubSyncActions } from '../hooks/useGitHubSyncActions'
import type { ConnectedSync, GitHubBarState, GitHubMenuKind } from '../types'
import { GitHubNextAction } from './GitHubNextAction'
import { GitHubMenu } from './GitHubMenu'
import { ReviewDialog } from './ReviewDialog'
import { ConflictDialog } from './ConflictDialog'

/** A project with a GitHub copy: its repository, the next thing to do, and the options menu. */
export function GitHubSyncBar({
  projectId,
  s,
  bar,
  menu,
  setMenu,
  barRef,
  menuRef,
  anchor,
  openUrl
}: {
  projectId: string
  s: ConnectedSync
  bar: GitHubBarState
  menu: GitHubMenuKind | null
  setMenu: Dispatch<SetStateAction<GitHubMenuKind | null>>
  barRef: RefObject<HTMLDivElement | null>
  menuRef: RefObject<HTMLDivElement | null>
  anchor: { top: number; right: number } | null
  openUrl: (url: string) => Promise<unknown>
}): React.JSX.Element {
  const { dialog, setDialog, conflict, setConflict, busy, note, flash } = bar
  const { refresh, getUpdates, upload, choose, setAuto } = useGitHubSyncActions(projectId, s, {
    ...bar,
    setMenu
  })

  // The one thing to do next, in plain words.
  const pending = s.mode === 'review' && s.review ? s.review.pending : s.ahead
  const primary = !busy && (s.behind > 0 || pending > 0)
  const action = (
    <GitHubNextAction
      s={s}
      busy={busy}
      pending={pending}
      getUpdates={getUpdates}
      upload={upload}
      setMenu={setMenu}
      openUrl={openUrl}
    />
  )

  return (
    <div className="gh-bar model-picker" ref={barRef}>
      {note && <span className="gh-note">{note}</span>}
      <a
        className="gh-repo"
        title={`Open ${s.fullName} on GitHub`}
        onClick={() => void openUrl(s.url)}
      >
        <Icon name="github" size={14} />
        {s.fullName}
      </a>
      {primary ? (
        // A blue action and its options read as one button, split by a thin line.
        <span className="split-btn">
          {action}
          <Button
            style={{ height: 24 }}
            title="GitHub options"
            aria-label="GitHub options"
            aria-expanded={menu === 'menu'}
            onClick={() => setMenu((m) => (m ? null : 'menu'))}
          >
            <Icon name="chevron-down" size={12} />
          </Button>
        </span>
      ) : (
        <>
          {action}
          <IconButton
            title="GitHub options"
            aria-expanded={menu === 'menu'}
            onClick={() => setMenu((m) => (m ? null : 'menu'))}
          >
            <Icon name="chevron-down" />
          </IconButton>
        </>
      )}
      {menu &&
        anchor &&
        createPortal(
          <GitHubMenu
            menu={menu}
            menuRef={menuRef}
            anchor={anchor}
            s={s}
            choose={choose}
            setAuto={setAuto}
            getUpdates={getUpdates}
            setMenu={setMenu}
            setDialog={setDialog}
          />,
          document.body
        )}
      {dialog === 'review' && (
        <ReviewDialog
          projectId={projectId}
          onClose={() => {
            setDialog(null)
            void refresh(projectId)
          }}
        />
      )}
      {conflict && (
        <ConflictDialog
          projectId={projectId}
          files={conflict}
          onClose={(r) => {
            setConflict(null)
            if (r?.ok) flash('Synced')
            void refresh(projectId)
          }}
        />
      )}
    </div>
  )
}
