// Websites clip: describe a site on Home, watch Forge work through its to-do list in the
// chat, open what it made from its card, ask for a change, try it.
import type { BakeryState } from './bakery'
import type { SceneScript } from './timeline'

/** When things happen in the websites clip (script seconds; it plays slower, see PACE). */
export const CHAT = {
  prompt: 'A website for my bakery, Crumb & Co. Warm and elegant, with our menu and pickup orders.',
  typing: [1.6, 5.6],
  sent: 6.6,
  /** Forge's setup list: each line is done at these times. */
  setup: [7.2, 7.9, 8.6],
  /** The to-do list: when each item starts (it's done when the next starts). */
  todos: [
    { at: 8.9, text: 'Plan the pages' },
    { at: 9.8, text: 'Home page' },
    { at: 10.7, text: 'Menu' },
    { at: 11.6, text: 'Pickup order form' },
    { at: 12.5, text: 'Check it in the browser' }
  ],
  todosDone: 13.4,
  reply: 13.6,
  /** When each part of the site is built (the pane is closed meanwhile). */
  site: { nav: 9.8, hero: 10.2, perks: 10.7, menu: 11.6, order: 12.5 },
  /** The page card under the reply, and the click that opens the site's tab. */
  card: 14.6,
  opened: 16.2,
  change: 'Make the buttons rounder and add our opening hours',
  changeTyping: [20.4, 22.5],
  changeSent: 22.9,
  changeSteps: [
    { at: 23.2, label: 'Rounder buttons', added: 12 },
    { at: 23.9, label: 'Opening hours', added: 34 }
  ],
  changeDone: 24.8,
  changeReply: 25,
  ordered: 27.9,
  replies: {
    built: 'Your bakery site is ready: a home page with your menu and pickup orders.',
    changed: 'Done. The buttons are rounder and your opening hours sit under the menu.'
  }
} as const

export const CHAT_SCRIPT: SceneScript = {
  camera: [
    { at: 0, to: null, zoom: 1 },
    { at: 0.6, to: null, zoom: 1 },
    { at: 1.4, to: 'home-prompt', zoom: 1.6 },
    { at: 6.6, to: 'home-prompt', zoom: 1.6 },
    { at: 7.3, to: null, zoom: 1 },
    { at: 14.8, to: null, zoom: 1 },
    { at: 15.4, to: 'page-card', zoom: 1.5 },
    { at: 16.2, to: 'page-card', zoom: 1.5 },
    { at: 16.8, to: null, zoom: 1 },
    { at: 17.3, to: 'preview', zoom: 1.2 },
    { at: 19.2, to: 'preview', zoom: 1.2 },
    { at: 19.6, to: null, zoom: 1 },
    { at: 20.4, to: 'composer', zoom: 2 },
    { at: 22.9, to: 'composer', zoom: 2 },
    { at: 23.4, to: null, zoom: 1 },
    { at: 25, to: null, zoom: 1 },
    { at: 25.5, to: 'preview', zoom: 1.2 },
    { at: 26.6, to: 'preview', zoom: 1.2 },
    { at: 27.2, to: 'order-btn', zoom: 2.2 },
    { at: 28.4, to: 'order-btn', zoom: 2.2 },
    { at: 29.2, to: null, zoom: 1 }
  ],
  cursor: [
    { at: 0, to: { x: 900, y: 560 } },
    { at: 0.6, to: { x: 900, y: 560 } },
    { at: 1.4, to: 'home-prompt' },
    { at: 5.8, to: 'home-prompt' },
    { at: 6.4, to: 'home-send' },
    { at: 7.4, to: { x: 900, y: 420 } },
    { at: 14.8, to: { x: 900, y: 420 } },
    { at: 15.6, to: 'page-card' },
    { at: 16.3, to: 'page-card' },
    { at: 17.3, to: { x: 820, y: 420 } },
    { at: 19.6, to: { x: 820, y: 420 } },
    { at: 20.4, to: 'composer' },
    { at: 22.4, to: 'composer' },
    { at: 22.8, to: 'send' },
    { at: 23.6, to: { x: 600, y: 420 } },
    { at: 25, to: { x: 600, y: 420 } },
    { at: 26.6, to: { x: 820, y: 420 } },
    { at: 27.4, to: 'order-btn' },
    { at: 28.4, to: 'order-btn' },
    { at: 29.6, to: { x: 900, y: 560 } }
  ],
  clicks: [1.4, 6.6, 16.2, 20.4, 22.9, 27.9],
  chapters: [
    { at: 0, label: 'Describe your idea' },
    { at: 6.6, label: 'Watch it work, step by step' },
    { at: 14.6, label: 'Open what it made' },
    { at: 19.6, label: 'Ask for a change' },
    { at: 26, label: 'Try it live' }
  ],
  // From when the camera has eased out after Send until the reply is done.
  streaming: [
    [7.3, 14.6],
    [23.4, 25]
  ]
}

/** The bakery site at `t`: built part by part, then changed and tried. */
export function chatSiteAt(t: number): BakeryState {
  const changed = t >= CHAT.changeDone
  return {
    nav: t >= CHAT.site.nav,
    hero: t >= CHAT.site.hero,
    perks: t >= CHAT.site.perks,
    menu: t >= CHAT.site.menu,
    order: t >= CHAT.site.order,
    rounded: changed,
    hours: changed,
    ordered: t >= CHAT.ordered
  }
}
