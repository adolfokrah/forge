import { createServer } from 'http'
import type { AddressInfo } from 'net'
import { isLocalHost } from '../../lib/local-host'
import { mobileConnect } from './connect'
import { phonePageHtml } from '@shared/phone-page-html'

// The page a mobile app shows in Forge: a browser tab at a local address (127.0.0.1 only)
// with the QR code that opens the app in Expo Go. Like any tab, the AI's browser tools and
// "Open in your browser" see the same page.

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

let base: Promise<string> | null = null

/** The address of this project's phone page, e.g. http://127.0.0.1:5123/<id>. */
export async function phonePageUrl(projectId: string): Promise<string> {
  return `${await start()}/${projectId}`
}

function start(): Promise<string> {
  base ??= new Promise((resolve, reject) => {
    const s = createServer((req, res) => {
      const id = (req.url ?? '/').split('?')[0].slice(1)
      const local = isLocalHost(req.headers.host, (s.address() as AddressInfo).port)
      // Only requests addressed to this computer (no DNS rebinding).
      if (req.method !== 'GET' || !local || !ID.test(id)) {
        res.writeHead(404).end()
        return
      }
      void mobileConnect(id)
        .then((c) => ({ qr: c.qr, url: c.url, error: null }))
        .catch((e: Error) => ({ qr: null, url: null, error: e.message }))
        .then((page) => {
          res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
            'Content-Security-Policy':
              "default-src 'none'; img-src data:; style-src 'unsafe-inline'"
          })
          res.end(phonePageHtml(page))
        })
    })
    s.on('error', reject)
    s.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${(s.address() as AddressInfo).port}`))
  })
  return base
}
