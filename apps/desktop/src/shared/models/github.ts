// GitHub: the account, repositories, and how a project stands against its copy.

export interface GitHubAccount {
  login: string
  name: string | null
  avatarUrl: string
}

/** A GitHub repository Forge can use. */
export interface GitHubRepo {
  fullName: string
  name: string
  owner: string
  private: boolean
  url: string
  description: string | null
  updatedAt: string
}

/** Somewhere a new repository can be created: the person or an organization. */
export interface GitHubOwner {
  login: string
  kind: 'user' | 'org'
}

/** How a project stands against its GitHub copy. */
export type GitHubSync =
  | { connected: false }
  | {
      connected: true
      fullName: string
      url: string
      branch: string
      /** Versions here that GitHub doesn't have yet. */
      ahead: number
      /** Versions on GitHub that are not here yet. */
      behind: number
      autoBackup: boolean
      /** Where uploads go: straight to the branch, or through a review. */
      mode: UploadMode
      /** The person has picked where uploads go (or GitHub decided it). */
      modeChosen: boolean
      /** GitHub only accepts changes to the branch through a review. */
      requiresReview: boolean
      /** The open Forge review, and how many versions aren't in it yet. */
      review: (ReviewRequest & { pending: number }) | null
    }

export type UploadMode = 'direct' | 'review'

export type SyncResult =
  { ok: true; pushed: number; pulled: number } | { ok: false; conflict: true; files: string[] }

export interface ReviewRequest {
  number: number
  title: string
  url: string
  branch: string
  state: 'open' | 'merged' | 'closed'
  updatedAt: string
}
