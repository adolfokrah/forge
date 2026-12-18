import { nativeImage, type NativeImage } from 'electron'
import { EventEmitter } from 'events'

// A desktop app's real window, reached through the DevTools protocol on the port Forge
// starts the app with (electron-vite's --remoteDebuggingPort, bound to 127.0.0.1). It has
// the parts of Electron's WebContents the browser tools use, so snapshot, click, type,
// screenshots, console and requests work on the person's own app, native features and all.

type Handler = (event: unknown, method: string, params: unknown) => void

interface Target {
  id: string
  type: string
  url: string
  webSocketDebuggerUrl?: string
}

/** The window's page: the first page target that isn't DevTools itself. */
export function pickTarget(targets: Target[]): Target | null {
  return (
    targets.find(
      (t) => t.type === 'page' && !!t.webSocketDebuggerUrl && !t.url.startsWith('devtools://')
    ) ?? null
  )
}

/** The app's window, shaped like the WebContents the browser tools use. */
export class AppWindow extends EventEmitter {
  private nextId = 1
  private pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>()
  private closed = false
  private url: string
  private handlers: Handler[] = []

  private constructor(
    private readonly ws: WebSocket,
    target: Target,
    /** Where its console messages are kept (the app's debugging address). */
    private readonly origin: string
  ) {
    super()
    this.url = target.url
    this.mainFrame.url = target.url
    ws.addEventListener('message', (e) => this.receive(String(e.data)))
    ws.addEventListener('close', () => {
      this.closed = true
      for (const p of this.pending.values()) p.reject(new Error('The app window closed.'))
      this.pending.clear()
      this.emit('destroyed')
    })
  }

  /** Connects to the app's window on `port`; null while the app has no window yet. */
  static async connect(port: number): Promise<AppWindow | null> {
    const base = `http://127.0.0.1:${port}`
    const targets = (await fetch(`${base}/json/list`, { signal: AbortSignal.timeout(2000) })
      .then((r) => r.json())
      .catch(() => [])) as Target[]
    const target = pickTarget(targets)
    if (!target?.webSocketDebuggerUrl) return null
    const ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise<void>((resolve, reject) => {
      ws.addEventListener('open', () => resolve(), { once: true })
      ws.addEventListener('error', () => reject(new Error('Couldn’t reach the app window.')), {
        once: true
      })
    })
    const win = new AppWindow(ws, target, `http://localhost:${port}`)
    await win.send('Page.enable', {})
    await win.send('Runtime.enable', {})
    return win
  }

  private receive(raw: string): void {
    let m: {
      id?: number
      result?: unknown
      error?: { message?: string }
      method?: string
      params?: unknown
    }
    try {
      m = JSON.parse(raw)
    } catch {
      return
    }
    if (m.id !== undefined) {
      const p = this.pending.get(m.id)
      this.pending.delete(m.id)
      if (m.error) p?.reject(new Error(m.error.message ?? 'The app refused.'))
      else p?.resolve(m.result)
      return
    }
    if (!m.method) return
    const params = m.params as Record<string, unknown>
    if (m.method === 'Page.frameNavigated') {
      const frame = params.frame as { parentId?: string; url?: string }
      if (!frame.parentId && frame.url) this.url = this.mainFrame.url = frame.url
    }
    this.consoleFrom(m.method, params)
    for (const h of this.handlers) h(null, m.method, m.params)
  }

  /** Errors and warnings, as Electron's 'console-message' event gives them. */
  private consoleFrom(method: string, params: Record<string, unknown>): void {
    const frame = { url: this.origin }
    if (method === 'Runtime.consoleAPICalled') {
      const type = params.type as string
      if (type !== 'error' && type !== 'warning') return
      const args = (params.args as { value?: unknown; description?: string }[]) ?? []
      const message = args.map((a) => a.description ?? String(a.value ?? '')).join(' ')
      this.emit('console-message', { level: type, message, frame })
    } else if (method === 'Runtime.exceptionThrown') {
      const d = params.exceptionDetails as { text?: string; exception?: { description?: string } }
      const message = d.exception?.description ?? d.text ?? 'Uncaught error'
      this.emit('console-message', { level: 'error', message, frame })
    }
  }

  /** A DevTools protocol command. */
  send(method: string, params: object): Promise<unknown> {
    if (this.closed) return Promise.reject(new Error('The app window closed.'))
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }

  readonly debugger = {
    isAttached: (): boolean => true,
    attach: (): void => undefined,
    sendCommand: (method: string, params: object = {}): Promise<unknown> =>
      this.send(method, params),
    on: (_event: 'message', handler: Handler): void => {
      this.handlers.push(handler)
    }
  }

  readonly mainFrame = {
    executeJavaScript: (script: string, userGesture = false): Promise<unknown> =>
      this.evaluate(script, userGesture),
    url: ''
  }

  private async evaluate(expression: string, userGesture: boolean): Promise<unknown> {
    const r = (await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture
    })) as {
      result?: { value?: unknown }
      exceptionDetails?: { text?: string; exception?: { description?: string } }
    }
    if (r.exceptionDetails)
      throw new Error(
        r.exceptionDetails.exception?.description ?? r.exceptionDetails.text ?? 'Script error'
      )
    return r.result?.value
  }

  isDestroyed(): boolean {
    return this.closed
  }
  isFocused(): boolean {
    return true
  }
  focus(): void {
    void this.send('Page.bringToFront', {}).catch(() => undefined)
  }
  getURL(): string {
    return this.url
  }
  async loadURL(href: string): Promise<void> {
    await this.send('Page.navigate', { url: href })
  }
  /** The window's page as a picture (the whole page that shows; `rect` is ignored). */
  async capturePage(): Promise<NativeImage> {
    const r = (await this.send('Page.captureScreenshot', { format: 'png' })) as { data: string }
    return nativeImage.createFromBuffer(Buffer.from(r.data, 'base64'))
  }
  /** Electron's input events, sent as DevTools mouse events. */
  sendInputEvent(e: {
    type: string
    x: number
    y: number
    button?: string
    clickCount?: number
  }): void {
    const type =
      e.type === 'mouseDown'
        ? 'mousePressed'
        : e.type === 'mouseUp'
          ? 'mouseReleased'
          : 'mouseMoved'
    void this.send('Input.dispatchMouseEvent', {
      type,
      x: e.x,
      y: e.y,
      button: e.button ?? 'none',
      clickCount: e.clickCount ?? 0
    }).catch(() => undefined)
  }
  /** The window's page size, for the tools' bounds checks. */
  async viewport(): Promise<{ x: number; y: number; width: number; height: number }> {
    const size = (await this.evaluate('({ w: innerWidth, h: innerHeight })', false)) as {
      w: number
      h: number
    }
    return { x: 0, y: 0, width: size.w, height: size.h }
  }
  close(): void {
    this.ws.close()
  }
}
