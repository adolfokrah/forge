import { app, BrowserWindow } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { unwatchArtifacts } from './services/artifacts/artifacts'
import { stopArtifactsServer } from './services/artifacts/server'
import { openDb, closeDb } from './lib/db'
import { dbFile } from './services/projects/paths'
import { unwatchAll } from './services/files/files'
import { cleanupVersionPreviews } from './services/preview/version-preview'
import { cleanupMcpConfigs } from './services/agents/mcp-config'
import { cleanupProjectSkills } from './services/agents/project-skills'
import { removeOldAgents } from './services/agents/managed'
import { cancelAntigravitySignIn } from './services/agents/antigravity/signin'
import { cancelGrokSignIn } from './services/agents/grok/signin'
import { cancelMuseSignIn } from './services/agents/muse/signin'
import { stopVoiceWorker } from './services/voice/transcriber'
import { stopAllPreviews } from './services/preview/dev-server'
import { editorPorts, stopAllEditors } from './services/motion/editor-server'
import { isEditorUrl } from './services/motion/frame-headers'
import { unwatchVideos } from './services/motion/watch'
import { stopAllExports } from './services/motion/export'
import { stopLeftovers } from './services/preview/leftovers'
import { startUpdates } from './services/updates/updater'
import { startHeartbeat } from './services/usage/heartbeat'
import { cancelAll } from './services/agents/runner'
import { e2eHome } from './lib/e2e'
import { applyResponseHeaders, limitPermissions, refererForVideoEmbeds } from './app/security'
import { createWindow } from './app/window'
import { registerHandlers } from './ipc/register'
import { seedForE2E } from './services/projects/e2e-seed'
import { registerMediaScheme, serveMedia } from './services/agents/media/protocol'
import { closeAllTerminals } from './services/terminal/sessions'

// End-to-end tests keep Electron's own data (local storage, caches) in their temp folder too.
const testHome = e2eHome()
if (testHome) app.setPath('userData', join(testHome, 'user-data'))

registerMediaScheme()

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.forge.app')
  // Previews left running by a Forge that was force-quit would block new ones.
  stopLeftovers()
  // Packaged builds take the icon from the bundle; this covers `pnpm dev` too.
  if (process.platform === 'darwin') app.dock?.setIcon(icon)

  applyResponseHeaders(!is.dev, (url) => isEditorUrl(url, editorPorts()))

  // F12 opens DevTools in dev; Cmd+R reload is blocked in production.
  app.on('browser-window-created', (_, window) => optimizer.watchWindowShortcuts(window))

  limitPermissions()
  refererForVideoEmbeds()
  openDb(dbFile())
  serveMedia()
  void cleanupVersionPreviews()
  void cleanupMcpConfigs()
  void cleanupProjectSkills()
  // Forge's copies of older pinned Claude Code / Codex versions, and half-finished downloads.
  void removeOldAgents()
  registerHandlers()
  if (testHome) await seedForE2E()
  createWindow()
  startUpdates()
  startHeartbeat()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Never leave preview servers or agents running after Forge quits.
app.on('before-quit', () => {
  cancelAll()
  // A Gemini sign-in waiting on the browser must not outlive Forge and sign in later.
  void cancelAntigravitySignIn()
  cancelGrokSignIn()
  cancelMuseSignIn()
  stopVoiceWorker()
  stopAllPreviews()
  closeAllTerminals()
  stopAllEditors()
  stopAllExports()
  unwatchVideos()
  unwatchAll()
  unwatchArtifacts()
  void stopArtifactsServer()
  closeDb()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
