import { createReadStream } from 'fs'
import { stat } from 'fs/promises'
import { Readable } from 'stream'
import { protocol } from 'electron'
import { getProject } from '../../projects/store'
import { mediaType, parseRange } from './range'
import { mediaFile } from './watch'

// forge-media://<project id>/<path in the project> serves the project's images and videos
// to the chat: the AI's own (.forge/generated) and any it shows with markdown.
// Streamed from disk with byte ranges (206 Partial Content), so videos and sounds know
// their length, play without loading whole into memory, and seek.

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
      const { size } = await stat(file)
      const headers = {
        'Content-Type': mediaType(file),
        'Accept-Ranges': 'bytes'
      }
      if (!size) return new Response('', { headers })
      const range = parseRange(req.headers.get('range'), size)
      if (range === 'unsatisfiable')
        return new Response(null, {
          status: 416,
          headers: { ...headers, 'Content-Range': `bytes */${size}` }
        })
      const { start, end } = range ?? { start: 0, end: size - 1 }
      const body = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream
      return new Response(body, {
        status: range ? 206 : 200,
        headers: {
          ...headers,
          'Content-Length': String(end - start + 1),
          ...(range ? { 'Content-Range': `bytes ${start}-${end}/${size}` } : {})
        }
      })
    } catch {
      return new Response('Not found', { status: 404 })
    }
  })
}
