import { BrowserWindow, dialog, shell, type WebContents } from 'electron'
import { openLink } from '../system/open-link'
import { basename } from 'path'
import type { ConnectorInfo } from '@shared/models'
import { getProject } from '../projects/store'
import { stopPreview } from '../preview/dev-server'
import { prepareProject } from '../projects/setup'
import { connectOAuth } from './mcp-oauth'
import {
  addConnector,
  listConnectors,
  makeSiteKey,
  manifests,
  removeConnector,
  setProjectSecrets
} from './registry'
import { saveFile } from './storage'

// The steps behind the Connectors tab's buttons, so the IPC handlers stay thin.

/** Adds a connector to the project and returns the updated list. */
export async function addProjectConnector(projectId: string, id: string): Promise<ConnectorInfo[]> {
  await addConnector(projectId, id)
  return listConnectors(projectId, (await getProject(projectId)).path)
}

/** Removes a connector from the project and returns the updated list. */
export async function removeProjectConnector(
  projectId: string,
  id: string
): Promise<ConnectorInfo[]> {
  await removeConnector(projectId, id)
  return listConnectors(projectId, (await getProject(projectId)).path)
}

let signingIn: string | null = null

/** "Connect with <service>": the service's own sign-in in the browser; tokens stay here. */
export async function connectWithSignIn(id: string): Promise<{ account: string | null }> {
  const m = (await manifests()).find((c) => c.id === id)
  if (!m?.oauth || !m.mcp) throw new Error('This connector has no sign-in.')
  if (signingIn) throw new Error('Finish the other sign-in in your browser first.')
  signingIn = m.id
  try {
    // Only the service's own https sign-in page is opened (mcp-oauth checks the address).
    const s = await connectOAuth(
      m.id,
      m.mcp.url,
      (url) => shell.openExternal(url),
      undefined,
      m.mcp.scopes
    )
    return { account: s.account ?? null }
  } finally {
    signingIn = null
  }
}

/** Saves the keys the site needs to .env.local; the preview restarts to read them. */
export async function saveConnectorSecrets(
  projectId: string,
  id: string,
  values: Record<string, string>
): Promise<ConnectorInfo[]> {
  const project = await getProject(projectId)
  await setProjectSecrets(project.path, id, values)
  stopPreview(project.id)
  void prepareProject(project)
  return listConnectors(project.id, project.path)
}

/** After signing in: the service makes the site's own key (never shown to the AI). */
export async function makeConnectorSiteKey(
  projectId: string,
  id: string
): Promise<ConnectorInfo[]> {
  const project = await getProject(projectId)
  await makeSiteKey(id, project.path, project.name)
  stopPreview(project.id)
  void prepareProject(project)
  return listConnectors(project.id, project.path)
}

/** Opens a link the connector lists (its site, docs, where to get keys), and nothing else. */
export async function openConnectorLink(id: string, url: string): Promise<void> {
  const m = (await manifests()).find((c) => c.id === id)
  const known = [
    ...(m?.links.map((l) => l.url) ?? []),
    ...(m?.account ? [m.account.url] : []),
    ...(m?.secrets.flatMap((s) => (s.url ? [s.url] : [])) ?? [])
  ]
  if (!known.includes(url)) throw new Error('Unknown link.')
  // Forge's browser or the person's own: they choose (sign-ins still go straight out).
  openLink(url)
}

/** Asks where to save a stored file, then downloads it there (false when cancelled). */
export async function downloadStorageFile(
  sender: WebContents,
  projectId: string,
  bucket: string,
  key: string
): Promise<boolean> {
  const win = BrowserWindow.fromWebContents(sender)
  const opts = { defaultPath: basename(key) }
  const pick = win ? await dialog.showSaveDialog(win, opts) : await dialog.showSaveDialog(opts)
  if (pick.canceled || !pick.filePath) return false
  await saveFile(projectId, (await getProject(projectId)).path, bucket, key, pick.filePath)
  return true
}
