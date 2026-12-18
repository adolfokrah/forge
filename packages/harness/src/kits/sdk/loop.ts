// One chat turn for a model with no agent of its own: Forge keeps the conversation,
// calls the model, runs the tools it asks for (files and commands in the project, and
// MCP tools), asks the person where the permission level says to, and streams it all
// as Forge's events.

import { randomUUID } from 'crypto'
import type { HarnessHost } from '../../contract/harness'
import type { Run, Turn } from '../../contract/turn'
import { BUILD_PLAN, PLAN_ONLY } from '../plan'
import { McpHttpClient } from './mcp-client'
import { loadSession, saveSession } from './sessions'
import { FILE_TOOLS, READ_ONLY_TOOLS, runFileTool, stepForTool } from './tools'
import type { SdkContent, SdkMessage, SdkStream, SdkTool } from './types'

/** Model calls one reply may take before Forge stops it (each tool round is one). */
const MAX_ROUNDS = 60

/** The last few thousand characters, for a step's expandable output. */
const tail = (text: string): string => (text.length <= 4000 ? text : `…\n${text.slice(-4000)}`)

/** MCP tools as the model sees them: `mcp__<server>__<tool>`, like Claude Code names them. */
interface McpEntry {
  tool: SdkTool
  client: McpHttpClient
  server: string
  name: string
  /** The tool's plain-word title from its server, when it has one. */
  title?: string
}

async function connectMcp(turn: Turn, log: string): Promise<McpEntry[]> {
  const entries: McpEntry[] = []
  for (const server of turn.tools.mcp) {
    try {
      const client = new McpHttpClient(server)
      await client.connect()
      for (const t of await client.listTools())
        entries.push({
          client,
          server: server.name,
          name: t.name,
          title: server.titles?.[t.name],
          tool: {
            name: `mcp__${server.name}__${t.name}`,
            description: t.description ?? t.name,
            inputSchema: t.inputSchema ?? { type: 'object' }
          }
        })
    } catch (e) {
      // A connector that can't be reached must not take the whole reply with it.
      console.warn(`[${log}] ${server.name} unavailable:`, (e as Error).message)
    }
  }
  return entries
}

export interface SdkTurnOptions {
  /** The harness's name in messages ("Gemini API stopped."). */
  name: string
  /** Its tag in Forge's logs. */
  log: string
  stream: SdkStream
  turn: Turn
  host: HarnessHost
  /** The environment commands run in. */
  env: Record<string, string | undefined>
}

/** Runs one turn with a model through the SDK kit. */
export function runSdkTurn(opts: SdkTurnOptions): Run {
  const { turn, host } = opts
  const abort = new AbortController()
  let finished = false
  let resolveDone!: () => void
  const done = new Promise<void>((resolve) => (resolveDone = resolve))
  const finish = (ok: boolean, message: string | null): void => {
    if (finished) return
    finished = true
    turn.onEvent({ type: 'done', ok, message })
    resolveDone()
  }

  // The permission level now: the person may change it mid-reply (setPermissions).
  let permissions = turn.permissions

  /** Whether a tool may run: the person's permission level, or their answer. */
  const allowed = async (call: {
    name: string
    title: string
    detail: string | null
  }): Promise<boolean> => {
    if (permissions !== 'ask') return true
    // Looking and editing inside the project never asks; commands and other tools do,
    // unless they're marked safe (read-only connector tools).
    if (READ_ONLY_TOOLS.has(call.name) || call.name === 'write_file' || call.name === 'edit_file')
      return true
    if (turn.tools.alwaysTools.includes(call.name)) return true
    const answer = await turn.ask({ kind: 'permission', title: call.title, detail: call.detail })
      .answer
    return answer?.kind === 'permission' && answer.decision !== 'deny'
  }

  void (async () => {
    try {
      const saved = await loadSession(host.dataDir, turn.sessionId)
      const sessionId = saved ? turn.sessionId! : randomUUID()
      const messages: SdkMessage[] = saved ?? []
      turn.onEvent({ type: 'session', sessionId })
      const mcp = await connectMcp(turn, opts.log)
      const allTools = [...FILE_TOOLS, ...mcp.map((m) => m.tool)]

      /** One user message, then model calls and tool rounds until the model stops. */
      const exchange = async (
        text: string,
        images: string[],
        readOnly: boolean
      ): Promise<{ ok: boolean; message: string | null; text: string }> => {
        messages.push({
          role: 'user',
          content: [
            ...images.map((path): SdkContent => ({ type: 'image', path })),
            { type: 'text', text }
          ]
        })
        const tools = readOnly ? FILE_TOOLS.filter((t) => READ_ONLY_TOOLS.has(t.name)) : allTools
        let said = ''
        for (let round = 0; round < MAX_ROUNDS; round++) {
          const content: SdkContent[] = []
          let reason: 'stop' | 'tool' | 'length' | 'refusal' = 'stop'
          for await (const chunk of opts.stream({
            model: turn.model,
            system: turn.instructions,
            messages,
            tools,
            effort: turn.effort,
            signal: abort.signal
          })) {
            if (chunk.type === 'text') {
              said += chunk.delta
              const last = content.at(-1)
              if (last?.type === 'text') last.text += chunk.delta
              else content.push({ type: 'text', text: chunk.delta })
              turn.onEvent({ type: 'text', delta: chunk.delta })
            } else if (chunk.type === 'thinking')
              turn.onEvent({ type: 'thinking', delta: chunk.delta })
            else if (chunk.type === 'tool-call') content.push(chunk)
            else reason = chunk.reason
          }
          messages.push({ role: 'assistant', content })
          await saveSession(host.dataDir, sessionId, messages)
          const calls = content.filter((c) => c.type === 'tool-call')
          if (reason === 'refusal')
            return { ok: false, message: `${opts.name} refused to go on.`, text: said }
          if (!calls.length)
            return {
              ok: true,
              message: reason === 'length' ? 'The reply hit its length limit.' : null,
              text: said
            }
          const results: SdkContent[] = []
          for (const call of calls) {
            const entry = mcp.find((m) => m.tool.name === call.name)
            const step = entry
              ? {
                  id: call.id,
                  label: entry.title ?? `Use ${entry.server} (${entry.name})`,
                  detail: null,
                  state: 'running' as const
                }
              : stepForTool(call.id, call.name, call.input, turn.cwd)
            turn.onEvent({ type: 'step-start', step })
            let result: { ok: boolean; output: string }
            if (readOnly && !READ_ONLY_TOOLS.has(call.name))
              result = { ok: false, output: 'Plan first: nothing may change yet.' }
            else if (!(await allowed({ name: call.name, title: step.label, detail: step.detail })))
              result = { ok: false, output: 'The person said no.' }
            else
              try {
                result = entry
                  ? await entry.client.callTool(entry.name, call.input)
                  : await runFileTool(call.name, call.input, {
                      cwd: turn.cwd,
                      host,
                      env: opts.env,
                      signal: abort.signal
                    })
              } catch (e) {
                result = { ok: false, output: (e as Error).message }
              }
            if (call.name === 'run_command' && result.output.trim())
              turn.onEvent({ type: 'step-output', id: call.id, text: tail(result.output) })
            turn.onEvent({ type: 'step-end', id: call.id, ok: result.ok })
            results.push({
              type: 'tool-result',
              id: call.id,
              output: result.output,
              isError: !result.ok
            })
          }
          // Tool results go back as the next user message.
          messages.push({ role: 'user', content: results })
        }
        return {
          ok: false,
          message: `${opts.name} took too many steps and was stopped.`,
          text: said
        }
      }

      const context = saved ? (turn.missed ?? '') : (turn.recap ?? '')
      const prompt = context + turn.prompt
      if (!turn.planFirst) {
        const r = await exchange(prompt, turn.images, false)
        return finish(r.ok, r.message)
      }
      // Plan, show it for approval, then build (or revise with the feedback).
      let r = await exchange(PLAN_ONLY + prompt, turn.images, true)
      while (r.ok && !abort.signal.aborted) {
        const a = await turn.ask({ kind: 'plan', plan: r.text.trim() }).answer
        if (!a || a.kind !== 'plan') break
        if (a.approve) {
          const build = BUILD_PLAN + (a.feedback?.trim() ? `\n\n${a.feedback.trim()}` : '')
          r = await exchange(build, [], false)
          break
        }
        if (!a.feedback?.trim()) break
        r = await exchange(PLAN_ONLY + `Change the plan: ${a.feedback.trim()}`, [], true)
      }
      finish(r.ok, r.message)
    } catch (e) {
      finish(false, abort.signal.aborted ? 'Stopped.' : `${opts.name}: ${(e as Error).message}`)
    }
  })()

  return {
    done,
    setPermissions: (level) => {
      permissions = level
    },
    cancel: () => {
      abort.abort()
      finish(false, 'Stopped.')
    }
  }
}
