import { Badge } from '@renderer/components/ui/badge'
import {
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from '@renderer/components/ui/dropdown-menu'
import { MenuHead } from '@renderer/components/menu/MenuHead'
import { MenuNote } from '@renderer/components/menu/MenuNote'
import { MenuTileItem } from '@renderer/components/menu/MenuTileItem'
import { MenuTile } from '@renderer/components/menu/MenuTile'
import { destination, pendingCount, saveStatus, sendAction } from '../lib/save-menu'
import type { ConnectedSync, GitHubDialog, GitHubMenuKind } from '../types'
import { UploadModeOptions } from './UploadModeOptions'

/**
 * The Save menu for a project on GitHub (frames split-github: .dd): the repository, how
 * things stand, Save to GitHub, Get latest, Ask for a review, and where changes go.
 */
export function SaveMenu({
  s,
  busy,
  openUrl,
  upload,
  getUpdates,
  choose,
  setAuto,
  setMenu,
  setDialog
}: {
  s: ConnectedSync
  busy: boolean
  openUrl: (url: string) => Promise<unknown>
  upload: () => Promise<void> | void
  getUpdates: () => Promise<void>
  choose: (mode: 'direct' | 'review', thenUpload: boolean) => Promise<void>
  setAuto: (on: boolean) => Promise<void>
  setMenu: (menu: GitHubMenuKind | null) => void
  setDialog: (dialog: GitHubDialog) => void
}): React.JSX.Element {
  const status = saveStatus(s)
  const send = sendAction(s)
  return (
    <>
      <MenuHead
        icon="github"
        title={s.fullName}
        sub={`Saves to ${destination(s)}`}
        linkTitle="Open on GitHub"
        onLink={() => void openUrl(s.url)}
      />
      <MenuNote title={status.title}>{status.detail}</MenuNote>
      <MenuTileItem
        primary
        icon="arrow-up"
        title={send.title}
        description={send.description}
        disabled={busy || !pendingCount(s)}
        onSelect={(e) => {
          // The first upload asks where changes go, then uploads.
          if (s.modeChosen) return void upload()
          e.preventDefault()
          setMenu('choose')
        }}
      />
      <MenuTileItem
        icon="arrow-down"
        title="Get latest"
        description="Bring in changes made on GitHub."
        disabled={busy}
        trailing={s.behind > 0 && <Badge className="bg-brand text-on-brand">{s.behind} new</Badge>}
        onSelect={() => void getUpdates()}
      />
      <MenuTileItem
        icon="git-pull-request"
        title="Ask for a review"
        description="Start a new review or see earlier ones."
        onSelect={() => setDialog('review')}
      />
      <DropdownMenuSeparator className="mx-1 my-[6px] bg-line" />
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="gap-[10px] px-2 py-[7px] [&>svg:last-child]:size-3 [&>svg:last-child]:text-text-faint">
          <MenuTile icon="git-branch" />
          <span className="min-w-0 flex-1">
            <b className="block truncate text-[14px] font-medium">Where changes go</b>
            <small className="block text-[12.5px] leading-[1.45] text-text-faint">
              {destination(s)}
            </small>
          </span>
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="w-[300px] p-[6px]">
          <UploadModeOptions s={s} thenUpload={false} choose={choose} />
          <DropdownMenuSeparator className="mx-1 my-[6px] bg-line" />
          <DropdownMenuCheckboxItem
            checked={s.autoBackup}
            onCheckedChange={(on) => void setAuto(on)}
            onSelect={(e) => e.preventDefault()}
            className="items-start py-[7px] pr-2 pl-8 text-[14px]"
          >
            <span className="min-w-0 flex-1">
              <b className="block font-medium">Upload automatically</b>
              <small className="block text-[12.5px] leading-[1.45] text-text-faint">
                {s.mode === 'direct'
                  ? `Every change goes to ${s.branch} as soon as it's made.`
                  : 'Every change is added to the open review.'}
              </small>
            </span>
          </DropdownMenuCheckboxItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </>
  )
}
