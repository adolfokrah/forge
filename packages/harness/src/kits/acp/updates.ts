import type { McpServer } from '../../contract/turn'
// ACP `session/update` payloads, turned into the pieces of Forge's events: message
// text, tool steps with their output, and the plan's to-do list.

import type { AgentStep, TodoItem } from '../../contract/events'
import type { AcpUpdate } from './client'

/** Plain words for a tool's category, when the agent gives no title of its own. */
const KIND_LABEL: Record<string, string> = {
  read: 'Read a file',
  edit: 'Change a file',
  delete: 'Delete a file',
  move: 'Move a file',
  search: 'Search the project',
  execute: 'Run a command',
  think: 'Think it through',
  fetch: 'Fetch a page',
  switch_mode: 'Switch modes',
  other: 'Work on the project'
}

/** A message chunk's text (the block is a ContentBlock, not a list of them). */
export function contentText(block: unknown): string {
  const b = block as { type?: string; text?: unknown } | undefined
  return b?.type === 'text' && typeof b.text === 'string' ? b.text : ''
}

/** An image content block's picture (base64) and type, or null for anything else. */
export function contentImage(block: unknown): { data: string; mimeType: string } | null {
  const b = block as { type?: string; data?: unknown; mimeType?: unknown } | undefined
  return b?.type === 'image' && typeof b.data === 'string' && b.data
    ? { data: b.data, mimeType: typeof b.mimeType === 'string' ? b.mimeType : 'image/png' }
    : null
}

/** Text out of ACP tool content blocks (output text, file diffs). */
export function blocksText(blocks: unknown): string {
  if (!Array.isArray(blocks)) return ''
  const out: string[] = []
  for (const raw of blocks) {
    const block = raw as Record<string, unknown>
    if (block.type === 'content') {
      const inner = block.content as { type?: string; text?: unknown } | undefined
      if (inner?.type === 'text' && typeof inner.text === 'string') out.push(inner.text)
    } else if (block.type === 'diff') {
      const next = typeof block.newText === 'string' ? block.newText : ''
      if (next) out.push(next)
    }
  }
  return out.join('\n')
}

/** The last few thousand characters, for a step's expandable output. */
export function tail(text: string): string {
  const limit = 4000
  return text.length <= limit ? text : `…\n${text.slice(-limit)}`
}

/**
 * An MCP tool's call in plain words, for agents that name them `<server>_<tool>`
 * (OpenCode): "shop_list_orders" is "Use shop: list orders". Null for anything else.
 */
export function mcpToolLabel(title: string, servers: AcpServerNames): string | null {
  for (const entry of servers) {
    const server = typeof entry === 'string' ? { name: entry } : entry
    const prefix = `${server.name.replace(/[^\w-]/g, '_')}_`
    if (title.startsWith(prefix) && title.length > prefix.length) {
      const tool = title.slice(prefix.length)
      return server.titles?.[tool] ?? `Use ${server.name}: ${tool.replace(/[_.]/g, ' ')}`
    }
  }
  return null
}

/** The session's MCP servers: names, or servers with their tools' plain-word titles. */
export type AcpServerNames = (string | Pick<McpServer, 'name' | 'titles'>)[]

/** Plain words for a tool an agent names only by its id (OpenCode's "skill"). */
const TOOL_LABEL: Record<string, string> = {
  skill: 'Followed a skill',
  todowrite: 'Updated the to-do list',
  todoread: 'Checked the to-do list',
  webfetch: 'Fetched a page',
  websearch: 'Searched the web',
  task: 'Asked a helper',
  glob: 'Looked for files',
  grep: 'Searched the project',
  list: 'Looked through a folder',
  // Tools an agent may name a step by before it says more (OpenCode's first update).
  bash: KIND_LABEL.execute,
  read: KIND_LABEL.read,
  write: KIND_LABEL.edit,
  edit: KIND_LABEL.edit
}

/** The label and detail a step shows, from whatever the tool call describes. */
export function stepFor(update: AcpUpdate, servers: AcpServerNames = []): AgentStep {
  const kind = typeof update.kind === 'string' ? update.kind : 'other'
  const title = typeof update.title === 'string' ? update.title.trim() : ''
  const command = (update.rawInput as { command?: unknown } | undefined)?.command
  // A command as the title ("sed -n …") reads as "Run a command", with the command below.
  const label =
    title && title !== command
      ? (mcpToolLabel(title, servers) ?? TOOL_LABEL[title] ?? title)
      : (KIND_LABEL[kind] ?? (command ? KIND_LABEL.execute : KIND_LABEL.other))
  const locations = Array.isArray(update.locations) ? update.locations : []
  const paths = locations
    .map((l) => (l as { path?: unknown }).path)
    .filter((p): p is string => typeof p === 'string' && p.length > 0)
  const raw = update.rawInput as { command?: unknown } | undefined
  const detail =
    paths.length > 0
      ? paths.join(', ')
      : raw && typeof raw.command === 'string'
        ? raw.command
        : null
  return { id: String(update.toolCallId ?? ''), label, detail, state: 'running' }
}

/** The plan's entries as Forge's to-do list. */
export function todosFor(update: AcpUpdate): TodoItem[] {
  const entries = Array.isArray(update.entries) ? update.entries : []
  return entries.map((raw) => {
    const entry = raw as { content?: unknown; status?: unknown }
    const status =
      entry.status === 'completed'
        ? 'completed'
        : entry.status === 'in_progress'
          ? 'in_progress'
          : 'pending'
    return { text: typeof entry.content === 'string' ? entry.content : '', status }
  })
}
