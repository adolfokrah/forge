// The real connector manifests and icons, shaped like the Connectors tab's data, so the
// Connectors clip can show the tab's own rows and detail pages.
import type { ConnectorInfo } from '@shared/models'
import neon from '@connectors/neon/connector.json'
import notion from '@connectors/notion/connector.json'
import paystack from '@connectors/paystack/connector.json'
import posthog from '@connectors/posthog/connector.json'
import resend from '@connectors/resend/connector.json'
import sentry from '@connectors/sentry/connector.json'
import smtp from '@connectors/smtp/connector.json'
import stripe from '@connectors/stripe/connector.json'
import neonIcon from '@connectors/neon/icon.svg?url'
import notionIcon from '@connectors/notion/icon.svg?url'
import paystackIcon from '@connectors/paystack/icon.svg?url'
import posthogIcon from '@connectors/posthog/icon.svg?url'
import resendIcon from '@connectors/resend/icon.svg?url'
import sentryIcon from '@connectors/sentry/icon.svg?url'
import smtpIcon from '@connectors/smtp/icon.svg?url'
import stripeIcon from '@connectors/stripe/icon.svg?url'

/** The parts of a connector.json the clip reads. */
interface Manifest {
  id: string
  name: string
  publisher: string
  tagline: string
  category: string
  description: string
  canBuild?: string[]
  tryAsking?: string[]
  features?: { icon: string; title: string; text: string }[]
  actions?: { text: string; mode: string }[]
  links?: { label: string; url: string }[]
  oauth?: boolean
  needsServer?: boolean
}

/** How far the clip has set a connector up. */
export interface DemoState {
  added: boolean
  connected: boolean
  account: string | null
}

const NOT_ADDED: DemoState = { added: false, connected: false, account: null }

/** A manifest as the Connectors tab's data, in the state the clip has reached. */
export function toInfo(m: Manifest, icon: string, s: DemoState = NOT_ADDED): ConnectorInfo {
  return {
    id: m.id,
    name: m.name,
    publisher: m.publisher,
    tagline: m.tagline,
    category: m.category,
    description: m.description,
    canBuild: m.canBuild ?? [],
    tryAsking: m.tryAsking ?? [],
    features: m.features ?? [],
    actions: (m.actions ?? []).map((a) => ({
      text: a.text,
      mode: a.mode === 'always' ? 'always' : 'asks'
    })),
    links: m.links ?? [],
    icon,
    account: null,
    secrets: [],
    requires: [],
    needsServer: !!m.needsServer,
    oauth: !!m.oauth,
    oauthAccount: s.account,
    siteKeySecret: null,
    signedIn: s.connected,
    added: s.added,
    accountConnected: s.connected,
    secretsMissing: [],
    secretsUnset: []
  }
}

/** Every connector in the clip's list, by name like the app. */
export const MANIFESTS: { m: Manifest; icon: string }[] = [
  { m: neon, icon: neonIcon },
  { m: notion, icon: notionIcon },
  { m: paystack, icon: paystackIcon },
  { m: posthog, icon: posthogIcon },
  { m: resend, icon: resendIcon },
  { m: sentry, icon: sentryIcon },
  { m: stripe, icon: stripeIcon },
  { m: smtp, icon: smtpIcon }
]

export const RESEND_ID = resend.id
export const NEON_ID = neon.id
/** What a search for "email" finds. */
export const EMAIL_IDS = [resend.id, smtp.id]

/** For the app components' handlers: the clip only looks, it never acts. */
export const NOOP = async (): Promise<void> => {}
