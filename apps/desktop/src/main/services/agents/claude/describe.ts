import { browserLabel } from '../../browser/labels'
import { basename, relative, isAbsolute } from 'path'

// How Claude's tool calls read in chat: plain-language step labels for the files,
// commands and tools it uses.

/** Friendly names for the files a starter project is made of. */
export function describeFile(path: string): string {
  if (path.includes('.forge/attachments')) return 'your attachment'
  if (/(^|\/)(pnpm-lock\.yaml|package-lock\.json|yarn\.lock|bun\.lockb?)$/.test(path))
    return 'the list of installed packages'
  if (/(^|\/)\.gitignore$/.test(path)) return 'the list of files kept out of GitHub'
  if (/(^|\/)AGENTS\.md$|(^|\/)CLAUDE\.md$/.test(path)) return 'the notes for the AI'
  const skill = path.match(/\/skills\/([^/]+)\/SKILL\.md$/)
  if (skill) return `the ${skill[1]} skill`
  if (/\.claude\/skills\//.test(path)) return 'a skill'
  if (/(^|\/)vite\.config\./.test(path)) return 'the build settings'
  if (/(^|\/)tsconfig.*\.json$/.test(path)) return 'the code settings'
  const name = basename(path)
  if (/^App\.(t|j)sx?$/.test(name)) return 'the page layout'
  if (/\.css$/.test(name)) return 'the styles'
  if (name === 'index.html') return 'the page title'
  if (name === 'package.json') return 'the project settings'
  const stem = name.replace(/\.[^.]+$/, '')
  if (/^[A-Z]/.test(stem) && /\.(t|j)sx$/.test(name))
    return `the ${stem.replace(/([a-z])([A-Z])/g, '$1 $2')} section`
  return stem
}

function describeCommand(cmd: string): string {
  if (/\b(pnpm|npm|yarn|bun)\s+(add|install|i)\b/.test(cmd)) return 'Added a package'
  if (/\bgit\b/.test(cmd)) return 'Checked the saved versions'
  return 'Ran a command'
}

const PREVIEW_LINES = 14

const lineCount = (s: unknown): number => (typeof s === 'string' && s ? s.split('\n').length : 0)
const firstLines = (s: unknown): string | null =>
  typeof s === 'string' && s ? s.split('\n').slice(0, PREVIEW_LINES).join('\n') : null

/** Line counts and a short peek at the new code, for steps that change a file. */
export function describeChange(
  name: string,
  input: Record<string, unknown>
): { added?: number; removed?: number; preview?: string | null } {
  if (name === 'Write')
    return { added: lineCount(input.content), removed: 0, preview: firstLines(input.content) }
  if (name === 'Edit')
    return {
      added: lineCount(input.new_string),
      removed: lineCount(input.old_string),
      preview: firstLines(input.new_string)
    }
  if (name === 'MultiEdit' && Array.isArray(input.edits)) {
    const edits = input.edits as { old_string?: string; new_string?: string }[]
    return {
      added: edits.reduce((n, e) => n + lineCount(e.new_string), 0),
      removed: edits.reduce((n, e) => n + lineCount(e.old_string), 0),
      preview: firstLines(edits.map((e) => e.new_string ?? '').join('\n…\n'))
    }
  }
  return {}
}

/** The step label (and detail) shown for one of Claude's tool calls. */
export function describeTool(
  name: string,
  input: Record<string, unknown>,
  cwd: string
): { label: string; detail: string | null } {
  const file = typeof input.file_path === 'string' ? input.file_path : null
  const detail = file ? (isAbsolute(file) ? relative(cwd, file) : file) : null
  switch (name) {
    case 'Read':
      return { label: `Looked at ${describeFile(file ?? '')}`, detail }
    case 'Write':
      return { label: `Created ${describeFile(file ?? '')}`, detail }
    case 'Edit':
    case 'MultiEdit':
    case 'NotebookEdit':
      return { label: `Updated ${describeFile(file ?? '')}`, detail }
    case 'Bash': {
      const cmd = String(input.command ?? '')
      return { label: describeCommand(cmd), detail: cmd }
    }
    case 'Glob':
    case 'Grep':
    case 'LS':
      return {
        label: 'Searched the project',
        detail: String(input.pattern ?? input.path ?? '') || null
      }
    case 'TodoWrite':
      return { label: 'Planned the steps', detail: null }
    case 'WebSearch':
      return { label: 'Searched the web', detail: String(input.query ?? '') || null }
    case 'WebFetch':
      return { label: 'Read a web page', detail: String(input.url ?? '') || null }
    case 'Task':
    case 'Agent':
      return {
        label: input.description
          ? `Asked a helper: ${String(input.description)}`
          : 'Asked a helper',
        detail: typeof input.prompt === 'string' ? input.prompt.slice(0, 400) : null
      }
    case 'Skill': {
      // Plugin skills arrive as "<plugin>:<skill>" (forge:forge-design, forge-neon:forge-neon).
      const skill = String(input.skill ?? input.name ?? '').replace(/^[\w-]+:/, '')
      const forge: Record<string, string> = {
        'forge-design': 'Followed the design guide',
        'forge-copy': 'Followed the writing guide',
        'forge-app-ui': 'Followed the app design guide',
        'forge-review': 'Checked the work against the quality list',
        'forge-server': 'Followed the server guide',
        'forge-github': 'Followed the GitHub guide',
        'forge-styles': 'Followed the site style guide',
        'forge-components': 'Followed the components guide',
        'forge-neon': 'Followed the Neon database guide',
        'forge-neon-storage': 'Followed the Neon file storage guide',
        'neon-auth': 'Followed the Neon sign-in guide',
        'neon-postgres': 'Followed the Neon Postgres guide',
        'neon-object-storage': 'Followed the Neon storage guide',
        'forge-cashiar': 'Followed the Cashiar guide'
      }
      return { label: forge[skill] ?? `Used the ${skill} skill`, detail: null }
    }
    default: {
      const [, server, tool] = name.match(/^mcp__([^_]+(?:-[^_]+)*)__(.+)$/) ?? []
      const preview = browserLabel(server, tool ?? '', input)
      if (preview) return { label: preview, detail: null }
      return { label: `Used ${name.replace(/^mcp__/, '').replace(/__/g, ' ')}`, detail: null }
    }
  }
}
