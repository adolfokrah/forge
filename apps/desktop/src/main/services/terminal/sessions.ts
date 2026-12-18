import { randomUUID } from 'crypto'
import { spawn, type IPty } from '@lydell/node-pty'
import type { TerminalSession } from '@shared/models'
import { emit } from '../../lib/events'
import { getUserEnv } from '../agents/shell-env'
import { defaultShell, nextTerminalName, programLaunch, withOutput } from './naming'

// Forge's own terminals: a project's (its Terminal tab, in the project's folder) and an AI
// sign-in's (no project). Each is a real terminal (a pty), so programs that ask questions,
// draw menus or read passwords work as they do in the computer's own terminal. They keep
// running while their tab is hidden; their latest output is kept to show again.

interface Running {
  session: TerminalSession
  pty: IPty
  output: string
}

const running = new Map<string, Running>()

/** Plain text in a terminal: kept with its output, as if the program printed it. */
const DONE_NOTE = '\r\n\r\nYou can close this and go back to Forge.\r\n'

function start(
  session: Omit<TerminalSession, 'id' | 'exited'>,
  launch: { file: string; args: string[] },
  cwd: string,
  env: NodeJS.ProcessEnv
): TerminalSession {
  const id = randomUUID()
  const pty = spawn(launch.file, launch.args, {
    name: 'xterm-256color',
    cols: 80,
    rows: 24,
    cwd,
    env: { ...env, TERM: 'xterm-256color', COLORTERM: 'truecolor' } as Record<string, string>
  })
  const one: Running = { session: { ...session, id, exited: false }, pty, output: '' }
  running.set(id, one)
  pty.onData((data) => {
    one.output = withOutput(one.output, data)
    emit('terminal:data', { id, data })
  })
  pty.onExit(({ exitCode }) => {
    one.session.exited = true
    emit('terminal:exit', { id, code: exitCode })
    // A project's terminal closes with its shell; a sign-in stays so its last words can be read.
    if (session.projectId) {
      running.delete(id)
      emit('terminal:sessions', { projectId: session.projectId })
    } else {
      one.output = withOutput(one.output, DONE_NOTE)
      emit('terminal:data', { id, data: DONE_NOTE })
    }
  })
  return one.session
}

/** The project's terminals, oldest first. */
export function listTerminals(projectId: string): TerminalSession[] {
  return [...running.values()].map((r) => r.session).filter((s) => s.projectId === projectId)
}

/** Opens a new terminal in the project's folder, running the person's own shell. */
export async function createTerminal(projectId: string, cwd: string): Promise<TerminalSession> {
  const env = await getUserEnv()
  const name = nextTerminalName(listTerminals(projectId).map((s) => s.name))
  const session = start({ projectId, name }, defaultShell(process.platform, env), cwd, env)
  emit('terminal:sessions', { projectId })
  return session
}

/**
 * Runs a program (an AI's own sign-in) in a terminal shown over Forge, in place of the
 * computer's terminal app. Its window is opened by the `terminal:sign-in` event.
 */
export function runInSignInTerminal(
  title: string,
  bin: string,
  args: string[],
  env: NodeJS.ProcessEnv
): TerminalSession {
  const session = start(
    { projectId: null, name: title },
    programLaunch(process.platform, bin, args),
    env.HOME ?? env.USERPROFILE ?? process.cwd(),
    env
  )
  emit('terminal:sign-in', { session })
  return session
}

/** What the terminal has shown so far (its latest output), to draw it again. */
export function terminalOutput(id: string): string {
  return running.get(id)?.output ?? ''
}

/** Typing in the terminal. */
export function writeTerminal(id: string, data: string): void {
  const r = running.get(id)
  if (r && !r.session.exited) r.pty.write(data)
}

/** The terminal's size changed with its pane. */
export function resizeTerminal(id: string, cols: number, rows: number): void {
  const r = running.get(id)
  if (r && !r.session.exited) r.pty.resize(cols, rows)
}

/** Closes a terminal, stopping what runs in it. */
export function closeTerminal(id: string): void {
  const r = running.get(id)
  if (!r) return
  running.delete(id)
  if (!r.session.exited) r.pty.kill()
  if (r.session.projectId) emit('terminal:sessions', { projectId: r.session.projectId })
}

/** Closes a project's terminals (the project is leaving Forge). */
export function closeProjectTerminals(projectId: string): void {
  for (const s of listTerminals(projectId)) closeTerminal(s.id)
}

/** Closes every terminal (Forge is quitting). */
export function closeAllTerminals(): void {
  for (const id of [...running.keys()]) closeTerminal(id)
}
