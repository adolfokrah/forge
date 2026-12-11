import type { GitHubSync } from '@shared/models'

/** A project that has a GitHub copy, and how it stands against it. */
export type ConnectedSync = Extract<GitHubSync, { connected: true }>

/** 'menu' = settings; 'choose' = first upload asks where changes go. */
export type GitHubMenuKind = 'menu' | 'choose'

/** Which GitHub dialog is open. */
export type GitHubDialog = null | 'publish' | 'review'

/** The GitHub bar's own state (useGitHubBarState), shared with its pieces. */
export interface GitHubBarState {
  dialog: GitHubDialog
  setDialog: (dialog: GitHubDialog) => void
  conflict: string[] | null
  setConflict: (files: string[] | null) => void
  busy: boolean
  setBusy: (busy: boolean) => void
  note: string | null
  flash: (t: string) => void
  saveAnchor: HTMLElement | null
  setSaveAnchor: (el: HTMLElement | null) => void
}
