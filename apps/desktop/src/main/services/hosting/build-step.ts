import { spawnTool as spawn } from '../../lib/spawn'
import { emit } from '../../lib/events'
import { getUserEnv } from '../agents/shell-env'
import { inProjectSandbox } from '../preview/project-sandbox'

/** Exit code and the last lines a command printed (for saying why it failed). */
export interface Ran {
  code: number
  tail: string[]
}

/** Tells the window which publish step is running ('' when done). */
export function progress(projectId: string, step: string): void {
  emit('hosting:progress', { projectId, step })
}

/** Runs a command in the project, streaming its output to Logs. */
export async function runIn(
  projectId: string,
  dir: string,
  bin: string,
  args: string[]
): Promise<Ran> {
  const env = await getUserEnv()
  // A build runs the project's own code: inside the project's sandbox.
  const [file, list] = await inProjectSandbox(projectId, dir, bin, args)
  const tail: string[] = []
  const log = (line: string): void => {
    emit('preview:log', { projectId, line, stream: 'Publish' })
    tail.push(line)
    if (tail.length > 40) tail.shift()
  }
  return new Promise<Ran>((resolve) => {
    const proc = spawn(file, list, { cwd: dir, env, stdio: 'pipe' })
    for (const st of [proc.stdout, proc.stderr])
      st.on('data', (d: Buffer) => {
        for (const line of d.toString().split(/\r?\n/)) if (line.trim()) log(line)
      })
    // Couldn't even start (not installed, or not found on this computer): say so in Logs too.
    proc.on('error', (e) => {
      log(`Couldn't run ${bin}: ${e.message}`)
      resolve({ code: 1, tail })
    })
    proc.on('exit', (c) => resolve({ code: c ?? 1, tail }))
  })
}

/**
 * A failed step's message with the reason the tool gave, so the person (and Forge's AI,
 * when they paste it) sees why without opening Logs. Exported for tests.
 */
export function failure(message: string, tail: string[]): Error {
  // eslint-disable-next-line no-control-regex
  const clean = tail.map((l) => l.replace(/\x1b\[[0-9;]*m/g, '').trim()).filter(Boolean)
  const reason =
    [...clean]
      .reverse()
      .find((l) => /error|cannot|could not|couldn't|failed|not found|ENOENT|EPERM/i.test(l)) ??
    clean[clean.length - 1]
  return new Error(reason ? `${message}\n${reason.slice(0, 300)}` : message)
}
