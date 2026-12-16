// The websites clip's brand: whose site Forge builds. The in-app tour builds a bakery; the
// website's hero video builds Strada, a running and sneaker shop. Timing stays the same.
import { CHAT } from './chat-scene'
import type { Key } from './timeline'
import type { TimedTodo } from './demo-todos'
import type { TimedStep } from './demo-steps'

export type BrandId = 'bakery' | 'strada'

/** What changes with the brand: the project, what's asked and said, and how the page scrolls. */
export interface Brand {
  id: BrandId
  /** The project's name, and the site's page title (its tab's name). */
  project: string
  prompt: string
  change: string
  replies: { built: string; changed: string }
  todos: readonly TimedTodo[]
  changeSteps: readonly TimedStep[]
  /** The preview's scroll (pixels) over time. */
  scroll: Key[]
}

/** Strada's page is shorter than the bakery's, so it scrolls less. */
const STRADA_SCROLL: Key[] = [
  { at: 0, value: [0] },
  { at: 17.2, value: [0] },
  { at: 18.4, value: [420] },
  { at: 19.4, value: [0] },
  { at: 25.2, value: [0] },
  { at: 26.6, value: [420] },
  { at: 28.4, value: [420] },
  { at: 29.4, value: [0] }
]

export const BRANDS: Record<BrandId, Brand> = {
  bakery: {
    id: 'bakery',
    project: 'Crumb & Co.',
    prompt: CHAT.prompt,
    change: CHAT.change,
    replies: CHAT.replies,
    todos: CHAT.todos,
    changeSteps: CHAT.changeSteps,
    scroll: [
      { at: 0, value: [0] },
      { at: 17.2, value: [0] },
      { at: 18.4, value: [520] },
      { at: 19.4, value: [0] },
      { at: 25.2, value: [0] },
      { at: 26, value: [520] },
      { at: 26.6, value: [700] },
      { at: 28.4, value: [700] },
      { at: 29.4, value: [0] }
    ]
  },
  strada: {
    id: 'strada',
    project: 'Strada',
    prompt:
      'Build an online shop for Strada, our running and sneaker brand. Clean, bold, lots of photography.',
    change: 'Round the buttons and add free returns',
    replies: {
      built: 'Your Strada shop is ready: a home page with your best sellers and a bag.',
      changed: 'Done. The buttons are rounder and free returns sit above your best sellers.'
    },
    todos: [
      { at: 8.9, text: 'Plan the pages' },
      { at: 9.8, text: 'Home page' },
      { at: 10.7, text: 'Best sellers' },
      { at: 11.6, text: 'Bag and checkout' },
      { at: 12.5, text: 'Check it in the browser' }
    ],
    changeSteps: [
      { at: 23.2, label: 'Rounder buttons', added: 10 },
      { at: 23.9, label: 'Free returns', added: 18 }
    ],
    scroll: STRADA_SCROLL
  }
}

/** The brand a recording asks for, or the bakery. */
export function brandOf(id: string | null | undefined): Brand {
  return id === 'strada' ? BRANDS.strada : BRANDS.bakery
}
