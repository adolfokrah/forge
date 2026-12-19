// Forge hosting: published sites, analytics, domains, billing and admin stats.

/** A project published on Forge hosting. */
export interface PublishedSite {
  /** The first part of the address (my-bakery). */
  name: string
  url: string
  publishedAt: string
  /** The saved version (git commit) that went live. */
  commit?: string | null
  /** Right after publishing: the site is live but answers with an error (not saved). */
  problem?: string | null
  /** Fingerprints of the VITE_ values built into the page at that publish, by name. */
  pageEnv?: Record<string, string>
}

/* ---------- what the live site runs with ---------- */

/** Where a .env.local value stands against the live site. */
export type LiveEnvState =
  /** The live site has this exact value. */
  | 'live'
  /** The live site has an older value; publishing updates it. */
  | 'changed'
  /** Only on this computer so far. */
  | 'unpublished'
  /** Still on the live site, but gone from .env.local; publishing removes it. */
  | 'removed'
  /** A server secret on a site without server code: nothing reads it. */
  | 'unused'

export interface LiveEnvRow {
  key: string
  state: LiveEnvState
  /** VITE_ values are built into the page; the rest go to the server. */
  where: 'page' | 'server'
}

/** The project's secrets against what its live site runs with. */
export interface LiveEnv {
  /** False when the site was last published by an older Forge: publish again to know. */
  known: boolean
  publishedAt: string | null
  /** The site has server code. Without it, server secrets aren't used anywhere. */
  server: boolean
  rows: LiveEnvRow[]
  /** Plain settings from the site's own config that are live too. */
  vars: string[]
}

/* ---------- live logs ---------- */

/** One line of a live site's log. */
export interface SiteLogLine {
  text: string
  level: 'info' | 'error' | 'dim'
}

/** One kept log entry from Forge Cloud: a request the site handled, or a line it logged. */
export interface SiteLogEvent {
  /** Unix ms. */
  time: number
  kind: 'request' | 'log'
  /** log, error, warn… for a log line; for a request, the invocation outcome (ok, exception…). */
  level: string
  message: string
  requestId?: string
  method?: string
  path?: string
  status?: number
}

/** A page of the site's kept log, as lines, oldest first. */
export interface SiteLogHistory {
  lines: SiteLogLine[]
  from: number
  to: number
  /** Older entries exist before `oldest`. */
  more: boolean
  oldest: number | null
}

/** The live log connection for a project. */
export type TailState =
  { state: 'off' } | { state: 'connecting' } | { state: 'on' } | { state: 'error'; message: string }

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
  /** The bare domain it counts as (www.bakery.com counts as bakery.com). Older servers omit it. */
  unit?: string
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
