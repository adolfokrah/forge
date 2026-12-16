import { previewStatus } from '../preview/dev-server'
import { ToolError } from './tool-error'

// The AI starts the app itself (run_server); the browser tools only preview it.

/** The running website's address, or an error telling the AI to start it. */
export async function ensurePreview(projectId: string): Promise<string> {
  const now = previewStatus(projectId)
  if (now.state === 'running') return now.url
  throw new ToolError(
    now.state === 'starting'
      ? 'The app is still starting. Wait a moment, then try again.'
      : 'The app isn\u2019t running. Start it with run_server (the command that fits the project, e.g. "npm run dev -- --port $PORT"), then try again.'
  )
}
