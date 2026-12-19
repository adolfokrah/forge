import type { AgentEvent } from '@shared/models'
import type { HarnessEvent, Turn } from '@forge/harness'
import type { SendMessageArgs } from '@shared/ipc-types'
import { emit } from '../../lib/events'
import { getProject, listProjects } from '../projects/store'
import { chatSeen, getChat, setChatSeen, setChatSession } from '../chats/store'
import { recordAttachments } from '../chats/attachments'
import { isBlocked } from '../usage/usage'
import { saveVersionFiles, unsavedFiles } from '../history/git'
import { versionNote, versionTitle } from '../history/version-title'
import { getAppSettings } from '../settings/app-settings'
import { autoBackup } from '../github/projects'
import { afterReply, runApprovedNow } from '../projects/setup'
import { snapshotChanges, snapshotRunInputs } from '../projects/run-snapshot'
import { agentInstructions, FORGE_PLUGIN_DIR } from './instructions'
import {
  browserServerUrl,
  CLAUDE_TOOL_NAMES,
  TOOLS,
  grant,
  SERVER_NAME
} from '../browser/mcp-server'
import { chatPermissionLevel, onChatPermissionChange } from '../chats/prefs'
import { runConnectors } from '../connectors/run-config'
import { copyProjectSkills } from './project-skills'
import { ensureStorage } from '../connectors/storage'
import { ensureAuth } from '../connectors/auth'
import { readEnv } from '../settings/project-settings'
import { ask } from './prompts'
import type { PromptAnswer } from '@shared/models'
import { getUserEnv, RUNTIME_DIR } from './shell-env'
import { listModels } from './models'
import { detectAgents } from './registry'
import { harnessFor, harnessForModel } from './harnesses'
import { spawnTool } from '../../lib/spawn'
import { catchUp, chatRecap, seenAfterReply } from './recap'
import { otherFolders } from './sandbox-paths'
import {
  artifactDraft,
  boardPageName,
  boardPagesNote,
  pageForRoute,
  setTurnPage
} from '../artifacts/artifacts'
import { previewPath } from '../preview/inspect'
import { previewLogs, previewStatus } from '../preview/dev-server'
import { refreshSite } from '../preview/preview-view'
import { webContents } from 'electron'
import { join } from 'path'
import { saveAttachments, promptWithAttachments } from '../attachments/save'
import { ensureIgnored } from '../projects/gitignore'
import { watchMedia } from './media/watch'
import { importCodexImage } from './media/import'
import { saveMadeImage } from './media/save-made'
import { setImageModel } from '../images/run-image-model'
import { isImageModel } from '../images/image-request'
import { fakeMediaLabel } from './media/real-media'
import type { AskUser } from './ask-user'
import { active, isBusy } from './active-runs'
import { keepBaseline, takeBaseline } from './turn-baseline'
import { snapshotFrames } from '../artifacts/history'
import { LIMIT_WORDS, limitMessage } from './limit-message'
import { projectNotes, withSkill } from './project-prompt'
import { skillStep } from './skill-steps'
import {
  ARTIFACTS_NOTE,
  ARTIFACTS_TURN,
  BROWSER_NOTE,
  cardsNote,
  MEDIA_NOTE,
  SETUP_NOTE
} from './turn-notes'
import { ensureMotionRuntime } from '../motion/runtime'
import { withMotionTools } from '../motion/agent-env'
import { MOTION_NOTE, motionTurnNote } from '../motion/motion-note'
import { MOTION_SKILLS_DIR } from '../motion/paths'
import { watchVideos } from '../motion/watch'
import { growDesignProject } from '../projects/grow'
import { EXPO_PLUGIN_DIR, EXPO_SKILLS_DIR } from '../mobile/paths'
import { mobileTurnNote } from '../mobile/mobile-note'
import { DESKTOP_NOTE } from '../desktop/desktop-note'
import { notifyReplyDone } from '../system/notify'
import { projectApps } from '../mobile/apps'

// Which turns are running lives in active-runs.ts; re-exported for existing importers.
export { cancelAll, cancelMessage, isBusy } from './active-runs'

/** Runs one chat turn. Events stream to the UI; the turn ends as a saved version. */
export async function sendMessage({
  projectId,
  chatId,
  text,
  modelId,
  attachments,
  effort,
  planFirst,
  target: sentFrom,
  motionVideo,
  inView = null
}: SendMessageArgs): Promise<void> {
  // Other chats in the project may work at the same time; one chat runs one turn at a time.
  if (active.has(chatId)) throw new Error('Forge is still working on your last message.')

  const project = await getProject(projectId)
  // In a video project messages are about its videos, in a design project about its designs
  // (except from another tab that says otherwise).
  const target =
    project.kind === 'motion' && sentFrom !== 'artifacts'
      ? 'motion'
      : project.kind === 'design' && sentFrom !== 'motion'
        ? 'artifacts'
        : sentFrom
  const agents = await detectAgents()
  // Detection may have noticed a different Claude account and cleared its saved sessions.
  const chat = getChat(projectId, chatId)
  const all = await listModels(agents)
  let model = all.find((m) => m.id === modelId)
  if (!model) {
    // An id no longer listed: its harness may still take it (Claude Code takes any of its
    // names; a GPT model must be in Codex's list).
    const owner = harnessForModel(modelId)
    const status = agents.find((a) => a.id === owner.id) ?? { id: owner.id, installed: false }
    model = (await owner.adoptModel?.(modelId, status)) ?? undefined
  }
  if (!model?.available) throw new Error(model?.note ?? 'That model is not available right now.')

  const blocked = isBlocked(model.agent)
  if (blocked) throw new Error(limitMessage(model.agent, blocked.blockedUntil))

  const agent = model.agent
  const harness = harnessFor(agent)
  // From the Motion tab, the video tools must be there before the AI starts (set up on
  // first use; the person agreed to the download in Motion).
  if (target === 'motion') await ensureMotionRuntime()
  // Videos the AI makes or changes show up in Motion (and open it) from any tab.
  watchVideos(projectId, project.path)
  const prog = await harness.locate(await withMotionTools(await getUserEnv(), project.path))
  if (!prog)
    throw new Error(`${harness.meta.product} isn’t set up yet. Open Settings › AI to set it up.`)
  const notReady = harness.checkProgram?.(prog)
  if (notReady) throw new Error(notReady)

  // The agent's last paragraph of text becomes the version's plain-language summary.
  let lastText = ''
  let textEndedByStep = false
  // Silence watchdog: after 2 minutes with no word from the AI, say so (it may still
  // be working). Not while a command or tool runs, or while a question waits for the person.
  let lastHeard = Date.now()
  let quiet = false
  const openSteps = new Set<string>()
  const openPrompts = new Set<string>()
  let backgroundTasks = 0
  const send = (raw: AgentEvent): void => {
    const event = raw.type === 'step-start' ? { ...raw, step: skillStep(raw.step) } : raw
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
    if (event.type === 'background') backgroundTasks = event.tasks.length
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
  // An AI without "/" commands (Codex) gets the skill named instead.
  const slash = !harness.can.slashCommands && asked.match(/^\/([\w:.-]{1,80})(?:\s+([\s\S]*))?$/)
  if (slash)
    asked = `Use the "${slash[1]}" skill for this request.\n\n${slash[2]?.trim() || 'Apply it to the current site.'}`
  // The person sees which skill the AI was told to use (it reads the skill as its next step).
  const skill = (asked !== text || slash) && text.match(/^\/(?:forge:)?([\w.-]{1,80})/)?.[1]
  if (skill) {
    send({
      type: 'step-start',
      step: { id: 'skill', label: `Using the ${skill} skill`, detail: null, state: 'running' }
    })
    send({ type: 'step-end', id: 'skill', ok: true })
  }
  const prompt = promptWithAttachments(asked, saved)
  // Whether the reply finished on its own (not stopped, not failed).
  let finished = false
  const chatRef = { projectId, chatId, projectName: project.name }
  // Images and videos the AI saves (anywhere in the project) show in the chat as they
  // appear: checked after each step, and once more before the reply ends so it's saved
  // with them.
  await ensureIgnored(project.path, '.forge/')
  const media = watchMedia(project.path)
  const showMedia = (): Promise<void> =>
    media.scan().then((found) => {
      found.forEach((m) => send({ type: 'media', media: m }))
      // Text saved under a media name (a model writing its prompt into "hero.png"): say so.
      for (const path of media.fakes()) {
        const id = `fake-media:${path}`
        send({
          type: 'step-start',
          step: {
            id,
            label: fakeMediaLabel(path),
            detail: path,
            state: 'running'
          }
        })
        send({ type: 'step-end', id, ok: false })
      }
    })
  // Codex's own images are copied in first (they're saved where its sandbox can't reach).
  let imports: Promise<void> = Promise.resolve()
  const onGeneratedImage = (savedPath: string): void => {
    imports = imports
      .then(() => importCodexImage(project.path, savedPath))
      .catch(() => undefined)
      .then(showMedia)
  }
  // An image made inside the reply (an image model): saved in the project, then shown.
  const onMadeImage = (data: string, mimeType: string): void => {
    imports = imports
      .then(() => saveMadeImage(project.path, data, mimeType))
      .catch(() => undefined)
      .then(showMedia)
  }
  // The reply's end, kept until the AI's program has really stopped, so a new message
  // never starts while it still runs. One that lingers after its reply is stopped.
  let doneEvent: AgentEvent | null = null
  let closing: ReturnType<typeof setTimeout> | undefined
  const onEvent = (raw: HarnessEvent): void => {
    // Frames the AI writes show on the Artifacts board as they're typed.
    if (raw.type === 'file-draft') return artifactDraft(projectId, project.path, raw.draft)
    if (raw.type === 'image-saved') return onGeneratedImage(raw.path)
    if (raw.type === 'image-made') return onMadeImage(raw.data, raw.mimeType)
    if (raw.type === 'done') {
      doneEvent ??= raw
      closing ??= setTimeout(() => handle.cancel(), CLOSING_MS)
      return
    }
    forward(raw)
    if (raw.type === 'step-end') void showMedia()
  }
  const forward = (raw: AgentEvent): void => {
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

  const permissions = chatPermissionLevel(projectId, chatId)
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
  // A mobile app gets Expo's own skills too.
  if (project.kind === 'mobile') {
    connectors.pluginDirs.push(EXPO_PLUGIN_DIR)
    connectors.skillRoots.push(EXPO_SKILLS_DIR)
  }
  // The AI's hands in the live preview (forge-browser), reachable only by this run.
  const browser = grant(projectId, (p) => askUser(p))
  connectors.mcp.push({
    name: SERVER_NAME,
    url: await browserServerUrl(),
    token: browser.token,
    envVar: 'FORGE_BROWSER_TOKEN',
    // The AI uses the preview every turn: its tools' arguments must never be guessed.
    alwaysLoad: true,
    titles: Object.fromEntries(TOOLS.map((t) => [t.name, t.title]))
  })
  connectors.alwaysTools.push(...CLAUDE_TOOL_NAMES)
  const instructions =
    (await agentInstructions()) +
    connectors.instructions +
    BROWSER_NOTE +
    (project.needsSetup ? SETUP_NOTE : '') +
    // An AI that runs without the project's own settings (Claude) gets its notes from here.
    (harness.can.projectNotes ? '' : await projectNotes(project.path))
  // Slash commands must stay first and alone on their line, so they get no note.
  // From the Artifacts board, a hint about where the person is looking (see "Artifacts").
  const pageName = target === 'artifacts' ? await boardPageName(projectId, project.path) : null
  const pagesNote = await boardPagesNote(project.path).catch(() => '')
  // Sent from the Preview: sketches go to the board page whose site address the Preview is
  // showing (when one has it); otherwise to the page the board shows.
  const status = previewStatus(projectId)
  const shown =
    target !== 'artifacts' && target !== 'motion' && status.state === 'running'
      ? previewPath(webContents.getAllWebContents(), status.url)
      : null
  const routed = shown ? await pageForRoute(project.path, shown) : null
  // Another chat still working here keeps its page unless this one names its own.
  if (routed || !isBusy(projectId)) setTurnPage(projectId, routed?.id ?? null)
  const routeNote = routed
    ? ` If this message is a sketch, its frames go on the "${routed.name}" board page (the page for ${shown}, which the preview shows) unless they name another page.`
    : ''
  const sent = /^\//.test(prompt)
    ? prompt
    : `${prompt}\n\n(${MEDIA_NOTE} ${ARTIFACTS_NOTE}${pagesNote} ${MOTION_NOTE} ${cardsNote(inView, await projectApps(project))}${project.kind === 'mobile' ? ` ${mobileTurnNote(previewLogs(projectId))}` : ''}${project.kind === 'desktop' ? ` ${DESKTOP_NOTE}` : ''}${target === 'artifacts' ? ` ${ARTIFACTS_TURN}${pageName ? ` It shows the "${pageName}" page: new frames go there unless they name another page.` : ''}` : target === 'motion' ? ` ${motionTurnNote({ video: motionVideo ?? null, skillsDir: MOTION_SKILLS_DIR, previewUrl: status.state === 'running' ? status.url : null })}` : routeNote})\n\n${connectors.reminder}`
  // A fresh AI conversation in a chat that already has messages (switched between Claude
  // or another AI, or the saved one is gone) gets a recap of the chat so far. Slash commands
  // must stay first, so they don't.
  const recap = /^\//.test(prompt) ? null : chatRecap(chat.messages, text)
  // An AI picking its own conversation back up gets what it missed while the person used
  // another model in this chat.
  const missed = /^\//.test(prompt)
    ? null
    : catchUp(chat.messages, text, chatSeen(projectId, chatId)[agent])
  setChatSeen(projectId, chatId, agent, seenAfterReply(chat.messages, text))

  // Questions, permission requests and plans wait for the person's answer in chat.
  const askUser: AskUser = (prompt) => {
    // Read the setting now, not when the reply started: switching to "Skip all
    // permissions" mid-reply stops the cards straight away.
    if (prompt.kind === 'permission' && chatPermissionLevel(projectId, chatId) === 'skip')
      return {
        id: 'auto',
        answer: Promise.resolve({ kind: 'permission', decision: 'allow' } as PromptAnswer)
      }
    const { id, answer } = ask(projectId, chatId, prompt, (p) =>
      send({ type: 'prompt', prompt: p })
    )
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
  const turn: Turn = {
    cwd: project.path,
    prompt: sent,
    images,
    recap,
    missed,
    instructions,
    model: model.id,
    effort,
    sessionId: chat.sessions[agent],
    planFirst,
    permissions,
    tools: connectors,
    forgePluginDir: FORGE_PLUGIN_DIR,
    otherProjects: others,
    ask: askUser,
    onEvent
  }
  const handle = await harness.run(turn, prog, {
    spawn: spawnTool,
    // Each harness's own state (an SDK harness's saved conversations, say).
    dataDir: join(RUNTIME_DIR, 'harnesses', harness.id)
  })
  keepBaseline(projectId, { approvedBefore, before })
  active.set(chatId, { ...handle, projectId })
  // A picked image model makes the pictures (make_image); the reply's own model talks.
  setImageModel(projectId, isImageModel(model.id) ? model.id.replace(/^openrouter\//, '') : null)
  // The person may change the permission level mid-reply: the AI follows it straight away.
  const unwatchPermissions = onChatPermissionChange(projectId, chatId, (level) =>
    handle.setPermissions?.(level)
  )
  const watchdog = setInterval(() => {
    const busyElsewhere = openSteps.size > 0 || openPrompts.size > 0 || backgroundTasks > 0
    if (busyElsewhere) lastHeard = Date.now()
    else if (!quiet && Date.now() - lastHeard > QUIET_MS) {
      quiet = true
      send({ type: 'quiet', quiet: true })
    }
  }, 10_000)

  void handle.done.then(async () => {
    clearTimeout(closing)
    await imports.then(showMedia)
    media.stop()
    unwatchPermissions()
    clearInterval(watchdog)
    // Free before the UI hears the reply ended, so a queued message can start at once.
    active.delete(chatId)
    // Another chat still working in the project keeps its own image model.
    if (!isBusy(projectId)) setImageModel(projectId, null)
    forward(doneEvent ?? { type: 'done', ok: false, message: 'Stopped.' })
    if (finished) notifyReplyDone(chatRef, lastText)
    browser.revoke()
    ownSkills?.remove()
    // While another chat still works here, its files are half done: the version is saved
    // when the last chat in the project finishes, with every chat's changes in it.
    if (isBusy(projectId)) return
    // One version per frame for the whole reply, however many steps it took.
    void snapshotFrames(project.path)
      .then(() => emit('artifacts:changed', { projectId }))
      .catch(() => undefined)
    // Checked against the project before its first running chat, so every chat's changes count.
    const start = takeBaseline(projectId, { approvedBefore, before })
    // With "Save versions automatically" off, the person saves from History instead.
    const changed = getAppSettings().saveVersions
      ? await saveVersionFiles(
          project.path,
          projectId,
          versionTitle(lastText),
          versionNote(lastText)
        )
      : await unsavedFiles(project.path)
    if (changed?.length && getAppSettings().saveVersions) void autoBackup(projectId, project.path)
    const fetched = await getProject(projectId).catch(() => null)
    if (!fetched) return
    // A design project the AI just set a website or mobile app up in becomes that kind.
    const latest = await growDesignProject(fetched)
    if (latest.kind !== fetched.kind) emit('projects:changed', null)
    // The AI may have just set the project up, changed how it starts, or fixed what
    // stopped the preview. Whether that runs without asking follows the permission level.
    // Decided by the level the reply started with, not one switched to mid-reply.
    let hidden: string[] | null = []
    if (permissions === 'ask') {
      const after = await snapshotRunInputs(project.path).catch(() => null)
      hidden = start.before && after ? snapshotChanges(start.before, after) : null
    }
    if (
      await afterReply(latest, permissions, changed, finished, {
        hidden,
        approvedBefore: start.approvedBefore
      })
    )
      return
    // Forge doesn't start the app itself: the AI does (run_server). What it changed shows
    // in a running preview without a refresh by hand.
    const status = previewStatus(projectId)
    if (status.state === 'running' && changed?.length) refreshSite(status.url)
  })
}

/** How long an AI's program may take to stop after its reply before Forge stops it. */
const CLOSING_MS = 5_000

/** How long the AI can be silent before Forge says so. */
const QUIET_MS = 120_000
