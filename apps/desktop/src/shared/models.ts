// Domain types shared by main, preload and renderer. Types only: no runtime code.
import type { ConnectorSecret } from './connector-secrets'

export type AgentId = 'claude' | 'codex'

export type AgentStatus =
  | { id: AgentId; installed: false }
  | {
      id: AgentId
      installed: true
      path: string
      version: string | null
      /** null when the CLI gives no reliable answer (treat as unknown, not signed out) */
      loggedIn: boolean | null
      account: string | null
      plan: string | null
      /** Forge's own pinned copy rather than one installed on this computer (dev only). */
      managed?: boolean
      /** What it bills: the person's plan, an API key, or a cloud provider (Claude only). */
      billing?: 'plan' | 'api-key' | 'cloud'
      /** An API key was added in Forge (Claude: Keychain; Codex: Codex's own login). */
      apiKey?: boolean
    }

/** One entry in the model picker. Users pick a model; Forge routes it to the right CLI. */
export interface ModelOption {
  /** Value passed to the CLI (`claude --model`, Codex `model`). */
  id: string
  label: string
  family: 'claude' | 'gpt'
  agent: AgentId
  available: boolean
  /** Why it can't be used yet, in plain words. */
  note: string | null
}

export interface AppInfo {
  name: string
  version: string
  platform: NodeJS.Platform
}

export interface Project {
  id: string
  name: string
  path: string
  createdAt: string
  updatedAt: string
  /** Agent session per CLI, so chats continue across launches. */
  sessions: Partial<Record<AgentId, string>>
  /** Opened from GitHub and not set up yet: the AI works out how to start it. */
  needsSetup?: boolean
  /**
   * Fingerprint of what Forge last approved to run: .forge/start.json plus package.json's
   * scripts (see runFingerprint). A start file or script that came with a clone or a pull
   * doesn't match, so Forge won't run it unchecked. Older versions stored a hash of the
   * start file alone ('' for none); those are upgraded on first run.
   */
  approvedStart?: string
  /** 2 once approvedStart is a run fingerprint; older start-file hashes are upgraded once. */
  approvalVersion?: number
  /**
   * Files the AI changed in "Always ask" mode that run when the preview starts (scripts,
   * config files, .forge/). The preview waits until the person allows them.
   */
  pendingRun?: string[]
}

/** What the preview would run, shown on the card that asks the person to allow it. */
export interface RunApproval {
  /** Pass back unchanged to allow exactly what was shown. */
  fingerprint: string
  install: string | null
  start: string | null
  /** package.json scripts that run when installing and previewing. */
  scripts: Record<string, string>
  /** Files the AI changed that run when the preview starts. */
  files: string[]
}

export type SetupStep = 'files' | 'install' | 'preview'
export type StepState = 'pending' | 'running' | 'done' | 'failed'

export type PreviewStatus =
  | { state: 'stopped' }
  | { state: 'starting' }
  | {
      state: 'running'
      url: string
      /** Showing a server that was already running (not started by Forge); Forge can't see its output. */
      attached?: { port: number; pid: number }
    }
  | {
      state: 'failed'
      message: string
      /** The person can allow it on a card. */ approve?: boolean
    }

/** One thing the agent does, already worded for non-developers. */
export interface AgentStep {
  id: string
  label: string
  /** File path or command, shown on hover. */
  detail: string | null
  state: 'running' | 'done' | 'failed'
  /** Lines added and removed, for file changes. */
  added?: number
  removed?: number
  /** First lines of the new code, shown only when the user opens the step. */
  preview?: string | null
  /** What the command printed (tail), shown when the user opens the step. */
  output?: string | null
}

export interface TodoItem {
  text: string
  status: 'pending' | 'in_progress' | 'completed'
}

export interface AgentQuestion {
  id: string
  header: string
  question: string
  options: { label: string; description: string }[]
  multi: boolean
}

/** Something the AI needs from the person before it can carry on. */
export type AgentPrompt =
  | { kind: 'question'; id: string; questions: AgentQuestion[] }
  | { kind: 'permission'; id: string; title: string; detail: string | null }
  | { kind: 'plan'; id: string; plan: string }

export type PromptAnswer =
  /** Question id to chosen option labels, or typed text. */
  | { kind: 'question'; answers: Record<string, string[]> }
  | { kind: 'permission'; decision: 'allow' | 'always' | 'deny' }
  | { kind: 'plan'; approve: boolean; feedback?: string }

/** A slash command or skill the AI can run, for the composer's / menu. */
export interface SlashCommandInfo {
  name: string
  description: string
  source: 'forge' | 'project' | 'yours' | 'built-in'
}

export type Effort = 'low' | 'medium' | 'high'

/** What every agent CLI's output is turned into. The UI never knows which CLI ran. */
export type AgentEvent =
  | { type: 'session'; sessionId: string }
  | { type: 'text'; delta: string }
  | { type: 'step-start'; step: AgentStep }
  | { type: 'step-end'; id: string; ok: boolean }
  | { type: 'thinking'; delta: string }
  | { type: 'todos'; items: TodoItem[] }
  | { type: 'step-output'; id: string; text: string }
  | { type: 'prompt'; prompt: AgentPrompt }
  | { type: 'prompt-resolved'; id: string; answer: PromptAnswer | null }
  | { type: 'done'; ok: boolean; message: string | null }
  /** The AI has said nothing for a while (true), or spoke again (false). */
  | { type: 'quiet'; quiet: boolean }

export type AttachmentMime =
  'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif' | 'image/svg+xml' | 'application/pdf'

/** What the renderer sends with a message. Files travel as bytes; links as URLs. */
export type AttachmentInput =
  | { kind: 'file'; name: string; mime: AttachmentMime; data: Uint8Array }
  | { kind: 'link'; url: string }
  /** Screens from a Figma .fig file on this Mac (File > Save local copy). */
  | { kind: 'figma'; path: string; name: string; screens: { id: string; name: string }[] }
  /** An element picked on the live preview, with a screenshot of it. */
  | {
      kind: 'element'
      selector: string
      tag: string
      text: string
      html: string
      image: Uint8Array
      /** Picked in an Artifacts frame (its id) rather than on the live site. */
      frame?: string
      /** "Build this": the brief the AI follows (.forge/artifacts/briefs/…). */
      brief?: string
    }

/** A chat in a project. Each chat is its own agent session. */
export interface ChatSummary {
  id: string
  title: string
  createdAt: string
  updatedAt: string
}

export interface Chat extends ChatSummary {
  /** Agent session per CLI for this chat. */
  sessions: Partial<Record<AgentId, string>>
  /** Messages as the UI stores them. Main keeps them as opaque JSON. */
  messages: unknown[]
}

export interface FileNode {
  name: string
  /** Path relative to the project, with forward slashes. */
  path: string
  kind: 'file' | 'dir'
  children?: FileNode[]
}

/** One saved version of a project (a git commit). */
export interface Version {
  hash: string
  /** 1 is the first version. */
  number: number
  /** What the user asked for. */
  title: string
  /** The agent's plain-language summary of what changed, if any. */
  summary: string | null
  date: string
  current: boolean
}

export interface VersionFile {
  path: string
  /** Plain words, e.g. "the page layout". */
  label: string
  status: 'added' | 'changed' | 'removed'
  added: number
  removed: number
}

/** What the preview picker returns for the element the user clicked. */
export interface PickedElement {
  selector: string
  tag: string
  text: string
  html: string
  image: Uint8Array
  /** Picked in an Artifacts frame (its id) rather than on the live site. */
  frame?: string
  /** "Build this": the brief the AI follows (.forge/artifacts/briefs/…). */
  brief?: string
}

/** A secret or setting in the project's .env.local. */
export interface EnvVar {
  key: string
  value: string
}

/** A Claude Code skill stored in the project at .claude/skills/<slug>/SKILL.md. */
export interface Skill {
  slug: string
  name: string
  description: string
  body: string
}

export interface ProjectSettings {
  env: EnvVar[]
  skills: Skill[]
  /** Notes for the AI, from AGENTS.md (CLAUDE.md points to it). */
  notes: string
  permissions: PermissionLevel
}

/**
 * How much the AI asks before acting: ask before running code or going online,
 * let a safety check approve routine actions, or never ask (dangerous).
 */
export type PermissionLevel = 'ask' | 'auto' | 'skip'

/** One usage window of a plan, e.g. Claude's 5-hour limit. */
export interface UsageWindow {
  label: string
  /** 0 to 100. */
  usedPercent: number
  /** ISO time the window resets, if known. */
  resetsAt: string | null
}

export interface AgentUsage {
  agent: AgentId
  windows: UsageWindow[]
  /** True when the plan refuses new work until a reset. */
  blocked: boolean
  /** When work is possible again, if blocked. */
  blockedUntil: string | null
  /** When these numbers were read. */
  checkedAt: string
}

export type ToolId = 'git' | 'node'

/** A build tool Forge needs on this Mac. */
export interface ToolStatus {
  id: ToolId
  installed: boolean
  version: string | null
  /** Installed and new enough. */
  ok: boolean
  /** Plain-words problem, e.g. "Version 16 is too old". */
  note: string | null
}

export type Installable = ToolId | 'claude' | 'codex'

export interface SetupProgress {
  target: Installable | 'claude-login' | 'codex-login'
  state: 'running' | 'done' | 'failed' | 'waiting'
  /** 0 to 100 when known. */
  percent: number | null
  message: string
}

export interface GitHubAccount {
  login: string
  name: string | null
  avatarUrl: string
}

/** A GitHub repository Forge can use. */
export interface GitHubRepo {
  fullName: string
  name: string
  owner: string
  private: boolean
  url: string
  description: string | null
  updatedAt: string
}

/** Somewhere a new repository can be created: the person or an organization. */
export interface GitHubOwner {
  login: string
  kind: 'user' | 'org'
}

/** How a project stands against its GitHub copy. */
export type GitHubSync =
  | { connected: false }
  | {
      connected: true
      fullName: string
      url: string
      branch: string
      /** Versions here that GitHub doesn't have yet. */
      ahead: number
      /** Versions on GitHub that are not here yet. */
      behind: number
      autoBackup: boolean
      /** Where uploads go: straight to the branch, or through a review. */
      mode: UploadMode
      /** The person has picked where uploads go (or GitHub decided it). */
      modeChosen: boolean
      /** GitHub only accepts changes to the branch through a review. */
      requiresReview: boolean
      /** The open Forge review, and how many versions aren't in it yet. */
      review: (ReviewRequest & { pending: number }) | null
    }

export type UploadMode = 'direct' | 'review'

export type SyncResult =
  { ok: true; pushed: number; pulled: number } | { ok: false; conflict: true; files: string[] }

export interface ReviewRequest {
  number: number
  title: string
  url: string
  branch: string
  state: 'open' | 'merged' | 'closed'
  updatedAt: string
}

/** A screen in a Figma file, for picking what to build. */
export interface FigmaScreen {
  id: string
  name: string
  page: string
  width: number
  height: number
  /** What it looks like it is, for grouping the picker. */
  kind: 'website' | 'phone' | 'other' | 'component'
  /** Its first line of text, to tell unnamed frames ("Frame 258") apart. */
  hint: string | null
}

/** A service the AI can build with (database, files, sign-in, a store), per project. */
export interface ConnectorInfo {
  id: string
  name: string
  publisher: string
  tagline: string
  category: string
  description: string
  canBuild: string[]
  tryAsking: string[]
  features: { icon: string; title: string; text: string }[]
  /** "What Forge can do in your account", in plain words. */
  actions: { text: string; mode: 'always' | 'asks' }[]
  links: { label: string; url: string }[]
  /** SVG as a data URL. */
  icon: string
  /** An account-level key (kept in the Keychain), e.g. a Neon API key. */
  account: {
    label: string
    help: string
    url: string
    placeholder?: string
    /** Works without a key; a key only raises the service's limits. */
    optional?: boolean
    /** The same key is also the site's key with this name, unless a separate one is saved. */
    siteSecret?: string
  } | null
  /** Keys the site itself needs, written to the project's .env.local. */
  secrets: ConnectorSecret[]
  requires: string[]
  needsServer: boolean
  /** Signs in with "Connect with <name>" (the service's own OAuth) instead of, or as well as, a key. */
  oauth: boolean
  /** Who connected through that sign-in, when the service says. */
  oauthAccount: string | null
  /** The site key Forge makes itself after signing in (Resend: RESEND_API_KEY), if any. */
  siteKeySecret: string | null
  /** Connected through that sign-in (not a pasted key). */
  signedIn: boolean
  /** State for the open project. */
  added: boolean
  accountConnected: boolean
  /** Keys still needed before building with it (optional ones aren't counted). */
  secretsMissing: string[]
  /** Every key not saved yet, optional ones included. */
  secretsUnset: string[]
}

/** The Database tab: off (no Neon), empty (Neon added, no database yet) or ready. */
export type DbStatus = { state: 'off' | 'empty' | 'ready' }

export interface DbTable {
  schema: string
  name: string
  /** Shown name ("Signed-up users" for Neon Auth's users). */
  label: string
  rows: number
}

export interface DbRows {
  columns: { name: string; type: string; masked: boolean }[]
  rows: Record<string, string | null>[]
  total: number
  page: number
  pageSize: number
}

/**
 * Neon file storage for a project: off (no Neon), no-account / no-database (Neon isn't
 * connected or has no database yet), unavailable (the project's Neon region has no
 * storage), not-set-up, or ready with its buckets.
 */
/**
 * File storage for a site. `moved`: the site's DATABASE_URL now points at a different Neon
 * project or branch than the one Forge set up; nothing happens there until the person agrees.
 */
export type StorageStatus =
  | { state: 'off' | 'no-account' | 'no-database' | 'unavailable' | 'not-set-up' | 'moved' }
  | { state: 'ready'; buckets: StorageBucket[] }

export interface StorageBucket {
  name: string
  /** Anyone can read its files (product photos); otherwise only the site can. */
  public: boolean
}

/**
 * Sign-in for the site's visitors (Neon Auth): off (no Neon), no-account / no-database,
 * unavailable (the project's Neon region can't run it), not-set-up, or ready.
 */
export type AuthStatus = {
  state: 'off' | 'no-account' | 'no-database' | 'unavailable' | 'not-set-up' | 'moved' | 'ready'
}

/** Someone who signed up to the site. */
export interface AuthUser {
  id: string
  name: string
  email: string
  verified: boolean
  created: string
}

export interface StorageFile {
  key: string
  size: number
  modified: string
  image: boolean
}

export interface StorageList {
  files: StorageFile[]
  /** Pass back to load the next page; null when there are no more. */
  cursor: string | null
}

/** What the Code tab compares files with: the version before the latest AI reply, or the last saved version. */
export type ChangeBase = 'reply' | 'saved'

export interface FileChange {
  /** Relative to the project. */
  path: string
  status: 'added' | 'modified' | 'deleted'
}

export interface ProjectChanges {
  /** The commit compared with; null when there's nothing to compare (no git, no earlier version). */
  base: string | null
  files: FileChange[]
}

/** A project published on Forge hosting. */
export interface PublishedSite {
  /** The first part of the address (my-bakery). */
  name: string
  url: string
  publishedAt: string
  /** The saved version (git commit) that went live. */
  commit?: string | null
}

export interface HostingStatus {
  site: PublishedSite | null
  /** A name to start with, from the project's name. */
  suggested: string
  /** Publishing needs the GitHub sign-in (it identifies who owns a site). */
  githubConnected: boolean
  /** The site is live and the project has changed since it was published. */
  hasChanges: boolean
}

/** Traffic for a site on Forge hosting, one entry per day. */
export interface SiteAnalytics {
  days: number
  /** Server requests per day (Cloudflare Workers analytics). */
  series: { date: string; requests: number; errors: number; cpuMs: number }[]
  /**
   * Forge's visit counter; null for sites published before it existed. `visitors` are
   * unique people (anonymous ids that change daily), `visits` are page views.
   */
  visits: {
    /** Visitors in the last 5 minutes. */
    live?: VisitRow[]
    daily: VisitRow[]
    countries: VisitRow[]
    pages: VisitRow[]
    referrers: VisitRow[]
    devices: VisitRow[]
    /** Cities with their approximate location. */
    cities?: (VisitRow & { country: string; lat: number; lon: number })[]
  } | null
}

/** Forge's own updates (packaged app only). */
export type UpdateStatus =
  | { state: 'idle' }
  | { state: 'checking' }
  | { state: 'current'; version: string }
  | { state: 'downloading'; version: string; percent: number }
  | { state: 'ready'; version: string }
  /** A Linux .deb install: it can't update itself, so the person downloads it. */
  | { state: 'manual'; version: string; url: string }

/** A DNS record to add at the domain provider. */
export interface DnsRecord {
  type: 'TXT' | 'CNAME'
  name: string
  value: string
}

/** A customer domain (like www.bakery.com) connected to a published site. */
export interface SiteDomain {
  hostname: string
  /**
   * verify: waiting for the TXT record that proves it's theirs (nothing is connected
   * yet); dns: waiting for the CNAME; certificate: getting https; live; failed.
   */
  state: 'verify' | 'dns' | 'certificate' | 'live' | 'failed'
  message: string
  /** The CNAME to add at their domain provider. */
  record: DnsRecord & { type: 'CNAME' }
  /** Every record to add (the TXT proof while it's needed, then the CNAME). Older servers omit it. */
  records?: DnsRecord[]
  /** A root domain (bakery.com), which needs a provider that allows a CNAME there. */
  apex: boolean
}

export interface SiteDomains {
  /** False until Forge hosting has its customer-domain zone set up. */
  ready: boolean
  plan: 'free' | 'pro'
  max: number
  domains: SiteDomain[]
}

/** The person's Forge hosting plan (paid through Stripe). */
export interface HostingPlan {
  plan: 'free' | 'pro'
  /** Stripe's subscription status (active, past_due…); null on free. */
  status: string | null
  renewsAt: string | null
  cancelsAtPeriodEnd: boolean
  /** What each plan offers, with Pro's current price from Stripe. */
  plans: PlanOffer[]
  /** Sites and custom domains used against the plan (Pro: extra sites cost extraPrice cents a month). */
  sites?: { used: number; included: number; extraPrice: number }
  domains?: { used: number; included: number }
}

/** One priced item of a hosting bill (server requests or server time). */
export interface UsageLine {
  used: number
  included: number
  /** Above what the plan includes. */
  extra: number
  /** Cents per extra million; 0 on Free (never billed). */
  pricePerMillion: number
  cents: number
}

export interface UsageBill {
  requests: UsageLine
  cpuMs: UsageLine
  cents: number
}

/** What the person's sites used this month, what it costs, and their invoices. */
export interface BillingUsage {
  period: { start: string; end: string }
  plan: 'free' | 'pro'
  /** Server code limit per site on their plan. */
  limitBytes: number
  allowance: { requests: number; cpuMs: number }
  /** So far this month, and projected for the whole month at the same pace. */
  current: UsageBill
  estimate: UsageBill
  /** Server usage per day this month (sites with server code only). */
  daily: { date: string; requests: number; cpuMs: number }[]
  /** Sites paused this month, and why (free allowance, or the Pro spending limit). */
  paused: string[]
  pauseReason: 'free' | 'cap' | null
  /** Pro's monthly limit on extra charges, in cents; null = no limit. */
  cap: number | null
  /** This month's peak of live sites, those beyond Pro's included ones, and their cost. */
  extraSites?: { peak: number; billable: number; cents: number }
  sites: {
    name: string
    url: string
    /** Null for sites last published before sizes were recorded. */
    serverBytes: number | null
    requests: number
    errors: number
    cpuMs: number
  }[]
  invoices: {
    number: string | null
    date: string
    amount: number
    currency: string
    status: string
    url: string | null
  }[]
}

export interface PlanOffer {
  id: 'free' | 'pro'
  name: string
  /** Per month, in cents. */
  amount: number
  currency: string
  features: string[]
}

export interface VisitRow {
  key: string
  visits: number
  visitors?: number
}

/** Forge-wide settings (the Settings screen). The first four are defaults for new projects. */
export interface AppSettings {
  /** How much Forge does before asking, for new projects. */
  defaultPermissions: PermissionLevel
  /** "Upload automatically" to GitHub, for new projects. */
  autoBackup: boolean
  /** New GitHub copies start private. */
  newReposPrivate: boolean
  /** Text size in the Code tab. */
  codeFontSize: number
  /** Save a version after every AI reply. Off: the person saves from History. */
  saveVersions: boolean
  /** Start a project's preview as soon as it opens. Off: it waits for a Start button. */
  autoStartPreview: boolean
  /** Send one anonymous heartbeat a day (install id, version, OS, AI set up). */
  usageStats: boolean
}

/** One counted thing in the admin stats: a day, a version, a country… and how many. */
export interface CountRow {
  key: string
  count: number
}

/** Forge's own admin stats (Forge Cloud GET /v1/admin/stats): totals only. */
export interface AdminStats {
  days: number
  downloads: {
    forge: {
      installs: number
      updates: number
      daily: (CountRow & { kind: string })[] | null
      targets: (CountRow & { kind: string })[] | null
      versions: (CountRow & { kind: string })[] | null
      countries: (CountRow & { kind: string })[] | null
    } | null
    github: { total: number; files: { release: string; name: string; downloads: number }[] }
  }
  usage: {
    /** Distinct installs over the selected range, and fixed windows. */
    active: {
      range: number | null
      today: number | null
      week: number | null
      month: number | null
    }
    daily: CountRow[] | null
    newInstalls: CountRow[] | null
    versions: CountRow[] | null
    os: CountRow[] | null
    agents: CountRow[] | null
    countries: CountRow[] | null
    aiReadyPercent: number | null
    publishedPercent: number | null
  } | null
  /**
   * Networks that fetched the update feed (any version, including before 0.1.5): distinct
   * per day, so ranges are daily averages. Counts networks, not installs.
   */
  updateChecks: {
    today: number
    last7: number
    last30: number
    rangeAvg: number
    byPlatform: CountRow[]
    daily: CountRow[]
  } | null
  publishers: number | null
  /** Live sites, publishers by plan and connected domains (totals only). */
  hosting: {
    sites: number
    newSites: number
    publishers: number
    pro: number
    free: number
    domains: number
  } | null
  money: {
    proCustomers: number
    mrr: number
    revenueThisMonth: number
    revenueInRange: number
    currency: string
  } | null
}

/* ---------- Artifacts: sketches on a board, before anything is built ---------- */

export type ArtifactSize = 'desktop' | 'tablet' | 'phone' | 'section'
export type ArtifactNoteKind = 'animation' | 'rule' | 'comment'

/** A note pinned to a spot on a frame (x, y in the frame's own pixels). */
export interface ArtifactNote {
  id: string
  kind: ArtifactNoteKind
  x: number
  y: number
  text: string
}

/** One frame: a standalone page the AI wrote in .forge/artifacts/frames/<id>.html. */
export interface ArtifactFrame {
  id: string
  name: string
  size: ArtifactSize
  group: string
  /** Where it sits on the board, and how big it is (board pixels). */
  x: number
  y: number
  w: number
  h: number
  notes: ArtifactNote[]
  /** Sent to the AI to build into the site, and when it finished. */
  build: { state: 'building' | 'built'; at: string } | null
  /** Changes whenever the file does, so the board reloads it. */
  version: number
  /** The AI is writing it right now (shown live as it arrives). */
  drafting?: boolean
  /** The AI is changing it right now. */
  updating?: boolean
  /** Sized by hand: keeps its height instead of fitting its page. */
  fixed?: boolean
  /** The board page it's on. */
  page: string
}

export interface Artifacts {
  /** Where the frames are served (a local address only Forge uses). */
  base: string
  frames: ArtifactFrame[]
  /** The site's style for frames (.forge/artifacts/frames/style.css) exists. */
  style: boolean
  /** Changes when style.css does, so every frame reloads with the new look. */
  styleVersion: number
  /** The board's pages, in order, with how many frames each has. */
  pages: { id: string; name: string; route?: string; icon?: string; count: number }[]
  /** Style changes made on the board that aren't on the real site yet. */
  styleChanges: { name: string; before: string; after: string }[]
  /** Components added, changed or removed on the board that aren't on the real site yet. */
  componentChanges: {
    name: string
    title: string
    change: 'added' | 'changed' | 'removed'
    source?: string
  }[]
  /** Reusable pieces (<c-name> in frames), primitives first. */
  components: ArtifactComponent[]
  /** Changes when any component does, so frames redraw their instances. */
  componentsVersion: number
}

/** A component on the board (.forge/artifacts/components/<name>.html). */
export interface ArtifactComponent {
  name: string
  title: string
  kind: 'primitive' | 'composite'
  /** The project file it mirrors, if any. */
  source?: string
  variants: string[]
  props: string[]
  defaults: Record<string, string>
  /** Frames that use it. */
  usedIn: string[]
}

/** What the board can change about a frame. */
export interface ArtifactPatch {
  x?: number
  y?: number
  /** The frame's real height, measured on the board (frames below move down to make room). */
  h?: number
  /** A width the person dragged it to. */
  w?: number
  /** Sized by hand (keeps its height) or back to fitting its page. */
  fixed?: boolean
  /** Move it to another board page. */
  page?: string
  notes?: ArtifactNote[]
  build?: ArtifactFrame['build']
}
