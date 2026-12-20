import { randomBytes } from 'crypto'
import { createServer, type Server } from 'http'
import type { AddressInfo } from 'net'
import { readFile } from 'fs/promises'
import { extname } from 'path'
import { projectPath } from '../files/safe-write'
import { LIVE_FRAME, withHelper } from './frame-helper'
import { componentsScript, listComponents, registry } from './components'
import { frameFile } from './paths'
import { isLocalHost } from '../../lib/local-host'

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
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2'
}
const FILE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/

/** Project id → project folder, for projects whose board is open. */
const projects = new Map<string, string>()
let server: Promise<{ s: Server; port: number }> | null = null

export function serveFrames(projectId: string, dir: string): void {
  projects.set(projectId, dir)
}

/**
 * A secret first part of every address, new each time Forge starts: another page on this
 * computer (a website in a browser) can't guess a frame's address, even knowing the port
 * and the project's id. Frames only use relative links, so they keep it.
 */
const SECRET = randomBytes(16).toString('hex')

/** The address frames of this project are served at, e.g. http://127.0.0.1:5123/<secret>/<id>. */
export async function artifactsBase(projectId: string): Promise<string> {
  const { port } = await start()
  return `http://127.0.0.1:${port}/${SECRET}/${projectId}`
}

function start(): Promise<{ s: Server; port: number }> {
  server ??= new Promise((resolve, reject) => {
    const s = createServer((req, res) => {
      // Only requests addressed to this computer (no DNS rebinding), at the secret address.
      const url = req.url ?? '/'
      if (
        !isLocalHost(req.headers.host, (s.address() as AddressInfo).port) ||
        !url.startsWith(`/${SECRET}/`)
      ) {
        res.writeHead(404).end()
        return
      }
      void (async () => {
        const [pathname, search = ''] = url.slice(SECRET.length + 1).split('?')
        const parts = pathname.split('/')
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
        // /<project>/components.js: the custom elements for the board's components (frames
        // load it); /<project>/components.json: just their definitions, for live redraws.
        if (
          parts.length === 3 &&
          (parts[2] === 'components.js' || parts[2] === 'components.json')
        ) {
          const dir = projects.get(parts[1] ?? '')
          if (!dir || req.method !== 'GET') {
            res.writeHead(404).end()
            return
          }
          const { list } = await listComponents(dir)
          const js = parts[2] === 'components.js'
          res.writeHead(200, {
            'Content-Type': js
              ? 'text/javascript; charset=utf-8'
              : 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
            // Frames are sandboxed (an opaque origin, "null"), so they need this to read
            // the definitions. What keeps other pages out is the secret in the address.
            ...(js ? {} : { 'Access-Control-Allow-Origin': 'null' })
          })
          res.end(js ? componentsScript(list) : JSON.stringify(registry(list)))
          return
        }
        // /<project>/assets/<file>: images saved for frames (.forge/artifacts/frames/assets).
        // /<project>/__site/<path>: the project's own images (its public folder), read-only.
        if (parts[2] === 'assets' || parts[2] === '__site') {
          const dir = projects.get(parts[1] ?? '')
          const segs = parts.slice(3).map((p) => {
            try {
              return decodeURIComponent(p)
            } catch {
              return ''
            }
          })
          const name = segs[segs.length - 1] ?? ''
          const type = TYPES[extname(name).toLowerCase()]
          const ok =
            req.method === 'GET' &&
            dir &&
            segs.length > 0 &&
            segs.length <= (parts[2] === 'assets' ? 1 : 4) &&
            segs.every((p) => FILE.test(p)) &&
            type &&
            !type.startsWith('text/')
          const rel =
            parts[2] === 'assets'
              ? `.forge/artifacts/frames/assets/${name}`
              : `public/${segs.join('/')}`
          const path = ok ? await projectPath(dir, rel).catch(() => null) : null
          const data = path ? await readFile(path).catch(() => null) : null
          if (!data || !type) {
            res.writeHead(404).end()
            return
          }
          res.writeHead(200, {
            'Content-Type': type,
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
            // An SVG opened on its own can't run scripts.
            ...(type === 'image/svg+xml' ? { 'Content-Security-Policy': 'sandbox' } : {})
          })
          res.end(data)
          return
        }
        const [, projectId, file, ...rest] = parts
        const dir = projects.get(projectId ?? '')
        const type = TYPES[extname(file ?? '').toLowerCase()]
        if (req.method !== 'GET' || !dir || !file || rest.length || !FILE.test(file) || !type) {
          res.writeHead(404).end()
          return
        }
        // ?at=<time>: one of the frame's saved versions (the Versions sheet's previews), from
        // the same address so its links to style.css and assets still work.
        const { rel, old } = frameFile(file, search)
        // Inside the project's frames folder, never through a link.
        const path = await projectPath(dir, rel).catch(() => null)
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
        // Pages get the helper that lets the board pick elements and edit text (not previews).
        res.end(type.startsWith('text/html') && !old ? withHelper(data.toString('utf-8')) : data)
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
