import type { AgentEvent } from '@shared/models'
import type { SendMessageArgs } from '@shared/ipc-types'
import { emit } from '../../lib/events'
import { getProject, listProjects } from '../projects/store'
import { chatSeen, getChat, setChatSeen, setChatSession } from '../chats/store'
import { recordAttachments } from '../chats/attachments'
import { isBlocked } from '../usage/usage'
import { saveVersionFiles, unsavedFiles } from '../history/git'
import { getAppSettings } from '../settings/app-settings'
import { autoBackup } from '../github/projects'
import { afterReply, prepareProject, runApprovedNow } from '../projects/setup'
import { snapshotChanges, snapshotRunInputs } from '../projects/run-snapshot'
import { agentInstructions, FORGE_PLUGIN_DIR } from './instructions'
import { browserServerUrl, CLAUDE_TOOL_NAMES, grant, SERVER_NAME } from '../browser/mcp-server'
import { getPermissionLevel } from '../settings/permissions'
import { runConnectors } from '../connectors/run-config'
import { copyProjectSkills } from './project-skills'
import { ensureStorage } from '../connectors/storage'
import { ensureAuth } from '../connectors/auth'
import { readEnv } from '../settings/project-settings'
import { ask } from './prompts'
import type { PromptAnswer } from '@shared/models'
import { getUserEnv } from './shell-env'
import { agentProgram } from './locations'
import {
  antigravityModels,
  claudeModels,
  claudeOptions,
  isAntigravityModel,
  isGptModel,
  listModels
} from './models'
import { antigravityOptions } from './model-options'
import { detectAgents } from './registry'
import { runClaude } from './claude/run'
import { hasSavedSession } from './claude/sessions'
import { catchUp, chatRecap, seenAfterReply } from './recap'
import { runCodex } from './codex/run'
import { runDeepSeek } from './deepseek/run'
import { runAntigravity } from './antigravity/run'
import { DSH_HOME, runPatch } from './deepseek/launch'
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
import type { AskUser } from './ask-user'
import { active } from './active-runs'
import { snapshotFrames } from '../artifacts/history'
import { LIMIT_WORDS, limitMessage } from './limit-message'
import { projectNotes, withSkill } from './project-prompt'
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
import { growDesignProject, hasNoSite } from '../projects/grow'
import { EXPO_PLUGIN_DIR, EXPO_SKILLS_DIR } from '../mobile/paths'
import { mobileTurnNote } from '../mobile/mobile-note'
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
  const busy = active.get(projectId)
  if (busy)
    throw new Error(
      busy.chatId && busy.chatId !== chatId
        ? 'Forge is still working in another chat in this project. Open the chat history (clock icon) to follow it, or wait for it to finish.'
        : 'Forge is still working on your last message.'
    )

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
  // A Claude model: Claude Code takes any of its names (aliases or full IDs), so one saved
  // before its list changed still works. A GPT model: it must be in Codex's list.
  const claude = agents.find((a) => a.id === 'claude')
  const anti = agents.find((a) => a.id === 'antigravity')
  const all = await listModels(agents)
  let model = all.find((m) => m.id === modelId)
  if (!model) {
    // A Claude name saved before the list changed still works; a missing GPT one doesn't.
    if (!isGptModel(modelId)) {
      if (isAntigravityModel(modelId)) {
        const options = antigravityOptions(anti, await antigravityModels(anti))
        if (options[0]) model = { ...options[0], id: modelId, label: modelId }
      } else {
        model = {
          ...claudeOptions(claude, await claudeModels(claude))[0],
          id: modelId,
          label: modelId
        }
      }
    }
  }
  if (!model?.available) throw new Error(model?.note ?? 'That model is not available right now.')

  const blocked = isBlocked(model.agent)
  if (blocked) throw new Error(limitMessage(model.agent, blocked.blockedUntil))

  const agent = model.agent
  // From the Motion tab, the video tools must be there before the AI starts (set up on
  // first use; the person agreed to the download in Motion).
  if (target === 'motion') await ensureMotionRuntime()
  // Videos the AI makes or changes show up in Motion (and open it) from any tab.
  watchVideos(projectId, project.path)
  const prog = await agentProgram(agent, await withMotionTools(await getUserEnv(), project.path))
  if (!prog)
    throw new Error(
      agent === 'claude'
        ? 'Claude isn’t set up yet. Open Settings › AI to set it up.'
        : agent === 'codex'
          ? 'ChatGPT (Codex) isn’t set up yet. Open Settings › AI to set it up.'
          : agent === 'antigravity'
            ? 'Gemini isn’t set up yet. Open Settings › AI to set it up.'
            : 'DeepSeek isn’t set up yet. Open Settings › AI to set it up.'
    )
  const { bin: binary, env } = prog
  if (agent === 'deepseek' && !prog.launcher)
    throw new Error('DeepSeek isn’t set up correctly. Open Settings › AI to set it up again.')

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
  const chatRef = { projectId, chatId, projectName: project.name }
  // Images and videos the AI saves (anywhere in the project) show in the chat as they
  // appear: checked after each step, and once more before the reply ends so it's saved
  // with them.
  await ensureIgnored(project.path, '.forge/')
  const media = watchMedia(project.path)
  const showMedia = (): Promise<void> =>
    media.scan().then((found) => found.forEach((m) => send({ type: 'media', media: m })))
  // Codex's own images are copied in first (they're saved where its sandbox can't reach).
  let imports: Promise<void> = Promise.resolve()
  const onGeneratedImage = (savedPath: string): void => {
    imports = imports
      .then(() => importCodexImage(project.path, savedPath))
      .catch(() => undefined)
      .then(showMedia)
  }
  let ended: Promise<void> = Promise.resolve()
  const onEvent = (raw: AgentEvent): void => {
    if (raw.type === 'done') {
      ended = imports.then(showMedia).then(() => forward(raw))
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
    target !== 'artifacts' && target !== 'motion' && status.state === 'running'
      ? previewPath(webContents.getAllWebContents(), status.url)
      : null
  const routed = shown ? await pageForRoute(project.path, shown) : null
  setTurnPage(projectId, routed?.id ?? null)
  const routeNote = routed
    ? ` If this message is a sketch, its frames go on the "${routed.name}" board page (the page for ${shown}, which the preview shows) unless they name another page.`
    : ''
  const sent = /^\//.test(prompt)
    ? prompt
    : `${prompt}\n\n(${MEDIA_NOTE} ${ARTIFACTS_NOTE}${pagesNote} ${MOTION_NOTE} ${cardsNote(inView, await projectApps(project))}${project.kind === 'mobile' ? ` ${mobileTurnNote(previewLogs(projectId))}` : ''}${target === 'artifacts' ? ` ${ARTIFACTS_TURN}${pageName ? ` It shows the "${pageName}" page: new frames go there unless they name another page.` : ''}` : target === 'motion' ? ` ${motionTurnNote({ video: motionVideo ?? null, skillsDir: MOTION_SKILLS_DIR, previewUrl: status.state === 'running' ? status.url : null })}` : routeNote})\n\n${connectors.reminder}`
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
            chat.sessions.claude && hasSavedSession(chat.sessions.claude, env)
              ? (missed ?? '') + sent
              : (recap ?? '') + sent,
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
      : agent === 'antigravity'
        ? runAntigravity({
            command: binary,
            args: [
              'acp',
              '--process-per-session',
              '--disable-telemetry',
              ...(permissions === 'skip' ? ['--dangerously-skip-permissions'] : [])
            ],
            env,
            cwd: project.path,
            prompt: sent,
            recap,
            missed,
            model: model.id,
            sessionId: chat.sessions.antigravity,
            instructions,
            skillRoots: [...connectors.skillRoots, join(FORGE_PLUGIN_DIR, 'skills')],
            connectors,
            effort,
            planFirst,
            permissions,
            ask: askUser,
            onEvent
          })
        : agent === 'deepseek'
          ? runDeepSeek({
              command: binary,
              args: [
                prog.launcher!,
                '--profile',
                'acp',
                '--patch',
                // Forge's own skills and the project's, alongside the account route.
                await runPatch([...connectors.skillRoots, join(FORGE_PLUGIN_DIR, 'skills')])
              ],
              env: { ...env, DSH_HOME },
              cwd: project.path,
              prompt: sent,
              recap,
              missed,
              model: model.id,
              sessionId: chat.sessions.deepseek,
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
              missed,
              instructions,
              connectors,
              effort,
              planFirst,
              permissions,
              ask: askUser,
              onGeneratedImage,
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
    await ended
    media.stop()
    clearInterval(watchdog)
    active.delete(projectId)
    if (finished) notifyReplyDone(chatRef, lastText)
    // One version per frame for the whole reply, however many steps it took.
    void snapshotFrames(project.path)
      .then(() => emit('artifacts:changed', { projectId }))
      .catch(() => undefined)
    browser.revoke()
    ownSkills?.remove()
    // With "Save versions automatically" off, the person saves from History instead.
    const changed = getAppSettings().saveVersions
      ? await saveVersionFiles(project.path, projectId, text, lastText)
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
      hidden = before && after ? snapshotChanges(before, after) : null
    }
    if (await afterReply(latest, permissions, changed, finished, { hidden, approvedBefore })) return
    const status = previewStatus(projectId)
    if (hasNoSite(latest)) return
    if (status.state !== 'running') void prepareProject(latest)
    // What it changed shows in the preview without a refresh by hand.
    else if (changed?.length) refreshSite(status.url)
  })
}

/** How long the AI can be silent before Forge says so. */
const QUIET_MS = 120_000
