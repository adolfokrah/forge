import { join, relative, isAbsolute } from 'path'
import type { AgentEvent, AgentStep, Effort, PermissionLevel } from '@shared/models'
import type { AskUser } from '../runner'
import { FORGE_PLUGIN_DIR } from '../instructions'
import { SERVER_NAME as BROWSER_SERVER } from '../../browser/mcp-server'
import { browserLabel } from '../../browser/labels'
import type { RunConnectors } from '../../connectors/run-config'
import { CodexAppServer } from './app-server'
import { describeFile } from '../claude/parse'
import { parseCodexRateLimits, recordUsage } from '../../usage/usage'
import { BUILD_PROFILE, PLAN_PROFILE, permissionProfiles } from './permissions'

// Runs one chat turn with Codex over `codex app-server`, turning its
// notifications into the same AgentEvents Claude produces.

export interface CodexRun {
  done: Promise<void>
  cancel: () => void
}

interface Item {
  type: string
  id: string
  text?: string
  command?: string
  status?: string
  exitCode?: number | null
  changes?: { path: string; kind: unknown; diff: string }[]
  server?: string
  tool?: string
  /** An MCP tool call's arguments. */
  arguments?: unknown
  query?: string
  prompt?: string | null
  aggregatedOutput?: string | null
}

const PREVIEW_LINES = 14

function countDiff(diff: string): { added: number; removed: number; preview: string | null } {
  const lines = diff.split('\n')
  const isHeader = (l: string): boolean => l.startsWith('+++') || l.startsWith('---')
  const added = lines.filter((l) => l.startsWith('+') && !isHeader(l))
  const removed = lines.filter((l) => l.startsWith('-') && !isHeader(l))
  const preview = added
    .slice(0, PREVIEW_LINES)
    .map((l) => l.slice(1))
    .join('\n')
  // A brand-new file may come as plain content, not a diff.
  if (!added.length && !removed.length && diff.trim())
    return { added: lines.length, removed: 0, preview: lines.slice(0, PREVIEW_LINES).join('\n') }
  return { added: added.length, removed: removed.length, preview: preview || null }
}

function describeCommand(cmd: string): string {
  if (/\b(pnpm|npm|yarn|bun)\s+(add|install|i)\b/.test(cmd)) return 'Added a package'
  if (/\b(rg|grep|find|ls|cat|sed -n|head|tail)\b/.test(cmd)) return 'Looked through the project'
  if (/\bgit\b/.test(cmd)) return 'Checked the saved versions'
  return 'Ran a command'
}

/** Steps shown for an item Codex starts. Exported for tests. */
export function stepsForItem(item: Item, cwd: string): AgentStep[] {
  const rel = (p: string): string => (isAbsolute(p) ? relative(cwd, p) : p)
  switch (item.type) {
    case 'commandExecution':
      return [
        {
          id: item.id,
          label: describeCommand(item.command ?? ''),
          detail: item.command ?? null,
          state: 'running'
        }
      ]
    case 'fileChange':
      return (item.changes ?? []).map((c, i) => {
        const kind = JSON.stringify(c.kind)
        const verb = kind.includes('add')
          ? 'Created'
          : kind.includes('delete')
            ? 'Removed'
            : 'Updated'
        return {
          id: i === 0 ? item.id : `${item.id}:${i}`,
          label: `${verb} ${describeFile(rel(c.path))}`,
          detail: rel(c.path),
          state: 'running',
          ...countDiff(c.diff ?? '')
        }
      })
    case 'mcpToolCall':
      return [
        {
          id: item.id,
          label:
            browserLabel(item.server, item.tool ?? '', item.arguments) ??
            `Used ${item.tool ?? 'a tool'}`,
          detail: item.server === 'forge-browser' ? null : (item.server ?? null),
          state: 'running'
        }
      ]
    case 'webSearch':
      return [
        { id: item.id, label: 'Searched the web', detail: item.query || null, state: 'running' }
      ]
    case 'collabAgentToolCall':
      return [
        {
          id: item.id,
          label: 'Asked a helper',
          detail: item.prompt?.slice(0, 400) ?? null,
          state: 'running'
        }
      ]
    default:
      return []
  }
}

function itemOk(item: Item): boolean {
  if (item.type === 'commandExecution') return item.exitCode === 0 || item.status === 'completed'
  return !/fail|declin|error/i.test(item.status ?? '')
}

const OUTPUT_LINES = 40
const tail = (s: string): string => s.trimEnd().split('\n').slice(-OUTPUT_LINES).join('\n')

const PLAN_ONLY = [
  'Plan first: do not change any files yet.',
  'Look at the project, then reply with a short, numbered plan in plain words for a non-developer: what you will change and how it will look.',
  'End there. The user approves the plan before you build it.',
  ''
].join('\n')

const BUILD_PLAN = 'The plan is approved. Build it now, following the plan.'

export function runCodex(opts: {
  binary: string
  env: NodeJS.ProcessEnv
  cwd: string
  prompt: string
  images: string[]
  model: string
  threadId?: string
  /** Put before the first message when the conversation starts fresh (see recap.ts). */
  recap?: string | null
  effort?: Effort
  planFirst?: boolean
  permissions: PermissionLevel
  /** The person's other projects, kept out of reach of Codex's commands. */
  otherProjects?: string[]
  instructions: string
  connectors: RunConnectors
  ask: AskUser
  onEvent: (e: AgentEvent) => void
}): CodexRun {
  let server: CodexAppServer | null = null
  let threadId = opts.threadId ?? null
  let turnId: string | null = null
  let cancelled = false
  let finished = false
  const streamed = new Set<string>()
  const stepIds = new Map<string, string[]>()
  const output = new Map<string, string>()
  let turnText = ''
  // One turn at a time; Plan first may run a planning turn, then a building turn.
  let turnEnded: ((ok: boolean, message: string | null) => void) | null = null

  const finish = (ok: boolean, message: string | null): void => {
    if (finished) return
    finished = true
    opts.onEvent({ type: 'done', ok, message })
  }

  const done = (async () => {
    try {
      // Codex reads connector keys from its own environment (bearer_token_env_var); the
      // shell policy below keeps them out of every command it runs.
      const keys = Object.fromEntries(
        opts.connectors.mcp.filter((m) => m.token).map((m) => [m.envVar, m.token])
      )
      server = await CodexAppServer.start(opts.binary, { ...opts.env, ...keys })
      {
        server.onNotification((method, params) => {
          const p = params as Record<string, unknown>
          if (method === 'item/agentMessage/delta') {
            streamed.add(String(p.itemId))
            turnText += String(p.delta ?? '')
            opts.onEvent({ type: 'text', delta: String(p.delta ?? '') })
          } else if (method === 'item/reasoning/summaryTextDelta') {
            opts.onEvent({ type: 'thinking', delta: String(p.delta ?? '') })
          } else if (method === 'item/reasoning/summaryPartAdded') {
            opts.onEvent({ type: 'thinking', delta: '\n\n' })
          } else if (method === 'item/commandExecution/outputDelta') {
            const id = String(p.itemId)
            output.set(id, (output.get(id) ?? '') + String(p.delta ?? ''))
          } else if (method === 'turn/plan/updated') {
            const plan = (p.plan ?? []) as { step: string; status: string }[]
            opts.onEvent({
              type: 'todos',
              items: plan.map((s) => ({
                text: s.step,
                status:
                  s.status === 'completed'
                    ? 'completed'
                    : s.status === 'inProgress'
                      ? 'in_progress'
                      : 'pending'
              }))
            })
          } else if (method === 'item/started') {
            const steps = stepsForItem(p.item as Item, opts.cwd)
            stepIds.set(
              (p.item as Item).id,
              steps.map((s) => s.id)
            )
            for (const step of steps) opts.onEvent({ type: 'step-start', step })
          } else if (method === 'item/completed') {
            const item = p.item as Item
            if (item.type === 'agentMessage' && item.text && !streamed.has(item.id)) {
              turnText += item.text
              opts.onEvent({ type: 'text', delta: item.text })
            }
            if (item.type === 'commandExecution') {
              const text = item.aggregatedOutput ?? output.get(item.id) ?? ''
              if (text.trim()) opts.onEvent({ type: 'step-output', id: item.id, text: tail(text) })
            }
            for (const id of stepIds.get(item.id) ?? [])
              opts.onEvent({ type: 'step-end', id, ok: itemOk(item) })
          } else if (method === 'account/rateLimits/updated') {
            recordUsage(parseCodexRateLimits(p as never))
          } else if (method === 'turn/completed') {
            const turn = p.turn as { status: string; error: { message: string } | null }
            const end = turnEnded
            turnEnded = null
            if (turn.status === 'completed') end?.(true, null)
            else if (turn.status === 'interrupted') end?.(false, 'Stopped.')
            else end?.(false, turn.error?.message ?? 'Codex could not finish.')
          } else if (method === 'error' && p.willRetry === false) {
            finish(false, (p.error as { message?: string })?.message ?? 'Codex ran into a problem.')
          }
        })
      }

      // Codex works in the project folder (workspace-write sandbox). When it needs
      // more (or has a question), the person answers in chat.
      server.onRequest(async (method, params) => {
        const p = (params ?? {}) as Record<string, unknown>
        if (method === 'item/tool/requestUserInput') {
          const qs = (p.questions ?? []) as {
            id: string
            header: string
            question: string
            options: { label: string; description: string }[] | null
          }[]
          const a = await opts.ask({
            kind: 'question',
            questions: qs.map((q) => ({
              id: q.id,
              header: q.header,
              question: q.question,
              options: q.options ?? [],
              multi: false
            }))
          }).answer
          const answers = Object.fromEntries(
            qs.map((q) => [
              q.id,
              { answers: a?.kind === 'question' ? (a.answers[q.id] ?? []) : [] }
            ])
          )
          return { answers }
        }
        if (
          method === 'item/commandExecution/requestApproval' ||
          method === 'item/fileChange/requestApproval'
        ) {
          const command = typeof p.command === 'string' ? p.command : null
          const reason = typeof p.reason === 'string' ? p.reason : null
          const a = await opts.ask({
            kind: 'permission',
            title: command ? describeCommand(command) : 'Change files outside the project',
            detail: [command, reason].filter(Boolean).join('\n') || null
          }).answer
          const d = a?.kind === 'permission' ? a.decision : 'deny'
          return {
            decision: d === 'always' ? 'acceptForSession' : d === 'allow' ? 'accept' : 'decline'
          }
        }
        if (method === 'mcpServer/elicitation/request') return answerElicitation(p, opts.ask)
        // Extra sandbox permissions (network, folders) are never granted from here.
        if (method === 'item/permissions/requestApproval') return { permissions: {}, scope: 'turn' }
        if (method === 'execCommandApproval' || method === 'applyPatchApproval')
          return { decision: 'denied' }
        return null
      })

      // Forge's built-in design skills, available to Codex like its own skills.
      await server
        .request('skills/extraRoots/set', {
          extraRoots: [join(FORGE_PLUGIN_DIR, 'skills'), ...opts.connectors.skillRoots]
        })
        .catch(() => null)

      // "Always ask" and "Auto" run commands under Forge's permission profiles (see
      // permissions.ts): the project writable, keys and personal files out of reach.
      // Skip has no sandbox. If this Codex can't apply the profiles (an unsupported
      // platform, say), Forge falls back to Codex's own workspace sandbox.
      let profiles = opts.permissions !== 'skip'
      const threadParams = (
        profile: typeof BUILD_PROFILE | typeof PLAN_PROFILE
      ): Record<string, unknown> => ({
        cwd: opts.cwd,
        model: opts.model,
        // Ask: Codex asks before going beyond what the sandbox allows. Auto: its reviewer
        // approves routine requests. Skip: no approvals and no sandbox (dangerous).
        approvalPolicy: opts.permissions === 'skip' ? 'never' : 'on-request',
        approvalsReviewer: opts.permissions === 'auto' ? 'auto_review' : 'user',
        // Codex ignores permission profiles when a sandbox mode is set.
        ...(profiles
          ? {}
          : { sandbox: opts.permissions === 'skip' ? 'danger-full-access' : 'workspace-write' }),
        config: {
          ...(profiles
            ? permissionProfiles(profile, opts.cwd, opts.otherProjects ?? [])
            : // Installing packages needs the network.
              { sandbox_workspace_write: { network_access: true } }),
          // The project's own .codex/ folder (config, hooks, rules) comes from the repo, so
          // it's never loaded; the person's own ~/.codex settings still apply.
          projects: { [opts.cwd]: { trust_level: 'untrusted' } },
          // Commands never see connector keys (Codex also drops *_TOKEN names by default).
          shell_environment_policy: {
            inherit: 'all',
            exclude: [
              'FORGE_MCP_*',
              'FORGE_BROWSER_TOKEN',
              ...opts.connectors.mcp.map((m) => m.envVar)
            ]
          },
          // Connector tools; the account key comes from the app-server's environment.
          mcp_servers: Object.fromEntries(
            opts.connectors.mcp.map((m) => [
              m.name,
              {
                url: m.url,
                ...(m.token ? { bearer_token_env_var: m.envVar } : {}),
                default_tools_approval_mode: mcpApproval(m.name, opts.permissions)
              }
            ])
          )
        },
        developerInstructions: opts.instructions
      })
      type Thread = { thread: { id: string }; activePermissionProfile?: { id: string } | null }
      const firstProfile = opts.planFirst ? PLAN_PROFILE : BUILD_PROFILE
      const open = async (): Promise<Thread> => {
        // A saved thread can be gone (cleared data, another ChatGPT account or Codex
        // folder): start a fresh one rather than failing the reply.
        const resumed = threadId
          ? await server!
              .request<Thread>('thread/resume', { threadId, ...threadParams(firstProfile) })
              .catch(() => null)
          : null
        return (
          resumed ?? (await server!.request<Thread>('thread/start', threadParams(firstProfile)))
        )
      }
      let thread: Thread
      let resumed = !!threadId
      try {
        thread = await open()
        resumed = resumed && thread.thread.id === threadId
        if (profiles && thread.activePermissionProfile?.id !== firstProfile)
          throw new Error('Codex did not apply the permission profile.')
      } catch (e) {
        if (!profiles) throw e
        profiles = false
        thread = await open()
        resumed = resumed && thread.thread.id === threadId
      }
      threadId = thread.thread.id
      opts.onEvent({ type: 'session', sessionId: threadId })
      // A new thread hasn't seen the chat so far.
      const prompt = !resumed && opts.recap ? opts.recap + opts.prompt : opts.prompt

      const runTurn = async (
        text: string,
        images: string[],
        readOnly: boolean
      ): Promise<{ ok: boolean; message: string | null }> => {
        turnText = ''
        const result = new Promise<{ ok: boolean; message: string | null }>((resolve) => {
          turnEnded = (ok, message) => resolve({ ok, message })
        })
        const turn = await server!.request<{ turn: { id: string } }>(
          'turn/start',
          {
            threadId,
            input: [
              { type: 'text', text, text_elements: [] },
              ...images.map((path) => ({ type: 'localImage', path }))
            ],
            ...(opts.effort ? { effort: opts.effort } : {}),
            summary: 'auto',
            // With profiles, the thread's profile decides (a turn's sandbox policy would
            // replace it for good). Otherwise Codex's own sandbox, per turn.
            ...(profiles
              ? {}
              : {
                  sandboxPolicy: readOnly
                    ? { type: 'readOnly' }
                    : opts.permissions === 'skip'
                      ? { type: 'dangerFullAccess' }
                      : {
                          type: 'workspaceWrite',
                          writableRoots: [],
                          networkAccess: true,
                          excludeTmpdirEnvVar: false,
                          excludeSlashTmp: false
                        }
                })
          },
          60_000
        )
        turnId = turn.turn.id
        if (cancelled)
          await server!.request('turn/interrupt', { threadId, turnId }).catch(() => null)
        return result
      }

      const exited = new Promise<{ ok: boolean; message: string | null }>((resolve) =>
        server!.onExit(() =>
          resolve({ ok: false, message: cancelled ? 'Stopped.' : 'Codex stopped unexpectedly.' })
        )
      )
      const turnOrExit = (
        t: Promise<{ ok: boolean; message: string | null }>
      ): Promise<{ ok: boolean; message: string | null }> => Promise.race([t, exited])

      if (!opts.planFirst) {
        const r = await turnOrExit(runTurn(prompt, opts.images, false))
        finish(r.ok, r.message)
      } else {
        // Plan, show it for approval, then build (or revise with the feedback).
        let r = await turnOrExit(runTurn(PLAN_ONLY + prompt, opts.images, true))
        while (r.ok && !cancelled) {
          const a = await opts.ask({ kind: 'plan', plan: turnText.trim() }).answer
          if (!a || a.kind !== 'plan') break
          if (a.approve) {
            // The plan was made read-only; build in a copy of the thread that can write.
            // If Codex can't fork it, build here under Codex's own workspace sandbox.
            if (profiles) {
              const fork = await server
                .request<Thread>('thread/fork', { threadId, ...threadParams(BUILD_PROFILE) })
                .catch(() => null)
              if (fork?.activePermissionProfile?.id === BUILD_PROFILE) {
                threadId = fork.thread.id
                opts.onEvent({ type: 'session', sessionId: threadId })
              } else profiles = false
            }
            r = await turnOrExit(runTurn(BUILD_PLAN, [], false))
            break
          }
          if (!a.feedback?.trim()) break
          r = await turnOrExit(
            runTurn(PLAN_ONLY + `Change the plan: ${a.feedback.trim()}`, [], true)
          )
        }
        finish(r.ok, r.message)
      }
    } catch (e) {
      finish(false, cancelled ? 'Stopped.' : (e as Error).message)
    } finally {
      server?.close()
    }
  })()

  return {
    done,
    cancel: () => {
      cancelled = true
      if (server && threadId && turnId)
        void server.request('turn/interrupt', { threadId, turnId }).catch(() => server?.close())
      else server?.close()
    }
  }
}

/**
 * When Codex asks before using a connector's tool. Forge's own preview tools never ask
 * (local preview only). "Always ask" shows a card for any tool that can change something
 * (tools the service marks read-only run straight away); the other modes don't ask.
 */
export function mcpApproval(server: string, level: PermissionLevel): 'approve' | 'writes' {
  return server === BROWSER_SERVER || level !== 'ask' ? 'approve' : 'writes'
}

type Elicitation = {
  serverName?: unknown
  message?: unknown
  _meta?: Record<string, unknown> | null
}

/**
 * A connector wants something from the person. Codex's own "may this tool run?" question
 * becomes a permission card; anything else a server asks for (forms, links to open) is
 * declined, since Forge has nowhere to show it.
 */
export async function answerElicitation(
  params: Elicitation,
  ask: AskUser
): Promise<{ action: 'accept' | 'decline'; content: null; _meta: Record<string, string> | null }> {
  const meta = params._meta ?? {}
  if (meta['codex_approval_kind'] !== 'mcp_tool_call')
    return { action: 'decline', content: null, _meta: null }
  const server = typeof params.serverName === 'string' ? params.serverName : 'a connector'
  const tool = typeof meta['tool_name'] === 'string' ? meta['tool_name'] : 'a tool'
  const shown = meta['tool_params_display'] ?? meta['tool_params']
  const a = await ask({
    kind: 'permission',
    title: `Use ${tool} (${server})`,
    detail:
      [
        typeof params.message === 'string' ? params.message : null,
        shown ? JSON.stringify(shown) : null
      ]
        .filter(Boolean)
        .join('\n')
        .slice(0, 2000) || null
  }).answer
  const d = a?.kind === 'permission' ? a.decision : 'deny'
  if (d === 'deny') return { action: 'decline', content: null, _meta: null }
  return { action: 'accept', content: null, _meta: d === 'always' ? { persist: 'session' } : null }
}
