import { net, protocol } from 'electron'
import { pathToFileURL } from 'url'
import { getProject } from '../../projects/store'
import { mediaFile } from './watch'

// forge-media://<project id>/<path in the project> serves the project's images and videos
// to the chat: the AI's own (.forge/generated) and any it shows with markdown.
// Streamed from disk, so long videos play and seek without loading whole into memory.

export const MEDIA_SCHEME = 'forge-media'

/** Must run before the app is ready. */
export function registerMediaScheme(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme: MEDIA_SCHEME, privileges: { standard: true, secure: true, stream: true } }
  ])
}

export function serveMedia(): void {
  protocol.handle(MEDIA_SCHEME, async (req) => {
    try {
      const url = new URL(req.url)
      const project = await getProject(url.hostname)
      const file = await mediaFile(project.path, decodeURIComponent(url.pathname.slice(1)))
      // Range headers pass through, so videos can seek.
      return net.fetch(pathToFileURL(file).toString(), { headers: req.headers })
    } catch {
      return new Response('Not found', { status: 404 })
    }
  })
}
