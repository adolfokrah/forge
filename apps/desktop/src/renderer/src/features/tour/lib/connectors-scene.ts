// Connectors clip: find Resend, add and connect it, see what it can do, then just ask.
import type { ConnectorInfo } from '@shared/models'
import { EMAIL_IDS, MANIFESTS, NEON_ID, RESEND_ID, toInfo } from './demo-connectors'
import { typedAt, type SceneScript } from './timeline'

/** When things happen in the Connectors clip (seconds). */
export const CONN = {
  search: 'email',
  typing: [1.6, 2.4],
  picked: 3.6,
  added: 5,
  settings: 5.7,
  signIn: 6.4,
  connected: 8,
  account: 'maya@crumbandco.com',
  features: 9.4,
  details: 12.8,
  asked: 13.8,
  sent: 15.4,
  steps: [
    { at: 15.8, label: 'Reading the Resend guide', added: 0 },
    { at: 16.6, label: 'Contact form sends an email', added: 38 },
    { at: 17.4, label: 'Server route for sending', added: 24 },
    { at: 18.2, label: 'Sending a test email', added: 0 }
  ],
  stepsDone: 19.2,
  replied: 19.4,
  mail: 20.4,
  reply: 'Done. Your contact form now emails hello@crumbandco.com, and I sent a test to check.'
} as const

export const CONN_SCRIPT: SceneScript = {
  camera: [
    { at: 0, to: null, zoom: 1 },
    { at: 0.8, to: null, zoom: 1 },
    { at: 1.4, to: 'cx-list', zoom: 1.8 },
    { at: 3.6, to: 'cx-list', zoom: 1.8 },
    { at: 4.3, to: 'cx-detail', zoom: 1.6 },
    { at: 12.4, to: 'cx-detail', zoom: 1.6 },
    { at: 13.1, to: 'cx-overview', zoom: 1.8 },
    { at: 14, to: 'cx-overview', zoom: 1.8 },
    { at: 14.6, to: 'composer', zoom: 2.3 },
    { at: 15.4, to: 'composer', zoom: 2.3 },
    { at: 16, to: 'chat-last', zoom: 2 },
    { at: 19.8, to: 'chat-last', zoom: 2 },
    { at: 20.6, to: 'mail', zoom: 2.2 },
    { at: 24.4, to: 'mail', zoom: 2.2 },
    { at: 25.4, to: null, zoom: 1 }
  ],
  cursor: [
    { at: 0, to: { x: 1000, y: 600 } },
    { at: 1.2, to: 'cx-search' },
    { at: 2.8, to: 'cx-search' },
    { at: 3.4, to: 'row-resend' },
    { at: 4.2, to: 'row-resend' },
    { at: 4.8, to: 'cx-add' },
    { at: 5.1, to: 'cx-add' },
    { at: 5.5, to: 'cx-tab-settings' },
    { at: 5.8, to: 'cx-tab-settings' },
    { at: 6.2, to: 'sign-in' },
    { at: 8.6, to: 'sign-in' },
    { at: 9.2, to: 'cx-tab-features' },
    { at: 10, to: 'cx-tab-features' },
    { at: 12.6, to: 'cx-tab-overview' },
    { at: 13.2, to: 'cx-tab-overview' },
    { at: 13.6, to: '[data-tour=cx-overview] button' },
    { at: 14.4, to: '[data-tour=cx-overview] button' },
    { at: 15.2, to: 'send' },
    { at: 16.2, to: 'send' },
    { at: 17, to: { x: 260, y: 400 } },
    { at: 19.8, to: { x: 260, y: 400 } },
    { at: 21, to: 'mail' },
    { at: 24.4, to: 'mail' },
    { at: 29.6, to: { x: 1000, y: 600 } }
  ],
  clicks: [1.4, 3.6, 5, 5.7, 6.4, 9.4, 12.8, 13.8, 15.4],
  chapters: [
    { at: 0, label: 'Find a service' },
    { at: 4.4, label: 'Add and connect it' },
    { at: 9, label: 'See what it can do' },
    { at: 13.2, label: 'Just ask' },
    { at: 20, label: 'It works' }
  ]
}

/** The detail panel's tabs, as the Connectors page names them. */
export type CxTab = 'overview' | 'features' | 'settings'

/** The Connectors tab at `t`: the search, the list, which connector is open, and its tab. */
export function connectorsAt(t: number): {
  search: string
  list: ConnectorInfo[]
  selected: ConnectorInfo
  tab: CxTab
  signingIn: boolean
} {
  const search = typedAt(CONN.search, CONN.typing[0], CONN.typing[1], t)
  const resend = {
    added: t >= CONN.added,
    connected: t >= CONN.connected,
    account: t >= CONN.connected ? CONN.account : null
  }
  const all = MANIFESTS.map(({ m, icon }) =>
    toInfo(m, icon, m.id === RESEND_ID ? resend : undefined)
  )
  const list = search ? all.filter((c) => EMAIL_IDS.includes(c.id)) : all
  const selectedId = t >= CONN.picked ? RESEND_ID : NEON_ID
  return {
    search,
    list,
    selected: all.find((c) => c.id === selectedId)!,
    tab:
      t >= CONN.features && t < CONN.details
        ? 'features'
        : t >= CONN.settings && t < CONN.features
          ? 'settings'
          : 'overview',
    signingIn: t >= CONN.signIn && t < CONN.connected
  }
}
