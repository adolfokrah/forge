import type { AgentEvent } from '@shared/models'
import type { SendMessageArgs } from '@shared/ipc-types'
import { emit } from '../../lib/events'
import { getProject, listProjects } from '../projects/store'
import { getChat, setChatSession } from '../chats/store'
import { recordAttachments } from '../chats/attachments'
import { isBlocked, whenText } from '../usage/usage'
import { saveVersionFiles, unsavedFiles } from '../history/git'
import { getAppSettings } from '../settings/app-settings'
import { autoBackup } from '../github/projects'
import { afterReply, prepareProject, runApprovedNow } from '../projects/setup'
import { snapshotChanges, snapshotRunInputs } from '../projects/run-snapshot'
import { agentInstructions } from './instructions'
import { browserServerUrl, CLAUDE_TOOL_NAMES, grant, SERVER_NAME } from '../browser/mcp-server'

const BROWSER_NOTE = `

## Using the live preview

You have forge-browser tools that drive the live preview the person sees in Forge: look (screenshot + numbered list of what you can click), click, type, press, scroll, go (open a page like "/pricing"), resize (phone or desktop) and logs (browser errors).
- After building something people interact with (forms, menus, buttons, links, sign-in), check it: look, use it like a visitor, and fix what doesn't work before you say it is done. Also check the phone size for layout work.
- Don't check after every small text or style change unless asked.
- The person watches you use the preview, so act like a careful visitor. Only use test data you make up; never real people's details.
- If the preview isn't running, say so in one sentence instead of retrying.
`

const SETUP_NOTE = `

## This project isn't set up yet

It was just opened from GitHub, so Forge hasn't run anything in it. Before anything else, follow "Projects opened from GitHub". If \`.forge/start.json\` already exists, it came with the repository: read it, check its commands only install packages and start a local dev server, and rewrite it if they do anything else. When you finish, Forge shows the person the commands to allow before it runs them.`
import { getPermissionLevel } from '../settings/permissions'
import { runConnectors } from '../connectors/run-config'
import { copyProjectSkills } from './project-skills'
import { ensureStorage } from '../connectors/storage'
import { ensureAuth } from '../connectors/auth'
import { readEnv } from '../settings/project-settings'
import { ask, withdrawAll, type NewPrompt } from './prompts'
import type { PromptAnswer } from '@shared/models'
import { getUserEnv } from './shell-env'
import { agentProgram } from './locations'
import { claudeOptions, listModels } from './models'
import { detectAgents } from './registry'
import { runClaude } from './claude/run'
import { hasSavedSession } from './claude/sessions'
import { chatRecap } from './recap'
import { runCodex } from './codex/run'
import { otherFolders } from './sandbox-paths'
import {
  artifactDraft,
  boardPageName,
  boardPagesNote,
  pageForRoute,
  setTurnPage
} from '../artifacts/artifacts'
import { previewPath } from '../preview/inspect'
import { previewStatus } from '../preview/dev-server'
import { webContents } from 'electron'
import { join } from 'path'
import { saveAttachments, promptWithAttachments } from '../attachments/save'
import { ensureIgnored } from '../projects/gitignore'
import { listSkills, readNotes } from '../settings/project-settings'
import { readProjectFile } from '../files/safe-write'

/** Shows a prompt in chat; resolves with the answer, or null if the run stopped. */
export type AskUser = (prompt: NewPrompt) => { id: string; answer: Promise<PromptAnswer | null> }

const active = new Map<string, { done: Promise<void>; cancel: () => void; chatId?: string }>()

/**
 * With every message: what Artifacts is, in a few words. A resumed Codex conversation
 * keeps the instructions it started with, so this can't live only there.
 */
const ARTIFACTS_NOTE =
  'Forge Artifacts: when the person wants to explore, compare or see options or designs (not a direct change), do not change the site. Sketch each option as its own standalone, plain HTML file (no JSX or ${…} template syntax in the markup) in .forge/artifacts/frames/<short-name>.html whose first line is <!-- frame name="…" size="desktop|tablet|phone|section" group="…" --> (same group for options of one idea), and when part of the live site is attached, also a "· Current" frame copying how it looks now. Each frame links .forge/artifacts/frames/style.css (the site\'s look for sketches; if it is missing and the project has a site, create it from the project\'s real styles first; never redefine its variables or hard-code their colours in a frame, and change the look by editing style.css). Reuse the board\'s components (.forge/artifacts/components/<name>.html, used in frames as <c-name variant="…" prop="…">) instead of writing new buttons and cards; change a component\'s look in its file. Forge shows them on its Artifacts board.'
/** Added while the Artifacts board is open: a hint, not an order. */
const ARTIFACTS_TURN = 'The person is looking at the Artifacts board right now.'

const LIMIT_WORDS = /usage limit|rate limit|limit reached|quota|out of (extra )?usage/i

/** Runs one chat turn. Events stream to the UI; the turn ends as a saved version. */
export async function sendMessage({
  projectId,
  chatId,
  text,
  modelId,
  attachments,
  effort,
  planFirst,
  target
}: SendMessageArgs): Promise<void> {
  const busy = active.get(projectId)
  if (busy)
    throw new Error(
      busy.chatId && busy.chatId !== chatId
        ? 'Forge is still working in another chat in this project. Open the chat history (clock icon) to follow it, or wait for it to finish.'
        : 'Forge is still working on your last message.'
    )

  const project = await getProject(projectId)
  const chat = getChat(projectId, chatId)
  const agents = await detectAgents()
  // Claude entries are fixed, so skip asking Codex for its list when a Claude model is picked.
  const model =
    claudeOptions(agents.find((a) => a.id === 'claude')).find((m) => m.id === modelId) ??
    (await listModels(agents)).find((m) => m.id === modelId)
  if (!model?.available) throw new Error(model?.note ?? 'That model is not available right now.')

  const blocked = isBlocked(model.agent)
  if (blocked) throw new Error(limitMessage(model.agent, blocked.blockedUntil))

  const agent = model.agent
  const prog = await agentProgram(agent, await getUserEnv())
  if (!prog)
    throw new Error(
      agent === 'claude'
        ? 'Claude isn’t set up yet. Open Settings › AI to set it up.'
        : 'ChatGPT (Codex) isn’t set up yet. Open Settings › AI to set it up.'
    )
  const { bin: binary, env } = prog

  // The agent's last paragraph of text becomes the version's plain-language summary.
  let lastText = ''
  let textEndedByStep = false
  // Silence watchdog: after 2 minutes with no word from the AI, say so (it may still
  // be working). Not while a command or tool runs, or while a question waits for the person.
  let lastHeard = Date.now()
  let quiet = false
  const openSteps = new Set<string>()
  const openPrompts = new Set<string>()
  const send = (event: AgentEvent): void => {
    if (event.type !== 'quiet') {
      lastHeard = Date.now()
      if (quiet) {
        quiet = false
        emit('agent:event', { projectId, chatId, event: { type: 'quiet', quiet: false } })
      }
    }
    if (event.type === 'step-start') openSteps.add(event.step.id)
    if (event.type === 'step-end') openSteps.delete(event.id)
    if (event.type === 'prompt') openPrompts.add(event.prompt.id)
    if (event.type === 'prompt-resolved') openPrompts.delete(event.id)
    if (event.type === 'text') {
      if (textEndedByStep) lastText = ''
      textEndedByStep = false
      lastText += event.delta
    } else if (event.type === 'step-start') textEndedByStep = true
    emit('agent:event', { projectId, chatId, event })
  }

  if (attachments.length) {
    await ensureIgnored(project.path, '.forge/')
    send({
      type: 'step-start',
      step: {
        id: 'attachments',
        label: 'Looked at what you attached',
        detail: null,
        state: 'running'
      }
    })
  }
  const saved = await saveAttachments(project.path, attachments)
  recordAttachments(chatId, attachments, saved)
  if (attachments.length) send({ type: 'step-end', id: 'attachments', ok: true })

  let asked = await withSkill(project.path, text)
  // Codex has no "/" commands; name the skill instead (Claude runs "/name" itself).
  const slash = agent === 'codex' && asked.match(/^\/([\w:.-]{1,80})(?:\s+([\s\S]*))?$/)
  if (slash)
    asked = `Use the "${slash[1]}" skill for this request.\n\n${slash[2]?.trim() || 'Apply it to the current site.'}`
  const prompt = promptWithAttachments(asked, saved)
  // Whether the reply finished on its own (not stopped, not failed).
  let finished = false
  const onEvent = (raw: AgentEvent): void => {
    if (raw.type === 'done') finished = raw.ok
    // A run that fails because the plan's limit was hit gets a plain explanation.
    const failed = raw.type === 'done' && !raw.ok
    const limit = failed ? isBlocked(agent) : null
    const saysLimit = failed && LIMIT_WORDS.test(raw.message ?? '')
    const e =
      limit || saysLimit
        ? { ...raw, message: limitMessage(agent, limit?.blockedUntil ?? null) }
        : raw
    if (e.type === 'session') setChatSession(projectId, chatId, agent, e.sessionId)
    send(e)
  }

  const permissions = getPermissionLevel(projectId)
  // What runs on start before the reply, so changes git can't see (installed packages,
  // configs in folders that aren't git repos) still wait for the person in "Always ask".
  const approvedBefore = await runApprovedNow(project).catch(() => false)
  const before =
    permissions === 'ask' ? await snapshotRunInputs(project.path).catch(() => null) : null
  // Neon file storage comes with the database; set it up first so the AI can use it.
  await ensureStorage(projectId, project.path, project.name).catch(() => undefined)
  // Sign-in too, when this message asks for accounts.
  await ensureAuth(projectId, project.path, text).catch(() => undefined)
  // The project's connectors: their skills, tools and a note on what else is available.
  const envSet = new Set((await readEnv(project.path)).filter((v) => v.value).map((v) => v.key))
  const connectors = await runConnectors(projectId, envSet)
  // The person's own skills for this project, as a clean copy (see project-skills.ts).
  const ownSkills = await copyProjectSkills(project.path).catch(() => null)
  if (ownSkills) {
    connectors.pluginDirs.push(ownSkills.dir)
    connectors.skillRoots.push(ownSkills.skillsRoot)
  }
  // The AI's hands in the live preview (forge-browser), reachable only by this run.
  const browser = grant(projectId)
  connectors.mcp.push({
    name: SERVER_NAME,
    url: await browserServerUrl(),
    token: browser.token,
    envVar: 'FORGE_BROWSER_TOKEN'
  })
  connectors.alwaysTools.push(...CLAUDE_TOOL_NAMES)
  const instructions =
    (await agentInstructions()) +
    connectors.instructions +
    BROWSER_NOTE +
    (project.needsSetup ? SETUP_NOTE : '') +
    // Claude runs without the project's own settings, so its notes come from here.
    (agent === 'claude' ? await projectNotes(project.path) : '')
  // Slash commands must stay first and alone on their line, so they get no note.
  // From the Artifacts board, a hint about where the person is looking (see "Artifacts").
  const pageName = target === 'artifacts' ? await boardPageName(projectId, project.path) : null
  const pagesNote = await boardPagesNote(project.path).catch(() => '')
  // Sent from the Preview: sketches go to the board page whose site address the Preview is
  // showing (when one has it); otherwise to the page the board shows.
  const status = previewStatus(projectId)
  const shown =
    target !== 'artifacts' && status.state === 'running'
      ? previewPath(webContents.getAllWebContents(), status.url)
      : null
  const routed = shown ? await pageForRoute(project.path, shown) : null
  setTurnPage(projectId, routed?.id ?? null)
  const routeNote = routed
    ? ` If this message is a sketch, its frames go on the "${routed.name}" board page (the page for ${shown}, which the preview shows) unless they name another page.`
    : ''
  const sent = /^\//.test(prompt)
    ? prompt
    : `${prompt}\n\n(${ARTIFACTS_NOTE}${pagesNote}${target === 'artifacts' ? ` ${ARTIFACTS_TURN}${pageName ? ` It shows the "${pageName}" page: new frames go there unless they name another page.` : ''}` : routeNote})\n\n${connectors.reminder}`
  // A fresh AI conversation in a chat that already has messages (switched between Claude
  // and GPT, or the saved one is gone) gets a recap of the chat so far. Slash commands
  // must stay first, so they don't.
  const recap = /^\//.test(prompt) ? null : chatRecap(chat.messages, text)

  // Questions, permission requests and plans wait for the person's answer in chat.
  const askUser: AskUser = (prompt) => {
    // Read the setting now, not when the reply started: switching to "Skip all
    // permissions" mid-reply stops the cards straight away.
    if (prompt.kind === 'permission' && getPermissionLevel(projectId) === 'skip')
      return {
        id: 'auto',
        answer: Promise.resolve({ kind: 'permission', decision: 'allow' } as PromptAnswer)
      }
    const { id, answer } = ask(projectId, prompt, (p) => send({ type: 'prompt', prompt: p }))
    return {
      id,
      answer: answer.then((a) => {
        send({ type: 'prompt-resolved', id, answer: a })
        return a
      })
    }
  }

  // Images (attached files, picked elements, website screenshots) also go to Codex as images.
  const images = saved
    .flatMap((a) =>
      a.kind === 'link'
        ? [a.screenshot]
        : a.kind === 'figma'
          ? a.screens.map((sc) => `${sc.dir}/references/screen.png`)
          : [a.path]
    )
    .filter((p): p is string => !!p && /\.(png|jpe?g|webp|gif)$/i.test(p))
    .map((p) => join(project.path, p))

  // Other projects' folders: commands the AI runs can't read them.
  const others = otherFolders(
    project.path,
    (await listProjects().catch(() => [])).map((p) => p.path)
  )
  const handle =
    agent === 'claude'
      ? runClaude({
          binary,
          env,
          cwd: project.path,
          otherProjects: others,
          // Frames the AI writes show on the Artifacts board as they're typed.
          onFileDraft: (d) => artifactDraft(projectId, project.path, d),
          prompt:
            recap && !(chat.sessions.claude && hasSavedSession(chat.sessions.claude, env))
              ? recap + sent
              : sent,
          model: model.id,
          sessionId: chat.sessions.claude,
          instructions,
          connectors,
          effort,
          planFirst,
          permissions,
          ask: askUser,
          onEvent
        })
      : runCodex({
          binary,
          env,
          cwd: project.path,
          otherProjects: others,
          prompt: sent,
          images,
          model: model.id,
          threadId: chat.sessions.codex,
          recap,
          instructions,
          connectors,
          effort,
          planFirst,
          permissions,
          ask: askUser,
          onEvent
        })
  active.set(projectId, { ...handle, chatId })
  const watchdog = setInterval(() => {
    const busyElsewhere = openSteps.size > 0 || openPrompts.size > 0
    if (busyElsewhere) lastHeard = Date.now()
    else if (!quiet && Date.now() - lastHeard > QUIET_MS) {
      quiet = true
      send({ type: 'quiet', quiet: true })
    }
  }, 10_000)

  void handle.done.then(async () => {
    clearInterval(watchdog)
    active.delete(projectId)
    browser.revoke()
    ownSkills?.remove()
    // With "Save versions automatically" off, the person saves from History instead.
    const changed = getAppSettings().saveVersions
      ? await saveVersionFiles(project.path, projectId, text, lastText)
      : await unsavedFiles(project.path)
    if (changed?.length && getAppSettings().saveVersions) void autoBackup(projectId, project.path)
    const latest = await getProject(projectId).catch(() => null)
    if (!latest) return
    // The AI may have just set the project up, changed how it starts, or fixed what
    // stopped the preview. Whether that runs without asking follows the permission level.
    // Decided by the level the reply started with, not one switched to mid-reply.
    let hidden: string[] | null = []
    if (permissions === 'ask') {
      const after = await snapshotRunInputs(project.path).catch(() => null)
      hidden = before && after ? snapshotChanges(before, after) : null
    }
    if (await afterReply(latest, permissions, changed, finished, { hidden, approvedBefore })) return
    if (previewStatus(projectId).state !== 'running') void prepareProject(latest)
  })
}

/**
 * "/brand-voice make the hero friendlier" runs the project's brand-voice skill.
 * Spelled out for the AI so it works the same for Claude and Codex.
 */
export async function withSkill(projectDir: string, text: string): Promise<string> {
  const m = text.match(/^\/([a-z0-9][a-z0-9-]{0,39})(?:\s+([\s\S]*))?$/)
  if (!m) return text
  const skills = await listSkills(projectDir)
  if (!skills.some((s) => s.slug === m[1])) return text
  return [
    `Use the project's "${m[1]}" skill for this request.`,
    `Its instructions are in .claude/skills/${m[1]}/SKILL.md: read that file first and follow it.`,
    '',
    m[2]?.trim() || 'Apply the skill to the current site.'
  ].join('\n')
}

/** True while an agent turn is running in this project. */
export function isBusy(projectId: string): boolean {
  return active.has(projectId)
}

/** What people see when their plan has no room left. */
export function limitMessage(agent: 'claude' | 'codex', until: string | null): string {
  const name = agent === 'claude' ? 'Claude' : 'ChatGPT'
  const other = agent === 'claude' ? 'a GPT model' : 'a Claude model'
  return `You've reached your ${name} plan's usage limit, so nothing more can run right now. It resets ${until ? `at ${whenText(until)}` : 'soon'}. Switch to ${other} to keep going, or try again then.`
}

export function cancelMessage(projectId: string): void {
  withdrawAll(projectId)
  active.get(projectId)?.cancel()
}

export function cancelAll(): void {
  for (const run of active.values()) run.cancel()
}

/** How long the AI can be silent before Forge says so. */
const QUIET_MS = 120_000

const NOTES_LIMIT = 20_000

/** The project's AI notes (AGENTS.md, and CLAUDE.md beyond its import line) for Claude. */
export async function projectNotes(dir: string): Promise<string> {
  const notes = await readNotes(dir).catch(() => '')
  const claude = ((await readProjectFile(dir, 'CLAUDE.md').catch(() => null)) ?? '')
    .replace(/^@AGENTS\.md\s*$/m, '')
    .trim()
  const text = [notes, claude].filter(Boolean).join('\n\n').slice(0, NOTES_LIMIT)
  return text ? `\n\nProject notes (AGENTS.md / CLAUDE.md in the project):\n${text}` : ''
}
