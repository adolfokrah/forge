import { getProject } from '../projects/store'
import { getPermissionLevel } from '../settings/permissions'
import { startPreview, stopSite } from '../preview/dev-server'
import { PHONE_PROCESS, startProcess, stopProcess } from '../preview/processes'
import { projectSandboxOn } from '../preview/project-sandbox'
import { allowed } from './permission'
import { ToolError } from './tool-error'
import type { ToolResult } from './tools'

// run_server: the AI starts the project's app itself, with whatever command fits its
// framework. Forge runs it so it keeps running after the reply, streams its output to a
// Logs tab, and hands back its address for the browser tab.

/** The website's name in run_server (and its Logs tab). */
const WEBSITE = 'Website'

export interface RunServerArgs {
  command: string
  /** "Website" (the default), "Mobile app" (Expo), or another process's name ("Worker"). */
  name?: string
  /** Stop it first and run the command again (after changing config or packages). */
  restart?: boolean
}

/** Starts (or restarts) one of the project's servers and returns where it answers. */
export async function runServer(projectId: string, args: RunServerArgs): Promise<ToolResult> {
  const command = args.command.trim()
  if (!command || command.length > 500 || /[\r\n]/.test(command))
    throw new ToolError('Give one command on one line, like `npm run dev`.')
  const name = normalName(args.name)
  if (!/^[\w][\w .:-]{0,29}$/.test(name))
    throw new ToolError('Give it a short name, like "Worker".')
  // "Always ask": the person allows each command first, as they would in a terminal.
  // "Auto" too where Forge has no sandbox to run it in (Windows, Linux): this tool isn't
  // seen by the AI's own safety check, and its commands run outside the AI's sandbox.
  const level = getPermissionLevel(projectId)
  if (
    (level === 'ask' || (level === 'auto' && !projectSandboxOn(projectId))) &&
    !(await allowed(
      projectId,
      `Run ${command}`,
      'Forge starts it in your project and keeps it running, with its output in Logs.'
    ))
  )
    throw new ToolError('The person didn’t allow that command. Ask them what they’d like instead.')

  const project = await getProject(projectId)
  if (name === WEBSITE) {
    if (args.restart) stopSite(projectId)
    const status = await startPreview(projectId, project.path, project.path, {
      attach: !args.restart,
      command
    })
    if (status.state !== 'running')
      throw new ToolError(
        `It didn't start${status.state === 'failed' ? `: ${status.message}` : '.'} Its output is in Forge's Logs (the Website tab); fix what stops it and run it again.`
      )
    const already = status.attached
      ? ' (a server for this project was already running, so Forge shows that one)'
      : ''
    return {
      text: `The website runs at ${status.url}${already}. Open it with browser_navigate (e.g. "/") to see it in Forge.`
    }
  }
  if (args.restart) stopProcess(projectId, name)
  const phone = name === PHONE_PROCESS
  const status = await startProcess(projectId, name, project.path, command, phone)
  if (status.state !== 'running')
    throw new ToolError(
      `${name} didn't start${status.state === 'failed' ? `: ${status.message}` : '.'} Its output is in Forge's Logs (the ${name} tab).`
    )
  if (phone)
    return {
      text: 'The mobile app runs. Forge shows its QR code page in a tab; the person scans it with Expo Go. Its output is in Logs (Mobile app).'
    }
  return {
    text: status.url
      ? `${name} runs at ${status.url}. Its output is in Logs (${name}).`
      : `${name} is running. Its output is in Logs (${name}).`
  }
}

/** The process's name as Forge shows it, with the usual spellings of the website and app. */
function normalName(raw: string | undefined): string {
  const n = (raw ?? '').trim()
  if (!n || /^(web(site)?|site|server|dev)$/i.test(n)) return WEBSITE
  if (/^(mobile( app)?|phone( app)?|expo)$/i.test(n)) return PHONE_PROCESS
  return n
}
