import type { Dispatch, SetStateAction } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { PaneMenuTrigger } from '@renderer/components/menu/PaneMenuTrigger'
import { useGitHubSyncActions } from '../hooks/useGitHubSyncActions'
import { pendingCount } from '../lib/save-menu'
import type { ConnectedSync, GitHubBarState, GitHubMenuKind } from '../types'
import { SaveMenu } from './SaveMenu'
import { UploadModeOptions } from './UploadModeOptions'
import { ReviewDialog } from './ReviewDialog'
import { ConflictDialog } from './ConflictDialog'

/** Save for a project with a GitHub copy: the count waiting to go, and its menu. */
export function GitHubSyncBar({
  projectId,
  s,
  bar,
  menu,
  setMenu,
  onOpenChange,
  openUrl
}: {
  projectId: string
  s: ConnectedSync
  bar: GitHubBarState
  menu: GitHubMenuKind | null
  setMenu: Dispatch<SetStateAction<GitHubMenuKind | null>>
  onOpenChange: (open: boolean) => void
  openUrl: (url: string) => Promise<unknown>
}): React.JSX.Element {
  const { dialog, setDialog, conflict, setConflict, busy, note, flash } = bar
  const { refresh, getUpdates, upload, choose, setAuto } = useGitHubSyncActions(projectId, s, {
    ...bar,
    setMenu
  })

  return (
    <>
      {note && <span className="truncate text-[13px] text-text-faint">{note}</span>}
      <DropdownMenu open={menu !== null} onOpenChange={onOpenChange}>
        <DropdownMenuTrigger asChild>
          <PaneMenuTrigger
            icon="github"
            label="Save"
            count={pendingCount(s)}
            busy={busy}
            title={`GitHub: ${s.fullName}`}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-[320px] p-[6px]">
          {menu === 'choose' ? (
            <>
              <DropdownMenuLabel className="px-2 pt-2 pb-1 text-[12.5px] font-medium text-text-faint">
                Where should changes go?
              </DropdownMenuLabel>
              <UploadModeOptions s={s} thenUpload choose={choose} />
            </>
          ) : (
            <SaveMenu
              s={s}
              busy={busy}
              openUrl={openUrl}
              upload={upload}
              getUpdates={getUpdates}
              choose={choose}
              setAuto={setAuto}
              setMenu={setMenu}
              setDialog={setDialog}
            />
          )}
        </DropdownMenuContent>
      </DropdownMenu>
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
    </>
  )
}
