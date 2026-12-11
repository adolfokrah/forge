import { createServer, type Server } from 'http'
import type { AddressInfo } from 'net'

// The one-off listener on 127.0.0.1 the browser comes back to after signing in.

const TIMEOUT_MS = 5 * 60_000

/** What the browser brings back from the sign-in. */
export interface Callback {
  code: string
  /** RFC 9207 issuer, when the service sends one. */
  iss: string | null
}

/** Waits on 127.0.0.1 for the browser to come back with ?code=…&state=… (state must match). */
export function loopback(
  state: string,
  timeoutMs = TIMEOUT_MS
): Promise<{ redirectUri: string; code: Promise<Callback>; close: () => void }> {
  return new Promise((resolve, reject) => {
    let done!: (got: Callback) => void
    let fail!: (e: Error) => void
    const code = new Promise<Callback>((ok, no) => ((done = ok), (fail = no)))
    code.catch(() => undefined)
    const page = (title: string): string =>
      `<!doctype html><meta charset="utf-8"><title>Forge</title><body style="font:15px system-ui;padding:40px;background:#1e1e1e;color:#ddd"><h2 style="font-weight:500">${title}</h2><p>You can close this tab and go back to Forge.</p>`
    const srv: Server = createServer((req, res) => {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1')
      if (url.pathname !== '/callback') return void res.writeHead(404).end()
      const got = url.searchParams
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      if (got.get('state') !== state) {
        res.end(page('That sign-in link was not from Forge.'))
        return
      }
      const error = got.get('error')
      if (error) {
        res.end(page('Sign-in was cancelled.'))
        fail(
          new Error(
            error === 'access_denied' ? 'Sign-in was cancelled.' : `Sign-in failed (${error}).`
          )
        )
      } else if (got.get('code')) {
        res.end(page('Connected.'))
        done({ code: got.get('code')!, iss: got.get('iss') })
      } else res.end(page('Sign-in failed.'))
      close()
    })
    const timer = setTimeout(() => {
      fail(new Error('Sign-in took too long. Try again.'))
      close()
    }, timeoutMs)
    const close = (): void => {
      clearTimeout(timer)
      srv.close()
    }
    srv.on('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address() as AddressInfo
      resolve({ redirectUri: `http://127.0.0.1:${port}/callback`, code, close })
    })
  })
}
