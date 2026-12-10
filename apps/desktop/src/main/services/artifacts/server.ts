import { createServer, type Server } from 'http'
import { readFile } from 'fs/promises'
import { extname } from 'path'
import { projectPath } from '../files/safe-write'
import { LIVE_FRAME, withHelper } from './frame-helper'

// Shows Artifacts frames to the board: a small local server (127.0.0.1 only) that
// serves the files in a project's .forge/artifacts/frames folder and nothing else. The
// board loads each frame in a sandboxed iframe (scripts on, no access to Forge), so a
// frame behaves like a real page: its fonts, images and animations work.

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2'
}
const FILE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/

/** Project id → project folder, for projects whose board is open. */
const projects = new Map<string, string>()
let server: Promise<{ s: Server; port: number }> | null = null

export function serveFrames(projectId: string, dir: string): void {
  projects.set(projectId, dir)
}

/** The address frames of this project are served at, e.g. http://127.0.0.1:5123/<id>. */
export async function artifactsBase(projectId: string): Promise<string> {
  const { port } = await start()
  return `http://127.0.0.1:${port}/${projectId}`
}

function start(): Promise<{ s: Server; port: number }> {
  server ??= new Promise((resolve, reject) => {
    const s = createServer((req, res) => {
      void (async () => {
        const parts = (req.url ?? '/').split('?')[0].split('/')
        // /<project>/__live/<frame>: the page a frame shows while it's being written.
        if (
          parts.length === 4 &&
          parts[2] === '__live' &&
          projects.has(parts[1] ?? '') &&
          /^[a-z0-9][a-z0-9-]{0,80}$/.test(parts[3] ?? '')
        ) {
          res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store'
          })
          res.end(LIVE_FRAME)
          return
        }
        const [, projectId, file, ...rest] = parts
        const dir = projects.get(projectId ?? '')
        const type = TYPES[extname(file ?? '').toLowerCase()]
        if (req.method !== 'GET' || !dir || !file || rest.length || !FILE.test(file) || !type) {
          res.writeHead(404).end()
          return
        }
        // Inside the project's frames folder, never through a link.
        const path = await projectPath(dir, `.forge/artifacts/frames/${file}`).catch(() => null)
        const data = path ? await readFile(path).catch(() => null) : null
        if (!data) {
          res.writeHead(404).end()
          return
        }
        res.writeHead(200, {
          'Content-Type': type,
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff'
        })
        // Pages get the helper that lets the board pick elements and edit text.
        res.end(type.startsWith('text/html') ? withHelper(data.toString('utf-8')) : data)
      })().catch(() => {
        if (!res.headersSent) res.writeHead(500)
        res.end()
      })
    })
    s.on('error', reject)
    s.listen(0, '127.0.0.1', () => {
      const addr = s.address()
      resolve({ s, port: typeof addr === 'object' && addr ? addr.port : 0 })
    })
  })
  return server
}

export async function stopArtifactsServer(): Promise<void> {
  if (!server) return
  const { s } = await server.catch(() => ({ s: null }))
  s?.close()
  server = null
}
