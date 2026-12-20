// Single source of truth for IPC channels. Types only: no runtime code.
import type {
  BuildAs,
  ProjectKind,
  ProjectApps,
  MotionRuntimeStatus,
  MotionVideo,
  MotionExport,
  ExportQuality,
  AppSettings,
  ArtifactPatch,
  ArtifactSize,
  Artifacts,
  AgentEvent,
  AgentId,
  HarnessInfo,
  AgentStatus,
  AgentUsage,
  AppInfo,
  AttachmentInput,
  Chat,
  ChatPrefs,
  ChatSummary,
  ConnectorInfo,
  CustomMcp,
  CustomMcpInput,
  DbRows,
  ChangeBase,
  DbStatus,
  ProjectChanges,
  StorageList,
  StorageStatus,
  AuthStatus,
  AuthUser,
  DbTable,
  Effort,
  EnvVar,
  FigmaScreen,
  FileNode,
  GitHubAccount,
  GitHubOwner,
  GitHubRepo,
  GitHubSync,
  BillingUsage,
  HostingPlan,
  AdminStats,
  UpdateStatus,
  SiteDomain,
  SiteDomains,
  HostingStatus,
  LiveEnv,
  SiteLogHistory,
  SiteLogLine,
  TailState,
  Installable,
  ModelOption,
  PermissionLevel,
  PickedElement,
  PreviewStatus,
  RunApproval,
  Project,
  ProjectSettings,
  PromptAnswer,
  PublishedSite,
  SetupProgress,
  TerminalSession,
  SiteAnalytics,
  Skill,
  SlashCommandInfo,
  ToolStatus,
  UploadMode,
  Version,
  VersionFile,
  VoiceModelId,
  VoiceProgress,
  VoiceStatus
} from './models'

/** Errors cross the IPC boundary as plain data: Electron only keeps `message` on real Errors. */
export type IpcError = { message: string; code: string }

export type IpcResult<T> = { success: true; data: T } | { success: false; error: IpcError }

/** Where the preview iframe sits in the window, in CSS pixels. */
/** One tab of the preview's browser (tab 1 is the person's site). */
export interface PreviewTab {
  id: number
  /** The person's own site (never closes). */
  site: boolean
  title: string
  url: string
  loading: boolean
  /** The page has one before it / after it to go to (Back and Forward are on only then). */
  canGoBack: boolean
  canGoForward: boolean
}

/** What the renderer tells main about the preview's browser view. */
export interface PreviewViewState {
  url: string | null
  bounds: FrameRect | null
  visible: boolean
  /** Goes up on Reload: the view goes back to the site's home page. */
  reload: number
  /** The project it belongs to: switching projects closes the last one's tabs. */
  scope: string
}

export interface FrameRect {
  x: number
  y: number
  width: number
  height: number
}

/** Which part of the project a message comes from: the site, the Artifacts board or Motion. */
export type ChatTarget = 'site' | 'artifacts' | 'motion'

/** How a message runs, beyond its text: effort, plan first, and where it was sent from. */
export type MessageOptions = Pick<
  SendMessageArgs,
  'effort' | 'planFirst' | 'target' | 'motionVideo'
>

export interface SendMessageArgs {
  projectId: string
  chatId: string
  text: string
  modelId: string
  attachments: AttachmentInput[]
  /** How hard the AI thinks: quick, balanced or thorough. */
  effort?: Effort
  /** Make a plan and wait for approval before changing anything. */
  planFirst?: boolean
  /** Artifacts: the AI only sketches frames on the board; the site isn't changed. Motion: videos. */
  target?: ChatTarget
  /** Motion: the video open in the editor (its folder name), when there is one. */
  motionVideo?: string
  /** The tab on screen as it was sent (null: the pane is closed or shows another tab). */
  inView?: ChatTarget | null
}

/** Request/response channels (renderer invokes, main handles). */
export type IpcChannelMap = {
  'app:get-info': { args: []; return: IpcResult<AppInfo> }
  'app:titlebar-theme': { args: [theme: 'dark' | 'light']; return: IpcResult<null> }
  /** The chat on screen (null: none), so a finished chat only notifies when it isn't. */
  'app:chat-on-screen': { args: [chatId: string | null]; return: IpcResult<null> }
  'update:status': { args: []; return: IpcResult<UpdateStatus> }
  /** Opens a link in Forge's browser (false: no preview to hold it) or the person's own. */
  'app:open-link-in': {
    args: [url: string, where: 'forge' | 'external']
    return: IpcResult<boolean>
  }
  'update:check': { args: []; return: IpcResult<boolean> }
  'update:install': { args: []; return: IpcResult<null> }
  'agents:detect': { args: []; return: IpcResult<AgentStatus[]> }
  /** Every harness's wording and tile, for the screens. */
  'agents:harnesses': { args: []; return: IpcResult<HarnessInfo[]> }
  'models:list': { args: []; return: IpcResult<ModelOption[]> }
  'usage:get': { args: []; return: IpcResult<AgentUsage[]> }
  'setup:tools': { args: []; return: IpcResult<ToolStatus[]> }
  'setup:install': { args: [target: Installable]; return: IpcResult<null> }
  'setup:sign-in': { args: [agent: AgentId]; return: IpcResult<null> }
  'setup:sign-out': { args: [agent: AgentId]; return: IpcResult<null> }
  'setup:sign-in-terminal': {
    args: [agent: AgentId]
    return: IpcResult<{ opened: boolean; command: string }>
  }
  /** Connects a model provider in an AI that reaches many (OpenCode), in its own sign-in. */
  'setup:connect-provider': {
    args: [agent: AgentId, provider: string]
    return: IpcResult<{ opened: boolean; command: string }>
  }
  'setup:api-key': {
    args: [agent: AgentId, key: string | null]
    return: IpcResult<null>
  }
  'projects:list': { args: []; return: IpcResult<Project[]> }
  'projects:create': { args: [prompt: string, kind?: ProjectKind]; return: IpcResult<Project> }
  'projects:open-folder': { args: []; return: IpcResult<Project | null> }
  'projects:pick-folder': {
    args: []
    return: IpcResult<{ path: string; name: string } | null>
  }
  'projects:add-folder': { args: [path: string]; return: IpcResult<Project> }
  'projects:rename': { args: [id: string, name: string]; return: IpcResult<Project> }
  'projects:reveal': { args: [id: string]; return: IpcResult<null> }
  'projects:can-trash': { args: [id: string]; return: IpcResult<boolean> }
  /** The project's favicon as a data: URL, or null when it has none. */
  'projects:favicon': { args: [id: string]; return: IpcResult<string | null> }
  'projects:remove': { args: [id: string]; return: IpcResult<null> }
  'projects:trash': { args: [id: string]; return: IpcResult<null> }
  /** What starting the preview would run, when the person has to allow it first. */
  'projects:run-approval': { args: [id: string]; return: IpcResult<RunApproval | null> }
  /** Allows exactly what run-approval showed (its fingerprint), then starts the preview. */
  'projects:approve-run': { args: [id: string, fingerprint: string]; return: IpcResult<null> }
  'preview:status': { args: [projectId: string]; return: IpcResult<PreviewStatus> }
  /** Pick one element, or several (Shift-click, or every click when `multi`). Empty if cancelled. */
  'preview:pick': {
    args: [projectId: string, frame: FrameRect, multi: boolean]
    return: IpcResult<PickedElement[]>
  }
  'preview:pick-cancel': { args: [projectId: string]; return: IpcResult<null> }
  'preview:pick-clear': { args: [projectId: string]; return: IpcResult<null> }
  'preview:pick-finish': { args: [projectId: string]; return: IpcResult<null> }
  'preview:pick-count': { args: [projectId: string]; return: IpcResult<number> }
  'preview:capture': { args: [projectId: string, frame: FrameRect]; return: IpcResult<Uint8Array> }
  'preview:page': {
    args: [projectId: string]
    return: IpcResult<{ path: string; title: string; pages: string[] } | null>
  }
  'preview:go': { args: [projectId: string, path: string]; return: IpcResult<null> }
  /** The preview's browser view: which site, where it goes, whether it shows (Reload: home). */
  'preview:view': { args: [state: PreviewViewState]; return: IpcResult<null> }
  /** The preview's current browser tabs, for a renderer that has just mounted. */
  'preview:tabs': { args: []; return: IpcResult<{ tabs: PreviewTab[]; active: number }> }
  /** Select's bar floating over the preview: shown while Select runs, with its count. */
  'preview:pick-bar': {
    args: [state: { visible: boolean; text: string; count: number; dark: boolean }]
    return: IpcResult<null>
  }
  /** The person switched, closed or moved back/forward/reload in a preview tab. */
  'preview:tab': {
    args: [action: 'new' | 'switch' | 'close' | 'back' | 'forward' | 'reload' | 'site', id: number]
    return: IpcResult<null>
  }
  /** An address typed in a tab's address field. */
  'preview:tab-go': { args: [id: number, typed: string]; return: IpcResult<null> }
  /** Opens one of Forge's own local pages in a tab (shown, or behind the one showing). */
  'preview:tab-open': { args: [url: string, behind: boolean]; return: IpcResult<number | null> }
  /** A still picture of the preview (PNG data URL), shown while something covers it. */
  'preview:snapshot': { args: []; return: IpcResult<string | null> }
  'preview:shot': {
    args: [projectId: string, path: string, key: string]
    return: IpcResult<string>
  }
  'preview:open-in-browser': { args: [projectId: string]; return: IpcResult<null> }
  'preview:take-over': { args: [projectId: string]; return: IpcResult<null> }
  'preview:start': { args: [projectId: string]; return: IpcResult<null> }
  /** A desktop app's own window: brought to the front, or the app restarted. */
  'preview:app-window': {
    args: [projectId: string, action: 'show' | 'restart']
    return: IpcResult<null>
  }
  'agent:send': { args: [SendMessageArgs]; return: IpcResult<null> }
  'agent:cancel': { args: [projectId: string, chatId?: string]; return: IpcResult<null> }
  'hosting:status': { args: [projectId: string]; return: IpcResult<HostingStatus> }
  'hosting:check': {
    args: [name: string]
    return: IpcResult<{ available: boolean; mine: boolean; reason: string | null; url: string }>
  }
  'hosting:publish': { args: [projectId: string, name: string]; return: IpcResult<PublishedSite> }
  'hosting:unpublish': { args: [projectId: string]; return: IpcResult<null> }
  'hosting:analytics': { args: [projectId: string, days: number]; return: IpcResult<SiteAnalytics> }
  'hosting:open': { args: [projectId: string]; return: IpcResult<null> }
  'hosting:plan': { args: [fresh: boolean]; return: IpcResult<HostingPlan> }
  'admin:is-admin': { args: []; return: IpcResult<boolean> }
  'admin:stats': { args: [days: number]; return: IpcResult<AdminStats> }
  'hosting:billing': { args: [kind: 'upgrade' | 'manage']; return: IpcResult<null> }
  'hosting:usage': { args: []; return: IpcResult<BillingUsage> }
  'hosting:cap': { args: [cents: number | null]; return: IpcResult<null> }
  'hosting:invoice': { args: [url: string]; return: IpcResult<null> }
  'hosting:domains': { args: [projectId: string]; return: IpcResult<SiteDomains> }
  'hosting:domain-add': {
    args: [projectId: string, hostname: string]
    return: IpcResult<SiteDomain>
  }
  'hosting:domain-check': {
    args: [projectId: string, hostname: string]
    return: IpcResult<SiteDomain>
  }
  'hosting:domain-remove': { args: [projectId: string, hostname: string]; return: IpcResult<null> }
  'hosting:env': { args: [projectId: string]; return: IpcResult<LiveEnv> }
  'hosting:logs': {
    args: [projectId: string, range: { from: number; to: number }]
    return: IpcResult<SiteLogHistory>
  }
  'hosting:tail-start': { args: [projectId: string]; return: IpcResult<null> }
  'hosting:tail-stop': { args: [projectId: string]; return: IpcResult<null> }
  'db:status': { args: [projectId: string]; return: IpcResult<DbStatus> }
  'db:tables': { args: [projectId: string]; return: IpcResult<DbTable[]> }
  'db:rows': {
    args: [projectId: string, schema: string, table: string, opts: { page: number; search: string }]
    return: IpcResult<DbRows>
  }
  'storage:status': { args: [projectId: string]; return: IpcResult<StorageStatus> }
  'storage:setup': { args: [projectId: string]; return: IpcResult<StorageStatus> }
  'storage:use-current-project': { args: [projectId: string]; return: IpcResult<StorageStatus> }
  'storage:list': {
    args: [projectId: string, bucket: string, opts: { cursor: string | null; search: string }]
    return: IpcResult<StorageList>
  }
  'storage:thumbnail': {
    args: [projectId: string, bucket: string, key: string]
    return: IpcResult<string | null>
  }
  'storage:upload': {
    args: [
      projectId: string,
      bucket: string,
      file: { name: string; type: string; data: Uint8Array }
    ]
    return: IpcResult<null>
  }
  'storage:download': {
    args: [projectId: string, bucket: string, key: string]
    return: IpcResult<boolean>
  }
  'storage:delete': {
    args: [projectId: string, bucket: string, key: string]
    return: IpcResult<null>
  }
  'accounts:status': { args: [projectId: string]; return: IpcResult<AuthStatus> }
  'accounts:setup': { args: [projectId: string]; return: IpcResult<AuthStatus> }
  'accounts:list': { args: [projectId: string, search: string]; return: IpcResult<AuthUser[]> }
  'accounts:delete': { args: [projectId: string, userId: string]; return: IpcResult<null> }
  'connectors:list': { args: [projectId: string]; return: IpcResult<ConnectorInfo[]> }
  'connectors:add': { args: [projectId: string, id: string]; return: IpcResult<ConnectorInfo[]> }
  'connectors:remove': { args: [projectId: string, id: string]; return: IpcResult<ConnectorInfo[]> }
  'connectors:set-account': { args: [id: string, token: string | null]; return: IpcResult<null> }
  'connectors:oauth-connect': { args: [id: string]; return: IpcResult<{ account: string | null }> }
  'connectors:oauth-disconnect': { args: [id: string]; return: IpcResult<null> }
  'connectors:set-secrets': {
    args: [projectId: string, id: string, values: Record<string, string>]
    return: IpcResult<ConnectorInfo[]>
  }
  'connectors:make-site-key': {
    args: [projectId: string, id: string]
    return: IpcResult<ConnectorInfo[]>
  }
  'connectors:open-link': { args: [id: string, url: string]; return: IpcResult<null> }
  'custom-mcp:list': { args: [projectId: string]; return: IpcResult<CustomMcp[]> }
  'custom-mcp:add': {
    args: [projectId: string, input: CustomMcpInput]
    return: IpcResult<CustomMcp[]>
  }
  'custom-mcp:sign-in': { args: [projectId: string, id: string]; return: IpcResult<CustomMcp[]> }
  'custom-mcp:remove': { args: [projectId: string, id: string]; return: IpcResult<CustomMcp[]> }
  'figma:choose': { args: []; return: IpcResult<string | null> }
  'figma:screens': {
    args: [path: string]
    return: IpcResult<{ name: string; screens: FigmaScreen[] }>
  }
  'figma:thumbnail': { args: [path: string, id: string]; return: IpcResult<string> }
  'agent:respond': {
    args: [projectId: string, promptId: string, answer: PromptAnswer]
    return: IpcResult<null>
  }
  'agent:commands': {
    args: [projectId: string, modelId: string]
    return: IpcResult<SlashCommandInfo[]>
  }
  'chats:list': { args: [projectId: string]; return: IpcResult<ChatSummary[]> }
  'chats:create': { args: [projectId: string, prefs?: ChatPrefs]; return: IpcResult<Chat> }
  'chats:set-prefs': {
    args: [projectId: string, chatId: string, prefs: ChatPrefs]
    return: IpcResult<ChatPrefs>
  }
  'chats:get': { args: [projectId: string, chatId: string]; return: IpcResult<Chat> }
  'chats:save-messages': {
    args: [projectId: string, chatId: string, messages: unknown[]]
    return: IpcResult<ChatSummary>
  }
  'chats:delete': { args: [projectId: string, chatId: string]; return: IpcResult<null> }
  /** A mobile app's Expo Go address and QR code (while its dev server runs). */
  /** A mobile app's page with its QR code: a local address to open in a browser tab. */
  'mobile:page': { args: [projectId: string]; return: IpcResult<string> }
  /** Whether the project runs a website, a mobile app, or both. */
  'mobile:apps': { args: [projectId: string]; return: IpcResult<ProjectApps> }
  'voice:mic-access': { args: []; return: IpcResult<boolean> }
  'voice:status': { args: []; return: IpcResult<VoiceStatus> }
  'voice:install': { args: [id: VoiceModelId]; return: IpcResult<null> }
  'voice:remove': { args: [id: VoiceModelId]; return: IpcResult<null> }
  'voice:transcribe': { args: [pcm: Float32Array]; return: IpcResult<string> }
  'motion:status': { args: []; return: IpcResult<MotionRuntimeStatus> }
  'motion:install': { args: []; return: IpcResult<null> }
  'motion:videos': { args: [projectId: string]; return: IpcResult<MotionVideo[]> }
  'motion:create': { args: [projectId: string, name: string]; return: IpcResult<string> }
  'motion:rename': { args: [projectId: string, id: string, name: string]; return: IpcResult<null> }
  'motion:delete': { args: [projectId: string, id: string]; return: IpcResult<null> }
  /** Starts the editor for a video; returns its address (127.0.0.1 only). */
  'motion:open-editor': {
    args: [projectId: string, id: string, theme: 'light' | 'dark']
    return: IpcResult<string>
  }
  'motion:close-editor': { args: [projectId: string]; return: IpcResult<null> }
  /** A still of a video for its chat card, as a data URL (null when it can't be made). */
  'motion:poster': { args: [projectId: string, id: string]; return: IpcResult<string | null> }
  /** Renders a video to MP4 in its renders folder; returns the file's path in the project. */
  'motion:export': {
    args: [projectId: string, id: string, quality: ExportQuality]
    return: IpcResult<string>
  }
  /** Shows a video's folder, or one of its renders, in Finder or Explorer. */
  'motion:reveal': { args: [projectId: string, id: string, file?: string]; return: IpcResult<null> }
  'artifacts:list': { args: [projectId: string]; return: IpcResult<Artifacts> }
  'artifacts:capture': { args: [rect: FrameRect]; return: IpcResult<Uint8Array> }
  'artifacts:update': {
    args: [projectId: string, id: string, patch: ArtifactPatch]
    return: IpcResult<null>
  }
  'artifacts:move': {
    args: [projectId: string, ids: string[], page: string, at?: { x: number; y: number }]
    return: IpcResult<null>
  }
  'artifacts:tidy': {
    args: [projectId: string, page: string]
    return: IpcResult<Record<string, { x: number; y: number }>>
  }
  'artifacts:arrange': {
    args: [projectId: string, positions: Record<string, { x: number; y: number }>]
    return: IpcResult<Record<string, { x: number; y: number }>>
  }
  'artifacts:delete': { args: [projectId: string, id: string]; return: IpcResult<null> }
  'artifacts:restore': { args: [projectId: string, id: string]; return: IpcResult<null> }
  'artifacts:duplicate': { args: [projectId: string, id: string]; return: IpcResult<string> }
  'artifacts:versions': {
    args: [projectId: string, id: string]
    /** Newest first, and the one the frame shows now (null: none of them). */
    return: IpcResult<{ versions: { at: number }[]; current: number | null }>
  }
  'artifacts:restore-version': {
    args: [projectId: string, id: string, at: number]
    return: IpcResult<null>
  }
  'artifacts:style-vars': {
    args: [projectId: string]
    return: IpcResult<
      { name: string; value: string; note: string; kind: 'colour' | 'font' | 'size' }[]
    >
  }
  'artifacts:set-style-var': {
    args: [projectId: string, name: string, value: string]
    return: IpcResult<null>
  }
  'artifacts:assets': {
    args: [projectId: string]
    return: IpcResult<{ path: string; url: string; frames: boolean }[]>
  }
  'artifacts:new': {
    args: [projectId: string, size: ArtifactSize, at?: { x: number; y: number }, page?: string]
    return: IpcResult<string>
  }
  'artifacts:brief': {
    args: [projectId: string, ids: string[], ask: string, applyStyle?: boolean, as?: BuildAs]
    return: IpcResult<string>
  }
  'artifacts:style-applied': { args: [projectId: string]; return: IpcResult<null> }
  'artifacts:components-synced': { args: [projectId: string]; return: IpcResult<null> }
  'artifacts:pages': {
    args: [
      projectId: string,
      change:
        | { op: 'add'; name: string }
        | { op: 'rename'; id: string; name: string }
        | { op: 'route'; id: string; route: string }
        | { op: 'icon'; id: string; icon: string }
        | { op: 'order'; ids: string[] }
        | { op: 'remove'; id: string }
    ]
    return: IpcResult<{ id?: string; removed?: string[] }>
  }
  'artifacts:instance': {
    args: [
      projectId: string,
      frame: string,
      name: string,
      index: number,
      change: { op: 'set'; attr: string; value: string | null } | { op: 'detach'; html: string }
    ]
    return: IpcResult<null>
  }
  'artifacts:read-site-components': {
    args: [projectId: string]
    return: IpcResult<{ file: string; page: string; kinds: string[] } | null>
  }
  'history:list': { args: [projectId: string]; return: IpcResult<Version[]> }
  'changes:list': { args: [projectId: string, base: ChangeBase]; return: IpcResult<ProjectChanges> }
  'changes:base-file': {
    args: [projectId: string, base: string, path: string]
    return: IpcResult<string | null>
  }
  'history:files': { args: [projectId: string, hash: string]; return: IpcResult<VersionFile[]> }
  'history:diff': {
    args: [projectId: string, hash: string, path: string]
    return: IpcResult<string>
  }
  'history:preview-start': {
    args: [projectId: string, hash: string]
    return: IpcResult<{ key: string; status: PreviewStatus }>
  }
  'history:preview-stop': { args: [projectId: string, hash: string]; return: IpcResult<null> }
  'history:restore': { args: [projectId: string, hash: string]; return: IpcResult<Version> }
  'history:save': { args: [projectId: string, title: string]; return: IpcResult<boolean> }
  'settings:get': { args: [projectId: string]; return: IpcResult<ProjectSettings> }
  'settings:set-env': { args: [projectId: string, vars: EnvVar[]]; return: IpcResult<EnvVar[]> }
  'settings:save-skill': { args: [projectId: string, skill: Skill]; return: IpcResult<Skill[]> }
  'settings:delete-skill': { args: [projectId: string, slug: string]; return: IpcResult<Skill[]> }
  'settings:set-notes': { args: [projectId: string, notes: string]; return: IpcResult<null> }
  'settings:set-permissions': {
    args: [projectId: string, level: PermissionLevel]
    return: IpcResult<null>
  }
  'app-settings:get': { args: []; return: IpcResult<AppSettings> }
  'app-settings:set': { args: [patch: Partial<AppSettings>]; return: IpcResult<AppSettings> }
  'app:projects-folder': { args: []; return: IpcResult<string> }
  'app:reveal-projects-folder': { args: []; return: IpcResult<null> }
  'github:account': { args: []; return: IpcResult<GitHubAccount | null> }
  'github:sign-in': {
    args: []
    return: IpcResult<{ userCode: string; verificationUri: string; expiresAt: string }>
  }
  'github:sign-in-cancel': { args: []; return: IpcResult<null> }
  'github:sign-out': { args: []; return: IpcResult<null> }
  'github:open-install': { args: []; return: IpcResult<null> }
  'github:repos': { args: []; return: IpcResult<GitHubRepo[]> }
  'github:owners': { args: []; return: IpcResult<GitHubOwner[]> }
  'github:status': { args: [projectId: string]; return: IpcResult<GitHubSync> }
  'github:publish': {
    args: [projectId: string, opts: { owner: string; name: string; private: boolean }]
    return: IpcResult<GitHubSync>
  }
  'github:set-mode': { args: [projectId: string, mode: UploadMode]; return: IpcResult<null> }
  'github:set-auto': { args: [projectId: string, on: boolean]; return: IpcResult<null> }
  'github:clone': { args: [fullName: string]; return: IpcResult<Project> }
  'github:open-url': { args: [url: string]; return: IpcResult<null> }
  'files:tree': { args: [projectId: string]; return: IpcResult<FileNode[]> }
  'files:read': { args: [projectId: string, path: string]; return: IpcResult<string> }
  /** Opens an image or video in the project in the computer's own viewer. */
  'files:open-media': { args: [projectId: string, path: string]; return: IpcResult<null> }
  /** A media file's bytes (sounds, for their waveform). */
  'files:read-media': { args: [projectId: string, path: string]; return: IpcResult<Uint8Array> }
  /** The project's terminals (its Terminal tab). */
  'terminal:list': { args: [projectId: string]; return: IpcResult<TerminalSession[]> }
  'terminal:create': { args: [projectId: string]; return: IpcResult<TerminalSession> }
  /** What a terminal has shown so far, to draw it again. */
  'terminal:output': { args: [id: string]; return: IpcResult<string> }
  'terminal:write': { args: [id: string, data: string]; return: IpcResult<null> }
  'terminal:resize': { args: [id: string, cols: number, rows: number]; return: IpcResult<null> }
  'terminal:close': { args: [id: string]; return: IpcResult<null> }
}

/** Push channels (main sends, renderer listens). */
export type IpcEventMap = {
  /** A voice model's download moved on, finished or failed. */
  'voice:progress': VoiceProgress
  'projects:changed': null
  'hosting:progress': { projectId: string; step: string }
  /** The AI published, unpublished or changed a domain: the Publish panel looks again. */
  'hosting:changed': { projectId: string }
  /** A line from the live site's log (while its tail is on). */
  'hosting:site-log': { projectId: string; line: SiteLogLine }
  'hosting:tail': { projectId: string; status: TailState }
  'preview:status': { projectId: string; status: PreviewStatus }
  /** One of the project's other processes (the mobile app, a worker) started or stopped. */
  'preview:processes': { projectId: string }
  /** A line for one of the project's Logs tabs (`stream` names the tab; new names add tabs). */
  'preview:log': { projectId: string; line: string; stream?: string }
  'update:status': UpdateStatus
  /** A web link was clicked in Forge: ask where to open it. */
  'app:open-link': { url: string }
  /** A notification was clicked: show this chat. */
  'app:open-chat': { projectId: string; chatId: string }
  /** The preview left the site for another website (a checkout), or came back (null). */
  'preview:outside': { url: string | null }
  /** The site loaded but shows an error (null once it's fine again). */
  'preview:page-error': { message: string | null }
  /** The preview's tabs changed (opened, closed, switched, a title or address). */
  'preview:tabs': { tabs: PreviewTab[]; active: number }
  /** A button on Select's floating bar was pressed. */
  'preview:pick-bar-action': { action: 'draw' | 'clear' | 'cancel' | 'finish' }
  /** The AI driving the preview: show it, switch phone/desktop, or mark it busy. */
  'preview:control':
    | { projectId: string; action: 'show' }
    | { projectId: string; action: 'device'; device: 'desktop' | 'mobile' }
    | { projectId: string; action: 'busy'; busy: boolean }
  'agent:event': { projectId: string; chatId: string; event: AgentEvent }
  'files:changed': { projectId: string; paths: string[] }
  'history:changed': { projectId: string }
  'artifacts:changed': { projectId: string }
  'motion:runtime': MotionRuntimeStatus
  'motion:videos-changed': { projectId: string }
  'motion:export': { projectId: string; export: MotionExport }
  'artifacts:draft': { projectId: string; id: string; html: string }
  'usage:changed': { agent: AgentId; usage: AgentUsage | null }
  'setup:progress': SetupProgress
  'github:changed': { account: GitHubAccount | null }
  'github:sign-in-failed': { message: string }
  'github:project-changed': { projectId: string }
  /** Output from one of Forge's terminals. */
  'terminal:data': { id: string; data: string }
  'terminal:exit': { id: string; code: number }
  /** A project's terminals changed (one opened, closed or ended). */
  'terminal:sessions': { projectId: string }
  /** An AI's sign-in started in Forge's own terminal: show it. */
  'terminal:sign-in': { session: TerminalSession }
}

export type IpcChannel = keyof IpcChannelMap
export type IpcEvent = keyof IpcEventMap
