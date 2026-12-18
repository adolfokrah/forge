import { spawnTool as spawn } from '../../../lib/spawn'
import type { TurnTools } from '@forge/harness'
import { createInterface } from 'readline'
import type { AgentEvent, Effort, PermissionLevel } from '@shared/models'
import { FORGE_PLUGIN_DIR } from '../instructions'
import { createClaudeParser } from './parse'
import { describeTool } from './describe'
import type { AskUser } from '../ask-user'
import { withdraw } from '../prompts'
import { recordClaudeRateLimit } from '../../usage/usage'
import { writeMcpConfig, writeRunFile } from '../mcp-config'
import { hasSavedSession } from './sessions'
import { sandboxSettings } from './sandbox'
import { createWriteTap, type FileDraft } from './write-tap'

// Commands the agent may run without a card in every mode: none of them can run other
// code, write a file's contents or send anything off the machine. No git: git log/diff
// write files with --output, and git status runs a repo's core.fsmonitor command. Skill
// only reaches Forge's and the person's own skills: project skills (which come from the
// repo and could grant themselves tools) aren't loaded, see --setting-sources below.
const SAFE_TOOLS = ['Bash(ls:*)', 'Bash(mkdir:*)', 'Skill']

// Package managers, Node and web pages can run any code or reach any site, so "Always
// ask" shows a card for them. The other modes already let the agent act on its own.
const RUNNER_TOOLS = [
  'Bash(pnpm:*)',
  'Bash(npm:*)',
  'Bash(npx:*)',
  'Bash(yarn:*)',
  'Bash(bun:*)',
  'Bash(corepack:*)',
  'Bash(figlens:*)',
  'Bash(node:*)',
  'WebFetch'
]

/** What runs without a card at this permission level. */
export function allowedTools(level: PermissionLevel, always: string[]): string {
  return [...SAFE_TOOLS, ...(level === 'ask' ? [] : RUNNER_TOOLS), ...always].join(',')
}

export interface ClaudeRun {
  done: Promise<void>
  cancel: () => void
  /** Follows a permission level the person picked mid-reply (Claude's own mode switch). */
  setPermissions: (level: PermissionLevel) => void
}

type ControlRequest = {
  type: 'control_request'
  request_id: string
  request: {
    subtype: string
    tool_name?: string
    input?: Record<string, unknown>
    permission_suggestions?: unknown[]
  }
}

type PermissionResult =
  | { behavior: 'allow'; updatedInput: Record<string, unknown>; updatedPermissions?: unknown[] }
  | { behavior: 'deny'; message: string }

/** Claude's own modes: Forge's safe list + cards, its safety check, or no checks. */
const MODE: Record<PermissionLevel, string> = {
  ask: 'acceptEdits',
  auto: 'auto',
  skip: 'bypassPermissions'
}

const EFFORT: Record<Effort, string> = { low: 'low', medium: 'medium', high: 'high' }

/** How long Claude may stay silent after its background work ends before the reply ends. */
const FOLLOW_UP_MS = 60_000

/**
 * Runs one chat turn with Claude Code over its two-way stream-json protocol:
 * the prompt goes in as a message, events stream out, and Claude's questions,
 * permission requests and plans come back as control requests that Forge
 * shows as cards and answers with the person's choice.
 */
export function runClaude(opts: {
  binary: string
  env: NodeJS.ProcessEnv
  cwd: string
  prompt: string
  model: string
  sessionId?: string
  instructions: string
  effort?: Effort
  planFirst?: boolean
  permissions: PermissionLevel
  /** The person's other projects, kept out of reach of Claude's commands. */
  otherProjects?: string[]
  connectors: TurnTools
  /** Files being written, while they're typed (Artifacts shows frames filling in live). */
  onFileDraft?: (d: FileDraft) => void
  ask: AskUser
  onEvent: (e: AgentEvent) => void
}): ClaudeRun {
  // Commands run in Claude Code's sandbox (see sandbox.ts); Forge's skills stay readable.
  const sandbox = sandboxSettings(opts.permissions, opts.cwd, opts.otherProjects ?? [], [
    FORGE_PLUGIN_DIR,
    ...opts.connectors.pluginDirs
  ])
  // Private files Claude reads at start (see mcp-config.ts): the keys, and the long
  // texts that would overflow a Windows command line.
  const files = {
    mcp: opts.connectors.mcp.length
      ? writeMcpConfig(
          opts.connectors.mcp.map(({ name, url, token, header, alwaysLoad }) => ({
            name,
            url,
            token,
            header,
            alwaysLoad
          }))
        )
      : null,
    instructions: writeRunFile('instructions.md', opts.instructions),
    settings: sandbox ? writeRunFile('settings.json', JSON.stringify(sandbox)) : null
  }
  const removeFiles = (): void => {
    files.mcp?.remove()
    files.instructions.remove()
    files.settings?.remove()
  }
  const args = [
    '-p',
    '--output-format',
    'stream-json',
    '--input-format',
    'stream-json',
    '--verbose',
    '--include-partial-messages',
    // Permission requests and questions come to Forge instead of being refused.
    '--permission-prompt-tool',
    'stdio',
    // Only the person's own Claude settings: a project's .claude/settings.json (hooks,
    // allow rules) and .mcp.json come from the repo, so they're never loaded. The
    // project's notes reach Claude through Forge's instructions instead.
    '--setting-sources',
    'user',
    ...(files.settings ? ['--settings', files.settings.path] : []),
    '--strict-mcp-config',
    '--model',
    opts.model,
    '--permission-mode',
    opts.planFirst ? 'plan' : MODE[opts.permissions],
    // Lets the mode switch to bypass later: a plan approved in a project that skips
    // permissions, or the person picking "Skip all permissions" mid-reply. It only allows
    // the switch; the mode above is what applies until Forge asks for one.
    '--allow-dangerously-skip-permissions',
    ...(opts.effort ? ['--effort', EFFORT[opts.effort]] : []),
    '--allowedTools',
    allowedTools(opts.permissions, opts.connectors.alwaysTools),
    // Connector skills, and their tools (keys in a private file read once at start).
    ...opts.connectors.pluginDirs.flatMap((d) => ['--plugin-dir', d, '--add-dir', d]),
    ...(files.mcp ? ['--mcp-config', files.mcp.path] : []),
    '--append-system-prompt-file',
    files.instructions.path,
    // Forge's built-in design skills, and permission to read them.
    '--plugin-dir',
    FORGE_PLUGIN_DIR,
    '--add-dir',
    FORGE_PLUGIN_DIR,
    ...(opts.sessionId && hasSavedSession(opts.sessionId, opts.env)
      ? ['--resume', opts.sessionId]
      : [])
  ]
  const proc = spawn(opts.binary, args, {
    cwd: opts.cwd,
    // No connector keys here: commands the AI runs inherit this environment.
    env: opts.env,
    stdio: 'pipe'
  })
  const write = (o: unknown): void => {
    if (!proc.stdin.destroyed) proc.stdin.write(JSON.stringify(o) + '\n')
  }
  let nextId = 0
  const request = (req: Record<string, unknown>): void =>
    write({ type: 'control_request', request_id: `forge-${++nextId}`, request: req })

  request({ subtype: 'initialize' })
  // The prompt travels as a JSON message, so nothing in it can be read as a flag.
  write({
    type: 'user',
    message: { role: 'user', content: opts.prompt },
    parent_tool_use_id: null,
    session_id: ''
  })

  // The permission level now (the person may change it mid-reply), and whether the plan
  // still waits for approval (Plan first).
  let level = opts.permissions
  let planning = !!opts.planFirst

  const open = new Map<string, string>() // Claude's request id -> Forge prompt id

  const decide = async (
    requestId: string,
    req: ControlRequest['request']
  ): Promise<PermissionResult> => {
    const ask: AskUser = (p) => {
      const asked = opts.ask(p)
      open.set(requestId, asked.id)
      return asked
    }
    const tool = req.tool_name ?? ''
    const input = req.input ?? {}

    if (tool === 'AskUserQuestion' && Array.isArray(input.questions)) {
      const qs = input.questions as {
        question: string
        header?: string
        options?: { label: string; description?: string }[]
        multiSelect?: boolean
      }[]
      const { answer } = ask({
        kind: 'question',
        questions: qs.map((q, i) => ({
          id: String(i),
          header: q.header ?? '',
          question: q.question,
          options: (q.options ?? []).map((o) => ({
            label: o.label,
            description: o.description ?? ''
          })),
          multi: !!q.multiSelect
        }))
      })
      const a = await answer
      if (!a || a.kind !== 'question')
        return { behavior: 'deny', message: 'The user did not answer.' }
      const answers = Object.fromEntries(
        qs.map((q, i) => [q.question, (a.answers[String(i)] ?? []).join(', ') || '[No preference]'])
      )
      return { behavior: 'allow', updatedInput: { ...input, answers } }
    }

    if (tool === 'ExitPlanMode') {
      const plan = typeof input.plan === 'string' ? input.plan : ''
      const { answer } = ask({ kind: 'plan', plan })
      const a = await answer
      if (a?.kind === 'plan' && a.approve) {
        // Building starts now, with the same rules as a normal turn.
        planning = false
        request({ subtype: 'set_permission_mode', mode: MODE[level] })
        return { behavior: 'allow', updatedInput: input }
      }
      const feedback = a?.kind === 'plan' ? a.feedback?.trim() : ''
      return {
        behavior: 'deny',
        message: feedback
          ? `The user wants changes to the plan: ${feedback}`
          : 'The user did not approve the plan yet. Ask what they would like changed.'
      }
    }

    const { label, detail } = describeTool(tool, input, opts.cwd)
    const { answer } = ask({ kind: 'permission', title: label, detail })
    const a = await answer
    if (a?.kind === 'permission' && a.decision !== 'deny')
      return {
        behavior: 'allow',
        updatedInput: input,
        // "Always allow" keeps Claude's own suggested rule for this project.
        ...(a.decision === 'always' && req.permission_suggestions?.length
          ? { updatedPermissions: req.permission_suggestions }
          : {})
      }
    return { behavior: 'deny', message: 'The user said no.' }
  }

  const onControl = (m: ControlRequest): void => {
    if (m.request.subtype !== 'can_use_tool') {
      write({
        type: 'control_response',
        response: { subtype: 'error', request_id: m.request_id, error: 'Not supported by Forge.' }
      })
      return
    }
    void decide(m.request_id, m.request).then((response) => {
      open.delete(m.request_id)
      write({
        type: 'control_response',
        response: { subtype: 'success', request_id: m.request_id, response }
      })
    })
  }

  let finished = false
  // Background work (commands, helper agents) still running, and the turn's end while
  // Claude waits for it.
  let running = 0
  let held: AgentEvent | null = null
  let followUp: ReturnType<typeof setTimeout> | undefined
  const endTurn = (e: AgentEvent): void => {
    clearTimeout(followUp)
    held = null
    finished = true
    // The turn is over: closing input lets Claude exit.
    proc.stdin.end()
    opts.onEvent(e)
  }
  const waitForFollowUp = (): void => {
    clearTimeout(followUp)
    followUp = setTimeout(() => held && endTurn(held), FOLLOW_UP_MS)
  }
  const stderr: string[] = []
  const parse = createClaudeParser(opts.cwd)
  const tap = opts.onFileDraft ? createWriteTap(opts.onFileDraft) : null
  createInterface({ input: proc.stdout }).on('line', (line) => {
    tap?.(line)
    // Claude has read its settings by the time it says anything: remove the files.
    removeFiles()
    // Claude withdrew a question (e.g. it was answered another way).
    if (line.startsWith('{"type":"control_cancel_request"')) {
      try {
        const id = open.get((JSON.parse(line) as { request_id: string }).request_id)
        if (id) withdraw(id)
      } catch {
        // malformed line: ignore
      }
      return
    }
    if (line.startsWith('{"type":"control_request"')) {
      try {
        return onControl(JSON.parse(line) as ControlRequest)
      } catch {
        return
      }
    }
    // Plan usage arrives on every run; keep it so the UI can warn before limits bite.
    if (line.includes('"rate_limit_event"')) {
      try {
        recordClaudeRateLimit(JSON.parse(line).rate_limit_info ?? {})
      } catch {
        // malformed line: ignore
      }
    }
    for (const e of parse(line)) {
      if (e.type === 'background') {
        running = e.tasks.length
        // Claude carries on by itself once its background work ends; if it stays silent,
        // the reply it already gave is the answer.
        if (!running && held) waitForFollowUp()
      } else if (e.type === 'done') {
        // Closing input now would kill the work Claude left running: the reply waits.
        if (e.ok && running) {
          held = e
          continue
        }
        endTurn(e)
        continue
      } else if (held) clearTimeout(followUp)
      opts.onEvent(e)
    }
  })
  createInterface({ input: proc.stderr }).on('line', (line) => stderr.push(line))
  proc.stdin.on('error', () => null)

  const done = new Promise<void>((resolve) => {
    proc.on('exit', removeFiles)
    proc.on('error', (e) => {
      removeFiles()
      finished = true
      opts.onEvent({ type: 'done', ok: false, message: e.message })
      resolve()
    })
    proc.on('exit', (code, signal) => {
      clearTimeout(followUp)
      if (!finished) {
        const message =
          // Claude Code catches the signal and exits with 143 (128 + SIGTERM) itself.
          signal === 'SIGTERM' || code === 143
            ? 'Stopped.'
            : stderr.slice(-3).join('\n') || `Claude stopped (code ${code}).`
        opts.onEvent({ type: 'done', ok: false, message })
      }
      resolve()
    })
  })

  return {
    done,
    cancel: () => proc.kill('SIGTERM'),
    setPermissions: (next) => {
      level = next
      // While planning, Claude stays in plan mode; approving the plan applies the level.
      if (!planning) request({ subtype: 'set_permission_mode', mode: MODE[next] })
    }
  }
}
