// Calls one tool on a connector's remote MCP server from Forge itself (not through the
// AI), over MCP's streamable HTTP transport. Used to set the site up right after
// signing in, for example asking Resend for a sending-only key, and checks a custom MCP
// server the person adds (custom-mcp.ts).

type Fetch = typeof fetch

const PROTOCOL = '2025-06-18'

interface RpcReply {
  result?: {
    content?: { type: string; text?: string }[]
    isError?: boolean
    tools?: { name: string }[]
  }
  error?: { message: string }
}

/** The JSON-RPC reply in a response that is either plain JSON or a server-sent event stream. */
export function readReply(body: string, contentType: string | null): RpcReply {
  if (!contentType?.includes('text/event-stream')) return JSON.parse(body) as RpcReply
  let last: RpcReply | null = null
  for (const line of body.split(/\r?\n/))
    if (line.startsWith('data:')) {
      const msg = JSON.parse(line.slice(5).trim()) as RpcReply & { id?: unknown }
      if ('result' in msg || 'error' in msg) last = msg
    }
  if (!last) throw new Error('The service sent no answer.')
  return last
}

/** An answer the server refused with an HTTP status (401: it wants a sign-in). */
export class McpHttpError extends Error {
  constructor(readonly status: number) {
    super(`The service said ${status}.`)
  }
}

interface Session {
  ask: (method: string, params: object) => Promise<RpcReply>
  close: () => Promise<void>
}

/** Opens an MCP session (initialize, then initialized) with these request headers. */
async function open(url: string, headers: Record<string, string>, f: Fetch): Promise<Session> {
  let session: string | null = null
  let id = 0
  const post = async (msg: object): Promise<Response> => {
    const res = await f(url, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        'MCP-Protocol-Version': PROTOCOL,
        ...(session ? { 'Mcp-Session-Id': session } : {})
      },
      body: JSON.stringify(msg),
      signal: AbortSignal.timeout(20_000)
    })
    if (!res.ok) throw new McpHttpError(res.status)
    return res
  }
  const ask = async (method: string, params: object): Promise<RpcReply> => {
    const res = await post({ jsonrpc: '2.0', id: ++id, method, params })
    session = res.headers.get('mcp-session-id') ?? session
    return readReply(await res.text(), res.headers.get('content-type'))
  }
  const init = await ask('initialize', {
    protocolVersion: PROTOCOL,
    capabilities: {},
    clientInfo: { name: 'forge', version: '1' }
  })
  if (init.error) throw new Error(init.error.message)
  await post({ jsonrpc: '2.0', method: 'notifications/initialized' })
  return {
    ask,
    // Done with the session (the server may not keep them; that's fine).
    close: async () => {
      if (session)
        await f(url, {
          method: 'DELETE',
          headers: { ...headers, 'Mcp-Session-Id': session }
        }).catch(() => undefined)
    }
  }
}

/** Runs `tool` with `args` and returns the text it answered with. Throws on any error. */
export async function callTool(
  url: string,
  token: string,
  tool: string,
  args: Record<string, unknown>,
  f: Fetch = fetch
): Promise<string> {
  const s = await open(url, { Authorization: `Bearer ${token}` }, f)
  const reply = await s.ask('tools/call', { name: tool, arguments: args })
  if (reply.error) throw new Error(reply.error.message)
  const text = (reply.result?.content ?? []).map((c) => c.text ?? '').join('\n')
  if (reply.result?.isError) throw new Error(text || 'The service refused.')
  await s.close()
  return text
}

/** The names of the tools a server offers. Throws McpHttpError when it refuses. */
export async function listTools(
  url: string,
  headers: Record<string, string>,
  f: Fetch = fetch
): Promise<string[]> {
  const s = await open(url, headers, f)
  const reply = await s.ask('tools/list', {})
  if (reply.error) throw new Error(reply.error.message)
  await s.close()
  return (reply.result?.tools ?? []).map((t) => t.name)
}
