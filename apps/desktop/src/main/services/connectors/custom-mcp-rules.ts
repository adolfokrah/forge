import type { CustomMcpAuth } from '@shared/models'

// The rules for a custom MCP server, kept free of storage and network so they're tested
// on their own (custom-mcp-rules.test.ts).

/** A header name an API key can go in: letters, digits and dashes. */
export const HEADER_NAME = /^[A-Za-z][A-Za-z0-9-]{0,63}$/

/**
 * Why this address can't be used, or null. Only https, so keys never travel in the clear;
 * http only to this Mac (a server the person runs locally).
 */
export function urlProblem(raw: string): string | null {
  let u: URL
  try {
    u = new URL(raw.trim())
  } catch {
    return 'Enter the server’s full address, like https://example.com/mcp.'
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname)
  if (u.protocol === 'https:' || (u.protocol === 'http:' && local)) return null
  return 'The address has to start with https://.'
}

/**
 * The server's name for the AI (its tools show as mcp__<id>__<tool>): from the name the
 * person gave it, plus a few random letters so two projects' servers never share keys.
 */
export function customMcpId(name: string, suffix: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24)
  return `custom-${slug || 'mcp'}-${suffix}`
}

/** The headers each request to the server carries. */
export function authHeaders(
  auth: CustomMcpAuth,
  header: string | null,
  secret: string | null
): Record<string, string> {
  if (!secret || auth === 'none') return {}
  if (auth === 'api_key' && header) return { [header]: secret }
  return { Authorization: `Bearer ${secret}` }
}
