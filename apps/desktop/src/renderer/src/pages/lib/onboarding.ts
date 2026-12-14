import type { SetupProgress, ToolStatus } from '@shared/models'
import { COMPUTER } from '@renderer/lib/osWords'

// Setup's wording and the plain decisions behind each row on the Welcome page.

/** What each build tool is called, why Forge needs it, and its install button. */
export const TOOL_COPY: Record<ToolStatus['id'], { name: string; why: string; button: string }> = {
  git: {
    name: 'Git',
    why: 'Saves a version after every change, so you can always go back.',
    button: 'Install'
  },
  node: {
    name: 'Node.js',
    why: 'Runs the live preview of your site.',
    button: 'Install for me'
  }
}

/** What each AI is called, and what setting it up means. */
export const AGENT_COPY = {
  claude: {
    name: 'Claude',
    missing: 'Builds with Claude. Forge downloads it from Anthropic once (about 190 MB).'
  },
  codex: {
    name: 'ChatGPT (Codex)',
    missing:
      'Optional. Builds with GPT models. Forge downloads Codex from OpenAI once (about 150 MB).'
  },
  deepseek: {
    name: 'DeepSeek',
    missing:
      'Optional. Builds with DeepSeek models. Forge downloads DeepSeek Harness once (about 800 MB).'
  },
  antigravity: {
    name: 'Antigravity',
    missing: 'Optional. Install Antigravity CLI (agy) from antigravity.google, then check again.'
  }
} as const

/** The line under a build tool: its version when ready, otherwise why it's needed. */
export function toolDetail(tool: ToolStatus): string {
  const copy = TOOL_COPY[tool.id]
  return tool.ok
    ? `Ready · version ${tool.version}. ${copy.why}`
    : (tool.note ?? `Not on this ${COMPUTER} yet. ${copy.why}`)
}

/** Whether an install is under way (or waiting on the person). */
export function isInstalling(p: SetupProgress | undefined): boolean {
  return p?.state === 'running' || p?.state === 'waiting'
}

/** What still blocks Continue, in plain words. */
export function missingList(tools: ToolStatus[] | null, agentReady: boolean): string[] {
  const out: string[] = []
  for (const t of tools ?? []) if (!t.ok) out.push(t.id === 'git' ? 'Git' : 'Node.js')
  if (!agentReady) out.push('Claude or ChatGPT (set up and signed in)')
  return out
}
