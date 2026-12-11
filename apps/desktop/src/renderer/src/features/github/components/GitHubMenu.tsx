import type { Dispatch, RefObject, SetStateAction } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import type { ConnectedSync, GitHubDialog, GitHubMenuKind } from '../types'
import { UploadModeOptions } from './UploadModeOptions'

/** The GitHub options menu: where changes go, automatic uploads, checking now, reviews. */
export function GitHubMenu({
  menu,
  menuRef,
  anchor,
  s,
  choose,
  setAuto,
  getUpdates,
  setMenu,
  setDialog
}: {
  menu: GitHubMenuKind
  menuRef: RefObject<HTMLDivElement | null>
  anchor: { top: number; right: number }
  s: ConnectedSync
  choose: (mode: 'direct' | 'review', thenUpload: boolean) => Promise<void>
  setAuto: (on: boolean) => Promise<void>
  getUpdates: () => Promise<void>
  setMenu: Dispatch<SetStateAction<GitHubMenuKind | null>>
  setDialog: (dialog: GitHubDialog) => void
}): React.JSX.Element {
  const menuBody = (
    <>
      <UploadModeOptions s={s} thenUpload={false} choose={choose} />
      <div className="menu-sep" />
      <label className="menu-row">
        <span className="toggle">
          <input
            type="checkbox"
            checked={s.autoBackup}
            onChange={(e) => void setAuto(e.target.checked)}
          />
          <span />
        </span>
        <span className="menu-text">
          Upload automatically
          <small>
            {s.mode === 'direct'
              ? `Every change goes to ${s.branch} as soon as it's made.`
              : 'Every change is added to the open review.'}
          </small>
        </span>
      </label>
      <button type="button" className="menu-row" onClick={() => (setMenu(null), void getUpdates())}>
        <Icon name="sync" size={14} />
        <span className="menu-text">
          Check GitHub now<small>Bring in changes made on GitHub.</small>
        </span>
      </button>
      <button
        type="button"
        className="menu-row"
        onClick={() => (setMenu(null), setDialog('review'))}
      >
        <Icon name="git-pull-request" size={14} />
        <span className="menu-text">
          Reviews…<small>Start a new review or see earlier ones.</small>
        </span>
      </button>
    </>
  )

  return (
    <div
      ref={menuRef}
      className="menu gh-menu"
      style={{ position: 'fixed', top: anchor.top, right: anchor.right, left: 'auto' }}
    >
      {menu === 'choose' ? <UploadModeOptions s={s} thenUpload choose={choose} /> : menuBody}
    </div>
  )
}
