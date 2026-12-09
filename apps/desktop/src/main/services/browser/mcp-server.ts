import { createServer, type IncomingMessage, type Server } from 'http'
import { randomBytes } from 'crypto'
import type { AddressInfo } from 'net'
import { emit } from '../../lib/events'
import * as tools from './tools'

// "forge-browser": an MCP server (Streamable HTTP, JSON replies) that Claude and
// Codex use to drive the preview. It listens on 127.0.0.1 only, and each AI run
// gets its own token, which only reaches that run's project.

export const SERVER_NAME = 'forge-browser'

interface Tool {
  name: string
  /** Shown to the person in chat. */
  title: string
  description: string
  inputSchema: Record<string, unknown>
  run: (projectId: string, args: Record<string, unknown>) => Promise<tools.ToolResult>
}

const num = (v: unknown): number | undefined =>
  typeof v === 'number' && Number.isInteger(v) && v > 0 ? v : undefined
const str = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined)

export const TOOLS: Tool[] = [
  {
    name: 'look',
    title: 'Looked at the preview',
    description:
      'See the live preview of the site: a screenshot plus a numbered list of everything you can click or type into, and the page text. Call it before clicking, and again after anything changes.',
    inputSchema: {
      type: 'object',
      properties: {
        screenshot: { type: 'boolean', description: 'Include a screenshot (default true).' }
      }
    },
    run: (p, a) => tools.look(p, a.screenshot !== false)
  },
  {
    name: 'click',
    title: 'Clicked in the preview',
    description:
      'Click an element in the preview, by its number from look (preferred) or by its visible text. Uses a real mouse click.',
    inputSchema: {
      type: 'object',
      properties: {
        ref: { type: 'integer', description: 'The element number from look.' },
        text: { type: 'string', description: 'Visible text of the element, if you have no number.' }
      }
    },
    run: (p, a) => tools.click(p, num(a.ref), str(a.text))
  },
  {
    name: 'type',
    title: 'Typed in the preview',
    description:
      'Type text into a field in the preview (by its number from look). Replaces what is there unless clear is false. Set submit to press Enter afterwards.',
    inputSchema: {
      type: 'object',
      properties: {
        ref: { type: 'integer', description: 'The field number from look.' },
        label: { type: 'string', description: 'The field label, if you have no number.' },
        text: { type: 'string' },
        clear: { type: 'boolean', description: 'Empty the field first (default true).' },
        submit: { type: 'boolean', description: 'Press Enter after typing.' }
      },
      required: ['text']
    },
    run: (p, a) =>
      tools.type(p, num(a.ref), String(a.text ?? ''), {
        label: str(a.label),
        clear: a.clear !== false,
        submit: a.submit === true
      })
  },
  {
    name: 'press',
    title: 'Pressed a key in the preview',
    description:
      'Press a key in the preview: Enter, Tab, Escape, Backspace, Space or an arrow key.',
    inputSchema: {
      type: 'object',
      properties: {
        key: {
          type: 'string',
          enum: [
            'Enter',
            'Tab',
            'Escape',
            'Backspace',
            'Space',
            'ArrowDown',
            'ArrowUp',
            'ArrowLeft',
            'ArrowRight'
          ]
        }
      },
      required: ['key']
    },
    run: (p, a) => tools.press(p, String(a.key))
  },
  {
    name: 'scroll',
    title: 'Scrolled the preview',
    description:
      'Scroll the preview page up, down, to the top or bottom, or bring a numbered element into view.',
    inputSchema: {
      type: 'object',
      properties: {
        to: { type: 'string', enum: ['up', 'down', 'top', 'bottom'] },
        ref: { type: 'integer' }
      }
    },
    run: (p, a) =>
      tools.scroll(
        p,
        ['up', 'down', 'top', 'bottom'].includes(String(a.to)) ? (a.to as 'up') : undefined,
        num(a.ref)
      )
  },
  {
    name: 'go',
    title: 'Opened a page in the preview',
    description:
      'Open a page of this site in the preview, e.g. "/pricing", or "back", "forward", "reload".',
    inputSchema: {
      type: 'object',
      properties: { path: { type: 'string' } },
      required: ['path']
    },
    run: (p, a) => tools.go(p, String(a.path ?? ''))
  },
  {
    name: 'resize',
    title: 'Changed the preview size',
    description: 'Show the preview at phone or desktop width, to check the layout on each.',
    inputSchema: {
      type: 'object',
      properties: { device: { type: 'string', enum: ['desktop', 'phone'] } },
      required: ['device']
    },
    run: (p, a) => tools.resize(p, a.device === 'phone' ? 'phone' : 'desktop')
  },
  {
    name: 'logs',
    title: 'Checked the preview for errors',
    description: 'Errors and warnings the browser showed in the preview since the last check.',
    inputSchema: { type: 'object', properties: {} },
    run: (p) => tools.logs(p)
  }
]

/** Tool names as Claude sees them, for --allowedTools (they only touch the local preview). */
export const CLAUDE_TOOL_NAMES = TOOLS.map((t) => `mcp__${SERVER_NAME}__${t.name}`)

/* ---------- tokens: one per AI run ---------- */

const tokens = new Map<string, string>()

export function grant(projectId: string): { token: string; revoke: () => void } {
  const token = randomBytes(24).toString('hex')
  tokens.set(token, projectId)
  return { token, revoke: () => tokens.delete(token) }
}

/* ---------- JSON-RPC ---------- */

type Rpc = {
  jsonrpc: '2.0'
  id?: string | number | null
  method: string
  params?: Record<string, unknown>
}

// Actions in the same project run one at a time, in order.
const queues = new Map<string, Promise<unknown>>()
function queued<T>(projectId: string, job: () => Promise<T>): Promise<T> {
  const next = (queues.get(projectId) ?? Promise.resolve()).then(job, job)
  queues.set(
    projectId,
    next.catch(() => null)
  )
  return next
}

export async function handle(projectId: string, msg: Rpc): Promise<unknown | null> {
  const reply = (result: unknown): unknown => ({ jsonrpc: '2.0', id: msg.id ?? null, result })
  const fail = (code: number, message: string): unknown => ({
    jsonrpc: '2.0',
    id: msg.id ?? null,
    error: { code, message }
  })
  if (msg.id === undefined) return null // a notification: nothing to send back
  switch (msg.method) {
    case 'initialize':
      return reply({
        protocolVersion: (msg.params?.protocolVersion as string) ?? '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: SERVER_NAME, version: '1.0.0' },
        instructions:
          'Drive the live preview of the site you are building, the way a person would: look, then click, type and move between pages. Use it to check your work.'
      })
    case 'ping':
      return reply({})
    case 'tools/list':
      return reply({
        tools: TOOLS.map((t) => ({
          name: t.name,
          title: t.title,
          description: t.description,
          inputSchema: t.inputSchema
        }))
      })
    case 'tools/call': {
      const name = String(msg.params?.name ?? '')
      const tool = TOOLS.find((t) => t.name === name)
      if (!tool) return fail(-32602, `Unknown tool ${name}`)
      const args = (msg.params?.arguments ?? {}) as Record<string, unknown>
      emit('preview:control', { projectId, action: 'busy', busy: true })
      try {
        const out = await queued(projectId, () => tool.run(projectId, args))
        return reply({
          content: [
            { type: 'text', text: out.text },
            ...(out.image
              ? [{ type: 'image', data: out.image.data, mimeType: out.image.mimeType }]
              : [])
          ]
        })
      } catch (e) {
        const message =
          e instanceof tools.ToolError
            ? e.message
            : `Forge could not do that: ${(e as Error).message}`
        return reply({ content: [{ type: 'text', text: message }], isError: true })
      } finally {
        emit('preview:control', { projectId, action: 'busy', busy: false })
      }
    }
    default:
      return fail(-32601, `Method not found: ${msg.method}`)
  }
}

/* ---------- HTTP ---------- */

let server: Server | null = null
let starting: Promise<string> | null = null

async function body(req: IncomingMessage): Promise<string> {
  let size = 0
  const chunks: Buffer[] = []
  for await (const c of req) {
    size += (c as Buffer).length
    if (size > 1_000_000) throw new Error('too large')
    chunks.push(c as Buffer)
  }
  return Buffer.concat(chunks).toString('utf-8')
}

/** Starts the server once; returns its URL. */
export function browserServerUrl(): Promise<string> {
  if (starting) return starting
  starting = new Promise((resolve, reject) => {
    const s = createServer(async (req, res) => {
      const projectId = tokens.get(req.headers.authorization?.match(/^Bearer\s+(\S+)$/)?.[1] ?? '')
      if (!projectId) {
        res.writeHead(401).end()
        return
      }
      if (req.method !== 'POST') {
        // No server-sent stream; replies come back on each POST.
        res.writeHead(405, { Allow: 'POST' }).end()
        return
      }
      try {
        const parsed = JSON.parse(await body(req)) as Rpc | Rpc[]
        const batch = Array.isArray(parsed)
        const out = (
          await Promise.all((batch ? parsed : [parsed]).map((m) => handle(projectId, m)))
        ).filter((r) => r !== null)
        if (!out.length) {
          res.writeHead(202).end()
          return
        }
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify(batch ? out : out[0]))
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        res.end(
          JSON.stringify({
            jsonrpc: '2.0',
            id: null,
            error: { code: -32700, message: 'Parse error' }
          })
        )
      }
    })
    s.on('error', reject)
    s.listen(0, '127.0.0.1', () => {
      server = s
      tools.prepare()
      resolve(`http://127.0.0.1:${(s.address() as AddressInfo).port}/mcp`)
    })
  })
  return starting
}

export function stopBrowserServer(): void {
  server?.close()
  server = null
  starting = null
}
