// A small MCP client over streamable HTTP: enough to list a server's tools and call
// them for a model that has no MCP support of its own (Forge's browser, connectors).

import type { McpServer } from '../../contract/turn'

/** A tool as an MCP server lists it. */
export interface McpTool {
  name: string
  description?: string
  inputSchema?: Record<string, unknown>
}

interface RpcReply {
  id?: number
  result?: unknown
  error?: { message?: string }
}

/** One connection to one MCP server. */
export class McpHttpClient {
  private nextId = 1
  private session: string | null = null

  constructor(private readonly server: McpServer) {}

  /** The handshake; call once before anything else. */
  async connect(): Promise<void> {
    await this.request('initialize', {
      protocolVersion: '2025-06-18',
      capabilities: {},
      clientInfo: { name: 'forge', version: '1' }
    })
    await this.post({ jsonrpc: '2.0', method: 'notifications/initialized' })
  }

  async listTools(): Promise<McpTool[]> {
    const res = (await this.request('tools/list', {})) as { tools?: McpTool[] }
    return res.tools ?? []
  }

  /** Calls a tool; the text it returns, and whether the server says it failed. */
  async callTool(
    name: string,
    args: Record<string, unknown>
  ): Promise<{ ok: boolean; output: string }> {
    const res = (await this.request('tools/call', { name, arguments: args })) as {
      content?: { type?: string; text?: string }[]
      isError?: boolean
    }
    const text = (res.content ?? [])
      .map((c) => (c.type === 'text' ? (c.text ?? '') : `[${c.type ?? 'content'}]`))
      .join('\n')
    return { ok: !res.isError, output: text }
  }

  private headers(): Record<string, string> {
    const h: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream'
    }
    if (this.server.token)
      h[this.server.header ?? 'Authorization'] = this.server.header
        ? this.server.token
        : `Bearer ${this.server.token}`
    if (this.session) h['Mcp-Session-Id'] = this.session
    return h
  }

  private async post(body: unknown): Promise<Response> {
    const res = await fetch(this.server.url, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify(body)
    })
    const session = res.headers.get('mcp-session-id')
    if (session) this.session = session
    if (!res.ok) throw new Error(`${this.server.name} answered ${res.status}.`)
    return res
  }

  private async request(method: string, params: unknown): Promise<unknown> {
    const id = this.nextId++
    const res = await this.post({ jsonrpc: '2.0', id, method, params })
    const reply = (res.headers.get('content-type') ?? '').includes('text/event-stream')
      ? findInStream(await res.text(), id)
      : ((await res.json()) as RpcReply)
    if (!reply) throw new Error(`${this.server.name} sent no answer to ${method}.`)
    if (reply.error)
      throw new Error(reply.error.message ?? `${this.server.name} refused ${method}.`)
    return reply.result
  }
}

/** The reply with this id among a server-sent event stream's `data:` lines. */
function findInStream(text: string, id: number): RpcReply | null {
  for (const line of text.split('\n')) {
    if (!line.startsWith('data:')) continue
    try {
      const message = JSON.parse(line.slice(5).trim()) as RpcReply
      if (message.id === id) return message
    } catch {
      // not JSON: skip
    }
  }
  return null
}
