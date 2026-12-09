import { spawn, type ChildProcessWithoutNullStreams, type SpawnOptions } from 'child_process'
import crossSpawn from 'cross-spawn'
import { IS_WIN } from './platform'

/**
 * Starts a program. On Windows, tools such as npm, pnpm and codex are `.cmd`
 * scripts that Node can't start directly; cross-spawn finds them and quotes the
 * arguments safely. On macOS and Linux it is plain `spawn`.
 */
export function spawnTool(
  file: string,
  args: readonly string[],
  opts: SpawnOptions = {}
): ChildProcessWithoutNullStreams {
  // Forge always uses piped streams, so stdin/stdout/stderr are there.
  const proc = IS_WIN
    ? crossSpawn(file, [...args], { windowsHide: true, ...opts })
    : spawn(file, args, opts)
  return proc as ChildProcessWithoutNullStreams
}
