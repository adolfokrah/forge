/**
 * The Projects and Connectors pages in the homepage's Forge window (AppMock), with sample
 * projects and the connectors Forge ships (logos copied to public/app-mock/connectors/).
 */

/** What the window shows: Strada's chat and pane, or a page opened from the sidebar. */
export type MockView = 'project' | 'projects' | 'connectors'

export type MockProject = {
  name: string
  /** Last active, as the app writes it ("Dec 18"). */
  when: string
  path: string
  /** The project's favicon letter and colours; none shows a folder, like the app. */
  mark?: { letter: string; bg: string; fg: string }
  /** The sample project the window opens. */
  open?: boolean
}

export const MOCK_PROJECTS: MockProject[] = [
  { name: 'Strada', when: 'Dec 19', path: '~/Forge/projects/strada', mark: { letter: 'S', bg: '#0d0d0d', fg: '#fff' }, open: true },
  { name: 'Ama’s Bakery', when: 'Dec 17', path: '~/Forge/projects/amas-bakery', mark: { letter: 'A', bg: '#f4e3c8', fg: '#7a4a1c' } },
  { name: 'Run club tracker', when: 'Dec 15', path: '~/Forge/projects/run-club' },
  { name: 'Kofi & Esi’s wedding', when: 'Dec 11', path: '~/Forge/projects/wedding', mark: { letter: 'K', bg: '#e9efe6', fg: '#3c5a3a' } },
  { name: 'Studio Nima portfolio', when: 'Dec 4', path: '~/Forge/projects/studio-nima' },
  { name: 'Invoice helper', when: 'Nov 28', path: '~/Forge/projects/invoices' }
]

export type MockConnector = {
  id: string
  name: string
  tagline: string
  category: string
  /** Added to Strada when the page opens: ready, or still needing a key. */
  start?: 'ready' | 'setup'
}

export const MOCK_CONNECTORS: MockConnector[] = [
  { id: 'stripe', name: 'Stripe', tagline: 'Take card payments and subscriptions worldwide', category: 'Sell', start: 'ready' },
  { id: 'neon', name: 'Neon', tagline: 'A database and file storage for your site’s data, photos and files', category: 'Data & sign-in', start: 'ready' },
  { id: 'resend', name: 'Resend', tagline: 'Send emails from your site', category: 'Email', start: 'setup' },
  { id: 'higgsfield', name: 'Higgsfield', tagline: 'Generate images and videos for your site', category: 'Media' },
  { id: 'posthog', name: 'PostHog', tagline: 'See how people use your site', category: 'Monitor' },
  { id: 'sentry', name: 'Sentry', tagline: 'See and fix errors on your live site', category: 'Monitor' },
  { id: 'paystack', name: 'Paystack', tagline: 'Take card and mobile money payments in Africa', category: 'Sell' },
  { id: 'cashiar', name: 'Cashiar', tagline: 'Sell your Cashiar products, bookings and tickets online', category: 'Sell' },
  { id: 'elevenlabs', name: 'ElevenLabs', tagline: 'Lifelike voices, sound effects and music', category: 'Media' },
  { id: 'runway', name: 'Runway', tagline: 'Generate video and images with Runway', category: 'Media' },
  { id: 'heygen', name: 'HeyGen', tagline: 'AI presenters, voices and music for your videos', category: 'Media' },
  { id: 'linear', name: 'Linear', tagline: 'Work from your Linear issues', category: 'Work & planning' },
  { id: 'notion', name: 'Notion', tagline: 'Build from your Notion pages', category: 'Work & planning' },
  { id: 'mobbin', name: 'Mobbin', tagline: 'Design from real app screens', category: 'Design' },
  { id: 'context7', name: 'Context7', tagline: 'Up-to-date docs for every library', category: 'Code & docs' },
  { id: 'expo', name: 'Expo', tagline: 'Build your phone app and release it to the stores', category: 'Ship' }
]

/** The categories in the order they first appear, like the app's pills. */
export const MOCK_CONNECTOR_CATEGORIES = [...new Set(MOCK_CONNECTORS.map((c) => c.category))]

export const connectorLogo = (id: string): string => `/app-mock/connectors/${id}.svg`
