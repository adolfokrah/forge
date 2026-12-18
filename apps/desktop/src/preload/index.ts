import { contextBridge, ipcRenderer, webUtils, type IpcRendererEvent } from 'electron'
import type {
  BuildAs,
  ExportQuality,
  ProjectKind,
  AppSettings,
  ArtifactPatch,
  ArtifactSize,
  CustomMcpInput,
  EnvVar,
  Installable,
  PromptAnswer,
  Skill
} from '@shared/models'
import type {
  IpcChannel,
  IpcChannelMap,
  IpcEvent,
  IpcEventMap,
  FrameRect,
  PreviewViewState,
  SendMessageArgs
} from '@shared/ipc-types'

// Thin, typed wrappers only. The renderer never sees ipcRenderer itself.
function invoke<C extends IpcChannel>(
  channel: C,
  ...args: IpcChannelMap[C]['args']
): Promise<IpcChannelMap[C]['return']> {
  return ipcRenderer.invoke(channel, ...args)
}

/** Subscribes to a push event. Returns the unsubscribe function: call it on unmount. */
function on<E extends IpcEvent>(event: E, callback: (payload: IpcEventMap[E]) => void): () => void {
  const handler = (_e: IpcRendererEvent, payload: IpcEventMap[E]): void => callback(payload)
  ipcRenderer.on(event, handler)
  return () => ipcRenderer.removeListener(event, handler)
}

const forge = {
  app: {
    getInfo: () => invoke('app:get-info'),
    /** "darwin", "win32" or "linux": the title bar is laid out for each. */
    platform: process.platform,
    titlebarTheme: (theme: 'dark' | 'light') => invoke('app:titlebar-theme', theme),
    chatOnScreen: (chatId: string | null) => invoke('app:chat-on-screen', chatId),
    openLinkIn: (url: string, where: 'forge' | 'external') =>
      invoke('app:open-link-in', url, where),
    onOpenLink: (cb: (p: IpcEventMap['app:open-link']) => void) => on('app:open-link', cb),
    onOpenChat: (cb: (p: IpcEventMap['app:open-chat']) => void) => on('app:open-chat', cb)
  },
  updates: {
    status: () => invoke('update:status'),
    check: () => invoke('update:check'),
    install: () => invoke('update:install'),
    onStatus: (cb: (s: IpcEventMap['update:status']) => void) => on('update:status', cb)
  },
  hosting: {
    status: (projectId: string) => invoke('hosting:status', projectId),
    check: (name: string) => invoke('hosting:check', name),
    publish: (projectId: string, name: string) => invoke('hosting:publish', projectId, name),
    unpublish: (projectId: string) => invoke('hosting:unpublish', projectId),
    open: (projectId: string) => invoke('hosting:open', projectId),
    analytics: (projectId: string, days: number) => invoke('hosting:analytics', projectId, days),
    plan: (fresh = false) => invoke('hosting:plan', fresh),
    isAdmin: () => invoke('admin:is-admin'),
    adminStats: (days: number) => invoke('admin:stats', days),
    billing: (kind: 'upgrade' | 'manage') => invoke('hosting:billing', kind),
    usage: () => invoke('hosting:usage'),
    setCap: (cents: number | null) => invoke('hosting:cap', cents),
    invoice: (url: string) => invoke('hosting:invoice', url),
    domains: (projectId: string) => invoke('hosting:domains', projectId),
    addDomain: (projectId: string, hostname: string) =>
      invoke('hosting:domain-add', projectId, hostname),
    removeDomain: (projectId: string, hostname: string) =>
      invoke('hosting:domain-remove', projectId, hostname),
    checkDomain: (projectId: string, hostname: string) =>
      invoke('hosting:domain-check', projectId, hostname),
    onProgress: (cb: (p: IpcEventMap['hosting:progress']) => void) => on('hosting:progress', cb),
    liveEnv: (projectId: string) => invoke('hosting:env', projectId),
    logs: (projectId: string, range: { from: number; to: number }) =>
      invoke('hosting:logs', projectId, range),
    tailStart: (projectId: string) => invoke('hosting:tail-start', projectId),
    tailStop: (projectId: string) => invoke('hosting:tail-stop', projectId),
    onSiteLog: (cb: (p: IpcEventMap['hosting:site-log']) => void) => on('hosting:site-log', cb),
    onTail: (cb: (p: IpcEventMap['hosting:tail']) => void) => on('hosting:tail', cb)
  },
  db: {
    status: (projectId: string) => invoke('db:status', projectId),
    tables: (projectId: string) => invoke('db:tables', projectId),
    rows: (
      projectId: string,
      schema: string,
      table: string,
      opts: { page: number; search: string }
    ) => invoke('db:rows', projectId, schema, table, opts)
  },
  storage: {
    status: (projectId: string) => invoke('storage:status', projectId),
    setUp: (projectId: string) => invoke('storage:setup', projectId),
    useCurrentProject: (projectId: string) => invoke('storage:use-current-project', projectId),
    list: (projectId: string, bucket: string, opts: { cursor: string | null; search: string }) =>
      invoke('storage:list', projectId, bucket, opts),
    thumbnail: (projectId: string, bucket: string, key: string) =>
      invoke('storage:thumbnail', projectId, bucket, key),
    upload: (
      projectId: string,
      bucket: string,
      file: { name: string; type: string; data: Uint8Array }
    ) => invoke('storage:upload', projectId, bucket, file),
    download: (projectId: string, bucket: string, key: string) =>
      invoke('storage:download', projectId, bucket, key),
    remove: (projectId: string, bucket: string, key: string) =>
      invoke('storage:delete', projectId, bucket, key)
  },
  accounts: {
    status: (projectId: string) => invoke('accounts:status', projectId),
    setUp: (projectId: string) => invoke('accounts:setup', projectId),
    list: (projectId: string, search: string) => invoke('accounts:list', projectId, search),
    remove: (projectId: string, userId: string) => invoke('accounts:delete', projectId, userId)
  },
  connectors: {
    list: (projectId: string) => invoke('connectors:list', projectId),
    add: (projectId: string, id: string) => invoke('connectors:add', projectId, id),
    remove: (projectId: string, id: string) => invoke('connectors:remove', projectId, id),
    setAccount: (id: string, token: string | null) => invoke('connectors:set-account', id, token),
    oauthConnect: (id: string) => invoke('connectors:oauth-connect', id),
    oauthDisconnect: (id: string) => invoke('connectors:oauth-disconnect', id),
    setSecrets: (projectId: string, id: string, values: Record<string, string>) =>
      invoke('connectors:set-secrets', projectId, id, values),
    makeSiteKey: (projectId: string, id: string) =>
      invoke('connectors:make-site-key', projectId, id),
    openLink: (id: string, url: string) => invoke('connectors:open-link', id, url)
  },
  customMcp: {
    list: (projectId: string) => invoke('custom-mcp:list', projectId),
    add: (projectId: string, input: CustomMcpInput) => invoke('custom-mcp:add', projectId, input),
    signIn: (projectId: string, id: string) => invoke('custom-mcp:sign-in', projectId, id),
    remove: (projectId: string, id: string) => invoke('custom-mcp:remove', projectId, id)
  },
  figma: {
    choose: () => invoke('figma:choose'),
    screens: (path: string) => invoke('figma:screens', path),
    thumbnail: (path: string, id: string) => invoke('figma:thumbnail', path, id),
    /** Where a dropped file lives on disk (only Figma files use this). */
    pathFor: (file: File) => webUtils.getPathForFile(file)
  },
  agents: {
    detect: () => invoke('agents:detect'),
    harnesses: () => invoke('agents:harnesses'),
    send: (args: SendMessageArgs) => invoke('agent:send', args),
    cancel: (projectId: string) => invoke('agent:cancel', projectId),
    respond: (projectId: string, promptId: string, answer: PromptAnswer) =>
      invoke('agent:respond', projectId, promptId, answer),
    commands: (projectId: string, modelId: string) => invoke('agent:commands', projectId, modelId),
    onEvent: (cb: (p: IpcEventMap['agent:event']) => void) => on('agent:event', cb)
  },
  models: {
    list: () => invoke('models:list')
  },
  setup: {
    tools: () => invoke('setup:tools'),
    install: (target: Installable) => invoke('setup:install', target),
    signIn: (agent: import('@shared/models').AgentId) => invoke('setup:sign-in', agent),
    signOut: (agent: import('@shared/models').AgentId) => invoke('setup:sign-out', agent),
    connectProvider: (agent: import('@shared/models').AgentId, provider: string) =>
      invoke('setup:connect-provider', agent, provider),
    signInInTerminal: (agent: import('@shared/models').AgentId) =>
      invoke('setup:sign-in-terminal', agent),
    setApiKey: (agent: import('@shared/models').AgentId, key: string | null) =>
      invoke('setup:api-key', agent, key),
    onProgress: (cb: (p: IpcEventMap['setup:progress']) => void) => on('setup:progress', cb)
  },
  usage: {
    get: () => invoke('usage:get'),
    onChanged: (cb: (p: IpcEventMap['usage:changed']) => void) => on('usage:changed', cb)
  },
  projects: {
    list: () => invoke('projects:list'),
    create: (prompt: string, kind?: ProjectKind) => invoke('projects:create', prompt, kind),
    openFolder: () => invoke('projects:open-folder'),
    pickFolder: () => invoke('projects:pick-folder'),
    addFolder: (path: string) => invoke('projects:add-folder', path),
    rename: (id: string, name: string) => invoke('projects:rename', id, name),
    reveal: (id: string) => invoke('projects:reveal', id),
    canTrash: (id: string) => invoke('projects:can-trash', id),
    favicon: (id: string) => invoke('projects:favicon', id),
    remove: (id: string) => invoke('projects:remove', id),
    trash: (id: string) => invoke('projects:trash', id),
    runApproval: (id: string) => invoke('projects:run-approval', id),
    approveRun: (id: string, fingerprint: string) =>
      invoke('projects:approve-run', id, fingerprint),
    onChanged: (cb: () => void) => on('projects:changed', cb)
  },
  chats: {
    list: (projectId: string) => invoke('chats:list', projectId),
    create: (projectId: string) => invoke('chats:create', projectId),
    get: (projectId: string, chatId: string) => invoke('chats:get', projectId, chatId),
    saveMessages: (projectId: string, chatId: string, messages: unknown[]) =>
      invoke('chats:save-messages', projectId, chatId, messages),
    delete: (projectId: string, chatId: string) => invoke('chats:delete', projectId, chatId)
  },
  settings: {
    get: (projectId: string) => invoke('settings:get', projectId),
    setEnv: (projectId: string, vars: EnvVar[]) => invoke('settings:set-env', projectId, vars),
    saveSkill: (projectId: string, skill: Skill) => invoke('settings:save-skill', projectId, skill),
    deleteSkill: (projectId: string, slug: string) =>
      invoke('settings:delete-skill', projectId, slug),
    setNotes: (projectId: string, notes: string) => invoke('settings:set-notes', projectId, notes),
    setPermissions: (projectId: string, level: 'ask' | 'auto' | 'skip') =>
      invoke('settings:set-permissions', projectId, level),
    /** Forge-wide settings (the Settings screen). */
    app: () => invoke('app-settings:get'),
    setApp: (patch: Partial<AppSettings>) => invoke('app-settings:set', patch),
    projectsFolder: () => invoke('app:projects-folder'),
    revealProjectsFolder: () => invoke('app:reveal-projects-folder')
  },
  github: {
    account: () => invoke('github:account'),
    signIn: () => invoke('github:sign-in'),
    cancelSignIn: () => invoke('github:sign-in-cancel'),
    signOut: () => invoke('github:sign-out'),
    openInstall: () => invoke('github:open-install'),
    repos: () => invoke('github:repos'),
    owners: () => invoke('github:owners'),
    status: (projectId: string) => invoke('github:status', projectId),
    publish: (projectId: string, opts: { owner: string; name: string; private: boolean }) =>
      invoke('github:publish', projectId, opts),
    sync: (projectId: string, upload = true) => invoke('github:sync', projectId, upload),
    setMode: (projectId: string, mode: 'direct' | 'review') =>
      invoke('github:set-mode', projectId, mode),
    keepMine: (projectId: string) => invoke('github:keep-mine', projectId),
    aiMerge: (projectId: string) => invoke('github:ai-merge', projectId),
    finishMerge: (projectId: string) => invoke('github:finish-merge', projectId),
    abortMerge: (projectId: string) => invoke('github:abort-merge', projectId),
    setAuto: (projectId: string, on: boolean) => invoke('github:set-auto', projectId, on),
    clone: (fullName: string) => invoke('github:clone', fullName),
    review: (projectId: string, opts: { title: string; note: string }) =>
      invoke('github:review', projectId, opts),
    reviewDraft: (projectId: string, modelId: string) =>
      invoke('github:review-draft', projectId, modelId),
    reviews: (projectId: string) => invoke('github:reviews', projectId),
    openUrl: (url: string) => invoke('github:open-url', url),
    onChanged: (cb: (p: IpcEventMap['github:changed']) => void) => on('github:changed', cb),
    onSignInFailed: (cb: (p: IpcEventMap['github:sign-in-failed']) => void) =>
      on('github:sign-in-failed', cb),
    onProjectChanged: (cb: (p: IpcEventMap['github:project-changed']) => void) =>
      on('github:project-changed', cb)
  },
  changes: {
    list: (projectId: string, base: 'reply' | 'saved') => invoke('changes:list', projectId, base),
    baseFile: (projectId: string, base: string, path: string) =>
      invoke('changes:base-file', projectId, base, path)
  },
  mobile: {
    page: (projectId: string) => invoke('mobile:page', projectId),
    apps: (projectId: string) => invoke('mobile:apps', projectId)
  },
  motion: {
    status: () => invoke('motion:status'),
    install: () => invoke('motion:install'),
    videos: (projectId: string) => invoke('motion:videos', projectId),
    create: (projectId: string, name: string) => invoke('motion:create', projectId, name),
    rename: (projectId: string, id: string, name: string) =>
      invoke('motion:rename', projectId, id, name),
    remove: (projectId: string, id: string) => invoke('motion:delete', projectId, id),
    openEditor: (projectId: string, id: string, theme: 'light' | 'dark') =>
      invoke('motion:open-editor', projectId, id, theme),
    closeEditor: (projectId: string) => invoke('motion:close-editor', projectId),
    exportVideo: (projectId: string, id: string, quality: ExportQuality) =>
      invoke('motion:export', projectId, id, quality),
    poster: (projectId: string, id: string) => invoke('motion:poster', projectId, id),
    onExport: (cb: (p: IpcEventMap['motion:export']) => void) => on('motion:export', cb),
    reveal: (projectId: string, id: string, file?: string) =>
      invoke('motion:reveal', projectId, id, file),
    onRuntime: (cb: (p: IpcEventMap['motion:runtime']) => void) => on('motion:runtime', cb),
    onVideosChanged: (cb: (p: IpcEventMap['motion:videos-changed']) => void) =>
      on('motion:videos-changed', cb)
  },
  artifacts: {
    list: (projectId: string) => invoke('artifacts:list', projectId),
    capture: (rect: FrameRect) => invoke('artifacts:capture', rect),
    update: (projectId: string, id: string, patch: ArtifactPatch) =>
      invoke('artifacts:update', projectId, id, patch),
    move: (projectId: string, ids: string[], page: string, at?: { x: number; y: number }) =>
      invoke('artifacts:move', projectId, ids, page, at),
    tidy: (projectId: string, page: string) => invoke('artifacts:tidy', projectId, page),
    arrange: (projectId: string, positions: Record<string, { x: number; y: number }>) =>
      invoke('artifacts:arrange', projectId, positions),
    remove: (projectId: string, id: string) => invoke('artifacts:delete', projectId, id),
    restore: (projectId: string, id: string) => invoke('artifacts:restore', projectId, id),
    duplicate: (projectId: string, id: string) => invoke('artifacts:duplicate', projectId, id),
    /** A frame's saved versions (newest first), and putting one back. */
    versions: (projectId: string, id: string) => invoke('artifacts:versions', projectId, id),
    restoreVersion: (projectId: string, id: string, at: number) =>
      invoke('artifacts:restore-version', projectId, id, at),
    /** The site's style variables, and changing one (every frame follows). */
    styleVars: (projectId: string) => invoke('artifacts:style-vars', projectId),
    setStyleVar: (projectId: string, name: string, value: string) =>
      invoke('artifacts:set-style-var', projectId, name, value),
    /** The project's images and videos, and those saved for frames. */
    assets: (projectId: string) => invoke('artifacts:assets', projectId),
    create: (projectId: string, size: ArtifactSize, at?: { x: number; y: number }, page?: string) =>
      invoke('artifacts:new', projectId, size, at, page),
    /** The board's pages: add, rename, set the site address, reorder, remove. */
    pages: (projectId: string, change: IpcChannelMap['artifacts:pages']['args'][1]) =>
      invoke('artifacts:pages', projectId, change),
    /** A component in a frame: set its variant or a property, or detach it. */
    instance: (
      projectId: string,
      frame: string,
      name: string,
      index: number,
      change: IpcChannelMap['artifacts:instance']['args'][4]
    ) => invoke('artifacts:instance', projectId, frame, name, index, change),
    /** Reads the site's components from the preview into a brief file for the AI. */
    readSiteComponents: (projectId: string) => invoke('artifacts:read-site-components', projectId),
    /** Where the board is looking (its centre), for placing the AI's new frames. */
    looking: (projectId: string, at: { x: number; y: number }, page?: string) =>
      ipcRenderer.send('artifacts:looking', projectId, at, page),
    brief: (projectId: string, ids: string[], ask: string, applyStyle?: boolean, as?: BuildAs) =>
      invoke('artifacts:brief', projectId, ids, ask, applyStyle, as),
    /** The style changes are on the site now: they become the new starting point. */
    styleApplied: (projectId: string) => invoke('artifacts:style-applied', projectId),
    componentsSynced: (projectId: string) => invoke('artifacts:components-synced', projectId),
    onChanged: (cb: (p: IpcEventMap['artifacts:changed']) => void) => on('artifacts:changed', cb),
    /** A frame the AI is writing: everything that has arrived so far. */
    onDraft: (cb: (p: IpcEventMap['artifacts:draft']) => void) => on('artifacts:draft', cb)
  },
  terminal: {
    list: (projectId: string) => invoke('terminal:list', projectId),
    create: (projectId: string) => invoke('terminal:create', projectId),
    output: (id: string) => invoke('terminal:output', id),
    write: (id: string, data: string) => invoke('terminal:write', id, data),
    resize: (id: string, cols: number, rows: number) => invoke('terminal:resize', id, cols, rows),
    close: (id: string) => invoke('terminal:close', id),
    onData: (cb: (p: IpcEventMap['terminal:data']) => void) => on('terminal:data', cb),
    onExit: (cb: (p: IpcEventMap['terminal:exit']) => void) => on('terminal:exit', cb),
    onSessions: (cb: (p: IpcEventMap['terminal:sessions']) => void) => on('terminal:sessions', cb),
    onSignIn: (cb: (p: IpcEventMap['terminal:sign-in']) => void) => on('terminal:sign-in', cb)
  },
  history: {
    list: (projectId: string) => invoke('history:list', projectId),
    files: (projectId: string, hash: string) => invoke('history:files', projectId, hash),
    diff: (projectId: string, hash: string, path: string) =>
      invoke('history:diff', projectId, hash, path),
    restore: (projectId: string, hash: string) => invoke('history:restore', projectId, hash),
    save: (projectId: string, title: string) => invoke('history:save', projectId, title),
    previewStart: (projectId: string, hash: string) =>
      invoke('history:preview-start', projectId, hash),
    previewStop: (projectId: string, hash: string) =>
      invoke('history:preview-stop', projectId, hash),
    onChanged: (cb: (p: IpcEventMap['history:changed']) => void) => on('history:changed', cb)
  },
  files: {
    tree: (projectId: string) => invoke('files:tree', projectId),
    read: (projectId: string, path: string) => invoke('files:read', projectId, path),
    openMedia: (projectId: string, path: string) => invoke('files:open-media', projectId, path),
    readMedia: (projectId: string, path: string) => invoke('files:read-media', projectId, path),
    onChanged: (cb: (p: IpcEventMap['files:changed']) => void) => on('files:changed', cb)
  },
  preview: {
    view: (state: PreviewViewState) => invoke('preview:view', state),
    snapshot: () => invoke('preview:snapshot'),
    tab: (
      action: 'new' | 'switch' | 'close' | 'back' | 'forward' | 'reload' | 'site',
      id: number
    ) => invoke('preview:tab', action, id),
    tabGo: (id: number, typed: string) => invoke('preview:tab-go', id, typed),
    tabOpen: (url: string, behind: boolean) => invoke('preview:tab-open', url, behind),
    tabs: () => invoke('preview:tabs'),
    onTabs: (cb: (p: IpcEventMap['preview:tabs']) => void) => on('preview:tabs', cb),
    pickBar: (state: { visible: boolean; text: string; count: number; dark: boolean }) =>
      invoke('preview:pick-bar', state),
    onPickBarAction: (cb: (p: IpcEventMap['preview:pick-bar-action']) => void) =>
      on('preview:pick-bar-action', cb),
    status: (projectId: string) => invoke('preview:status', projectId),
    openInBrowser: (projectId: string) => invoke('preview:open-in-browser', projectId),
    takeOver: (projectId: string) => invoke('preview:take-over', projectId),
    /** Starts the preview by hand (when "Start the preview automatically" is off). */
    start: (projectId: string) => invoke('preview:start', projectId),
    appWindow: (projectId: string, action: 'show' | 'restart') =>
      invoke('preview:app-window', projectId, action),
    pick: (projectId: string, frame: FrameRect, multi = false) =>
      invoke('preview:pick', projectId, frame, multi),
    cancelPick: (projectId: string) => invoke('preview:pick-cancel', projectId),
    clearPick: (projectId: string) => invoke('preview:pick-clear', projectId),
    finishPick: (projectId: string) => invoke('preview:pick-finish', projectId),
    pickCount: (projectId: string) => invoke('preview:pick-count', projectId),
    capture: (projectId: string, frame: FrameRect) => invoke('preview:capture', projectId, frame),
    page: (projectId: string) => invoke('preview:page', projectId),
    go: (projectId: string, path: string) => invoke('preview:go', projectId, path),
    /** A chat card's picture of a page (JPEG data URL): saved under `key` once taken. */
    shot: (projectId: string, path: string, key: string) =>
      invoke('preview:shot', projectId, path, key),
    onStatus: (cb: (p: IpcEventMap['preview:status']) => void) => on('preview:status', cb),
    onProcesses: (cb: (p: IpcEventMap['preview:processes']) => void) => on('preview:processes', cb),
    onControl: (cb: (p: IpcEventMap['preview:control']) => void) => on('preview:control', cb),
    onOutside: (cb: (p: IpcEventMap['preview:outside']) => void) => on('preview:outside', cb),
    onPageError: (cb: (p: IpcEventMap['preview:page-error']) => void) =>
      on('preview:page-error', cb),
    onLog: (cb: (p: IpcEventMap['preview:log']) => void) => on('preview:log', cb)
  }
}

export type ForgeAPI = typeof forge

contextBridge.exposeInMainWorld('forge', forge)
