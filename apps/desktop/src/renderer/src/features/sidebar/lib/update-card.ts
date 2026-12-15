import type { UpdateStatus } from '@shared/models'

/** What the sidebar's update card says, and what clicking it does. Null: no card. */
export interface UpdateCard {
  icon: 'sync' | 'check' | 'arrow-circle-up'
  title: string
  detail?: string
  spin?: boolean
  action?: 'install' | 'download'
}

/**
 * Forge's own update as a card: downloading, ready to restart, or (Linux .deb) to download.
 * While answering the palette's "Check for Updates" (`asked`), the answer shows instead.
 */
export function updateCard(s: UpdateStatus, asked: string | null): UpdateCard | null {
  if (asked && s.state !== 'downloading' && s.state !== 'ready' && s.state !== 'manual') {
    if (asked !== 'checking') return { icon: 'check', title: asked }
    if (s.state === 'current') return { icon: 'check', title: `Forge ${s.version} is up to date` }
    if (s.state === 'store')
      return {
        icon: 'check',
        title: `Forge ${s.version}`,
        detail: 'Updates through the Microsoft Store'
      }
    return { icon: 'sync', spin: true, title: 'Checking for updates…' }
  }
  if (s.state === 'downloading')
    return {
      icon: 'sync',
      spin: true,
      title: `Updating… ${s.percent}%`,
      detail: `Forge ${s.version}`
    }
  if (s.state === 'ready')
    return {
      icon: 'arrow-circle-up',
      title: 'Restart to update',
      detail: `Forge ${s.version} is ready. It also installs when you quit.`,
      action: 'install'
    }
  if (s.state === 'manual')
    return {
      icon: 'arrow-circle-up',
      title: `Forge ${s.version} is out`,
      detail: 'Download it',
      action: 'download'
    }
  return null
}
