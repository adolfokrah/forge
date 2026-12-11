import { createInterface } from 'readline'
import { spawnTool as spawn } from '../../../lib/spawn'
import { FORGE_PLUGIN_DIR } from '../instructions'

// What Claude Code says about itself when it starts, before any model call: its slash
// commands and skills, and the models this person's account can use.

export interface ClaudeModelInfo {
  /** What to pass as --model: "default", "opus", "sonnet", "haiku" or a full model ID. */
  value: string
  displayName: string
  description?: string
}

export interface ClaudeInit {
  commands: { name: string; description: string }[]
  models: ClaudeModelInfo[]
}

/** Starts Claude Code just to ask (`initialize`), then stops it. Empty lists on failure. */
export function claudeInitialize(
  binary: string,
  env: NodeJS.ProcessEnv,
  cwd: string
): Promise<ClaudeInit> {
  return new Promise((resolve) => {
    const proc = spawn(
      binary,
      [
        '-p',
        '--output-format',
        'stream-json',
        '--input-format',
        'stream-json',
        '--verbose',
        '--plugin-dir',
        FORGE_PLUGIN_DIR
      ],
      { cwd, env, stdio: 'pipe' }
    )
    const timer = setTimeout(() => finish({ commands: [], models: [] }), 20_000)
    function finish(init: ClaudeInit): void {
      clearTimeout(timer)
      proc.kill('SIGTERM')
      resolve(init)
    }
    proc.on('error', () => finish({ commands: [], models: [] }))
    proc.stdin.on('error', () => null)
    createInterface({ input: proc.stdout }).on('line', (line) => {
      try {
        const m = JSON.parse(line)
        if (m.type === 'control_response' && m.response?.request_id === 'init') {
          const r = m.response.response ?? {}
          finish({
            commands: Array.isArray(r.commands) ? r.commands : [],
            models: Array.isArray(r.models) ? r.models : []
          })
        }
      } catch {
        // not JSON: ignore
      }
    })
    proc.stdin.write(
      JSON.stringify({
        type: 'control_request',
        request_id: 'init',
        request: { subtype: 'initialize' }
      }) + '\n'
    )
  })
}
