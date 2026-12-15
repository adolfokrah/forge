import { app, shell } from 'electron'
import electronUpdater from 'electron-updater'
import { addSensitiveRedirectHeader } from 'builder-util-runtime/out/httpExecutor'
import type { UpdateStatus } from '@shared/models'
import { emit } from '../../lib/events'
import { getAppSettings } from '../settings/app-settings'
import { installId } from '../usage/heartbeat'

// Keeps Forge up to date. New versions come from Forge Cloud's /updates route
// (see electron-builder.yml `publish`), download in the background, and install
// when the person restarts or quits Forge. A Linux .deb can't replace itself, so
// there Forge only says a new version is out and links to the download. A copy from
// the Microsoft Store is updated by the Store, so it never checks; "Check for Updates"
// opens the Store's updates page instead.

const { autoUpdater } = electronUpdater
const CHECK_EVERY = 4 * 60 * 60 * 1000
const DEB_DOWNLOAD = 'https://forge-cloud.forge-live.workers.dev/download/linux-deb'
/** The Microsoft Store's "Downloads and updates" page, where a Store install updates. */
const STORE_UPDATES = 'ms-windows-store://downloadsandupdates'
// The anonymous install id (the heartbeat's), so Forge Cloud counts an update once per
// install and version instead of once per request. Only sent to Forge Cloud: it's
// dropped when the download redirects to GitHub.
const INSTALL_HEADER = 'X-Forge-Install'

let status: UpdateStatus = { state: 'idle' }

function set(next: UpdateStatus): void {
  status = next
  emit('update:status', next)
}

export function updateStatus(): UpdateStatus {
  return status
}

/** Linux installs from a .deb (not an AppImage) can't update themselves. */
const manualOnly = (): boolean => process.platform === 'linux' && !process.env.APPIMAGE

/** Installed from the Microsoft Store: Windows updates it, so Forge must not. */
const fromStore = (): boolean => process.windowsStore === true

export function startUpdates(): void {
  // Only real installs update; `pnpm dev` and unpacked test builds don't.
  if (!app.isPackaged) return
  if (fromStore()) return set({ state: 'store', version: app.getVersion() })
  // NOTE for the next electron-updater upgrade: newer versions (after 6.8.11) require
  // `autoUpdater.crossOriginHeaders` to be set before the first check, because our
  // feed redirects to signed links on another host (the bucket). Without it every
  // check fails with ERR_UPDATER_CROSS_ORIGIN_HEADERS_NOT_CONFIGURED. See
  // https://www.electron.build/docs/features/auto-update (crossOriginHeaders).
  autoUpdater.autoDownload = !manualOnly()
  autoUpdater.autoInstallOnAppQuit = true
  autoUpdater.logger = null

  autoUpdater.on('checking-for-update', () => {
    if (status.state !== 'ready') set({ state: 'checking' })
  })
  autoUpdater.on('update-not-available', () => set({ state: 'current', version: app.getVersion() }))
  autoUpdater.on('update-available', (info) =>
    set(
      manualOnly()
        ? { state: 'manual', version: info.version, url: DEB_DOWNLOAD }
        : { state: 'downloading', version: info.version, percent: 0 }
    )
  )
  autoUpdater.on('download-progress', (p) => {
    if (status.state === 'downloading') set({ ...status, percent: Math.round(p.percent) })
  })
  autoUpdater.on('update-downloaded', (info) => set({ state: 'ready', version: info.version }))
  // Offline or a hiccup: stay quiet and try again at the next check.
  autoUpdater.on('error', () => {
    if (status.state !== 'ready') set({ state: 'idle' })
  })

  addSensitiveRedirectHeader(INSTALL_HEADER)
  const check = (): void => {
    setInstallHeader()
    void autoUpdater.checkForUpdates().catch(() => undefined)
  }
  setTimeout(check, 10_000)
  setInterval(check, CHECK_EVERY)
}

/** Sends the install id with update requests while "Send anonymous usage stats" is on. */
function setInstallHeader(): void {
  try {
    autoUpdater.requestHeaders = getAppSettings().usageStats
      ? { [INSTALL_HEADER]: installId() }
      : null
  } catch {
    autoUpdater.requestHeaders = null
  }
}

/** Checks now (asked from the command palette). False when this copy can't update (`pnpm dev`). */
export function checkNow(): boolean {
  if (!app.isPackaged) return false
  if (fromStore()) {
    void shell.openExternal(STORE_UPDATES).catch(() => undefined)
    return true
  }
  setInstallHeader()
  void autoUpdater.checkForUpdates().catch(() => set({ state: 'idle' }))
  return true
}

/** Restarts into the downloaded version. */
export function installNow(): void {
  if (status.state === 'ready') autoUpdater.quitAndInstall(false, true)
}
